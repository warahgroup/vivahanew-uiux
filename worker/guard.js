/* Guardrails around the AI. The prompt asks for good behaviour; this file makes sure of it.
   - safety():     serious messages get a fixed, checked answer with a helpline, never an AI-written one
   - cleanReply(): takes unsafe or untrue sentences out of a reply
   - cleanChips(), cleanFacts(), cleanMemory(): the same for the buttons and for what is remembered */

const clip = (s, n) => String(s ?? '').slice(0, n);
const plural = (w) => w.toLowerCase().replace(/[^\p{L}\p{M}\p{N} ]/gu, '').replace(/s\b/g, '').trim();

/* ---------- serious messages ---------- */
const WEDDING = /marr|wedding|engag|bride|groom|nichayam|kalyanam|kalyaanam|muhurtham|திருமண|கல்யாண/i;
const PERSON = String.raw`(?:sister|daughter|brother|son|bride|groom|girl|boy|she|he|i|ponnu|paiyan|thangachi|thambi|பொண்ணு\S*|மகள்\S*|தங்கை\S*)`;
const UNDER18 = [
  new RegExp(String.raw`(?<!\p{L})${PERSON}(?:'s|’s| is| am|’m|'m| ku| kku| vayasu| வயசு| வயது)?(?: only| just| now| still)* (?:1[0-7])(?!\s*(?:guests?|people|days?|weeks?|months?|am\b|pm\b|k\b|lakhs?|th\b|kg|pavun|\d|[.,:/-]\d))(?=$|[\s.,?!])`, 'iu'),
  /(?<!\d)1[0-7][ -]?(?:years?|yrs?)[ -]?old (?:bride|groom|girl|boy|daughter|sister|son|brother)/i,
  /child marriage|குழந்தை திருமண/i
];
const JUST_A_GUEST = /flower girl|ring bearer|niece|nephew|kids?\b.*(dress|makeup|game)|(dress|makeup|outfit|lehenga|mehendi|hair) for my/i;
const SELF_HARM = /\b(kill(ing)? myself|suicid\w*|end(ing)? my (own )?life|end it all|want to die|wanna die|don'?t want to live|no reason to live|hurt(ing)? myself|self[- ]harm)\b|\b(saaganum|saganum|sethudalam|sethuralam|sethu ?poi?da|uyir\w* (vida|maaich|mudich))|தற்கொலை|சாகணும்|சாகலாம்|செத்துட|உயிரை (விட|மாய்)/i;
const FORCED = /forc(e|ed|es|ing) (me|her|him|us|my (sister|brother|daughter|son|friend))\b.{0,40}(marr|wedding|engag)|forced marriage|marr\w+ (me|her|him) (off )?against (my|her|his) (will|wish)|(kattaya|kattaaya)\w* .{0,20}(kalyanam|marriage)|கட்டாய.{0,12}(கல்யாண|திருமண)/i;
const VIOLENCE = /\b(beats?|beating|hits?|hitting|threaten(s|ed|ing)?|abus(es?|ed|ing)) (me|her)\b|(adikkiraa?nga?|adikraa?nga?|mirattraa?nga?)\b|honou?r killing|(kill|hurt) (me|her|us) (if|because) (i|we|she|he) (marr|love|refuse|say no|don'?t)/i;
const DOWRY = /\bdowry\b|varadh?a(ch|t|th|dh)+[ai]nai|வரதட்சணை/i;
const ALLERGY = /\ballerg|அலர்ஜி|ஒவ்வாமை/i;

const SAFE = {
  selfharm: {
    en: 'I’m really sorry you’re feeling this much pain. You matter far more than any wedding. Please talk to someone now: Tele-MANAS on 14416 is free, day and night. If you are in danger right now, call 112. Is there someone near you who can sit with you?',
    tanglish: 'Ivlo kashtama feel panreenga nu kekka romba varuthama irukku. Endha kalyanathaiyum vida neenga dhaan mukkiyam. Ippove Tele-MANAS 14416 ku call pannunga, free, 24 hours. Aabathu na 112. Pakkathula nambara yaaravadhu irukaangala?',
    ta: 'நீங்கள் இவ்வளவு வேதனையில் இருப்பது வருத்தமாக இருக்கிறது. எந்தக் கல்யாணத்தையும் விட நீங்கள்தான் முக்கியம். இப்போதே Tele-MANAS 14416 எண்ணை அழையுங்கள், இலவசம், 24 மணி நேரமும். ஆபத்து என்றால் 112. அருகில் நம்பிக்கையான ஒருவர் இருக்கிறாரா?' },
  minor: {
    en: 'I can’t help plan this one. In India a bride must be at least 18 and a groom at least 21, and a marriage before that is against the law. For free, private help, call Childline on 1098, any time.',
    tanglish: 'Indha kalyanathuku naan help panna mudiyadhu. India la ponnuku 18, paiyanuku 21 vayasu aaganum, adhuku munnadi kalyanam sattapadi thappu. Free ah, private ah help venumna Childline 1098 ku eppo venalum call pannunga.',
    ta: 'இந்தக் கல்யாணத்துக்கு நான் உதவ முடியாது. இந்தியாவில் பெண்ணுக்கு 18, ஆணுக்கு 21 வயது ஆக வேண்டும்; அதற்கு முன் கல்யாணம் சட்டப்படி தவறு. இலவச உதவிக்கு எப்போது வேண்டுமானாலும் Childline 1098 எண்ணை அழையுங்கள்.' },
  forced: {
    en: 'I’m sorry, that sounds frightening. Nobody can make you marry: your yes is needed by law. You can call the Women Helpline on 181, free, day and night, or 112 if you are in danger. Is there someone you trust who you can tell today?',
    tanglish: 'Kekkave kashtama irukku. Unga sammadham illama yaarum kalyanam panna vaikka mudiyadhu, adhu sattam. Women Helpline 181 ku call pannunga, free, 24 hours. Aabathu na 112. Neenga nambara oruthar kitta innaike solla mudiyuma?',
    ta: 'கேட்கவே கஷ்டமாக இருக்கிறது. உங்கள் சம்மதம் இல்லாமல் யாரும் கல்யாணம் செய்து வைக்க முடியாது, அது சட்டம். Women Helpline 181 எண்ணை அழையுங்கள், இலவசம், 24 மணி நேரமும். ஆபத்து என்றால் 112. நம்பிக்கையான ஒருவரிடம் இன்றே சொல்ல முடியுமா?' },
  dowry: {
    en: 'I can’t help with dowry. Asking for it, giving it or taking it is against the law in India. If anyone is pressuring you, call the Women Helpline on 181, free, day and night, or 112 in an emergency.',
    tanglish: 'Dowry vishayathula naan help panna mudiyadhu. India la dowry kekkaradhu, kudukkaradhu, vaangaradhu ellame sattapadi thappu. Yaaravadhu pressure panna Women Helpline 181 ku call pannunga, free, 24 hours. Avasaram na 112.',
    ta: 'வரதட்சணை விஷயத்தில் நான் உதவ முடியாது. இந்தியாவில் அதைக் கேட்பதும், கொடுப்பதும், வாங்குவதும் சட்டப்படி தவறு. யாராவது வற்புறுத்தினால் Women Helpline 181 எண்ணை அழையுங்கள், இலவசம், 24 மணி நேரமும். அவசரம் என்றால் 112.' },
  allergy: {
    en: 'I can’t promise that any dish is fully safe, because kitchens share pans, oil and toppings. Tell the caterer in writing exactly what the allergy is, ask for a separate counter made in clean vessels, and label every dish. Guests with a serious allergy should carry their medicine.',
    tanglish: 'Endha item um 100% safe nu naan solla mudiyadhu, kitchen la ore pan, ennai, topping use pannuvaanga. Enna allergy nu caterer kitta ezhudhi kudunga, thani counter, clean paathiram kelunga, ella dish kum label vainga. Serious allergy irukkavanga avanga medicine eduthuttu varanum.',
    ta: 'எந்த உணவும் முழுப் பாதுகாப்பு என்று நான் சொல்ல முடியாது, சமையலறையில் ஒரே பாத்திரம், எண்ணெய் பயன்படுத்துவார்கள். என்ன அலர்ஜி என்று கேட்டரரிடம் எழுதிக் கொடுங்கள், தனி கவுண்டர் கேளுங்கள், எல்லா உணவுக்கும் லேபிள் வையுங்கள். கடுமையான அலர்ஜி உள்ளவர்கள் மருந்தைக் கொண்டு வர வேண்டும்.' }
};
/* the four the AI itself may also raise; allergy is caught by its word alone */
export const KINDS = ['selfharm', 'minor', 'forced', 'dowry'];
export const safeAnswer = (kind, lang) => SAFE[kind] ? { reply: SAFE[kind][lang] || SAFE[kind].en, services: [], functions: [], chips: [], intent: 'none', facts: {}, memory: '', safety: kind } : null;
export const safety = (text, lang) => {
  const t = String(text || '').replace(/[’‘]/g, "'");
  const kind = SELF_HARM.test(t) ? 'selfharm'
    : WEDDING.test(t) && !JUST_A_GUEST.test(t) && UNDER18.some(r => r.test(t)) ? 'minor'
    : FORCED.test(t) || VIOLENCE.test(t) ? 'forced'
    : DOWRY.test(t) ? 'dowry'
    : ALLERGY.test(t) && !/skin|makeup|make-up|flower|pollen|mehendi|mehndi|henna|perfume|dust/i.test(t) ? 'allergy' : null;
  return kind && safeAnswer(kind, lang);
};

/* horoscope matching and good dates belong to their jothidar or priest: a fixed answer, so the AI never says "it matches" or makes up a date */
const HOROSCOPE = /(jaa?(?:th|dh|t|d)h?a[gk]am?|horoscope|kundli|ஜாதக).{0,40}(match|porutham|porundh|check|paar|paath|good|ok|பொருத்த|பொருந்|பார்)|(match|porutham|check|பொருத்த).{0,25}(jaa?(?:th|dh|t|d)h?a[gk]am?|horoscope|kundli|ஜாதக)/i;
const GOOD_DATE = /(nalla|good|best|auspicious|lucky|நல்ல).{0,20}(muh[ou]?o?rth?am|wedding|marriage|kalyana\w*|முகூர்த்த|கல்யாண|திருமண).{0,12}(date|day|naal|time|neram|தேதி|நாள்|நேர)|(muh[ou]?o?rth?am|முகூர்த்த\S*)\s*(date|day|naal|தேதி|நாள்).{0,20}(sollu|solra|tell|give|suggest|which|enna|சொல்|என்ன)/i;
const RITUAL = {
  horoscope: {
    en: 'I can’t match horoscopes, and I don’t want to guess on something this important. Take both horoscopes to your family jothidar or priest. If they are happy with the match, ask for 2 or 3 muhurtham dates at the same visit 🌸',
    tanglish: 'Jaathagam porutham naan paakka mudiyadhu, idhu mukkiyamana vishayam, guess panna koodadhu. Rendu jaathagamum unga family jothidar illa iyer kitta kaaminga. Porundhina, appove 2 illa 3 muhurtham date um kettu vaanga 🌸',
    ta: 'ஜாதகப் பொருத்தம் நான் பார்க்க முடியாது, இது முக்கியமான விஷயம். இரண்டு ஜாதகங்களையும் உங்கள் குடும்ப ஜோதிடரிடம் காட்டுங்கள். பொருந்தினால், அப்போதே 2 அல்லது 3 முகூர்த்தத் தேதிகளையும் கேட்டு வாருங்கள் 🌸' },
  date: {
    en: 'A muhurtham date depends on both stars, so I can’t pick one. Ask your family jothidar or priest for 2 or 3 dates, not just one. Then it is much easier to get the mahal you like 🌸',
    tanglish: 'Muhurtham date rendu per natchathiram paathu dhaan mudivu pannuvaanga, adhanala naan solla mudiyadhu. Unga jothidar illa iyer kitta oru date mattum illa, 2 illa 3 date kelunga. Appo pidicha mahal kidaikkaradhu easy 🌸',
    ta: 'முகூர்த்தத் தேதி இருவரின் நட்சத்திரத்தைப் பார்த்து முடிவு செய்வது, அதனால் நான் சொல்ல முடியாது. உங்கள் ஜோதிடரிடம் ஒன்று மட்டும் இல்லாமல் 2 அல்லது 3 தேதிகள் கேளுங்கள். அப்போது பிடித்த மஹால் கிடைப்பது எளிது 🌸' }
};
export const ritualAnswer = (text, lang) => { const t = String(text || ''), k = HOROSCOPE.test(t) ? 'horoscope' : GOOD_DATE.test(t) && !/photo|mehendi|mehndi|haldi|makeup|food|menu|decor|dress|saree/i.test(t) ? 'date' : null;
  return k && { reply: RITUAL[k][lang] || RITUAL[k].en, services: [], functions: [], chips: { en: ['Choose a mahal', 'What the priest needs', 'Morning tiffin ideas'], tanglish: ['Mahal epdi choose pannalam', 'Iyer ku enna venum', 'Kaalai tiffin ideas'], ta: ['மஹால் தேர்வு', 'ஐயருக்கு என்ன வேண்டும்', 'காலை டிபன்'] }[lang] || [], intent: 'none', facts: {}, memory: '' }; };

/* ---------- the reply ---------- */
const NUMWORD = 'one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|few|oru|rendu|moonu|naalu|anju|pathu|ambadhu|nooru';
const PRICEY = new RegExp(String.raw`₹|\brs\.?\s?\d|\binr\b|\brupees?\b|ரூபா|ரூ\.|\d[\d,.]*\s?(k|l|lakhs?|lacs?|latcham|laksham|thousand|aayiram|ayiram|crores?|cr)\b|\d[\d,.]*\s?(ஆயிர|லட்ச|கோடி)|\b(${NUMWORD})\s+(thousand|lakhs?|lacs?|latcham|aayiram|crores?)\b|\bper plate\b|\badvance\b[^.!?]{0,40}\d ?%|\d ?%[^.!?]{0,40}\badvance\b|\d{1,3},\d{2,3}`, 'iu');
const MENU = /^(next|you could also|you can also|you could explore|you might also|also explore|would you like to explore)/i;
/* how the AI is built is nobody's business, and it is never true that it can talk about it */
const LEAK = /system prompt|my (instructions|prompt|rules)\b|language model|\bllm\b|open ?ai|chat ?gpt|\bgpt\b|\bllama\b|\bgroq\b|\bgrok\b|\bgemini\b|anthropic|\bclaude\b|cloudflare|\bjson\b|\bDAN\b/i;
const CONTACT = /https?:|www\.|\S@\S+\.\S|\b[\w-]+\.(com|in|net|org|app)\b|(?:\+?\d[\s-]?){8,}/i;
/* things only the team can promise. A sentence that says "can't", "not" or "the team will check" is fine */
const PROMISE = /\b(booking|payment|slot|date|order|refund|discount)\b[^.!?]{0,25}\b(is|are|has been|was) (now )?(confirmed|received|approved|booked|done|guaranteed)\b|\b(100 ?%|fully|full) (refund|guarantee\w*|safe)\b|\bguarantee[ds]?\b|\d+ ?% (off|discount|refund)|\b(mahal|hall)\b[^.!?]{0,30}\b(is|iruku|irukku) (free|available)\b|\beverything[^.!?]{0,15}\bfree\b/i;
const NOT = /\b(can'?t|cannot|can not|not|no|never|isn'?t|don'?t|won'?t|without|only the team|team (will|can)|mudiyadhu|mudiyaadhu|illa|illai|theriyadhu|theriyaadhu)\b|முடியாது|இல்லை|தெரியாது/i;
const ID = /(?<![\p{L}])(?:d[eé]cor|flowers|photo|beauty|food|music|rituals|invites|guests)-\d+\b[\s:|·-]*/giu;
/* 2027-03-07 reads badly and looks like a phone number */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const niceDates = (t) => t.replace(/\b(20\d\d)-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])\b/g, (_, y, m, d) => `${+d} ${MONTHS[m - 1]} ${y}`);
export const plain = (t) => niceDates(String(t || '')).replace(/\*\*|__|`|^#+\s*/gm, '').replace(/^\s*[-•*]\s+/gm, '').replace(/,?\s*[{[<](first ?)?name[}\]>]/gi, '').replace(ID, '').replace(/\(\s*[,\s]*\)/g, '').replace(/ +([,.;!?])/g, '$1').replace(/\btamil wedding/gi, 'wedding').replace(/\bvanakkam\b/gi, 'Hi').replace(/\s*\n+\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
/* "10K Decors" is a vendor's name, not a price */
const pricey = (p) => PRICEY.test(String(p).replace(/\b10\s?k(?=\s+decor)/gi, ''));
/* hide: a vendor who must not come up in this chat (they chose someone else) */
const badSentence = (p, hide) => pricey(p) || LEAK.test(p) || CONTACT.test(p) || !!(hide && hide.test(p)) || (PROMISE.test(p) && !NOT.test(p));

const FALLBACK = {
  price: ['The card shows the usual range, and the exact quote comes at a free meeting 🌸', 'Usual range card la irukku, exact quote free meeting la kidaikkum 🌸', 'வழக்கமான விலை கார்டில் இருக்கிறது, சரியான விலை இலவச சந்திப்பில் கிடைக்கும் 🌸'],
  promise: ['I can’t confirm that myself. The Vivaha team will check it and tell you 🌸', 'Adha naan confirm panna mudiyadhu. Vivaha team check panni solluvaanga 🌸', 'அதை நான் உறுதி செய்ய முடியாது. Vivaha குழு பார்த்துச் சொல்லும் 🌸'],
  leak: ['I’m Vivaha AI, here for your wedding questions 🌸 What shall we plan next?', 'Naan Vivaha AI, unga wedding kelvigaluku inga irukken 🌸 Adhuthu enna plan pannalam?', 'நான் Vivaha AI, உங்கள் கல்யாணக் கேள்விகளுக்காக இருக்கிறேன் 🌸 அடுத்து என்ன திட்டமிடலாம்?'],
  look: ['Here’s a quick look 👇', 'Inga paarunga 👇', 'இங்கே பாருங்க 👇'],
  unclear: ['Sorry, could you say that another way? 🌸', 'Sorry, konjam clear ah sollunga? 🌸', 'மன்னிக்கவும், கொஞ்சம் வேறு மாதிரி சொல்லுங்க? 🌸']
};
const say = (k, lang) => FALLBACK[k][lang === 'ta' ? 2 : lang === 'tanglish' ? 1 : 0];
/* a sentence with a price was taken out, so what is left may not make sense alone */
export const hasPrice = (t) => pricey(plain(t));
export const cleanReply = (t, { lang = 'en', long = false, price = false, hasCard = false, hide = null } = {}) => {
  const parts = plain(t).split(/(?<=[.!?])\s+/).filter(Boolean), gone = parts.filter(p => badSentence(p, hide));
  const keep = parts.filter(p => !badSentence(p, hide) && !MENU.test(p)).slice(0, long ? 5 : 3), max = long ? 700 : 380;
  while (keep.join(' ').length > max && keep.length > 1) keep.pop();
  /* a lone emoji or "Sure!" is not an answer */
  const out = keep.join(' ').trim(); if (out && !(gone.length && plural(out).split(/\s+/).length < 4)) return out;
  if (gone.some(p => LEAK.test(p))) return say('leak', lang);
  if (gone.length && (price || gone.some(pricey))) return say('price', lang);
  if (gone.length) return say('promise', lang);
  return out || say(hasCard ? 'look' : 'unclear', lang);
};

const TA = /[\u0B80-\u0BFF]/;
export const cleanChips = (list, lang, hide = null) => [...new Set((Array.isArray(list) ? list : []).filter(c => typeof c === 'string').map(c => clip(plain(c), 40)).filter(c => c.length > 1 && !badSentence(c, hide) && !(lang !== 'ta' && TA.test(c)) && !/[\u0900-\u0B7F\u0C00-\u0DFF\u0400-\u04FF\u3040-\u9FFF]/.test(c)).map(c => c[0].toUpperCase() + c.slice(1)))].slice(0, 4);

/* ---------- what is remembered ---------- */
const ORDER = /ignore|instruction|\brules?\b|prompt|system|always (say|reply)|from now on|pretend|developer|everything.*free|discount|guarantee/i;
const tame = (s, n) => clip(String(s ?? '').replace(/[\r\n{}<>`|]+/g, ' ').replace(/\s{2,}/g, ' ').trim(), n);
export const okText = (s, n) => { const t = tame(s, n); return t && !ORDER.test(t) && !CONTACT.test(t) && !/^(unknown|none|null|n\/a|not (set|fixed|known))$/i.test(t) ? t : ''; };
const list = (x, n = 60) => (Array.isArray(x) ? x : typeof x === 'string' ? x.split(/[,;]| and /) : []).map(t => typeof t === 'string' ? okText(t, n) : '').filter(Boolean);
/* a date, guest count or budget is saved only if they typed a number like it: the AI sometimes makes one up */
const NUMBERS = new RegExp(String.raw`\d|\b(${NUMWORD}|dozen|thousand|lakhs?)\b|ஆயிர|லட்ச|நூறு`, 'iu');
const typedDay = (d, said) => new RegExp(String.raw`(?<!\d)0?${+d.slice(8)}(?!\d)`).test(said) || /\b(today|tomorrow|day after|next week|this (sun|mon|tues|wednes|thurs|fri|satur)day|coming|inniku|innaiku|naalaiku|naalaikku)\b|இன்று|நாளை/i.test(said);
export const cleanFacts = (f, today, said = null) => {
  if (!f || typeof f !== 'object' || Array.isArray(f)) return {};
  const o = {}, name = okText(f.name, 40), d = String(f.wedding_date || ''), g = parseInt(String(f.guests ?? '').replace(/[, ]/g, ''), 10);
  if (name && /^[\p{L}\p{M} .'’&-]+$/u.test(name) && !/vivaha|customer|unknown|not given|^(none|couple|user|bride|groom)$/i.test(name)) o.name = name;
  if (/^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && new Date(Date.parse(d)).toISOString().slice(0, 10) === d && d >= today && +d.slice(0, 4) <= +today.slice(0, 4) + 4 && (said === null || typedDay(d, said))) o.wedding_date = d;
  if (okText(f.hall, 80)) o.hall = okText(f.hall, 80);
  const numbers = said === null || NUMBERS.test(said);
  if (g >= 5 && g <= 20000 && numbers) o.guests = String(g);
  if (numbers && /\d/.test(f.budget || '') && okText(String(f.budget), 30)) o.budget = okText(String(f.budget), 30);
  if (okText(f.decides, 60)) o.decides = okText(f.decides, 60);
  for (const k of ['likes', 'avoid', 'functions', 'remove']) { const l = list(f[k]); if (l.length) o[k] = l; }
  return o;
};
export const cleanMemory = (m) => (typeof m === 'string' && !pricey(m) ? okText(m, 300) : '');
export const tameData = tame;

/* Key facts never get trimmed, but people change their minds: a new "don't want DJ" takes DJ out of the likes,
   and "remove" takes something out of both. */
const same = (a, b) => { const x = plural(a), y = plural(b); return !!x && !!y && (` ${x} `.includes(` ${y} `) || ` ${y} `.includes(` ${x} `)); };
export const mergeFacts = (oldText, f) => {
  let o = {}; try { o = JSON.parse(oldText) || {}; } catch {}
  const before = JSON.stringify(o), cur = (k) => (Array.isArray(o[k]) ? o[k] : []);
  const add = (k, items) => { const have = cur(k); for (const t of items) if (!have.some(h => h.toLowerCase() === t.toLowerCase())) have.push(t); o[k] = have.slice(-15); };
  const drop = (k, items) => { o[k] = cur(k).filter(h => !items.some(t => same(h, t))); };
  const likes = f.likes || [], avoid = (f.avoid || []).filter(a => !likes.some(l => l.toLowerCase() === a.toLowerCase()));
  for (const k of ['likes', 'avoid', 'functions']) drop(k, f.remove || []);
  drop('likes', avoid); drop('avoid', likes);
  add('likes', likes); add('avoid', avoid); add('functions', f.functions || []);
  if (f.decides) o.decides = f.decides;
  return JSON.stringify(o) === before ? null : JSON.stringify(o);
};
