/* A throwaway copy of the server for tests: the real worker code, an in-memory database and the built catalogue.
   Nothing here touches the live site or its database. */
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const file = (p) => readFileSync(new URL(p, root), 'utf8');

const d1 = () => {
  const db = new DatabaseSync(':memory:');
  for (const f of readdirSync(new URL('migrations/', root)).sort()) db.exec(file('migrations/' + f));
  const prepare = (sql, args = []) => ({
    bind: (...a) => prepare(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => ({ meta: { last_row_id: Number(db.prepare(sql).run(...args).lastInsertRowid) } })
  });
  return { prepare, batch: async (list) => { const out = []; for (const s of list) out.push(await s.run()); return out; } };
};

export const makeApp = async (vars = {}) => {
  const worker = (await import(new URL('worker/index.js', root))).default;
  const DB = d1(), pending = [];
  const env = { DB, ASSETS: { fetch: async () => new Response(file('dist/catalogue.default.json')) }, ADMIN_KEY: 'test-key', ...vars };
  /* the [ai] binding, over Cloudflare's REST address */
  if (vars.CF_TOKEN) env.AI = { run: async (model, body) => {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${vars.CF_ACCOUNT}/ai/run/${model}`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + vars.CF_TOKEN }, body: JSON.stringify(body) }), d = await r.json();
    if (!r.ok || d.success === false) throw new Error(r.status + ' ' + JSON.stringify(d.errors || '').slice(0, 200)); return d.result; } };
  const ctx = { waitUntil: (p) => pending.push(p) };
  const call = async (path, body, method = body ? 'POST' : 'GET', headers = {}) => {
    const r = await worker.fetch(new Request('https://test.local/api' + path, { method, headers: { 'content-type': 'application/json', 'cf-connecting-ip': 'ip' + Math.random(), ...headers }, body: body ? JSON.stringify(body) : undefined }), env, ctx);
    await Promise.all(pending.splice(0));
    return { status: r.status, ...(await r.json()) };
  };
  return { call, DB, lead: (id) => DB.prepare('SELECT * FROM leads WHERE id=?').bind(id).first() };
};
