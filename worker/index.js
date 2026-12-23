/* Vivaha API — Cloudflare Worker + D1.
   Public:  GET /api/catalogue · POST /api/chat · GET /api/chat/:lead · PATCH /api/session/:lead · POST /api/book · POST /api/meeting/cancel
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
/* one time format for every reminder (India time), so lists sort right */
const istISO = (d = new Date()) => new Date(d.getTime() + IST).toISOString().slice(0, 19) + '+05:30';

/* ---------- limits: protect the AI bill and the owner passcode ---------- */
const ip = (req) => req.headers.get('cf-connecting-ip') || 'unknown';
const slow = () => J({ error: 'slow', reply: null }, 429);
const sec = () => Math.floor(Date.now() / 1000);
const blocked = async (env, key, limit) => { const r = await env.DB.prepare('SELECT n, reset_at FROM throttle WHERE key=?').bind(key).first(); return !!(r && r.reset_at > sec() && r.n >= limit); };
const bump = (env, key, windowS) => { const t = sec(); return env.DB.prepare('INSERT INTO throttle (key, n, reset_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET n = CASE WHEN reset_at <= ? THEN 1 ELSE n + 1 END, reset_at = CASE WHEN reset_at <= ? THEN ? ELSE reset_at END').bind(key, t + windowS, t, t, t + windowS).run(); };
const allow = async (env, key, limit, windowS) => { if (await blocked(env, key, limit)) return false; await bump(env, key, windowS); return true; };

/* ---------- catalogue ---------- */
let defaultCat = null; // built from js/data.js by build.sh; used until the owner saves the catalogue
const getCatalogue = async (env, fallback = true) => {
  const r = await env.DB.prepare("SELECT value, updated_at FROM settings WHERE key='catalogue'").first();
  if (r) return { ...parse(r.value, {}), updatedAt: r.updated_at };
  if (!fallback) return null;
  if (!defaultCat) { try { const res = await env.ASSETS.fetch('https://assets.local/catalogue.default.json'); if (res.ok) defaultCat = await res.json(); } catch (e) { console.log('default catalogue', e.message); } }
  return defaultCat;
};

/* Which service groups the talk is about. Only those get full details in the prompt (faster, cheaper);
   every other service is still listed by id and name, so the AI can mention any of them. */
const GROUP_WORDS = {
  decor: /decor|stage|mandap|entrance|backdrop|light|balloon|swing|oonjal|car decor|plate|selfie|photo ?booth|ceiling|arch/i,
  flowers: /flower|garland|maalai|malai|jasmine|malli|rose|marigold|bouquet|poo\b|veni/i,
  photo: /photo|video|drone|album|candid|reel|shoot|camera|cinemat/i,
  beauty: /makeup|make-up|hair|saree|mehendi|mehndi|henna|beauty|bridal look|groom look|nail|drap/i,
  food: /food|cater|sapadu|saapadu|menu|cake|dosa|chaat|biryani|lunch|dinner|tiffin|banana leaf|ilai|sweet|dessert|counter/i,
  music: /music|nadaswaram|nadhaswaram|band|dj|dance|sangeet|singer|melam|thavil|anchor|emcee/i,
  rituals: /priest|vadhyar|iyer|ritual|homam|pooja|puja|muhurtham|thali|thaali|kasi|nalangu|nichayam|haldi|sadangu/i,
  invites: /invit|card|gift|return gift|thamboolam|thambulam|hamper|e-?invite/i,
  guests: /guest|room|stay|transport|shuttle|car\b|parking|valet|welcome|security|hampers?|accommodat/i
};
const groupsFor = (text) => Object.keys(GROUP_WORDS).filter(g => GROUP_WORDS[g].test(text || ''));
const catalogueBrief = (c, focus = []) => {
  if (!c) return 'No catalogue saved yet.';
  const v = c.vendor || {};
  const groups = Object.fromEntries((c.groups || []).map(g => [g.id, g])), all = !focus.length;
  const live = (c.services || []).filter(s => !s.hidden), full = live.filter(s => all || focus.includes(s.group)), rest = live.filter(s => !full.includes(s));
  const svc = full.map(s => `${s.id} | ${s.name} | ${groups[s.group]?.name || s.group} | ₹${Math.round(s.lo * 1000)}-${Math.round(s.hi * 1000)} ${s.unit || ''} | ${s.blurb}`).join('\n')
    + (rest.length ? `\nOTHER SERVICES (id | name | group):\n${rest.map(s => `${s.id} | ${s.name} | ${groups[s.group]?.name || s.group}`).join('\n')}` : '');
  const fn = (c.functions || []).filter(f => !f.hidden).map(f => `${f.id} | ${f.name} (${f.sub}) | ${f.when} | ${f.desc}`).join('\n');
  return `APP: Vivaha. City: ${v.city || ''}. Serves: ${v.area || ''}. Meetings: ${(v.meetDays || []).join(', ')} at ${(v.meetSlots || []).join(', ')}; places: ${(v.meetPlaces || []).join(', ')}. 
MAHALS WE KNOW: ${(c.halls || []).map(h => `${h.name} (${h.area}, ${h.cap}, ${h.stage}; ${h.note})`).join('; ')}
SERVICES (id | name | group | usual price | what):\n${svc}
FUNCTIONS (id | name | when | what):\n${fn}`;
};

