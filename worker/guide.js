/* Keeps the talk going: the owner's own facts at the right moment, one next question, and a person for questions about Vivaha's business.
   The amounts are the owner's (30 Dec 2026), always "about". The AI never writes an amount; these fixed lines do. */
import '../js/guide.js';
const V = globalThis.V, L3 = (o, lang) => o[lang] || o.en;

const TIPS = [
  { id: 'days', group: /^decor$/, hint: /both days|two days|next day|first day|second day|\breception\b|different decor|rendu naal|adutha naal|mudhal naal|இரண்டு நாள்|அடுத்த நாள்|முதல் நாள்|ரிசப்ஷன்/i, cost: true,
    en: 'Good to know: a different decoration for the first day and the next day adds about ₹10,000 to ₹25,000.', tanglish: 'Oru vishayam: mudhal naal um adutha naal um vera vera decoration na, sumaar ₹10,000 to ₹25,000 extra aagum.', ta: 'ஒரு தகவல்: முதல் நாளும் அடுத்த நாளும் வேறு வேறு அலங்காரம் என்றால், சுமார் ₹10,000 முதல் ₹25,000 வரை கூடுதலாகும்.' },
  { id: 'flowers', group: /^(decor|flowers)$/, hint: /artificial|plastic|\breal flowers?|original flowers?|fresh flowers?|cheaper|save|reduce|kammi|செயற்கை|குறை/i, cost: true,
    en: 'Good to know: on a decoration of up to about ₹50,000, using mostly artificial flowers saves about ₹5,000.', tanglish: 'Oru vishayam: sumaar ₹50,000 kulla irukkura decoration la, artificial flowers adhigama use panna sumaar ₹5,000 kammi aagum.', ta: 'ஒரு தகவல்: சுமார் ₹50,000 வரையிலான அலங்காரத்தில், செயற்கைப் பூக்களை அதிகம் பயன்படுத்தினால் சுமார் ₹5,000 குறையும்.' },
  { id: 'local', group: /^food$/, hint: /\bwho\b|yaaru?|caterer|cheaper|save|native|local|kammi|யார்|கேட்டரர்|குறை/i, cost: true,
    en: 'Good to know: a caterer from your own native place usually costs less.', tanglish: 'Oru vishayam: unga native place la irukkura caterer ah pidicha, selavu kammi aagum.', ta: 'ஒரு தகவல்: உங்கள் சொந்த ஊரிலேயே கேட்டரரைப் பிடித்தால் செலவு குறையும்.' },
  { id: 'cook', group: /^food$/, hint: /\bcook|bulk|samai|kitchen|bring|from outside|சமைய|சமைக்/i, cost: true,
    en: 'Good to know: food cooked at the mahal costs less than food brought in from another place.', tanglish: 'Oru vishayam: mahal laye samaicha rate kammi, vera edathula irundhu kondu vandha costly ah irukkum.', ta: 'ஒரு தகவல்: மஹாலிலேயே சமைத்தால் செலவு குறைவு, வேறு இடத்திலிருந்து கொண்டு வந்தால் அதிகமாகும்.' }
];
/* one fact at a time, each only once in a chat: when they touch on it, when they ask the price, or once they have stayed with the subject */
export const pickTip = (text, before, group, lang, { price = false, turns = 0 } = {}) => {
  const left = TIPS.filter(t => t.group.test(group || '') && ![t.en, t.tanglish, t.ta].some(x => before.includes(x))), t = left.find(t => t.hint.test(text)) || (price || turns > 1 ? left.find(t => t.cost) : null);
  return t ? L3(t, lang) : '';
};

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
export const offerStory = (lang, turns, before) => turns >= 4 && !offered(before) && !Object.values(TOLD).some(o => before.includes(o)) ? L3(OFFER, lang) : '';
export const tellStory = (text, lastAnswer, lang) => (STORY.test(text) && !NOT_STORY.test(text)) || (offered(lastAnswer) && YES.test(text) && String(text).trim().split(/\s+/).length <= 5) ? { reply: L3(TOLD, lang), story: true, services: [], functions: [], chips: [], intent: 'none', facts: {}, memory: '' } : null;
