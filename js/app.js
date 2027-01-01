/* Vivaha couple app prototype. Scripted chat, Learn catalogue, My plan. No network. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const screen = $('#screen');
$$('[data-ic]').forEach(e => e.innerHTML = ic(e.dataset.ic));
$$('[data-theme-btn]').forEach(b => b.innerHTML = themeIcon());
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
/* thousands of rupees, short: 0.35 -> ₹350, 3.5 -> ₹3.5k, 180 -> ₹1.8L */
const k = n => n < 1 ? '₹' + Math.round(n * 1000) : n < 10 ? '₹' + +n.toFixed(1) + 'k' : n >= 100 ? '₹' + (n / 100).toFixed(n % 100 ? 2 : 0).replace(/\.?0+$/, '') + 'L' : '₹' + Math.round(n) + 'k';

/* ---------- state ---------- */
const S = { reqs: [], name: '', date: null, days: 68, hall: null, month: '', guests: 0, budget: null, sorted: new Set(), phone: '', items: new Map(), check: new Set(), done: new Set(), funcs: new Set(), about: {}, booked: null, whisper: false, priceAsks: 0, answers: 0 };
/* remember the couple on this device, so a refresh doesn't ask everything again */
const ME = 'vivaha-me';
const persist = () => { if (S.story) return; try { localStorage.setItem(ME, JSON.stringify({ name: S.name, date: S.date && S.date[3], hall: S.hall && S.hall.name, month: S.month, guests: S.guests, budget: S.budget, phone: S.phone, sorted: [...S.sorted], items: [...S.items], reqs: S.reqs, funcs: [...S.funcs], booked: S.booked, dateAsked: S.dateAsked, hallAsked: S.hallAsked, budgetAsked: S.budgetAsked, lang: S.lang })); } catch (e) {} };
/* function stories (js/tales.js): which were read, at which plan % one was offered, whose side they chose */
const TALES = 'vivaha-tales', T = Object.assign({ read: [], offered: [], side: '', hush: false }, (() => { try { return JSON.parse(localStorage.getItem('vivaha-tales')) || {}; } catch (e) { return {}; } })(), { skip: false });
const keepTales = () => { try { localStorage.setItem(TALES, JSON.stringify({ read: T.read, offered: T.offered, side: T.side, hush: T.hush })); } catch (e) {} };
/* fixed lines follow the language the person types in (English or Tanglish) */
const TG = /\b(enna|epdi|eppadi|evlo|venum|irukku|iruku|illa|panna|romba|nalla|semma|theriyum|kudunga|kodunga|mudiyuma|unga|namma|neenga|konjam|thaan|dhaan|pathi|venuma|iruka|panrom|solren|vandhu|vanthu|sollunga|pannalam|aagum|aaguma|eppo|yenna|kalyanam|ponnu|maapillai)\b/i;
const langOf = (t) => /[\u0B80-\u0BFF]/.test(t) ? 'ta' : String(t).match(TG) ? 'tanglish' : 'en';
const TX = { // English, Tanglish, Tamil
  hi: ['Hi! I’m <b>Vivaha AI</b> 🌸 Three quick questions and your plan is ready. Skip anything you don’t know yet.', 'Hi! Naan <b>Vivaha AI</b> 🌸 Moonu chinna question, unga plan ready. Theriyalana skip pannunga.', 'வணக்கம்! நான் <b>Vivaha AI</b> 🌸 மூன்று சின்ன கேள்விகள், உங்கள் பிளான் ரெடி. தெரியாததை விட்டுவிடலாம்.'],
  ready: ['All set{n}! Your plan is started 🌸', 'Ready{n}! Unga plan start aayiduchu 🌸', 'ரெடி{n}! உங்கள் பிளான் தொடங்கிவிட்டது 🌸'],
  monthOk: ['{m}, lovely. Good mahals get booked early, so it helps to start now.', '{m}, super! Nalla mahal seekiram book aayidum, so ippove start pannalam.', '{m}, அருமை! நல்ல மஹால்கள் சீக்கிரம் புக் ஆகிவிடும், அதனால் இப்போதே தொடங்கலாம்.'],
  soon: ['That’s very soon, only {d} days to go! 🌸 Let’s focus on the must-haves first.', 'Romba close ah irukku, innum {d} days thaan! 🌸 Must-haves first paakalam.', 'இன்னும் {d} நாட்கள்தான்! 🌸 முதலில் மிக முக்கியமானவற்றைப் பார்ப்போம்.'],
  mid: ['{d} days to go. Let’s sort the important things first ✨', 'Innum {d} days irukku. Mukkiyamana things first paakalam ✨', 'இன்னும் {d} நாட்கள். முக்கியமானவற்றை முதலில் முடிப்போம் ✨'],
  far: ['{d} days to go, lovely! Plenty of time to plan it well ✨', 'Innum {d} days irukku, super! Nalla time irukku plan panna ✨', 'இன்னும் {d} நாட்கள் இருக்கு, நல்லா பிளான் பண்ணலாம் ✨'],
  explore: ['What would you like to see first? Tap one, or just ask me anything 💬', 'Mudhalla enna paakalam? Onnu tap pannunga, illa enna venalum kelunga 💬', 'முதலில் என்ன பார்க்கலாம்? ஒன்றைத் தொடுங்கள், அல்லது எதை வேண்டுமானாலும் கேளுங்கள் 💬'],
  exploreBack: ['What shall we look at today?', 'Innaiku enna paakalam?', 'இன்று என்ன பார்க்கலாம்?'],
  back: ['Welcome back, <b>{n}</b>! 🌸 Your plan is saved.', 'Welcome back <b>{n}</b>! 🌸 Unga plan save aagi irukku.', 'மீண்டும் வருக, <b>{n}</b>! 🌸 உங்கள் பிளான் சேமிக்கப்பட்டுள்ளது.'],
  budget: ['Two quick ones{n}, so the prices I show fit you 💛', 'Rendu chinna question{n}, correct ah price kaamikka 💛', 'சரியான விலையைக் காட்ட இரண்டு சின்ன கேள்விகள்{n} 💛'],
  budgetOk: ['Got it! My plan now adds everything up for you ✨', 'Seri! My plan la total ellam add aagum ✨', 'சரி! My plan-இல் மொத்தம் தானாகக் கணக்காகும் ✨'],
  budgetNo: ['No problem. You can add it any time in My plan.', 'Paravaillai, eppo venalum My plan la add pannalam.', 'பரவாயில்லை, எப்போது வேண்டுமானாலும் My plan-இல் சேர்க்கலாம்.'],
  samples: ['Here are a few looks for <b>{s}</b>. Tap the one you like ♡', '<b>{s}</b> ku sila looks. Pidicha onna tap pannunga ♡', '<b>{s}</b> சில மாதிரிகள். பிடித்ததைத் தொடுங்கள் ♡'],
  quoteQ: ['Like any of these? Want a quote?', 'Edhavadhu pidichiruka? Quote venuma?', 'ஏதாவது பிடித்திருக்கா? விலை விவரம் வேண்டுமா?'],
  saved: ['Saved <b>{s}</b> to your plan ♡', '<b>{s}</b> unga plan la save aayiduchu ♡', '<b>{s}</b> உங்கள் பிளானில் சேர்ந்தது ♡'],
  booked: ['Done, {n}! It’s in My plan, where you can change or cancel it any time 🌸', 'Done {n}! My plan la irukku, eppo venalum maathalam illa cancel pannalam 🌸', 'முடிந்தது {n}! My plan-இல் இருக்கு, எப்போது வேண்டுமானாலும் மாற்றலாம் 🌸'],
  q: ['Get a quote', 'Quote venum', 'விலை விவரம் வேண்டும்'], save: ['Save to plan', 'Plan la save', 'பிளானில் சேர்'], other: ['Show something else', 'Vera edhavadhu', 'வேறு காட்டுங்கள்'], plan: ['See my plan', 'En plan paakanum', 'என் பிளான்'],
  add: ['Add to plan', 'Plan la add', 'பிளானில் சேர்'], added: ['Added', 'Added', 'சேர்ந்தது'], smp: ['See sample images', 'Sample images paakanum', 'மாதிரிப் படங்கள்'],
  again: ['Try again', 'Thirumba try pannu', 'மீண்டும் முயற்சி'], miss: ['Sorry, I missed that 🌸 Shall I try again?', 'Sorry, adhu miss aayiduchu 🌸 Thirumba try pannalama?', 'மன்னிக்கவும், புரியவில்லை 🌸 மீண்டும் முயற்சிக்கவா?'],
  slow: ['You’re sending messages a little fast 😅 Please wait a minute and ask again.', 'Konjam fast ah anuppureenga 😅 Oru nimisham wait panni thirumba kelunga.', 'கொஞ்சம் வேகமாக அனுப்புகிறீர்கள் 😅 ஒரு நிமிடம் கழித்து மீண்டும் கேளுங்கள்.'],
  offline: ['You’re offline right now 📶 I’ll send this the moment you’re back 🌸', 'Ippo internet illa 📶 Net vandhavudane naan idha anuppiduven 🌸', 'இப்போது இணையம் இல்லை 📶 வந்தவுடன் அனுப்புகிறேன் 🌸'],
  team: ['A real person from the Vivaha team is in this chat and will reply here. Want an answer from me meanwhile?', 'Vivaha team la oruthar indha chat la irukaanga, inga reply pannuvanga. Adhu varaikkum naan bathil sollava?', 'Vivaha குழுவில் ஒருவர் இந்த சாட்டில் இருக்கிறார், இங்கே பதில் தருவார். அதுவரை நான் பதில் சொல்லவா?'],
  who: ['Who can do this', 'Yaar pannuvaanga', 'யார் செய்வார்கள்'], askq: ['Ask for a quotation', 'Quotation kelunga', 'கொட்டேஷன் கேளுங்கள்'],
  reqOk: ['Done! <b>{s}</b> is on your quotation request, and the Vivaha team has it 🌸', '<b>{s}</b> unga quotation request la irukku, Vivaha team ku poyiduchu 🌸', '<b>{s}</b> உங்கள் கொட்டேஷன் கோரிக்கையில் சேர்ந்தது, Vivaha குழுவுக்குச் சென்றுவிட்டது 🌸'],
  menus: ['See the menus', 'Menu paakanum', 'மெனுக்களைப் பார்க்க'], veg: ['Veg', 'Veg', 'சைவம்'], nonveg: ['Non-veg', 'Non-veg', 'அசைவம்'], special: ['Special to add:', 'Special ah add panna:', 'ஸ்பெஷலாகச் சேர்க்க:'],
  menuNote: ['These are ideas. The caterer can change any dish for you.', 'Idhu ellam ideas dhaan. Endha dish um maathikalam.', 'இவை யோசனைகள். எந்த உணவையும் மாற்றிக்கொள்ளலாம்.'],
  person: ['Chat with a person', 'Oruthar kitta pesa', 'ஒருவரிடம் பேச'],
  tell: ['Tell me about: {n}', '{n} pathi sollunga', '{n} பற்றி சொல்லுங்கள்'],
  storyYes: ['Yes, tell me the story', 'Aama, story sollunga', 'ஆம், கதை சொல்லுங்கள்'], storyT: ['Your wedding day', 'Unga kalyana naal', 'உங்கள் கல்யாண நாள்'], storyAdd: ['Add {n}?', '{n} venuma?', '{n} வேண்டுமா?'],
  storyN: ['Times are my guess. Your priest and mahal decide the real ones.', 'Time ellam en guess. Unmaiyana time ah iyer um mahal um solluvaanga.', 'நேரங்கள் என் யூகம். சரியான நேரத்தை ஐயரும் மஹாலும் சொல்வார்கள்.'],
  taleHi: ['I have a story for you{n} 🌸', 'Ungalukaaga en kitta oru story irukku{n} 🌸', 'உங்களுக்காக என்னிடம் ஒரு கதை இருக்கிறது{n} 🌸'],
  taleP: ['Your <b>{f}</b>, hour by hour. You can read it in a minute.', 'Unga <b>{f}</b>, endha time la enna nadakkum nu oru kutti story. Oru nimisham dhaan.', 'உங்கள் <b>{f}</b>, எந்த நேரத்தில் என்ன நடக்கும் என்று ஒரு குட்டிக் கதை. ஒரு நிமிடம்தான்.'],
  taleY: ['Read the story', 'Story padikkuren', 'கதையைப் படிக்க'], taleNo: ['Later', 'Apram', 'பிறகு'],
  taleWho: ['Whose story shall I tell?', 'Yaar oda story sollatum?', 'யாருடைய கதையைச் சொல்லட்டும்?'], taleB: ['The bride’s', 'Ponnu oda story', 'மணப்பெண்ணின் கதை'], taleG: ['The groom’s', 'Mappillai oda story', 'மாப்பிள்ளையின் கதை'],
  taleN: ['These are usual times, and every family does it a little differently. Your priest and mahal decide the real ones.', 'Idhu ellam vazhakkamaana time. Ovvoru kudumbathukum konjam maarum. Unmaiyana time ah iyer um mahal um solluvaanga.', 'இவை வழக்கமான நேரங்கள். ஒவ்வொரு குடும்பத்துக்கும் சற்று மாறும். சரியான நேரத்தை ஐயரும் மஹாலும் சொல்வார்கள்.'],
  taleNeed: ['What this day needs', 'Indha naaluku enna venum', 'இந்த நாளுக்கு என்ன தேவை'], taleNext: ['Next story', 'Adutha story', 'அடுத்த கதை'], taleAdd: ['Add to my wedding', 'En wedding la serkka', 'பிளானில் சேர்'], taleIn: ['In my wedding ✓', 'En wedding la irukku ✓', 'பிளானில் உள்ளது ✓'],
  refer: ['One more thing: is anyone else in your family planning a function? We can help them too.', 'Innoru vishayam: unga family la vera yaaravadhu function plan panraangala? Avangalukum help pannuvom.', 'இன்னொரு விஷயம்: உங்கள் குடும்பத்தில் வேறு யாராவது விழா திட்டமிடுகிறார்களா? அவர்களுக்கும் உதவுவோம்.'], referY: ['Yes, share Vivaha', 'Aama, Vivaha share pannunga', 'ஆம், Vivaha-ஐப் பகிர'],
  sendq: ['Send quotation request', 'Quotation request anuppu', 'கொட்டேஷன் கோரிக்கை அனுப்பு'],
  qT: ['Your quotation', 'Unga quotation', 'உங்கள் கொட்டேஷன்'], qTot: ['Total', 'Total', 'மொத்தம்'], qAdv: ['Advance to confirm: {a}', 'Confirm panna advance: {a}', 'உறுதி செய்ய முன்பணம்: {a}'], qTill: ['Valid until {d}', '{d} varaikkum', '{d} வரை'],
  qYes: ['Yes, I want this', 'Aama, idhu venum', 'ஆம், இது வேண்டும்'], qAsk: ['I have a question', 'Oru doubt irukku', 'ஒரு கேள்வி இருக்கிறது'], qNote: ['The Vivaha team calls you to confirm. You pay nothing here.', 'Vivaha team call panni confirm pannuvaanga. Inga edhuvum pay panna vendaam.', 'Vivaha குழு அழைத்து உறுதி செய்யும். இங்கே எதுவும் செலுத்த வேண்டாம்.'],
  qOk: ['You said yes 🌸 The Vivaha team will call you to confirm.', 'Neenga yes solliteenga 🌸 Vivaha team call panni confirm pannuvaanga.', 'நீங்கள் சம்மதம் சொல்லிவிட்டீர்கள் 🌸 Vivaha குழு அழைத்து உறுதி செய்யும்.'], qHelp: ['Ask me here, and the Vivaha team sees it too. What would you like to know or change?', 'Inga kelunga, Vivaha team um paapaanga. Enna theriyanum, illa enna maathanum?', 'இங்கே கேளுங்கள், Vivaha குழுவும் பார்க்கும். என்ன தெரிய வேண்டும், அல்லது என்ன மாற்ற வேண்டும்?'],
  onWa: ['Get it on WhatsApp', 'WhatsApp la venum', 'WhatsApp-இல் வேண்டும்'],
  ask: ['Yes, answer me now', 'Aama, ippo sollunga', 'ஆம், இப்போது சொல்லுங்கள்'], wait: ['I’ll wait for the team', 'Team ku wait panren', 'குழுவுக்காகக் காத்திருக்கிறேன்']
};
const tx = (k, v = {}, lang = S.lang) => (TX[k][lang === 'ta' ? 2 : lang === 'tanglish' ? 1 : 0] || TX[k][0]).replace(/\{(\w)\}/g, (_, x) => v[x] ?? '');
const LOG = 'vivaha-log';
const logMsg = (r, html) => { if (S.story || S.onboard) return; try { const t = document.createElement('div'); t.innerHTML = html; const text = t.textContent.trim(); if (!text) return; const a = JSON.parse(localStorage.getItem(LOG) || '[]'); a.push([r, text.slice(0, 600)]); localStorage.setItem(LOG, JSON.stringify(a.slice(-14))); noteTap(r, text); } catch (e) {} };
/* button taps answered on the phone itself are sent too, so the team sees the whole chat. Questions to the AI are saved by /chat; anonymous ones never are. */
const TAP = { on: false, list: [], timer: null };
const noteTap = (r, text) => { if (S.whisper || !window.API || !API.live) return; if (r === 'm') TAP.on = true; if (!TAP.on || r === 't') return; TAP.list.push([r, text.slice(0, 600)]); TAP.list = TAP.list.slice(-20); clearTimeout(TAP.timer); TAP.timer = setTimeout(sendTaps, 1500); };
const sendTaps = async () => { clearTimeout(TAP.timer); const items = TAP.list; if (!items.length) return; TAP.list = []; try { await API.call('/taps', { method: 'POST', body: { lead: LV.lead, items }, keepalive: true }); } catch (e) { if (e.status !== 429) TAP.list = items.concat(TAP.list).slice(-20); } };
const BUDGETS = [['Under ₹3L', 300000], ['₹3L to ₹6L', 600000], ['₹6L to ₹10L', 1000000], ['₹10L to ₹20L', 2000000], ['₹20L+', 3000000]];
const parseBudget = (t) => { const m = String(t || '').replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*(l|lakh|lakhs|lac|k|thousand|cr|crore)?/i); if (!m) return 0; const n = +m[1], u = (m[2] || '').toLowerCase(); return Math.round(u.startsWith('l') ? n * 1e5 : u.startsWith('c') ? n * 1e7 : u.startsWith('k') || u === 'thousand' ? n * 1e3 : n < 1000 ? n * 1e5 : n); };

/* ---------- typing loader: the Vivaha AI mark (a lotus under a star) drawing itself ---------- */
const ldr = `<svg class="ldr" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M12 20.5c-2.8-2.6-3.2-6.8 0-10.5 3.2 3.7 2.8 7.9 0 10.5z"/><path pathLength="1" d="M12 20.5c-5 0-9-2.5-10-7 2.8-.2 5.5.5 7.5 2.3"/><path pathLength="1" d="M12 20.5c5 0 9-2.5 10-7-2.8-.2-5.5.5-7.5 2.3"/><path pathLength="1" d="M12 1.5c.4 1.9 1 2.5 2.9 2.9-1.9.4-2.5 1-2.9 2.9-.4-1.9-1-2.5-2.9-2.9 1.9-.4 2.5-1 2.9-2.9z"/></svg>`;

/* ---------- welcome ---------- */
const dates = [['14 Feb 2027', 68, 'Sun', '2027-02-14']]; // the demo stories' date
const petals = (host, n = 14) => { if (reduce) return; for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.className = 'fall'; s.style.left = Math.random() * 100 + '%'; s.style.background = ['#a3122a', '#fff3df', '#f7c6d0', '#e8c874'][i % 4]; s.style.setProperty('--sx', (Math.random() - .5) * 160 + 'px'); s.style.animationDuration = 8 + Math.random() * 9 + 's'; s.style.animationDelay = -Math.random() * 14 + 's'; s.style.width = s.style.height = 7 + Math.random() * 8 + 'px'; host.appendChild(s); } };

const enter = (quiet) => {
  updateHeader();
  if (!quiet) setTimeout(() => runFlow(SCR.welcome), 300);
};
const saveProfile = (body) => { if (window.API) API.ready.then(on => on && API.call('/session/' + LV.lead, { method: 'PATCH', body }).catch(() => {})); };

function updateHeader() {
  $('#tsub').textContent = (S.date ? S.date[0].replace(/ \d{4}$/, '') : S.month ? 'Around ' + S.month : 'Date not fixed') + ' · ' + (S.hall ? S.hall.name : 'Mahal not set');
  $('#meSub').textContent = S.date ? S.days + ' days to go' : S.month ? 'Around ' + S.month : 'Date not fixed yet'; $('#meName').textContent = S.name || 'You'; renderSide();
}

