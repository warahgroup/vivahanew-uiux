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
const about = (h) => [`${h.name}: ${V.hallPlace(h)}`, h.landmark && `landmark ${h.landmark}`, h.ac && (h.ac === 'AC' || h.ac === 'Non-AC' ? h.ac : `reported as ${h.ac}`), h.cap && `capacity ${h.cap}`, h.stage, h.note].filter(Boolean).join('; ');

/* for the AI's instructions: short, so the list doesn't use up the free limit */
export const mahalBrief = (halls = [], hall = '', text = '') => {
  const name = hallNamed(text, halls) || hall, hits = V.findHalls(name, halls);
  const now = !name ? '' : hits.length === 1 ? `The mahal on our list with that name: ${about(hits[0])}. ` : hits.length ? `"${hits.slice(0, 5).map(h => `${h.name} (${V.hallPlace(h)})`).join('", "')}" are alike: never guess which one they mean. ` : 'Their mahal is not on our list: you know nothing about it. ';
  return `MAHALS: the app has a list of ${halls.length} mahals in and near Thanjavur. ${now}Say only what is written here; if the AC, guest count, parking or stage is not written, say it is not confirmed and the mahal can tell them. Guest counts are "reported", not sure. Never say a mahal is free on a date.`;
};
const bare = (h) => h.name.replace(/\s*\(.*\)/, '');
const ASK = {
  one: { en: (h) => `Is that ${bare(h)} at ${V.hallPlace(h)}?`, tanglish: (h) => `${V.hallPlace(h)} la irukkura ${bare(h)} dhaane?`, ta: (h) => `${V.hallPlace(h)} பகுதியில் உள்ள ${bare(h)} தானே?` },
  many: { en: (l) => `Which one is it: ${l}?`, tanglish: (l) => `Idhula edhu: ${l}?`, ta: (l) => `இதில் எது: ${l}?` }
};
const NEAR = { en: 'Is your mahal in or near Thanjavur?', tanglish: 'Unga mahal Thanjavur la ya, illa pakkathula ya?', ta: 'உங்கள் மஹால் தஞ்சாவூரிலா, அல்லது அருகிலா?' };
/* the couple just named their mahal: check it once. Picked from the list = the full name, so nothing to check */
export const askMahal = (reply, text, lang, { halls = [], hall = '', before = '' }) => {
  const typed = hallNamed(text, halls), name = typed || (HALL.test(text) ? hall : ''); if (!name || reply.includes('?')) return reply;
  const hits = V.findHalls(name, halls), earlier = (q) => before.includes(q);
  if (!hits.length) return /thanja|tanjore|தஞ்சா/i.test(before + ' ' + text) || Object.values(NEAR).some(earlier) ? reply : `${reply} ${L3(NEAR, lang)}`;
  const q = hits.length === 1 ? L3(ASK.one, lang)(hits[0]) : L3(ASK.many, lang)(hits.slice(0, 4).map(h => `${bare(h)} (${V.hallPlace(h)})`).join(', '));
  return earlier(q) ? reply : `${reply} ${q}`;
};
/* a mahal from our list needs no "is it near Thanjavur?" */
export const placed = (halls, hall) => hall && V.findHalls(hall, halls).length ? `${hall}, Thanjavur` : hall;
