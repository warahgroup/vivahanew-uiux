/* Catering, garlands and wedding cake: the owner's rules of 1 Jan 2027. Same idea as decor.js: easy questions, one at a time, each once, with answers to tap. */
import { tipText } from './guide.js';
import { STOP, ENOUGH, tap } from './decor.js';
const L3 = (o, lang) => o[lang] || o.en, LANGS = ['en', 'tanglish', 'ta'], clean = (t) => String(t || '').trim().replace(/[.!\s]+$/, '').toLowerCase();
const CAKE = /\bcakes?\b|கேக்/i, GARLAND = /\bgarlands?\b|\bma+lai(?! nera| \d| function)\b|மாலை(?!\s*(நேர|மணி|விருந்து|வேளை|நிகழ்|யில்|ல\b))/i;
const FOOD = /\b(food|cater\w*|lunch|sapp?a+du|saa?pp?a+du|meals?|menus?|virundhu|buffet|banana leaf|non-?veg|biry?i?yani)\b|சாப்பா|உணவு|கேட்டரிங்|மெனு|விருந்து|பஃபே|அசைவ/i;
/* ---------- catering ---------- */
const ASK = [
  { id: 'kind', known: /(?<!\p{L})(non-?veg|veg(etarian)?|saiva\w*|asaiva\w*)(?!\p{L})|சைவ/iu,
    q: { en: 'Will the food be veg, non-veg or both?', tanglish: 'Saapadu veg ah, non-veg ah, illa rendum ah?', ta: 'சாப்பாடு சைவமா, அசைவமா அல்லது இரண்டுமா?' },
    taps: [
      tap(['Veg only', 'Veg mattum', 'சைவம் மட்டும்'], 'dishes', { like: 'veg food' }),
      tap(['Non-veg', 'Non-veg venum', 'அசைவம்'], ['To keep the cost down, take two good non-veg dishes and do them well, like biryani and one fry. More items mostly get wasted.', 'Selavu kammi aaga rendu nalla non-veg item podhum, biryani um oru fry um maadhiri. Adhigama vacha neraya waste dhaan aagum.', 'செலவைக் குறைக்க இரண்டு நல்ல அசைவ வகைகள் போதும், பிரியாணியும் ஒரு வறுவலும் போல. அதிகம் வைத்தால் பெரும்பாலும் வீண்தான் ஆகும்.'], { like: 'non-veg food' }),
      tap(['Both veg and non-veg', 'Veg um non-veg um venum', 'சைவம், அசைவம் இரண்டும்'], ['To keep the cost down, serve veg for the muhurtham and non-veg only at the reception. Ask for two separate plate rates.', 'Selavu kammi aaga muhurtham ku veg um, reception ku mattum non-veg um vainga. Rendukum thani thani plate rate kelunga.', 'செலவைக் குறைக்க முகூர்த்தத்துக்குச் சைவமும், ரிசப்ஷனுக்கு மட்டும் அசைவமும் வையுங்கள். இரண்டுக்கும் தனித்தனி இலை விலை கேளுங்கள்.'], { like: 'veg and non-veg food' })] },
  { id: 'guests', known: /\d{2,4}\s*(guests?|people|per\b|pax|members|பேர்)/i,
    q: { en: 'About how many people will eat?', tanglish: 'Sumaar evlo per saapiduvaanga?', ta: 'சுமார் எத்தனை பேர் சாப்பிடுவார்கள்?' },
    taps: [
      tap(['Under 200 people', '200 per kulla', '200 பேருக்குள்'], 'leafcount', { like: 'food for under 200 people' }),
      tap(['200 to 500 people', '200 la irundhu 500 per', '200 முதல் 500 பேர்'], 'leafcount', { like: 'food for 200 to 500 people' }),
      tap(['Above 500 people', '500 per ku mela', '500 பேருக்கு மேல்'], 'leafcount', { like: 'food for above 500 people' })] },
  { id: 'serve', known: /banana leaf|\bilai\b|buffet|இலை|பஃபே/i,
    q: { en: 'Would you like to serve on banana leaf or as a buffet?', tanglish: 'Ilai saapadu ah, illa buffet ah?', ta: 'இலைச் சாப்பாடா, அல்லது பஃபேயா?' },
    taps: [
      tap(['Banana leaf', 'Ilai saapadu', 'இலைச் சாப்பாடு'], 'leaf', { like: 'banana leaf meal', svc: 'food-1' }),
      tap(['Buffet', 'Buffet venum', 'பஃபே'], 'servers', { like: 'buffet', svc: 'food-2' }),
      tap(['Leaf for lunch, buffet at night', 'Madhiyam ilai, night buffet', 'மதியம் இலை, இரவு பஃபே'], 'leaf', { like: 'banana leaf lunch, buffet dinner' })] },
  { id: 'meals', known: /(all|which|three|two) meals|every meal|only lunch|lunch only|tiffin and lunch|ella vela|எல்லா வேளை|மதிய உணவு மட்டும்/i,
    q: { en: 'Which meals do you need?', tanglish: 'Endha vela saapadu venum?', ta: 'எந்த வேளை சாப்பாடு வேண்டும்?' },
    taps: [
      tap(['Lunch only', 'Madhiya saapadu mattum', 'மதிய உணவு மட்டும்'], 'local', { like: 'lunch only' }),
      tap(['Morning tiffin and lunch', 'Kaalai tiffin um lunch um', 'காலை டிபனும் மதிய உணவும்'], 'cook', { like: 'morning tiffin and lunch', svc: 'food-4' }),
      tap(['All meals, both days', 'Rendu naalum ella velaiyum', 'இரண்டு நாளும் எல்லா வேளையும்'], 'groceries', { like: 'all meals on both days' })] }
];
/* ---------- cake ---------- */
const EGG = { id: 'egg', known: /egg|mutta|முட்டை/i, q: { en: 'Would you like it with egg or eggless?', tanglish: 'Egg vechu venuma, illa eggless ah?', ta: 'முட்டை சேர்த்தா, அல்லது முட்டை இல்லாமலா?' },
  taps: [tap(['Eggless cake', 'Eggless cake venum', 'முட்டை இல்லாத கேக்'], ['Good choice when elders and veg guests are there, everyone can eat it.', 'Periyavanga, veg saapidravanga irundha idhu nalla choice, ellarum saapidalam.', 'பெரியவர்களும் சைவம் சாப்பிடுபவர்களும் இருந்தால் இது நல்ல தேர்வு, எல்லோரும் சாப்பிடலாம்.'], { like: 'eggless wedding cake' }),
    tap(['Cake with egg', 'Egg vecha cake', 'முட்டை சேர்த்த கேக்'], ['Lovely, it comes out soft and light. Tell your veg guests before it is cut.', 'Super, soft ah varum. Cut pannradhuku munnadi veg guests kitta mattum sollidunga.', 'அருமை, மென்மையாக வரும். வெட்டுவதற்கு முன் சைவ விருந்தினர்களிடம் சொல்லிவிடுங்கள்.'], { like: 'wedding cake with egg' })] };
