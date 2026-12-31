/* Which mahal is it? The AI is told only about the one they named, and the app asks when it isn't sure. */
import '../js/mahals.js';

const V = globalThis.V;
const L3 = (o, lang) => o[lang] || o.en;
const HALL = /\b(mahal|mahaal|hall|mandapam|mandabam|maligai|palace|residency|gardens)\b|மஹால|மகால|மண்டப/i;
/* "at Raj Mahal", "Raj Mahal la": up to three words before the word mahal, longest first */
export const hallNamed = (text, halls) => { const w = String(text || '').split(/[\s,.;:!?]+/).filter(Boolean), at = w.findIndex(x => HALL.test(x)); if (at < 1) return '';
  let from = Math.max(0, at - 4); while (from < at && /^(at|is|our|the|in|my|this|a|for|wedding|kalyanam|and|of|reception|engagement|marriage)$/i.test(w[from])) from++;
  for (; from < at; from++) { const t = w.slice(from, at + 1).join(' '); if (V.findHalls(t, halls).length) return [t, ...w.slice(at + 1).filter(x => /kumba|thanj|tanj|pattu|perav|orath|ammap/i.test(x)).slice(0, 1)].join(' '); }
  return ''; };
/* a mahal they name that we don't have: "Sree Devi Mahal", but not "which mahal" or "a big hall" */
const unlisted = (text) => { const m = String(text || '').match(/((?:[\p{L}\p{M}.&'’]+\s+){1,3})(?:mahal|mahaal|mandapam|mandabam|maligai)\b/iu); if (!m) return '';
  const w = m[1].trim().split(/\s+/).filter(x => !/^(at|is|are|our|the|in|my|this|that|a|an|for|any|which|what|good|big|small|best|nice|near|of|wedding|reception|engagement|marriage|kalyanam|endha|oru|nalla|unga|enga|namma|or|and|which|ac|book|need|want|have|to|mini|i|we|do|does|is|can|how|your|new|other|another)$/i.test(x)); const rest = text.slice(m.index + m[0].length), sure = /\b(at|in)\s+(the\s+)?$/i.test(text.slice(0, text.indexOf(w[0] || ' '))) || /^\s*-?(la|le|yil)\b/i.test(rest) || w.every(x => /^\p{Lu}/u.test(x));
  return w.length && sure ? w.join(' ') + ' mahal' : ''; };
const TOWN = /kumbakon\w*|thanja\w*|tanjore|pattuk\w*|peravur\w*|orathan\w*|ammapet\w*/i;
/* which mahal the talk is about: named now, or "the Kumbakonam one" after naming it, or the one saved before */
export const hallMeant = (text, halls, hall = '', said = '') => { const now = hallNamed(text, halls) || unlisted(text); if (now) return now;
  const was = hallNamed(said, halls), town = String(text || '').match(TOWN); return was && town ? `${was} ${town[0]}` : hall && V.findHalls(hall, halls).length !== 1 && was ? was : hall || was; };
const about = (h) => [`${h.name}: ${V.hallPlace(h)}`, h.landmark && `landmark ${h.landmark}`, `capacity: ${h.cap || 'not confirmed, give no number'}`].filter(Boolean).join('; ');

/* for the AI's instructions: short, so the list doesn't use up the free limit */
export const mahalBrief = (halls = [], hall = '', text = '', said = '') => {
  const name = hallMeant(text, halls, hall, said), hits = V.findHalls(name, halls);
  const now = !name ? '' : hits.length === 1 ? `The mahal on our list with that name: ${about(hits[0])}. ` : hits.length ? `"${hits.slice(0, 5).map(h => `${h.name} (${V.hallPlace(h)})`).join('", "')}" are alike: never guess which one they mean. ` : `"${name}" is not on our list: you know nothing about it, so don't call it popular, big or anything else. `;
  return `MAHALS: the app has a list of ${halls.length} mahals in Thanjavur district. ${now}About a mahal, say only which one it is, its landmark and its capacity, as written here; for anything else (AC, parking, rooms, rules) say the mahal can tell them. Never say or hint that a mahal does not allow outside decorators or caterers. Vivaha serves only Thanjavur district. Guest counts are "reported", not sure. Never say a mahal is free on a date.`;
};
const bare = (h) => h.name.replace(/\s*\(.*\)/, '');
const NOCAP = { en: 'How many guests it holds is not confirmed on our list, so please ask the mahal.', tanglish: 'Evlo per ukkaralaam nu enga list la confirm aagala, mahal la kelunga.', ta: 'எத்தனை பேர் அமரலாம் என்பது எங்கள் பட்டியலில் உறுதியாகவில்லை, மஹாலில் கேளுங்கள்.' };
/* a guest count for a mahal must come from the list or from the couple: the AI sometimes makes one up */
export const trueCount = (reply, text, lang, { halls = [], hall = '', said = '', guests = '' }) => {
  const name = hallMeant(text, halls, hall, said); if (!name || !/mahal|hall|mandap|capacity|hold|seat|guest|per\b|மஹால்|பேர்/i.test(text)) return reply;
  const known = [...V.findHalls(name, halls).map(h => h.cap), text, said, guests].join(' ').match(/\d+/g) || [];
  const bad = (p) => /guest|people|persons?|seat|capacity|\bper\b|peru\b|பேர்|விருந்தினர்/i.test(p) && (p.replace(/\b20\d\d\b/g, '').match(/\d[\d,]{1,5}/g) || []).some(n => +n.replace(/,/g, '') >= 50 && !known.includes(n.replace(/,/g, '')));
  const parts = reply.split(/(?<=[.!?])\s+/); return parts.some(bad) ? [L3(NOCAP, lang), ...parts.filter(p => !bad(p))].join(' ') : reply;
};
const mark = (h) => h.landmark ? ` (${h.landmark})` : '';
const ASK = {
  one: { en: (h) => `Is that ${bare(h)} at ${V.hallPlace(h)}${mark(h)}?`, tanglish: (h) => `${V.hallPlace(h)}${mark(h)} la irukkura ${bare(h)} dhaane?`, ta: (h) => `${V.hallPlace(h)}${mark(h)} பகுதியில் உள்ள ${bare(h)} தானே?` },
  many: { en: (l) => `Which one is it: ${l}?`, tanglish: (l) => `Idhula edhu: ${l}?`, ta: (l) => `இதில் எது: ${l}?` }
};
const NEAR = { en: 'Is your mahal in Thanjavur district?', tanglish: 'Unga mahal Thanjavur district la irukka?', ta: 'உங்கள் மஹால் தஞ்சாவூர் மாவட்டத்தில் இருக்கிறதா?' };
/* a mahal we don't have: in Thanjavur district it goes on the list, outside we don't serve (the owner's rule, 30 Dec 2026) */
const INSIDE = /thanja\w*|tanjore|kumbakon\w*|pattuk\w*|peravur\w*|orath?an\w*|papanasam|thiruvaiyaru|tiruvaiyaru|thiruvidaimarudur|budalur|thirupanandal|ammapet\w*|vallam|தஞ்சா|தஞ்சை|கும்பகோண|பட்டுக்கோட்டை|பேராவூரணி|ஒரத்தநாடு|பாபநாசம்|திருவையாறு|திருவிடைமருதூர்|பூதலூர்|வல்லம்/i;
const OUTSIDE = /\b(chennai|madurai|trichy|tiruchi\w*|tiruchirappalli|coimbatore|kovai|salem|erode|tirunelveli|nellai|vellore|pudukk?ott?ai|karur|dindigul|cuddalore|villupuram|pondicherry|puducherry|thiruvarur|tiruvarur|nagapp?att?inam|nagai|mayiladuthurai|karaikal|sivagangai|karaikudi|ramanathapuram|tiruppur|theni|thoothukudi|tuticorin|namakkal|perambalur|ariyalur|kanchipuram|bangalore|bengaluru)\b|சென்னை|மதுரை|திருச்சி|கோயம்புத்தூர்|கோவை|சேலம்|ஈரோடு|திருநெல்வேலி|வேலூர்|புதுக்கோட்டை|கரூர்|திண்டுக்கல்|கடலூர்|பாண்டிச்சேரி|புதுச்சேரி|திருவாரூர்|நாகப்பட்டினம்|மயிலாடுதுறை|காரைக்கால்|காரைக்குடி/i;
const YES = /^\W*(yes|yeah|yep|ya|yea|correct|right|aama?a?|irukku|ஆமா|ஆம்|இருக்கு)(?!\p{L})/iu, NO = /^\W*(no|nope|not|illa|illai|vera|இல்ல|வேற)/i;
const SORRY = { en: 'Sorry, Vivaha looks after weddings only in Thanjavur district, so our team can’t take this one. I’m still happy to answer any wedding question here 🌸', tanglish: 'Sorry, Vivaha ippo Thanjavur district la mattum dhaan kalyanam pannuraanga, adhanala enga team idha eduka mudiyadhu. Aana endha kalyana kelvi na um inga kelunga 🌸', ta: 'மன்னிக்கவும், Vivaha இப்போது தஞ்சாவூர் மாவட்டத்தில் மட்டுமே கல்யாணங்களைச் செய்கிறது, அதனால் எங்கள் குழுவால் இதை எடுக்க முடியாது. ஆனால் எந்தக் கல்யாணக் கேள்வியையும் இங்கே கேளுங்கள் 🌸' };
const ADDING = { en: (n) => `Thank you, I’ll add ${n} to our mahal list.`, tanglish: (n) => `Nandri, ${n} ah enga mahal list la add pannikaren.`, ta: (n) => `நன்றி, ${n} பெயரை எங்கள் மஹால் பட்டியலில் சேர்த்துக்கொள்கிறேன்.` };
/* a mahal typed on the first screen that we don't have: asked once */
export const askDistrict = (hall, halls, before, lang) => hall && !V.findHalls(hall, halls).length && !INSIDE.test(hall) && !Object.values(NEAR).some(q => before.includes(q)) ? L3(NEAR, lang) : '';
const LOVELY = { en: 'Lovely 🌸', tanglish: 'Super 🌸', ta: 'அருமை 🌸' };
/* { sorry }, { add, reply }, { ask } or null. last = our last message, prev = their message before this one */
export const newMahal = (text, lang, { halls = [], hall = '', last = '', prev = '' }) => {
  const asked = Object.values(NEAR).some(q => last.includes(q)), now = hallNamed(text, halls) ? '' : unlisted(text), inside = INSIDE.test(text), outside = !inside && OUTSIDE.test(text);
  if (outside && (asked || now)) return { sorry: L3(SORRY, lang) };
  if (asked && !now && NO.test(text) && !inside) return { sorry: L3(SORRY, lang) };
  const old = hallNamed(prev, halls) ? '' : unlisted(prev), known = now || (asked ? old || (hall && !V.findHalls(hall, halls).length ? hall : '') : '');
  if (now && !asked && !inside && !text.includes('?') && text.trim().split(/\s+/).length <= 9) return { ask: `${L3(LOVELY, lang)} ${L3(NEAR, lang)}`, name: now.replace(/(^|\s)\p{Ll}/gu, c => c.toUpperCase()) };
  if (!known || V.findHalls(known, halls).length || !(inside || (asked && YES.test(text)))) return null;
  const name = known.replace(/\s+/g, ' ').trim().replace(/(^|\s)\p{Ll}/gu, c => c.toUpperCase()); return { add: name, reply: L3(ADDING, lang)(name), only: !now }; };
/* the couple just named their mahal: check it once. Picked from the list = the full name, so nothing to check */
export const askMahal = (reply, text, lang, { halls = [], hall = '', before = '' }) => {
  const typed = hallNamed(text, halls) || unlisted(text), name = typed || (HALL.test(text) ? hall : ''); if (!name || reply.includes('?')) return reply;
  if (OUTSIDE.test(text) && !INSIDE.test(text)) return reply;
  const hits = V.findHalls(name, halls), earlier = (q) => before.includes(q); if (hits.length === 1 && hits[0].isNew) return reply;
  if (!hits.length) return /thanja|tanjore|தஞ்சா/i.test(before.replace(/[^.!?]*\?/g, ' ') + ' ' + text) || Object.values(NEAR).some(earlier) ? reply : `${reply} ${L3(NEAR, lang)}`;
  const q = hits.length === 1 ? L3(ASK.one, lang)(hits[0]) : L3(ASK.many, lang)(hits.slice(0, 4).map(h => `${bare(h)} (${V.hallPlace(h)})`).join(', '));
  return earlier(q) ? reply : `${reply} ${q}`;
};
/* a mahal from our list needs no "is it near Thanjavur?" */
export const placed = (halls, hall) => hall && V.findHalls(hall, halls).length ? `${hall}, Thanjavur` : hall;
