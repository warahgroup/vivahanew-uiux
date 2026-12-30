/* Which mahal is it? The AI is told only about the one they named, and the app asks when it isn't sure. */
import '../js/mahals.js';

const V = globalThis.V;
const L3 = (o, lang) => o[lang] || o.en;
const HALL = /\b(mahal|mahaal|hall|mandapam|mandabam|maligai|palace|residency|gardens)\b/i;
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
const about = (h) => [`${h.name}: ${V.hallPlace(h)}`, h.landmark && `landmark ${h.landmark}`, `AC: ${h.ac === 'AC' ? 'yes' : h.ac === 'Non-AC' ? 'no, it is a Non-AC hall' : h.ac || 'not confirmed'}`, `capacity: ${h.cap || 'not confirmed, give no number'}`, h.stage, h.note].filter(Boolean).join('; ');

/* for the AI's instructions: short, so the list doesn't use up the free limit */
export const mahalBrief = (halls = [], hall = '', text = '', said = '') => {
  const name = hallMeant(text, halls, hall, said), hits = V.findHalls(name, halls);
  const now = !name ? '' : hits.length === 1 ? `The mahal on our list with that name: ${about(hits[0])}. ` : hits.length ? `"${hits.slice(0, 5).map(h => `${h.name} (${V.hallPlace(h)})`).join('", "')}" are alike: never guess which one they mean. ` : `"${name}" is not on our list: you know nothing about it, so don't call it popular, big or anything else. `;
  return `MAHALS: the app has a list of ${halls.length} mahals in and near Thanjavur. ${now}Say only what is written here; if the AC, guest count, parking or stage is not written, say it is not confirmed and the mahal can tell them. Guest counts are "reported", not sure. Never say a mahal is free on a date.`;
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
const ASK = {
  one: { en: (h) => `Is that ${bare(h)} at ${V.hallPlace(h)}?`, tanglish: (h) => `${V.hallPlace(h)} la irukkura ${bare(h)} dhaane?`, ta: (h) => `${V.hallPlace(h)} பகுதியில் உள்ள ${bare(h)} தானே?` },
  many: { en: (l) => `Which one is it: ${l}?`, tanglish: (l) => `Idhula edhu: ${l}?`, ta: (l) => `இதில் எது: ${l}?` }
};
const NEAR = { en: 'Is your mahal in or near Thanjavur?', tanglish: 'Unga mahal Thanjavur la ya, illa pakkathula ya?', ta: 'உங்கள் மஹால் தஞ்சாவூரிலா, அல்லது அருகிலா?' };
/* the couple just named their mahal: check it once. Picked from the list = the full name, so nothing to check */
export const askMahal = (reply, text, lang, { halls = [], hall = '', before = '' }) => {
  const typed = hallNamed(text, halls) || unlisted(text), name = typed || (HALL.test(text) ? hall : ''); if (!name || reply.includes('?')) return reply;
  const hits = V.findHalls(name, halls), earlier = (q) => before.includes(q);
  if (!hits.length) return /thanja|tanjore|தஞ்சா/i.test(before.replace(/[^.!?]*\?/g, ' ') + ' ' + text) || Object.values(NEAR).some(earlier) ? reply : `${reply} ${L3(NEAR, lang)}`;
  const q = hits.length === 1 ? L3(ASK.one, lang)(hits[0]) : L3(ASK.many, lang)(hits.slice(0, 4).map(h => `${bare(h)} (${V.hallPlace(h)})`).join(', '));
  return earlier(q) ? reply : `${reply} ${q}`;
};
/* a mahal from our list needs no "is it near Thanjavur?" */
export const placed = (halls, hall) => hall && V.findHalls(hall, halls).length ? `${hall}, Thanjavur` : hall;
