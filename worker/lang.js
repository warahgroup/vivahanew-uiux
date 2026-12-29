/* Language mirroring: reply in the language the couple writes in.
   Tamil script -> Tamil. Tamil words in English letters (Tanglish) -> Tanglish. Otherwise English. */
const TANGLISH = /\b(enna|ennaku|enaku|enakku|epdi|eppadi|epo|eppo|evlo|evvalavu|venum|vendum|venam|irukku|iruku|irukka|irukum|irukkum|illa|illai|panna|pannanum|pannunga|pannalam|solla|sollunga|sollu|romba|nalla|nallaa|nalla irukku|semma|sema|seri|sari|sariya|aama|vaanga|vanga|podu|podunga|theriyum|theriyala|puriyala|purinjuthu|kudunga|kodunga|kedaikuma|kidaikuma|mudiyuma|mudiyum|yaaru|yaar|unga|ungaluku|namma|neenga|avanga|ivanga|konjam|kammi|athigam|adhigam|thaan|dhaan|udaya|vachu|vechu|pathi|paathu|pakkalam|paakalam|ok va|okva|okvaa|venuma|iruka|panrom|panrathu|pannuvom|solren|solrom|kekkuren|ketten|vandhu|vanthu|varuvaanga|varanum)\b/gi;
const STRONG = /\b(enna|epdi|eppadi|evlo|venum|irukku|iruku|illa|panna|romba|nalla|semma|theriyum|kudunga|kodunga|mudiyuma|unga|namma|neenga|konjam|thaan|dhaan|pathi|venuma|iruka|panrom|solren|vandhu|vanthu)\b/i;

/* verb endings that only Tamil has: panniten, sollunga, vaanganum, kidaikuma, paakalam */
const VERB = /\b(pan+|sol+|kud|kod|pod|vaan?g|paa+[kr]|kidai|kedai|var|po|mudi|ther|iruk?k)\w*?(unga|anga|anum|alam|uma|umaa|iten|itten|iteen|uven|uvom|aagum|uvaanga|udhu)\b|\b(edh?avadhu|edhu|yedhu|aagum|kalyanam|kalyanathu\w*|ponnu|paiyan|venam|venumna|illana|nambalama|vendaam|vendam|enaku|enakku|kitta|appo|sonna\w*|adhanaala|raathiri|kidaik\w*|podal\w*|nethu|innum|veetla|veetu|kaaranga|anupp\w*|solreenga|panreenga|rendu|irukkaa?|ennala|yaaravadhu|koopid\w*|solli|mudiyala|adhuku|idhula)\b/i;
/* the little words after a noun: "beach ah hills ah", "boss ku", "december la" */
const PARTICLE = /(?<=[a-z]{2,} )(ku|ah|la|nu|oda|um|dhaan|than|na)\b|\b\w+(anuma|alama|laama|avathu|avadhu|radhu|kradhu|gradhu)\b/gi;
export const detectLang = (t = '') => {
  if (/[஀-௿]/.test(t)) return 'ta';
  const hits = (String(t).match(TANGLISH) || []).length;
  if (STRONG.test(t) || VERB.test(t) || hits >= 2 || (String(t).match(PARTICLE) || []).length >= 2) return 'tanglish';
  return 'en';
};

/* "ok", "yes", "DJ", "250": too short to show a language, so the AI follows the chat so far */
const SHORT = /^[\s\d\W]*(ok(ay)?|k|yes|no|hmm+|hi|hello|hey|super|thanks?|thank you|cool|nice|[\w-]+)?[\s\d\W]*$/i;
/* Hindi in English letters: two everyday Hindi words that English and Tamil don't have */
const HINDI = /\b(hum|hai|hain|kya|nahi|nahin|mein|kaise|kitna|kitne|chahiye|karna|karte|sakta|sakte|sakti|aur|shaadi|ladki|ladke|ladka|humein|hamein|kaun|kab|kahan|mera|meri|hamari|rakhein|laate|accha|bahut)\b/gi;
export const isHindi = (t = '') => new Set((String(t).toLowerCase().match(HINDI) || [])).size >= 2;
export const langRule = (lang, text = '') => isHindi(text) && lang === 'en'
  ? 'LANGUAGE NOW: they wrote Hindi in English letters. Write "reply" and every chip in the same easy Hinglish, never plain English.\nGood: "Haan, bilkul ho sakta hai. Subah Tamil muhurtham aur thali, shaam ko baraat aur pheras rakhiye. Dono ke liye alag pandit ji lijiye."'
  : lang === 'tanglish'
  ? `LANGUAGE NOW: they wrote in Tanglish (Tamil in English letters). Write "reply" and every chip in natural Tanglish, the way friends in Madurai text: Tamil grammar and verbs in English letters, with common English words (stage, photo, food, booking) mixed in. Whole sentences must be Tamil, not English with one Tamil word at the end. Never Tamil script. Be polite: "neenga", "unga", "pannunga", "sollunga".
Good: "Nalangu na kalyanathuku munnadi nadakkara jolly function, manjal poosi, thengai urutti vilaiyaduvaanga 😄 Usually oru naal munnadi pannuvaanga."
Good: "Card la usual range irukku, exact quote free meeting la solluvaanga. Guests evlo per varuvaanga?"
Bad: "Nalangu is a fun function, super-a irukkum!"`
  : lang === 'ta'
    ? `LANGUAGE NOW: they wrote in Tamil script. Write "reply" and every chip the way a friendly person in Madurai SPEAKS, in Tamil script: "பண்ணுங்க, இருக்கு, வேணும், சொல்லுங்க, நல்லா இருக்கும்". Never book Tamil ("செய்யவும், வேண்டும், உள்ளது, ஆகவே"), no Hindi or English letters except names like Vivaha and DJ. Short simple sentences. If a word is not in WHAT YOU KNOW and you are unsure of it, use a simpler one.
Good: "மஹால் புக் பண்றதுக்கு முன்னாடி ஜெனரேட்டர் இருக்கான்னு கேளுங்க. பந்தியில ஒரே நேரத்துல எத்தனை பேர் உக்காரலாம்னும் பாருங்க."`
    : SHORT.test(text) ? 'LANGUAGE NOW: their message is too short to tell. Reply, chips too, in the same language and letters they used earlier in this chat; English if there is none.'
    : 'LANGUAGE NOW: reply in the language of their last message: simple, friendly English for English. If it is another language in English letters, such as Hindi, Telugu or Malayalam, reply in that language in English letters.';

/* true when a reply is clearly not in the language they used */
export const wrongLang = (reply, lang) => {
  const t = String(reply || ''), ta = (t.match(/[\u0B80-\u0BFF]/g) || []).length; if (t.length < 25) return false;
  if (/[\u0900-\u0B7F\u0C00-\u0DFF\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF\u0400-\u04FF]/.test(t)) return true; // a stray letter from Hindi, Kannada, Chinese, Russian and so on
  if (lang === 'ta') return ta < 8;
  if (ta) return true;
  if (lang !== 'tanglish') return false;
  if (t.split(/\s+/).length >= 8 && detectLang(t) !== 'tanglish' && !/\b(ithu|idhu|adhu|athu|la|ku|ah|nu|um)\b|\w-(ku|la|a|oda|um)\b/i.test(t)) return true;
  const words = t.toLowerCase().match(/[a-z']+/g) || [], english = words.filter(w => /^(the|is|are|and|of|with|for|your|you|it|that|this|to|in|a|an|can|will|have|has|they|at|on)$/.test(w)).length;
  return english / words.length > 0.25;
};
