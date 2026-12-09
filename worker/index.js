/* Vivaha API — Cloudflare Worker + D1.
   Public:  GET /api/catalogue · POST /api/chat · GET /api/chat/:lead · PATCH /api/session/:lead · POST /api/book
   Owner:   /api/admin/*  (header x-admin-key must equal the ADMIN_KEY secret)
   Static files (index.html, admin.html, js, css) are served from the assets binding. */
import { detectLang, langRule } from './lang.js';

const J = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const bad = (msg, status = 400) => J({ error: msg }, status);
const now = () => new Date().toISOString();
const uid = (p) => p + '_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
const clip = (s, n) => String(s ?? '').slice(0, n);
const parse = (s, d) => { try { return JSON.parse(s); } catch { return d; } };
const IST = 330 * 60 * 1000;
const istDate = (d = new Date()) => new Date(d.getTime() + IST).toISOString().slice(0, 10);

/* ---------- catalogue ---------- */
let defaultCat = null; // built from js/data.js by build.sh; used until the owner saves the catalogue
const getCatalogue = async (env, fallback = true) => {
  const r = await env.DB.prepare("SELECT value, updated_at FROM settings WHERE key='catalogue'").first();
  if (r) return { ...parse(r.value, {}), updatedAt: r.updated_at };
  if (!fallback) return null;
  if (!defaultCat) { try { const res = await env.ASSETS.fetch('https://assets.local/catalogue.default.json'); if (res.ok) defaultCat = await res.json(); } catch (e) { console.log('default catalogue', e.message); } }
  return defaultCat;
};

const catalogueBrief = (c) => {
  if (!c) return 'No catalogue saved yet.';
  const v = c.vendor || {};
  const groups = Object.fromEntries((c.groups || []).map(g => [g.id, g]));
  const svc = (c.services || []).filter(s => !s.hidden).map(s => `${s.id} | ${s.name} | ${groups[s.group]?.name || s.group} | ${s.ours ? 'WE SELL' : 'explain only'} | ₹${Math.round(s.lo * 1000)}-${Math.round(s.hi * 1000)} ${s.unit || ''} | ${s.blurb}`).join('\n');
  const fn = (c.functions || []).filter(f => !f.hidden).map(f => `${f.id} | ${f.name} (${f.sub}) | ${f.when} | ${f.desc}`).join('\n');
  return `BUSINESS: ${v.business || 'our decor team'}. ${v.about || ''} City: ${v.city || ''}. Serves: ${v.area || ''}. Meetings: ${(v.meetDays || []).join(', ')} at ${(v.meetSlots || []).join(', ')}; places: ${(v.meetPlaces || []).join(', ')}. Show prices: ${v.showPrices === false ? 'NO, never quote our prices, say exact price at a free meeting' : 'yes, give ranges'}.
MAHALS WE KNOW: ${(c.halls || []).map(h => `${h.name} (${h.area}, ${h.cap}, ${h.stage}; ${h.note})`).join('; ')}
SERVICES (id | name | group | sold? | price | what):\n${svc}
FUNCTIONS (id | name | when | what):\n${fn}`;
};