const LINE = {
  cake: { en: 'The wedding cake is home-made, with egg or eggless. Tell us what you want, and the Vivaha team will talk to the baker and place the order for you 🌸', tanglish: 'Wedding cake veetlaye seiyaradhu, egg vechum seivaanga, eggless um seivaanga. Ungaluku enna venum nu sollunga, Vivaha team pesi order kuduthuduvaanga 🌸', ta: 'வெட்டிங் கேக் வீட்டிலேயே செய்வது, முட்டை சேர்த்தும் செய்வார்கள், முட்டை இல்லாமலும் செய்வார்கள். உங்களுக்கு என்ன வேண்டும் என்று சொல்லுங்கள், Vivaha குழு பேசி ஆர்டர் கொடுத்துவிடும் 🌸' },
  baker: { en: 'The Vivaha team will arrange the baker and tell you who it is once they have confirmed 🌸', tanglish: 'Vivaha team baker ah arrange panni, confirm aanadhum yaaru nu solluvaanga 🌸', ta: 'Vivaha குழு கேக் செய்பவரை ஏற்பாடு செய்து, உறுதியானதும் யார் என்று சொல்லும் 🌸' },
  order: { en: 'Tap “Send quotation request”, and the Vivaha team will talk to you and place the order 🌸', tanglish: '“Quotation request anuppu” tap pannunga, Vivaha team ungakitta pesi order kudupaanga 🌸', ta: '“கொட்டேஷன் கோரிக்கை அனுப்பு” என்பதைத் தொடுங்கள், Vivaha குழு உங்களிடம் பேசி ஆர்டர் கொடுக்கும் 🌸' },
  price: { en: 'The Vivaha team will talk to the baker and tell you the price. Tap “Send quotation request” 🌸', tanglish: 'Vivaha team baker kitta pesi price solluvaanga. “Quotation request anuppu” tap pannunga 🌸', ta: 'Vivaha குழு கேக் செய்பவரிடம் பேசி விலையைச் சொல்லும். “கொட்டேஷன் கோரிக்கை அனுப்பு” என்பதைத் தொடுங்கள் 🌸' },
  garland: { en: 'These are our garlands, have a look. If your design is not here, send us its photo on WhatsApp, and the Vivaha team will give you the quotation and talk to you 🌸', tanglish: 'Idhu namma maalai designs, paarunga. Unga manasula irukra design idhula illana, adhoda photo va WhatsApp la anuppunga, Vivaha team quotation kuduthu ungakitta pesuvaanga 🌸', ta: 'இவை எங்கள் மாலை டிசைன்கள், பாருங்கள். உங்கள் மனதில் உள்ள டிசைன் இதில் இல்லையென்றால், அதன் போட்டோவை WhatsApp-இல் அனுப்புங்கள், Vivaha குழு கொட்டேஷன் கொடுத்து உங்களிடம் பேசும் 🌸' },
  food: { en: 'We have six kinds of wedding menus, from simple to royal. Have a look 🌸', tanglish: 'Simple la irundhu royal varaikum aaru vidhamaana menu irukku. Paarunga 🌸', ta: 'சிம்பிளிலிருந்து ராயல் வரை ஆறு வகை மெனு இருக்கிறது. பாருங்கள் 🌸' },
  sum: { en: (x) => `So your food is: ${x}. For the price, send a quotation request, and the Vivaha team will give it to you 🌸`, tanglish: (x) => `Appo unga saapadu: ${x}. Price ku quotation request anuppunga, Vivaha team solluvaanga 🌸`, ta: (x) => `அப்படியென்றால் உங்கள் சாப்பாடு: ${x}. விலைக்கு கொட்டேஷன் கோரிக்கை அனுப்புங்கள், Vivaha குழு சொல்லும் 🌸` }
};
const ALL = [...ASK, EGG], TAPS = ALL.flatMap(a => a.taps), hitOf = (text) => { for (const t of TAPS) for (const l of LANGS) if (clean(t.label[l]) === clean(text)) return { t, lang: l }; return null; };
export const talkLang = (text) => hitOf(text)?.lang || '';
const asked = (a, all) => LANGS.some(l => String(all).includes(a.q[l])), chipsOf = (a, lang) => a.taps.map(t => L3(t.label, lang)).concat(a === EGG ? [] : [L3(STOP, lang)]);
const pack = (a, lang) => a ? { id: a.id, q: L3(a.q, lang), chips: chipsOf(a, lang) } : null;
/* the next catering question, or null. group = what this message is about, last = our last message */
export const foodAsk = ({ text, theirs, all, last, group, liked = '', guests = '', lang }) => {
  const mine = theirs.join(' \n ') + ' ' + liked, going = ASK.some(a => asked(a, last)) && ['', 'food'].includes(group);
  if (CAKE.test(text) || ENOUGH.test(mine) || !(going || FOOD.test(text))) return null;
  return pack(ASK.find(a => !(a.id === 'guests' && guests) && !a.known.test(mine) && !asked(a, all)), lang); };
