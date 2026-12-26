/* The vendors on the server: who does what, how the AI talks about them, and quotation requests.
   The list itself is js/vendors.js; the owner's changes (phones, photos, new vendors) are in settings under 'vendors'. */
import '../js/vendors.js';
import { okText } from './guard.js';

const V = globalThis.V;
const clip = (s, n) => String(s ?? '').slice(0, n);
const parse = (s, d) => { try { return JSON.parse(s) ?? d; } catch { return d; } };

/* ---------- the list ---------- */
const saved = async (env) => { const r = await env.DB.prepare("SELECT value FROM settings WHERE key='vendors'").first(); return r ? parse(r.value, {}) : {}; };
export const loadVendors = async (env) => V.mergeVendors(await saved(env));
/* couples never get a phone number or a hidden vendor */
export const publicVendors = (list) => list.filter(v => !v.hidden).map(({ phone, ...v }) => v);
const photoOk = (u) => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u) && u.length < 500;
/* one vendor at a time, so saving one never undoes a change to another */
export const saveVendor = async (env, id, b) => {
  if (!/^[a-z0-9-]{2,40}$/.test(id)) return 'bad vendor id';
  const name = clip(b?.name, 80).trim(); if (!name) return 'the vendor needs a name';
  const v = { name, hidden: !!b.hidden, services: [...new Set([].concat(b.services || []))].filter(s => typeof s === 'string' && /^[\w-]{1,60}$/.test(s)).slice(0, 120), photos: [].concat(b.photos || []).filter(photoOk).slice(0, 8) };
  for (const [k, n] of [['phone', 60], ['place', 80], ['note', 300], ['price', 80], ['tag', 30]]) v[k] = clip(b[k], n).trim();
  await write(env, id, JSON.stringify(v)); return null;
};
const write = (env, id, json) => env.DB.prepare("INSERT INTO settings (key, value, updated_at) VALUES ('vendors', json_set('{}', ?, json(?)), ?) ON CONFLICT(key) DO UPDATE SET value=json_set(value, ?, json(?)), updated_at=excluded.updated_at").bind(`$."${id}"`, json, new Date().toISOString(), `$."${id}"`, json).run();
/* only vendors the owner added can be deleted; the others can be hidden */
export const deleteVendor = async (env, id) => { if (!/^[a-z0-9-]{2,40}$/.test(id) || V.defaultVendors.some(v => v.id === id)) return false; await env.DB.prepare("UPDATE settings SET value=json_remove(value, ?) WHERE key='vendors'").bind(`$."${id}"`).run(); return true; };

/* ---------- what the AI is told ---------- */
/* the talk is about these groups; words the older list in index.js doesn't have, and Tamil script */
const MORE = {
  decor: /டெக்கர|அலங்கார|மேடை|மணவறை|manavarai|மண்டப அல|தோரண|பந்தல்|லைட்/i, flowers: /மாலை|பூ(?!ஜ)|மல்லி/i, photo: /stream|\bled\b|live screen|photographer|போட்டோ|ஃபோட்டோ|புகைப்பட|வீடியோ|ட்ரோன்/i,
  food: /சாப்பா|கேட்டரிங்|சமையல|உணவு|டிபன்|water bottle/i, music: /pyro|orchestra|choreograph|நாதஸ்வர|நாதசுவர|டிஜே|இசை|மேளம்|தவில்/i, rituals: /ஐயர்|வாத்தியார்|பூஜை|ஹோம|சீர்/i,
  invites: /printer|website|பத்திரிகை|அழைப்பிதழ்|தாம்பூல/i, guests: /mahal|\bhall\b|venue|horse|generator|மஹால்|மகால்|மண்டபம்|கார்|ரூம்/i
};
const named = (list, text) => list.filter(v => v.name.length > 6 && String(text || '').toLowerCase().includes(v.name.toLowerCase().split(/\s+(?:&|photography|catering|events)/)[0].trim()) && v.name.split(/\s+/).length > 1);
export const vendorFocus = (list, focus, text) => [...new Set([...Object.keys(MORE).filter(g => MORE[g].test(text || '')), ...named(list, text).flatMap(v => [v.services[0]?.split('-')[0]]), ...focus])].filter(g => g && MORE[g]).slice(0, 3);