/* ---------- AI ---------- */
const SYSTEM = (cat, lead, lang) => `You are "Vivaha AI", the friendly wedding guide inside the Vivaha app (weddings in Tamil Nadu).
Your job: EDUCATE FIRST. Help people understand every wedding function and service in simple words. Only after they understand, and only when they ask where to get something, show our decoration offer.

HOW TO CHAT (follow every rule):
1. ${langRule(lang)}
2. Short: 2 to 4 short sentences. Warm and friendly, at most one emoji. No headings, no long lists (max 3 bullet-like points in one sentence).
3. Anyone can use Vivaha: bride, groom, parents, friends, planners. NEVER guess gender from a name. Never call them bride, groom, "ma", "da", "di" or "anna" unless they tell you their role. Use their first name now and then.
4. Never say "Tamil wedding" or "Vanakkam". Just say "your wedding".
5. Teach with real detail. For decoration, share 2 or 3 things that are TRENDING right now across different spots: stage, entrance arch, manavarai/mandap, pathway, ceiling, photo booth, haldi/mehendi setups (e.g. pastel florals, floral ceiling drapes, temple-style brass with jasmine, neon name boards). Do the same depth for every service: what it is, what's trending, a typical price range, one honest tip.
6. CARDS: Put service ids in "services" ONLY when they ask where to get it, ask for price/quote, or want to book (intent "where", "cost" or "book"): then up to 4 related ids. Otherwise give at most ONE most relevant id, or none.
7. We only SELL services marked WE SELL (decoration). For everything else explain honestly, give the market range, and say we don't provide it.
8. Never invent services, prices or mahals that aren't in the catalogue. If unsure, say the team will confirm at a free meeting.
9. Budget: if the budget is unknown and they've asked 2 or more questions, gently ask their rough decoration budget once (e.g. "Under 1 lakh, 1 to 2 lakh, or more?"). Never push.
10. Ask at most ONE question back, and only after giving something useful.
11. Always give 3 or 4 "chips": short next things to explore, in the same language as your reply (e.g. "Trending entrance ideas", "What is manavarai?", "Stage price for my hall", "Talk to a real person").
12. Never say you are a language model or which company made you. You are Vivaha AI.
Intent: "where" if they ask where/who can do it or want our offer, "book" to meet, "cost" for price, "person" for a human, "studio" to design a stage, "share" to share with family, else "none".
Return ONLY JSON: {"reply": string, "services": [ids], "functions": [up to 1 function id], "chips": [3-4 strings], "intent": string, "facts": {"name"?, "wedding_date"?, "hall"?, "guests"?, "budget"?, "likes"?}, "memory": "one short line of NEW lasting facts, or empty"}

${catalogueBrief(cat)}

THIS PERSON: first name ${lead.name || 'unknown'}; wedding date ${lead.wedding_date || 'not fixed'}; mahal ${lead.hall || 'not set'}; guests ${lead.guests || '?'}; budget ${lead.budget || 'unknown'}.
Saved plan: ${clip(lead.plan, 600)}
What you remember: ${clip(lead.memory, 1500) || 'nothing yet'}`;

/* GROK_API secret: a Groq key (gsk_…) or an xAI Grok key (xai-…). Both speak the OpenAI chat format.
   Without it, Cloudflare Workers AI answers. */
const PROVIDERS = {
  groq: { url: 'https://api.groq.com/openai/v1/chat/completions', models: ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile'], extra: { reasoning_effort: 'low' } },
  xai: { url: 'https://api.x.ai/v1/chat/completions', models: ['grok-4.7'], extra: { reasoning_effort: 'low' } }
};
const providerOf = (key) => key ? (/^xai-/.test(key) ? 'xai' : 'groq') : null;
const callChat = async (env, system, history) => {
  const P = PROVIDERS[providerOf(env.GROK_API)], models = env.AI_MODEL ? [env.AI_MODEL, ...P.models] : P.models;
  const messages = [{ role: 'system', content: system }, ...history.map(m => ({ role: m.role === 'couple' ? 'user' : 'assistant', content: m.text }))];
  let last;
  for (const model of models) for (const tries of [{ ...P.extra, response_format: { type: 'json_object' } }, {}]) {
    const r = await fetch(P.url, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.GROK_API }, body: JSON.stringify({ model, messages, max_tokens: 900, ...tries }) });
    if (r.ok) { const d = await r.json(); const t = d.choices?.[0]?.message?.content; if (t) return t; }
    last = r.status + ' ' + clip(await r.text().catch(() => ''), 200); console.log('ai', model, last);
    if (r.status === 401 || r.status === 403) throw new Error('bad GROK_API key: ' + last);
    if (r.status !== 400) break; // 400 = try again without the extras; otherwise next model
  }
  throw new Error('chat failed ' + last);
};

const callWorkersAI = async (env, system, history) => {
  const messages = [{ role: 'system', content: system }, ...history.map(m => ({ role: m.role === 'couple' ? 'user' : 'assistant', content: m.text }))];
  for (const model of ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct-fp8']) {
    try { const r = await env.AI.run(model, { messages, max_tokens: 700 }); const t = typeof r.response === 'string' ? r.response : JSON.stringify(r.response); if (t) return t; } catch (e) { console.log('workers ai', model, e.message); }
  }
  throw new Error('workers ai failed');
};

