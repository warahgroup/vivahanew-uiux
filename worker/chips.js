/* The buttons under a Tamil answer. The AI writes poor Tamil in such short lines, so these are written by hand.
   A tap sends the words as the next question, so each one reads as something a person would ask. */
const TAMIL = [
  ['decor-0', 'மேடை அலங்கார ஐடியா சொல்லுங்க'], ['flowers-0', 'எந்த மாலை நல்லா இருக்கும்?'], ['photo-0', 'கேண்டிட் போட்டோ என்றால் என்ன?'], ['food-0', 'சாப்பாட்டு மெனு ஐடியா சொல்லுங்க'],
  ['music-0', 'நாதஸ்வரம் எப்போ வாசிப்பாங்க?'], ['rituals-0', 'ஐயரிடம் என்ன கேட்கணும்?'], ['beauty-0', 'மணப்பெண் மேக்கப் ஐடியா'], ['invites-0', 'பத்திரிகையில் என்ன எழுதணும்?'], ['guests-0', 'விருந்தினரை எப்படி கவனிக்கலாம்?'],
  ['decor-14', 'ஹல்தி அலங்கார ஐடியா'], ['flowers-2', 'பூச்செண்டு எப்படி தேர்வு செய்வது?'], ['photo-3', 'ட்ரோன் ஷூட் தேவையா?'], ['food-1', 'லைவ் கவுண்டர் என்ன வைக்கலாம்?'],
  ['music-2', 'டிஜே எப்போ வைக்கலாம்?'], ['invites-3', 'தாம்பூலப் பையில் என்ன வைக்கலாம்?'], ['decor-2', 'நுழைவு வளைவு ஐடியா'], ['photo-5', 'கல்யாணத்தை லைவ் காட்டலாமா?'], ['invites-1', 'வீடியோ அழைப்பிதழ் எப்படி இருக்கும்?']
];
const group = (id) => id.split('-')[0];
/* four buttons: one more from what they are talking about, then three other services. Asked ones don't come back; the rest take turns */
export const tamilChips = (services, about = '', before = '', turn = 0) => {
  const open = TAMIL.filter(([id, t]) => id !== about && services.some(s => s.id === id && !s.hidden) && !before.includes(t)), at = open.length ? turn * 3 % open.length : 0;
  const order = [...open.slice(at), ...open.slice(0, at)], near = about ? order.find(([id]) => group(id) === group(about)) : null, out = near ? [near] : [], seen = new Set(about ? [group(about)] : []);
  for (const c of order) { if (out.length === 4) break; if (!seen.has(group(c[0]))) { seen.add(group(c[0])); out.push(c); } }
  return out.map(c => c[1]);
};