/* the full name stands under "About them" */
const shortName = (n) => n.replace(/ Decoration Centre| Events & Decoration$/, '').replace(/ & (DJ Service|Co|Saree Box Folding)$/, '');
const RULES = {
  decor: (own) => `${own ? 'Always write the full name "Sivam Events & Decoration" and call them "our own team" when you suggest them. Suggest the first vendor listed for that service, but don\'t push; if they ask about another vendor, talk about that one. If they want someone other than Sivam, suggest Sri Lakshmi & Co first. Sivam may add some free services depending on the budget: only the quotation says which, never promise it. ' : 'They chose another decorator: help with that one and never bring up Sivam. '}Decoration budget under 30 thousand: suggest 10K Decors, but never for the mandap (manavarai). 10K Decors has a fixed price and adds nothing free. Card prices are only starting prices. If the wedding date or mahal is not set, ask for it before suggesting a vendor; if you don't know the mahal, ask if it is in or near Thanjavur. Don't ask for a design photo. For a stage, say once that the entrance arch, pathway and lighting can go in the same quotation. If they name a decorator who is not listed: yes, we can help; say that one is not our vendor, but the Vivaha team talks to them, helps with the price and gives design ideas.`,
  flowers: () => 'Share a design idea or two, but they decide: the vendors make any design they give. The Vivaha team chats with them about the design and gives the price.',
  photo: () => 'Studio 9 is the top pick. When they want any photography, begin with "Yes, Studio 9 can do that. I\'ll add it to your quotation request." in their language, and fill "request". Arun Photography is budget-friendly and charges by the hour, Balaji is mid-range. Live streaming and LED wall: only Movi Digital Graphics and AMN. Instant prints: Studio 9; if they want someone else, the Vivaha team finds one.',
  food: () => 'All caterers are equal and all cook well: never pick or rank one, and don\'t list them all, the app shows the list. If they can\'t decide, tell them to talk to the Vivaha team and then decide. Mohan (NATHI Waters) is first only for named water bottles.',
  music: () => 'All DJs are equal, and so are the nadaswaram groups: never pick one. Cold pyro and pathway effects: Sivam Events & Decoration may do it, so say "maybe, we\'ll confirm". For band, choreographer, anchor, games and kids the Vivaha team arranges it; don\'t mention Sivam there.',
  rituals: () => 'No vendor list. First ask if they already know someone. If not, the Vivaha team finds a local person.',
  invites: () => 'All four printers are equal: never pick one. Video invites and wedding websites: only Motion Invite.',
  guests: () => 'No vendor names. The Vivaha team arranges all of it: ask for what is missing of date, place, budget and needs, one at a time.',
  beauty: () => 'No vendors yet: say you can\'t name one, and the Vivaha team can help.'
};
export const vendorBrief = (list, services, focus, noOwn) => {
  const parts = focus.map(g => { const by = new Map(), seen = new Map();
    for (const s of services.filter(s => s.group === g && !s.hidden)) { const w = V.vendorsFor(s.id, { noOwn, from: list }); if (!w.list.length) continue; const k = w.list.map(v => shortName(v.name)).join(', '); by.set(k, [...(by.get(k) || []), s.id]); w.list.forEach(v => seen.set(v.name, v)); }
    const lines = [...by].map(([names, ids]) => `${ids.join(' ')}: ${names}`).join('\n');
    const about = g === 'food' ? '' : [...seen.values()].filter(v => v.note || v.place).map(v => `${v.name}: ${[v.place, v.note].filter(Boolean).join('. ')}`).join('\n');
    return `[${g}] ${RULES[g] ? RULES[g](!noOwn) : ''}${lines ? `\nWho does it, first one first:\n${lines}` : ''}${about ? `\nAbout them:\n${about}` : ''}`; });
  return `VENDORS. You may name only the vendors listed here, and only for the service they asked about; name one or two at most. Never write a vendor's price or phone number: the app's card shows what there is, and the exact price comes with the quotation from the Vivaha team. Never say a vendor is free on a date; the team checks. "Is this one better than that one?": never pick a side, say it depends on the design and style they like.
"request": fill it when they want a quotation, choose a vendor, or want photography: {"service": the one service id, "vendor": the vendor's name as listed, or the name they gave, or "", "wants": what they want in a few words, only from their messages}. The app then sends it to the Vivaha team, so say you added it to their quotation request. Otherwise all three are "" and you never say something was added or sent.
${parts.length ? parts.join('\n') : 'If they ask who does something, say the app lists the vendors under each service in Learn.'}`;
};

/* ---------- quotation requests ---------- */
const norm = (s) => String(s || '').toLowerCase().replace(/&|\band\b/g, ' ').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
const VAGUE = /^(dj|sri|the|gm|vivaha|decors?|decorations?|photography|catering|printer|events?)$/;
/* "Ram", "ram decorators" and "Sri Lakshmi" all find their vendor; "DJ" alone finds nobody */
const matchVendor = (list, name) => { const n = norm(name); if (n.length < 2) return null; const exact = list.find(v => norm(v.name) === n); if (exact) return exact; if (VAGUE.test(n)) return null;
  const [a, b = ''] = n.split(' ');
  return list.find(v => { const m = norm(v.name); return m.startsWith(n + ' ') || n.startsWith(m + ' ') || (a.length > 2 && !VAGUE.test(a) && m.startsWith(a + ' decor') && b.startsWith('decor')); }) || null; };