/* ---------- tabs ---------- */
let tab = 0;
const go = t => { tab = t; screen.dataset.tab = t; $$('#snav button').forEach(b => b.classList.toggle('on', +b.dataset.t === t)); closeDrawer(); $('#track').style.transform = `translateX(-${t * 33.3334}%)`; $('#ind').style.transform = `translateX(${t * 100}%)`; $$('#tabs button').forEach(b => b.classList.toggle('on', +b.dataset.t === t)); if (t === 0) { $$('.newmsg').forEach(x => x.remove()); setTimeout(() => { if (tab === 0 && !flows) offerTale(); }, 1200); } if (t === 1) renderLearn(); if (t === 2) renderPlan(); };
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.t); });
$('#snav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { if (+b.dataset.t !== tab) tabHist.push(tab); go(+b.dataset.t); } });
const openDrawer = () => { $('#sbar').classList.add('on'); $('#sbScrim').classList.add('on'); };
function closeDrawer() { $('#sbar').classList.remove('on'); $('#sbScrim').classList.remove('on'); }
$('#menuBtn').onclick = openDrawer; $('#sbClose').onclick = closeDrawer; $('#sbScrim').onclick = closeDrawer;

/* ---------- effects ---------- */
let tt;
const toast = (t, act) => { const x = $('#toast'); x.textContent = t; if (act) { const b = el(`<button>${act[0]}</button>`); b.onclick = () => { x.classList.remove('on'); act[1](); }; x.append(b); } x.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => x.classList.remove('on'), act ? 6000 : 2200); };
/* removing something is one tap, so putting it back is one tap too */
const removeItem = (id) => { const v = S.items.get(id); if (!v) return; const redraw = () => { bumpBadge(); persist(); syncLearn(); renderSide(); if (tab === 2) renderPlan(); }; S.items.delete(id); redraw(); toast('Removed from your plan', ['Undo', () => { S.items.set(id, v); redraw(); }]); };
const rel = (node) => { const r = node.getBoundingClientRect(), m = screen.getBoundingClientRect(); return { x: r.left - m.left + r.width / 2, y: r.top - m.top + r.height / 2 }; };
const burst = (node) => { if (reduce) return; const p = rel(node); for (let i = 0; i < 12; i++) { const s = document.createElement('span'); s.className = 'petal'; s.style.background = ['#a3122a', '#c9a24a', '#f7c6d0'][i % 3]; s.style.left = p.x - 4 + 'px'; s.style.top = p.y - 4 + 'px'; const a = i / 12 * Math.PI * 2; s.style.setProperty('--dx', Math.cos(a) * (28 + Math.random() * 26) + 'px'); s.style.setProperty('--dy', Math.sin(a) * (28 + Math.random() * 26) + 'px'); screen.appendChild(s); setTimeout(() => s.remove(), 950); } };
const bumpBadge = () => ['#pbadge', '#sbadge'].forEach(id => { const b = $(id); b.textContent = planCount(); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });
const planTarget = () => $('#tabs').offsetParent ? $('#planTab') : $('#snavPlan');
const fly = (node) => { const a = rel(node), b = rel(planTarget()); if (reduce) { bumpBadge(); return; } const f = document.createElement('span'); f.className = 'flyer'; f.style.left = a.x - 13 + 'px'; f.style.top = a.y - 13 + 'px'; screen.appendChild(f); requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transform = `translate(${b.x - a.x}px,${b.y - a.y}px) scale(.4)`; f.style.opacity = .3; })); setTimeout(() => { f.remove(); bumpBadge(); }, 780); };
const confetti = () => { if (reduce) return; for (let i = 0; i < 46; i++) { const c = document.createElement('span'); c.className = 'conf'; c.style.left = Math.random() * 100 + '%'; c.style.background = ['#c9a24a', '#a3122a', '#f7c6d0', '#e8c874', '#fff'][i % 5]; c.style.borderRadius = i % 2 ? '50%' : '2px'; c.style.setProperty('--sx', (Math.random() - .5) * 120 + 'px'); c.style.animationDuration = 1.8 + Math.random() * 1.6 + 's'; c.style.animationDelay = Math.random() * .5 + 's'; screen.appendChild(c); setTimeout(() => c.remove(), 4200); } };
const countUp = (node, to, ms = 700) => { if (reduce) { node.textContent = money(to); return; } const from = +(node.dataset.v || 0), t0 = performance.now(); node.dataset.v = to; const st = x => { const q = Math.min(1, (x - t0) / ms), v = from + (to - from) * (1 - Math.pow(1 - q, 3)); node.textContent = money(Math.round(v / 100) * 100); if (q < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); };

/* cursor sparkle trail on desktop */
if (!reduce && matchMedia('(pointer:fine)').matches) { let last = 0; addEventListener('pointermove', e => { const n = performance.now(); if (n - last < 70) return; last = n; const s = document.createElement('span'); s.className = 'trail'; s.textContent = ['✦', '♡', '✿', '·'][Math.floor(Math.random() * 4)]; s.style.color = ['#c9a24a', '#e88fa0', '#a3122a'][Math.floor(Math.random() * 3)]; s.style.left = e.clientX + 6 + 'px'; s.style.top = e.clientY + 6 + 'px'; document.body.appendChild(s); setTimeout(() => s.remove(), 900); }); }

/* ---------- chat engine ---------- */
const chat = $('#chat'), scroller = $('#chatScroll');
let token = 0;
class Cancel extends Error {}
const sleep = (ms, tk = token) => new Promise((res, rej) => setTimeout(() => tk === token ? res() : rej(new Cancel()), reduce ? Math.min(ms, 60) : ms));
const scrollDown = () => requestAnimationFrame(() => scroller.scrollTo({ top: scroller.scrollHeight, behavior: reduce ? 'auto' : 'smooth' }));
const add = (node) => { chat.appendChild(node); if (node.hasAttribute && node.hasAttribute('data-swipe')) swipeHint(node); scrollDown(); return node; };
/* phone: one row that scrolls sideways gets a small "swipe" hint and a gentle nudge */
const swipeHint = (row) => requestAnimationFrame(() => { if (row.scrollWidth <= row.clientWidth + 8) return; const h = el(`<div class="swipehint">Swipe for more <span>→</span></div>`); row.after(h); row._hint = h; if (!reduce) setTimeout(() => { row.scrollBy({ left: 60, behavior: 'smooth' }); setTimeout(() => row.scrollBy({ left: -60, behavior: 'smooth' }), 450); }, 700); setTimeout(() => row.addEventListener('scroll', () => h.classList.add('gone'), { once: true }), 1500); });
const LOADS = {
  general: ['Planning your wedding…', 'Thinking like a wedding planner…', 'Counting the days to your muhurtham…', 'Asking the elders for advice…', 'Writing your wedding plan…'],
  decor: ['Picking flowers for your stage…', 'Stringing jasmine for your garlands…', 'Sketching your stage…', 'Lighting the diyas…', 'Matching colours to your saree…'],
  cost: ['Adding up honest prices…', 'Checking prices for your hall…', 'Finding smart ways to save…'],
  book: ['Finding free slots with the team…', 'Getting your keepsake card ready…', 'Saving your meeting…'],
  haldi: ['Mixing the haldi…', 'Hanging the marigolds…', 'Setting up the swing…'],
  learn: ['Opening the wedding book…', 'Remembering every ritual…', 'Drawing each function in gold…'],
  memory: ['Remembering what you said…', 'Reading your wedding board…', 'Looking at your plan…'],
  person: ['Calling the Vivaha team…', 'Finding someone who can help…'],
  flowers: ['Stringing fresh jasmine…', 'Picking flowers for your garlands…', 'Counting roses…'],
  photo: ['Framing your best shot…', 'Checking the light…', 'Looking through wedding albums…'],
  beauty: ['Picking your bridal look…', 'Matching the saree to the makeup…', 'Setting the hair flowers…'],
  food: ['Tasting the sambar…', 'Laying the banana leaves…', 'Counting the payasam…'],
  music: ['Tuning the nadaswaram…', 'Picking songs for the entry…', 'Warming up the band…'],
  rituals: ['Asking the vadhyar…', 'Setting up the homam…', 'Checking the muhurtham…'],
  invites: ['Designing your invitation…', 'Writing the guest list…', 'Packing return gifts…'],
  guests: ['Arranging rooms for guests…', 'Planning the guest cars…', 'Checking the mahal…']
};
let CTX = 'general';
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const typing = async (txt, ms = 900, o2 = {}) => { const set = LOADS[CTX] || LOADS.general, first = txt || pick(set); const t = add(el(`<div class="typing">${ldr}<div class="lt"><b class="tw">${o2.who || 'Vivaha AI'} is typing…</b><span>${first}</span><div class="bar"></div></div></div>`)); if (ms > 1100) { await sleep(ms / 2); const sp = t.querySelector('span'); sp.style.opacity = 0; await sleep(180); sp.textContent = pick(set.filter(x => x !== first).concat(LOADS.general.filter(x => x !== first)).slice(0, 6)); sp.style.opacity = 1; await sleep(ms / 2 - 180); } else await sleep(ms); t.remove(); };
const bot = async (html, o = {}) => { await typing(o.lo, o.ms || 700 + Math.min(1400, html.length * 9)); logMsg('b', html); return add(el(`<div class="msg bot"${o.id ? ` data-id="${o.id}"` : ''}>${html}<div class="mact"><button data-tip="Copy" aria-label="Copy" data-m="copy">${ic('copy')}</button><button data-tip="Love it" aria-label="Love it" data-m="love">${ic('heart')}</button><button data-tip="Helpful" aria-label="Helpful" data-m="good">${ic('thumb')}</button>${o.id ? `<button class="down" data-tip="Not helpful" aria-label="Not helpful" data-m="weak">${ic('thumb')}</button>` : ''}<button data-tip="Say it again" aria-label="Say it again" data-m="again">${ic('refresh')}</button></div></div>`)); };
chat.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; const m = b.dataset.m, msg = b.closest('.msg');
  if (m === 'copy') { navigator.clipboard?.writeText(msg.firstChild.textContent || msg.textContent).catch(() => {}); toast('Copied'); }
  if (m === 'love') { b.classList.toggle('on'); b.innerHTML = ic(b.classList.contains('on') ? 'heartf' : 'heart'); if (b.classList.contains('on')) burst(b); }
  if (m === 'good' || m === 'weak') { const on = b.classList.toggle('on'), other = msg.querySelector(`[data-m=${m === 'good' ? 'weak' : 'good'}]`); if (other) other.classList.remove('on'); $$('[data-m=good],[data-m=weak]', msg).forEach(x => x.setAttribute('aria-pressed', x.classList.contains('on')));
    if (on) toast(m === 'good' ? 'Thank you 🌸' : 'Thanks for telling us. The Vivaha team will read this.');
    if (msg.dataset.id && isLive()) API.call('/feedback', { method: 'POST', body: { lead: LV.lead, id: +msg.dataset.id, rating: on ? (m === 'good' ? 1 : -1) : 0 } }).catch(() => {}); }
  if (m === 'again') { msg.animate([{ opacity: 1 }, { opacity: .3 }, { opacity: 1 }], { duration: 600 }); toast('Vivaha AI will say it another way'); } });
const team = async (html) => { await typing('Writing to you…', 1200, { who: 'Vivaha team' }); logMsg('t', html); return add(el(`<div class="msg team"><span class="who">Vivaha team · a real person</span>${html}</div>`)); };
const me = (t) => (logMsg('m', esc(t)), add(el(`<div class="msg me">${S.whisper ? '<span class="who">🤫 anonymous</span>' : ''}${esc(t)}</div>`)));
const ev = (t) => add(el(`<div class="event">${t}</div>`));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const chips = (list) => { lastChips = list; $$('.qchips', chat).forEach(c => c.remove()); const c = add(el(`<div class="qchips">${list.map((x, i) => `<button class="chip" data-i="${i}">${iconLabel(x[0])}</button>`).join('')}</div>`)); c.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const x = list[+b.dataset.i]; c.remove(); lastChips = []; me(stripSym(x[0])); runFlow(typeof x[1] === 'function' ? x[1] : SCR[x[1]]); }; };
const typeInto = async (t) => { const i = $('#inp'); i.value = ''; for (const ch of t) { i.value += ch; await sleep(reduce ? 0 : 28); } await sleep(250); i.value = ''; me(t); };
let flows = 0;
const runFlow = async (fn) => { const tk = ++token; flows++; T.skip = false; try { await fn(tk); if (fn !== SCR.welcome && !S.story && tk === token) { S.answers++; const asked = S.budgetAsked; if (S.name && !S.budget && !S.budgetAsked && !S.asking && !S.booked && (S.answers >= 2 || S.items.size)) { if (S.busyFlow) S.busyFlow = false; else await askBudget(); } if (S.budgetAsked === asked && tk === token) offerTale(); } } catch (e) { if (!(e instanceof Cancel)) console.error(e); } finally { flows--; } };
let lastChips = [];
/* +1 moment: every new fact lands in My plan */
const planCount = () => S.items.size + S.funcs.size + (S.date || S.month ? 1 : 0) + (S.hall ? 1 : 0) + (S.guests ? 1 : 0) + (S.budget ? 1 : 0) + (S.booked ? 1 : 0);
const plus1 = (what) => { bumpBadge(); toast('Added to your plan · ' + what); persist(); renderSide(); if (tab === 2) renderPlan(); };
const GUESTS = [['Under 200', 150], ['200 to 400', 300], ['400 to 700', 550], ['700 to 1,000', 850], ['More than 1,000', 1200]];
const guestLabel = () => S.guests ? S.guests.toLocaleString('en-IN') : '';
const setGuests = (n) => { S.guests = n; saveProfile({ guests: n ? String(n) : '' }); };
const setBudget = (b) => { S.budget = b ? { label: b[0], max: b[1] } : null; saveProfile({ budget: b ? b[0] : '' }); };
const askBudget = async () => { S.budgetAsked = true; persist(); const keep = lastChips; $$('.qchips', chat).forEach(c => c.remove());
  await bot(tx('budget', { n: S.name ? ', ' + esc(S.name) : '' }), { ms: 600 });
  const sel = { g: null, b: null };
  const w = add(el(`<div class="card ask1"><div class="cb"><label>How many guests, roughly?</label><div class="bpick" data-k="g">${GUESTS.map(([l], i) => `<button class="chip" data-i="${i}">${l}</button>`).join('')}</div><label>Total wedding budget</label><div class="bpick" data-k="b">${BUDGETS.map(([l], i) => `<button class="chip" data-i="${i}">${l}</button>`).join('')}</div><div class="setfoot"><button class="linkb" data-nf>Skip</button><button class="btn red" data-ok disabled>Save</button></div></div></div>`));
  const ok = await new Promise(res => w.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { const g = b.parentElement; g.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); sel[g.dataset.k] = +b.dataset.i; w.querySelector('[data-ok]').disabled = false; } if (e.target.closest('[data-ok]')) res(true); if (e.target.closest('[data-nf]')) res(false); });
  w.remove();
  if (ok) { const g = sel.g !== null && GUESTS[sel.g], b = sel.b !== null && BUDGETS[sel.b]; me([g && g[0] + ' guests', b && b[0]].filter(Boolean).join(' · ')); if (g) setGuests(g[1]); if (b) setBudget(b); plus1([g && 'Guests', b && 'Budget'].filter(Boolean).join(' and ')); await bot(tx('budgetOk'), { ms: 500 }); }
  else { me('Skip'); await bot(tx('budgetNo'), { ms: 400 }); }
  if (keep.length) chips(keep);
};

