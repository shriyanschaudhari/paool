// Starts the page. Tries again when a file fails to arrive, and says so plainly if it still will not come.
(() => {
  const get = window.fetch.bind(window), rest = (ms) => new Promise((r) => setTimeout(r, ms));
  window.fetch = async (...a) => { for (let i = 0; ; i++) { try { const r = await get(...a); if (r.status < 500 || i > 2) return r; } catch (e) { if (i > 2) throw e; } await rest(400 * 2 ** i); } };
  const tries = () => { try { return +sessionStorage.paoolTry || 0; } catch { return 9; } }, note = (n) => { try { sessionStorage.paoolTry = n; } catch { /* private window */ } };
  const fail = (e) => {
    console.error(e); if (tries() < 2) { note(tries() + 1); return setTimeout(() => location.reload(), 900); }
    note(0); const s = document.getElementById('gStep'), b = document.createElement('button'), gl = /webgl|context/i.test(String(e)); b.className = 'again'; b.textContent = 'पुन्हा प्रयत्न करा. Try again'; b.onclick = () => location.reload();
    s.replaceChildren(gl ? 'या ब्राउझरमध्ये त्रिमितीय चित्र चालत नाही. This browser could not start 3D graphics.' : 'काही फाइल्स आल्या नाहीत. Some files did not arrive.', document.createElement('br'), b);
  };
  addEventListener('load', () => import(new URL('src/main.js', document.baseURI)).then(() => note(0), fail));
})();