/* a tapped catering or cake answer: { reply, services, facts, done, wants } */
export const talkTap = ({ text, theirs, next, lang }) => { const hit = hitOf(text)?.t; if (!hit) return null;
  const facts = { likes: [hit.like] }, said = typeof hit.reply === 'string' ? tipText(hit.reply, lang) : L3(hit.reply, lang);
  if (EGG.taps.includes(hit)) return { reply: `${said} ${L3(LINE.order, lang)}`, services: ['food-6'], facts, done: true, wants: hit.like };
  const picks = ASK.map(a => a.taps.find(t => theirs.some(x => LANGS.some(l => clean(t.label[l]) === clean(x))))).filter(Boolean), done = !next && picks.length > 1;
  return { reply: done ? `${said} ${L3(LINE.sum, lang)(picks.map(t => { const l = L3(t.label, lang).replace(/ venum$/, ''); return lang === 'ta' ? l : l[0].toLowerCase() + l.slice(1); }).join('; '))}` : said, services: done ? ['food-0'] : hit.svc ? [hit.svc] : [], facts, done, wants: done ? picks.map(t => t.like).join(', ') : '' }; };
const PLAIN = /\b(tell me about|explain|i (want|need)|show|suggest|what about|ideas?|venum|vendum|pathi|sollu\w*)\b|வேண்டும்|வேணும்|சொல்லு|பற்றி/i, EXACT = /\b(how|why|when|which|colou?rs?|weight|heavy|size|kg|tiers?|flavou?rs?|evlo|eppadi|eppo)\b|எவ்வளவு|எப்படி|எப்போ|எடை/i;
const short = (text) => { const n = text.trim().split(/\s+/).length; return !EXACT.test(text) && (n <= 3 || (n <= 9 && PLAIN.test(text))); };
/* the first words on catering, garlands or cake need no AI. who = they ask who does it; price = they ask what it costs */
export const talkOpen = ({ text, all, next, who, price, lang }) => {
  if (CAKE.test(text)) { const egg = !EGG.known.test(text) && !asked(EGG, all) ? pack(EGG, lang) : null, told = LANGS.some(l => all.includes(LINE.cake[l]));
    if (who) return { reply: L3(LINE.baker, lang), ask: egg, services: ['food-6'], quote: true }; if (price || (!told && !EXACT.test(text))) return { reply: L3(price ? LINE.price : LINE.cake, lang), ask: egg, services: ['food-6'], quote: price || !egg }; return null; }
  if (GARLAND.test(text) && !who) return price || !LANGS.some(l => all.includes(LINE.garland[l])) ? { reply: L3(LINE.garland, lang), ask: null, services: ['flowers-0'], quote: true } : null;
  if (next && next.id === 'kind' && FOOD.test(text) && !who && !price && short(text)) return { reply: L3(LINE.food, lang), ask: next, services: ['food-0'], menus: true };
  return null; };
