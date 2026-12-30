/* Alerts on the owner's phone while the admin is closed (Web Push). The alert carries no names or numbers: it only says someone is waiting.
   The key pair is made once and kept in settings; each phone or laptop that turns alerts on is one entry in 'push_subs'. */
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const get = async (env, key) => { const r = await env.DB.prepare('SELECT value FROM settings WHERE key=?').bind(key).first(); try { return r ? JSON.parse(r.value) : null; } catch { return null; } };
const put = (env, key, v) => env.DB.prepare('INSERT INTO settings (key, value, updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at').bind(key, JSON.stringify(v), new Date().toISOString()).run();
const EC = { name: 'ECDSA', namedCurve: 'P-256' };

export const pushKey = async (env) => {
  const old = await get(env, 'push_keys'); if (old) return old;
  const k = await crypto.subtle.generateKey(EC, true, ['sign', 'verify']);
  await env.DB.prepare("INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES ('push_keys', ?, ?)").bind(JSON.stringify({ pub: b64u(await crypto.subtle.exportKey('raw', k.publicKey)), jwk: await crypto.subtle.exportKey('jwk', k.privateKey) }), new Date().toISOString()).run();
  return get(env, 'push_keys'); // two tabs at once: both use the one that was saved
};
const subs = async (env) => { const a = await get(env, 'push_subs'); return Array.isArray(a) ? a : []; };
export const addSub = async (env, endpoint, site) => {
  if (typeof endpoint !== 'string' || !/^https:\/\/[^\s]{10,900}$/.test(endpoint)) return false;
  await put(env, 'push_subs', [...(await subs(env)).filter(s => s.endpoint !== endpoint), { endpoint, site }].slice(-8)); return true;
};
export const dropSub = async (env, endpoint) => put(env, 'push_subs', (await subs(env)).filter(s => s.endpoint !== endpoint));

const token = async (keys, endpoint, site) => {
  const part = (o) => b64u(enc.encode(JSON.stringify(o))), body = part({ typ: 'JWT', alg: 'ES256' }) + '.' + part({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: site });
  const key = await crypto.subtle.importKey('jwk', keys.jwk, EC, false, ['sign']);
  return body + '.' + b64u(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(body)));
};
/* returns how many devices took it; a device that turned alerts off is forgotten */
export const pushOwner = async (env) => {
  const list = await subs(env); if (!list.length) return 0; const keys = await pushKey(env); let ok = 0;
  await Promise.all(list.map(async s => { try {
    const r = await fetch(s.endpoint, { method: 'POST', signal: AbortSignal.timeout(8000), headers: { ttl: '86400', urgency: 'high', 'content-length': '0', authorization: `vapid t=${await token(keys, s.endpoint, s.site)}, k=${keys.pub}` } });
    if (r.ok) ok++; else { console.log('push', r.status); if (r.status === 404 || r.status === 410) await dropSub(env, s.endpoint); }
  } catch (e) { console.log('push', e.message); } }));
  return ok;
};