/* ---------- chat cards ---------- */
const C = {};
const pl = (n, w) => `<b>${n}</b>${w}${n === 1 ? '' : 's'}`;
const WD = { Sun: 'Sunday', Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' };
C.date = () => { const d = S.date || ['14 Feb 2027', 68, 'Sun']; const [dd, mm, yy] = d[0].split(' '), w = Math.floor(d[1] / 7), mo = Math.floor(d[1] / 30); return add(el(`<div class="card datecard"><small>${WD[d[2]] || d[2]} · your big day</small><div class="big">${dd} · ${mm} · ${yy}</div><small>Vivaha AI saved your date ✿</small><div class="row3"><div>${pl(d[1], 'day')}</div>${w ? `<div>${pl(w, 'week')}</div>` : ''}${mo ? `<div>${pl(mo, 'month')}</div>` : ''}</div></div>`)); };
C.hall = () => { const h = S.hall || V.halls[0]; return add(el(`<div class="card hallcard"><div class="ch">${ic('sparkle')}We know your hall</div><div class="cb"><div class="hrow"><div class="himg">${art('temple')}</div><ul><li><b>${h.name}</b></li>${[[V.hallPlace(h), h.cap].filter(Boolean).join(' · '), h.stage].filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}${h.note ? `<li style="color:var(--red)">♡ ${esc(h.note)}</li>` : ''}</ul></div></div></div>`)); };
C.svc = (names) => { const list = names.map(n => typeof n === 'string' ? V.svc(n) : n).filter(Boolean).slice(0, 4); if (list.length === 1) return C.topic(list[0]); const w = add(el(`<div class="hscroll row4" data-swipe>${list.map((s, i) => scard(s, i)).join('')}</div>`)); bindScards(w); return w; };
const inPlan = (s) => S.items.has(s.id);
const addLbl = (s) => inPlan(s) ? ic('check') + ' ' + tx('added') : ic('plus') + ' ' + tx('add');
/* the other photos of a service, and its video, right under the big one: a tap shows it big. Nothing of the video loads before that tap, and it starts without sound */
const videoOf = (s) => /^https:\/\/res\.cloudinary\.com\/[^\s"'<>]+\.mp4$/.test(s.video || '') ? s.video : '';
const posterOf = (u) => u.replace(/\/upload\/(?:[a-z]+_[^/]*\/)?/, '/upload/so_20p,f_auto,q_auto,w_480/').replace(/\.mp4$/, '.jpg');
const thumbs = (s) => { const v = videoOf(s), ph = (s.photos || []).slice(0, 4); return ph.length > 1 || v ? `<div class="thumbs${ph.length + !!v > 4 ? ' five' : ''}">${ph.map((p, i) => `<button data-ph="${i}" class="${i ? '' : 'on'}" aria-label="Photo ${i + 1} of ${esc(s.name)}"><img src="${esc(p)}" alt="" loading="lazy"></button>`).join('')}${v ? `<button data-vid="${esc(v)}" class="vth" aria-label="Play the video of ${esc(s.name)}"><img src="${esc(posterOf(v))}" alt="" loading="lazy">${PLAY}</button>` : ''}</div>` : ''; };
const PLAY = '<i class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></i>';
const playIn = (box, url) => { box.classList.add('playing'); box.innerHTML = `<video src="${esc(url)}" poster="${esc(posterOf(url))}" controls playsinline loop preload="none"></video><button class="snd" data-snd>Tap for sound</button>`; const v = box.querySelector('video'), b = box.querySelector('.snd'); v.muted = true; b.onclick = e => { e.stopPropagation(); v.muted = false; v.play().catch(() => {}); }; v.onvolumechange = () => b.hidden = !v.muted; v.onerror = () => { b.hidden = true; toast('The video could not play. Please check your internet and try again.'); }; v.play().catch(() => {}); };
const bindThumbs = (w) => w.addEventListener('click', e => { const b = e.target.closest('[data-ph],[data-vid]'); if (!b) return; e.stopPropagation(); const box = b.closest('.thumbs').previousElementSibling; if (b.dataset.vid) playIn(box, b.dataset.vid); else { box.classList.remove('playing'); box.innerHTML = `<img class="scene photo" src="${esc(b.querySelector('img').src)}" alt="">`; } b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
/* the video on its own card, after the sample photos */
C.video = (s) => { const u = videoOf(s); if (!u) return null; const w = add(el(`<div class="card vcard"><button class="vbig" aria-label="Play the video of ${esc(s.name)}"><img src="${esc(posterOf(u))}" alt="" loading="lazy">${PLAY}</button><div class="cb"><small>Video of ${esc(s.name)}</small></div></div>`)); w.querySelector('.vbig').onclick = () => { const d = el('<div class="vbig"></div>'); w.querySelector('.vbig').replaceWith(d); playIn(d, u); }; return w; };
/* one service, explained on a card: its photos, what it is, price range. Who does it comes only when they tap for it */
C.topic = (s) => { const w = add(el(`<div class="card topic" data-id="${s.id}"><div class="tpic" data-a="more">${scene(s)}</div>${thumbs(s)}<div class="cb"><div class="tt"><b>${esc(s.name)}</b><span class="tprice">${V.priceOf(s)}</span></div><p>${esc(short(s.blurb))}</p><div class="tacts">${hasMenus(s) ? `<button class="btn sm red" data-a="menus">${ic('food')} ${tx('menus')}</button>` : `<button class="btn sm red" data-a="samples">${ic('photo')} ${tx('smp')}</button>`}<button class="btn sm ghost addp${inPlan(s) ? ' on' : ''}" data-a="add">${addLbl(s)}</button>${hasWho(s) ? `<button class="linkb" data-a="who">${ic('users')}${tx('who')}</button>` : ''}</div></div></div>`)); bindThumbs(w); bindScards(w); return w; };
/* ---------- who does it: the vendors behind a service, and asking one of them for a quotation ---------- */
const hasWho = (s) => { const w = V.vendorsFor(s.id); return !!(w.list.length || w.arranged); };
const vendorRow = (v, s) => `<div class="vd"><span class="vph">${v.photos && v.photos[0] ? `<img src="${esc(v.photos[0])}" alt="" loading="lazy">` : esc(v.name.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).slice(0, 2).map((x, i, all) => /^\d/.test(all[0]) ? (i ? '' : x) : x[0]).join('').toUpperCase())}</span><div class="vt"><b>${esc(v.name)}</b>${v.tag || v.confirm ? `<em>${esc(v.confirm ? 'We’ll confirm if they can' : v.tag)}</em>` : ''}</div><div class="vs">${v.place || v.note ? `<small>${esc([v.place, v.note].filter(Boolean).join(' · '))}</small>` : ''}${v.price && V.vendor.showPrices !== false ? `<small class="vpr">${esc(v.price)}</small>` : ''}${v.photos && v.photos.length > 1 ? `<span class="vphs">${v.photos.slice(1, 6).map(p => `<a href="${esc(p)}" target="_blank" rel="noopener"><img src="${esc(p)}" alt="Work by ${esc(v.name)}" loading="lazy"></a>`).join('')}</span>` : ''}</div><button class="btn sm ghost" data-vask="${esc(v.name)}" aria-label="${esc(`Ask ${v.name} for a quotation for ${s.name}`)}">${isAsked(s, v.name) ? ic('check') + ' Asked' : 'Ask price'}</button></div>`;
const isAsked = (s, vendor) => S.reqs.some(r => r.service === s.id && r.vendor === vendor);
/* the first four, the rest behind one tap; other decorators are named as what they are */
const whoHTML = (s, noOwn) => { const w = V.vendorsFor(s.id, { noOwn }), row = v => vendorRow(v, s);
  if (w.arranged) return `<div class="varr">${ic('users')}<div><p>${w.arranged === 'know' ? 'Do you already know someone for this? If not, the Vivaha team finds a local person for you.' : 'The Vivaha team arranges this for you. Tell us your date, place, budget and what you need.'}</p><button class="btn sm ghost" data-vask="">Ask the Vivaha team</button></div></div>`;
  const equal = w.list.length > 1 && ['food', 'music', 'invites'].includes(s.group) && s.id !== 'food-8';
  return `${equal ? '<p class="vnote">In no special order. The Vivaha team can help you choose.</p>' : ''}${w.list.slice(0, 4).map(row).join('')}${w.list.length > 4 ? `<details class="vmore"><summary>Show all ${w.list.length}</summary>${w.list.slice(4).map(row).join('')}</details>` : ''}${w.others.length ? `<details class="vmore"><summary>Want another decorator?</summary><p class="vnote">These are not Vivaha vendors. We talk to them for you, help with the price and give design ideas.</p>${w.others.map(v => row({ ...v, note: '' })).join('')}</details>` : ''}`; };
const bindWho = (w, s, before) => w.addEventListener('click', e => { const b = e.target.closest('[data-vask]'); if (!b) return; const v = b.dataset.vask; before && before(); me(v ? `Can I get a quotation from ${v} for ${s.name.toLowerCase()}?` : `Can the Vivaha team arrange ${s.name.toLowerCase()}?`); runFlow(() => SCR.askVendor(s, v)); });
/* catering has no photos: its menus are shown instead, six from simple to royal, with a veg / non-veg switch */
const hasMenus = (s) => /^food-[01]$/.test(s.id) && !(s.photos || []).length;
C.menus = ({ ids, kind } = {}) => { const list = V.menus.filter(m => !ids || ids.includes(m.id)); let k = kind || 'veg';
  const w = add(el(`<div class="menus"><div class="mtog" role="group" aria-label="Veg or non-veg"><button data-k="veg">${tx('veg')}</button><button data-k="nonveg">${tx('nonveg')}</button></div><div class="hscroll mrow${list.length === 1 ? ' one' : ''}" data-swipe></div><p class="vnote">${tx('menuNote')}</p></div>`));
  const draw = () => { w.querySelectorAll('[data-k]').forEach(b => { b.classList.toggle('on', b.dataset.k === k); b.setAttribute('aria-pressed', b.dataset.k === k); });
    w.querySelector('.mrow').innerHTML = list.map(m => `<div class="card mcard"><h4>${esc(m.name)}</h4><small>${esc(m.about)}</small><dl>${m[k].map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl><div class="mspec">${ic('sparkle')}<span><b>${tx('special')}</b> ${esc((k === 'veg' ? m.special : m.specialNon).join(', '))}</span></div><button class="btn sm ghost" data-mq="${m.id}">${tx('sendq')}</button></div>`).join(''); };
  draw();
  w.onclick = e => { const t = e.target.closest('[data-k]'); if (t) { k = t.dataset.k; return draw(); }
    const b = e.target.closest('[data-mq]'), m = b && V.menus.find(x => x.id === b.dataset.mq), s = V.services.find(x => x.id === 'food-0'); if (!m || !s) return;
    const wants = `${m.name} menu, ${k === 'veg' ? 'veg' : 'non-veg'}`; me(`${tx('sendq')}: ${wants}`); runFlow(() => SCR.askVendor(s, '', wants)); };
  return w; };
/* the wedding day as a story, from their plan. What they saved is marked; one thing that is missing can be asked about */
C.story = () => { const st = V.story({ lang: S.lang, hall: S.hall ? S.hall.name : '', guests: S.guests, items: [...S.items.keys()].concat(S.reqs.map(r => r.service)), funcs: [...S.funcs] }), svc = (id) => V.services.find(s => s.id === id && !s.hidden), nm = (s) => s.name.replace(/\s*\(.*/, '');
  const w = add(el(`<div class="card dayst"><div class="ch">${ic('sparkle')}${tx('storyT')}${S.date ? ` · ${esc(S.date[0])}` : ''}</div><div class="cb">${st.before.map(id => V.functions.find(f => f.id === id)).filter(Boolean).map(f => `<div class="stp early"><time>${esc(f.sub)}</time><div><b>${esc(f.name)}</b><p>${esc(f.desc)}</p></div></div>`).join('')}${st.days.map(d => `<h5>${esc(d.title)}</h5>${d.parts.map(p => { const miss = p.missing && svc(p.missing); return `<div class="stp"><time>${p.time}</time><div><b>${esc(p.title)}</b><p>${esc(p.text)}</p>${p.mine.map(svc).filter(Boolean).slice(0, 3).map(s => `<em>${ic('heartf')}${esc(nm(s))}</em>`).join('')}${miss ? `<button data-miss="${miss.id}">${ic('plus')}${esc(tx('storyAdd', { n: nm(miss) }))}</button>` : ''}</div></div>`; }).join('')}`).join('')}<p class="vnote">${tx('storyN')}</p></div></div>`));
  w.onclick = e => { const b = e.target.closest('[data-miss]'), s = b && svc(b.dataset.miss); if (s) { const q = tx('tell', { n: nm(s) }); me(q); runFlow(() => isLive() ? liveAsk(q) : askAbout(s)); } }; return w; };
C.who = (s) => { if (!hasWho(s)) return null; S.whoFor = s.group; const w = add(el(`<div class="card who"><div class="ch">${ic('users')}${tx('who')}: ${esc(s.name)}</div><div class="cb">${whoHTML(s, V.steppedBack(S.reqs))}</div></div>`)); bindWho(w, s); return w; };
/* what they asked a quotation for, with a way to take it off again */
const reqRows = () => S.reqs.map((r, i) => `<div class="rq"><span><b>${esc(r.name)}</b><small>${esc([r.vendor || 'The Vivaha team picks', r.wants].filter(Boolean).join(' · '))}</small></span><button data-rq="${i}" aria-label="Take ${esc(r.name)} off the request">${ic('close')}</button></div>`).join('');
const keepReq = (r) => { S.reqs = S.reqs.filter(x => !(x.service === r.service && (r.service || x.vendor === r.vendor))).concat({ service: r.service, name: r.name, vendor: r.vendor || '', wants: r.wants || '' }); persist(); if (tab === 2) renderPlan(); };
const dropReq = async (i) => { const r = S.reqs[i]; if (!r) return; try { if (isLive()) await API.call('/request', { method: 'POST', body: { lead: LV.lead, service: r.service, vendor: r.vendor, remove: true } }); } catch (e) { return toast('Could not change it. Please check your internet and try again.'); }
  S.reqs = S.reqs.filter(x => x !== r); persist(); if (tab === 2) renderPlan(); $$('.reqcard', chat).forEach(drawReq); toast('Taken off your quotation request'); };
const drawReq = (w) => { w.querySelector('.rqs').innerHTML = reqRows() || '<p class="vnote">Nothing on it now.</p>'; };
C.request = () => { $$('.reqcard', chat).forEach(x => x.remove()); const w = add(el(`<div class="card reqcard"><div class="ch">${ic('quote')}Your quotation request</div><div class="cb"><div class="rqs"></div><p class="vnote">The Vivaha team has this and will reply here with the price.</p>${S.phone ? '' : `<button class="btn sm wa" data-rwa>${ic('wa')} ${tx('onWa')}</button>`}</div></div>`)); drawReq(w);
  w.addEventListener('click', e => { const x = e.target.closest('[data-rq]'); if (x) return dropReq(+x.dataset.rq); if (e.target.closest('[data-rwa]')) { me(tx('onWa')); runFlow(async () => { S.busyFlow = true; await sendQuote(await C.waQuote()); }); } }); return w; };
const short = (t) => { const x = String(t || '').split(/(?<=[.!?])\s/)[0]; return x.length > 150 ? x.slice(0, 147) + '…' : x; };
const LOOKS = ['Classic', 'Pastel', 'Royal', 'Minimal'];
/* until the owner adds real photos, each look gets its own setting around the drawing, so the four are easy to tell apart */
const lookFrame = (i) => { const dots = (n, f) => Array.from({ length: n }, (_, j) => f(j / (n - 1), j)).join('');
  const art = [
    dots(13, t => `<circle cx="${160 * t}" cy="${5 + Math.sin(t * Math.PI * 3) ** 2 * 7}" r="4.5" fill="${Math.round(t * 12) % 2 ? '#f2a516' : '#e8812a'}"/>`),
    dots(9, (t, j) => `<ellipse cx="${6 + 148 * t}" cy="${7 + (j % 3) * 4}" rx="6" ry="7.5" fill="${['#f7c6d0', '#cfe3f2', '#e3d4f0'][j % 3]}"/>`),
    '<path d="M4 100V34Q4 4 80 4T156 34V100" fill="none" stroke="#c9a24a" stroke-width="4"/><path d="M11 100V38Q11 11 80 11T149 38V100" fill="none" stroke="#a3122a" stroke-width="1.5"/>',
    '<path d="M150 0C140 22 146 40 134 58M150 0C152 16 158 26 154 44" fill="none" stroke="#7fb35a" stroke-width="2"/><circle cx="139" cy="30" r="3" fill="#7fb35a"/><circle cx="154" cy="28" r="3" fill="#7fb35a"/>'
  ][i % 4]; return `<svg class="lookf" viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">${art}</svg>`; };
/* four samples in one row: the owner's real photos first, then drawn looks */
C.samples = async (s) => { S.busyFlow = true; CTX = LOADS[s.group] ? s.group : 'general';
  const opt = (s.options || []).find(o => o[1] && o[1].length >= 3), names = opt ? opt[1].slice(0, 4).concat(LOOKS).slice(0, 4) : LOOKS, ph = (s.photos || []).slice(0, 4);
  await bot(tx('samples', { s: esc(S.lang === 'tanglish' ? s.name : s.name.toLowerCase()) }), { lo: 'Finding pretty samples…', ms: 700 });
  const w = add(el(`<div class="samples" data-swipe>${names.map((n, i) => `<button class="smp v${i}" data-n="${esc(n)}" style="--i:${i}"><span class="spic">${ph[i] ? `<img src="${esc(ph[i])}" alt="" loading="lazy">` : scene(s) + lookFrame(i) + '<em class="sk">Idea sketch</em>'}</span><small>${ph[i] ? 'Photo ' + (i + 1) : esc(n)}</small><i>${ic('heartf')}</i></button>`).join('')}</div>`));
  C.video(s);
  let look = '';
  w.onclick = e => { const b = e.target.closest('.smp'); if (!b) return; w.querySelectorAll('.smp').forEach(x => x.classList.toggle('on', x === b)); look = b.dataset.n; burst(b); };
  await sleep(500);
  await bot(tx('quoteQ'), { ms: 500 });
  chips([[tx('q'), () => { if (!inPlan(s)) addItem(s, 1, look); return SCR.quote(s); }], [tx('save'), async () => { if (!inPlan(s)) addItem(s, 1, look); await bot(tx('saved', { s: esc(itemName(s, look)) }), { ms: 400 }); chips([[tx('q'), () => SCR.quote(s)], [tx('plan'), () => go(2)], [tx('other'), () => other(s)]]); }], [tx('other'), () => other(s)]]);
};
const itemName = (s, look) => look ? `${s.name} · ${look}` : s.name;
/* price in the plan = price of one × how many. "qty" is only stored when the couple changed it; otherwise it follows the guest count */
const addItem = (s, f = 1, look = '', pick) => { const was = S.items.get(s.id); S.items.set(s.id, { name: itemName(s, look), lo: +(s.lo * f).toFixed(3), hi: +(s.hi * f).toFixed(3), unit: s.unit || '', qty: was && was.qty, f, pick, motif: s.motif, group: s.group }); syncLearn(); plus1(s.name); };
const qtyOf = (v) => v.unit ? (v.qty || V.unitQty(v.unit, S.guests)) : 1;
const itemSum = (v) => { if (V.noPrice(v)) return [0, 0]; const q = qtyOf(v); return [v.lo * q, v.hi * q]; };
/* plans saved before quantities existed kept "per plate" prices rounded to ₹0: take the right price from the catalogue */
const fixItems = () => S.items.forEach((v, id) => { if (v.unit !== undefined) return; const s = V.services.find(x => x.id === id); v.unit = s ? s.unit || '' : ''; if (v.unit) { v.lo = s.lo; v.hi = s.hi; } });
const other = (s) => isLive() ? liveAsk(`Show me something other than ${s.name}`) : (async () => { const alt = V.services.filter(x => x.group === s.group && x.id !== s.id && !x.hidden); const n = alt[Math.floor(Math.random() * alt.length)] || V.services[0]; await bot(`How about <b>${esc(n.name.toLowerCase())}</b>? ${esc(short(n.blurb))}`); C.topic(n); chips([['Something else', () => other(n)], ['See my plan', () => go(2)]]); })();
const scard = (s, i) => `<div class="scard" style="--i:${i}" data-id="${s.id}"><div class="pic" data-a="more"><button class="heart${inPlan(s) ? ' on' : ''}" aria-label="Save">${ic('heartf')}</button>${scene(s)}</div><div class="txt"><b>${s.name}</b><small>${V.priceOf(s)}</small><div class="acts"><button class="addp${inPlan(s) ? ' on' : ''}" data-a="add">${addLbl(s)}</button><button data-a="samples">Samples</button></div></div></div>`;
const bindScards = (w) => w.addEventListener('click', e => { if (e.target.closest('.playing')) return; const c = e.target.closest('[data-id]'); if (!c) return; const s = V.services.find(x => x.id === c.dataset.id); if (!s) return; if (e.target.closest('.heart') || e.target.closest('[data-a=add]')) { const h = c.querySelector('.heart'), ab = c.querySelector('[data-a=add]'); save(s, h || ab); if (ab) { ab.classList.toggle('on', inPlan(s)); ab.innerHTML = addLbl(s); } } else if (e.target.closest('[data-a=samples]')) { me('Show me samples of ' + s.name.toLowerCase()); runFlow(() => C.samples(s)); } else if (e.target.closest('[data-a=menus]')) { me(tx('menus')); runFlow(async () => { S.busyFlow = true; C.menus(); }); } else if (e.target.closest('[data-a=who]')) { me(`${tx('who')}? ${s.name}`); runFlow(async () => { S.busyFlow = true; C.who(s); }); } else if (e.target.closest('[data-a=more]')) openSvc(s); });
C.fact = (t, m = 'lotus') => add(el(`<div class="card factcard"><div class="ch">${ic('heart')}Did you know?</div><div class="cb"><span class="fi">${art(m)}</span><span>${t}</span></div></div>`));
C.funcs = () => { const w = add(el(`<div class="card"><div class="ch">${ic('flower')}Which functions are you having?</div><div class="cb"><div class="funcgrid">${V.functions.map(f => `<button data-id="${f.id}" class="${S.funcs.has(f.id) ? 'on' : ''}"><i>${art(f.motif, false)}</i>${f.name}</button>`).join('')}</div><button class="btn full sm" style="margin-top:10px" data-done>These ones ✓</button></div></div>`)); return new Promise(res => w.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) { b.classList.toggle('on'); const id = b.dataset.id; S.funcs.has(id) ? S.funcs.delete(id) : S.funcs.add(id); } if (e.target.closest('[data-done]')) { w.querySelector('[data-done]').disabled = true; w.querySelector('[data-done]').textContent = S.funcs.size + ' functions saved ✓'; res(); } })); };
C.studio = () => {
  const st = { style: 'Temple', flowers: 'Jasmine', mood: 'Royal red' };
  const w = add(el(`<div class="card studio"><div class="ch">${ic('sparkle')}Stage studio · play with your stage</div><div class="cb"><div class="stg" id="stg"></div>${['style', 'flowers', 'mood'].map(k => `<div class="lbl">${k}</div><div class="chips" data-k="${k}">${V.studio[k].map(v => `<button class="chip${st[k] === v ? ' on' : ''}">${v}</button>`).join('')}</div>`).join('')}<button class="btn full red sm" style="margin-top:12px" data-save>♥ Save this look</button></div></div>`));
  const draw = () => {
    const mood = { 'Royal red': ['#5b0e23', '#a3122a', '#e8c874'], 'Soft pastel': ['#f7d6dc', '#fbe9ec', '#c9a24a'], 'Golden glow': ['#3d2a17', '#8a6418', '#ffe7a3'] }[st.mood];
    const fc = { Marigold: '#f2a516', Rose: '#e88fa0', Jasmine: '#fffdf6', Orchid: '#b07cc6' }[st.flowers];
    const s = w.querySelector('.stg'); s.style.background = `linear-gradient(180deg,${mood[0]},${mood[1]})`;
    const top = st.style === 'Temple' ? `<path d="M60 70 L100 25 L140 70 Z" fill="none" stroke="${mood[2]}" stroke-width="2.5"/><path d="M75 70 L100 42 L125 70" fill="none" stroke="${mood[2]}" stroke-width="1.5"/>` : st.style === 'Arch' ? `<path d="M50 140 V80 a50 50 0 0 1 100 0 V140" fill="none" stroke="${mood[2]}" stroke-width="3"/>` : st.style === 'Canopy' ? `<path d="M30 60 Q100 20 170 60" fill="none" stroke="${mood[2]}" stroke-width="3"/><path d="M30 60 V140 M170 60 V140" stroke="${mood[2]}" stroke-width="3"/>` : `<rect x="40" y="40" width="120" height="100" rx="8" fill="none" stroke="${mood[2]}" stroke-width="2"/>`;
    let fl = ''; for (let i = 0; i < 22; i++) { const a = i / 21; const x = 30 + a * 140, y = st.style === 'Arch' ? 80 - Math.sin(a * Math.PI) * 48 + 8 : st.style === 'Floral wall' ? 45 + (i % 5) * 20 : 62 + Math.sin(a * Math.PI) * 8; fl += `<circle cx="${(st.style === 'Floral wall' ? 50 + (i * 23) % 100 : x).toFixed(1)}" cy="${y.toFixed(1)}" r="${4 + (i % 3)}" fill="${fc}" style="animation:pop .4s ${i * 25}ms both;transform-box:fill-box;transform-origin:center"/>`; }
    const lamps = [40, 160].map(x => `<path d="M${x} 150 v-14" stroke="${mood[2]}" stroke-width="2"/><circle cx="${x}" cy="132" r="4" fill="#ffd46b"><animate attributeName="r" values="3;5;3" dur="1.6s" repeatCount="indefinite"/></circle>`).join('');
    s.innerHTML = `<svg viewBox="0 0 200 180" preserveAspectRatio="xMidYMid meet">${top}${fl}<rect x="20" y="150" width="160" height="12" rx="2" fill="${mood[2]}" opacity=".5"/><rect x="82" y="124" width="36" height="26" rx="6" fill="none" stroke="${mood[2]}" stroke-width="2"/>${lamps}</svg><span class="pr"></span>`;
    const lo = V.studio.base[st.style] + V.studio.fl[st.flowers] + V.studio.md[st.mood];
    s.querySelector('.pr').textContent = `${k(lo)} to ${k(Math.round(lo * 1.7))}`;
  };
  draw();
  w.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { const g = b.parentElement; g.querySelectorAll('.chip').forEach(c => c.classList.remove('on')); b.classList.add('on'); st[g.dataset.k] = b.textContent; draw(); }
    const sv = e.target.closest('[data-save]'); if (sv) { const s = V.svc('Stage decoration'); const lo = V.studio.base[st.style] + V.studio.fl[st.flowers] + V.studio.md[st.mood]; S.items.set(s.id, { name: `${st.style} stage, ${st.flowers.toLowerCase()}`, lo, hi: Math.round(lo * 1.7), motif: 'stage', group: s.group }); burst(sv); fly(sv); sv.textContent = 'Saved to My plan ✓'; plus1('Your stage'); } });
  return w;
};
C.about = () => {
  const w = add(el(`<div class="card about"><div class="ch">${ic('heart')}Help me shape your plan</div><div class="cb"><div style="display:flex;gap:12px;align-items:center;margin-bottom:10px"><div class="ring"><svg viewBox="0 0 66 66" width="66" height="66"><circle class="bg" cx="33" cy="33" r="28"/><circle class="fg" cx="33" cy="33" r="28" stroke-dasharray="176" stroke-dashoffset="176"/></svg><b>0%</b></div><small style="color:var(--mute);font-size:13px">Three taps and I can show you much better options. Every row has skip.</small></div>
  ${[['guests', 'Guests', ['Under 300', '300 to 600', '600+']], ['budget', 'Total budget', BUDGETS.map(x => x[0])], ['decides', 'Who decides', ['Us', 'Parents with us', 'Parents']]].map(([k2, l, o]) => `<div class="q"><small>${l}</small><div class="chips" data-k="${k2}">${o.map(x => `<button class="chip">${x}</button>`).join('')}<button class="chip" style="opacity:.6">skip</button></div></div>`).join('')}</div></div>`));
  const ring = () => { const p = readiness(); w.querySelector('.fg').style.strokeDashoffset = 176 - 176 * p / 100; w.querySelector('.ring b').textContent = p + '%'; };
  setTimeout(ring, 200);
  return new Promise(res => w.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; const g = b.parentElement; g.querySelectorAll('.chip').forEach(c => c.classList.remove('on')); b.classList.add('on'); S.about[g.dataset.k] = b.textContent; const bb = BUDGETS.find(x => x[0] === b.textContent); if (g.dataset.k === 'budget' && bb) { S.budget = { label: bb[0], max: bb[1] }; saveProfile({ budget: bb[0] }); plus1('Budget'); } ring(); if (Object.keys(S.about).length >= 3) res(); }));
};
/* meeting days that fit the wedding: before the big day, on the owner's meeting days */
const fitDays = (md) => { const t = new Date(), wd = S.date ? new Date(S.date[3] + 'T00:00:00') : null, lim = wd ? Math.min(45, Math.round((wd - t) / 864e5) - 1) : 21, out = [];
  const day = (k) => { const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + k), w = d.toLocaleDateString('en-US', { weekday: 'short' }); return { w, label: w + ' ' + d.getDate(), iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, long: d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' }) }; };
  for (let k = 1; k <= lim && out.length < 6; k++) { const d = day(k); if (md.includes(d.w)) out.push(d); }
  if (out.length < 2) { out.length = 0; for (let k = 1; k <= Math.max(lim, 3) && out.length < 6; k++) out.push(day(k)); }
  return out; };
/* a number we can really call: 10 digits starting 6 to 9 for India, or a full number with + for relatives abroad */
const okPhone = (t) => { const d = String(t).replace(/\D/g, ''); if (/(\d)\1{8}/.test(d)) return false; if (/^\s*(\+|00[1-9])/.test(t) && !/^(00)?91/.test(d)) return d.length >= 10 && d.length <= 15; return /^(0|91|0091)?[6-9]\d{9}$/.test(d); };
/* say what is wrong right under the box, not in a pop-up that fades */
const fieldErr = (input, msg) => { const n = input.nextElementSibling; if (n && n.classList.contains('ferr')) n.remove(); input.classList.toggle('bad', !!msg); if (!msg) return; input.after(el(`<small class="ferr" role="alert">${msg}</small>`)); input.focus(); input.oninput = () => { fieldErr(input); input.oninput = null; }; };
const checkWho = (ni, pi) => { if (!ni.value.trim()) { fieldErr(ni, 'Please type your name'); return false; } if (!okPhone(pi.value)) { fieldErr(pi, 'Please check the number. It should have 10 digits, like 98765 43210'); return false; } return true; };
/* under every form that asks for a name and number: who sees it, why, and the full policy (new tab, so the form stays filled) */
const privacy = (why) => `<small class="privacy">${ic('info')}<span>The Vivaha team will see your name and number and use them ${why}. We may share them with wedding vendors who can help you. We never sell them. <a href="privacy.html" target="_blank" rel="noopener">Privacy policy</a></span></small>`;
C.book = () => {
  const vd = V.vendor, md = vd.meetDays && vd.meetDays.length ? vd.meetDays : ['Sat'];
  const DAYS = fitDays(md), days = DAYS.map(d => d.label);
  const slots = vd.meetSlots && vd.meetSlots.length ? vd.meetSlots : ['4 PM'], places = vd.meetPlaces && vd.meetPlaces.length ? vd.meetPlaces : ['Studio'], si = Math.min(1, slots.length - 1);
  const w = add(el(`<div class="card book"><div class="ch">${ic('calendar')}${S.booked ? 'Pick a new time' : 'Free meeting with the Vivaha team'}</div><div class="cb"><div class="bform"><div class="days">${days.map((d, i) => `<button class="${i === 0 ? 'on' : ''}">${d.split(' ')[0]}<b>${d.split(' ')[1]}</b></button>`).join('')}</div>
  ${S.date && S.days < 14 ? '<small class="soon">Your wedding is close, so these are the earliest slots.</small>' : ''}
  <div class="lbl" style="font-size:11px;color:var(--goldt);text-transform:uppercase;letter-spacing:1.2px;margin:10px 0 6px">Time</div>
  <div class="chips" data-k="time">${slots.map((t, i) => `<button class="chip${i === si ? ' on' : ''}">${esc(t)}</button>`).join('')}</div>
  <div class="lbl2">Where</div><div class="chips" data-k="place">${places.map((t, i) => `<button class="chip${i === 0 ? ' on' : ''}">${esc(t)}</button>`).join('')}</div>
  <input placeholder="Your name" value="${esc(S.name)}" autocomplete="name"><input placeholder="WhatsApp number" value="${esc(S.phone)}" inputmode="tel" autocomplete="tel">
  ${privacy('to confirm this meeting and remind you about it')}
  <button class="btn full red" style="margin-top:10px" data-ok>Continue</button></div><div class="bcheck" hidden></div></div></div>`));
  const sel = { day: days[0], time: slots[si], place: places[0] };
  /* times that are already booked are greyed out, so two couples never get the same slot */
  let taken = [];
  const markTaken = () => { const iso = (DAYS.find(x => x.label === sel.day) || DAYS[0]).iso, busy = new Set(taken.filter(x => x.day === iso).map(x => x.time)), g = w.querySelector('[data-k="time"]');
    g.querySelectorAll('.chip').forEach(c => { const off = busy.has(c.textContent); c.disabled = off; c.classList.toggle('taken', off); c.title = off ? 'Already booked' : ''; if (off && c.classList.contains('on')) c.classList.remove('on'); });
    if (!g.querySelector('.chip.on')) { const free = g.querySelector('.chip:not(:disabled)'); if (free) { free.classList.add('on'); sel.time = free.textContent; } else sel.time = ''; }
    let n = w.querySelector('.dayfull'); if (!sel.time) { if (!n) { n = el('<small class="soon dayfull">This day is full. Please pick another day.</small>'); g.after(n); } } else if (n) n.remove(); };
  const loadTaken = () => isLive() ? API.call('/slots?from=' + DAYS[0].iso).then(r => { taken = r.taken || []; markTaken(); }).catch(() => {}) : Promise.resolve();
  loadTaken();
  return new Promise(res => w.addEventListener('click', e => {
    const d = e.target.closest('.days button'); if (d) { w.querySelectorAll('.days button').forEach(x => x.classList.remove('on')); d.classList.add('on'); sel.day = d.textContent.replace(/(\D+)(\d+)/, '$1 $2'); markTaken(); }
    const c = e.target.closest('.bform .chip'); if (c && !c.disabled) { const g = c.parentElement; g.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); c.classList.add('on'); sel[g.dataset.k] = c.textContent; }
    const [ni, pi] = w.querySelectorAll('input'), dd = DAYS.find(x => x.label === sel.day) || DAYS[0], chk = w.querySelector('.bcheck'), form = w.querySelector('.bform');
    if (e.target.closest('[data-ok]')) {
      const name = ni.value.trim().replace(/\s+/g, ' '), phone = pi.value.trim();
      if (!checkWho(ni, pi)) return;
      if (!sel.time) { toast('Please pick a day with a free time'); return; }
      sel.name = name.charAt(0).toUpperCase() + name.slice(1); sel.phone = phone;
      /* one look before saving, to catch typos */
      chk.innerHTML = `<p class="cq">Please check, is this right?</p><div class="crow"><small>Name</small><b>${esc(sel.name)}</b></div><div class="crow"><small>WhatsApp</small><b>${esc(phone)}</b></div><div class="crow"><small>When</small><b>${esc(dd.long)}, ${esc(sel.time)}</b></div><div class="crow"><small>Where</small><b>${esc(sel.place)}</b></div><div style="display:flex;gap:8px;margin-top:12px"><button class="btn ghost" data-edit>Edit</button><button class="btn red full" data-yes>Looks good, book it</button></div>`;
      form.hidden = true; chk.hidden = false; return;
    }
    if (e.target.closest('[data-edit]')) { form.hidden = false; chk.hidden = true; return; }
    const y = e.target.closest('[data-yes]'); if (y) { if (y.disabled) return; y.disabled = true; y.textContent = 'Booking…';
      const done = () => { LV.meetAt = Date.now(); y.textContent = 'Booked ✓'; S.booked = { day: sel.day, iso: dd.iso, time: sel.time, place: sel.place, name: sel.name, long: dd.long }; if (sel.name !== S.name) { S.name = sel.name; updateHeader(); } S.phone = sel.phone; burst(y); w.remove(); plus1('Meeting'); res(); }; // the keepsake card takes its place
      if (!isLive()) return done();
      API.call('/book', { method: 'POST', body: { lead: LV.lead, name: sel.name, phone: sel.phone, day: dd.iso, time: sel.time, place: sel.place } }).then(done).catch(er => { y.disabled = false; y.textContent = 'Looks good, book it';
        if (er.status === 409) { toast('Someone just booked that time. Please pick another one.'); form.hidden = false; chk.hidden = true; loadTaken(); }
        else toast(er.status === 429 ? 'Too many tries. Please wait a few minutes.' : 'Could not book right now. Please try again.'); });
    }
  }));
};
C.keep = () => { const b = S.booked || { day: 'Sat 13', time: '4 PM', place: 'Studio', name: S.name || 'You', long: 'Saturday, 13 Dec' }; confetti(); return add(el(`<div class="card keep"><small>Your free wedding consultation</small><h3>${esc(b.name)}</h3><div class="orn">✦ ✿ ✦</div><p>with the Vivaha team</p><div class="when">${b.long || b.day} · ${b.time}</div><p>${esc(b.place)}${S.items.size ? ` · we’ll go through your ${S.items.size} saved idea${S.items.size > 1 ? 's' : ''}` : ''}</p></div>`)); };
/* share: a real read-only link of the plan, sent through WhatsApp */
const b64 = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const shareURL = () => { const base = location.href.split(/[?#]/)[0].replace(/[^/]*$/, ''); return base + 'plan.html#' + b64({ n: S.name, d: S.date ? S.date[3] : '', m: S.month, h: S.hall ? S.hall.name : '', b: S.budget ? S.budget.label : '', f: [...S.funcs].map(id => (V.functions.find(f => f.id === id) || {}).name).filter(Boolean), g: S.guests || '', i: [...S.items.values()].map(v => [v.unit ? `${v.name} × ${qtyOf(v)}` : v.name, ...itemSum(v)]), x: V.vendor.showPrices === false ? 1 : 0 }); };
const planTotal = () => [...S.items.values()].map(itemSum).reduce(([a, b], [x, y]) => [a + x * 1000, b + y * 1000], [0, 0]);
C.share = () => { const [lo, hi] = planTotal(), url = shareURL(), msg = `${S.name ? S.name + '’s' : 'Our'} wedding plan on Vivaha 💛 ${url}`;
  const w = add(el(`<div class="card share"><div class="ch">${ic('users')}Share with family</div><div class="cb"><b style="font-family:var(--serif);font-size:20px;color:var(--head)">${esc(S.name || 'Your')}${S.name ? '’s' : ''} wedding plan</b><div class="sline">${S.date ? S.date[0] : S.month ? 'Around ' + esc(S.month) : 'Date not fixed'} · ${S.hall ? esc(S.hall.name) : 'Mahal not set'}</div><div class="sline">${S.items.size} saved idea${S.items.size === 1 ? '' : 's'}${S.funcs.size ? ' · ' + S.funcs.size + ' function' + (S.funcs.size > 1 ? 's' : '') : ''}${S.items.size && V.vendor.showPrices !== false ? ' · ' + money(lo) + ' to ' + money(hi) : ''}</div><small class="privacy">${ic('info')}They can see the plan, but can’t change it.</small><div class="tacts"><a class="btn sm wa" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${ic('wa')} Share on WhatsApp</a><button class="btn sm ghost" data-copy>Copy link</button></div></div></div>`));
  w.querySelector('[data-copy]').onclick = e => { navigator.clipboard?.writeText(url).catch(() => {}); e.target.textContent = 'Link copied ✓'; };
  w.querySelector('.wa').addEventListener('click', () => saveProfile({ event: 'Shared the plan with family' }));
  return w; };
/* chat with a real person: a few taps, then the team calls or WhatsApps */
C.person = () => new Promise(res => { const sel = { need: '', prefer: 'WhatsApp' };
  const w = add(el(`<div class="card book person"><div class="ch">${ic('users')}Talk to the Vivaha team</div><div class="cb"><input placeholder="Your name" value="${esc(S.name)}" autocomplete="name"><input placeholder="WhatsApp number" value="${esc(S.phone)}" inputmode="tel" autocomplete="tel">
  <div class="lbl2">What do you need help with? <i>(optional)</i></div><div class="chips" data-k="need">${['Choosing services', 'Budget and prices', 'Booking a meeting', 'Something else'].map(x => `<button class="chip">${x}</button>`).join('')}</div>
  <div class="lbl2">How should we reach you?</div><div class="chips" data-k="prefer">${['Call', 'WhatsApp', 'Either'].map(x => `<button class="chip${x === sel.prefer ? ' on' : ''}">${x}</button>`).join('')}</div>
  ${privacy('to call or message you about your wedding')}<button class="btn full red" style="margin-top:10px" data-ok>Send to the Vivaha team</button></div></div>`));
  w.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { const g = c.parentElement; g.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); c.classList.add('on'); sel[g.dataset.k] = c.textContent; }
    const b = e.target.closest('[data-ok]'); if (!b || b.disabled) return; const [ni, pi] = w.querySelectorAll('input'), name = ni.value.trim().replace(/\s+/g, ' '), phone = pi.value.trim();
    if (!checkWho(ni, pi)) return;
    b.disabled = true; b.textContent = 'Sent ✓'; S.name = S.name || name; if (!S.phone) { S.phone = phone; plus1('WhatsApp number'); } S.phone = phone; updateHeader(); persist(); res({ ...sel, name, phone }); }); });