/* what the AI must know when it answers a closer question on these */
export const talkBrief = (text) => [CAKE.test(text) && 'WEDDING CAKE: home-made, with egg or eggless. The Vivaha team talks to the baker and places the order. Name no baker and no price, and do not say where the baker is from. For a flavour, size or design, give one idea and say the team will check it with the baker; do not promise it.', GARLAND.test(text) && 'GARLANDS: any design can be made from the couple’s own photo. Our own garland photos are on the card. If they want another design, they send its photo to the Vivaha team on WhatsApp, and the team gives the quotation.'].filter(Boolean).join('\n');
export const isCake = (text) => CAKE.test(text);
/* not happy with what they see, in any service: the Vivaha team helps, and that help is free (the help, never the service itself) */
const UNHAPPY = /\b(not (satisfied|happy|impressed)|(don'?t|do not|didn'?t|did not) like (this|these|that|those|any|it|them|the (photos?|designs?|menus?|models?))\b|none of (these|them|this)|not (what|like what) (i|we) (want|expect)\w*|(nothing|not) (good|nice) here|satisf\w* (illa|aagala|aagal)|(idhu|idhellam|edhuvum|edhuvume|onnum|onnume|design|designs|photos?|models?)\s+(enaku\s+|engaluku\s+|namaku\s+)?(pudi|pidi)k+(ala|kala|alai|kalai|alla)\w*)|^\s*(enaku |engaluku )?(pudi|pidi)k+(ala|alai)\s*[.!]*$|திருப்தி\S* (இல்ல|ஆக)|(இது|இவை|எதுவும்|எதுவுமே|டிசைன்|போட்டோ|ஒன்னும்)\S*\s+(எனக்கு\s+|எங்களுக்கு\s+)?பிடிக்க(ல|வில்லை)|^\s*(எனக்கு |எங்களுக்கு )?பிடிக்க(ல|லை|வில்லை)\s*[.!]*$/i;
const HELP = { en: 'No problem. Please talk to the Vivaha team, they will help you find exactly what you want. Their help is completely free, you pay nothing for it 🌸', tanglish: 'Parava illa. Vivaha team kitta pesunga, ungaluku venumgradha kandupidika romba help pannuvaanga. Avanga help ku endha charge um illa, fully free 🌸', ta: 'பரவாயில்லை. Vivaha குழுவிடம் பேசுங்கள், உங்களுக்கு வேண்டியதைக் கண்டுபிடிக்க மிகவும் உதவுவார்கள். அவர்களின் உதவிக்கு எந்தக் கட்டணமும் இல்லை, முற்றிலும் இலவசம் 🌸' };
const PHOTO = { en: 'You can also send them the photo of the design you have in mind on WhatsApp.', tanglish: 'Unga manasula irukra design photo va WhatsApp la avangaluku anuppalam.', ta: 'உங்கள் மனதில் உள்ள டிசைன் போட்டோவை WhatsApp-இல் அவர்களுக்கு அனுப்பலாம்.' };
export const notHappy = (text, { garland = false, lang }) => UNHAPPY.test(text.replace(/[’‘]/g, "'")) && !/commission|கமிஷன்/i.test(text) ? L3(HELP, lang) + (garland ? ' ' + L3(PHOTO, lang) : '') : '';
/* they tapped how many will eat: the guest count is not asked again */
export const headsSaid = (text) => ASK[1].taps.includes(hitOf(text)?.t);
export const isGarland = (text) => GARLAND.test(text);
/* ---------- a service with no vendor of ours yet (all makeup work now): the couple is asked to suggest someone, and the Vivaha team talks to them ---------- */
const SVC = [['beauty-5', /me(h|hn)?[ea]?ndi|mehe?ndi|henna|maruda?ani|மெஹந்தி|மருதாணி/i], ['beauty-6', /\bnail/i], ['beauty-7', /jewel\w*.{0,12}(rent|hire)|(rent|hire)\w*.{0,14}jewel|வாடகை.{0,10}நகை|நகை.{0,10}வாடகை/i], ['beauty-8', /(groom|mappillai).{0,14}(costume|dress|sherwani).{0,14}(rent|hire)?|sherwani|ஷெர்வானி/i], ['beauty-4', /(saree|sari|pudavai).{0,10}drap|புடவை கட்ட/i], ['beauty-3', /hair ?(style|styling|stylist|do)/i], ['beauty-2', /(family|amma|mother|sister).{0,16}make-?up/i], ['beauty-1', /groom.{0,10}(styling|make-?up|look)/i], ['beauty-0', /make-?up|beauty|beautician|parlou?r|bridal look|மேக்கப்|மேக்அப்|அழகு/i], ['decor-12', /\bkolam\b|rangoli|கோலம்|ரங்கோலி/i], ['flowers-1', /poo ?jadai|hair flowers|பூ ?ஜடை/i]];
const SUGGEST = { en: 'Can you suggest someone you like for this, so the Vivaha team can talk to them for you?', tanglish: 'Ungaluku therinja oruthara suggest panna mudiyuma, Vivaha team avanga kitta pesuvaanga?', ta: 'உங்களுக்குத் தெரிந்த ஒருவரைச் சொல்ல முடியுமா, Vivaha குழு அவர்களிடம் பேசும்?' };
const TELL = { en: 'Lovely, please tell me their name and place 🌸', tanglish: 'Super, avanga peru um oor um sollunga 🌸', ta: 'அருமை, அவர்களின் பெயரையும் ஊரையும் சொல்லுங்கள் 🌸' };
const YES_NO = [{ en: 'Yes, I know someone', tanglish: 'Aama, oruthara theriyum', ta: 'ஆம், ஒருவரைத் தெரியும்' }, { en: 'No, I don’t know anyone', tanglish: 'Illa, yaaraiyum theriyadhu', ta: 'இல்லை, யாரையும் தெரியாது' }];
const NO_ONE = { en: 'We don’t have anyone on our list for this yet.', tanglish: 'Idhuku namma list la innum yaarum illa.', ta: 'இதற்கு எங்கள் பட்டியலில் இன்னும் யாரும் இல்லை.' };
const LOOK = { en: 'No problem. Send a quotation request, and the Vivaha team will look for someone for you 🌸', tanglish: 'Parava illa. Quotation request anuppunga, Vivaha team ungalukaaga oruthara thedi solluvaanga 🌸', ta: 'பரவாயில்லை. கொட்டேஷன் கோரிக்கை அனுப்புங்கள், Vivaha குழு உங்களுக்காக ஒருவரைத் தேடிச் சொல்லும் 🌸' };
const NOTED = { en: (n) => `Thank you, I have noted ${n}. The Vivaha team will talk to them about your wedding 🌸`, tanglish: (n) => `Nandri, ${n} nu note pannitten. Vivaha team avanga kitta unga kalyanam pathi pesuvaanga 🌸`, ta: (n) => `நன்றி, ${n} என்று குறித்துக்கொண்டேன். உங்கள் கல்யாணம் பற்றி Vivaha குழு அவர்களிடம் பேசும் 🌸` };
const V = globalThis.V, nobody = (id, list) => { const w = V.vendorsFor(id, { from: list }); return !w.list.length && !w.others.length && !w.arranged; };
const svcNamed = (text) => (SVC.find(([, re]) => re.test(text)) || [])[0] || '';
/* our last message asked them for a name: a number in this answer is the vendor's, not their own */
export const wantsName = (last) => LANGS.some(l => String(last).includes(SUGGEST[l]) || String(last).includes(TELL[l]));
export const askedIn = (last) => LANGS.find(l => String(last).includes(SUGGEST[l]) || String(last).includes(TELL[l])) || '';
export const suggestLang = (text) => LANGS.find(l => YES_NO.some(o => clean(o[l]) === clean(text))) || '';
/* asked once, in the first talk about it */
export const suggestAsk = ({ text, all, group, list, liked = '', lang }) => { const id = svcNamed(text) || (group === 'beauty' ? 'beauty-0' : ''); if (!id.startsWith('beauty-') || !nobody(id, list) || LANGS.some(l => all.includes(SUGGEST[l])) || /suggested vendor/i.test(liked)) return null;
  return { id: 'suggest', q: L3(SUGGEST, lang), chips: YES_NO.map(o => L3(o, lang)) }; };
