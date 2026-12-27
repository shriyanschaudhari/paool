"""Plain, batched decoder for Maya 2 Native on Apple GPUs. Uses the model code and weights unchanged."""
import os, sys, time, math
ROOT=os.path.abspath(os.environ['VOICE_MODELS'])  # holds maya/ (weights), mimi/ (codec), src/maya2/ (the model's own code)
sys.path.insert(0, ROOT+'/src/maya2')
os.environ.setdefault('TOKENIZERS_PARALLELISM','false')
import numpy as np, torch, torch.nn.functional as F
from tts.tokens import AEOS_CLASS
from tts.model.depth_v2 import GROUP_OF_LEVEL, D, H, LAYERS
SR=24000
class Maya:
    def __init__(s, dev='mps', depth_dtype=torch.float16):
        from tts.data.packing_v2 import PackerV2
        from tts.model.load_s3 import load_model_for_eval
        from scripts import s2_serve_controls as S
        from transformers import MimiModel
        from maya3 import guards as G
        s.S, s.dev, s.dd = S, dev, depth_dtype
        t=time.time()
        s.m,_=load_model_for_eval(ROOT+'/maya', device=dev, dtype=torch.bfloat16, cfg={'model':{'backbone':ROOT+'/maya/backbone','attn':'eager'}}, config=ROOT+'/src/maya2/configs/s3_fresh_v1.yaml', require_anchor=True, verbose=False)
        s.m.depth.to(depth_dtype)
        s.packer=PackerV2(s.m.backbone.tokenizer, s.m.backbone.token_ids, max_tokens=8192)
        s.prior=S.load_prior(ROOT+'/src/maya2/configs/text_frames_prior.json'); s.dur=G.DurationPrior()
        s.mimi=MimiModel.from_pretrained(ROOT+'/mimi').to(dev).eval()
        d=s.m.depth; mem=d.null_mem
        s.ckv=[]
        for c in d.cross:
            k,v=c.kv(mem).chunk(2,-1); s.ckv.append([a.view(1,1,H,D//H).transpose(1,2) for a in (k,v)])
        print('loaded in %.0fs'%(time.time()-t), flush=True)
    def _trunk(s,x,g,kv):
        d=s.m.depth; B,T,_=x.shape; out=[]
        for li in range(LAYERS):
            b=d.groups[g][li]; q,k,v=[a.view(B,T,H,D//H).transpose(1,2) for a in b.qkv(b.n1(x)).chunk(3,-1)]
            if kv is not None: k=torch.cat([kv[li][0],k],2); v=torch.cat([kv[li][1],v],2)
            out.append((k,v))
            a=F.scaled_dot_product_attention(q,k,v,is_causal=T>1)
            x=x+b.o(a.transpose(1,2).reshape(B,T,D)); x=x+b.f2(F.gelu(b.f1(b.n2(x))))
            c=d.cross[li]; q=c.q(c.n(x)).view(B,T,H,D//H).transpose(1,2)
            a=F.scaled_dot_product_attention(q,s.ckv[li][0].expand(B,-1,-1,-1),s.ckv[li][1].expand(B,-1,-1,-1))
            x=x+c.o(a.transpose(1,2).reshape(B,T,D))
        return x,out
    def _pick(s,lg,temp,k):
        lg=lg.float()/temp; v,i=lg.topk(k,-1)
        g=-torch.log(-torch.log(torch.rand_like(v).clamp(1e-9,1-1e-7)))
        return i.gather(-1,(v+g).argmax(-1,keepdim=True))[:,0]
    def _depth(s,h,cb0,temp,k):
        d=s.m.depth; h=h.to(s.dd); outs=[cb0]
        emb=[(d.in_proj(h)+d.level_emb.weight[0])[:,None]]
        kv=None; last=None
        for L in range(1,32):
            j=L-1
            emb.append((d.code_up(d.code_lo(outs[-1]+j*d.n_codes))+d.level_emb.weight[L])[:,None])
            g=GROUP_OF_LEVEL[L]
            if g!=last: x,kv=s._trunk(torch.cat(emb,1),g,None)
            else: x,kv=s._trunk(emb[-1],g,kv)
            last=g
            outs.append(s._pick(d.heads[j](d.norm(x[:,-1])),temp,k))
        return torch.stack(outs,-1)
    @torch.inference_mode()
    def say(s,text,lang='mr',voice='Charvi',n=4,seed=1,temp=.7,cb0_temp=.9,rep=.8,win=12,top_k=64,tau=.35,hazard=.6,template='{{{name}}}: {text}'):
        torch.manual_seed(seed)
        full=template.format(name=voice,text=text.strip()) if voice else text.strip()
        ex=s.S.make_example(s.packer,None,full,lang,None,True)
        pe,_=s.S.prompt_from_example(ex,s.m,s.dev,torch.bfloat16,32)
        exp=s.dur.expected_s(text,lang); cap=s.dur.cap_frames(text,lang); mn=int(.35*exp*12.5)
        h,past=s.m.backbone(pe.expand(n,-1,-1).contiguous(),use_cache=True); h=h[:,-1]
        frames=[]; done=np.full(n,-1); H_=torch.zeros(n,device=s.dev); hist=torch.full((n,win),-1,device=s.dev,dtype=torch.long)
        for t in range(cap):
            lg=s.m.backbone.cb0_logits(h).float()
            pen=torch.zeros(n,AEOS_CLASS+2,device=s.dev); pen.scatter_(1,torch.where(hist<0,AEOS_CLASS+1,hist),rep)
            pen[:,AEOS_CLASS]=0; lg=lg/cb0_temp-pen[:,:AEOS_CLASS+1]
            v,i=lg.topk(top_k,-1); p=v.softmax(-1); pa=(p*(i==AEOS_CLASS)).sum(-1)
            if t>=mn:
                H_=1-(1-H_)*(1-pa)
                stop=((i[:,0]==AEOS_CLASS)|(pa>=tau)|(H_>=hazard)).cpu().numpy()
                done[(done<0)&stop]=t
                if (done>=0).all(): break
            v=v.masked_fill(i==AEOS_CLASS,-1e9)
            gm=-torch.log(-torch.log(torch.rand_like(v).clamp(1e-9,1-1e-7)))
            cb0=i.gather(-1,(v+gm).argmax(-1,keepdim=True))[:,0]
            hist=torch.cat([hist[:,1:],cb0[:,None]],1)
            f=s._depth(h,cb0,temp,top_k); frames.append(f)
            lvl=torch.arange(32,device=s.dev); a=s.m.audio_in
            fb=a.norm(a.table(f+lvl*a.n_codes).sum(1)/math.sqrt(32))
            h,past=s.m.backbone(fb[:,None].to(torch.bfloat16),past_key_values=past,use_cache=True); h=h[:,-1]
        codes=torch.stack(frames,-1); w=s.mimi.decode(codes).audio_values[:,0].float().cpu().numpy()
        ends=[(d if d>=0 else codes.shape[-1]) for d in done]
        return [w[k,:ends[k]*1920] for k in range(n)], [bool(d>=0) for d in done]

class Many(Maya):
    """Speak many lines at once: a left-padded batch, sampled the same way as say()."""
    @torch.inference_mode()
    def many(s,items,seed=1,temp=.7,cb0_temp=.9,rep=.8,win=12,top_k=64,tau=.35,hazard=.6):
        torch.manual_seed(seed); n=len(items); P=[]
        for text,lang,voice in items:
            ex=s.S.make_example(s.packer,None,'{%s}: %s'%(voice,text.strip()),lang,None,True); P.append(s.S.prompt_from_example(ex,s.m,s.dev,torch.bfloat16,32)[0][0])
        L=max(len(p) for p in P); emb=torch.zeros(n,L,P[0].shape[-1],device=s.dev,dtype=torch.bfloat16); mask=torch.zeros(n,L,device=s.dev,dtype=torch.long)
        for i,p in enumerate(P): emb[i,L-len(p):]=p; mask[i,L-len(p):]=1
        pos=(mask.cumsum(-1)-1).clamp(min=0); lm=s.m.backbone.lm.model; last=pos[:,-1:]
        o=lm(inputs_embeds=emb,attention_mask=mask,position_ids=pos,use_cache=True); h,past=o.last_hidden_state[:,-1],o.past_key_values
        cap=max(s.dur.cap_frames(t,l) for t,l,_ in items); capi=np.array([s.dur.cap_frames(t,l) for t,l,_ in items]); mn=torch.tensor([int(.35*s.dur.expected_s(t,l)*12.5) for t,l,_ in items],device=s.dev)
        frames=[]; done=np.full(n,-1); H_=torch.zeros(n,device=s.dev); hist=torch.full((n,win),-1,device=s.dev,dtype=torch.long); lvl=torch.arange(32,device=s.dev); a=s.m.audio_in
        for t in range(cap):
            lg=s.m.backbone.cb0_logits(h).float(); pen=torch.zeros(n,AEOS_CLASS+2,device=s.dev); pen.scatter_(1,torch.where(hist<0,AEOS_CLASS+1,hist),rep); pen[:,AEOS_CLASS]=0
            lg=lg/cb0_temp-pen[:,:AEOS_CLASS+1]; v,i=lg.topk(top_k,-1); p=v.softmax(-1); pa=(p*(i==AEOS_CLASS)).sum(-1); ok=t>=mn
            H_=torch.where(ok,1-(1-H_)*(1-pa),H_); stop=(ok&((i[:,0]==AEOS_CLASS)|(pa>=tau)|(H_>=hazard))).cpu().numpy(); done[(done<0)&stop]=t
            if ((done>=0)|(t>=capi)).all(): break
            v=v.masked_fill(i==AEOS_CLASS,-1e9); gm=-torch.log(-torch.log(torch.rand_like(v).clamp(1e-9,1-1e-7))); cb0=i.gather(-1,(v+gm).argmax(-1,keepdim=True))[:,0]
            hist=torch.cat([hist[:,1:],cb0[:,None]],1); f=s._depth(h,cb0,temp,top_k); frames.append(f); fb=a.norm(a.table(f+lvl*a.n_codes).sum(1)/math.sqrt(32))
            mask=torch.cat([mask,mask.new_ones(n,1)],1); last=last+1
            o=lm(inputs_embeds=fb[:,None].to(torch.bfloat16),attention_mask=mask,position_ids=last,past_key_values=past,use_cache=True); h,past=o.last_hidden_state[:,-1],o.past_key_values
        codes=torch.stack(frames,-1); out=[]
        for i in range(n):
            e=done[i] if done[i]>=0 else codes.shape[-1]; out.append((s.mimi.decode(codes[i:i+1,:,:max(1,e)]).audio_values[0,0].float().cpu().numpy(),bool(done[i]>=0)))
        return out
