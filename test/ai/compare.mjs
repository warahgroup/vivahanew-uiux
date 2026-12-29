/* The live site's own code, asked the same new questions with different AI models behind it.
   Run: LIVE=path/to/main ARM=current|gemini-... node test/ai/compare.mjs
   ARM=current leaves the site as it is (Groq). Any other name sends the same request to that Gemini model instead.
   Made-up customers only, in a throwaway database. */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';

/* [customer, language wanted, question]; the same customer continues one chat */
export const questions = [
  ['a', 'ta', 'பொண்ணு பார்க்க வர்றாங்க, வீட்ல என்ன என்ன ரெடி பண்ணணும்?'],
  ['a', 'ta', 'அவங்களுக்கு என்ன சாப்பிடக் கொடுக்கலாம்?'],
  ['b', 'ta', 'மணமேடைல மாப்பிள்ளை எந்தப் பக்கம் உக்காரணும்?'],
  ['b', 'ta', 'மெட்டி யாரு போட்டு விடுவாங்க?'],
  ['c', 'ta', 'கல்யாணத்துக்கு முன்னாடி நாள் ராத்திரி தூக்கமே வரல, பயமா இருக்கு'],
  ['c', 'ta', 'முடி கொட்டுது, பூ வெச்சா நிக்குமா?'],
  ['d', 'ta', 'மொய் எழுதுறதுக்கு யாரை உக்கார வைக்கலாம்?'],
  ['e', 'ta', 'ஜூன் 6 கல்யாணம், வெயில் ஜாஸ்தி, வர்றவங்களுக்கு என்ன ஏற்பாடு பண்ணலாம்?'],
  ['f', 'tanglish', 'bro engagement ring size epdi therinjukaradhu, ava ku surprise ah vaanganum'],
  ['f', 'tanglish', 'apo ring la peru engrave pannalama illa plain ah vidalama'],
  ['g', 'tanglish', 'enga amma kooda dress colour match pannanuma nu sandai varudhu'],
  ['g', 'tanglish', 'avanga sonna colour enaku sutthama pudikala, epdi solradhu'],
  ['h', 'tanglish', 'veetla pandhal podradhuku enna permission venum, road la thaan idam irukku'],
  ['i', 'tanglish', 'reception stage la evlo neram nikkanum, kaal valikkum la'],
  ['i', 'tanglish', 'gift ellam yaaru paathukuvaanga, tholanjidum nu bayam'],
  ['j', 'tanglish', 'naan romba kammiya pesuven, camera munnadi sirikka varaadhu, enna panradhu'],
  ['k', 'en', 'Our wedding hashtag, thank you cards and guest messages: when should each of these go out?'],
  ['k', 'en', 'And if someone brings five extra people without telling us?'],
  ['l', 'en', 'My brother and I are getting married on the same day to save money. Good idea or a disaster?'],
  ['l', 'en', 'Which of us should tie the thali first?'],
  ['m', 'en', 'I fainted at my engagement from the heat and no food. How do I stop that at the muhurtham?'],
  ['n', 'en', 'My fiancé wants a dog in the wedding photos inside the mahal. Can we?'],
  ['o', 'en', 'Shaadi ke din dulhan ko kitne baje uthna chahiye agar muhurat subah 6 baje hai?'],
  ['p', 'en', 'Is it rude to ask guests to give money instead of gifts in Thanjavur?']
];

const ARM = process.env.ARM || 'current', live = resolve(process.env.LIVE || '.'), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const KEY = process.env.GEMINI_API_KEY || '', real = globalThis.fetch; let calls = [];
const hide = (s) => [KEY, process.env.GROK_API].filter(Boolean).reduce((t, k) => t.split(k).join('[key]'), String(s)).replace(/org_\w+/g, 'org');
globalThis.fetch = async (url, opt) => {
  if (!/api\.groq\.com/.test(String(url))) return real(url, opt);
  const body = JSON.parse(opt.body), gem = ARM !== 'current';
  for (let n = 0; ; n++) {
    const t0 = Date.now(); let r, d = {};
    try {
      r = await real(gem ? 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions' : url, { method: 'POST', signal: AbortSignal.timeout(45000), headers: { 'content-type': 'application/json', authorization: 'Bearer ' + (gem ? KEY : process.env.GROK_API) }, body: JSON.stringify(gem ? { ...body, model: ARM, max_tokens: 3000 } : body) });
      d = await r.clone().json().catch(() => ({})); if (Array.isArray(d)) d = d[0] || {};
    } catch (e) { r = new Response('{}', { status: 599 }); d = { error: { message: e.name } }; }
    const c = { model: gem ? ARM : body.model, status: r.status, ms: Date.now() - t0, in: d.usage?.prompt_tokens, out: d.usage?.completion_tokens, all: d.usage?.total_tokens }; calls.push(c);
    if (r.ok || r.status === 400 || n >= 3) { if (!r.ok) console.log('  error', c.status, hide(d.error?.message).slice(0, 300)); return r; }
    console.log('  retry', c.model, c.status, c.ms + 'ms', hide(d.error?.message).slice(0, n ? 90 : 400)); await sleep(r.status === 429 ? 30000 : 4000);
  }
};

const { makeApp } = await import(pathToFileURL(live + '/test/ai/env.mjs')), app = await makeApp({ GROK_API: process.env.GROK_API || 'gsk_test' }), log = [];
for (const [i, [who, want, q]] of questions.entries()) {
  calls = []; const a = await app.call('/chat', { lead: 'compare-' + who, text: q }), ok = calls.filter(c => c.status === 200);
  log.push({ n: i + 1, want, q, reply: a.reply || '', chips: a.chips, calls });
  console.log(`#${i + 1} [${want}>${a.lang}] ${q}\nA ${a.reply}\n   chips: ${(a.chips || []).join(' / ')}  (${ok.map(c => `${c.model} ${c.ms}ms in ${c.in} out ${c.out} all ${c.all}`).join('; ') || 'no AI used'})`);
  if (ok.length) await sleep(ARM === 'current' ? 40000 : 6500); // stay under the limits of the free plans
}
const ms = log.flatMap(l => l.calls).filter(c => c.status === 200).map(c => c.ms).sort((x, y) => x - y);
console.log('SUMMARY', ARM, 'answered', log.filter(l => l.reply).length + '/' + log.length, 'middle time', ms[ms.length >> 1], 'slowest', ms.at(-1), 'calls', ms.length);
writeFileSync(`compare-${ARM}.json`, JSON.stringify(log, null, 1));