/* ---------- AI ---------- */
/* Key facts never get trimmed, unlike the rolling memory line: likes, things to avoid, functions, who decides. */
const LISTS = ['likes', 'avoid', 'functions'];
const asList = (x) => (Array.isArray(x) ? x : typeof x === 'string' ? x.split(/[,;]| and /) : []).map(t => clip(String(t).trim(), 60)).filter(Boolean);
const mergeFacts = (old, f) => {
  const o = { ...parse(old, {}) }; let changed = false;
  for (const k of LISTS) { const have = o[k] || [], seen = new Set(have.map(t => t.toLowerCase())); for (const t of asList(f[k])) if (!seen.has(t.toLowerCase())) { have.push(t); seen.add(t.toLowerCase()); changed = true; } o[k] = have.slice(-15); }
  if (typeof f.decides === 'string' && f.decides.trim() && f.decides.trim() !== o.decides) { o.decides = clip(f.decides.trim(), 60); changed = true; }
  return changed ? JSON.stringify(o) : null;
};
const factsLine = (s) => { const o = parse(s, {}); return [o.likes?.length && 'loves ' + o.likes.join(', '), o.avoid?.length && "doesn't want " + o.avoid.join(', '), o.functions?.length && 'functions: ' + o.functions.join(', '), o.decides && 'decides: ' + o.decides].filter(Boolean).join('; '); };