C.quote = () => { const w = add(el(`<div class="card quote"><div class="ch">${ic('sparkle')}Your quote</div><div class="cb">${[['Temple stage, jasmine', 85000], ['Entrance arch', 30000], ['Reception lights', 30000]].map(x => `<div class="li"><span>${x[0]}</span><b>${money(x[1])}</b></div>`).join('')}<div class="tot"><span>Total</span><span data-n>₹0</span></div><button class="btn full red" data-ok>Confirm booking ♡</button></div></div>`)); countUp(w.querySelector('[data-n]'), 145000, 1100); return new Promise(res => w.querySelector('[data-ok]').onclick = e => { e.target.textContent = 'Confirmed! ✓'; burst(e.target); confetti(); res(); }); };
C.rating = () => { const w = add(el(`<div class="card"><div class="ch">${ic('sparkle')}How was your meeting?</div><div class="cb"><div class="stars">${[1, 2, 3, 4, 5].map(i => `<button data-s="${i}">★</button>`).join('')}</div></div></div>`)); return new Promise(res => w.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const n = +b.dataset.s; w.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('on', +x.dataset.s <= n)); burst(b); setTimeout(() => res(n), 400); })); };
C.compare = (rows) => add(el(`<div class="card"><div class="ch">${ic('sparkle')}Side by side</div><div class="cb" style="font-size:13px">${rows.map((r, i) => `<div style="display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:6px;padding:7px 0;border-bottom:1px dashed var(--line);${i === 0 ? 'font-weight:600;color:var(--goldt)' : ''}">${r.map(c => `<span>${c}</span>`).join('')}</div>`).join('')}</div></div>`));

/* ---------- saving ---------- */
const save = (s, node) => {
  if (S.items.has(s.id)) { node && node.classList.remove('on'); removeItem(s.id); return; }
  if (node) { node.classList.add('on'); burst(node); fly(node); }
  addItem(s);
};
/* how much of the wedding is sorted: 4 facts, the 9 kinds of service, and a meeting */
const groupState = (g) => S.sorted.has(g.id) ? 'done' : [...S.items].some(([id, v]) => (v.group || (svcById(id) || {}).group) === g.id) ? 'saved' : '';
const readiness = () => { let p = 0; if (S.date) p += 6; else if (S.month) p += 3; if (S.hall) p += 6; if (S.guests) p += 4; if (S.budget) p += 4; if (S.booked) p += 8; V.groups.forEach(g => { p += (groupState(g) ? 72 : 0) / V.groups.length; }); return Math.min(100, Math.round(p)); };

/* ---------- scripts ---------- */
const SCR = {};
const QC = [['grid', 'Explore all services', 'food, photos, decor, makeup and more', 'Show me all the services', 'explore'], ['learn', 'Explain the functions', 'from engagement to reception', 'Explain the wedding functions', 'learnfun'], ['rupee', 'What will it cost?', 'simple ranges for everything', 'What will my wedding cost?', 'cost'], ['sparkle', 'What’s trending now', 'across every service', 'What’s trending in weddings right now?', 'trends']];
const askLive = (t, key) => isLive() && !['explore', 'learnfun', 'cost'].includes(key) ? () => liveAsk(t) : SCR[key];
const GIC = { decor: 'stage', flowers: 'flower', photo: 'camera', beauty: 'sparkle', food: 'food', music: 'music', rituals: 'lotus', invites: 'quote', guests: 'users' };
/* all 9 kinds of service, side by side: none comes first by default */
SCR.explore = async () => { CTX = 'learn';
  await bot('Here’s everything a wedding needs. Pick one and I’ll explain it simply 💬', { ms: 500 });
  const w = add(el(`<div class="card gpick"><div class="cb">${V.groups.map((g, i) => `<button data-g="${g.id}" style="--i:${i}">${ic(GIC[g.id] || 'flower')}<b>${esc(g.name)}</b></button>`).join('')}</div></div>`));
  w.onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; const g = V.groups.find(x => x.id === b.dataset.g); me(g.name); runFlow(isLive() ? () => liveAsk(`Explain ${g.name.toLowerCase()} and what's trending`) : () => SCR.group(g)); };
};
SCR.group = async (g) => { CTX = LOADS[g.id] ? g.id : 'general';
  const list = V.services.filter(x => x.group === g.id);
  await bot(`<b>${esc(g.name)}</b>: ${esc(short(g.good || list.map(x => x.name).slice(0, 3).join(', ') + ' and more.'))}`, { ms: 600 });
  C.svc(list.slice(0, 4));
  chips([['Explore another service', 'explore'], ['See all in Learn', () => { go(1); setLearn('services', g.id); }], ['Talk to a real person', 'person']]);
};
SCR.trends = async () => { CTX = 'general';
  await bot('A few things couples love right now, across every part of the wedding ✨', { lo: 'Looking at this season’s weddings…' });
  C.svc(['Candid photography', 'Live food counters', 'Ceiling and drape decor', 'Nadaswaram and thavil'].map(n => V.svc(n)).filter(Boolean));
  chips([['Explore all services', 'explore'], ['What will it cost?', 'cost'], ['Talk to a real person', 'person']]);
};
const exploreCards = () => { const qc = add(el(`<div class="qcards" data-swipe>${QC.map((q, i) => `<button class="qcard" data-i="${i}" style="--i:${i}">${ic(q[0])}<span><b>${q[1]}</b><small>${q[2]}</small></span></button>`).join('')}</div>`)); qc.onclick = e => { const b = e.target.closest('.qcard'); if (!b) return; const q = QC[+b.dataset.i]; qc._hint && qc._hint.remove(); qc.remove(); me(q[3]); runFlow(askLive(q[3], q[4])); }; };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dateFromISO = (iso) => { const d = new Date(iso + 'T00:00:00'), t = new Date(); t.setHours(0, 0, 0, 0); return [`${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`, Math.max(0, Math.round((d - t) / 864e5)), d.toLocaleDateString('en-US', { weekday: 'short' }), iso]; };
const isoOf = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const todayISO = () => { const t = new Date(); return isoOf(t.getFullYear(), t.getMonth() + 1, t.getDate()); };
/* "22 aug 2027", "22/8/2027", "aug 22" -> a date; "august" -> a month */
const readDate = (t) => { const s = t.toLowerCase(), now = new Date(), mi = MON.findIndex(m => new RegExp('\\b' + m.toLowerCase() + '[a-z]*\\b').test(s)), yr = +(s.match(/\b(20\d\d)\b/) || [])[1] || 0; let d = 0, m = mi + 1, y = yr;
  const num = s.match(/\b(\d{1,2})[/.-](\d{1,2})[/.-](20\d\d)\b/); if (num) { d = +num[1]; m = +num[2]; y = +num[3]; } else if (mi >= 0) d = +(s.replace(/20\d\d/, '').match(/\b(\d{1,2})/) || [])[1] || 0; else return null;
  if (m < 1 || m > 12) return null; if (!y) { y = now.getFullYear(); if (isoOf(y, m, d || 28) < todayISO()) y++; }
  if (!d) return { month: `${MON[m - 1]} ${y}` }; const iso = isoOf(y, m, d); return new Date(iso + 'T00:00:00').getDate() === d && iso >= todayISO() ? { iso } : null; };