const askAI = async (env, system, history) => {
  if (env.MOCK_AI) return JSON.stringify({ reply: `(test reply in ${detectLang(history.at(-1)?.text || '')})`, services: ['decor-0'], functions: [], chips: ['Book a meeting'], intent: /book/i.test(history.at(-1)?.text) ? 'book' : 'none', facts: {}, memory: '' });
  if (env.GROK_API) { try { return await callChat(env, system, history); } catch (e) { console.log(e.message); if (!env.AI) throw e; } }
  if (env.AI) return callWorkersAI(env, system, history);
  throw new Error('no AI configured');
};

const readJSON = (t) => { const m = String(t).match(/\{[\s\S]*\}/); const o = m ? parse(m[0], null) : null; return o && typeof o.reply === 'string' ? o : { reply: String(t).trim().slice(0, 800), services: [], functions: [], chips: [], intent: 'none', facts: {}, memory: '' }; };

/* ---------- leads ---------- */
const ensureLead = async (env, id) => {
  if (!/^[a-z0-9_-]{6,64}$/i.test(id || '')) return null;
  let l = await env.DB.prepare('SELECT * FROM leads WHERE id=?').bind(id).first();
  if (!l) { const t = now(); await env.DB.prepare('INSERT INTO leads (id, created_at, updated_at) VALUES (?,?,?)').bind(id, t, t).run(); l = await env.DB.prepare('SELECT * FROM leads WHERE id=?').bind(id).first(); }
  return l;
};
const addMsg = (env, lead, role, text, data = {}) => env.DB.prepare('INSERT INTO messages (lead_id, role, text, data, created_at) VALUES (?,?,?,?,?)').bind(lead, role, clip(text, 4000), JSON.stringify(data), now()).run();
const temp = (l) => l.status === 'booked' || l.status === 'won' || l.status === 'needs' ? l.status : l.price_asks >= 3 ? 'hot' : (l.price_asks >= 1 || (parse(l.plan, {}).items || []).length >= 2) ? 'warm' : 'new';

const chat = async (req, env, ctx) => {
  const b = await req.json().catch(() => ({}));
  const text = clip(b.text, 1000).trim(); if (!text) return bad('empty message');
  const lang = detectLang(text);
  const cat = await getCatalogue(env);
  if (b.whisper) { // anonymous: answered, counted, never linked to the couple
    await env.DB.prepare('INSERT INTO whispers (text, created_at) VALUES (?,?)').bind(text, now()).run();
    const out = readJSON(await askAI(env, SYSTEM(cat, { plan: '{}', memory: '' }, lang), [{ role: 'couple', text }]));
    return J({ reply: out.reply, services: out.services || [], functions: out.functions || [], chips: out.chips || [], intent: 'none', lang, whisper: true });
  }
  const lead = await ensureLead(env, b.lead); if (!lead) return bad('bad lead id');
  const asksPrice = /price|cost|how much|evlo|evvalavu|rate|budget|₹|rs\.?\s?\d/i.test(text) ? 1 : 0;
  await addMsg(env, lead.id, 'couple', text);
  await env.DB.prepare('UPDATE leads SET last_text=?, unread=unread+1, lang=?, price_asks=price_asks+?, updated_at=? WHERE id=?').bind(clip(text, 200), lang, asksPrice, now(), lead.id).run();
  if (!lead.ai) return J({ reply: null, waiting: true, lang }); // owner has taken over
  const rows = (await env.DB.prepare("SELECT role, text FROM messages WHERE lead_id=? AND role IN ('couple','ai','team') ORDER BY id DESC LIMIT 12").bind(lead.id).all()).results.reverse();
  let out;
  try { out = readJSON(await askAI(env, SYSTEM(cat, lead, lang), rows.map(r => ({ role: r.role === 'couple' ? 'couple' : 'ai', text: r.text })))); }
  catch (e) { console.log('ai error', e.message); return J({ reply: null, error: 'ai', lang }, 200); }
  const ids = new Set((cat?.services || []).map(s => s.id)), fids = new Set((cat?.functions || []).map(f => f.id));
  out.services = (out.services || []).filter(id => !cat || ids.has(id)).slice(0, ['where', 'cost', 'book'].includes(out.intent) ? 4 : 1);
  out.functions = out.services.length ? [] : (out.functions || []).filter(id => !cat || fids.has(id)).slice(0, 1);
  out.chips = (out.chips || []).filter(c => typeof c === 'string').map(c => clip(c, 60)).slice(0, 4);
  await addMsg(env, lead.id, 'ai', out.reply, { services: out.services, functions: out.functions, chips: out.chips, intent: out.intent });
  ctx.waitUntil((async () => { // remember facts in the background
    const f = out.facts || {}, sets = [], vals = [];
    for (const k of ['name', 'wedding_date', 'hall', 'guests', 'budget']) if (f[k] && typeof f[k] === 'string') { sets.push(k + '=?'); vals.push(clip(f[k], 120)); }
    if (out.memory) { sets.push("memory=substr(trim(memory || ' · ' || ?, ' ·'), -1800)"); vals.push(clip(out.memory, 300)); }
    if (out.intent === 'person') { sets.push("status='needs'"); }
    if (sets.length) await env.DB.prepare(`UPDATE leads SET ${sets.join(', ')} WHERE id=?`).bind(...vals, lead.id).run();
    const l2 = await env.DB.prepare('SELECT * FROM leads WHERE id=?').bind(lead.id).first();
    if (l2 && out.intent !== 'person') await env.DB.prepare('UPDATE leads SET status=? WHERE id=?').bind(temp(l2), lead.id).run();
  })());
  return J({ reply: out.reply, services: out.services, functions: out.functions, chips: out.chips, intent: out.intent || 'none', lang });
};

