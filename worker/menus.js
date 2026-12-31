/* Which wedding menus to show for a question, and what the AI is told about them. The menus are in js/menus.js */
import '../js/menus.js';
import { isMeat, noMeat } from './vendors.js';

const LEVELS = [
  ['simple', /\b(simple|basic|small|normal|homely)\b|சிம்பிள்|எளிமை|சாதாரண/i], ['classic', /\b(classic|medium|middle|standard|regular)\b|கிளாசிக்|மீடிய/i], ['premium', /\b(premium|rich)\b|பி?ரீமிய/i],
  ['royal', /\b(royal|grand|luxury|biggest)\b|ராயல்|கிராண்ட்|பிரம்மாண்ட/i], ['heritage', /\b(heritage|traditional|chettinad|thanjavur|tanjore|village|old style|paarambariya\w*)\b|பாரம்பரிய|செட்டிநாடு/i], ['fusion', /\b(fusion|modern|trendy|different|unique|unusual|new|vithyasam\w*)\b|வித்தியாச|புதுமை|ஃபியூஷன்/i]
];
const MENU = /\bmenus?\b(?! cards?)|மெனு(?! கார்டு)|\b(dish|dishes|food (items?|ideas?|list|varieties)|virundhu|virunthu)\b|விருந்து(க்கு|ல)? (என்ன|ஐட்ட|வகை)|என்ன (சாப்பாடு|உணவு)/i;
const FOOD = /\b(food|cater\w*|lunch|dinner|saa?pp?a+du|saapadu|meals?|biry?iyani|biryani)\b|சாப்பா|உணவு|அசைவ|கேட்டரிங்/i;
const VEG = /(?<!non[- ]?)\b(veg|vegetarian|saiva\w*)\b|(?<!அ)சைவ/i;
const levels = (t) => LEVELS.filter(([, r]) => r.test(t)).map(([id]) => id);
const about = (t) => MENU.test(t) || (FOOD.test(t) && (levels(t).length > 0 || /\b(special|suggest|ideas?)\b|ஸ்பெஷல்/i.test(t)));

/* { ids, kind }, or null when it is not about the menu. "And the royal one?" or "non-veg?" right after a menu question still is */
export const pickMenus = (text, before = '') => {
  const follow = about(before) && String(text).trim().split(/\s+/).length <= 8 && (levels(text).length || VEG.test(text) || isMeat(text));
  if (!about(text) && !follow) return null;
  const now = levels(text), was = follow && !now.length ? levels(before) : [], ids = now.length ? now : was;
  const kind = isMeat(text) ? 'nonveg' : VEG.test(text) || noMeat(text) ? 'veg' : follow && isMeat(before) ? 'nonveg' : 'veg';
  return { ids: ids.length ? ids : V.menus.map(m => m.id), kind };
};
const V = globalThis.V;
export const menuBrief = (pick) => {
  if (!pick) return '';
  const non = pick.kind === 'nonveg', list = V.menus.filter(m => pick.ids.includes(m.id)), few = list.length <= 2;
  return `MENUS. The app shows these ${non ? 'NON-VEG' : 'VEG'} menu cards under your answer, so don't list them. Say which one suits what they told you (or how the levels differ), then warmly suggest 2 special dishes from them to add, and why guests love them. Use only dishes written here. Dishes are ideas; the caterer confirms them.${non ? ' Many families keep the muhurtham meal veg and serve non-veg at the reception or another day: they decide with their elders.' : ''} No prices.
${list.map(m => `${m.name}: ${m.about}. ${few ? m[pick.kind].map(([k, d]) => `${k}: ${d}`).join('; ') + '. ' : ''}Special to add: ${(non ? m.specialNon : m.special).join(', ')}`).join('\n')}`;
};