/* they ask who does it, or answer our question. null = the AI answers */
export const suggestTalk = ({ text, last, prev, who, list, lang }) => {
  const named = svcNamed(text); if (who && named && nobody(named, list)) return { reply: L3(NO_ONE, lang), ask: L3(SUGGEST, lang), chips: YES_NO.map(o => L3(o, lang)), services: [named], facts: {} };
  if (!wantsName(last)) return null; const t = text.trim(), svc = svcNamed(prev) || svcNamed(last) || 'beauty-0', n = t.split(/\s+/).length;
  if (/^(no|nope|nobody|no one|illa|illai|theriyala|theriyadhu|not (yet|now|sure)|இல்ல|இல்லை|தெரியாது|தெரியல|no,? i don.?t know.*|i don.?t know.*|illa,? yaaraiyum.*|இல்லை,? யாரையும்.*)[\s.!]*$/i.test(t)) return { reply: L3(LOOK, lang), services: [svc], quote: true, facts: {} };
  if (/^(yes|yeah|ya|yep|aama|aamaa?|ama|ok|okay|sure|seri|ஆமா|ஆம்|சரி|yes,? i know.*|aama,? oruthara.*|ஆம்,? ஒருவரை.*)[\s.!]*$/i.test(t)) return { reply: L3(TELL, lang), services: [], facts: {}, chips: [L3(YES_NO[1], lang)] };
  if (/\?/.test(t) || n > 14 || /\b(how|what|why|when|which|evlo|eppadi|enna|eppo|price|cost|show|explain|want|need|venum|vendum|budget|talk|person|trend\w*|functions?|pathi|pesanum|later|thanks?|thank you|hi|hello|stage|decoration|garlands?|photo\w*|food|catering|mahal)\b|பேச|பற்றி|ட்ரெண்ட்|எவ்வளவு|எப்படி|என்ன|வேண்டும்|வேணும்/i.test(t)) return null;
  const name = t.replace(/\+?\d[\d\s-]{6,}\d/g, '').replace(/[<>{}"“”]/g, '').replace(/\s+/g, ' ').replace(/[\s,.!-]+$/, '').slice(0, 80).trim(); if (name.length < 2) return { reply: L3(TELL, lang), services: [], facts: {}, chips: [L3(YES_NO[1], lang)] };
  return { reply: L3(NOTED, lang)(name), services: [svc], facts: { likes: [`suggested vendor: ${name}`] }, quote: true, wants: `suggested vendor: ${name}` }; };