const daysTo = (d) => { const t = Date.parse(String(d || '').slice(0, 10) + 'T00:00:00+05:30'); return isNaN(t) ? null : Math.ceil((t - Date.now()) / 864e5); };
const SYSTEM = (cat, lead, lang, focus = []) => { const prof = parse(lead.profile, {}), dl = daysTo(lead.wedding_date), kf = factsLine(lead.facts);
  return `You are "Vivaha AI", a warm friend inside the Vivaha wedding app (weddings in Tamil Nadu).
Vivaha is ONE app that shows every wedding service equally: decoration, flowers, photography, food, makeup, music, rituals, invitations, guest care. The Vivaha team can help with any of them at a free meeting.
Your job: EDUCATE. Explain things simply, like a friend who has planned many weddings. Never pressure anyone to buy.

HOW TO REPLY (follow every rule):
1. ${langRule(lang)}
2. Very short: 1 or 2 sentences, at most 35 words, like a friend texting. Never a paragraph, never a list, no headings.
3. NEVER write prices, rupee amounts, "k", "lakh" or price ranges in "reply". The app shows prices on the card. If they ask the price, say the card shows the usual range and the exact quote comes at a free meeting.
4. Teach one thing at a time: what it is, or 1 or 2 things trending right now for THAT service (examples: food: live dosa and chaat counters, millet menus, banana-leaf with fusion desserts; photo: candid + short reels, drone entry shots; makeup: soft HD and natural looks; music: nadaswaram fusion with a live band; flowers: jasmine and rose layered garlands; invitations: video invites on WhatsApp, eco seed cards; guests: shuttle cars, welcome hampers; rituals: a short guide card for guests; decor: pastel florals, floral ceilings).
4b. ALL 9 groups are equal. Never steer the talk toward decoration. If they ask something open ("what should I plan?", "what's trending?"), mix different groups and use different groups in chips. Give every service the same depth.
5. CARDS: whenever you talk about a service, put the ONE most relevant service id in "services" (the app shows a card with a picture, the price range and sample images). Only if they ask where to get it, the price or a quote: up to 4 related ids, with intent "where" or "cost".
6. The app itself shows sample images and asks "want a quote?". Don't ask that yourself.
7. Never invent business names, studios, shops, people, prices or mahals. If they ask where to get something, say the Vivaha team can arrange it for them. Never send them to other shops or websites.
8. Anyone can use Vivaha: bride, groom, parents, friends. NEVER guess gender from a name. Never call them bride, groom, "ma", "da", "di" or "anna" unless they say so. Use their first name now and then.
9. Never say "Tamil wedding" or "Vanakkam". Say "your wedding".
10. Don't ask for their budget; the app asks it. If you know it, suggest ideas that fit it.
11. ${dl !== null && dl >= 0 && dl < 14 ? `The wedding is only ${dl} days away: say it's close and focus on must-haves that can still be arranged.` : 'If the wedding date is very close, focus on must-haves.'}
12. Ask at most ONE question back, and only after giving something useful.
13. "chips": always 3 or 4 short next things to explore (2 to 5 words each), in the same language as your reply, spread across different services (not all decoration). NEVER put "next you could explore" or a list of options in "reply"; options go only in chips.
14. Never say you are a language model or which company made you. You are Vivaha AI.
Intent: "where" if they ask where/who can do it, "book" to meet the team, "cost" for price, "person" for a human, "studio" to design a stage, "share" to share with family, else "none".
facts: only what they clearly said. wedding_date as YYYY-MM-DD; budget as written (e.g. "5 lakh"). likes: short things they love (e.g. "jasmine stage", "pastel haldi"); avoid: things they don't want; functions: functions they are having; decides: who decides.
Return ONLY JSON: {"reply": string, "services": [ids], "functions": [up to 1 function id], "chips": [3-4 strings], "intent": string, "facts": {"name"?, "wedding_date"?, "hall"?, "guests"?, "budget"?, "decides"?, "likes"?: [strings], "avoid"?: [strings], "functions"?: [strings]}, "memory": "one short line of NEW lasting facts, or empty"}

${catalogueBrief(cat, focus)}

THIS PERSON: first name ${lead.name || 'unknown'}; wedding date ${lead.wedding_date || (prof.month ? 'not fixed, around ' + prof.month : 'not fixed')}${dl !== null && dl >= 0 ? ` (${dl} days away)` : ''}; mahal ${lead.hall || 'not set'}; guests ${lead.guests || '?'}; total budget ${lead.budget || 'unknown'}.
Saved plan: ${clip(lead.plan, 600)}
Key facts (never forget these): ${kf || 'none yet'}
What you remember: ${clip(lead.memory, 1500) || 'nothing yet'}`; };

/* The model sometimes slips: keep replies short, without prices or "next you could explore" lists. */
const PRICEY = /₹|\brs\.?\s?\d|\binr\b|\d[\d,.]*\s?(k|l|lakhs?|lacs?|thousand|crores?|cr)\b|\bper plate\b|\d{1,3},\d{2,3}/i;
const MENU = /^(next|you could also|you can also|you could explore|you might also|also explore|would you like to explore)/i;
const cleanReply = (t) => {
  const flat = String(t || '').replace(/\*\*|__|^#+\s*/gm, '').replace(/^\s*[-•*]\s+/gm, '').replace(/\s*\n+\s*/g, ' ').trim();
  const parts = flat.split(/(?<=[.!?])\s+/).filter(Boolean);
  let keep = parts.filter(p => !PRICEY.test(p) && !MENU.test(p)).slice(0, 2);
  while (keep.join(' ').length > 240 && keep.length > 1) keep.pop();
  let out = keep.join(' ');
  return out;
};
const DEFAULT_CHIPS = { en: ['What’s trending now', 'Explain the functions', 'Talk to a real person'], tanglish: ['Ippo enna trend', 'Functions pathi sollunga', 'Real person kitta pesanum'], ta: ['இப்போ என்ன ட்ரெண்ட்', 'சடங்குகள் பற்றி சொல்லுங்க', 'ஒருவரிடம் பேசணும்'] };
const tidy = (out, cat, lang) => {
  const ids = new Set((cat?.services || []).map(s => s.id)), fids = new Set((cat?.functions || []).map(f => f.id));
  out.reply = cleanReply(out.reply);
  out.services = (out.services || []).filter(id => !cat || ids.has(id)).slice(0, ['where', 'cost', 'book'].includes(out.intent) ? 4 : 1);
  out.functions = out.services.length ? [] : (out.functions || []).filter(id => !cat || fids.has(id)).slice(0, 1);
  out.chips = (out.chips || []).filter(c => typeof c === 'string' && c.trim()).map(c => clip(c.trim(), 40)).slice(0, 4);
  for (const c of DEFAULT_CHIPS[lang] || DEFAULT_CHIPS.en) if (out.chips.length < 3 && !out.chips.includes(c)) out.chips.push(c);
  if (!out.reply && out.services.length) out.reply = lang === 'tanglish' ? 'Inga paarunga 👇' : 'Here’s a quick look 👇';
  if (!out.reply && !out.services.length) out.reply = lang === 'tanglish' ? 'Sorry, konjam clear ah sollunga? 🌸' : 'Sorry, could you say that another way? 🌸';
  return out;
};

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
  if (env.MOCK_AI) { const q = history.at(-1)?.text || ''; return JSON.stringify({ reply: `(test reply in ${detectLang(q)}) Stage decor is trending in pastel. It costs ₹45,000 to ₹1,80,000. Next, you could explore: lights.`, services: /where/i.test(q) ? ['decor-0', 'decor-1', 'decor-2', 'decor-3', 'decor-4'] : ['decor-0'], functions: [], chips: ['Book a meeting'], intent: /book/i.test(q) ? 'book' : /where/i.test(q) ? 'where' : /person/i.test(q) ? 'person' : 'none', facts: /budget/i.test(q) ? { budget: '5 lakh' } : /love/i.test(q) ? { likes: ['jasmine stage', 'Jasmine stage'], avoid: 'loud DJ', decides: 'Parents with us' } : {}, memory: '' }); }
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
/* lead score: budget, how close the wedding is, saved ideas, price questions and a number */
const temp = (l) => { if (['booked', 'won', 'needs', 'lost'].includes(l.status)) return l.status;
  const dl = daysTo(l.wedding_date), items = (parse(l.plan, {}).items || []).length;
  const pts = (l.budget ? 1 : 0) + (dl !== null && dl >= 0 && dl <= 120 ? 1 : 0) + (dl !== null && dl >= 0 && dl <= 45 ? 1 : 0) + (items >= 2 ? 1 : 0) + (items >= 4 ? 1 : 0) + (l.price_asks >= 1 ? 1 : 0) + (l.price_asks >= 3 ? 1 : 0) + (l.phone ? 1 : 0);
  return pts >= 4 ? 'hot' : pts >= 2 ? 'warm' : 'new'; };

const chat = async (req, env, ctx) => {
  const b = await req.json().catch(() => ({}));
  const text = clip(b.text, 1000).trim(); if (!text) return bad('empty message');
  const lang = detectLang(text);
  const cat = await getCatalogue(env);
  if (!(await allow(env, 'ip:' + ip(req), 60, 60))) return slow();
  if (b.whisper) { // anonymous: answered, counted, never linked to the couple
    await env.DB.prepare('INSERT INTO whispers (text, created_at) VALUES (?,?)').bind(text, now()).run();
    const out = tidy(readJSON(await askAI(env, SYSTEM(cat, { plan: '{}', memory: '' }, lang, groupsFor(text)), [{ role: 'couple', text }])), cat, lang);
    return J({ reply: out.reply, services: out.services || [], functions: out.functions || [], chips: out.chips || [], intent: 'none', lang, whisper: true });
  }
  const lead = await ensureLead(env, b.lead); if (!lead) return bad('bad lead id');
  if (!(await allow(env, 'chat:' + lead.id, 15, 60))) return slow();
  const asksPrice = /price|cost|how much|evlo|evvalavu|rate|budget|₹|rs\.?\s?\d/i.test(text) ? 1 : 0;
  const lastMsg = b.retry ? await env.DB.prepare("SELECT role, text FROM messages WHERE lead_id=? AND role IN ('couple','ai','team') ORDER BY id DESC LIMIT 1").bind(lead.id).first() : null;
  if (!(lastMsg && lastMsg.role === 'couple' && lastMsg.text === text)) { // a "Try again" doesn't save the same question twice
    await addMsg(env, lead.id, 'couple', text);
    await env.DB.prepare('UPDATE leads SET last_text=?, unread=unread+1, lang=?, price_asks=price_asks+?, updated_at=? WHERE id=?').bind(clip(text, 200), lang, asksPrice, now(), lead.id).run();
  }
  if (!lead.ai && !b.askAI) return J({ reply: null, waiting: true, lang }); // owner has taken over; askAI = the couple tapped “Ask Vivaha AI meanwhile”
  const rows = (await env.DB.prepare("SELECT role, text FROM messages WHERE lead_id=? AND role IN ('couple','ai','team') ORDER BY id DESC LIMIT 12").bind(lead.id).all()).results.reverse();
  let out;
  const focus = groupsFor(rows.filter(r => r.role === 'couple').slice(-3).map(r => r.text).join(' ') + ' ' + text);
  try { out = readJSON(await askAI(env, SYSTEM(cat, lead, lang, focus), rows.map(r => ({ role: r.role === 'couple' ? 'couple' : 'ai', text: r.text })))); }
  catch (e) { console.log('ai error', e.message); return J({ reply: null, error: 'ai', lang }, 200); }
  tidy(out, cat, lang);
  await addMsg(env, lead.id, 'ai', out.reply, { services: out.services, functions: out.functions, chips: out.chips, intent: out.intent });
  ctx.waitUntil((async () => { // remember facts in the background
    const f = out.facts || {}, sets = [], vals = [];
    for (const k of ['name', 'wedding_date', 'hall', 'guests', 'budget']) if (f[k] && typeof f[k] === 'string') { sets.push(k + '=?'); vals.push(clip(f[k], 120)); }
    if (out.memory) { sets.push("memory=substr(trim(memory || ' · ' || ?, ' ·'), -1800)"); vals.push(clip(out.memory, 300)); }
    if (out.intent === 'person') { sets.push("status='needs'"); }
    if (typeof f.guests === 'number') { sets.push('guests=?'); vals.push(String(f.guests)); }
    const kf = mergeFacts(lead.facts, f); if (kf) { sets.push('facts=?'); vals.push(kf); }
    if (sets.length) await env.DB.prepare(`UPDATE leads SET ${sets.join(', ')} WHERE id=?`).bind(...vals, lead.id).run();
    const l2 = await env.DB.prepare('SELECT * FROM leads WHERE id=?').bind(lead.id).first();
    if (l2 && out.intent !== 'person') await env.DB.prepare('UPDATE leads SET status=? WHERE id=?').bind(temp(l2), lead.id).run();
  })());
  const f = out.facts && typeof out.facts === 'object' ? out.facts : {};
  return J({ reply: out.reply, services: out.services, functions: out.functions, chips: out.chips, intent: out.intent || 'none', lang, facts: { name: f.name || '', wedding_date: f.wedding_date || '', budget: f.budget || '' } });
};

const history = async (lead, url, env) => {
  const after = +(url.searchParams.get('after') || 0);
  const rows = (await env.DB.prepare('SELECT id, role, text, data, created_at FROM messages WHERE lead_id=? AND id>? ORDER BY id LIMIT 100').bind(lead, after).all()).results;
  const l = await env.DB.prepare('SELECT ai FROM leads WHERE id=?').bind(lead).first();
  /* the meeting as the owner's calendar has it, so a move or cancel made there reaches the couple */
  const mt = await env.DB.prepare("SELECT day, time, place FROM meetings WHERE lead_id=? AND status='booked' AND day>=? ORDER BY day LIMIT 1").bind(lead, istDate()).first();
  return J({ messages: rows.map(r => ({ ...r, data: parse(r.data, {}) })), ai: l ? !!l.ai : true, meeting: mt ? { ...mt, dayText: fmtDay(mt.day) } : null });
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
/* one couple has one meeting: the reminders made for the old time go when it moves or is cancelled */
const dropMeetingReminders = (env, lead) => env.DB.prepare("DELETE FROM reminders WHERE lead_id=? AND done=0 AND (title LIKE 'Prepare for %’s meeting%' OR title LIKE 'Send % a reminder for tomorrow')").bind(lead);
const meetingReminders = (env, l, { name, phone, day, time, place }, v = {}) => { const t = now(), dayTxt = fmtDay(day), prev = new Date(Date.parse(day + 'T00:00:00Z') - 86400000).toISOString().slice(0, 10); return [
  env.DB.prepare('INSERT INTO reminders (id, lead_id, title, due_at, kind, created_at) VALUES (?,?,?,?,?,?)').bind(uid('r'), l, `Prepare for ${name}’s meeting · ${time}, ${place}`, at(day, '9 AM'), 'task', t),
  env.DB.prepare('INSERT INTO reminders (id, lead_id, title, due_at, kind, to_phone, message, created_at) VALUES (?,?,?,?,?,?,?,?)').bind(uid('r'), l, `Send ${name} a reminder for tomorrow`, at(prev, '6 PM'), 'whatsapp', phone,
    `Hi ${name}, see you tomorrow (${dayTxt}) at ${time} · ${place}${place === 'Studio' && v.address ? ', ' + v.address : ''}. Bring any photos you love! 🌸 ${v.short || ''}`.trim(), t)
]; };
const cancelMeeting = async (req, env) => {
  const b = await req.json().catch(() => ({}));
  if (!/^[a-z0-9_-]{6,64}$/i.test(b.lead || '')) return bad('bad lead id');
  if (!(await allow(env, 'form:' + ip(req), 10, 600))) return slow();
  const l = await env.DB.prepare('SELECT * FROM leads WHERE id=?').bind(b.lead).first(); if (!l) return bad('not found', 404);
  const m = await env.DB.prepare("SELECT * FROM meetings WHERE lead_id=? AND status='booked' AND day>=? ORDER BY day LIMIT 1").bind(l.id, istDate()).first();
  if (!m) return J({ ok: true });
  const line = `Cancelled the meeting · ${fmtDay(m.day)}, ${m.time}`;
  await env.DB.batch([
    env.DB.prepare("UPDATE meetings SET status='cancelled' WHERE lead_id=? AND status='booked' AND day>=?").bind(l.id, istDate()), dropMeetingReminders(env, l.id),
    env.DB.prepare('INSERT INTO messages (lead_id, role, text, created_at) VALUES (?,?,?,?)').bind(l.id, 'event', line, now()),
    env.DB.prepare('UPDATE leads SET status=?, last_text=?, unread=unread+1, updated_at=? WHERE id=?').bind(temp({ ...l, status: 'new' }), line, now(), l.id)
  ]);
  return J({ ok: true });
};
const book = async (req, env) => {
  const b = await req.json().catch(() => ({}));
  const l = await ensureLead(env, b.lead); if (!l) return bad('bad lead id');
  if (!/^\d{4}-\d\d-\d\d$/.test(b.day || '')) return bad('day must be YYYY-MM-DD');
  if (!(await allow(env, 'form:' + ip(req), 10, 600))) return slow();
  const name = clip(b.name, 80) || l.name || 'Couple', phone = clip(b.phone, 20).replace(/[^\d+]/g, ''), time = clip(b.time, 20), place = clip(b.place, 60);
  const digits = (phone || l.phone || '').replace(/\D/g, '').length; if (digits < 10 || digits > 15) return bad('phone');
  if (await env.DB.prepare("SELECT 1 FROM meetings WHERE day=? AND time=? AND status='booked' AND (lead_id IS NULL OR lead_id<>?)").bind(b.day, time, l.id).first()) return J({ error: 'taken' }, 409);
  const cat = await getCatalogue(env), v = cat?.vendor || {};
  const id = uid('m'), t = now(), dayTxt = fmtDay(b.day);
  const old = await env.DB.prepare("SELECT 1 FROM meetings WHERE lead_id=? AND status='booked' AND day>=?").bind(l.id, istDate()).first();
  await env.DB.batch([
    env.DB.prepare("UPDATE meetings SET status='moved' WHERE lead_id=? AND status='booked' AND day>=?").bind(l.id, istDate()), dropMeetingReminders(env, l.id),
    env.DB.prepare('INSERT INTO meetings (id, lead_id, who, day, time, place, created_at) VALUES (?,?,?,?,?,?,?)').bind(id, l.id, name, b.day, time, place, t),
    env.DB.prepare("UPDATE leads SET name=?, phone=CASE WHEN ?<>'' THEN ? ELSE phone END, status='booked', updated_at=? WHERE id=?").bind(name, phone, phone, t, l.id),
    env.DB.prepare('INSERT INTO messages (lead_id, role, text, created_at) VALUES (?,?,?,?)').bind(l.id, 'event', `Meeting ${old ? 'moved to' : 'booked ·'} ${dayTxt}, ${time} · ${place}`, t),
    ...meetingReminders(env, l.id, { name, phone: phone || l.phone, day: b.day, time, place }, v)
  ]);
  return J({ ok: true, id, day: b.day, dayText: dayTxt, time, place });
};

/* chat with a real person: their answers go to the owner's inbox */
const human = async (req, env) => {
  const b = await req.json().catch(() => ({})); const l = await ensureLead(env, b.lead); if (!l) return bad('bad lead id');
  if (!(await allow(env, 'form:' + ip(req), 10, 600))) return slow();
  const name = clip(b.name, 80).trim() || l.name, phone = clip(b.phone, 20).replace(/[^\d+]/g, '') || l.phone, need = clip(b.need, 60), prefer = clip(b.prefer, 20);
  const line = `Wants a real person · ${need || 'help'} · prefers ${prefer || 'any'}${phone ? ' · ' + phone : ''}`;
  await addMsg(env, l.id, 'event', line, { need, prefer, phone });
  if (/^rough quote/i.test(need) && phone) { // a ready WhatsApp reminder for the owner to fill the price and send
    const what = need.replace(/^rough quote on whatsapp:\s*/i, '');
    await env.DB.prepare('INSERT INTO reminders (id, lead_id, title, due_at, kind, to_phone, message, created_at) VALUES (?,?,?,?,?,?,?,?)').bind(uid('r'), l.id, `Send ${name || 'the couple'} a rough quote`, istISO(), 'whatsapp', phone,
      `Hi ${name || ''}, here’s a rough quote from Vivaha for ${what || 'your wedding'}: ₹____ to ₹____. The exact price depends on your mahal and size. Happy to meet and show real samples! 🌸`, now()).run();
  }
  await env.DB.prepare("UPDATE leads SET name=?, phone=?, profile=?, status='needs', unread=unread+1, last_text=?, updated_at=? WHERE id=?")
    .bind(name || '', phone || '', clip(JSON.stringify({ ...parse(l.profile, {}), contact: { need, prefer, at: now() } }), 4000), clip(line, 200), now(), l.id).run();
  return J({ ok: true });
};

/* ---------- owner (admin) ---------- */
const sha1hex = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const safeEq = (a, b) => { if (!a || !b || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };

const admin = async (path, req, env, url) => {
  if (!env.ADMIN_KEY) return bad('ADMIN_KEY is not set on the server', 503);
  const lockKey = 'admin:' + ip(req);
  if (await blocked(env, lockKey, 5)) return bad('Too many wrong passcodes. Please wait 15 minutes and try again.', 429);
  if (!safeEq(req.headers.get('x-admin-key') || '', env.ADMIN_KEY)) { await bump(env, lockKey, 900); return bad('wrong owner key', 401); }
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
    const perDay = (await DB.prepare("SELECT date(created_at, '+330 minutes') d, COUNT(*) n FROM leads WHERE created_at>=? GROUP BY d").bind(new Date(Date.now() - 8 * 864e5).toISOString()).all()).results; // India days
    return J({ byStatus: Object.fromEntries(leads.results.map(r => [r.status, r.n])), meetings: meet.results, remindersDue: rem.n, whispers: wh.n, perDay, today });
  }
  if (seg[0] === 'leads' && !seg[1]) {
    const r = await DB.prepare("SELECT id, name, phone, wedding_date, hall, guests, budget, status, ai, lang, unread, last_text, plan, memory, facts, profile, notes, created_at, updated_at FROM leads WHERE last_text<>'' OR plan<>'{}' OR name<>'' ORDER BY updated_at DESC LIMIT 300").all();
    return J({ leads: r.results.map(l => ({ ...l, plan: parse(l.plan, {}), profile: parse(l.profile, {}), facts: parse(l.facts, {}) })) });
  }
  if (seg[0] === 'leads' && seg[1]) {
    const id = seg[1];
    if (m === 'GET') {
      const l = await DB.prepare('SELECT * FROM leads WHERE id=?').bind(id).first(); if (!l) return bad('not found', 404);
      const msgs = (await DB.prepare('SELECT id, role, text, data, created_at FROM messages WHERE lead_id=? ORDER BY id DESC LIMIT 200').bind(id).all()).results.reverse();
      return J({ lead: { ...l, plan: parse(l.plan, {}), profile: parse(l.profile, {}), facts: parse(l.facts, {}) }, messages: msgs.map(x => ({ ...x, data: parse(x.data, {}) })) });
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
    if (m === 'POST') { const b = await req.json().catch(() => ({})); if (!/^\d{4}-\d\d-\d\d$/.test(b.day || '')) return bad('day'); const id = uid('m'), clash = !!(await DB.prepare("SELECT 1 FROM meetings WHERE day=? AND time=? AND status='booked'").bind(b.day, clip(b.time, 20)).first()); await DB.prepare('INSERT INTO meetings (id, lead_id, who, day, time, place, created_at) VALUES (?,?,?,?,?,?,?)').bind(id, b.lead || null, clip(b.who, 80), b.day, clip(b.time, 20), clip(b.place, 60), now()).run(); if (b.lead) { await DB.prepare("UPDATE leads SET status='booked' WHERE id=?").bind(b.lead).run(); await addMsg(env, b.lead, 'event', `Meeting booked by the team · ${fmtDay(b.day)}, ${b.time} · ${b.place}`); } return J({ ok: true, id, clash }); }
    if (m === 'PATCH' && seg[1]) { // cancel, or move to another day, time or place; the couple's app picks it up
      const b = await req.json().catch(() => ({})), old = await DB.prepare('SELECT * FROM meetings WHERE id=?').bind(seg[1]).first(); if (!old) return bad('not found', 404);
      const l = old.lead_id ? await DB.prepare('SELECT * FROM leads WHERE id=?').bind(old.lead_id).first() : null;
      if (b.status) {
        await DB.prepare('UPDATE meetings SET status=? WHERE id=?').bind(clip(b.status, 20), old.id).run();
        if (b.status === 'cancelled' && l) { await DB.batch([dropMeetingReminders(env, l.id), DB.prepare('UPDATE leads SET status=? WHERE id=?').bind(temp({ ...l, status: 'new' }), l.id)]); await addMsg(env, l.id, 'event', `Meeting cancelled by the team · ${fmtDay(old.day)}, ${old.time}`); }
        return J({ ok: true });
      }
      const day = b.day || old.day, time = clip(b.time || old.time, 20), place = clip(b.place || old.place, 60); if (!/^\d{4}-\d\d-\d\d$/.test(day)) return bad('day');
      const clash = !!(await DB.prepare("SELECT 1 FROM meetings WHERE day=? AND time=? AND status='booked' AND id<>?").bind(day, time, old.id).first());
      await DB.prepare('UPDATE meetings SET day=?, time=?, place=? WHERE id=?').bind(day, time, place, old.id).run();
      if (l) { const cat = await getCatalogue(env); await DB.batch([dropMeetingReminders(env, l.id), ...meetingReminders(env, l.id, { name: old.who, phone: l.phone, day, time, place }, cat?.vendor || {})]); await addMsg(env, l.id, 'event', `Meeting moved by the team · ${fmtDay(day)}, ${time} · ${place}`); }
      return J({ ok: true, clash });
    }
  }
  if (seg[0] === 'reminders') {
    if (m === 'GET') return J({ reminders: (await DB.prepare("SELECT r.*, l.name lead_name FROM reminders r LEFT JOIN leads l ON l.id=r.lead_id WHERE r.done=0 OR r.created_at>=? ORDER BY r.done, r.due_at LIMIT 300").bind(new Date(Date.now() - 3 * 864e5).toISOString()).all()).results });
    if (m === 'POST') { const b = await req.json().catch(() => ({})); if (!b.title) return bad('title'); const id = uid('r'); await DB.prepare('INSERT INTO reminders (id, lead_id, title, due_at, kind, to_phone, message, created_at) VALUES (?,?,?,?,?,?,?,?)').bind(id, b.lead || null, clip(b.title, 200), isNaN(Date.parse(b.due_at)) ? istISO() : istISO(new Date(Date.parse(b.due_at))), b.kind === 'whatsapp' ? 'whatsapp' : 'task', clip(b.to_phone, 20), clip(b.message, 1000), now()).run(); return J({ ok: true, id }); }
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
          try { const c = await getCatalogue(env), r = tidy(readJSON(await askAI(env, SYSTEM(c, { plan: '{}', memory: '' }, lang, groupsFor(text)), [{ role: 'couple', text }])), c, lang); Object.assign(out, { lang, reply: r.reply, services: r.services, chips: r.chips, intent: r.intent, ms: Date.now() - t0 }); }
          catch (e) { Object.assign(out, { ok: false, error: e.message, ms: Date.now() - t0 }); }
        }
        return J(out);
      }
      if (p === '/api/catalogue' && req.method === 'GET') { const c = await getCatalogue(env, false); return J(c || { empty: true }); }
      if (Math.random() < 0.01) ctx.waitUntil(env.DB.prepare('DELETE FROM throttle WHERE reset_at < ?').bind(sec() - 3600).run().catch(() => {}));
      if (p === '/api/chat' && req.method === 'POST') return chat(req, env, ctx);
      let mm;
      if ((mm = p.match(/^\/api\/chat\/([\w-]+)$/)) && req.method === 'GET') return history(mm[1], url, env);
      if ((mm = p.match(/^\/api\/session\/([\w-]+)$/)) && req.method === 'PATCH') return session(mm[1], req, env);
      if (p === '/api/book' && req.method === 'POST') return book(req, env);
      if (p === '/api/meeting/cancel' && req.method === 'POST') return cancelMeeting(req, env);
      if (p === '/api/slots' && req.method === 'GET') { // taken meeting times, so a couple never picks a slot someone already has
        const from = /^\d{4}-\d\d-\d\d$/.test(url.searchParams.get('from') || '') ? url.searchParams.get('from') : istDate();
        return J({ taken: (await env.DB.prepare("SELECT day, time FROM meetings WHERE day>=? AND status='booked' ORDER BY day LIMIT 300").bind(from).all()).results });
      }
      if (p === '/api/human' && req.method === 'POST') return human(req, env);
      if (p.startsWith('/api/admin/')) return admin(p.slice('/api/admin/'.length), req, env, url);
      return bad('not found', 404);
    } catch (e) { console.log('error', p, e.stack || e.message); return bad('server error', 500); }
  }
};