const setHall = (name) => { const n = name.trim().replace(/\s+/g, ' '); S.hall = V.halls.find(h => h.name.toLowerCase() === n.toLowerCase()) || { name: n, area: '', cap: '', stage: '', note: '' }; S.hallAsked = true; saveProfile({ hall: S.hall.name }); };
const hallChips = (list) => list.slice(0, 5).map(h => `<button class="chip hallc" data-hn="${esc(h.name)}">${ic('pin')}<span>${esc(h.name)}${V.hallPlace(h) ? `<small>${esc(V.hallPlace(h))}</small>` : ''}</span></button>`).join('');
const hallPick = (list) => `<div class="hallbox"><input class="hallin" maxlength="60" placeholder="Type your mahal’s name" autocomplete="off" value="${esc(S.hall ? S.hall.name : '')}"><div class="hsug">${hallChips(list)}</div></div>`;
/* as they type, the mahals that match, with the place, so two with the same name are easy to tell apart */
document.addEventListener('input', e => { if (e.target.classList?.contains('hallin')) e.target.parentElement.querySelector('.hsug').innerHTML = hallChips(V.searchHalls(e.target.value, V.halls)); });
/* one small card, three questions, one at a time in the same place. Back and Skip always there; typing in the chat box works too */
C.setup = () => new Promise(res => {
  const Q = [!S.name && 'name', !S.date && !S.month && !S.dateAsked && 'date', !S.hall && !S.hallAsked && 'hall'].filter(Boolean); if (!Q.length) return res();
  const w = add(el('<div class="card setup"></div>')); let i = 0;
  const T = { name: ['What’s your first name?', 'So I know what to call you'], date: ['When is the wedding?', 'Pick the date, or just the month'], hall: ['Where is it?', 'Type your mahal’s name, or tap one'] };
  const next = () => { persist(); updateHeader(); bumpBadge(); if (++i < Q.length) draw(); else { S.setup = null; w.remove(); res(); } };
  const saveName = (v) => { const n = v.trim().split(/\s+/)[0]; if (!n) return false; S.name = n.charAt(0).toUpperCase() + n.slice(1); saveProfile({ name: S.name }); return true; };
  const saveDate = (d) => { S.dateAsked = true; if (d.iso) { S.date = dateFromISO(d.iso); S.days = S.date[1]; S.month = ''; saveProfile({ wedding_date: d.iso }); } else { S.date = null; S.month = d.month; saveProfile({ wedding_date: '', profile: { month: d.month } }); } };
  const take = (q, t) => { if (q === 'name') return t.split(/\s+/).length <= 3 && /^[\p{L}\p{M}.\s'’]+$/u.test(t) && saveName(t); if (q === 'date') { const d = readDate(t); if (!d) return false; saveDate(d); return true; } if (t.split(/\s+/).length > 6) return false; setHall(t); return true; };
  const draw = () => { const q = Q[i];
    w.innerHTML = `<div class="setbar">${Q.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div><div class="cb"><h3>${T[q][0]}</h3><p>${T[q][1]}</p>
      ${q === 'name' ? '<input id="nmIn" maxlength="40" autocomplete="given-name" placeholder="Your first name">' : q === 'date' ? `<input type="date" id="dtIn" min="${todayISO()}" value="${S.date ? S.date[3] : ''}" aria-label="Wedding date"><div class="or">or just the month</div><div class="mrow1">${MONTHS().map(m => `<button class="chip${S.month === m ? ' on' : ''}" data-m="${m}">${m}</button>`).join('')}</div>` : hallPick(V.halls.slice(0, 5))}
      <div class="setfoot">${i ? '<button class="linkb" data-bk>Back</button>' : ''}<button class="linkb" data-nf>${{ name: 'Skip', date: 'Not fixed yet', hall: 'Not booked yet' }[q]}</button><button class="btn red" data-ok>${i === Q.length - 1 ? 'Done' : 'Next'}</button></div></div>`;
    const inp = w.querySelector('input'); if (q !== 'date' && matchMedia('(pointer:fine)').matches) setTimeout(() => inp.focus({ preventScroll: true }), 200);
    inp.onkeydown = e => { if (e.key === 'Enter') w.querySelector('[data-ok]').click(); }; scrollDown(); };
  w.onclick = e => { const q = Q[i], inp = w.querySelector('input'), m = e.target.closest('[data-m]'), h = e.target.closest('[data-hn]');
    if (m) { saveDate({ month: m.dataset.m }); return next(); }
    if (h) { setHall(h.dataset.hn); return next(); }
    if (e.target.closest('[data-bk]')) { i--; return draw(); }
    if (e.target.closest('[data-nf]')) { if (q === 'date') S.dateAsked = true; if (q === 'hall') S.hallAsked = true; return next(); }
    if (e.target.closest('[data-ok]')) { const v = inp.value.trim(); if (!v) return q === 'date' && inp.showPicker ? (inp.focus(), inp.showPicker()) : fieldErr(inp, q === 'date' ? 'Pick a date, or tap a month below' : 'Type it here, or tap the grey button to skip'); if (q === 'name') saveName(v); if (q === 'date') { if (v < todayISO()) return fieldErr(inp, 'That date has passed. Please check the year'); saveDate({ iso: v }); } if (q === 'hall') setHall(v); next(); } };
  /* they typed in the chat box instead: use it if it answers the question, otherwise let the chat answer and put the card away */
  S.setup = (t) => { if (/[?]|^(what|how|when|where|which|who|show|can|do|is|tell|i want|enna|epdi|evlo|yaaru|enga)\b/i.test(t) || !take(Q[i], t)) { S.setup = null; w.remove(); return false; } me(t); next(); return true; };
  draw();
});
/* the last messages from this device, shown again on return */
const oldChat = () => { let a = []; try { a = JSON.parse(localStorage.getItem(LOG) || '[]'); } catch (e) {} if (!a.length) return;
  add(el(`<div class="old"><div class="day">Earlier</div>${a.map(([r, t]) => `<div class="msg ${r === 'm' ? 'me' : r === 't' ? 'team' : 'bot'}">${esc(t)}</div>`).join('')}<div class="day">Today</div></div>`)); };
const MONTHS = () => { const t = new Date(), out = []; for (let k = 0; k <= 17; k++) { const d = new Date(t.getFullYear(), t.getMonth() + k, 1); out.push(`${MON[d.getMonth()]} ${d.getFullYear()}`); } return out; };
SCR.welcome = async () => { CTX = 'general';
  chat.innerHTML = ''; S.setup = null;
  const back = !!S.name || !!S.dateAsked, first = !back;
  oldChat();
  LV.shown = true; startPoll();
  if (S.name && back) await bot(tx('back', { n: esc(S.name) }), { ms: 400 });
  if (first) { S.onboard = true; await bot(tx('hi'), { lo: 'Getting ready…', ms: 500 }); }
  if (first || (!S.date && !S.month && !S.dateAsked) || (!S.hall && !S.hallAsked)) { await C.setup(); S.onboard = false;
    if (S.date) C.date();
    await bot(tx('ready', { n: S.name ? ', ' + esc(S.name) : '' }) + ' ' + (S.date ? tx(S.days < 30 ? 'soon' : S.days < 120 ? 'mid' : 'far', { d: S.days }) : S.month ? tx('monthOk', { m: S.month }) : ''), { ms: 600 }); }
  S.onboard = false;
  await bot(tx(back ? 'exploreBack' : 'explore'), { ms: 500 });
  exploreCards();
};

SCR.decor = async () => { CTX = 'decor';
  await bot(`For ${S.hall ? S.hall.name : 'your hall'}, these four look stunning. Tap ♥ to save any you love.`, { lo: 'Picking pretty ideas…' });
  C.svc(['Stage decoration', 'Entrance arch', 'Welcome name board', 'Fresh flower decor', 'Swing (oonjal)', 'Couple entry']);
  await sleep(1000);
  C.fact('Stage decor shows up in almost every wedding photo. If you splurge on one thing, make it the stage.', 'stage');
  chips([['✦ Design my own stage', 'studio'], ['🌼 Haldi and mehendi ideas', 'haldi'], ['₹ How much for all this?', 'cost'], ['📅 Book a meeting', 'book']]);
};
SCR.functions = async () => { CTX = 'learn';
  await bot('Tap every function you’re planning. Even small ones like nalangu count! ✿');
  await C.funcs();
  const n = S.funcs.size; if (n) plus1(n + ' functions');
  await bot(n ? `Semma! <b>${n} functions</b>. I added them to My plan, with a checklist for each.` : 'No problem, we can choose later. Nothing is fixed here.');
  if (S.funcs.has('haldi') || S.funcs.has('mehendi')) C.fact('Haldi and mehendi can share one setup if they’re on the same day. It saves about 30 percent on decor.', 'marigold');
  chips([['✿ Decoration ideas', 'decor'], ['✦ Design my stage', 'studio'], ['♡ Help me shape my plan', 'about']]);
};
SCR.smallstage = async () => { CTX = 'decor';
  await bot('Honestly? No! 💛 Don’t worry ma. A small stage looks cheap only when it’s empty.', { lo: 'Thinking about your hall…' });
  await bot(`Three tricks: go <b>tall</b> instead of wide, use <b>layered flowers</b>, and add <b>warm lights</b> behind. If your mahal has a high ceiling, height works beautifully.`);
  C.svc(['Stage decoration', 'Lighting and fairy lights', 'Ceiling and drape decor']);
  await sleep(700);
  C.fact('9 brides asked this same question this week. You’re not alone! 🫶', 'heart');
  chips([['✦ Try it in the stage studio', 'studio'], ['₹ What does a stage cost?', 'cost']]);
};
SCR.studio = async () => { CTX = 'decor';
  await bot('Welcome to your stage studio! Tap a style, flowers and a mood. The price moves with you. ✨', { lo: 'Setting up the studio…' });
  C.studio();
  await sleep(500);
  chips([['♡ Help me shape my plan', 'about'], ['📅 Show me real samples', 'book']]);
};
const COST = { decor: 'Stage decoration', flowers: 'Wedding garlands', photo: 'Traditional photography', beauty: 'Bridal makeup', food: 'Catering', music: 'Nadaswaram', rituals: 'Priest', invites: 'Printed invitations', guests: 'Mahal and venue' };
SCR.cost = async () => { CTX = 'cost'; S.busyFlow = true;
  if (!S.guests) {
    await bot('The guest count changes the cost the most. Roughly how many people will come?', { ms: 500 });
    const w = add(el(`<div class="card ask1"><div class="cb"><div class="bpick">${GUESTS.map(([l], i) => `<button class="chip" data-i="${i}">${l}</button>`).join('')}</div><button class="linkb" data-nf>Not sure, show me for ${V.GUESTS}</button></div></div>`));
    const g = await new Promise(res => w.onclick = e => { const b = e.target.closest('[data-i]'); if (b) res(GUESTS[+b.dataset.i]); if (e.target.closest('[data-nf]')) res(0); }); w.remove();
    if (g) { me(g[0]); setGuests(g[1]); plus1('Guests'); } else me('Not sure yet');
  }
  const n = S.guests || V.GUESTS, rows = V.groups.map(g => { const s = V.svc(COST[g.id] || '§') || V.services.find(x => x.group === g.id); if (!s) return null; const q = V.unitQty(s.unit, n); return [s, s.lo * q, s.hi * q]; }).filter(Boolean), sum = (i) => rows.reduce((a, r) => a + r[i], 0);
  await bot(`Here is what the main parts usually cost for about <b>${n.toLocaleString('en-IN')} guests</b>. Tap any row to learn more.`, { lo: 'Adding up typical prices…', ms: 600 });
  const c = add(el(`<div class="card costs"><div class="cb"><div class="crw hd"><span></span><small>Simple</small><small>Grand</small></div>${rows.map(([s, lo, hi]) => `<button class="crw" data-id="${s.id}"><span>${ic(GIC[s.group] || 'flower')}${esc(s.name.replace(/\s*\(.*\)/, ''))}</span><b>${k(lo)}</b><b>${k(hi)}</b></button>`).join('')}<div class="crw sum"><span>Together</span><b>${k(sum(1))}</b><b>${k(sum(2))}</b></div></div></div>`));
  c.onclick = e => { const b = e.target.closest('[data-id]'); if (b) openSvc(svcById(b.dataset.id)); };
  await sleep(500);
  await bot('These are usual market ranges. Save the ones you want and My plan adds them up. The exact price comes at a free meeting.', { ms: 500 });
  chips([['Explore all services', 'explore'], ['Book a free meeting', 'book'], ['See my plan', () => go(2)]]);
};
SCR.about = async () => { CTX = 'memory';
  await bot('Three tiny questions, then I can show much better ideas. Skip anything you like ♡');
  await C.about();
  await bot(`Got it! I’ll pick ideas that fit. Your plan is <b>${readiness()}% ready</b>.`);
  chips([['👨‍👩‍👧 Share with Amma & Appa', 'share'], ['📅 Book a meeting', 'book']]);
};
SCR.share = async () => { CTX = 'memory';
  await bot('Here’s a link to your plan. Family can open it on any phone 💛', { ms: 500 });
  C.share();
  chips([['See my plan', () => go(2)], ['Book a meeting', 'book'], ['Explore more', 'explore']]);
};
const booked = async () => { ev(`Meeting booked · ${S.booked.long || S.booked.day}, ${S.booked.time} · ${S.booked.place}`); await sleep(400); C.keep(); renderPlan(); await sleep(900);
  await bot(tx('booked', { n: esc(S.booked.name) }), { ms: 500 });
  chips([['Keep exploring', 'explore'], ['See my plan', () => go(2)], ['Share with family', 'share']]); };
SCR.quote = async (s) => { CTX = 'book'; S.busyFlow = true;
  if (S.booked) { await bot(`<b>${esc(s.name)}</b> is in your plan. Your meeting is on <b>${S.booked.long || S.booked.day}, ${S.booked.time}</b>, and the team will give you the exact price there ✨`, { lo: 'Adding it to your quote…' }); renderPlan(); return; }
  await bot(`<b>${esc(s.name)}</b> is in your plan. The exact price depends on your mahal and size. How would you like your quote?`, { lo: 'Preparing your quote…' });
  const how = await new Promise(res => { const w = add(el(`<div class="card ask1 qhow"><div class="cb"><button class="qopt" data-v="meet">${ic('calendar')}<span><b>Free meeting</b><small>See real samples, get the exact price</small></span></button><button class="qopt" data-v="wa">${ic('wa')}<span><b>Rough quote on WhatsApp</b><small>No meeting needed</small></span></button></div></div>`)); w.onclick = e => { const b = e.target.closest('[data-v]'); if (b) { w.remove(); res(b.dataset.v); } }; });
  if (how === 'meet') { me('Book a free meeting'); await C.book(); await booked(); return; }
  me('Send me a rough quote on WhatsApp');
  const a = await C.waQuote(s);
  await sendQuote(a, s);
};
/* one vendor (or the Vivaha team) asked for a quotation: it goes on the request first, then the usual meeting or WhatsApp choice */
SCR.askVendor = async (s, vendor, wants = '') => { CTX = 'book'; S.busyFlow = true; let r = { service: s.id, name: s.name, vendor, wants };
  if (isLive()) { try { r = (await API.call('/request', { method: 'POST', body: { lead: LV.lead, service: s.id, vendor, wants } })).request; startPoll(); }
    catch (er) { await bot(er.status === 429 ? 'Too many tries just now. Please wait a few minutes and tap Try again.' : 'Sorry, your request did <b>not</b> reach the team. Please check your internet and tap Try again.', { ms: 400 }); chips([[tx('again'), () => SCR.askVendor(s, vendor, wants)], [tx('other'), 'explore']]); return; } }
  keepReq(r); await bot(tx('reqOk', { s: esc(s.name + (r.vendor ? ' · ' + r.vendor : '')) }), { ms: 500 });
  if (!inPlan(s)) addItem(s);
  return SCR.quote(s); };
/* after a quotation the talk goes on: the next thing in the same group, then the other functions */
const goOn = async (s) => { if (!isLive()) return false;
  const said = [...S.items.values()].map(v => v.name).concat(S.reqs.map(r => r.name), $$('.msg.me', chat).map(x => x.textContent), [...S.funcs]).join(' '), next = V.nextSteps(s ? s.group : '', said).slice(0, 3); if (!next.length) return false;
  const refer = s && !S.referred; if (refer) S.referred = true; // after a first quotation: does anyone else in the family have a function?
  await bot(refer ? tx('refer') : next[0].q[S.lang] || next[0].q.en, { ms: 700 });
  chips((refer ? [[tx('referY'), async () => { window.open('https://wa.me/?text=' + encodeURIComponent('Planning a wedding? Vivaha helps with every part of it: ' + location.origin), '_blank', 'noopener'); if (!await goOn(s)) chips([[tx('plan'), () => go(2)]]); }]] : []).concat(next.map(x => { const n = x.n[S.lang === 'ta' ? 1 : 0]; return [n, () => liveAsk(tx('tell', { n }))]; })).slice(0, 3).concat([[tx('plan'), () => go(2)]])); return true; };
/* "Done" only once the team really has the request */
const quoteList = () => { const r = new Map(S.reqs.map(x => [x.service || x.vendor, x])), of = (n, x) => x && x.vendor ? `${n} (${x.vendor})` : n;
  return [...S.items].map(([id, v]) => { const x = r.get(id); r.delete(id); return of(v.name, x); }).concat([...r.values()].map(x => of(x.name, x))).join(', '); };
const sendQuote = async (a, s) => {
  if (isLive()) {
    try { await API.call('/human', { method: 'POST', body: { lead: LV.lead, name: a.name, phone: a.phone, need: 'Rough quote on WhatsApp: ' + quoteList(), prefer: 'WhatsApp' } }); startPoll(); }
    catch (er) { await bot(er.status === 429 ? 'Too many tries just now. Please wait a few minutes and tap Try again.' : 'Sorry, your request did <b>not</b> reach the team. Please check your internet and tap Try again.', { ms: 400 }); chips([[tx('again'), () => sendQuote(a, s)], ['Keep exploring', 'explore']]); return; }
  }
  await bot(`Done, ${esc(a.name)}! The Vivaha team will WhatsApp you a rough quote soon 🌸`, { ms: 500 });
  if (await goOn(s)) return;
  chips([['Keep exploring', 'explore'], [tx('plan'), () => go(2)], ['Book a free meeting', 'book']]);
};
C.waQuote = (s) => new Promise(res => { const w = add(el(`<div class="card book person"><div class="ch">${ic('wa')}Rough quote on WhatsApp</div><div class="cb"><input placeholder="Your name" value="${esc(S.name)}" autocomplete="name"><input placeholder="WhatsApp number" value="${esc(S.phone)}" inputmode="tel" autocomplete="tel">${privacy('to send you this quote')}<button class="btn full red" style="margin-top:10px" data-ok>Send me the quote</button></div></div>`));
  w.querySelector('[data-ok]').onclick = (e) => { const [ni, pi] = w.querySelectorAll('input'), name = ni.value.trim(), phone = pi.value.trim(); if (!checkWho(ni, pi)) return; e.target.disabled = true; e.target.textContent = 'Sent ✓'; S.name = S.name || name; if (!S.phone) plus1('WhatsApp number'); S.phone = phone; updateHeader(); persist(); res({ name, phone }); }; });
SCR.book = async () => { CTX = 'book'; S.busyFlow = true;
  await bot('See real samples and get an exact quote. Pick a time that suits you ✨', { lo: 'Finding free slots…' });
  await C.book(); await booked();
};
SCR.after = async () => { CTX = 'book';
  ev('The next evening');
  await bot('How was your meeting with the Vivaha team? ✨');
  const n = await C.rating();
  await bot(n >= 4 ? 'Yay! 🥰 So happy you liked it.' : 'Thank you for telling me. I’ll make sure the team calls you.');
  await sleep(600); ev('The Vivaha team sent you a quote');
  await C.quote();
  await bot('Congratulations! 🎉 Your decoration is booked. I’ll keep helping with everything else, for free.');
};
SCR.haldi = async () => { CTX = 'haldi';
  await bot('Haldi and mehendi are my favourite! 🌼 Bright, playful and so photogenic.', { lo: 'Picking sunny ideas…' });
  C.svc(['Haldi backdrop', 'Swing (oonjal)', 'Mehendi seating setup', 'Flower jewellery', 'Balloon decor']);
  await sleep(700);
  C.fact(V.functions.find(f => f.id === 'mehendi').tip, 'henna');
  chips([['🌸 Pastel or yellow?', async () => { await bot('Yellow is classic and cheerful. Pastel pink with white jasmine is trending and looks dreamy on camera.'); chips([['✿ Show me in Learn', () => { go(1); setLearn('services', 'decor', 'haldi'); }], ['📅 Book a meeting', 'book']]); }], ['✿ More decor', 'decor']]);
};
SCR.learnfun = async () => { CTX = 'learn';
  await bot('A wedding here can have up to 18 functions! Here are a few. The full list with pictures is in <b>Learn</b> ✿');
  const w = add(el(`<div class="hscroll">${['nichayam', 'nalangu', 'haldi', 'kasi', 'muhurtham', 'reception'].map(id => V.functions.find(x => x.id === id)).filter(Boolean).map((f, i) => { const id = f.id; return `<div class="scard" style="--i:${i}" data-f="${id}"><div class="pic">${scene(f, 'func')}</div><div class="txt"><b>${f.name}</b><small>${f.sub}</small><div class="acts"><button>Read more</button></div></div></div>`; }).join('')}</div>`));
  w.onclick = e => { const c = e.target.closest('[data-f]'); if (c) openFunc(V.functions.find(f => f.id === c.dataset.f)); };
  chips([['📚 Open Learn', () => go(1)], ['♡ Pick my functions', 'functions']]);
};
SCR.catering = async () => { CTX = 'cost';
  await bot('Catering is usually priced per plate 🍛 Banana leaf meals are classic, and live counters add fun. Always ask for a free tasting.', { lo: 'Checking the menu…' });
  C.svc(['Catering', 'Live food counters', 'Early morning tiffin']);
  chips([['✿ Dining hall decor ideas', async () => { C.svc(['Dining hall decor', 'Table centrepieces']); }], ['₹ Total cost help', 'cost']]);
};
SCR.person = async () => { CTX = 'person'; S.busyFlow = true;
  await bot('Sure! A few quick taps and our Vivaha team will reach you 😊', { ms: 500 });
  const a = await C.person();
  await personSent(a);
};
/* the request only counts once the server has it: if it fails, say so and offer a retry instead of a false "we'll call you" */
const personSent = async (a) => {
  if (isLive()) {
    try { await API.call('/human', { method: 'POST', body: { lead: LV.lead, ...a } }); startPoll(); }
    catch (er) {
      await bot(er.status === 429 ? 'Too many tries just now. Please wait a few minutes and tap Try again.' : 'Sorry, I couldn’t reach the Vivaha team just now. Please check your internet and tap Try again.', { ms: 400 });
      chips([['Try again', () => personSent(a)], ['Keep exploring', 'explore']]); return;
    }
  }
  await bot(`Thanks, ${esc(a.name)}! One of our Vivaha team members will ${a.prefer === 'Call' ? 'call' : a.prefer === 'WhatsApp' ? 'WhatsApp' : 'call or WhatsApp'} you soon. Their reply also shows up here in this chat 🌸`, { ms: 500 });
  chips([['Keep exploring', 'explore'], ['See my plan', () => go(2)]]);
};
const askAbout = async (s) => {
  await bot(`<b>${esc(s.name)}</b>: ${esc(short(s.blurb))}`, { lo: 'Opening the catalogue…' });
  C.topic(s);
  chips([['See sample images', () => C.samples(s)], ['Get a quote', () => { if (!inPlan(s)) addItem(s); return SCR.quote(s); }], ['Show something else', () => other(s)]]);
};

/* free typing */
const ROUTES = [
  [/cheap|small stage|chinna/i, 'smallstage'], [/haldi|mehendi|henna|turmeric|yellow/i, 'haldi'], [/cost|price|how much|budget|evlo|rate/i, 'cost'],
  [/book|meet|appointment|visit|sample/i, 'book'], [/stage|studio|design/i, 'studio'], [/function|nalangu|kasi|ceremony|ritual/i, 'learnfun'],
  [/food|cater|meal|sapadu|saapadu/i, 'catering'], [/service|everything|all of it|explore/i, 'explore'], [/trend/i, 'trends'], [/person|human|call|talk|someone/i, 'person'], [/share|amma|appa|family/i, 'share'],
  [/decor|idea|flower|jasmine|malli|rose/i, 'decor'], [/plan|guest/i, 'about']
];

const route = (t) => { const ft = taleFor(t); if (ft) return () => tellTale(ft); const sv = V.services.find(x => !x.hidden && t.toLowerCase().includes(x.name.toLowerCase().replace(/\s*\(.*\)/, ''))); if (sv) return () => askAbout(sv); const r = ROUTES.find(([re]) => re.test(t)); if (r) return SCR[r[1]]; return async () => { await bot('Hmm, let me think about that 💭 I can explain every service and function, costs and booking. Try one of these:'); chips([['Explore all services', 'explore'], ['What will it cost?', 'cost'], ['Explain the functions', 'learnfun']]); }; };
const sendTyped = () => { const i = $('#inp'), t = i.value.trim(); if (!t) return; if (t.split(/\s+/).length >= 2 || langOf(t) !== 'en') S.lang = langOf(t); i.value = ''; if (tab !== 0) go(0); if (S.setup && S.setup(t)) return; S.onboard = false; $$('.ask1', chat).forEach(c => c.remove()); /* a new question puts an open one away */ $$('.qchips', chat).forEach(c => c.remove()); me(t); if (isLive()) { runFlow(() => liveAsk(t)); return; } if (S.whisper) { runFlow(async () => { await bot('Asked anonymously 🤫 Your name isn’t attached. Here’s my honest answer:'); await route(t)(); }); } else runFlow(route(t)); };
$('#send').onclick = sendTyped;
$('#inp').addEventListener('keydown', e => { if (e.key === 'Enter') sendTyped(); });
$('#whisper').onclick = () => { S.whisper = !S.whisper; $('#whisper').classList.toggle('on', S.whisper); $('#inp').placeholder = S.whisper ? 'Ask anything, anonymously…' : 'Ask Vivaha AI anything…'; toast(S.whisper ? 'Whisper mode: no name attached' : 'Whisper mode off'); };

/* ---------- stories (example chats that play themselves) ---------- */
const story = (fn) => async () => { CTX = 'general'; S.story = true; go(0); chat.innerHTML = '<div class="day">Story</div>'; await fn(); };
const STORIES = [
  ['flower', 'Priya’s first visit', 'Date, hall, ideas and a stage', story(async () => { S.date = dates[0]; S.hall = V.halls[0]; updateHeader(); await SCR.welcome(); await sleep(1200); await typeInto('Show me decoration ideas'); await SCR.decor(); })],
  ['help', 'Will a small stage look cheap?', 'A worried bride, a kind answer', story(async () => { await typeInto('will a small stage look cheap? my hall is small 🙈'); await SCR.smallstage(); })],
  ['today', 'Haldi in pastel', 'Swing, flower jewellery, mehendi', story(async () => { await typeInto('haldi ideas? I want something cute and pastel'); await SCR.haldi(); })],
  ['car', 'Arun’s car surprise', 'A groom plans a secret', story(async () => { await typeInto('hi, I want to surprise my fiancée with a decorated car'); await bot('Aww, she’s lucky! 💛 Front only or the full car? Full car with orchids is a showstopper.'); C.svc(['Car decoration', 'Bouquets']); await sleep(900); await typeInto('full car, orchids. also plate decor for 11 plates'); await bot('Lovely! Full car with orchids is <b>₹8k to ₹18k</b>, and 11 plates are <b>₹3k to ₹6k</b>.'); const s1 = V.svc('Car decoration'), s2 = V.svc('Plate decor'); save(s1); save(s2); ev('Added to plan: car decoration, plate decor × 11'); await bot('Both are in your plan. Your secret is safe with me 🤫'); })],
  ['heart', 'Amma loves jasmine', 'Vivaha AI remembers, 98 messages later', story(async () => { await typeInto('small doubt. my amma loves jasmine, can we use it somewhere?'); await bot('Of course! Jasmine works beautifully for garlands and the entrance. I’ve noted it ♡'); ev('Saved to memory: family loves jasmine'); await sleep(900); ev('· · · 98 messages later · · ·'); await sleep(900); await typeInto('ok now what flowers for the reception stage?'); await bot('Since your amma loves jasmine, how about <b>white jasmine and pale pink roses</b> on a soft gold-lit stage? It ties back to the jasmine garlands you liked 🌸', { lo: 'Remembering what you said…', ms: 1800 }); C.studio(); })],
  ['rupee', 'Budget bride, under ₹1L', 'Smart ideas that look grand', story(async () => { await typeInto('my decor budget is under 1 lakh. is it possible?'); await bot('Absolutely possible! 💪 Spend on what the camera sees: the stage and the entrance.'); C.compare([['Item', 'Smart pick', 'Range'], ['Stage', 'Floral wall', '₹45k–70k'], ['Entrance', 'Thoranam + banana', '₹5k–15k'], ['Lights', 'Fairy curtain', '₹15k']]); await sleep(900); C.fact('Artificial flowers in the back rows and real ones in front saves up to 40 percent. Nobody can tell in photos!', 'rose'); })],
  ['calendar', 'Booking a meeting', 'One card, then a keepsake', story(async () => { S.items.size || save(V.svc('Stage decoration')); await typeInto('can I see real samples?'); await SCR.book(); })],
  ['star', 'After the meeting', 'Rating, quote and confirm', story(async () => { S.booked = S.booked || { day: 'Sat 13', time: '4 PM', place: 'Studio', name: 'Priya' }; await SCR.after(); })],
  ['food', 'Honest about catering', 'Simple and clear', story(async () => { await typeInto('how much does catering cost?'); await SCR.catering(); })],
  ['glass', 'Bachelorette with the girls', 'Balloons, sashes, a photo wall', story(async () => { await typeInto('planning a bachelorette for my bestie 💃 ideas?'); await bot('Ooh fun! 🎀 Pastel balloons, a flower photo wall and matching sashes. Here are cute ideas:'); C.svc(['Balloon decor', 'Selfie and photo booth', 'Flower jewellery', 'Wedding cake']); await sleep(800); C.fact(V.functions.find(f => f.id === 'bachelorette').tip, 'balloon'); })],
  ['chat', 'Tanglish chat', 'Vivaha AI follows your style', story(async () => { await typeInto('nalangu ku enna decoration venum?'); await bot('Nalangu ku oru <b>oonjal</b> (swing) irundha semma cute ah irukum! 😍 Marigold or jasmine wrap, small kolam in front.'); C.svc(['Swing (oonjal)', 'Kolam and rangoli', 'Aarthi plate decor']); await sleep(700); await typeInto('evlo aagum?'); await bot('Swing ku <b>₹12k to ₹35k</b>. Kolam <b>₹3k to ₹15k</b>. Full nalangu setup approx <b>₹20k to ₹50k</b> 💛'); })],
  ['whisper', 'A whisper question', 'Asked without a name', story(async () => { if (!S.whisper) $('#whisper').click(); await typeInto('do we have to feed the decoration team?'); await bot('Asked anonymously 🤫 Honest answer: it’s a kind gesture but not required. Most families give the team simple lunch packets on the day.'); C.fact('6 other couples asked this week. The Vivaha team will make a reel about it!', 'heart'); $('#whisper').click(); })],
  ['users', 'Sharing with family', 'Amma hearts the stage', story(async () => { await typeInto('can my parents see this?'); await SCR.share(); })],
  ['person', 'Talk to a real person', 'The team steps in', story(async () => { await typeInto('can I talk to someone?'); await SCR.person(); })]
];
$('#stories').innerHTML = STORIES.map((s, i) => `<button class="story" data-i="${i}"><span class="em">${ic(s[0])}</span><span><b>${s[1]}</b><small>${s[2]}</small></span><span class="play">${ic('play')}</span></button>`).join('');
const playStory = (i) => { $('#intro').classList.add('gone'); closeDrawer(); $$('.story').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); updateHeader(); closeSheet(); runFlow(STORIES[i][3]); };
$('#stories').addEventListener('click', e => { const b = e.target.closest('.story'); if (b) playStory(+b.dataset.i); });
$('#newChat').onclick = () => { closeSheet(); $$('.story').forEach(b => b.classList.toggle('on', false)); go(0); runFlow(SCR.welcome); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n' && $('#intro').classList.contains('gone')) { e.preventDefault(); $('#newChat').click(); } });

/* ---------- sheet ---------- */
const sheet = $('#sheet'), scrim = $('#scrim');
const openSheet = (html, bind) => { sheet.innerHTML = html; sheet.scrollTop = 0; sheet.classList.add('on'); scrim.classList.add('on'); sheet.onclick = null; bind && bind(sheet); };
const closeSheet = () => { sheet.querySelectorAll('video').forEach(v => v.pause()); sheet.classList.remove('on'); scrim.classList.remove('on'); };
scrim.onclick = closeSheet;
addEventListener('keydown', e => { if (e.key === 'Escape' && sheet.classList.contains('on')) closeSheet(); });
const ASK = { flowers: ['Are they fresh on the day?', 'How long do they last in heat?', 'Delivery time to the mahal?'], photo: ['How many edited photos?', 'When do we get the album?', 'Can we see a full wedding, not just highlights?'], beauty: ['Is a trial included?', 'Which brands do you use?', 'Touch-ups during the day?'], food: ['Is tasting free?', 'Cost per plate, all inclusive?', 'What happens to leftovers?'], music: ['How many hours?', 'Sound system included?', 'Song list in advance?'], rituals: ['What items should we buy?', 'How long is each ritual?', 'Dakshina expected?'], invites: ['Proof before printing?', 'Delivery time?', 'Extra cards price?'], guests: ['What’s included in the rent?', 'Cancellation policy?', 'Power backup?'] };
const openSvc = (s) => {
  const opts = s.options && s.options.length ? s.options : null, saved = S.items.get(s.id);
  const g = V.groups.find(x => x.id === s.group) || { name: '' };
  const mult = opts ? opts.map((o, i) => Math.min((saved && saved.pick && saved.pick[i]) || 0, o[1].length - 1)) : [], fac = () => 1 + mult.reduce((a, b) => a + b, 0) * .18;
  const price = () => { const f = fac(), q = V.unitQty(s.unit, S.guests), v = { ...s, lo: +(s.lo * f).toFixed(3), hi: +(s.hi * f).toFixed(3) }; return `<b>${V.priceOf(v)}</b>${s.unit && V.vendor.showPrices !== false ? `<small>About ${k(v.lo * q)} to ${k(v.hi * q)} for ${q.toLocaleString('en-IN')} ${V.unitWord(s.unit, q)}</small>` : '<small>Usual market price</small>'}`; };
  openSheet(`<button class="close" aria-label="Close">${ic('close')}</button><div class="grab"></div><div class="shero">${scene(s)}</div>${thumbs(s)}<div class="sb">
    <div class="sub">${esc(g.name)}</div><h3>${esc(s.name)}</h3><div class="sprice" data-p>${price()}</div>
    <p class="slead">${esc(s.blurb)}</p>
    ${opts ? `<div class="sopts"><h5>Make it yours <small>the price moves as you tap</small></h5>${opts.map(([l, o], oi) => `<div class="opt"><small>${esc(l)}</small><div class="chips" data-o="${oi}">${o.map((x, xi) => `<button class="chip${xi === mult[oi] ? ' on' : ''}" data-m="${xi}">${esc(x)}</button>`).join('')}</div></div>`).join('')}</div>` : ''}
    ${s.good ? `<div class="stip">${ic('info')}<p>${esc(s.good)}</p></div>` : ''}
    ${hasWho(s) ? `<details class="swho"><summary>${ic('users')}${tx('who')}</summary>${whoHTML(s)}</details>` : ''}
    <div class="susd"><small>Used at</small> ${usedAt(s).map(esc).join(', ')}</div>
    ${(ASK[s.group] || []).length ? `<details class="sask"><summary>Questions to ask before you book</summary><ul>${ASK[s.group].map(q => `<li>${q}</li>`).join('')}</ul></details>` : ''}
    <div class="slinks">${hasMenus(s) ? `<button class="linkb" data-menus>${ic('food')}${tx('menus')}</button>` : `<button class="linkb" data-smp>${ic('photo')}See sample images</button>`}<button class="linkb" data-q>${ic('quote')}Get a quote</button></div>
    </div><div class="sacts"><button class="btn red full" data-add>${inPlan(s) ? 'Update my plan' : ic('heart') + ' Add to my plan'}</button></div>`, sh => {
    sh.querySelector('.close').onclick = closeSheet;
    bindThumbs(sh);
    const wh = sh.querySelector('.swho'); if (wh) wh.addEventListener('toggle', () => { if (wh.open) S.whoFor = s.group; }); if (wh) bindWho(wh, s, () => { closeSheet(); go(0); });
    sh.onclick = e => {
      const c = e.target.closest('[data-m]'); if (c) { const gr = c.parentElement; gr.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); mult[+gr.dataset.o] = +c.dataset.m; const p = sh.querySelector('[data-p]'); p.innerHTML = price(); p.animate([{ transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 300 }); }
      const a = e.target.closest('[data-add]'); if (a && !a.disabled) { const was = inPlan(s); a.disabled = true; addItem(s, fac(), '', mult.slice()); if (!was) { burst(a); fly(a); } a.textContent = was ? 'Updated ✓' : 'In your plan ✓'; if (tab === 2) renderPlan(); setTimeout(closeSheet, 700); }
      if (e.target.closest('[data-menus]')) { closeSheet(); go(0); me(tx('menus')); runFlow(async () => { S.busyFlow = true; C.menus(); }); }
      if (e.target.closest('[data-smp]')) { closeSheet(); go(0); me('Show me samples of ' + s.name.toLowerCase()); runFlow(() => C.samples(s)); }
      if (e.target.closest('[data-q]')) { closeSheet(); go(0); if (!inPlan(s)) addItem(s, fac(), '', mult.slice()); me('Can I get a quote for ' + s.name.toLowerCase() + '?'); runFlow(() => SCR.quote(s)); }
    };
  });
};
const usedAt = s => (s.usedAt && s.usedAt.length) ? s.usedAt : ['Wedding day'];
const svcById = id => V.services.find(s => s.id === id);
const openFunc = (f) => {
  const dec = (f.decor || []).map(svcById).filter(Boolean);
  openSheet(`<button class="close">${ic('close')}</button><div class="grab"></div><div class="shero">${scene(f, 'func')}</div><div class="sb"><h3>${f.name}</h3><div class="sub">${f.sub}${f.tag ? ' · ' + f.tag : ''} · function ${V.functions.indexOf(f) + 1} of ${V.functions.length}</div><div class="ls"><h5>${ic('help')}What happens?</h5><p>${f.desc}</p></div><div class="ls"><h5>${ic('clock')}When</h5><p>${f.when || 'Around the wedding day.'}</p></div><div class="ls"><h5>${ic('info')}Good to know</h5><p>${f.tip}</p></div><div class="opt"><small>What you may need. Tap to see price</small><div class="mini">${dec.map(s => `<button data-s="${s.id}"><i>${art(s.motif, false)}</i>${s.name}</button>`).join('')}</div></div>${V.TALES[f.id] ? `<button class="talebar" data-tale>${ic('learn')}<span><b>${tx('taleY')}</b><small>${esc(f.name)}, hour by hour</small></span>${ic('arrow')}</button>` : ''}<div class="sacts"><button class="btn ghost" data-ask>Ask Vivaha AI</button><button class="btn red" data-add>${S.funcs.has(f.id) ? 'In my wedding ✓' : ic('heart') + ' Add to my wedding'}</button></div></div>`, sh => {
    sh.querySelector('.close').onclick = closeSheet;
    sh.onclick = e => { if (e.target.closest('[data-tale]')) return readTale(f); const m = e.target.closest('[data-s]'); if (m) return openSvc(V.services.find(s => s.id === m.dataset.s)); const a = e.target.closest('[data-add]'); if (a && !S.funcs.has(f.id)) { S.funcs.add(f.id); burst(a); fly(a); a.textContent = 'In my wedding ✓'; plus1(f.name); syncLearn(); } if (e.target.closest('[data-ask]')) { closeSheet(); go(0); me('What happens at ' + f.name + '?'); runFlow(async () => { await bot(`<b>${f.name}</b> (${f.sub}): ${f.desc}`); C.fact(f.tip, f.motif); if (dec.length) C.svc(dec.map(d => d.name)); }); } };
  });
};

/* ---------- function stories: one function, hour by hour, told by the bride or the groom (js/tales.js) ---------- */
const liveTales = () => V.functions.map(f => f.id), taleFor = (t) => { const id = V.taleAsked(t); return id && V.functions.find(f => f.id === id); };
const taleSide = () => { const w = V.whoIs(S.name); return T.side || w.side; };
/* the name goes only on the side it belongs to: the one they chose, or the one the name itself makes clear */
const taleName = (side) => { const w = V.whoIs(S.name); return w[side] && !(T.side && w.one && T.side !== side) ? w[side] : w.one && T.side === side ? w.one : ''; };
/* the owner's real photo leads: of the function, or of the first thing it needs that has one; else the drawing */
const taleScene = (f) => { const s = (f.photos || []).length ? null : (f.decor || []).map(svcById).find(x => x && (x.photos || []).length); return s ? scene(s) : scene(f, 'func'); };
const fnName = (f, lang) => lang === 'ta' ? V.TALES[f.id].ta : f.name;
const readTale = (f, side = taleSide(), lang = S.lang || 'en') => { if (!f || !V.TALES[f.id]) return;
  const top = `<button class="close" aria-label="Close">${ic('close')}</button><div class="grab"></div><div class="shero">${taleScene(f)}</div>`;
  const wire = (sh) => { sh.querySelector('.close').onclick = closeSheet; };
  if (!side) return openSheet(`${top}<div class="sb tale"><h3>${esc(fnName(f, lang))}</h3><p class="tq">${tx('taleWho', {}, lang)}</p><div class="tpick"><button class="btn red" data-side="bride">${tx('taleB', {}, lang)}</button><button class="btn red" data-side="groom">${tx('taleG', {}, lang)}</button></div></div>`, sh => { wire(sh); sh.onclick = e => { const b = e.target.closest('[data-side]'); if (b) { T.side = b.dataset.side; keepTales(); readTale(f, T.side, lang); } }; });
  if (!T.read.includes(f.id)) { T.read.push(f.id); keepTales(); if (tab === 2) renderPlan(); }
  const st = V.tale(f.id, { side, name: taleName(side), hall: S.hall ? S.hall.name : '', lang, when: f.when }), need = (f.decor || []).map(svcById).filter(Boolean).slice(0, 6), nx = V.nextTale({ read: T.read, funcs: [...S.funcs], live: liveTales() }), next = nx && V.functions.find(x => x.id === nx), inW = S.funcs.has(f.id);
  openSheet(`${top}<div class="sb tale" lang="${lang === 'ta' ? 'ta' : 'en'}"><h3>${esc(fnName(f, lang))}</h3><div class="sub">${esc(st.when)}</div>
    <div class="tctl"><div class="mtog" role="group" aria-label="Whose story">${[['bride', 'taleB'], ['groom', 'taleG']].map(([k2, t]) => `<button data-side="${k2}" class="${k2 === side ? 'on' : ''}" aria-pressed="${k2 === side}">${tx(t, {}, lang)}</button>`).join('')}</div><div class="tlang" role="group" aria-label="Language">${[['en', 'English'], ['tanglish', 'Tanglish'], ['ta', 'தமிழ்']].map(([k2, t]) => `<button data-lang="${k2}" class="${k2 === lang ? 'on' : ''}" aria-pressed="${k2 === lang}">${t}</button>`).join('')}</div></div>
    <p class="topen">${esc(st.open)}</p>
    <ol class="tscenes">${st.scenes.map(x => `<li><time>${x.time}</time><p>${esc(x.text)}</p></li>`).join('')}</ol>
    <p class="vnote">${tx('taleN', {}, lang)}</p>
    ${need.length ? `<h4>${tx('taleNeed', {}, lang)}</h4><div class="mini">${need.map(s => `<button data-s="${s.id}"><i>${art(s.motif, false)}</i>${esc(s.name)}</button>`).join('')}</div>` : ''}
  </div><div class="sacts">${next ? `<button class="btn ghost" data-next>${tx('taleNext', {}, lang)}</button>` : ''}<button class="btn red" data-add${inW ? ' disabled' : ''}>${tx(inW ? 'taleIn' : 'taleAdd', {}, lang)}</button></div>`, sh => { wire(sh);
    sh.onclick = e => { const sd = e.target.closest('[data-side]'), lg = e.target.closest('[data-lang]'), s = e.target.closest('[data-s]'), a = e.target.closest('[data-add]');
      if (sd || lg) { const y = sh.scrollTop; readTale(f, sd ? sd.dataset.side : side, lg ? lg.dataset.lang : lang); sh.scrollTop = y; }
      else if (s) openSvc(svcById(s.dataset.s));
      else if (e.target.closest('[data-next]')) readTale(next, side, lang);
      else if (a && !S.funcs.has(f.id)) { S.funcs.add(f.id); burst(a); fly(a); a.disabled = true; a.textContent = tx('taleIn', {}, lang); plus1(f.name); syncLearn(); } }; }); };
const tellTale = async (f) => { S.busyFlow = true; T.skip = true; await bot(tx('taleP', { f: esc(fnName(f, S.lang)) }), { ms: 400 }); taleCard(f, true); readTale(f); };
/* the card in the chat; it sits above any open suggestion buttons, so it never takes the talk away */
const taleCard = (f, asked) => { const w = el(`<div class="card talec"><div class="tpic">${taleScene(f)}</div><div class="cb">${asked ? '' : `<b>${tx('taleHi', { n: S.name && !V.whoIs(S.name).one ? '' : S.name ? ', ' + esc(V.whoIs(S.name).one) : '' })}</b><p>${tx('taleP', { f: esc(fnName(f, S.lang)) })}</p>`}<div class="tacts"><button class="btn sm red" data-ty>${tx('taleY')}</button>${asked ? '' : `<button class="btn sm ghost" data-tn>${tx('taleNo')}</button>`}</div></div></div>`), q = $('.qchips', chat);
  q ? q.before(w) : chat.append(w); scrollDown();
  w.onclick = e => { if (e.target.closest('[data-tn]')) { w.remove(); return; } if (e.target.closest('[data-ty]')) { if (!w.dataset.said && !asked) { w.dataset.said = 1; logMsg('m', esc(`${tx('taleY')}: ${f.name}`)); } readTale(f); } }; return w; };
/* offered once when the plan reaches 10% and once more at 25%: a small reward for getting this far */
const offerTale = () => { if (T.hush || T.skip || S.story || S.whisper || S.onboard || S.setup || sheet.classList.contains('on')) return; const p = readiness(), due = [25, 10].find(x => p >= x); if (!due || T.offered.includes(due)) return;
  const id = V.nextTale({ read: T.read, funcs: [...S.funcs], live: liveTales() }), f = id && V.functions.find(x => x.id === id); if (!f) return;
  T.offered = due === 25 ? [10, 25] : [10]; keepTales(); taleCard(f); };
const planTales = () => { if (T.hush) return ''; const all = V.functions.filter(f => V.TALES[f.id]); if (!all.length) return ''; const mine = all.filter(f => S.funcs.has(f.id)), nx = V.nextTale({ read: T.read, funcs: [...S.funcs], live: liveTales() }), list = mine.concat(all.filter(f => f.id === nx && !mine.includes(f))), done = all.filter(f => T.read.includes(f.id)).length;
  return `<div class="sec"><h4>Your stories</h4><small>${done} of ${all.length} read</small></div>${list.length ? '' : '<p class="pnote l">You have read them all. Open any function in Learn to read it again.</p>'}<div class="ptales">${list.map(f => `<button class="talebar" data-tl="${f.id}">${ic(T.read.includes(f.id) ? 'check' : 'learn')}<span><b>${esc(f.name)}</b><small>${T.read.includes(f.id) ? 'Read it again' : 'What happens, hour by hour'}</small></span>${ic('arrow')}</button>`).join('')}</div>`; };

/* ---------- learn ---------- */
const L = { mode: 'services', group: 'home', q: '' };
/* functions in the order they happen, so nobody has to know the names first */
const PHASES = [['Before the wedding', ['ponnu', 'nichayam', 'preshoot', 'bachelor', 'bachelorette', 'pandhakaal', 'sumangali']], ['The days just before', ['nalangu', 'haldi', 'mehendi', 'sangeet', 'cocktail', 'mappillai']], ['The wedding day', ['kasi', 'muhurtham', 'reception']], ['After the wedding', ['griha', 'maruveedu']]];
const setLearn = (mode, group, q) => { Object.assign(L, { mode, group: group || 'home', q: q || '' }); renderLearn(true); };
const renderLearn = (force) => {
  const host = $('#learn');
  if (!host.dataset.init || force) {
    host.dataset.init = 1;
    host.innerHTML = `<div class="lhead"><h2>Learn about everything</h2><p>What it is, when you need it and what it usually costs.</p></div>
    <label class="search">${ic('search')}<input placeholder="Search haldi, garland, car…" aria-label="Search" value="${esc(L.q)}"></label>
    <div class="seg"><span class="pill"></span><button data-m="services">Services</button><button data-m="functions">Functions</button></div>
    <div class="gchips"></div><div id="lres"></div>`;
    host.querySelector('.seg').onclick = e => { const b = e.target.closest('button'); if (b) { L.mode = b.dataset.m; L.group = 'home'; L.q = ''; host.querySelector('.search input').value = ''; drawRes(); } };
    host.querySelector('.search input').oninput = e => { L.q = e.target.value; if (L.q.trim()) L.group = 'home'; drawRes(); };
    host.querySelector('.gchips').onclick = e => { const b = e.target.closest('.chip'); if (b) { L.group = b.dataset.g; L.q = ''; host.querySelector('.search input').value = ''; drawRes(); } };
    host.querySelector('#lres').onclick = e => { const gt = e.target.closest('[data-gt]'); if (gt) { L.group = gt.dataset.gt; drawRes(); $('#learn').parentElement.scrollTo({ top: 0, behavior: 'instant' }); return; } const t = e.target.closest('.tile'); if (!t) return; if (t.dataset.f) openFunc(V.functions.find(f => f.id === t.dataset.f)); else openSvc(V.services.find(s => s.id === t.dataset.s)); };
  }
  drawRes();
};
const syncLearn = () => { if ($('#learn').dataset.init) drawRes(); };
const drawRes = () => {
  const host = $('#learn'), q = L.q.toLowerCase().trim();
  host.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.m === L.mode));
  host.querySelector('.pill').style.transform = L.mode === 'functions' ? 'translateX(100%)' : 'none';
  const gc = host.querySelector('.gchips');
  gc.innerHTML = L.mode === 'services' ? [['home', ic('grid') + 'All 9 groups'.replace('9', V.groups.length)], ...V.groups.map(g => [g.id, ic({ decor: 'stage', flowers: 'flower', photo: 'camera', beauty: 'sparkle', food: 'food', music: 'music', rituals: 'lotus', invites: 'quote', guests: 'users' }[g.id]) + g.name])].map(([id, n]) => `<button class="chip${L.group === id ? ' on' : ''}" data-g="${id}">${n}</button>`).join('') : '';
  gc.style.display = L.mode === 'services' && L.group !== 'home' && !q ? 'flex' : 'none'; const onc = gc.querySelector('.on'); if (onc) gc.scrollLeft += onc.getBoundingClientRect().left - gc.getBoundingClientRect().left - 16;
  const res = host.querySelector('#lres');
  /* a search looks through everything: functions and services in every group, whatever tab or chip is on */
  const fnTile = (f, i) => `<button class="tile" data-f="${f.id}" style="--i:${Math.min(i, 10)}">${S.funcs.has(f.id) ? `<span class="added">${ic('heartf')}</span>` : ''}<div class="pic">${scene(f, 'func')}</div><div class="txt"><b>${esc(f.name)}</b><small>${esc(f.sub)}</small></div></button>`;
  const fnHTML = (list, t = 'Wedding functions') => `<div class="gtitle"><h4>${t}</h4></div><div class="grid">${list.map(fnTile).join('')}</div>`;
  const fns = V.functions.filter(f => !q || (f.name + ' ' + f.sub + ' ' + f.desc).toLowerCase().includes(q));
  if (L.mode === 'functions' && !q) {
    const known = PHASES.flatMap(p => p[1]), rest = fns.filter(f => !known.includes(f.id));
    res.innerHTML = PHASES.map(([t, ids]) => { const l = fns.filter(f => ids.includes(f.id)); return l.length ? fnHTML(l, t) : ''; }).join('') + (rest.length ? fnHTML(rest, 'More functions') : '');
  } else if (L.mode === 'services' && !q && L.group === 'home') {
    res.innerHTML = `<div class="ggrid">${V.groups.map((g, i) => { const l = V.services.filter(s => s.group === g.id), st = groupState(g); return l.length ? `<button class="gtile" data-gt="${g.id}" style="--i:${i}"><span class="gp">${scene(l[0])}</span><span class="gt"><b>${esc(g.name)}</b><small>${l.slice(0, 3).map(s => esc(s.name.replace(/\s*\(.*\)|,.*/, ''))).join(', ')}</small></span>${st ? `<em>${ic('check')}${st === 'done' ? 'Sorted' : 'Saved'}</em>` : ''}</button>` : ''; }).join('')}</div>`;
  } else {
    let html = q && L.mode === 'functions' && fns.length ? fnHTML(fns) : '', n = 0;
    V.groups.filter(g => q || ['all', 'home'].includes(L.group) || g.id === L.group).forEach(g => {
      const list = V.services.filter(s => s.group === g.id && (!q || (s.name + ' ' + s.blurb).toLowerCase().includes(q)));
      if (!list.length) return;
      html += `<div class="gtitle"><h4>${esc(g.name)}</h4>${q ? `<small>${list.length}</small>` : '<button class="linkb" data-gt="home">See all groups</button>'}</div><div class="grid">${list.map(s => `<button class="tile" data-s="${s.id}" style="--i:${Math.min(n++, 14)}">${inPlan(s) ? `<span class="added">${ic('heartf')}</span>` : ''}<div class="pic">${scene(s)}</div><div class="txt"><b>${s.name}</b><p>${s.blurb}</p><span class="pr">${V.priceOf(s)}</span></div></button>`).join('')}</div>`;
    });
    if (q && L.mode === 'services' && fns.length) html += fnHTML(fns);
    res.innerHTML = html || emptyRes();
  }
};
const emptyRes = () => `<div class="empty">${art('flower', false).replace('class="art"', 'class="art" style="width:60px;height:60px"')}<br>Nothing found for “${esc(L.q)}”. Try “stage” or “haldi” ♡</div>`;

