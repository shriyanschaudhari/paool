window.breaks=(root=document.body)=>{const out=[],vis=e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'};
 const block=e=>{while(e&&/^inline$/.test(getComputedStyle(e).display))e=e.parentElement;return e};
 const seen=new Map();const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){if(!n.data.trim()||!vis(n.parentElement)||/SCRIPT|STYLE/.test(n.parentElement.tagName))continue;const b=block(n.parentElement);
  const re=/\S+/g;let m;const L=seen.get(b)||seen.set(b,[]).get(b);while(m=re.exec(n.data)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);const q=r.getClientRects();if(q.length)L.push({t:m[0],y:q[q.length-1].bottom,x:q[0].left,h:q[0].height,split:q.length>1&&Math.abs(q[0].top-q[1].top)>4,p:n.parentElement})}}
 for(const[b,L]of seen){if(L.length<2)continue;const rows=[];for(const a of L){const r=rows[rows.length-1];if(r&&Math.abs(r.y-a.y)<a.h*.55)r.w.push(a);else rows.push({y:a.y,w:[a]})}
  const txt=L.map(a=>a.t).join(' '),id=(b.id?'#'+b.id:b.tagName+'.'+b.className)+' ';
  if(L.some(a=>a.split))out.push('SPLITWORD '+id+txt.slice(0,70));
  if(rows.length>1){const last=rows[rows.length-1];if(last.w.length===1&&last.w[0].p===L[L.length-2].p)out.push('LONE '+id+'…'+txt.slice(-60)+' ['+rows.length+']');
   for(let i=1;i<rows.length;i++){const p=rows[i-1].w,a=p[p.length-1],c=rows[i].w[0];if(a.p===c.p&&a.p!==b&&p[0].p!==a.p)out.push('MID '+id+txt.slice(0,80))}}}
 return[...new Set(out)]};'ok'
// Opens every page of the panel in turn and reports phrases split between languages, words cut in two and lone last words. Test helper only.
window.pages=async()=>{const nap=t=>new Promise(r=>setTimeout(r,t)),ui=PAOOL.ui,P=document.querySelector('#panel'),o={},q=n=>{const r=breaks(P);if(r.length)o[n]=r;const w=P.querySelector('#pB');if(w.scrollWidth>w.clientWidth+1)(o[n]=o[n]||[]).push('WIDER '+w.scrollWidth+'>'+w.clientWidth)};
 const btn=t=>[...document.querySelectorAll('button')].find(e=>e.offsetParent&&e.textContent.includes(t));let n=0;
 for(const t of['Events','Places','People']){btn(t)?.click();await nap(500);q(t);n++}
 const L=(await import('/src/extras.js')).default(ui,ui.app);for(const x of L){if(/lens|Detail/.test(x.en))continue;ui.more();await nap(150);await Promise.race([x.go(),nap(1500)]);await nap(400);if(!P.hidden){q(x.en.slice(0,22));n++}}
 const E=await(await fetch('/packs/pune/events.json')).json(),ev=Array.isArray(E)?E:E.events;for(const e of ev){ui.why(e);await nap(25);q('why '+e.id);n++}
 const pp=await import('/src/people.js');ui.close();document.querySelectorAll('.lensX,#lens button').forEach(b=>0);return[innerWidth,n,JSON.stringify(o)].join(' ')};
// every caption, reply and remark, set in the box it is shown in
window.lines=async()=>{const seen=new Set(),out=[],walk=v=>{if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object'){for(const k of['mr','en','pr'])if(typeof v[k]==='string')seen.add(k+'|'+v[k]);Object.values(v).forEach(walk)}};
 for(const f of['events','talk','voice/street'])walk(await(await fetch('/packs/pune/'+f+'.json')).json());const{tie}=await import('/src/ui.js');
 const cap=document.querySelector('#cap'),was=cap.hidden,m=cap.querySelector('#capMr'),e=cap.querySelector('#capEn'),h=[m.innerHTML,e.innerHTML];cap.hidden=false;let c=0;
 for(const s of seen){const k=s.slice(0,2),t=s.slice(3),b=k==='en'?e:m;(k==='en'?m:e).textContent='';b.textContent=tie(t);c++;const r=breaks(b);if(r.length)out.push(r[0])}
 m.innerHTML=h[0];e.innerHTML=h[1];cap.hidden=was;return[innerWidth,c,'flagged '+out.length,out.slice(0,6).join(' || ')].join(' ')};
