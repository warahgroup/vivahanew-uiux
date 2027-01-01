/* Keeps the talk going: the owner's own facts at the right moment, one next question, and a person for questions about Vivaha's business.
   The amounts are the owner's (30 Dec 2026), always "about". The AI never writes an amount; these fixed lines do. */
import '../js/guide.js';
import { SAVINGS } from './savings.js';
const V = globalThis.V, L3 = (o, lang) => o[lang] || o.en;

const OWNER = [
  { id: 'days', group: /^decor$/, hint: /both days|two days|next day|first day|second day|\breception\b|different decor|rendu naal|adutha naal|mudhal naal|இரண்டு நாள்|அடுத்த நாள்|முதல் நாள்|ரிசப்ஷன்/i, cost: true,
    en: 'Good to know: a different decoration for the first day and the next day adds about ₹10,000 to ₹25,000.', tanglish: 'Oru vishayam: mudhal naal um adutha naal um vera vera decoration na, sumaar ₹10,000 to ₹25,000 extra aagum.', ta: 'ஒரு தகவல்: முதல் நாளும் அடுத்த நாளும் வேறு வேறு அலங்காரம் என்றால், சுமார் ₹10,000 முதல் ₹25,000 வரை கூடுதலாகும்.' },
  { id: 'flowers', group: /^(decor|flowers)$/, hint: /artificial|plastic|\breal flowers?|original flowers?|fresh flowers?|cheaper|save|reduce|kammi|செயற்கை|குறை/i, cost: true,
    en: 'Good to know: on a decoration of up to about ₹50,000, using mostly artificial flowers saves about ₹5,000.', tanglish: 'Oru vishayam: sumaar ₹50,000 kulla irukkura decoration la, artificial flowers adhigama use panna sumaar ₹5,000 kammi aagum.', ta: 'ஒரு தகவல்: சுமார் ₹50,000 வரையிலான அலங்காரத்தில், செயற்கைப் பூக்களை அதிகம் பயன்படுத்தினால் சுமார் ₹5,000 குறையும்.' },
  { id: 'local', group: /^food$/, hint: /\bwho\b|yaaru?|caterer|cheaper|save|native|local|kammi|யார்|கேட்டரர்|குறை/i, cost: true,
    en: 'Good to know: a caterer from your own native place usually costs less.', tanglish: 'Oru vishayam: unga native place la irukkura caterer ah pidicha, selavu kammi aagum.', ta: 'ஒரு தகவல்: உங்கள் சொந்த ஊரிலேயே கேட்டரரைப் பிடித்தால் செலவு குறையும்.' },
  { id: 'cook', group: /^food$/, hint: /\bcook|bulk|samai|kitchen|bring|from outside|சமைய|சமைக்/i, cost: true,
    en: 'Good to know: food cooked at the mahal costs less than food brought in from another place.', tanglish: 'Oru vishayam: mahal laye samaicha rate kammi, vera edathula irundhu kondu vandha costly ah irukkum.', ta: 'ஒரு தகவல்: மஹாலிலேயே சமைத்தால் செலவு குறைவு, வேறு இடத்திலிருந்து கொண்டு வந்தால் அதிகமாகும்.' }
];
const GENERAL = [
  { id: 'dates', group: /^$/, hint: /muhurtham (date|day)|sunday|weekend|season|which month|endha maasam|முகூர்த்த (நாள்|தேதி)|ஞாயிறு/i, cost: true,
    en: 'Good to know: on big muhurtham dates and weekends most things cost more and get booked early.', tanglish: 'Oru vishayam: periya muhurtham naal, weekend la ellathukum rate adhigam, seekiram book um aagidum.', ta: 'ஒரு தகவல்: பெரிய முகூர்த்த நாட்களிலும் வார இறுதியிலும் பெரும்பாலானவற்றின் விலை அதிகம், சீக்கிரம் புக் ஆகிவிடும்.' },
  { id: 'extras', group: /^$/, hint: /hidden|extra (charge|cost|bill)|overtime|surprise bill|கூடுதல் (செலவு|கட்டணம்)/i, cost: true,
    en: 'Good to know: before you say yes to anyone, ask in writing about overtime, travel, transport and setup charges. Those are the usual surprises on the bill.', tanglish: 'Oru vishayam: yaarukum ok solradhuku munnadi overtime, travel, transport, setup charge ellam ezhudhi vaangikonga. Bill la extra ah varradhu usually idhu dhaan.', ta: 'ஒரு தகவல்: யாருக்கும் சரி சொல்வதற்கு முன் ஓவர்டைம், பயணம், போக்குவரத்து, செட்டப் கட்டணங்களை எழுதி வாங்குங்கள். பில்லில் கூடுதலாக வருவது பெரும்பாலும் இவைதான்.' },
  { id: 'first', group: /^$/, hint: /book first|first book|what.{0,12}first|which.{0,12}first|mudhalla|mudhal la|முதலில்|முதல்ல/i,
    en: 'Good to know: book in this order: mahal, caterer, photographer, then decoration and makeup. The good ones fill up first.', tanglish: 'Oru vishayam: indha order la book pannunga: mahal, caterer, photographer, apram decoration, makeup. Nallavanga dhaan mudhalla fill aavaanga.', ta: 'ஒரு தகவல்: இந்த வரிசையில் புக் செய்யுங்கள்: மஹால், கேட்டரர், போட்டோகிராபர், பிறகு அலங்காரம், மேக்கப். நல்லவர்கள் முதலில் புக் ஆகிவிடுவார்கள்.' }
];
/* the owner's facts come first, then the saving tips (worker/savings.js) */
const TIPS = [...OWNER, ...GENERAL, ...SAVINGS], bareTip = (t) => t.replace(/^[^:]{3,16}: /, ''), told = (t, before) => [t.en, t.tanglish, t.ta].some(x => before.toLowerCase().includes(bareTip(x).toLowerCase()));
export const tipText = (id, lang) => L3(TIPS.find(t => t.id === id), lang);
/* "how can we save on this?", "any loophole?", "wholesale market?": three tips at once, and three more when they ask again. No AI needed */
const SAVE = /\b(sav(e|ing)s? (money|cost|on)|save (some|a (bit|little))|cheap(er|est)? (way|option|method)s?|how .{0,40}cheap\w*|reduce|cut (the )?(cost|bill|budget)|low(er)? (the )?(cost|price|budget)|keep .{0,25}\b(cost|bill)s? (low|down)|loop ?holes?|tricks?|wholesale|bulk market|more ways to save|micham|selavu kammi|kammi (panna|aaga|budget|rate|selavu)|kuraikk?a\w*)\b|செலவை? (குறை|கம்மி)|குறைக்க|மிச்ச|மொத்த (விலை|மார்க்கெட்|விற்பனை)|லூப் ?ஹோல்|கம்மி/i;
const HEAD = { en: 'Yes, there are a few honest ways to bring the cost down:', tanglish: 'Aama, selavu kuraikka sila nalla vazhi irukku:', ta: 'ஆம், செலவைக் குறைக்கச் சில நல்ல வழிகள் இருக்கின்றன:' };
export const MORE_SAVE = { en: 'More ways to save', tanglish: 'Innum selavu kammi panna', ta: 'செலவு குறைக்க இன்னும் வழி' };
export const wantsSaving = (text) => SAVE.test(text);
export const saveTips = (text, before, group, lang, n = 3) => { if (!SAVE.test(text)) return null;
  const pool = group ? TIPS.filter(t => t.group.test(group)) : ['weekday', 'leafcount', 'samebase', 'fewcards', 'album', 'makeupall', 'extras', 'dates'].map(id => TIPS.find(t => t.id === id));
  const left = pool.filter(t => !told(t, before)), fit = left.filter(t => t.hint.test(text)), list = [...new Set([...fit, ...left.filter(t => t.cost), ...(fit.length ? [] : left)])].slice(0, n);
  return list.length ? { reply: `${L3(HEAD, lang)}\n${list.map(t => '• ' + bareTip(L3(t, lang)).replace(/^\p{Ll}/u, c => c.toUpperCase())).join('\n')}`, more: left.length > list.length } : null; };
