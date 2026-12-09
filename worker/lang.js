/* Language mirroring: reply in the language the couple writes in.
   Tamil script -> Tamil. Tamil words in English letters (Tanglish) -> Tanglish. Otherwise English. */
const TANGLISH = /\b(enna|ennaku|enaku|enakku|epdi|eppadi|epo|eppo|evlo|evvalavu|venum|vendum|venam|irukku|iruku|irukka|irukum|irukkum|illa|illai|panna|pannanum|pannunga|pannalam|solla|sollunga|sollu|romba|nalla|nallaa|nalla irukku|semma|sema|seri|sari|sariya|aama|vaanga|vanga|podu|podunga|theriyum|theriyala|puriyala|purinjuthu|kudunga|kodunga|kedaikuma|kidaikuma|mudiyuma|mudiyum|yaaru|yaar|unga|ungaluku|namma|neenga|avanga|ivanga|konjam|kammi|athigam|adhigam|thaan|dhaan|udaya|vachu|vechu|pathi|paathu|pakkalam|paakalam|ok va|okva|okvaa|venuma|iruka|panrom|panrathu|pannuvom|solren|solrom|kekkuren|ketten|vandhu|vanthu|varuvaanga|varanum)\b/gi;
const STRONG = /\b(enna|epdi|eppadi|evlo|venum|irukku|iruku|illa|panna|romba|nalla|semma|theriyum|kudunga|kodunga|mudiyuma|unga|namma|neenga|konjam|thaan|dhaan|pathi|venuma|iruka|panrom|solren|vandhu|vanthu)\b/i;

export const detectLang = (t = '') => {
  if (/[஀-௿]/.test(t)) return 'ta';
  const hits = (String(t).match(TANGLISH) || []).length;
  if (STRONG.test(t) || hits >= 2) return 'tanglish';
  return 'en';
};

export const langRule = (lang) => lang === 'tanglish'
  ? 'LANGUAGE: The couple wrote in Tanglish (Tamil in English letters). Reply ONLY in casual Tanglish the way young Tamil people text: Tamil words in English letters mixed with simple English words. Example: "Super choice! Unga mahal-ku jasmine stage semma-ya irukkum 🌸 Budget evlo plan panreenga?" Never use Tamil script. Chips also in Tanglish.'
  : lang === 'ta'
    ? 'LANGUAGE: The couple wrote in Tamil script. Reply in simple, warm spoken Tamil (Tamil script). Keep service names in English where natural.'
    : 'LANGUAGE: Reply in simple, friendly English (a sprinkle of Tamil words like "semma" is fine). If they switch to Tanglish or Tamil later, switch with them.';
