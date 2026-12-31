/* Talks to the Vivaha backend (Cloudflare Worker at /api) when the site is served from Cloudflare.
   On the GitHub Pages demo, a file:// open, or with ?demo in the URL, it stays off and the app uses its built-in mock data. */
(() => {
  const A = window.API = { live: false, ai: 'none', key: '' };
  try { A.key = localStorage.getItem('vivaha-owner-key') || ''; } catch (e) {}
  A.setKey = (k) => { A.key = k; try { localStorage.setItem('vivaha-owner-key', k); } catch (e) {} };
  A.call = async (path, opt = {}) => {
    const r = await fetch('/api' + path, {
      method: opt.method || 'GET',
      headers: { 'content-type': 'application/json', ...(opt.admin ? { 'x-admin-key': A.key } : {}) },
      body: opt.body !== undefined ? JSON.stringify(opt.body) : undefined,
      keepalive: !!opt.keepalive
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(d.error || ('HTTP ' + r.status)); e.status = r.status; throw e; }
    return d;
  };
  A.admin = (path, opt = {}) => A.call('/admin' + path, { ...opt, admin: true });
  A.ready = (async () => {
    if (!/^https?:$/.test(location.protocol) || /github\.io$/.test(location.hostname) || new URLSearchParams(location.search).has('demo')) return false;
    try { const h = await A.call('/health'); A.live = !!h.ok; A.ai = h.ai; } catch (e) { return false; }
    try { const c = await A.call('/catalogue'); A.serverCatalogue = !!(c && !c.empty && c.version === 1); A.noCatalogue = !!(c && c.empty); if (A.serverCatalogue) V.useData(c); } catch (e) {}
    try { const d = await A.call('/vendors'); if (Array.isArray(d.vendors)) V.vendors = d.vendors; } catch (e) {}
    document.dispatchEvent(new CustomEvent('vivaha:live'));
    return A.live;
  })();
})();
