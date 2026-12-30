/* Hot leads and follow-ups. No AI and no network: ./build.sh && node --test test/leads.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { makeApp } from './ai/env.mjs';
globalThis.V ||= {}; await import('../js/hot.js'); const hot = globalThis.V.hot;

const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), hrs = (n) => new Date(Date.now() - n * 36e5).toISOString();
const key = { 'x-admin-key': 'test-key' };

test('a coming date and a budget make a couple hot', async () => {
  const app = await makeApp(), set = async (id, b) => { await app.call('/session/' + id, { name: 'A', ...b }, 'PATCH'); return (await app.lead(id)).status; };
  assert.equal(await set('lead_both1', { wedding_date: day(300), budget: '₹1L to 2L' }), 'hot');
  assert.notEqual(await set('lead_date1', { wedding_date: day(300) }), 'hot');
  assert.notEqual(await set('lead_budg1', { budget: '₹1L to 2L' }), 'hot');
  assert.notEqual(await set('lead_past1', { wedding_date: day(-5), budget: '₹1L to 2L' }), 'hot');
  assert.notEqual(await set('lead_nots1', { wedding_date: day(300), budget: 'Not sure' }), 'hot');
});

test('a follow-up is noted for the owner and does not look like the couple wrote', async () => {
  const app = await makeApp(); await app.call('/session/lead_foll1', { name: 'A', wedding_date: day(90), budget: '5 lakh' }, 'PATCH');
  const was = (await app.lead('lead_foll1')).updated_at;
  assert.equal((await app.call('/admin/leads/lead_foll1', { followed: true }, 'PATCH')).status, 401);
  assert.equal((await app.call('/admin/leads/lead_foll1', { followed: true }, 'PATCH', key)).status, 200);
  const l = (await app.call('/admin/leads', undefined, 'GET', key)).leads[0];
  assert.ok(Date.parse(l.followed_at) > 0); assert.equal(l.updated_at, was);
  assert.equal((await app.call('/chat/lead_foll1')).messages.length, 0);
});

test('the update marks old couples too, and leaves the rest alone', () => {
  const db = new DatabaseSync(':memory:'), dir = new URL('../migrations/', import.meta.url), files = readdirSync(dir).sort(), run = (f) => db.exec(readFileSync(new URL(f, dir), 'utf8'));
  files.filter(f => f < '0004').forEach(run);
  const add = (id, d, b, s) => db.prepare('INSERT INTO leads (id, wedding_date, budget, status, created_at, updated_at) VALUES (?,?,?,?,?,?)').run(id, d, b, s, '', '');
  add('a', day(60), '5 lakh', 'warm'); add('b', day(-60), '5 lakh', 'warm'); add('c', day(60), '', 'new'); add('d', day(60), '5 lakh', 'booked'); add('e', 'soon', '5 lakh', 'new');
  run('0004_hot_leads.sql');
  assert.deepEqual(db.prepare('SELECT status FROM leads ORDER BY id').all().map(r => r.status), ['hot', 'warm', 'new', 'booked', 'new']);
});

test('order: asked for you, then the nearest wedding; past weddings and booked couples stay out', () => {
  const L = [['far', 'hot', 200], ['near', 'hot', 20], ['wants', 'needs', 300], ['old', 'hot', -10], ['done', 'booked', 10], ['warm', 'warm', 10]].map(([id, status, d]) => ({ id, status, date: day(d) }));
  assert.deepEqual(hot.list(L).map(l => l.id), ['wants', 'near', 'far']);
});

test('quiet after a day, and three days after a follow-up', () => {
  const s = (seen, sent) => hot.state({ status: 'hot', date: day(60), updated: hrs(seen), followed: sent === undefined ? '' : hrs(sent) });
  assert.equal(s(5), ''); assert.equal(s(30), 'quiet'); assert.equal(s(30, 2), 'followed'); assert.equal(s(100, 80), 'quiet'); assert.equal(s(1, 20), '');
});

test('the message is in their language and fits what they are waiting for', () => {
  const m = (o) => hot.message({ name: 'Priya & Karthik', status: 'hot', date: '2027-02-14', last: '', ...o });
  assert.match(m({}), /^Hi Priya, .*14 February wedding/); assert.match(m({ lang: 'tanglish' }), /eppadi pogudhu/); assert.match(m({ lang: 'ta' }), /[\u0B80-\u0BFF]/);
  assert.match(m({ status: 'needs' }), /your request/); assert.doesNotMatch(m({ status: 'needs', last: 'You: hello' }), /your request/);
  assert.match(m({ name: 'Couple 12AB', date: 'Not set' }), /^Hi, .*your wedding/);
});