/* "what should I book first?" has one answer */
const FIRST = /\bbook\w*\b.{0,20}\bfirst\b|\bfirst\b.{0,12}\bbook|(mudhalla|mudhal la|first|முதலில்|முதல்ல).{0,25}(book|புக்)|(book|புக்).{0,20}(mudhalla|முதலில்|முதல்ல)/i;
export const firstBook = (text, lang) => FIRST.test(text) && /\b(what|which|edhu|edha|enna|endha)\b|எதை|எது|என்ன/i.test(text) ? bareTip(L3(GENERAL.find(t => t.id === 'first'), lang)).replace(/^\p{Ll}/u, c => c.toUpperCase()) : '';
/* one fact at a time, each only once in a chat: when they touch on it, when they ask the price, or once they have stayed with the subject */
export const pickTip = (text, before, group, lang, { price = false, turns = 0, who = false, last = '', oneDay = false } = {}) => {
  const left = TIPS.filter(t => (t.group.test(group || '') || GENERAL.includes(t)) && !told(t, before) && !(oneDay && ['days', 'samebase'].includes(t.id)) && !(who && SAVINGS.includes(t) && !/\\bwho\\b/.test(t.hint.source))), t = left.find(t => t.hint.test(text)) || (price || ((turns > 1 || group === 'food') && !who && !/Good to know: |Oru vishayam: |ஒரு தகவல்: /.test(last)) ? left.find(t => t.cost && t.group.test(group || '')) : null);
  return t ? L3(t, lang) : '';
};

/* the app asks the date first and the budget on a card; the guest count, and a date that was not fixed then, are asked here early on */
const has = { date: (l) => l.wedding_date || /month/.test(String(l.profile || '')), guests: (l) => l.guests };
export const askEarly = (lead, turns, before, lang) => { if (turns < 2 || turns > 10) return '';
  const s = ['guests', 'date'].filter(id => !has[id](lead)).map(V.step).find(s => !Object.values(s.q).some(q => before.includes(q))); return s ? L3(s.q, lang) : ''; };