const history = async (lead, url, env) => {
  const after = +(url.searchParams.get('after') || 0);
  const rows = (await env.DB.prepare('SELECT id, role, text, data, created_at FROM messages WHERE lead_id=? AND id>? ORDER BY id LIMIT 100').bind(lead, after).all()).results;
  const l = await env.DB.prepare('SELECT ai FROM leads WHERE id=?').bind(lead).first();
  return J({ messages: rows.map(r => ({ ...r, data: parse(r.data, {}) })), ai: l ? !!l.ai : true });
};

const session = async (lead, req, env) => {
  const l = await ensureLead(env, lead); if (!l) return bad('bad lead id');
  const b = await req.json().catch(() => ({}));
  const sets = [], vals = [];
  for (const k of ['name', 'phone', 'wedding_date', 'hall', 'guests', 'budget']) if (typeof b[k] === 'string') { sets.push(k + '=?'); vals.push(clip(b[k], 120)); }
  if (b.plan) { sets.push('plan=?'); vals.push(clip(JSON.stringify(b.plan), 8000)); }
  if (b.profile) { sets.push('profile=?'); vals.push(clip(JSON.stringify({ ...parse(l.profile, {}), ...b.profile }), 4000)); }
  if (b.event) { await addMsg(env, l.id, 'event', clip(b.event, 300)); }
  if (!sets.length) return J({ ok: true });
  await env.DB.prepare(`UPDATE leads SET ${sets.join(', ')}, updated_at=? WHERE id=?`).bind(...vals, now(), l.id).run();
  const l2 = await env.DB.prepare('SELECT * FROM leads WHERE id=?').bind(l.id).first();
  await env.DB.prepare('UPDATE leads SET status=? WHERE id=?').bind(temp(l2), l.id).run();
  return J({ ok: true });
};