/* the AI's or the app's request, checked: a real service, a vendor who does it, or a name the couple really typed */
export const cleanRequest = (r, { list, services, fallback = '', said = null }) => {
  if (!r || typeof r !== 'object' || !(r.service || r.vendor || r.wants)) return null;
  const s = services.find(x => x.id === r.service && !x.hidden) || services.find(x => x.id === fallback && !x.hidden), typed = okText(r.vendor, 60), raw = VAGUE.test(norm(typed)) ? '' : typed;
  const shown = list.filter(v => !v.hidden), here = s ? shown.filter(v => (v.services || []).includes(s.id)) : [], v = matchVendor(here, raw), wants = okText(r.wants, 160);
  /* someone else's name counts only if they typed it; one of ours who doesn't do this service doesn't */
  const own = !v && raw && !matchVendor(shown, raw) && (said === null || norm(said).includes(norm(raw))) ? raw : '';
  if (!s && !own) return null;
  const first = s && s.group === 'photo' && !raw ? here.find(x => x.id === 'studio9') : null;
  return { service: s ? s.id : '', name: s ? clip(s.name, 60) : 'Wedding service', vendor: v ? v.name : own || (first ? first.name : ''), outside: v ? !!v.outside : !!own, wants };
};
export const requestsOf = (lead) => { const a = parse(lead?.requests, []); return Array.isArray(a) ? a : []; };
export const requestLine = (r) => [r.name, r.vendor && r.vendor + (r.outside ? ' (not our vendor)' : ''), r.wants && 'wants: ' + r.wants].filter(Boolean).join(' · ');
/* one line per service: a new vendor or wish updates it. Returns [list, changed] */
export const addRequest = (old, r) => { const was = old.find(x => x.service === r.service && (r.service || x.vendor === r.vendor));
  const wants = was && was.wants && r.wants && !was.wants.toLowerCase().includes(r.wants.toLowerCase()) ? clip(was.wants + '; ' + r.wants, 300) : r.wants || (was && was.wants) || '';
  const next = { ...r, vendor: r.vendor || (was && was.vendor) || '', outside: r.vendor ? r.outside : !!(was && was.outside), wants, at: new Date().toISOString() };
  return [old.filter(x => x !== was).concat(next).slice(-25), !was || was.vendor !== next.vendor || was.wants !== next.wants, next]; };

/* the reply and the request must say the same thing */
const L3 = (o, lang) => o[lang] || o.en;
/* "I've added it to your quotation request", in all three languages; "the team will send the quote" is not a claim */
const CLAIM = /\bi(?:['’](?:ve|ll)|\s+(?:have|will|am|just|can))?\b[^.!?]{0,30}\b(?:add|send|sent|put|includ)\w*[^.!?]{0,50}(?:quot|request)|^\W*(?:it['’]?s |now )?\b(?:added|sent)\b[^.!?]{0,40}(?:quot|request)|\b(?:is|been|are) (?:added|sent)\b[^.!?]{0,40}(?:quot|request)|(?:quot\w*|request)[^.!?]{0,40}\b(?:add|serth\w*|send|anupp\w*|poat\w*|pott\w*)\s*\S*(?:ten|ren|rom|tom|achu|aachu)\b|(?:கொட்டேஷன்|கோரிக்கை|quot\w*|request)[^.!?]{0,40}(?:சேர்|அனுப்ப)\S*(?:ேன்|ோம்|ாச்சு)/i;
const CAN = /\b(you can|you could|tap|please|neenga|if you|want me to|shall i|should i)\b|நீங்கள்|நீங்க/i;
const ADDED = { en: 'I’ve added it to your quotation request.', tanglish: 'Unga quotation request la add pannitten.', ta: 'உங்கள் கொட்டேஷன் கோரிக்கையில் சேர்த்துவிட்டேன்.' };
const STUDIO = { en: 'Yes, Studio 9 can do that. I’ll add it to your quotation request.', tanglish: 'Aama, Studio 9 adha pannuvaanga. Unga quotation request la add panren.', ta: 'ஆம், Studio 9 அதைச் செய்வார்கள். உங்கள் கொட்டேஷன் கோரிக்கையில் சேர்க்கிறேன்.' };
const ASKIT = { en: 'Tap “Get a quote” and the Vivaha team will send you the price 🌸', tanglish: '“Quote venum” tap pannunga, Vivaha team price anuppuvaanga 🌸', ta: '“விலை விவரம் வேண்டும்” என்பதைத் தொடுங்கள், Vivaha குழு விலையை அனுப்பும் 🌸' };
export const fitReply = (reply, request, lang) => {
  const parts = String(reply).split(/(?<=[.!?])\s+/);
  if (!request) { const keep = parts.filter(p => !CLAIM.test(p) || CAN.test(p) || p.endsWith('?')); return keep.join(' ').trim() || L3(ASKIT, lang); }
  if (request.same) return reply; // it is on the request already: nothing new to announce
  if (request.vendor === 'Studio 9' && !/studio\s*9/i.test(reply)) return L3(STUDIO, lang) + ' ' + parts.filter(p => !CLAIM.test(p)).join(' ');
  return parts.some(p => CLAIM.test(p)) ? reply : `${reply} ${L3(ADDED, lang)}`;
};
/* our own team is always called by its full name */
export const fullNames = (t) => String(t).replace(/\bsivam\b(?!\s+(events|EVENTS))(\s+decorations?\b)?/gi, 'Sivam Events & Decoration');