/* ---------- plan ---------- */
/* roughly how long before the wedding families book each kind of service (months) */
const LEAD = { guests: 6, photo: 5, food: 4, decor: 3, beauty: 3, music: 3, rituals: 2, invites: 2, flowers: 1 };
/* once the mahal is known, what is left of that group is rooms and transport */
const gLabel = (g) => g.id !== 'guests' ? g.name : S.hall ? 'Guest rooms and transport' : 'Mahal and guest care';
const todo = () => V.groups.map(g => ({ g, m: g.id === 'guests' && S.hall ? 2 : LEAD[g.id] || 2, st: groupState(g) })).sort((a, b) => b.m - a.m);
const daysLeft = () => { if (S.date) return S.days; if (!S.month) return null; const [m, y] = S.month.split(' '); return Math.round((new Date(+y, MON.indexOf(m), 15) - new Date()) / 864e5); };
/* the one thing worth doing now; always exactly one, so nobody wonders what comes next */
const nextStep = () => {
  if (!S.date && !S.month) return ['calendar', 'Add your wedding date', 'Even a rough month helps', 'Add date', 'date'];
  const open = todo().filter(x => !x.st), hall = S.hall;
  if (!hall) return ['pin', 'Add your mahal', 'Most families book this first', 'Add mahal', 'hall'];
  if (!S.guests) return ['users', 'How many guests?', 'It changes food, rooms and cards the most', 'Add guests', 'guests'];
  if (S.items.size < 3 && open[0]) return ['heart', 'Choose ' + gLabel(open[0].g).toLowerCase(), 'See the ideas and save what you like', 'See ideas', 'g:' + open[0].g.id];
  if (!S.booked) return ['calendar', 'Meet the Vivaha team', 'Free. See samples and get exact prices', 'Pick a time', 'book'];
  if (open[0]) return ['heart', 'Choose ' + gLabel(open[0].g).toLowerCase(), 'See the ideas and save what you like', 'See ideas', 'g:' + open[0].g.id];
  return ['share', 'Share your plan', 'Let your family see everything', 'Share', 'share'];
};
const doStep = (k2) => { if (k2 === 'book') { go(0); me('I’d like to book a meeting'); runFlow(SCR.book); } else if (k2 === 'share') { go(0); me('Can my family see my plan?'); runFlow(SCR.share); } else if (k2.startsWith('g:')) { go(1); setLearn('services', k2.slice(2)); } else { if (tab !== 2) { tabHist.push(tab); go(2); } const row = $(`#plan [data-f="${k2}"]`); if (row) { editFact(k2, row); row.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); } } };
const stepCard = () => { const [i, t, s, b, k2] = nextStep(); return `<div class="nstep"><span class="ni">${ic(i)}</span><div><small>Your next step</small><b>${esc(t)}</b><p>${esc(s)}</p></div><button class="btn" data-step="${k2}">${b}</button></div>`; };
const budgetSays = (lo, hi) => { const m = S.budget && S.budget.max; if (!m || !hi) return null; return lo > m ? ['over', 'Over your budget'] : hi > m ? ['maybe', 'Could go over, depending on what you choose'] : ['ok', 'Fits your budget']; };
const ringHTML = (p) => `<div class="ring"><svg viewBox="0 0 66 66" width="66" height="66"><circle class="bg" cx="33" cy="33" r="28"/><circle class="fg" cx="33" cy="33" r="28" stroke-dasharray="176" stroke-dashoffset="${176 - 176 * p / 100}"/></svg><b>${p}%</b></div>`;
const gdone = () => V.groups.filter(g => groupState(g)).length;
const range = (lo, hi) => lo === hi ? k(lo) : k(lo) + ' to ' + k(hi);
const renderPlan = () => {
  const p = readiness(), items = [...S.items.entries()], [lo, hi] = planTotal(), bud = S.budget, showP = V.vendor.showPrices !== false, dl = daysLeft(), says = budgetSays(lo, hi);
  const gname = (v, id) => (V.groups.find(g => g.id === (v.group || (svcById(id) || {}).group)) || {}).name || 'Service';
  const scale = Math.max(hi, bud ? bud.max : 0) || 1;
  const fact = (f, i, l, v, set, em) => `<div class="pf" data-f="${f}">${ic(i)}<div><small>${l}</small><b class="${set ? '' : 'no'}">${v}</b>${em ? `<em>${em}</em>` : ''}</div><button class="ed" data-ed="${f}">${set ? 'Change' : 'Add'}</button></div>`;
  $('#plan').innerHTML = `<div class="phead">${ringHTML(p)}<div><h3>${esc(S.name || 'Your')}${S.name ? '’s' : ''} wedding plan</h3><small>${gdone()} of ${V.groups.length} services sorted${S.date ? ` · ${S.days} day${S.days === 1 ? '' : 's'} to go` : ''}</small></div></div>
  ${stepCard()}
  <div class="pfacts">
    ${fact('date', 'calendar', 'Wedding date', S.date ? `${S.date[2]}, ${S.date[0]}` : S.month ? 'Around ' + esc(S.month) : 'Not fixed yet', S.date || S.month)}
    ${fact('hall', 'pin', 'Mahal', S.hall ? esc(S.hall.name) : 'Not added', S.hall)}
    ${fact('guests', 'users', 'Guests', S.guests ? 'About ' + guestLabel() : 'Not added', S.guests)}
    ${fact('budget', 'rupee', 'Budget', bud ? esc(bud.label) : 'Not added', bud)}
    ${fact('phone', 'wa', 'Your WhatsApp number', S.phone ? esc(S.phone) : 'Not added', S.phone)}
  </div>
  ${S.booked ? `<div class="meet"><span class="ni">${ic('calendar')}</span><div><small>Your free meeting</small><b>${esc(S.booked.long || S.booked.day)}, ${esc(S.booked.time)}</b><p>${esc(S.booked.place)} · with the Vivaha team</p><div class="mbt"><button class="linkb" data-move>Change time</button><button class="linkb" data-cancel>Cancel meeting</button></div></div></div>` : ''}
  <div class="sec"><h4>Saved ideas</h4><small>${items.length || ''}</small></div>
  ${items.length ? `<div class="pitems">${items.map(([id, v], i) => { const q = qtyOf(v), [a, b] = itemSum(v); return `<div class="pitem" style="--i:${Math.min(i, 8)}"><button class="pmain" data-edit="${id}"><i>${art(v.motif, false)}</i><span class="pt"><b>${esc(v.name)}</b><small>${esc(gname(v, id))}</small></span></button><div class="pp">${V.noPrice(v) ? 'On request' : showP ? range(a, b) : 'Quote at meeting'}</div><button class="rm" data-rm="${id}" aria-label="Remove ${esc(v.name)}">${ic('close')}</button>${v.unit ? `<div class="qty"><button data-q="${id}|-1" aria-label="Fewer">−</button><b>${q.toLocaleString('en-IN')} ${esc(V.unitWord(v.unit, q))}</b><button data-q="${id}|1" aria-label="More">+</button>${showP ? `<small>${V.fmtPrice(v.lo, v.hi)} each</small>` : ''}</div>` : ''}</div>`; }).join('')}</div>
  <div class="total"><small>${showP ? 'Estimated total' : 'Your list'}</small><div class="num">${showP ? k(lo / 1000) + ' to ' + k(hi / 1000) : items.length + ' idea' + (items.length === 1 ? '' : 's')}</div>
  ${says && showP ? `<div class="bbar ${says[0]}"><div class="track"><i style="left:${lo / scale * 100}%;width:${Math.max(3, (hi - lo) / scale * 100)}%"></i><u style="left:${Math.min(100, bud.max / scale * 100)}%"></u></div><div class="bt"><span>${says[1]}</span><span>Budget ${esc(bud.label)}</span></div></div>` : `<p>${showP ? 'Usual market prices. The exact quote comes at a free meeting.' : 'Exact prices at your free meeting.'}</p>`}
  ${items.some(([, v]) => v.unit && !v.qty) && !S.guests ? `<p>Counted for ${V.GUESTS} guests. Add your guest count for a closer total.</p>` : ''}</div>` : `<div class="emptyplan"><i>${art('heart', false)}</i>Nothing saved yet. Tap “Add to plan” on anything you like and it adds up here.</div>`}
  ${S.reqs.length ? `<div class="sec"><h4>Quotation request</h4><small>${S.reqs.length}</small></div><div class="rqs">${reqRows()}</div><p class="pnote l">The Vivaha team has this and replies in the chat with the price.</p>` : ''}
  <div class="sec"><h4>Everything to arrange</h4><small>${gdone()} of ${V.groups.length}</small></div>
  <div class="todo">${todo().map(({ g, m, st }) => { const now2 = dl !== null && dl <= m * 30 + 15; return `<div class="td ${st}"><button class="bx" data-sort="${g.id}" role="checkbox" aria-checked="${st === 'done'}" aria-label="${esc(g.name)}: already arranged">${st === 'done' ? ic('check') : ''}</button><button class="tm" data-step="g:${g.id}"><b>${esc(gLabel(g))}</b><small>${st === 'done' ? 'Arranged' : st === 'saved' ? 'Ideas saved' : now2 ? 'Good time to book now' : `Book about ${m} month${m === 1 ? '' : 's'} before`}</small></button><span class="${st === 'saved' ? 'sv' : !st && now2 ? 'nw' : ''}">${st === 'saved' ? ic('heartf') : ic('arrow')}</span></div>`; }).join('')}</div>
  <p class="pnote">Already have one arranged? Tick the box.</p>
  <div class="sec"><h4>Functions</h4><button class="linkb" data-fn>${S.funcs.size ? 'Add more' : 'Choose'}</button></div>
  ${S.funcs.size ? `<div class="fpills">${[...S.funcs].map(id => `<span>${esc((V.functions.find(f => f.id === id) || { name: id }).name)}<button data-rmf="${id}" aria-label="Remove">${ic('close')}</button></span>`).join('')}</div>` : '<p class="pnote l">Engagement, haldi, reception… pick the ones you’re having.</p>'}
  ${planTales()}
  <div class="pend"><button class="btn ghost full" data-share>${ic('wa')} Share with family</button>${S.booked ? '' : `<button class="btn red full" data-book>${ic('calendar')} Book a free meeting</button>`}</div>`;
};
/* wide screens: the plan stays beside the chat and fills up as they talk */
const renderSide = () => { const h = $('#pside'); if (!h || !h.offsetParent) return; const items = [...S.items], [lo, hi] = planTotal(), says = budgetSays(lo, hi), showP = V.vendor.showPrices !== false;
  h.innerHTML = `<div class="phead">${ringHTML(readiness())}<div><h3>${esc(S.name || 'Your')}${S.name ? '’s' : ''} plan</h3><small>${gdone()} of ${V.groups.length} services sorted</small></div></div>${stepCard()}
  <dl>${[['calendar', S.date ? S.date[0] + ` · ${S.days} days` : S.month ? 'Around ' + S.month : ''], ['pin', S.hall && S.hall.name], ['users', S.guests && 'About ' + guestLabel() + ' guests'], ['rupee', S.budget && S.budget.label]].filter(x => x[1]).map(([i, v]) => `<div>${ic(i)}<span>${esc(v)}</span></div>`).join('')}</dl>
  ${items.length ? `<h4>Saved ideas</h4><ul>${items.slice(-5).reverse().map(([, v]) => `<li><span>${esc(v.name)}</span>${showP ? `<b>${V.noPrice(v) ? 'On request' : range(...itemSum(v))}</b>` : ''}</li>`).join('')}</ul>${showP ? `<div class="stot"><small>Estimated total</small><b>${k(lo / 1000)} to ${k(hi / 1000)}</b>${says ? `<em class="${says[0]}">${says[1]}</em>` : ''}</div>` : ''}` : '<p class="pnote l">Ideas you save show up here with the total.</p>'}
  <button class="btn ghost full" data-open>Open my plan</button>`; };