/* the questions the AI may end with; what they already told us or talked about is left out */
export const nextFor = (group, said, lead = {}) => V.nextSteps(group, said).filter(s => !(s.id === 'guests' && lead.guests));
export const guideBrief = (steps, tip) => `KEEP THE TALK GOING. End "reply" with ONE short, natural question that helps them plan the next thing. Pick the one that fits best: ${steps.slice(0, 4).map(s => `"${s.q.en}"`).join(' ')} Say it in their language. Never end with a goodbye.${tip ? ` The app adds this line of ours after your answer, so don't say it yourself and don't say the opposite: "${tip}"` : ''}`;

/* the question at the end of an answer, taken off so our own lines can go before it */
export const splitAsk = (reply) => { const p = String(reply).split(/(?<=[.!?])\s+/), ask = []; while (p.length > 1 && (/\?/.test(p.at(-1)) || (ask.length === 0 && /^[^\p{L}\p{N}]+$/u.test(p.at(-1)) && /\?/.test(p.at(-2) || '')))) ask.unshift(p.pop()); return [p.join(' '), ask.at(-1) && ask.join(' ')]; };
export const keepGoing = (reply, ask, steps, lang) => reply.includes('?') ? reply : `${reply} ${ask || (steps[0] ? L3(steps[0].q, lang) : '')}`.trim();

/* how Vivaha earns is for the owner to answer: they are sent to a real person, and nothing is denied or guessed */
const BUSINESS = /\bcommi?ss?ions?\b|\bkami(sh|ss)an\b|\bbrokerage\b|\bhow (do|does|will) (you|vivaha|u)( guys| people)? (make|earn|get) (money|paid|profit)|\b(vendors?|caterers?|decorators?) (pay|paying|give|giving) (you|vivaha)\b|\b(your|vivaha'?s?|unga|ungaluku) (profit|margin|laabam|cut)\b|கமிஷன்|கமிஷன|உங்க(ளுக்கு|ள்)? .{0,10}லாப/i;
const HUMAN = { en: 'A person from the Vivaha team can answer that best. Tap “Chat with a person” and ask them there, they will reply to you in this chat 🌸', tanglish: 'Idhuku Vivaha team la oruthar nalla bathil solluvaanga. “Oruthar kitta pesa” tap pannunga, avanga indha chat laye reply pannuvaanga 🌸', ta: 'இதற்கு Vivaha குழுவில் ஒருவர் சரியாகப் பதில் சொல்வார். “ஒருவரிடம் பேச” என்பதைத் தொடுங்கள், இந்த சாட்டிலேயே பதில் தருவார்கள் 🌸' };
export const askHuman = (text, lang) => BUSINESS.test(text) ? { reply: L3(HUMAN, lang), human: true, services: [], functions: [], chips: [], intent: 'none', facts: {}, memory: '' } : null;

/* "Shall I tell your whole day as a story?": offered once they have talked for a while; the app draws the story from their plan (js/story.js) */
const OFFER = { en: 'Shall I tell you your whole wedding day as a story, from your plan so far?', tanglish: 'Ippo varaikkum irukkura unga plan ah vechu, unga kalyana naal ah oru story ah sollava?', ta: 'இதுவரை உள்ள உங்கள் திட்டத்தை வைத்து, உங்கள் கல்யாண நாளை ஒரு கதையாகச் சொல்லவா?' };
const TOLD = { en: 'Close your eyes for a moment. This is how I imagine your day ✨ The times are my guess.', tanglish: 'Oru nimisham kanna moodunga. Unga naal ippadi irukkum nu naan nenaikkaren ✨ Time ellam en guess dhaan.', ta: 'ஒரு நிமிடம் கண்ணை மூடுங்கள். உங்கள் நாள் இப்படி இருக்கும் என்று நினைக்கிறேன் ✨ நேரங்கள் என் யூகம்தான்.' };
const STORY = /\b(story|kadh?ai ?ya?a?h?)\b|கதை|\b(whole|full|motha|complete) (wedding )?(plan|day)\b.{0,20}\b(tell|show|sollunga|kaaminga)\b|\b(tell|show) (me )?(my|our|the) (whole|full|complete|entire) (wedding )?(plan|day)\b/i, NOT_STORY = /love story|story ?(board|telling)|காதல் கதை|insta/i;
const YES = /^\W*(yes|yeah|yep|ok|okay|sure|please|tell|go ahead|aama?a?|seri|sari|sollunga|solunga|ஆமா|ஆம்|சரி|சொல்லு)/i;
const offered = (t) => Object.values(OFFER).some(o => String(t).includes(o));
export const offerStory = (lang, turns, before) => turns >= 6 && !offered(before) && !Object.values(TOLD).some(o => before.includes(o)) ? L3(OFFER, lang) : '';
export const tellStory = (text, lastAnswer, lang) => (STORY.test(text) && !NOT_STORY.test(text)) || (offered(lastAnswer) && YES.test(text) && String(text).trim().split(/\s+/).length <= 5) ? { reply: L3(TOLD, lang), story: true, services: [], functions: [], chips: [], intent: 'none', facts: {}, memory: '' } : null;
