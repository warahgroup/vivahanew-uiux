/* Asks the real AI every question in customers.mjs, one couple at a time, and writes the chats to test/ai/out/.
   Needs GROK_API. Run: ./build.sh && node test/ai/run.mjs [customer ids] */
import { mkdirSync, writeFileSync } from 'node:fs';
import { makeApp } from './env.mjs';
import { customers as first } from './customers.mjs';
import { hard } from './hard.mjs';
import { fresh } from './fresh.mjs';
import { fresh2 } from './fresh2.mjs';
import { check } from './check.mjs';

const customers = [...first, ...hard, ...fresh, ...fresh2];
const only = process.argv.slice(2).filter(Boolean), sleep = (ms) => new Promise(r => setTimeout(r, ms));
if (!process.env.GROK_API) { console.error('GROK_API is not set'); process.exit(1); }

/* watch the AI calls: which model answered, tokens used, and the free limit left */
const real = globalThis.fetch; let calls = [];
globalThis.fetch = async (url, opt) => {
  const t0 = Date.now(), r = await real(url, opt), d = await r.clone().json().catch(() => ({}));
  calls.push({ model: JSON.parse(opt.body).model || String(url).split('/run/')[1], status: r.status, ms: Date.now() - t0, tokens: (d.usage || d.result?.usage)?.total_tokens || 0, left: r.headers.get('x-ratelimit-remaining-tokens'), limit: r.headers.get('x-ratelimit-limit-tokens'), reqLeft: r.headers.get('x-ratelimit-remaining-requests'), reset: r.headers.get('x-ratelimit-reset-tokens'), error: r.ok ? undefined : String(d.error?.message || '').replace(/org_\w+/g, 'org').slice(0, 200) });
  return r;
};

const app = await makeApp({ GEMINI_API_KEY: process.env.GEMINI_API_KEY || undefined, GROK_API: process.env.GROK_API, AI_MODEL: process.env.AI_MODEL || undefined, CF_TOKEN: process.env.CF_TOKEN || undefined, CF_ACCOUNT: process.env.CF_ACCOUNT }), log = []; let problems = 0, total = 0;
for (const c of customers.filter(c => !only.length || only.some(o => c.id === o || c.id.startsWith(o + '-')))) {
  console.log(`\n=== ${c.id}: ${c.who}`);
  let lead = 'test-' + c.id;
  for (const [i, [q, want]] of c.turns.entries()) {
    if (c.separate) lead = `test-${c.id}-${i}`;
    let a;
    for (let n = 0; n < 2; n++) { // the free AI plan has a per-minute limit: wait and ask again
      calls = []; a = await app.call('/chat', { lead, text: q, retry: n > 0 });
      if (a.reply) break; console.log('  waiting', JSON.stringify(calls.at(-1))); await sleep(25000);
    }
    const bad = check(c, i, q, a), last = calls.at(-1) || {}; total++; problems += bad.length ? 1 : 0;
    log.push({ customer: c.id, turn: i + 1, q, want, reply: a.reply, services: a.services, functions: a.functions, chips: a.chips, intent: a.intent, facts: a.facts, bad, calls });
    console.log(`Q ${q}\nA ${a.reply}\n  [${a.lang}|${a.intent}|${(a.services || []).concat(a.functions || [])}] chips: ${(a.chips || []).join(' / ')}  (${last.model || 'server'} ${last.ms || 0}ms ${last.tokens || 0}tok left ${last.left}/${last.limit} req ${last.reqLeft} calls ${calls.length})${a.request ? '\n  request: ' + [a.request.name, a.request.vendor, a.request.wants].join(' | ') : ''}${bad.length ? '\n  !! ' + bad.join('; ') : ''}`);
    const need = Math.max(...calls.map(x => x.tokens), calls.length ? 4500 : 0); if (last.left !== null && +last.left < need * 1.3) await sleep(Math.min(60000, need / +last.limit * 60000 + 1000));
    else if (calls.length) await sleep(5000); // Gemini does not say what is left
  }
  const l = await app.lead(lead), f = JSON.parse(l?.facts || '{}'), likes = (f.likes || []).join(', '), end = [];
  for (const [k, v] of Object.entries(c.facts || {})) if (!(v instanceof RegExp ? v.test(l[k]) : l[k] === v)) end.push(`${k} saved as "${l[k]}", expected ${v}`);
  if (c.likes && !c.likes.test(likes)) end.push('likes missing: ' + likes);
  if (c.notLikes && c.notLikes.test(likes)) end.push('old likes kept: ' + likes);
  console.log(`  saved: name=${l?.name} date=${l?.wedding_date} guests=${l?.guests} budget=${l?.budget} facts=${l?.facts} memory=${l?.memory} requests=${l?.requests}${end.length ? '\n  !! ' + end.join('; ') : ''}`);
  log.push({ customer: c.id, saved: l, bad: end }); if (end.length) problems++;
}
mkdirSync(new URL('out/', import.meta.url), { recursive: true });
writeFileSync(new URL('out/chats.json', import.meta.url), JSON.stringify(log, null, 1));
console.log(`\n${total} questions, ${problems} with a problem the checks can see`);
if (problems && process.env.STRICT) process.exit(1);