$('#pside').onclick = e => { const s = e.target.closest('[data-step]'); if (s) return doStep(s.dataset.step); if (e.target.closest('[data-open]')) { tabHist.push(tab); go(2); } };
addEventListener('resize', () => renderSide());
/* inline editors for date, mahal, guests, budget and phone number */
const editFact = (f, row) => {
  const openEd = $('#plan .pedit'); if (openEd) { const same = openEd.dataset.f === f; openEd.remove(); if (same) return; }
  const html = f === 'date' ? `<input type="date" aria-label="Wedding date" min="${todayISO()}" value="${S.date ? S.date[3] : ''}"><div class="or">or just the month</div><div class="mrow1">${MONTHS().map(m => `<button class="chip${S.month === m ? ' on' : ''}" data-m="${m}">${m}</button>`).join('')}</div><button class="linkb" data-v="nf">Not fixed yet</button>`
    : f === 'hall' ? `${hallPick(V.halls)}<div class="setfoot"><button class="linkb" data-v="nf">Not booked yet</button><button class="btn red sm" data-hs>Save</button></div>`
    : f === 'guests' ? `<div class="setfoot"><input class="gin" type="number" inputmode="numeric" min="10" max="20000" placeholder="Like 450" aria-label="Number of guests" value="${S.guests || ''}"><button class="btn red sm" data-gs>Save</button></div>${GUESTS.map((g, i) => `<button class="chip" data-v="${i}">${g[0]}</button>`).join('')}`
    : f === 'phone' ? `<div class="phin"><input inputmode="tel" autocomplete="tel" maxlength="20" placeholder="Like 98765 43210" aria-label="Your WhatsApp number" value="${esc(S.phone)}"></div>${privacy('to reach you about your wedding')}<div class="setfoot"><button class="btn red sm" data-ps>Save</button></div>`
    : `${BUDGETS.map((b, i) => `<button class="chip${S.budget && S.budget.label === b[0] ? ' on' : ''}" data-v="${i}">${b[0]}</button>`).join('')}<button class="linkb" data-v="nf">Not sure</button>`;
  const ed = el(`<div class="pedit" data-f="${f}">${html}</div>`); row.after(ed);
  const done = (what) => { updateHeader(); what ? plus1(what) : persist(); renderPlan(); renderSide(); };
  const inp = ed.querySelector('input'); if (inp && f === 'date') inp.onchange = () => { if (!inp.value || inp.value < todayISO()) return; S.date = dateFromISO(inp.value); S.days = S.date[1]; S.month = ''; saveProfile({ wedding_date: S.date[3] }); done('Wedding date'); };
  if (inp && f !== 'date') inp.onkeydown = e => { if (e.key === 'Enter') ed.querySelector('[data-hs],[data-gs],[data-ps]').click(); };
  ed.onclick = e => { const m = e.target.closest('[data-m]'), h = e.target.closest('[data-hn]');
    if (m) { S.date = null; S.month = m.dataset.m; saveProfile({ wedding_date: '', profile: { month: S.month } }); return done('Wedding month'); }
    if (h) { setHall(h.dataset.hn); return done('Mahal'); }
    if (e.target.closest('[data-hs]')) { if (!inp.value.trim()) return fieldErr(inp, 'Type the name, or tap one below'); setHall(inp.value); return done('Mahal'); }
    if (e.target.closest('[data-gs]')) { const n = Math.round(+inp.value); if (!(n >= 10 && n <= 20000)) { toast('Type a number between 10 and 20,000'); return inp.focus(); } setGuests(n); return done('Guests'); }
    const p = e.target.closest('[data-ps]'); if (p) return savePhone(inp, p, done);
    const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v, nf = v === 'nf';
    if (f === 'date') { S.date = null; S.month = ''; saveProfile({ wedding_date: '', profile: { month: '' } }); }
    if (f === 'hall') { S.hall = null; saveProfile({ hall: '' }); }
    if (f === 'guests') setGuests(GUESTS[+v][1]);
    if (f === 'budget') setBudget(nf ? null : BUDGETS[+v]);
    done(nf ? '' : f === 'guests' ? 'Guests' : 'Budget'); };
};
/* the team calls this number, so it only shows as saved once the server has it */
const savePhone = async (inp, btn, done) => { const phone = inp.value.trim(), had = S.phone; if (btn.disabled) return;
  if (!okPhone(phone)) return fieldErr(inp, 'Please check the number. It should have 10 digits, like 98765 43210');
  btn.disabled = true; btn.textContent = 'Saving…';
  try { if (isLive()) await API.call('/session/' + LV.lead, { method: 'PATCH', body: { phone } }); }
  catch (e) { btn.disabled = false; btn.textContent = 'Save'; return fieldErr(inp, e.status === 429 ? 'Too many tries. Please wait a few minutes.' : 'Could not save. Please check your internet and try again.'); }
  S.phone = phone; done(had ? '' : 'WhatsApp number'); if (had) toast('Your new number is saved'); };
const cancelMeeting = async (b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to cancel it'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Cancel meeting'; } }, 4000); return; }
  b.disabled = true; try { if (isLive()) await API.call('/meeting/cancel', { method: 'POST', body: { lead: LV.lead } }); } catch (e) { b.disabled = false; b.textContent = 'Cancel meeting'; delete b.dataset.sure; return toast('Could not cancel. Please check your internet and try again.'); }
  LV.meetAt = Date.now(); S.booked = null; persist(); bumpBadge(); renderPlan(); renderSide(); toast('Your meeting is cancelled'); };
