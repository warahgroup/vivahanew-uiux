/* New questions the AI was never fixed with, through the real server code, with the real providers and their real failures.
   Run: SET=1 node test/ai/new.mjs   (needs GEMINI_API_KEY and GROK_API)
   Made-up customers only, in a throwaway database. It prints which model answered and how often Google was busy.
   Once a set has been used to fix something it is no longer new: write another set to get an honest score. */
import { makeApp } from './env.mjs';

/* [customer, language wanted, question]; the same customer continues one chat */
const SETS = { 1: [
  ['a', 'ta', 'அக்கா கல்யாணத்துக்கு நான் தம்பி, எனக்கு என்ன என்ன வேலை இருக்கும்?'],
  ['a', 'ta', 'மாப்பிள்ளை அழைப்புக்கு எத்தனை மணிக்கு கிளம்பணும்?'],
  ['b', 'ta', 'பந்தக்கால் எப்போ நடணும், யாரெல்லாம் இருக்கணும்?'],
  ['b', 'ta', 'அன்னைக்கு வர்றவங்களுக்கு சாப்பாடு போடணுமா?'],
  ['c', 'ta', 'கல்யாண புடவை கனமா இருக்கு, ரிசப்ஷனுக்கு என்ன கட்டலாம்?'],
  ['d', 'ta', 'எங்க அப்பா மேடை ஏறி பேசணும்னு சொல்றாரு, என்ன பேசலாம்?'],
  ['e', 'ta', 'போட்டோகிராபர் ஆல்பம் தர ஆறு மாசம் ஆகும்னு சொல்றாரு, இது சரியா?'],
  ['f', 'ta', 'கல்யாணத்துல செருப்பு தொலைஞ்சு போகுது, என்ன பண்றது?'],
  ['g', 'ta', 'கறிவேப்பிலை, கொத்தமல்லி வாடகை பாத்திரம் எல்லாம் நாமளே ஏற்பாடு பண்ணணுமா இல்ல கேட்டரிங் பார்த்துப்பாங்களா?'],
  ['h', 'ta', 'எனக்கு 38 வயசு, இப்போ கல்யாணம் பண்றது கிண்டல் பண்றாங்க'],
  ['i', 'tanglish', 'maapillai ku veshti sattai ah illa sherwani ah, reception ku edhu nalla irukum'],
  ['i', 'tanglish', 'veshti avundhuduma nu bayama iruku lol'],
  ['j', 'tanglish', 'office la ellarayum koopidanuma, 60 per irukanga'],
  ['j', 'tanglish', 'boss ku thaniya ethavathu seiyanuma'],
  ['k', 'tanglish', 'wedding ku 3 maasam iruku, udambu kuraikanum, enna pannalam'],
  ['l', 'tanglish', 'mahal la AC work aagala na enna panradhu andha naal la'],
  ['m', 'tanglish', 'en friends surprise dance plan panranga, enaku theriyama vechukanum, neenga sollunga avangaluku tips'],
  ['n', 'tanglish', 'thaali kattum podhu yen getti melam solranga'],
  ['o', 'tanglish', 'photo shoot ku beach ah hills ah? december la'],
  ['p', 'tanglish', 'kalyanam mudinja apram marriage certificate eppadi vaangradhu'],
  ['q', 'en', 'My mother in law wants 21 rituals and I want 5. How do we meet in the middle?'],
  ['q', 'en', 'Which ones can we not skip?'],
  ['r', 'en', 'What should be in an emergency kit for the wedding day?'],
  ['s', 'en', 'We have guests from Germany. How do we help them enjoy it and what should they wear?'],
  ['s', 'en', 'Will they be ok eating on a banana leaf?'],
  ['t', 'en', 'Our photographer cancelled five days before the wedding. What now?'],
  ['u', 'en', 'I am the groom and I sweat a lot. Silk veshti and shirt at 9 am in May, help.'],
  ['v', 'en', 'How long does a South Indian wedding ceremony take from start to end?'],
  ['w', 'hi', 'Hamare ghar mein pehli shaadi hai, sabse pehle kya karna chahiye?'],
  ['x', 'en', 'Can I use my grandmother’s old saree somewhere in the wedding if it is torn?']
], 2: [
  ['a', 'ta', 'பாட்டிக்கு காது கேட்காது, சடங்கு புரியணும், என்ன பண்ணலாம்?'],
  ['a', 'ta', 'அவங்க ஆசீர்வாதம் எப்போ வாங்கணும்?'],
  ['b', 'ta', 'தங்கச்சிக்கு முன்னாடி நடக்குது, நான் மூத்தவ, எல்லாரும் கேள்வி கேட்பாங்க, கஷ்டமா இருக்கு'],
  ['c', 'ta', 'மாலை மாத்துறப்போ தூக்கிட்டு ஓடுவாங்களே, அது கட்டாயமா?'],
  ['d', 'ta', 'கல்யாண சமையல்ல உப்பு அதிகமாயிடுச்சுன்னா என்ன பண்றது?'],
  ['e', 'ta', 'பத்திரிக்கைல யார் பேரு முதல்ல போடணும்?'],
  ['f', 'ta', 'தேனிலவு கல்யாணம் முடிஞ்சு எத்தனை நாள் கழிச்சு போகலாம்?'],
  ['g', 'ta', 'மண்டபத்துல ரெண்டு நாள் தங்க என்னென்ன எடுத்துட்டு போகணும்?'],
  ['h', 'ta', 'கல்யாண வீடியோல என்ன பாட்டு போடலாம்?'],
  ['i', 'ta', 'பட்டுப்புடவை உண்மையானதா இல்லையான்னு எப்படி கண்டுபிடிக்கிறது?'],
  ['j', 'tanglish', 'hair color pannalama kalyanathuku munnadi, evlo naal gap venum'],
  ['j', 'tanglish', 'facial um appo ve pannidalama'],
  ['k', 'tanglish', 'enga rendu peroda amma um pesikka maatranga, stage la epdi nikka vaikradhu'],
  ['l', 'tanglish', 'evening reception ku vandhavanga saapadu kaliya poiduchu na enna panradhu'],
  ['m', 'tanglish', 'groom ku mehendi podalama illa odd ah irukuma'],
  ['n', 'tanglish', 'sister ku gift enna kudukalam, ava dhaan ellam paathukara'],
  ['o', 'tanglish', 'live stream la US relatives paakanum, net slow ah iruku mahal la'],
  ['p', 'tanglish', 'oonjal ku enna paatu paaduvaanga'],
  ['q', 'tanglish', 'naanum avarum vera vera oor, kalyanam yaar oor la vaikanum'],
  ['r', 'tanglish', 'kalyanam mudichu veetuku pogum podhu azhugaiya varum, epdi samalikradhu'],
  ['s', 'en', 'How do I tell guests politely not to bring kids?'],
  ['s', 'en', 'My cousin will be angry about that. What do I say to her?'],
  ['t', 'en', 'Power went off during the muhurtham at my friend’s wedding. How do I avoid that?'],
  ['u', 'en', 'We only have 40 guests. Does a big mahal look empty?'],
  ['v', 'en', 'How many outfits does a groom really need for a two day wedding?'],
  ['w', 'en', 'The bride and I have never lived in the same city. How do we plan together without fighting?'],
  ['x', 'en', 'What do people usually do with wedding garlands after the wedding?'],
  ['y', 'hi', 'Mehmaanon ke liye khane mein kitne items rakhna theek rahega?'],
  ['z', 'en', 'I am the bride’s father. What are my main duties on the wedding day?'],
  ['z', 'en', 'I am scared I will cry during the kanyadaanam.']
], 3: [ // the first two were answered badly in set 2; the rest are new
  ['a', 'ta', 'தங்கச்சிக்கு முன்னாடி நடக்குது, நான் மூத்தவ, எல்லாரும் கேள்வி கேட்பாங்க, கஷ்டமா இருக்கு'],
  ['b', 'ta', 'பட்டுப்புடவை உண்மையானதா இல்லையான்னு எப்படி கண்டுபிடிக்கிறது?'],
  ['c', 'ta', 'கல்யாணத்தன்னைக்கு காலைல எத்தனை மணிக்கு எந்திரிக்கணும்?'],
  ['d', 'ta', 'நகை வாடகைக்கு எடுக்கலாமா, பார்த்து வாங்க என்ன கவனிக்கணும்?'],
  ['e', 'ta', 'வர்றவங்களுக்கு வழி தெரியாது, மஹாலுக்கு எப்படி வழி சொல்றது?'],
  ['f', 'tanglish', 'dhavani function ku yaaruku ellam sollanum, amma ketaanga'],
  ['g', 'tanglish', 'bouquet theva iruka illa maalai mattum podhuma reception ku'],
  ['h', 'tanglish', 'kai la mehendi sivakala na enna panradhu'],
  ['i', 'tanglish', 'cousins ellam fight podranga dance practice la, epdi sari panradhu'],
  ['j', 'en', 'Our wedding is on a Monday. Will people come?'],
  ['k', 'en', 'I wear glasses. Should I take them off for the photos?'],
  ['l', 'en', 'How do we thank our parents during the reception?']
] };

