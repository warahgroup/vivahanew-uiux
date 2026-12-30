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
  decor: (own) => `${own ? 'Always write the full name "Sivam Events & Decoration" and call them "our own team" when you suggest them. Suggest the first vendor listed for that service, but don\'t push; if they ask about another vendor, talk about that one. If they want someone other than Sivam, suggest Sri Lakshmi & Co first. Sivam may add some free services depending on the budget: only the quotation says which, never promise it. ' : 'They chose another decorator: help with that one and never bring up Sivam. '}Decoration budget under 30 thousand: suggest 10K Decors, but never for the mandap (manavarai). 10K Decors has a fixed price and adds nothing free. Card prices are only starting prices. If the wedding date or mahal is not set, ask for it before suggesting a vendor; if you don't know the mahal, end by asking if it is in or near Thanjavur. Never invent what a decorator's style is like. Don't ask for a design photo. For a stage, say once that the entrance arch, pathway and lighting can go in the same quotation. If they name a decorator who is not listed: yes, we can help; say that one is not our vendor, but the Vivaha team talks to them, helps with the price and gives design ideas.`,
  flowers: () => 'Share a design idea or two, but they decide: the vendors make any design they give. The Vivaha team chats with them about the design and gives the price.',
  photo: () => 'Studio 9 is the top pick. When they want any photography (not live streaming or an LED wall), begin with "Yes, Studio 9 can do that. I\'ll add it to your quotation request." in their language, and fill "request". Arun Photography is budget-friendly and charges by the hour, Balaji is mid-range. Live streaming and LED wall: only Movi Digital Graphics and AMN. Instant prints: Studio 9; if they want someone else, the Vivaha team finds one.',
  food: () => 'All caterers are equal and all cook well: never pick, rank or suggest one by name, and never invent what one is known for: the app shows the list. If they can\'t decide, tell them to talk to the Vivaha team and then decide. Mohan (NATHI Waters) is first only for named water bottles.',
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
    return `[${g}] ${g === 'decor' ? 'A manavarai is the mandap (decor-1), not the stage backdrop. ' : ''}${RULES[g] ? RULES[g](!noOwn) : ''}${lines ? `\nWho does it, first one first:\n${lines}` : ''}${about ? `\nAbout them:\n${about}` : ''}`; });
  return `VENDORS. You may name only the vendors listed here, and only for a service whose line below has their name; name one or two at most. Never suggest someone and then say they don't do it. Never write a vendor's price or phone number: the app's card shows what there is, and the exact price comes with the quotation from the Vivaha team. Never say a vendor is free on a date; the team checks. "Is this one better than that one?": never pick a side, say it depends on the design and style they like. Say about a vendor only what is written here.
"request": fill it when they want a quotation, choose a vendor, or want photography; only asking who does something is not a request yet: {"service": the one service id, "vendor": the vendor's name as listed, or the name they gave, or "", "wants": what they want in a few words, only from their messages}. The app then sends it to the Vivaha team, so say you added it to their quotation request. Otherwise all three are "" and you never say something was added or sent.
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
const CLAIM = /\bi(?:['’](?:ve|ll)|\s+(?:have|will|am|just|can))?\b[^.!?]{0,30}\b(?:add|send|sent|put|includ)\w*[^.!?]{0,50}(?:quot|request)|^\W*(?:it['’]?s |now )?\b(?:added|sent)\b[^.!?]{0,40}(?:quot|request)|\b(?:is|been|are) (?:added|sent)\b[^.!?]{0,40}(?:quot|request)|(?:quot\w*|request)[^.!?]{0,40}\b(?:add|set|serth\w*|send|anupp\w*|poat\w*|pott\w*)\s*\S*(?:ten|ren|rom|tom|achu|aachu)\b|(?:கொட்டேஷன்|கோரிக்கை|quot\w*|request)[^.!?]{0,40}(?:சேர்|அனுப்ப)\S*(?:ேன்|ோம்|ாச்சு)/i;
const CAN = /\b(you can|you could|tap|please|neenga|if you|want me to|shall i|should i)\b|நீங்கள்|நீங்க/i;
const ADDED = { en: 'I’ve added it to your quotation request.', tanglish: 'Unga quotation request la add pannitten.', ta: 'உங்கள் கொட்டேஷன் கோரிக்கையில் சேர்த்துவிட்டேன்.' };
const STUDIO = { en: 'Yes, Studio 9 can do that. I’ll add it to your quotation request.', tanglish: 'Aama, Studio 9 adha pannuvaanga. Unga quotation request la add panren.', ta: 'ஆம், Studio 9 அதைச் செய்வார்கள். உங்கள் கொட்டேஷன் கோரிக்கையில் சேர்க்கிறேன்.' };
const ASKIT = { en: 'Tap “Get a quote” and the Vivaha team will send you the price 🌸', tanglish: '“Quote venum” tap pannunga, Vivaha team price anuppuvaanga 🌸', ta: '“விலை விவரம் வேண்டும்” என்பதைத் தொடுங்கள், Vivaha குழு விலையை அனுப்பும் 🌸' };
const THEY = { en: (n) => `${n} can do that.`, tanglish: (n) => `${n} adha pannuvaanga.`, ta: (n) => `${n} அதைச் செய்வார்கள்.` };
export const fitReply = (reply, request, lang) => {
  const parts = String(reply).split(/(?<=[.!?])\s+/);
  if (!request) { const keep = parts.filter(p => !CLAIM.test(p) || CAN.test(p) || p.endsWith('?')); return keep.join(' ').trim() || L3(ASKIT, lang); }
  /* live streaming and the LED wall are not Studio 9's work, even when the AI says so */
  const does = /studio\s*9/i.test(reply) && String(request.service).startsWith('photo-') ? V.vendorsFor(request.service).list : [];
  if (does.length && !does.some(v => v.id === 'studio9')) return `${L3(THEY, lang)(does.slice(0, 2).map(v => v.name).join(lang === 'ta' ? ' அல்லது ' : lang === 'tanglish' ? ' illa ' : ' or '))} ${parts.filter(p => !CLAIM.test(p) && !/studio\s*9/i.test(p)).join(' ')} ${request.same ? '' : L3(ADDED, lang)}`.replace(/\s+/g, ' ').trim();
  if (request.same) return reply; // it is on the request already: nothing new to announce
  if (request.vendor === 'Studio 9' && !/^\W*(yes|sure|of course|aama?|ஆம்|ஆமா)[^.!?]*studio\s*9/i.test(parts[0])) return (L3(STUDIO, lang) + ' ' + parts.filter(p => !CLAIM.test(p) && !/studio\s*9/i.test(p)).join(' ')).trim();
  return parts.some(p => CLAIM.test(p)) ? reply : `${reply} ${L3(ADDED, lang)}`;
};
/* "Is Sivam better or Ram?", "which caterer is best?": the same fair answer every time, so the AI never takes a side */
const BEST = /\b(better|best|top|vs|versus|good one|compare)\b|\b(nalla|sirandha|beshtu)\b.{0,25}\b(yaaru|yaar|yaru|edhu|endha)\b|\b(yaaru|yaar|yaru|edhu|endha)\b.{0,25}\b(nalla|best|sirandha)|சிறந்த|நல்ல/i;
const EITHER = /(நல்லா|சிறந்த)[^?]*ங்களா[^?]*(இல்ல|அல்லது)|\bnall?a\b[^?]*aa?nga?l[ao]\w*[^?]*\billa\w*/i;
const MAKERS = [
  /\b(caterers?|catering (team|service|company|vendor)s?|cooks?)\b|கேட்டரர்|சமையல்கார/i, /\bdjs?\b|nadh?as(w|v)aram|டிஜே|நாதஸ்வர/i, /\bprinters?\b/i
];
const FAIR = {
  two: { en: 'Both do good work, so it depends on the design and style you like. Tell me what you have in mind, and the Vivaha team can get you a quotation from either one.', tanglish: 'Rendu perum nalla pannuvaanga, unga design um style um poruthu dhaan. Ungaluku enna design pidikkum nu sollunga, yaar kitta irundhum Vivaha team quotation vaangi tharuvaanga.', ta: 'இருவருமே நன்றாகச் செய்வார்கள், உங்களுக்குப் பிடித்த டிசைனைப் பொறுத்தது. எந்த மாதிரி வேண்டும் என்று சொல்லுங்கள், யாரிடமிருந்தும் Vivaha குழு கொட்டேஷன் வாங்கித் தரும்.' },
  food: { en: 'They all cook well, so I don’t pick one. Talk to the Vivaha team about your menu and guest count, and then decide.', tanglish: 'Ellarume nalla samaippaanga, adhanaala naan oruthara mattum solla maaten. Unga menu, guest count pathi Vivaha team kitta pesitu mudivu pannunga.', ta: 'எல்லோருமே நன்றாகச் சமைப்பார்கள், அதனால் ஒருவரை மட்டும் நான் சொல்வதில்லை. உங்கள் மெனு, விருந்தினர் எண்ணிக்கை பற்றி Vivaha குழுவிடம் பேசிவிட்டு முடிவு செய்யுங்கள்.' },
  all: { en: 'They are all good, so I don’t pick one. Tell me the style you like, and the Vivaha team will help you decide.', tanglish: 'Ellarume nalla pannuvaanga, adhanaala naan oruthara mattum solla maaten. Unga style sollunga, mudivu panna Vivaha team help pannuvaanga.', ta: 'எல்லோருமே நன்றாகச் செய்வார்கள், அதனால் ஒருவரை மட்டும் நான் சொல்வதில்லை. உங்களுக்குப் பிடித்த ஸ்டைலைச் சொல்லுங்கள், முடிவு செய்ய Vivaha குழு உதவும்.' }
};
/* first words of a name, as people type it: "sivam", "ram", "studio 9", "sri lakshmi" */
const calledBy = (v) => { const w = norm(v.name).split(' '); return w[0].length < 3 || ['sri', 'the', 'studio', '10k'].includes(w[0]) ? w.slice(0, 2).join(' ') : w[0]; };
export const fairAnswer = (list, text, lang, focus = []) => {
  const t = ` ${norm(text)} `;
  /* "is Gomathi Shankar good, or Palani?" in Tamil, where names are spelled in many ways */
  if (EITHER.test(text) && ['food', 'music', 'invites'].includes(focus[0])) return L3(focus[0] === 'food' ? FAIR.food : FAIR.all, lang);
  if (!BEST.test(text)) return '';
  const names = new Set(list.filter(v => !v.hidden && !VAGUE.test(calledBy(v)) && t.includes(` ${calledBy(v)} `)).map(calledBy));
  if (names.size > 1) return L3(FAIR.two, lang);
  const g = MAKERS.findIndex(r => r.test(text)); return g < 0 ? '' : L3(g ? FAIR.all : FAIR.food, lang);
};
/* any photography they ask for goes on the request, also when the AI forgets to fill it in */
const WANTS = /\b(need|want|looking for|book|arrange|get me|who (can|will|does|is|should))\b|\b(venum|vendum|venu|yaaru|yaar|yaru|yaaravadhu)\b|வேண்டும்|வேணும்|யார|எடுக்கணும்|எடுக்க வேண்ட/i;
const NOT_YET = /\b(do (i|we) (really )?need|don'?t (need|want)|no need|not now|vendaam|venaam|what is|how many|why)\b|வேண்டாம்|தேவையா/i;
export const photoWish = (list, text, services, focus) => {
  if (focus[0] !== 'photo' || !WANTS.test(text) || NOT_YET.test(text)) return null;
  /* "video invite" and "photo booth" have the words but are other services */
  if (/invit|e-?card|booth|website|பத்திரிகை|அழைப்பிதழ்/i.test(text) || (services.length && !services[0].startsWith('photo-'))) return null;
  const id = services.find(s => s.startsWith('photo-')) || 'photo-0', first = V.vendorsFor(id, { from: list }).list[0];
  return first?.id === 'studio9' ? { service: id, vendor: first.name, wants: clip(text, 160) } : null;
};
/* a reply that was all prices still says who does it */
const WHO = /\bwho\b|\b(yaaru|yaar|yaru|yaaravadhu)\b|யார/i;
const DOES = { en: (n) => `${n} can do this well. The card shows the usual range, and the exact price comes with your quotation 🌸`, tanglish: (n) => `${n} idha nalla pannuvaanga. Usual range card la irukku, exact price quotation la varum 🌸`, ta: (n) => `${n} இதை நன்றாகச் செய்வார்கள். வழக்கமான விலை கார்டில் இருக்கிறது, சரியான விலை கொட்டேஷனில் வரும் 🌸` };
export const whoAnswer = (list, text, service, lang, noOwn) => {
  if (!WHO.test(text) || !/^(decor|flowers)-/.test(service || '')) return '';
  const v = V.vendorsFor(service, { noOwn, from: list }).list[0]; return v ? L3(DOES, lang)(v.name) : '';
};
/* who does a decoration: the date and mahal are asked for, and whether the mahal is near Thanjavur; each only once */
const WHICH = /\bany (other )?decorators?\b|\bdecorators? (other|except|besides)\b/i;
const WHERE = {
  both: { en: 'What is your wedding date and mahal?', tanglish: 'Unga kalyana date um mahal um sollunga?', ta: 'உங்கள் கல்யாணத் தேதியும் மஹாலும் என்ன?' },
  date: { en: 'What is your wedding date?', tanglish: 'Unga kalyana date enna?', ta: 'உங்கள் கல்யாணத் தேதி என்ன?' },
  hall: { en: 'Which mahal is it at?', tanglish: 'Endha mahal la nadakkudhu?', ta: 'எந்த மஹாலில் நடக்கிறது?' },
  near: { en: 'Is your mahal in or near Thanjavur?', tanglish: 'Unga mahal Thanjavur la ya, illa pakkathula ya?', ta: 'உங்கள் மஹால் தஞ்சாவூரிலா, அல்லது அருகிலா?' }
};
export const askWhere = (reply, text, service, lang, { date, hall, before = '' }) => {
  if (!(WHO.test(text) || WHICH.test(text)) || !/^decor-/.test(service || '') || reply.includes('?')) return reply;
  const k = !date && !hall ? 'both' : !date ? 'date' : !hall ? 'hall' : /thanja|tanjore|தஞ்சா/i.test(hall + ' ' + before) ? '' : 'near';
  return !k || Object.values(WHERE[k]).some(q => before.includes(q)) ? reply : `${reply} ${L3(WHERE[k], lang)}`;
};
/* the AI mixes up some Tamil words (a garland became a ceiling drape), so "who does this?" is checked against the word itself */
const WORDS = [
  ['flowers-0', /மாலை(?!\s*(நேர|மணி|விருந்து|வேளை))|\b(maalai|garland)/i], ['flowers-2', /பூச்செண்டு|பொக்கே|\bbouquet/i], ['decor-1', /மணவறை|\bmanavarai/i], ['decor-0', /மேடை|\bmedai\b/i],
  ['decor-9', /தோரண|\bthoranam/i], ['decor-10', /வாழை ?மர|\bvaazhai? ?maram/i], ['decor-13', /ஊஞ்சல்|\boonjal/i], ['decor-14', /ஹல்தி|\bhaldi backdrop/i], ['decor-22', /பலூன்|\bballoon/i],
  ['music-0', /நாதஸ்வர|நாதசுவர|\bnadh?as(w|v)aram/i], ['music-2', /டிஜே|\bdj\b/i], ['invites-0', /பத்திரிகை|அழைப்பிதழ்|\bpathirikk?ai/i]
];
const DO = { tanglish: (n, own) => `${n} idha pannuvaanga.${own ? ' Unga design ah kaaminga, adhe maadhiri pannuvaanga.' : ''} Vivaha team price anuppuvaanga 🌸`, ta: (n, own) => `${n} இதைச் செய்வார்கள்.${own ? ' உங்கள் டிசைனைக் காட்டுங்கள், அதே மாதிரி செய்வார்கள்.' : ''} விலையை Vivaha குழு அனுப்பும் 🌸` };
export const rightService = (list, text, services, lang, noOwn) => {
  if (!DO[lang] || !WHO.test(text)) return null;
  const hits = WORDS.filter(([, r]) => r.test(text)); if (hits.length !== 1 || services.includes(hits[0][0])) return null;
  const id = hits[0][0], names = V.vendorsFor(id, { noOwn, from: list }).list.slice(0, id.startsWith('decor') ? 1 : 2).map(v => v.name);
  return names.length ? { service: id, reply: DO[lang](names.join(lang === 'ta' ? ' அல்லது ' : ' illa '), id.startsWith('flowers')) } : null;
};
/* the AI sometimes writes "flowers-0" for a service: put its name there, not a hole */
export const nameIds = (t, services) => String(t || '').replace(/\s*\((?:d[eé]cor|flowers|photo|beauty|food|music|rituals|invites|guests)-\d+\)/gi, '').replace(/(?<![\p{L}])(d[eé]cor|flowers|photo|beauty|food|music|rituals|invites|guests)-(\d+)\b(?!\s*[:|·])(\s*\(([^)]*)\))?/giu, (m, g, n, _, inside) => inside || services.find(s => s.id === `${g.toLowerCase().replace('é', 'e')}-${n}`)?.name.replace(/\s*\(.*/, '') || m);
/* who does something nobody on the list does yet: said plainly, before any tip */
const NONE = { en: 'I can’t name anyone for this yet, but the Vivaha team can help you find someone.', tanglish: 'Idhuku ippo naan yaaraiyum solla mudiyadhu, Vivaha team oruthara kandupidikka help pannuvaanga.', ta: 'இதற்கு இப்போது யாரையும் சொல்ல முடியாது, ஒருவரைக் கண்டுபிடிக்க Vivaha குழு உதவும்.' };
export const nobodyYet = (reply, list, text, service, lang) => {
  if (!WHO.test(text) || !service || /\bteam\b|குழு/i.test(reply)) return reply;
  const w = V.vendorsFor(service, { from: list }); if (w.list.length || w.others.length || w.arranged) return reply;
  return `${L3(NONE, lang)} ${reply.split(/(?<=[.!?])\s+/).filter(p => !/\b(card|quote)\b|கார்ட/i.test(p)).slice(0, 1).join(' ')}`.trim();
};
/* the couple is told that Sivam Events & Decoration is our own team when it is suggested to them */
const OWN = { en: 'our own team', tanglish: 'namma sondha team', ta: 'எங்கள் சொந்தக் குழு' };
export const ownTeam = (reply, text, lang) => /sivam|சிவம்/i.test(text) || /own team|sondha team|சொந்த/i.test(reply) ? reply : reply.replace('Sivam Events & Decoration', `Sivam Events & Decoration (${L3(OWN, lang)})`);
/* our own team is always called by its full name */
export const fullNames = (t) => String(t).replace(/\bsivam\b(?!\s+(events|EVENTS))(\s+decorations?\b)?/gi, 'Sivam Events & Decoration');