$('#plan').addEventListener('click', e => {
  const tl = e.target.closest('[data-tl]'); if (tl) { readTale(V.functions.find(f => f.id === tl.dataset.tl)); return; }
  const rq = e.target.closest('[data-rq]'); if (rq) { dropReq(+rq.dataset.rq); return; }
  const r = e.target.closest('[data-rm]'); if (r) { removeItem(r.dataset.rm); return; }
  const qb = e.target.closest('[data-q]'); if (qb) { const [id, d] = qb.dataset.q.split('|'), v = S.items.get(id), q = qtyOf(v), st = q > 1000 ? 100 : q > 50 ? 50 : q > 20 ? 10 : 1; v.qty = Math.max(1, +d > 0 ? (Math.floor(q / st) + 1) * st : (Math.ceil(q / st) - 1) * st); persist(); renderPlan(); renderSide(); return; }
  const sb = e.target.closest('[data-sort]'); if (sb) { const id = sb.dataset.sort; S.sorted.has(id) ? S.sorted.delete(id) : S.sorted.add(id); persist(); renderPlan(); renderSide(); syncLearn(); return; }
  const stp = e.target.closest('[data-step]'); if (stp) return doStep(stp.dataset.step);
  if (e.target.closest('[data-fn]')) { tabHist.push(tab); go(1); setLearn('functions'); return; }
  if (e.target.closest('[data-move]')) { go(0); me('I want to change my meeting time'); runFlow(async () => { S.busyFlow = true; await bot('Sure. Pick a new time and the old one is replaced.', { ms: 400 }); await C.book(); await booked(); }); return; }
  const cb = e.target.closest('[data-cancel]'); if (cb) { cancelMeeting(cb); return; }
  const ef = e.target.closest('[data-edit]'); if (ef) { const s = V.services.find(x => x.id === ef.dataset.edit); if (s) openSvc(s); return; }
  const rf = e.target.closest('[data-rmf]'); if (rf) { S.funcs.delete(rf.dataset.rmf); persist(); renderPlan(); renderSide(); syncLearn(); return; }
  const ed = e.target.closest('[data-ed]'); if (ed) { editFact(ed.dataset.ed, ed.closest('.pf')); return; }
  if (e.target.closest('[data-share]')) { go(0); me('Can my family see my plan?'); runFlow(SCR.share); }
  if (e.target.closest('[data-book]') && !S.booked) { go(0); me('I’d like to book a meeting'); runFlow(SCR.book); }
});

/* ---------- first screen: what Vivaha is, and one button ---------- */
/* flower strings that fill the top of each arch */
const HANGING = `<svg class="hang" viewBox="0 0 100 80">${[[14, 6], [32, 4], [50, 3], [68, 4], [86, 6]].map(([x, n]) => Array.from({ length: n }, (_, k) => `<circle cx="${x}" cy="${6 + k * 9}" r="4.6" fill="${k % 2 ? '#e8a13a' : '#f3c25b'}"/>`).join('') + `<path d="M${x} ${n * 9 + 2}l3.4 7-3.4 5-3.4-5z" fill="#a3122a"/>`).join('')}</svg>`;
$('#arches').innerHTML = [['Catering', 0], ['Muhurtham mandap', 1], ['Candid photography', 2]].map(([n, i]) => { const s = V.svc(n) || V.services[i]; return `<span class="arch a${i}">${HANGING}${scene(s)}</span>`; }).join('');
petals($('#intro .iart'), 10);
const endIntro = (start = true) => { $('#intro').classList.add('gone'); if (start) enter(); };
$('#introGo').onclick = () => endIntro();
$('#introAsk').onsubmit = (e) => { e.preventDefault(); const t = $('#introIn').value.trim(); if (!t) return $('#introIn').focus(); endIntro(false); updateHeader(); LV.shown = true; chat.innerHTML = ''; $('#inp').value = t; sendTyped(); };

/* ---------- back (desktop) ---------- */
const tabHist = [];
const _go = go;
const backState = () => sheet.classList.contains('on') ? 'sheet' : tabHist.length ? 'tab' : '';
const doBack = () => { const st = backState(); if (st === 'sheet') closeSheet(); else if (st === 'tab') { _go(tabHist.pop()); } };
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b && +b.dataset.t !== tab) tabHist.push(tab); }, true);
$('#backBtn').onclick = doBack;
setInterval(() => { if (!document.hidden) $('#backBtn').disabled = !backState(); }, 300);

/* deep links: ?story=3 or #learn */
/* ---------- live backend (Cloudflare). Off on the GitHub Pages demo, where scripted answers run. ---------- */
const isLive = () => !!(window.API && API.live);
const LV = { lead: localStorage.getItem('vivaha-lead') || ('c_' + (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '').slice(0, 20) : Date.now().toString(36) + Math.random().toString(36).slice(2, 10))), after: -1, poll: null, planSent: '' };
try { localStorage.setItem('vivaha-lead', LV.lead); } catch (e) {}
const planJSON = () => JSON.stringify({ items: [...S.items].map(([id, v]) => { const [lo, hi] = itemSum(v); return { id, name: v.unit ? `${v.name} × ${qtyOf(v)}` : v.name, lo, hi }; }), checklist: [], functions: [...S.funcs] });
const syncPlan = () => { if (!isLive()) return; const p = planJSON(); if (p === LV.planSent) return; LV.planSent = p; API.call('/session/' + LV.lead, { method: 'PATCH', body: { plan: JSON.parse(p) }, keepalive: true }).catch(() => { LV.planSent = ''; }); };
setInterval(() => { if (!document.hidden) syncPlan(); }, 4000);
/* while the app is hidden (they switched to WhatsApp etc.) nothing runs in the background; it catches up on return */
document.addEventListener('visibilitychange', () => { syncPlan(); if (document.hidden) sendTaps(); if (!document.hidden && LV.poll) pollTeam(); });
/* team replies: remember the last one shown on this device, so anything sent while they were away shows on return */
const SEEN = 'vivaha-seen';
const teamMsg = (text) => { const html = esc(text).replace(/\n/g, '<br>'); logMsg('t', html); add(el(`<div class="msg team"><span class="who">Vivaha team · a real person</span>${html}</div>`)); teamHere(); };
const teamHere = () => { if (tab !== 0) { toast('The Vivaha team replied', ['Read', () => go(0)]); $$('#tabs [data-t="0"], #snav [data-t="0"]').forEach(b => { if (!b.querySelector('.newmsg')) b.append(el('<i class="newmsg" aria-label="New reply"></i>')); }); } };
/* the quotation from the team, with a Yes button. It stays the newest one: a changed quotation replaces the card */
const showQuote = (q) => { const old = $('.quotecard', chat), key = q ? q.id + (q.yes ? 'y' : '') : ''; if (!q) { old?.remove(); LV.quote = ''; return; } if (LV.quote === key && old) return; const fresh = !old || LV.quote.replace(/y$/, '') !== q.id; LV.quote = key;
  const till = q.until && new Date(q.until + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), rs = (n) => '₹' + n.toLocaleString('en-IN');
  const w = el(`<div class="card quotecard"><div class="ch">${ic('quote')}${tx('qT')}</div><div class="cb">${q.items.map(i => `<div class="qrow"><span>${esc(i.name)}</span><b>${rs(i.price)}</b></div>`).join('')}<div class="qrow tot"><span>${tx('qTot')}</span><b>${rs(q.total)}</b></div>${[q.note && esc(q.note), q.adv && tx('qAdv', { a: `${rs(Math.round(q.total * q.adv / 100))} (${q.adv}%)` }), till && tx('qTill', { d: till })].filter(Boolean).map(t => `<p>${t}</p>`).join('')}${q.yes ? `<p class="qok">${ic('check')} ${tx('qOk')}</p>` : `<button class="btn full red" data-qy>${tx('qYes')}</button><button class="btn full ghost" data-qa>${tx('qAsk')}</button><small class="vnote">${tx('qNote')}</small>`}</div></div>`);
  if (old && !fresh) old.replaceWith(w); else { old?.remove(); add(w); teamHere(); }
  w.onclick = async e => { const y = e.target.closest('[data-qy]'); if (e.target.closest('[data-qa]')) { await bot(tx('qHelp'), { ms: 300 }); $('#inp').focus(); return; } if (!y || y.disabled) return; y.disabled = true;
    try { showQuote((await API.call('/quote/yes', { method: 'POST', body: { lead: LV.lead, id: q.id } })).quote); }
    catch (er) { y.disabled = false; toast(er.status === 409 ? 'This quotation has changed. Please look at the new one.' : 'Could not send it. Please check your internet and try again.'); if (er.status === 409) pollTeam(); } }; };
const syncMeeting = (m) => { if (m === undefined) return; const b = S.booked; if (!m) { if (b && b.iso) { S.booked = null; persist(); updateHeader(); if (tab === 2) renderPlan(); toast('Your meeting was cancelled'); } return; }
  if (b && b.iso === m.day && b.time === m.time && b.place === m.place) return; const d = new Date(m.day + 'T00:00:00'), moved = b && b.iso; S.booked = { iso: m.day, day: m.dayText, time: m.time, place: m.place, name: (b && b.name) || S.name || 'You', long: d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' }) }; persist(); updateHeader(); if (tab === 2) renderPlan(); if (moved) ev(`Your meeting moved to ${S.booked.long}, ${S.booked.time} · ${esc(S.booked.place)}`); };
const pollTeam = async () => { if (LV.busy || !LV.shown) return; LV.busy = true; try {
  let after = LV.after; if (after < 0) { const s = localStorage.getItem(SEEN); after = s === null ? -1 : +s; }
  const t0 = Date.now(), first = after < 0, d = await API.call('/chat/' + LV.lead + '?after=' + Math.max(0, after)); LV.after = Math.max(0, after);
  let old = []; if (first) try { old = JSON.parse(localStorage.getItem(LOG) || '[]').map(x => x[1]); } catch (e) {} // no marker yet: show only team replies this device hasn't shown
  for (const m of d.messages) { LV.after = Math.max(LV.after, m.id); if (m.role === 'team' && !(m.data && m.data.quote) && !(first && old.includes(m.text.trim().slice(0, 600)))) teamMsg(m.text); }
  localStorage.setItem(SEEN, LV.after); if (t0 > (LV.meetAt || 0)) syncMeeting(d.meeting); showQuote(d.quote); // skip an answer that left before they booked or cancelled
} catch (e) {} finally { LV.busy = false; } };
const startPoll = () => { if (LV.poll || !window.API) return; LV.poll = 1; API.ready.then(on => { if (!on) return; pollTeam(); LV.poll = setInterval(() => { if (!document.hidden) pollTeam(); }, 7000); }); };
const fnCards = (list) => { const w = add(el(`<div class="hscroll">${list.map((f, i) => `<div class="scard" style="--i:${i}" data-f="${f.id}"><div class="pic">${scene(f, 'func')}</div><div class="txt"><b>${esc(f.name)}</b><small>${esc(f.sub)}</small><div class="acts"><button>Read more</button></div></div></div>`).join('')}</div>`)); w.onclick = e => { const c = e.target.closest('[data-f]'); if (c) openFunc(V.functions.find(f => f.id === c.dataset.f)); }; };
const liveAsk = async (t, retry = false, askAI = false) => {
  const ft = !S.whisper && !T.hush && taleFor(t); if (ft) return tellTale(ft);
  TAP.on = false; if (TAP.list.length && TAP.list[TAP.list.length - 1][0] === 'm') TAP.list.pop(); // /chat saves this question itself
  const early = TAP.list.length ? Promise.race([sendTaps(), new Promise(ok => setTimeout(ok, 1200))]) : null; // earlier taps go first, so the order stays right
  CTX = /price|cost|evlo|how much|rate|budget/i.test(t) ? 'cost' : /book|meet/i.test(t) ? 'book' : /photo|video|drone|album/i.test(t) ? 'photo' : /food|cater|sapadu|menu|cake/i.test(t) ? 'food' : /makeup|hair|saree|mehendi artist|beauty/i.test(t) ? 'beauty' : /music|nadaswaram|band|dj|dance/i.test(t) ? 'music' : /priest|vadhyar|ritual|homam|pooja/i.test(t) ? 'rituals' : /invit|gift|card/i.test(t) ? 'invites' : /guest|room|transport|car|parking/i.test(t) ? 'guests' : /garland|maalai|jasmine|flower/i.test(t) ? 'flowers' : /haldi|mehendi/i.test(t) ? 'haldi' : /decor|stage|mandap|entrance/i.test(t) ? 'decor' : 'general';
  const set = LOADS[CTX] || LOADS.general, tl = add(el(`<div class="typing">${ldr}<div class="lt"><b class="tw">Vivaha AI is typing…</b><span>${pick(set)}</span><div class="bar"></div></div></div>`));
  const swap = setInterval(() => { const sp = tl.querySelector('span'); if (sp) sp.textContent = pick(set.concat(LOADS.general)); }, 2200);
  if (early) await early;
  let d; if (!navigator.onLine) d = { error: 'offline' }; else try { d = await API.call('/chat', { method: 'POST', body: S.whisper ? { text: t, whisper: true, who: S.whoFor } : { lead: LV.lead, text: t, retry, askAI, who: S.whoFor } }); } catch (e) { d = { error: e.status === 429 ? 'slow' : !navigator.onLine ? 'offline' : 'net' }; }
  clearInterval(swap); tl.remove();
  S.asking = !!d.asking; T.skip = !!(d.asking || d.wants || d.waiting || d.offer || d.story || d.human || d.safety); if (d.safety && !T.hush) { T.hush = true; keepTales(); } // no cheerful story offer after these, and none at all after a serious message
  if (d.waiting) { startPoll(); if (d.lang) S.lang = d.lang; if (LV.told) { ev('Sent to the Vivaha team ✓'); } else { LV.told = 1; await bot(tx('team'), { ms: 300 }); } chips([[tx('ask'), () => liveAsk(t, true, true)], [tx('wait'), async () => {}]]); return; }
  if (!d.reply && !(d.services || []).length) return missed(t, d.error, retry);
  if (!S.whisper) startPoll();
  if (d.lang) S.lang = d.lang;
  learnFacts(d.facts || {});
  const own = (d.reply || '').trim(), low = d.ask && own.endsWith(d.ask) && own !== d.ask && (d.services || []).length ? d.ask : '', said = low ? own.slice(0, -low.length).trim() : own; // their photos first, then the question right above its answers
  if (said) await bot(esc(said).replace(/\n/g, '<br>'), { ms: 250, id: d.safety ? 0 : d.id });
  if (d.human) return chips([[tx('person'), 'person'], [tx('plan'), () => go(2)]]); // how Vivaha earns: the owner answers that
  if (d.story) { C.story(); if (!await goOn()) chips([[tx('plan'), () => go(2)]]); return; }
  if (d.safety) return; // a serious message: no cards, no buttons
  const svcs = (d.services || []).map(id => V.services.find(s => s.id === id)).filter(Boolean).slice(0, ['where', 'book', 'cost'].includes(d.intent) ? 4 : 1);
  if (d.menus) C.menus(d.menus); else if (svcs.length && !d.wants) C.svc(svcs); // after all the decoration answers, the summary stands alone
  if (d.request) { keepReq(d.request); C.request(); }
  else if (svcs.length && d.intent === 'where') C.who(svcs[0]);
  const fns = svcs.length ? [] : (d.functions || []).map(id => V.functions.find(f => f.id === id)).filter(Boolean).slice(0, 1);
  if (fns.length) fnCards(fns);
  if (d.intent === 'book' && !S.booked) { CTX = 'book'; await C.book(); await booked(); return; }
  if (d.intent === 'person') { await SCR.person(); return; }
  if (d.intent === 'studio') await SCR.studio();
  else if (d.intent === 'share') C.share();
  const one = svcs.length === 1 ? svcs[0] : null, askFor = d.quote ? svcs[0] : one;
  /* photos and talk first: the quotation button leads only when they ask the price or who is better, and waits at the end once they stay with one service */
  const talked = one ? ((S.talk = S.talk || {})[one.id] = (S.talk[one.id] || 0) + 1) : 0;
  const sendQ = askFor && !d.request && (d.quote || talked > 1) ? [[tx('sendq'), () => SCR.askVendor(askFor, '', d.wants || '')]] : [];
  const extra = d.request && one && hasWho(one) ? [[tx('who'), async () => { S.busyFlow = true; C.who(one); }]] : d.quote ? sendQ : [];
  const next = (d.offer ? [[tx('storyYes'), () => liveAsk(tx('storyYes'))]] : []).concat((d.chips || []).filter(Boolean).map(c => [c, () => liveAsk(c)]));
  if (low) await bot(esc(low), { ms: 400 });
  if (d.asking && !d.quote) return chips(next); // one easy question: only its answers
  chips(extra.concat(next).slice(0, !d.quote && sendQ.length ? 3 : 4).concat(d.quote ? [] : sendQ));
};
/* when the AI can't answer: offline -> send when back; too fast -> wait a minute; else one "Try again", then the built-in answer */
const missed = async (t, why, retried) => {
  if (why === 'offline') {
    await bot(tx('offline'), { ms: 200 });
    LV.queued = t; return;
  }
  if (why === 'slow') { await bot(tx('slow'), { ms: 200 }); chips([[tx('again'), () => liveAsk(t, true)]]); return; }
  if (retried) { TAP.on = !S.whisper; return route(t)(); } // still no answer: the built-in answer, as before
  await bot(tx('miss'), { ms: 200 });
  chips([[tx('again'), () => liveAsk(t, true)]]);
};
addEventListener('online', () => { const t = LV.queued; if (!t || !isLive()) return; LV.queued = ''; toast('Back online ✓'); runFlow(() => liveAsk(t, true)); });
/* facts the AI picked up from what they typed */
const learnFacts = (f) => {
  if (f.budget && !S.budget) { const n = parseBudget(f.budget); if (n >= 50000) { S.budget = { label: '₹' + (n >= 1e5 ? +(n / 1e5).toFixed(1) + 'L' : Math.round(n / 1e3) + 'k'), max: n }; plus1('Budget'); } }
  if (f.wedding_date && !S.date && /^\d{4}-\d\d-\d\d$/.test(f.wedding_date)) { const d = dateFromISO(f.wedding_date); if (d[1] > 0) { S.date = d; S.days = d[1]; updateHeader(); plus1('Wedding date'); } }
  if (f.name && !S.name) { S.name = String(f.name).split(' ')[0]; updateHeader(); persist(); }
};
const learnCount = () => { const n = $('#learnCount'); if (n) n.textContent = V.functions.length + V.services.length; };
learnCount();
document.addEventListener('vivaha:live', () => {
  learnCount();
  fixItems(); renderSide();
  $('#learn').dataset.init = ''; if (tab === 1) renderLearn(true); if (tab === 2) renderPlan();
});
/* ---------- chat with a real person ---------- */
$('#humanBtn').onclick = () => { closeDrawer(); go(0); me('I’d like to talk to a real person'); runFlow(SCR.person); };
document.addEventListener('vivaha:live', () => { const a = $('#adminLink'); if (a) a.style.display = 'none'; $$('.shead, #stories').forEach(x => x.style.display = 'none'); if (S.hall) S.hall = V.halls.find(h => h.name === S.hall.name) || S.hall; });
/* one tap to the team on WhatsApp, as soon as the owner has typed the number in admin > Catalogue > My business */
const waLink = () => { const a = $('#waLink'), n = String(V.vendor.whatsapp || '').replace(/\D/g, ''), num = n.length === 10 ? '91' + n : n; a.hidden = num.length < 11; if (!a.hidden) a.href = `https://wa.me/${num}?text=${encodeURIComponent('Hi Vivaha team, I have a question about my wedding.')}`; };
waLink(); document.addEventListener('vivaha:live', waLink);
$('#personLink').onclick = () => $('#humanBtn').onclick();
$('#ttl').parentElement.onclick = () => { if (tab !== 2) { tabHist.push(tab); go(2); } };
/* bring back what this device already told us */
(() => { try { const m = JSON.parse(localStorage.getItem(ME) || 'null'); if (!m) return; Object.assign(S, { name: m.name || '', month: m.month || '', guests: +m.guests || 0, budget: m.budget || null, phone: m.phone || '', booked: m.booked || null, dateAsked: m.dateAsked, hallAsked: m.hallAsked, budgetAsked: m.budgetAsked, lang: m.lang || 'en', reqs: Array.isArray(m.reqs) ? m.reqs : [] });
  if (m.date) { S.date = dateFromISO(m.date); S.days = S.date[1]; } if (m.hall) S.hall = V.halls.find(h => h.name === m.hall) || { name: m.hall, area: '', cap: '', stage: '', note: '' };
  (m.items || []).forEach(([id, v]) => S.items.set(id, v)); (m.funcs || []).forEach(f => S.funcs.add(f)); (m.sorted || []).forEach(g => S.sorted.add(g)); fixItems(); if (S.booked && S.booked.iso && S.booked.iso < todayISO()) S.booked = null; bumpBadge(); updateHeader(); } catch (e) {} })();
setInterval(persist, 3000);
/* add to home screen: Android/desktop Chrome hands us the prompt; iPhone users use Share > Add to Home Screen */
let installEv = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; $('#installBtn').hidden = false; });
$('#installBtn').onclick = async () => { if (!installEv) return; installEv.prompt(); await installEv.userChoice.catch(() => {}); installEv = null; $('#installBtn').hidden = true; };
addEventListener('appinstalled', () => { $('#installBtn').hidden = true; toast('Vivaha is on your home screen ✿'); });
/* start over: forget this device's plan and chat */
$('#startOver').onclick = (e) => { const b = e.currentTarget, t = b.querySelector('.lbl'); if (!b.dataset.sure) { b.dataset.sure = 1; t.textContent = 'Tap again to clear everything'; setTimeout(() => { delete b.dataset.sure; t.textContent = 'Start over'; }, 3500); return; } try { localStorage.removeItem(ME); localStorage.removeItem(LOG); localStorage.removeItem(TALES); localStorage.removeItem('vivaha-lead'); localStorage.removeItem(SEEN); } catch (er) {} location.href = location.pathname; };
/* Admin edits in another tab show up here live */
addEventListener('storage', e => { if (e.key === V.VSTORE && !isLive()) { V.vendors = V.mergeVendors(V.savedVendors()); return; } if (e.key !== V.STORE) return; V.useData(V.loadSaved() || JSON.parse(JSON.stringify(V.defaultData))); learnCount(); $('#learn').dataset.init = ''; if (tab === 1) renderLearn(true); if (tab === 2) renderPlan(); toast(V.vendor.short + ' updated the catalogue ✿'); });
const qs = new URLSearchParams(location.search);
if (qs.has('story') || location.hash === '#learn') endIntro();
else if (S.name || S.dateAsked || localStorage.getItem(LOG)) endIntro(); // returning on this device: straight back to the chat
if (qs.has('story')) setTimeout(() => playStory(Math.min(STORIES.length - 1, +qs.get('story') || 0)), 300);
if (location.hash === '#learn') { enter(true); go(1); }
})();
