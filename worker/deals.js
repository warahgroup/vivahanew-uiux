/* Closing a quotation request on the server: the owner's steps, what the couple may see of a quotation, and their "yes".
   The rules are in js/deal.js. The deal itself (commission, lost reason, vendors asked) never goes to a couple. */
import '../js/deal.js';
import { requestsOf } from './vendors.js';

const V = globalThis.V;
const parse = (s, d) => { try { return JSON.parse(s) ?? d; } catch { return d; } };
export const dealOf = (l) => { const d = parse(l?.deal, {}); return d && typeof d === 'object' && !Array.isArray(d) ? d : {}; };
export const asLead = (l) => ({ status: l.status, date: l.wedding_date, hall: l.hall, guests: l.guests, name: l.name, lang: l.lang, requests: requestsOf(l), contact: parse(l.profile, {}).contact, deal: dealOf(l) });

/* only the quotation, and only while it is open */
export const openQuote = (l) => { if (!l) return null; const x = asLead(l), s = V.deal.stage(x), q = x.deal.quote; if (!['quoted', 'yes'].includes(s)) return null;
  return { id: q.id, items: q.items, total: q.total, note: q.note, adv: q.adv, until: q.until, yes: s === 'yes' }; };

const DONE = "UPDATE reminders SET done=1 WHERE lead_id=? AND done=0 AND (title LIKE 'Send % a quotation' OR title LIKE 'Send % a rough quote')";
const msg = (env, id, role, text, data, t) => env.DB.prepare('INSERT INTO messages (lead_id, role, text, data, created_at) VALUES (?,?,?,?,?)').bind(id, role, text, JSON.stringify(data), t);

/* one step by the owner. h: { temp, uid, istISO } from index.js. Returns { error } or { deal, status } */
export const dealStep = async (env, id, b, h) => {
  const l = await env.DB.prepare('SELECT * FROM leads WHERE id=?').bind(id).first(); if (!l) return { error: 'not found', code: 404 };
  const t = new Date().toISOString(), DB = env.DB;
  if (b.do === 'number') { // ask for their WhatsApp number in the app; the AI keeps running
    const text = V.deal.numberText(asLead(l));
    await DB.batch([msg(env, id, 'team', text, {}, t), DB.prepare('UPDATE leads SET last_text=?, unread=0 WHERE id=?').bind('You: ' + text.slice(0, 190), id)]);
    return { deal: dealOf(l), status: l.status };
  }
  const deal = V.deal.apply(dealOf(l), b, t); if (typeof deal === 'string') return { error: deal };
  let status = l.status; const jobs = [];
  if (b.do === 'quote') {
    if (['needs', 'lost'].includes(status)) status = h.temp({ ...l, status: 'new' });
    jobs.push(msg(env, id, 'team', V.deal.quoteText(asLead(l), deal.quote, deal.quote.lang), { quote: deal.quote.id }, t), DB.prepare(DONE).bind(id),
      DB.prepare('UPDATE leads SET last_text=?, unread=0, updated_at=? WHERE id=?').bind(`You: Quotation sent · ${V.deal.rs(deal.quote.total)}`, t, id));
  }
  if (b.do === 'followed') jobs.push(DB.prepare('UPDATE leads SET followed_at=? WHERE id=?').bind(t, id));
  if (b.do === 'won') { status = 'won'; const c = V.deal.lastWon({ deal }).commission, d = String(l.wedding_date || '').slice(0, 10);
    jobs.push(msg(env, id, 'event', 'Booking confirmed', {}, t), DB.prepare(DONE).bind(id));
    if (c) { const after = /^\d{4}-\d\d-\d\d$/.test(d) ? Date.parse(d + 'T10:00:00+05:30') + 864e5 : NaN;
      jobs.push(DB.prepare('INSERT INTO reminders (id, lead_id, title, due_at, kind, created_at) VALUES (?,?,?,?,?,?)').bind(h.uid('r'), id, `Collect commission ${V.deal.rs(c)} · ${l.name || 'couple'}`, h.istISO(new Date(after > Date.now() ? after : Date.now() + 7 * 864e5)), 'task', t)); } }
  if (b.do === 'lost') { status = 'lost'; jobs.push(DB.prepare(DONE).bind(id)); }
  if (b.do === 'reopen') { status = h.temp({ ...l, status: 'new' }); jobs.push(DB.prepare("DELETE FROM reminders WHERE lead_id=? AND done=0 AND title LIKE 'Collect commission %'").bind(id)); }
  await DB.batch([DB.prepare('UPDATE leads SET deal=?, status=? WHERE id=?').bind(JSON.stringify(deal), status, id), ...jobs]);
  return { deal, status };
};

/* the couple tapped "Yes" under the quotation they see */
export const sayYes = async (env, l, quote) => {
  const q = openQuote(l); if (!q || q.id !== quote) return null; if (q.yes) return q;
  const t = new Date().toISOString(), line = `Said YES to the quotation · ${V.deal.rs(q.total)}`;
  await env.DB.batch([
    env.DB.prepare("UPDATE leads SET deal=?, status=CASE WHEN status='booked' THEN status ELSE 'needs' END, unread=unread+1, last_text=?, updated_at=? WHERE id=?").bind(JSON.stringify(V.deal.apply(dealOf(l), { do: 'yes' }, t)), line, t, l.id),
    msg(env, l.id, 'event', line, {}, t)
  ]);
  return { ...q, yes: true };
};

/* a number typed in the chat, once they want a quotation and have not given one on a form */
export const typedPhone = (l, text) => { if (l.phone || !V.deal.open(asLead(l))) return ''; const m = String(text).match(/(?<![\d+])(?:\+?91[\s-]?)?([6-9]\d{4})[\s-]?(\d{5})(?!\d)/); return m ? m[1] + m[2] : ''; };

/* how many couples wait for the owner today, for the morning alert */
export const countDue = async (env) => {
  const rows = (await env.DB.prepare("SELECT status, wedding_date, hall, guests, name, lang, requests, profile, deal FROM leads WHERE requests<>'[]' OR deal<>'{}' OR profile LIKE '%ough quote%' ORDER BY updated_at DESC LIMIT 500").all()).results, end = Date.now() + 12 * 36e5;
  return V.deal.list(rows.map(asLead), end).now.length;
};