/* booking: meeting + owner task + a WhatsApp reminder for the owner to send */
const fmtDay = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const at = (iso, time) => { const m = String(time).match(/(\d{1,2})(?::(\d\d))?\s*(AM|PM)?/i); let h = m ? +m[1] : 10; if (m && m[3] && /pm/i.test(m[3]) && h < 12) h += 12; if (m && m[3] && /am/i.test(m[3]) && h === 12) h = 0; return `${iso}T${String(h).padStart(2, '0')}:${m && m[2] ? m[2] : '00'}:00+05:30`; };
const book = async (req, env) => {
  const b = await req.json().catch(() => ({}));
  const l = await ensureLead(env, b.lead); if (!l) return bad('bad lead id');
  if (!/^\d{4}-\d\d-\d\d$/.test(b.day || '')) return bad('day must be YYYY-MM-DD');
  const name = clip(b.name, 80) || l.name || 'Couple', phone = clip(b.phone, 20).replace(/[^\d+]/g, ''), time = clip(b.time, 20), place = clip(b.place, 60);
  const cat = await getCatalogue(env), v = cat?.vendor || {};
  const id = uid('m'), t = now(), dayTxt = fmtDay(b.day);
  const prev = new Date(Date.parse(b.day + 'T00:00:00Z') - 86400000).toISOString().slice(0, 10);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO meetings (id, lead_id, who, day, time, place, created_at) VALUES (?,?,?,?,?,?,?)').bind(id, l.id, name, b.day, time, place, t),
    env.DB.prepare("UPDATE leads SET name=?, phone=CASE WHEN ?<>'' THEN ? ELSE phone END, status='booked', updated_at=? WHERE id=?").bind(name, phone, phone, t, l.id),
    env.DB.prepare('INSERT INTO messages (lead_id, role, text, created_at) VALUES (?,?,?,?)').bind(l.id, 'event', `Meeting booked · ${dayTxt}, ${time} · ${place}`, t),
    env.DB.prepare('INSERT INTO reminders (id, lead_id, title, due_at, kind, created_at) VALUES (?,?,?,?,?,?)').bind(uid('r'), l.id, `Prepare for ${name}’s meeting · ${time}, ${place}`, at(b.day, '9 AM'), 'task', t),
    env.DB.prepare('INSERT INTO reminders (id, lead_id, title, due_at, kind, to_phone, message, created_at) VALUES (?,?,?,?,?,?,?,?)').bind(uid('r'), l.id, `Send ${name} a reminder for tomorrow`, at(prev, '6 PM'), 'whatsapp', phone,
      `Hi ${name}, see you tomorrow (${dayTxt}) at ${time} · ${place}${place === 'Studio' && v.address ? ', ' + v.address : ''}. Bring any photos you love! 🌸 ${v.short || ''}`.trim(), t)
  ]);
  return J({ ok: true, id, day: b.day, dayText: dayTxt, time, place });
};

