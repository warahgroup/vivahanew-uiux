/* From quotation request to booking. No AI and no network: ./build.sh && node --test test/deals.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeApp } from './ai/env.mjs';
import worker from '../worker/index.js';
const D = globalThis.V.deal, key = { 'x-admin-key': 'test-key' }, hrs = (n) => new Date(Date.now() - n * 36e5).toISOString(), day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const step = (app, id, b) => app.call(`/admin/leads/${id}/deal`, b, 'POST', key), info = async (app, id) => (await app.call('/admin/leads/' + id, undefined, 'GET', key)).lead;
const two = [{ name: 'Stage decoration', price: '55,000' }, { name: 'Entrance arch', price: 20000 }];

test('request, quotation, yes, booked: every step is kept, and the couple sees only the quotation', async () => {
  const app = await makeApp(), id = 'lead_deal1'; await app.call('/session/' + id, { name: 'Priya', wedding_date: day(60) }, 'PATCH');
  await app.call('/request', { lead: id, service: 'decor-0' }); assert.equal((await app.lead(id)).status, 'needs');
  assert.equal((await app.call(`/admin/leads/${id}/deal`, { do: 'won' })).status, 401);
  await step(app, id, { do: 'asked', to: 'Ram Decoration' });
  assert.equal((await step(app, id, { do: 'quote', items: [{ name: 'Stage', price: 0 }] })).status, 400);
  assert.equal((await app.call('/chat/' + id)).quote, null);
  const q = await step(app, id, { do: 'quote', items: two, adv: 30, note: 'Fitting included' }); assert.equal(q.deal.quote.total, 75000); assert.equal(q.status === 'needs', false);
  const seen = await app.call('/chat/' + id); assert.equal(seen.ai, true); assert.equal(seen.quote.total, 75000); assert.match(seen.messages.at(-1).text, /₹75,000[\s\S]*₹22,500/);
  assert.doesNotMatch(JSON.stringify(seen), /Ram Decoration/);
  assert.equal((await app.DB.prepare("SELECT COUNT(*) n FROM reminders WHERE done=0").first()).n, 0);
  assert.equal((await app.call('/quote/yes', { lead: id, id: 'old' })).status, 409);
  assert.equal((await app.call('/quote/yes', { lead: id, id: seen.quote.id })).quote.yes, true);
  const l = await app.lead(id); assert.equal(l.status, 'needs'); assert.match(l.last_text, /YES/);
  const w = await step(app, id, { do: 'won', amount: 75000, commission: '7,500' }); assert.equal(w.status, 'won');
  const after = await app.call('/chat/' + id); assert.equal(after.quote, null); assert.doesNotMatch(JSON.stringify(after), /7,?500\b(?!0)|commission/i);
  const r = await app.DB.prepare("SELECT title, due_at FROM reminders WHERE done=0").first(); assert.match(r.title, /Collect commission ₹7,500/); assert.equal(r.due_at.slice(0, 10), day(61));
  await step(app, id, { do: 'reopen' }); assert.equal((await info(app, id)).deal.won.length, 0); assert.equal(await app.DB.prepare('SELECT 1 FROM reminders WHERE done=0').first(), null);
});

test('a lost couple who asks again comes back, and the reason never reaches them', async () => {
  const app = await makeApp(), id = 'lead_deal2'; await app.call('/request', { lead: id, service: 'decor-0' }); await step(app, id, { do: 'quote', items: two });
  assert.equal((await step(app, id, { do: 'lost', reason: 'Too costly' })).status, 'lost'); assert.doesNotMatch(JSON.stringify(await app.call('/chat/' + id)), /costly/);
  await new Promise(r => setTimeout(r, 5)); await app.call('/request', { lead: id, service: 'photo-0' });
  const l = await info(app, id); assert.equal(l.status, 'needs'); assert.equal(D.stage(l), 'new');
});

test('a number typed in the chat is saved once they want a quotation, and never replaces one from a form', async () => {
  const app = await makeApp({ MOCK_AI: '1' }), id = 'lead_deal3'; await app.call('/chat', { lead: id, text: 'call 98765 43210' }); assert.equal((await app.lead(id)).phone, '');
  await app.call('/request', { lead: id, service: 'decor-0' }); await step(app, id, { do: 'number' }); assert.equal((await app.lead(id)).ai, 1);
  await app.call('/chat', { lead: id, text: 'my number is +91 98765 43210' }); assert.equal((await app.lead(id)).phone, '9876543210');
  await app.call('/chat', { lead: id, text: 'or 91234 56789' }); assert.equal((await app.lead(id)).phone, '9876543210');
});

test('follow-ups come after 1, 2 and 4 days, daily when the wedding is close, and "later" waits', () => {
  const l = (sent, fu, more = {}) => ({ status: 'hot', date: day(90), requests: [{ name: 'Stage', at: hrs(sent + 5) }], deal: { quote: { at: hrs(sent), total: 1 }, fu: fu ? { n: fu[0], at: hrs(fu[1]) } : { n: 0, at: '' }, ...more } });
  assert.equal(D.isDue(l(20)), false); assert.equal(D.isDue(l(25)), true); assert.equal(D.isDue(l(90, [1, 30])), false); assert.equal(D.isDue(l(90, [1, 49])), true); assert.equal(D.isDue(l(200, [2, 80])), false); assert.equal(D.isDue(l(200, [2, 97])), true);
  assert.equal(D.isDue({ ...l(90, [1, 30]), date: day(10) }), true);
  assert.equal(D.isDue(l(90, null, { later: new Date(Date.now() + 36e5).toISOString() })), false); assert.equal(D.isDue(l(90, null, { later: hrs(1) })), true);
});

test('the rough quote form counts as a request too, without repeating a service', () => {
  const l = { status: 'needs', requests: [{ name: 'Stage decoration', vendor: '', at: hrs(3) }], contact: { need: 'Rough quote on WhatsApp: Stage decoration (Ram Decoration), Plate decor × 21', at: hrs(1) }, deal: {} };
  assert.deepEqual(D.items(l).map(i => i.name), ['Stage decoration', 'Plate decor × 21']); assert.equal(D.stage(l), 'new'); assert.equal(D.stage({ requests: [], contact: { need: 'Call me', at: hrs(1) } }), '');
});

test('messages: their language, no empty lines for what is missing, and nothing about the couple to a vendor', () => {
  const l = { name: 'Priya & Karthik', phone: '9876543210', lang: 'ta', date: '2027-02-14', hall: 'Not set', guests: '–', deal: { quote: { total: 75000 } } }, q = { items: [{ name: 'Stage', price: 75000 }], total: 75000, note: '', adv: 0, until: '' };
  assert.match(D.quoteText(l, q), /மொத்தம்: ₹75,000/); assert.doesNotMatch(D.quoteText(l, q, 'en'), /Not set|Advance|valid|\n\n\n/); for (const n of [0, 1, 2, 9]) assert.match(D.followText({ ...l, deal: { ...l.deal, fu: { n } } }), /[\u0B80-\u0BFF]/);
  const v = D.vendorText(l, { name: 'Stage', wants: 'jasmine' }); assert.doesNotMatch(v, /Priya|98765|Not set|–/); assert.match(v, /14 February 2027/);
});

test('phone alerts: signed right, once per couple in ten minutes, forgotten when turned off, and a morning alert only when needed', async () => {
  const app = await makeApp(), real = globalThis.fetch, sent = []; let code = 201; globalThis.fetch = async (u, o) => { sent.push([u, o]); return new Response(null, { status: code }); };
  try {
    const morning = async () => { const p = []; await worker.scheduled({}, { DB: app.DB }, { waitUntil: (x) => p.push(x) }); await Promise.all(p); };
    assert.equal((await app.call('/admin/push', { endpoint: 'https://push.example/abcdefghij' })).status, 401);
    const { key: pub } = await app.call('/admin/push', undefined, 'GET', key); assert.equal((await app.call('/admin/push', { endpoint: 'http://push.example/abcdefghij' }, 'POST', key)).status, 400);
    await app.call('/admin/push', { endpoint: 'https://push.example/abcdefghij' }, 'POST', key);
    await morning(); assert.equal(sent.length, 0);
    await app.call('/request', { lead: 'lead_push1', service: 'decor-0' }); await app.call('/request', { lead: 'lead_push1', service: 'photo-0' }); assert.equal(sent.length, 1);
    const [, t, k] = sent[0][1].headers.authorization.match(/^vapid t=(\S+), k=(\S+)$/), [h, b, s] = t.split('.'), bytes = (x) => Buffer.from(x, 'base64url'); assert.equal(k, pub);
    const pk = await crypto.subtle.importKey('raw', bytes(k), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pk, bytes(s), Buffer.from(h + '.' + b))); assert.equal(JSON.parse(bytes(b)).aud, 'https://push.example');
    await morning(); assert.equal(sent.length, 2); code = 410; await morning(); await morning(); assert.equal(sent.length, 3);
  } finally { globalThis.fetch = real; }
});