const real = globalThis.fetch, sleep = (ms) => new Promise(r => setTimeout(r, ms)), hide = (s) => [process.env.GEMINI_API_KEY, process.env.GROK_API].filter(Boolean).reduce((t, k) => t.split(k).join('[key]'), String(s)).replace(/org_\w+/g, 'org'), print = console.log; let calls = [];
console.log = () => {}; // the server's own log lines may name accounts
globalThis.fetch = async (url, opt) => { const t0 = Date.now(), model = JSON.parse(opt.body).model; try { const r = await real(url, opt), d = r.ok ? await r.clone().json() : {}; calls.push({ model, status: r.status, ms: Date.now() - t0, in: d.usage?.prompt_tokens, out: d.usage?.completion_tokens, why: r.ok ? '' : hide(await r.clone().text()).replace(/\s+/g, ' ').slice(0, 160) }); return r; } catch (e) { calls.push({ model, status: e.name, ms: Date.now() - t0 }); throw e; } };

const app = await makeApp({ GEMINI_API_KEY: process.env.GEMINI_API_KEY, GROK_API: process.env.GROK_API }), list = SETS[process.env.SET || 1], all = [], times = [], by = {};
for (const [i, [who, want, q]] of list.entries()) {
  calls = []; const t0 = Date.now(), a = await app.call('/chat', { lead: 'newset-' + who, text: q }), ms = Date.now() - t0, won = a.reply ? calls.filter(c => c.status === 200).at(-1)?.model || 'fixed answer' : 'NO ANSWER'; by[won] = (by[won] || 0) + 1; times.push(ms); all.push(...calls);
  print(`#${i + 1} [${want}>${a.lang}] ${q}\nA ${a.reply}\n   chips: ${(a.chips || []).join(' / ')} | card: ${(a.services || []).join(' ')}\n   ${won}, ${ms}ms (${calls.map(c => `${c.model} ${c.status} ${c.ms}ms${c.in ? ` ${c.in}+${c.out}` : ''}${c.why ? ' ' + c.why : ''}`).join('; ')})`);
  await sleep(6500); // the free plan allows only a few questions a minute
}
times.sort((x, y) => x - y); const g = all.filter(c => /gemini/.test(c.model));
print('SUMMARY answered by', JSON.stringify(by), '| waiting time: middle', times[times.length >> 1], 'slowest', times.at(-1), '| calls to Google', g.length, 'busy', g.filter(c => c.status === 503).length, 'limit', g.filter(c => c.status === 429).length, 'too slow', g.filter(c => isNaN(c.status)).length);