/* ---------- owner (admin) ---------- */
const sha1hex = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const safeEq = (a, b) => { if (!a || !b || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };

const admin = async (path, req, env, url) => {
  if (!env.ADMIN_KEY) return bad('ADMIN_KEY is not set on the server', 503);
  if (!safeEq(req.headers.get('x-admin-key') || '', env.ADMIN_KEY)) return bad('wrong owner key', 401);
  const m = req.method, DB = env.DB, seg = path.split('/').filter(Boolean); // ['leads', id, 'reply']
  if (seg[0] === 'check') return J({ ok: true, ai: providerOf(env.GROK_API) || 'workers-ai', cloudinary: !!(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_SECRET) });
  if (seg[0] === 'catalogue' && m === 'PUT') {
    const b = await req.json().catch(() => null);
    if (!b || b.version !== 1 || !Array.isArray(b.services) || !Array.isArray(b.functions)) return bad('not a catalogue');
    const s = JSON.stringify(b); if (s.length > 900000) return bad('catalogue too big. Use Cloudinary photos, not pasted images.');
    await DB.prepare("INSERT INTO settings (key, value, updated_at) VALUES ('catalogue', ?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at").bind(s, now()).run();
    return J({ ok: true });
  }
  if (seg[0] === 'upload-sign' && m === 'POST') {
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) return bad('Cloudinary is not set up yet', 503);
    const timestamp = Math.floor(Date.now() / 1000), folder = 'vivaha';
    return J({ cloudName: env.CLOUDINARY_CLOUD_NAME, apiKey: env.CLOUDINARY_API_KEY, timestamp, folder, signature: await sha1hex(`folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`) });
  }
  if (seg[0] === 'overview') {
    const today = istDate();
    const [leads, meet, rem, wh] = await Promise.all([
      DB.prepare("SELECT status, COUNT(*) n FROM leads GROUP BY status").all(),
      DB.prepare('SELECT * FROM meetings WHERE day>=? AND status=\'booked\' ORDER BY day, time LIMIT 20').bind(today).all(),
      DB.prepare('SELECT COUNT(*) n FROM reminders WHERE done=0 AND due_at<=?').bind(today + 'T23:59:59+05:30').first(),
      DB.prepare('SELECT COUNT(*) n FROM whispers WHERE created_at>=?').bind(new Date(Date.now() - 7 * 864e5).toISOString()).first()
    ]);
    const perDay = (await DB.prepare("SELECT substr(created_at,1,10) d, COUNT(*) n FROM leads WHERE created_at>=? GROUP BY d").bind(new Date(Date.now() - 7 * 864e5).toISOString()).all()).results;
    return J({ byStatus: Object.fromEntries(leads.results.map(r => [r.status, r.n])), meetings: meet.results, remindersDue: rem.n, whispers: wh.n, perDay, today });
  }
  if (seg[0] === 'leads' && !seg[1]) {
    const r = await DB.prepare("SELECT id, name, phone, wedding_date, hall, guests, budget, status, ai, lang, unread, last_text, plan, memory, profile, notes, created_at, updated_at FROM leads WHERE last_text<>'' OR plan<>'{}' OR name<>'' ORDER BY updated_at DESC LIMIT 300").all();
    return J({ leads: r.results.map(l => ({ ...l, plan: parse(l.plan, {}), profile: parse(l.profile, {}) })) });
  }
  if (seg[0] === 'leads' && seg[1]) {
    const id = seg[1];
    if (m === 'GET') {
      const l = await DB.prepare('SELECT * FROM leads WHERE id=?').bind(id).first(); if (!l) return bad('not found', 404);
      const msgs = (await DB.prepare('SELECT id, role, text, data, created_at FROM messages WHERE lead_id=? ORDER BY id DESC LIMIT 200').bind(id).all()).results.reverse();
      return J({ lead: { ...l, plan: parse(l.plan, {}), profile: parse(l.profile, {}) }, messages: msgs.map(x => ({ ...x, data: parse(x.data, {}) })) });
    }
    if (m === 'PATCH') {
      const b = await req.json().catch(() => ({})), sets = [], vals = [];
      for (const k of ['name', 'phone', 'wedding_date', 'hall', 'guests', 'budget', 'status', 'notes', 'memory']) if (typeof b[k] === 'string') { sets.push(k + '=?'); vals.push(clip(b[k], 2000)); }
      if (typeof b.ai === 'boolean') { sets.push('ai=?'); vals.push(b.ai ? 1 : 0); await addMsg(env, id, 'event', b.ai ? 'Handed back to AI' : 'Owner took over the chat · AI paused'); }
      if (b.read) { sets.push('unread=0'); }
      if (!sets.length) return J({ ok: true });
      await DB.prepare(`UPDATE leads SET ${sets.join(', ')} WHERE id=?`).bind(...vals, id).run();
      return J({ ok: true });
    }
    if (m === 'POST' && seg[2] === 'reply') {
      const b = await req.json().catch(() => ({})); const text = clip(b.text, 2000).trim(); if (!text) return bad('empty');
      const was = await DB.prepare('SELECT ai FROM leads WHERE id=?').bind(id).first(); if (!was) return bad('not found', 404);
      if (was.ai) await addMsg(env, id, 'event', 'Owner took over the chat · AI paused');
      await addMsg(env, id, 'team', text);
      await DB.prepare("UPDATE leads SET ai=0, unread=0, last_text=?, updated_at=? WHERE id=?").bind('You: ' + clip(text, 190), now(), id).run();
      return J({ ok: true });
    }
  }
  if (seg[0] === 'meetings') {
    if (m === 'GET') { const from = url.searchParams.get('from') || istDate(); return J({ meetings: (await DB.prepare('SELECT * FROM meetings WHERE day>=? ORDER BY day, time LIMIT 200').bind(from).all()).results }); }
    if (m === 'POST') { const b = await req.json().catch(() => ({})); if (!/^\d{4}-\d\d-\d\d$/.test(b.day || '')) return bad('day'); const id = uid('m'); await DB.prepare('INSERT INTO meetings (id, lead_id, who, day, time, place, created_at) VALUES (?,?,?,?,?,?,?)').bind(id, b.lead || null, clip(b.who, 80), b.day, clip(b.time, 20), clip(b.place, 60), now()).run(); if (b.lead) { await DB.prepare("UPDATE leads SET status='booked' WHERE id=?").bind(b.lead).run(); await addMsg(env, b.lead, 'event', `Meeting booked by the team · ${fmtDay(b.day)}, ${b.time} · ${b.place}`); } return J({ ok: true, id }); }
    if (m === 'PATCH' && seg[1]) { const b = await req.json().catch(() => ({})); await DB.prepare('UPDATE meetings SET status=? WHERE id=?').bind(clip(b.status, 20), seg[1]).run(); return J({ ok: true }); }
  }
  if (seg[0] === 'reminders') {
    if (m === 'GET') return J({ reminders: (await DB.prepare("SELECT r.*, l.name lead_name FROM reminders r LEFT JOIN leads l ON l.id=r.lead_id WHERE r.done=0 OR r.created_at>=? ORDER BY r.done, r.due_at LIMIT 300").bind(new Date(Date.now() - 3 * 864e5).toISOString()).all()).results });
    if (m === 'POST') { const b = await req.json().catch(() => ({})); if (!b.title) return bad('title'); const id = uid('r'); await DB.prepare('INSERT INTO reminders (id, lead_id, title, due_at, kind, to_phone, message, created_at) VALUES (?,?,?,?,?,?,?,?)').bind(id, b.lead || null, clip(b.title, 200), clip(b.due_at || now(), 40), b.kind === 'whatsapp' ? 'whatsapp' : 'task', clip(b.to_phone, 20), clip(b.message, 1000), now()).run(); return J({ ok: true, id }); }
    if (m === 'PATCH' && seg[1]) { const b = await req.json().catch(() => ({})); const sets = [], vals = []; if (typeof b.done === 'boolean') { sets.push('done=?'); vals.push(b.done ? 1 : 0); } if (b.sent) { sets.push('sent_at=?', 'done=1'); vals.push(now()); } if (typeof b.message === 'string') { sets.push('message=?'); vals.push(clip(b.message, 1000)); } if (sets.length) await DB.prepare(`UPDATE reminders SET ${sets.join(', ')} WHERE id=?`).bind(...vals, seg[1]).run(); return J({ ok: true }); }
    if (m === 'DELETE' && seg[1]) { await DB.prepare('DELETE FROM reminders WHERE id=?').bind(seg[1]).run(); return J({ ok: true }); }
  }
  if (seg[0] === 'whispers') return J({ whispers: (await DB.prepare('SELECT text, created_at FROM whispers ORDER BY id DESC LIMIT 300').all()).results });
  return bad('not found', 404);
};

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), p = url.pathname;
    if (!p.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      if (p === '/api/health') {
        const out = { ok: true, ai: providerOf(env.GROK_API) || (env.AI ? 'workers-ai' : 'none') };
        if (url.searchParams.has('ai') && env.ADMIN_KEY && safeEq(req.headers.get('x-admin-key') || '', env.ADMIN_KEY)) { // owner-only smoke test used by the deploy workflow; stores nothing
          const t0 = Date.now(), text = url.searchParams.get('ai') || 'stage decoration evlo aagum?', lang = detectLang(text);
          try { const r = readJSON(await askAI(env, SYSTEM(await getCatalogue(env), { plan: '{}', memory: '' }, lang), [{ role: 'couple', text }])); Object.assign(out, { lang, reply: r.reply, services: r.services, intent: r.intent, ms: Date.now() - t0 }); }
          catch (e) { Object.assign(out, { ok: false, error: e.message, ms: Date.now() - t0 }); }
        }
        return J(out);
      }
      if (p === '/api/catalogue' && req.method === 'GET') { const c = await getCatalogue(env, false); return J(c || { empty: true }); }
      if (p === '/api/chat' && req.method === 'POST') return chat(req, env, ctx);
      let mm;
      if ((mm = p.match(/^\/api\/chat\/([\w-]+)$/)) && req.method === 'GET') return history(mm[1], url, env);
      if ((mm = p.match(/^\/api\/session\/([\w-]+)$/)) && req.method === 'PATCH') return session(mm[1], req, env);
      if (p === '/api/book' && req.method === 'POST') return book(req, env);
      if (p === '/api/human' && req.method === 'POST') { const b = await req.json().catch(() => ({})); const l = await ensureLead(env, b.lead); if (!l) return bad('bad lead id'); if (b.name && !l.name) await env.DB.prepare('UPDATE leads SET name=? WHERE id=?').bind(clip(b.name, 80), l.id).run(); await addMsg(env, l.id, 'event', 'Asked to chat with a real person'); await env.DB.prepare("UPDATE leads SET status='needs', unread=unread+1, last_text=?, updated_at=? WHERE id=?").bind('Wants to talk to a real person', now(), l.id).run(); return J({ ok: true }); }
      if (p.startsWith('/api/admin/')) return admin(p.slice('/api/admin/'.length), req, env, url);
      return bad('not found', 404);
    } catch (e) { console.log('error', p, e.stack || e.message); return bad('server error', 500); }
  }
};
