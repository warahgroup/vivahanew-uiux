/* Vivaha couple app prototype. Scripted chat, Learn catalogue, My plan. No network. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const screen = $('#screen');
$$('[data-ic]').forEach(e => e.innerHTML = ic(e.dataset.ic));
$$('[data-theme-btn]').forEach(b => b.innerHTML = themeIcon());
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
const k = n => n >= 100 ? '₹' + (n / 100).toFixed(n % 100 ? 2 : 0).replace(/\.?0+$/, '') + 'L' : '₹' + Math.round(n) + 'k';

/* ---------- state ---------- */
const S = { name: '', date: null, days: 68, hall: null, month: '', budget: null, phone: '', items: new Map(), check: new Set(), done: new Set(), funcs: new Set(), about: {}, booked: null, whisper: false, priceAsks: 0, answers: 0 };
/* remember the couple on this device, so a refresh doesn't ask everything again */
const ME = 'vivaha-me';
const persist = () => { if (S.story) return; try { localStorage.setItem(ME, JSON.stringify({ name: S.name, date: S.date && S.date[3], hall: S.hall && S.hall.name, month: S.month, budget: S.budget, phone: S.phone, items: [...S.items], funcs: [...S.funcs], booked: S.booked, dateAsked: S.dateAsked, hallAsked: S.hallAsked, budgetAsked: S.budgetAsked, lang: S.lang })); } catch (e) {} };
/* fixed lines follow the language the person types in (English or Tanglish) */
const TG = /\b(enna|epdi|eppadi|evlo|venum|irukku|iruku|illa|panna|romba|nalla|semma|theriyum|kudunga|kodunga|mudiyuma|unga|namma|neenga|konjam|thaan|dhaan|pathi|venuma|iruka|panrom|solren|vandhu|vanthu|sollunga|pannalam|aagum|aaguma|eppo|yenna|kalyanam|ponnu|maapillai)\b/i;
const langOf = (t) => (String(t).match(TG) ? 'tanglish' : 'en');
const TX = {
  date: ['Nice to meet you, {n}! When is the wedding?', 'Nice to meet you, {n}! Kalyanam eppo?'],
  dateNF: ['No problem! Do you have a month in mind?', 'Paravaillai! Edhavadhu month mind la irukka?'],
  monthOk: ['{m}, lovely. Most families fix the exact muhurtham with their family priest or astrologer. Good mahals get booked early, so it helps to start now.', '{m}, super! Exact muhurtham family priest or josiyar kitta fix pannuvanga. Nalla mahal seekiram book aayidum, so ippove start pannalam.'],
  monthNo: ['That’s fine. You can add it later in My plan.', 'Seri, apram My plan la add pannikalam.'],
  soon: ['That’s very soon, only {d} days to go! 🌸 Let’s focus on the must-haves first.', 'Romba close ah irukku, innum {d} days thaan! 🌸 Must-haves first paakalam.'],
  mid: ['{d} days to go. A perfect time to plan without rush ✨', 'Innum {d} days irukku. Rush illama plan panna perfect time ✨'],
  far: ['{d} days to go, lovely! Plenty of time to plan it well ✨', 'Innum {d} days irukku, super! Nalla time irukku plan panna ✨'],
  hall: ['Which mahal is it at?', 'Endha mahal la?'],
  hallOk: ['Lovely, <b>{h}</b> is noted.', 'Super, <b>{h}</b> note pannikitten.'],
  hallNo: ['No problem. You can add it later in My plan.', 'Paravaillai, apram My plan la add pannalam.'],
  explore: ['What would you like to explore first? Tap one, or just ask me anything 💬', 'Mudhalla enna paakalam? Onnu tap pannunga, illa enna venalum kelunga 💬'],
  exploreBack: ['What shall we look at today?', 'Innaiku enna paakalam?'],
  back: ['Welcome back, <b>{n}</b>! 🌸 Your plan is saved.', 'Welcome back <b>{n}</b>! 🌸 Unga plan save aagi irukku.'],
  budget: ['Quick one, {n}: what’s your rough total budget for the wedding? It helps me suggest ideas that fit 💛', 'Oru chinna question {n}: total wedding budget evlo plan panreenga? Adhuku etha maari ideas solren 💛'],
  budgetOk: ['Got it! I’ll keep ideas within that. You can see it against your total in My plan ✨', 'Seri! Adhukulla ideas solren. My plan la total kooda compare pannalam ✨'],
  budgetNo: ['No problem. You can add it any time in My plan.', 'Paravaillai, eppo venalum My plan la add pannalam.'],
  samples: ['Here are a few looks for <b>{s}</b>. Tap the one you like ♡', '<b>{s}</b> ku sila looks. Pidicha onna tap pannunga ♡'],
  quoteQ: ['Like any of these? Want a quote?', 'Edhavadhu pidichiruka? Quote venuma?'],
  saved: ['Saved <b>{s}</b> to your plan ♡', '<b>{s}</b> unga plan la save aayiduchu ♡'],
  booked: ['Done, {n}! One of our Vivaha team members will chat with you or call you soon 🌸', 'Done {n}! Engal Vivaha team la oruthar seekiram chat or call pannuvanga 🌸'],
  q: ['Get a quote', 'Quote venum'], save: ['Save to plan', 'Plan la save'], other: ['Show something else', 'Vera edhavadhu'], plan: ['See my plan', 'En plan paakanum']
};
const tx = (k, v = {}) => (TX[k][S.lang === 'tanglish' ? 1 : 0] || TX[k][0]).replace(/\{(\w)\}/g, (_, x) => v[x] ?? '');
const LOG = 'vivaha-log';
const logMsg = (r, html) => { if (S.story || S.onboard) return; try { const t = document.createElement('div'); t.innerHTML = html; const text = t.textContent.trim(); if (!text) return; const a = JSON.parse(localStorage.getItem(LOG) || '[]'); a.push([r, text.slice(0, 600)]); localStorage.setItem(LOG, JSON.stringify(a.slice(-14))); } catch (e) {} };
const BUDGETS = [['Under ₹3L', 300000], ['₹3L to ₹6L', 600000], ['₹6L to ₹10L', 1000000], ['₹10L to ₹20L', 2000000], ['₹20L+', 3000000]];
const parseBudget = (t) => { const m = String(t || '').replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*(l|lakh|lakhs|lac|k|thousand|cr|crore)?/i); if (!m) return 0; const n = +m[1], u = (m[2] || '').toLowerCase(); return Math.round(u.startsWith('l') ? n * 1e5 : u.startsWith('c') ? n * 1e7 : u.startsWith('k') || u === 'thousand' ? n * 1e3 : n < 1000 ? n * 1e5 : n); };

/* ---------- mascot: the Vivaha AI jasmine ---------- */
const mascot = (sz = 74) => `<svg viewBox="0 0 80 80" width="${sz}" height="${sz}" aria-hidden="true">
  <g transform="translate(40 40)">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="13" ry="21" transform="rotate(${a}) translate(0 -18)" fill="#fffdf6" stroke="#e8c874" stroke-width="1.5"/>`).join('')}</g>
  <circle cx="40" cy="40" r="15" fill="#f3d27a" stroke="#c9a24a" stroke-width="1.5"/>
  <ellipse class="eye" cx="34.5" cy="38.5" rx="2" ry="2.6" fill="#3a0a12"/><ellipse class="eye" cx="45.5" cy="38.5" rx="2" ry="2.6" fill="#3a0a12"/>
  <circle cx="31" cy="44" r="2.8" fill="#f29aa8" opacity=".75"/><circle cx="49" cy="44" r="2.8" fill="#f29aa8" opacity=".75"/>
  <path d="M36 45q4 4 8 0" fill="none" stroke="#3a0a12" stroke-width="1.6" stroke-linecap="round"/></svg>`;
$('#mascotW').innerHTML = mascot(74);
$('#mascotT').innerHTML = mascot(34); $('#mascotS').innerHTML = mascot(30);
const ldr = `<svg class="ldr" viewBox="0 0 24 24"><path pathLength="1" d="M12 19c-2.5-3-2.5-8 0-12 2.5 4 2.5 9 0 12z"/><path pathLength="1" d="M12 19c-4-.5-7-3.5-8-8 4 .5 7 3.5 8 8z"/><path pathLength="1" d="M12 19c4-.5 7-3.5 8-8-4 .5-7 3.5-8 8z"/><path pathLength="1" d="M5 21.5h14"/></svg>`;

/* ---------- welcome ---------- */
$('#mpet').innerHTML = Array.from({ length: 16 }, (_, i) => `<ellipse cx="100" cy="40" rx="9" ry="26" fill="none" stroke="#e8c874" stroke-width=".6" transform="rotate(${i * 22.5} 100 100)"/>`).join('');
const dates = [['14 Feb 2027', 68, 'Sun'], ['22 Jan 2027', 45, 'Fri'], ['7 Mar 2027', 89, 'Sun'], ['30 Apr 2027', 143, 'Fri'], ['Not fixed yet', 0, '']];
$('#wdates').innerHTML = dates.map((d, i) => `<button class="chip gold${i === 0 ? ' on' : ''}" data-i="${i}">${d[2] ? d[2] + ', ' : ''}${d[0]}</button>`).join('');
$('#whall').innerHTML = V.halls.map(h => `<option>${h.name}</option>`).join('') + '<option>Not booked yet</option>';
let wd = 0;
$('#wdates').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; $$('#wdates .chip').forEach(c => c.classList.remove('on')); b.classList.add('on'); wd = +b.dataset.i; });
const petals = (host, n = 14) => { if (reduce) return; for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.className = 'fall'; s.style.left = Math.random() * 100 + '%'; s.style.background = ['#a3122a', '#fff3df', '#f7c6d0', '#e8c874'][i % 4]; s.style.setProperty('--sx', (Math.random() - .5) * 160 + 'px'); s.style.animationDuration = 8 + Math.random() * 9 + 's'; s.style.animationDelay = -Math.random() * 14 + 's'; s.style.width = s.style.height = 7 + Math.random() * 8 + 'px'; host.appendChild(s); } };
petals($('#welcome'), 18);

const enter = (quiet) => {
  $('#welcome').classList.add('gone');
  updateHeader();
  if (!quiet) setTimeout(() => runFlow(SCR.welcome), 300);
};
const saveProfile = (body) => { if (window.API) API.ready.then(on => on && API.call('/session/' + LV.lead, { method: 'PATCH', body }).catch(() => {})); };

function updateHeader() {
  $('#tsub').textContent = (S.date ? S.date[0].replace(/ \d{4}$/, '') : S.month ? 'Around ' + S.month : 'Date not fixed') + ' · ' + (S.hall ? S.hall.name : 'Mahal not set');
  $('#cd').textContent = S.date ? S.days : '–'; $('#meSub').textContent = S.date ? S.days + ' days to go' : S.month ? 'Around ' + S.month : 'Date not fixed yet'; $('#meName').textContent = S.name || 'You';
}

/* ---------- tabs ---------- */
let tab = 0;
const go = t => { tab = t; $$('#snav button').forEach(b => b.classList.toggle('on', +b.dataset.t === t)); closeDrawer(); $('#track').style.transform = `translateX(-${t * 33.3334}%)`; $('#ind').style.transform = `translateX(${t * 100}%)`; $$('#tabs button').forEach(b => b.classList.toggle('on', +b.dataset.t === t)); if (t === 1) renderLearn(); if (t === 2) renderPlan(); };
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.t); });
$('#snav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { if (+b.dataset.t !== tab) tabHist.push(tab); go(+b.dataset.t); } });
const openDrawer = () => { $('#sbar').classList.add('on'); $('#sbScrim').classList.add('on'); };
function closeDrawer() { $('#sbar').classList.remove('on'); $('#sbScrim').classList.remove('on'); }
$('#menuBtn').onclick = openDrawer; $('#sbClose').onclick = closeDrawer; $('#sbScrim').onclick = closeDrawer;

/* ---------- effects ---------- */
let tt;
const toast = (t) => { const x = $('#toast'); x.textContent = t; x.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => x.classList.remove('on'), 2200); };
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
const bot = async (html, o = {}) => { await typing(o.lo, o.ms || 700 + Math.min(1400, html.length * 9)); logMsg('b', html); return add(el(`<div class="msg bot">${html}<div class="mact"><button data-tip="Copy" aria-label="Copy" data-m="copy">${ic('copy')}</button><button data-tip="Love it" aria-label="Love it" data-m="love">${ic('heart')}</button><button data-tip="Helpful" aria-label="Helpful" data-m="good">${ic('thumb')}</button><button data-tip="Say it again" aria-label="Say it again" data-m="again">${ic('refresh')}</button></div></div>`)); };
chat.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; const m = b.dataset.m, msg = b.closest('.msg');
  if (m === 'copy') { navigator.clipboard?.writeText(msg.firstChild.textContent || msg.textContent).catch(() => {}); toast('Copied'); }
  if (m === 'love') { b.classList.toggle('on'); b.innerHTML = ic(b.classList.contains('on') ? 'heartf' : 'heart'); if (b.classList.contains('on')) burst(b); }
  if (m === 'good') { b.classList.toggle('on'); toast('Thanks! Vivaha AI learns from this'); }
  if (m === 'again') { msg.animate([{ opacity: 1 }, { opacity: .3 }, { opacity: 1 }], { duration: 600 }); toast('Vivaha AI will say it another way'); } });
const team = async (html) => { await typing('Writing to you…', 1200, { who: 'Vivaha team' }); logMsg('t', html); return add(el(`<div class="msg team"><span class="who">Vivaha team · a real person</span>${html}</div>`)); };
const me = (t) => (logMsg('m', esc(t)), add(el(`<div class="msg me">${S.whisper ? '<span class="who">🤫 anonymous</span>' : ''}${esc(t)}</div>`)));
const ev = (t) => add(el(`<div class="event">${t}</div>`));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const chips = (list) => { lastChips = list; $$('.qchips', chat).forEach(c => c.remove()); const c = add(el(`<div class="qchips">${list.map((x, i) => `<button class="chip" data-i="${i}">${iconLabel(x[0])}</button>`).join('')}</div>`)); c.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const x = list[+b.dataset.i]; c.remove(); lastChips = []; me(stripSym(x[0])); runFlow(typeof x[1] === 'function' ? x[1] : SCR[x[1]]); }; };
const typeInto = async (t) => { const i = $('#inp'); i.value = ''; for (const ch of t) { i.value += ch; await sleep(reduce ? 0 : 28); } await sleep(250); i.value = ''; me(t); };
const runFlow = async (fn) => { const tk = ++token; try { await fn(tk); if (fn !== SCR.welcome && !S.story && tk === token) { S.answers++; if (S.name && !S.budget && !S.budgetAsked && !S.booked && (S.answers >= 2 || S.items.size)) await askBudget(); } } catch (e) { if (!(e instanceof Cancel)) console.error(e); } };
let lastChips = [];
/* +1 moment: every new fact lands in My plan */
const planCount = () => S.items.size + S.funcs.size + (S.date || S.month ? 1 : 0) + (S.hall ? 1 : 0) + (S.budget ? 1 : 0) + (S.booked ? 1 : 0);
const plus1 = (what) => { bumpBadge(); toast('+1 added to your plan · ' + what); persist(); if (tab === 2) renderPlan(); };
const askBudget = async () => { S.budgetAsked = true; persist(); const keep = lastChips; $$('.qchips', chat).forEach(c => c.remove());
  await bot(tx('budget', { n: esc(S.name) }), { ms: 600 });
  const w = add(el(`<div class="card ask1"><div class="cb"><label>Total wedding budget</label><div class="bpick">${BUDGETS.map(([l], i) => `<button class="chip" data-b="${i}">${l}</button>`).join('')}</div><button class="chip nf" data-nf>Not sure yet</button></div></div>`));
  const pickB = await new Promise(res => w.onclick = e => { const b = e.target.closest('[data-b]'); if (b) res(BUDGETS[+b.dataset.b]); if (e.target.closest('[data-nf]')) res(null); });
  w.remove();
  if (pickB) { S.budget = { label: pickB[0], max: pickB[1] }; me(pickB[0]); saveProfile({ budget: pickB[0] }); plus1('Budget'); await bot(tx('budgetOk'), { ms: 500 }); }
  else { me('Not sure yet'); await bot(tx('budgetNo'), { ms: 400 }); }
  if (keep.length) chips(keep);
};

/* ---------- chat cards ---------- */
const C = {};
const pl = (n, w) => `<b>${n}</b>${w}${n === 1 ? '' : 's'}`;
const WD = { Sun: 'Sunday', Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' };
C.date = () => { const d = S.date || ['14 Feb 2027', 68, 'Sun']; const [dd, mm, yy] = d[0].split(' '), w = Math.floor(d[1] / 7), mo = Math.floor(d[1] / 30); return add(el(`<div class="card datecard"><small>${WD[d[2]] || d[2]} · your big day</small><div class="big">${dd} · ${mm} · ${yy}</div><small>Vivaha AI saved your date ✿</small><div class="row3"><div>${pl(d[1], 'day')}</div>${w ? `<div>${pl(w, 'week')}</div>` : ''}${mo ? `<div>${pl(mo, 'month')}</div>` : ''}</div></div>`)); };
C.hall = () => { const h = S.hall || V.halls[0]; return add(el(`<div class="card hallcard"><div class="ch">${ic('sparkle')}We know your hall</div><div class="cb"><div class="hrow"><div class="himg">${art('temple')}</div><ul><li><b>${h.name}</b></li><li>${h.area} · ${h.cap}</li><li>${h.stage}</li><li style="color:var(--red)">♡ ${h.note}</li></ul></div></div></div>`)); };
C.svc = (names) => { const list = names.map(n => typeof n === 'string' ? V.svc(n) : n).filter(Boolean).slice(0, 4); if (list.length === 1) return C.topic(list[0]); const w = add(el(`<div class="hscroll row4" data-swipe>${list.map((s, i) => scard(s, i)).join('')}</div>`)); bindScards(w); return w; };
const inPlan = (s) => S.items.has(s.id);
const addLbl = (s) => inPlan(s) ? ic('check') + ' Added' : ic('plus') + ' Add to plan';
/* one service, explained on a card: picture, what it is, price range, then samples */
C.topic = (s) => { const w = add(el(`<div class="card topic" data-id="${s.id}"><div class="tpic" data-a="more">${scene(s)}</div><div class="cb"><div class="tt"><b>${esc(s.name)}</b><span class="tprice">${V.priceOf(s)}</span></div><p>${esc(short(s.blurb))}</p><div class="tacts"><button class="btn sm red" data-a="samples">${ic('photo')} See sample images</button><button class="btn sm ghost addp${inPlan(s) ? ' on' : ''}" data-a="add">${addLbl(s)}</button></div></div></div>`)); bindScards(w); return w; };
const short = (t) => { const x = String(t || '').split(/(?<=[.!?])\s/)[0]; return x.length > 150 ? x.slice(0, 147) + '…' : x; };
const LOOKS = ['Classic', 'Pastel', 'Royal', 'Minimal'];
/* four samples in one row: the owner's real photos first, then drawn looks */
C.samples = async (s) => { CTX = LOADS[s.group] ? s.group : 'general';
  const opt = (s.options || []).find(o => o[1] && o[1].length >= 3), names = opt ? opt[1].slice(0, 4).concat(LOOKS).slice(0, 4) : LOOKS, ph = (s.photos || []).slice(0, 4);
  await bot(tx('samples', { s: esc(S.lang === 'tanglish' ? s.name : s.name.toLowerCase()) }), { lo: 'Finding pretty samples…', ms: 700 });
  const w = add(el(`<div class="samples" data-swipe>${names.map((n, i) => `<button class="smp v${i}" data-n="${esc(n)}" style="--i:${i}"><span class="spic">${ph[i] ? `<img src="${esc(ph[i])}" alt="" loading="lazy">` : scene(s) + '<em class="sk">Idea sketch</em>'}</span><small>${ph[i] ? 'Photo ' + (i + 1) : esc(n)}</small><i>${ic('heartf')}</i></button>`).join('')}</div>`));
  let look = '';
  w.onclick = e => { const b = e.target.closest('.smp'); if (!b) return; w.querySelectorAll('.smp').forEach(x => x.classList.toggle('on', x === b)); look = b.dataset.n; burst(b); };
  await sleep(500);
  await bot(tx('quoteQ'), { ms: 500 });
  chips([[tx('q'), () => { if (!inPlan(s)) addItem(s, 1, look); return SCR.quote(s); }], [tx('save'), async () => { if (!inPlan(s)) addItem(s, 1, look); await bot(tx('saved', { s: esc(itemName(s, look)) }), { ms: 400 }); chips([[tx('q'), () => SCR.quote(s)], [tx('plan'), () => go(2)], [tx('other'), () => other(s)]]); }], [tx('other'), () => other(s)]]);
};
const itemName = (s, look) => look ? `${s.name} · ${look}` : s.name;
const addItem = (s, f = 1, look = '') => { S.items.set(s.id, { name: itemName(s, look), lo: Math.round(s.lo * f), hi: Math.round(s.hi * f), motif: s.motif, group: s.group }); syncLearn(); plus1(s.name); };
const other = (s) => isLive() ? liveAsk(`Show me something other than ${s.name}`) : (async () => { const alt = V.services.filter(x => x.group === s.group && x.id !== s.id && !x.hidden); const n = alt[Math.floor(Math.random() * alt.length)] || V.services[0]; await bot(`How about <b>${esc(n.name.toLowerCase())}</b>? ${esc(short(n.blurb))}`); C.topic(n); chips([['Something else', () => other(n)], ['See my plan', () => go(2)]]); })();
const scard = (s, i) => `<div class="scard" style="--i:${i}" data-id="${s.id}"><div class="pic" data-a="more"><button class="heart${inPlan(s) ? ' on' : ''}" aria-label="Save">${ic('heartf')}</button>${scene(s)}</div><div class="txt"><b>${s.name}</b><small>${V.priceOf(s)}</small><div class="acts"><button class="addp${inPlan(s) ? ' on' : ''}" data-a="add">${addLbl(s)}</button><button data-a="samples">Samples</button></div></div></div>`;
const bindScards = (w) => w.addEventListener('click', e => { const c = e.target.closest('[data-id]'); if (!c) return; const s = V.services.find(x => x.id === c.dataset.id); if (!s) return; if (e.target.closest('.heart') || e.target.closest('[data-a=add]')) { const h = c.querySelector('.heart'), ab = c.querySelector('[data-a=add]'); save(s, h || ab); if (ab) { ab.classList.toggle('on', inPlan(s)); ab.innerHTML = addLbl(s); } } else if (e.target.closest('[data-a=samples]')) { me('Show me samples of ' + s.name.toLowerCase()); runFlow(() => C.samples(s)); } else if (e.target.closest('[data-a=more]')) openSvc(s); });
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
const PRIVACY = 'We only use your number to contact you about your wedding.';
C.book = () => {
  const vd = V.vendor, md = vd.meetDays && vd.meetDays.length ? vd.meetDays : ['Sat'];
  const DAYS = fitDays(md), days = DAYS.map(d => d.label);
  const slots = vd.meetSlots && vd.meetSlots.length ? vd.meetSlots : ['4 PM'], places = vd.meetPlaces && vd.meetPlaces.length ? vd.meetPlaces : ['Studio'], si = Math.min(1, slots.length - 1);
  const w = add(el(`<div class="card book"><div class="ch">${ic('sparkle')}Meet the Vivaha team</div><div class="cb"><div class="bform"><div class="days">${days.map((d, i) => `<button class="${i === 0 ? 'on' : ''}">${d.split(' ')[0]}<b>${d.split(' ')[1]}</b></button>`).join('')}</div>
  ${S.date && S.days < 14 ? '<small class="soon">Your wedding is close, so these are the earliest slots.</small>' : ''}
  <div class="lbl" style="font-size:11px;color:var(--goldt);text-transform:uppercase;letter-spacing:1.2px;margin:10px 0 6px">Time and place</div>
  <div class="chips" data-k="time">${slots.map((t, i) => `<button class="chip${i === si ? ' on' : ''}">${esc(t)}</button>`).join('')}</div>
  <div class="chips" data-k="place" style="margin-top:6px">${places.map((t, i) => `<button class="chip${i === 0 ? ' on' : ''}">${esc(t)}</button>`).join('')}</div>
  <input placeholder="Your name" value="${esc(S.name)}" autocomplete="name"><input placeholder="WhatsApp number" value="${esc(S.phone)}" inputmode="tel" autocomplete="tel">
  <small class="privacy">${ic('info')}${PRIVACY}</small>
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
      if (!name) { ni.focus(); toast('Please add your name ♡'); return; }
      if (phone.replace(/\D/g, '').length < 10) { pi.focus(); toast('Please add your WhatsApp number'); return; }
      if (!sel.time) { toast('Please pick a day with a free time'); return; }
      sel.name = name.charAt(0).toUpperCase() + name.slice(1); sel.phone = phone;
      /* one look before saving, to catch typos */
      chk.innerHTML = `<p class="cq">Please check, is this right?</p><div class="crow"><small>Name</small><b>${esc(sel.name)}</b></div><div class="crow"><small>WhatsApp</small><b>${esc(phone)}</b></div><div class="crow"><small>When</small><b>${esc(dd.long)}, ${esc(sel.time)}</b></div><div class="crow"><small>Where</small><b>${esc(sel.place)}</b></div><div style="display:flex;gap:8px;margin-top:12px"><button class="btn ghost" data-edit>Edit</button><button class="btn red full" data-yes>Looks good, book it</button></div>`;
      form.hidden = true; chk.hidden = false; return;
    }
    if (e.target.closest('[data-edit]')) { form.hidden = false; chk.hidden = true; return; }
    const y = e.target.closest('[data-yes]'); if (y) { if (y.disabled) return; y.disabled = true; y.textContent = 'Booking…';
      const done = () => { y.textContent = 'Booked ✓'; S.booked = { day: sel.day, time: sel.time, place: sel.place, name: sel.name, long: dd.long }; if (sel.name !== S.name) { S.name = sel.name; updateHeader(); } S.phone = sel.phone; burst(y); plus1('Meeting'); res(); };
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
const shareURL = () => { const base = location.href.split(/[?#]/)[0].replace(/[^/]*$/, ''); return base + 'plan.html#' + b64({ n: S.name, d: S.date ? S.date[3] : '', m: S.month, h: S.hall ? S.hall.name : '', b: S.budget ? S.budget.label : '', f: [...S.funcs].map(id => (V.functions.find(f => f.id === id) || {}).name).filter(Boolean), i: [...S.items.values()].map(v => [v.name, v.lo, v.hi]), x: V.vendor.showPrices === false ? 1 : 0 }); };
const planTotal = () => { const v = [...S.items.values()]; return [v.reduce((a, x) => a + x.lo, 0) * 1000, v.reduce((a, x) => a + x.hi, 0) * 1000]; };
C.share = () => { const [lo, hi] = planTotal(), url = shareURL(), msg = `${S.name ? S.name + '’s' : 'Our'} wedding plan on Vivaha 💛 ${url}`;
  const w = add(el(`<div class="card share"><div class="ch">${ic('users')}Share with family</div><div class="cb"><b style="font-family:var(--serif);font-size:20px;color:var(--head)">${esc(S.name || 'Your')}${S.name ? '’s' : ''} wedding plan</b><div class="sline">${S.date ? S.date[0] : S.month ? 'Around ' + esc(S.month) : 'Date not fixed'} · ${S.hall ? esc(S.hall.name) : 'Mahal not set'}</div><div class="sline">${S.items.size} saved idea${S.items.size === 1 ? '' : 's'}${S.funcs.size ? ' · ' + S.funcs.size + ' functions' : ''}${S.items.size && V.vendor.showPrices !== false ? ' · ' + money(lo) + ' to ' + money(hi) : ''}</div><small class="privacy">${ic('info')}They can see the plan, but can’t change it.</small><div class="tacts"><a class="btn sm wa" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${ic('wa')} Share on WhatsApp</a><button class="btn sm ghost" data-copy>Copy link</button></div></div></div>`));
  w.querySelector('[data-copy]').onclick = e => { navigator.clipboard?.writeText(url).catch(() => {}); e.target.textContent = 'Link copied ✓'; };
  w.querySelector('.wa').addEventListener('click', () => saveProfile({ event: 'Shared the plan with family' }));
  return w; };
/* chat with a real person: a few taps, then the team calls or WhatsApps */
C.person = () => new Promise(res => { const sel = { need: '', prefer: 'WhatsApp' };
  const w = add(el(`<div class="card book person"><div class="ch">${ic('users')}Talk to the Vivaha team</div><div class="cb"><input placeholder="Your name" value="${esc(S.name)}" autocomplete="name"><input placeholder="WhatsApp number" value="${esc(S.phone)}" inputmode="tel" autocomplete="tel">
  <div class="lbl2">What do you need help with?</div><div class="chips" data-k="need">${['Choosing services', 'Budget and prices', 'Booking a meeting', 'Something else'].map(x => `<button class="chip">${x}</button>`).join('')}</div>
  <div class="lbl2">How should we reach you?</div><div class="chips" data-k="prefer">${['Call', 'WhatsApp', 'Either'].map(x => `<button class="chip${x === sel.prefer ? ' on' : ''}">${x}</button>`).join('')}</div>
  <small class="privacy">${ic('info')}${PRIVACY}</small><button class="btn full red" style="margin-top:10px" data-ok>Send to the Vivaha team</button></div></div>`));
  w.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { const g = c.parentElement; g.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); c.classList.add('on'); sel[g.dataset.k] = c.textContent; }
    const b = e.target.closest('[data-ok]'); if (!b || b.disabled) return; const [ni, pi] = w.querySelectorAll('input'), name = ni.value.trim().replace(/\s+/g, ' '), phone = pi.value.trim();
    if (!name) { ni.focus(); toast('Please add your name ♡'); return; }
    if (phone.replace(/\D/g, '').length < 10) { pi.focus(); toast('Please add your WhatsApp number'); return; }
    if (!sel.need) { toast('Pick what you need help with'); return; }
    b.disabled = true; b.textContent = 'Sent ✓'; S.name = S.name || name; if (!S.phone) { S.phone = phone; plus1('WhatsApp number'); } S.phone = phone; updateHeader(); persist(); res({ ...sel, name, phone }); }); });
C.quote = () => { const w = add(el(`<div class="card quote"><div class="ch">${ic('sparkle')}Your quote</div><div class="cb">${[['Temple stage, jasmine', 85000], ['Entrance arch', 30000], ['Reception lights', 30000]].map(x => `<div class="li"><span>${x[0]}</span><b>${money(x[1])}</b></div>`).join('')}<div class="tot"><span>Total</span><span data-n>₹0</span></div><button class="btn full red" data-ok>Confirm booking ♡</button></div></div>`)); countUp(w.querySelector('[data-n]'), 145000, 1100); return new Promise(res => w.querySelector('[data-ok]').onclick = e => { e.target.textContent = 'Confirmed! ✓'; burst(e.target); confetti(); res(); }); };
C.rating = () => { const w = add(el(`<div class="card"><div class="ch">${ic('sparkle')}How was your meeting?</div><div class="cb"><div class="stars">${[1, 2, 3, 4, 5].map(i => `<button data-s="${i}">★</button>`).join('')}</div></div></div>`)); return new Promise(res => w.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const n = +b.dataset.s; w.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('on', +x.dataset.s <= n)); burst(b); setTimeout(() => res(n), 400); })); };
C.compare = (rows) => add(el(`<div class="card"><div class="ch">${ic('sparkle')}Side by side</div><div class="cb" style="font-size:13px">${rows.map((r, i) => `<div style="display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:6px;padding:7px 0;border-bottom:1px dashed var(--line);${i === 0 ? 'font-weight:600;color:var(--goldt)' : ''}">${r.map(c => `<span>${c}</span>`).join('')}</div>`).join('')}</div></div>`));

/* ---------- saving ---------- */
const save = (s, node) => {
  if (S.items.has(s.id)) { S.items.delete(s.id); node && node.classList.remove('on'); bumpBadge(); toast('Removed from your plan'); syncLearn(); persist(); return; }
  if (node) { node.classList.add('on'); burst(node); fly(node); }
  addItem(s);
};
/* the plan starts nearly empty and fills one fact at a time */
const readiness = () => { let p = 0; if (S.name) p += 3; if (S.date) p += 7; else if (S.month) p += 4; if (S.hall) p += 7; if (S.budget) p += 8; p += Math.min(10, S.funcs.size * 3); p += Math.min(40, S.items.size * 5); if (S.phone) p += 5; if (S.booked) p += 20; return Math.min(100, p); };

/* ---------- scripts ---------- */
const SCR = {};
const QC = [['grid', 'Explore all services', 'food, photos, decor, makeup and more', 'Show me all the services', 'explore'], ['learn', 'Explain the functions', 'from engagement to reception', 'Explain the wedding functions', 'learnfun'], ['rupee', 'What will it cost?', 'simple ranges for everything', 'What will my wedding cost?', 'cost'], ['sparkle', 'What’s trending now', 'across every service', 'What’s trending in weddings right now?', 'trends']];
const askLive = (t, key) => isLive() && !['explore', 'learnfun'].includes(key) ? () => liveAsk(t) : SCR[key];
const GIC = { decor: 'stage', flowers: 'flower', photo: 'camera', beauty: 'sparkle', food: 'food', music: 'music', rituals: 'lotus', invites: 'quote', guests: 'users' };
/* all 9 kinds of service, side by side: none comes first by default */
SCR.explore = async () => { CTX = 'learn';
  await bot('Here’s everything a wedding needs. Pick one and I’ll explain it simply 💬', { ms: 500 });
  const w = add(el(`<div class="card gpick"><div class="cb">${V.groups.map((g, i) => `<button data-g="${g.id}" style="--i:${i}">${ic(GIC[g.id] || 'flower')}<b>${esc(g.name)}</b></button>`).join('')}</div></div>`));
  w.onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; const g = V.groups.find(x => x.id === b.dataset.g); me(g.name); runFlow(isLive() ? () => liveAsk(`Explain ${g.name.toLowerCase()} for my wedding and what's trending`) : () => SCR.group(g)); };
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
C.name = () => new Promise(res => { const w = add(el(`<div class="card ask1"><div class="cb"><label>Your first name</label><div class="irow"><input id="nmIn" maxlength="40" autocomplete="given-name" placeholder="Type your name"><button class="btn red" data-ok>${ic('arrow')}</button></div></div></div>`)); const i = w.querySelector('input'); setTimeout(() => i.focus({ preventScroll: true }), 200);
  const go2 = () => { const v = i.value.trim().replace(/\s+/g, ' ').split(' ')[0]; if (!v) { i.focus(); return; } const nm = v.charAt(0).toUpperCase() + v.slice(1); w.remove(); me(nm); res(nm); };
  w.querySelector('[data-ok]').onclick = go2; i.onkeydown = e => { if (e.key === 'Enter') go2(); }; });
C.when = () => new Promise(res => { const t = new Date(), min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  const w = add(el(`<div class="card ask1"><div class="cb"><label>Wedding date</label><div class="irow"><input type="date" id="dtIn" min="${min}" max="${t.getFullYear() + 3}-12-31"><button class="btn red" data-ok>${ic('arrow')}</button></div><button class="chip nf" data-nf>Date not fixed yet</button></div></div>`)); const i = w.querySelector('input');
  const go2 = () => { if (!i.value) { i.focus(); i.showPicker?.(); return; } const d = dateFromISO(i.value); w.remove(); me(`${d[2]}, ${d[0]}`); res(d); };
  w.querySelector('[data-ok]').onclick = go2; i.onchange = go2; i.onkeydown = e => { if (e.key === 'Enter') go2(); };
  w.querySelector('[data-nf]').onclick = () => { w.remove(); me('Date not fixed yet'); res(null); }; });
C.mahal = () => new Promise(res => { const w = add(el(`<div class="card ask1"><div class="cb"><label>Your mahal</label><div class="hpick">${V.halls.slice(0, 3).map((h, i) => `<button data-h="${i}"><b>${esc(h.name)}</b>${sampleHall(h) ? '' : `<small>${esc(h.area)}${h.cap ? ' · ' + esc(h.cap) : ''}</small>`}</button>`).join('')}</div><button class="chip nf" data-nf>Not booked yet</button></div></div>`));
  w.onclick = e => { const b = e.target.closest('[data-h]'); if (b) { const h = V.halls[+b.dataset.h]; w.remove(); me(h.name); res(h); } if (e.target.closest('[data-nf]')) { w.remove(); me('Not booked yet'); res(null); } }; });
/* halls still holding the sample details from the code: show only the name until the owner fills them in */
const sampleHall = (h) => !!h && (V.defaultData.halls || []).some(d => d.name === h.name && d.area === h.area && d.cap === h.cap && d.note === h.note);
/* the last messages from this device, shown again on return */
const oldChat = () => { let a = []; try { a = JSON.parse(localStorage.getItem(LOG) || '[]'); } catch (e) {} if (!a.length) return;
  add(el(`<div class="old"><div class="day">Earlier</div>${a.map(([r, t]) => `<div class="msg ${r === 'm' ? 'me' : r === 't' ? 'team' : 'bot'}">${esc(t)}</div>`).join('')}<div class="day">Today</div></div>`)); };
const MONTHS = () => { const t = new Date(), out = []; for (let k = 1; k <= 6; k++) { const d = new Date(t.getFullYear(), t.getMonth() + k, 1); out.push(`${MON[d.getMonth()]} ${d.getFullYear()}`); } return out; };
const setDate = async (d, fromPlan) => { S.date = d; S.days = d[1]; S.month = ''; updateHeader(); saveProfile({ wedding_date: d[3] }); plus1('Wedding date');
  await bot(tx(d[1] < 14 ? 'soon' : d[1] < 60 ? 'mid' : 'far', { d: d[1] }), { ms: 500 }); C.date(); if (fromPlan) renderPlan(); };
const askMonth = async () => { await bot(tx('dateNF'), { ms: 500 });
  const w = add(el(`<div class="card ask1"><div class="cb"><label>Rough month</label><div class="bpick">${MONTHS().map(m => `<button class="chip" data-m="${m}">${m}</button>`).join('')}</div><button class="chip nf" data-nf>No idea yet</button></div></div>`));
  const m = await new Promise(res => w.onclick = e => { const b = e.target.closest('[data-m]'); if (b) res(b.dataset.m); if (e.target.closest('[data-nf]')) res(''); }); w.remove();
  if (m) { S.month = m; me(m); saveProfile({ profile: { month: m } }); plus1('Wedding month'); await bot(tx('monthOk', { m }), { ms: 600 }); }
  else { me('No idea yet'); await bot(tx('monthNo'), { ms: 400 }); } };
SCR.welcome = async () => { CTX = 'general';
  chat.innerHTML = '';
  if (!S.name) add(el(`<div class="chero"><div class="mascot">${mascot(64)}</div><h2>Let’s plan your wedding</h2><p>Vivaha AI explains every function and service in simple words. No pressure to buy anything.</p></div>`));
  const back = !!S.name;
  if (back) oldChat();
  await sleep(400);
  S.onboard = !back;
  if (!S.name) { await bot('Hi! I’m <b>Vivaha AI</b> 🌸 What’s your first name?', { lo: 'Getting ready…', ms: 700 }); S.name = await C.name(); updateHeader(); saveProfile({ name: S.name }); persist(); }
  else await bot(tx('back', { n: esc(S.name) }), { ms: 600 });
  if (!S.date && !S.dateAsked) { await bot(tx('date', { n: esc(S.name) }), { ms: 600 }); const d = await C.when(); S.dateAsked = true; if (d) { await setDate(d); await sleep(600); } else await askMonth(); persist(); }
  if (!S.hall && !S.hallAsked) { await bot(tx('hall'), { ms: 500 }); const h = await C.mahal(); S.hallAsked = true; if (h) { S.hall = h; updateHeader(); saveProfile({ hall: h.name }); plus1('Mahal'); await bot(tx('hallOk', { h: esc(h.name) }), { ms: 500 }); if (!sampleHall(h)) { C.hall(); await sleep(600); } } else { saveProfile({ hall: '' }); await bot(tx('hallNo'), { ms: 400 }); } persist(); }
  S.onboard = false;
  await bot(tx(back ? 'exploreBack' : 'explore'), { ms: 600 });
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
  await bot(`Three tricks: go <b>tall</b> instead of wide, use <b>layered flowers</b>, and add <b>warm lights</b> behind. ${S.hall ? S.hall.name + ' has a high ceiling, so height works beautifully.' : ''}`);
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
SCR.cost = async () => { CTX = 'cost';
  S.priceAsks++;
  await bot('Honest answer: it depends on 3 things. How many guests, which mahal, and how many functions.', { lo: 'Adding up typical prices…' });
  C.compare([['Part of the wedding', 'Simple', 'Grand'], ['Food (per plate)', '₹350', '₹1,200'], ['Photo and video', '₹60k', '₹3L'], ['Decoration', '₹60k', '₹3L'], ['Makeup', '₹15k', '₹75k'], ['Music', '₹15k', '₹1L']]);
  await sleep(600);
  await bot('These are typical ranges for every part. The exact quote comes after the Vivaha team sees your plan, so no surprises later.');
  chips(S.priceAsks > 1 ? [['Get my exact quote', 'book'], ['Explore all services', 'explore']] : [['Explore all services', 'explore'], ['What about catering?', 'catering'], ['Talk to a real person', 'person']]);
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
SCR.quote = async (s) => { CTX = 'book';
  if (S.booked) { await bot(`<b>${esc(s.name)}</b> is in your plan. Your meeting is on <b>${S.booked.long || S.booked.day}, ${S.booked.time}</b>, and the team will give you the exact price there ✨`, { lo: 'Adding it to your quote…' }); renderPlan(); return; }
  await bot(`<b>${esc(s.name)}</b> is in your plan. The exact price depends on your mahal and size. How would you like your quote?`, { lo: 'Preparing your quote…' });
  const how = await new Promise(res => { const w = add(el(`<div class="card ask1 qhow"><div class="cb"><button class="qopt" data-v="meet">${ic('calendar')}<span><b>Free meeting</b><small>See real samples, get the exact price</small></span></button><button class="qopt" data-v="wa">${ic('wa')}<span><b>Rough quote on WhatsApp</b><small>No meeting needed</small></span></button></div></div>`)); w.onclick = e => { const b = e.target.closest('[data-v]'); if (b) { w.remove(); res(b.dataset.v); } }; });
  if (how === 'meet') { me('Book a free meeting'); await C.book(); await booked(); return; }
  me('Send me a rough quote on WhatsApp');
  const a = await C.waQuote(s);
  if (isLive()) { await API.call('/human', { method: 'POST', body: { lead: LV.lead, name: a.name, phone: a.phone, need: 'Rough quote on WhatsApp: ' + [...S.items.values()].map(v => v.name).join(', '), prefer: 'WhatsApp' } }).catch(() => {}); startPoll(); }
  await bot(`Done, ${esc(a.name)}! The Vivaha team will WhatsApp you a rough quote soon 🌸`, { ms: 500 });
  chips([['Keep exploring', 'explore'], [tx('plan'), () => go(2)], ['Book a free meeting', 'book']]);
};
C.waQuote = (s) => new Promise(res => { const w = add(el(`<div class="card book person"><div class="ch">${ic('wa')}Rough quote on WhatsApp</div><div class="cb"><input placeholder="Your name" value="${esc(S.name)}" autocomplete="name"><input placeholder="WhatsApp number" value="${esc(S.phone)}" inputmode="tel" autocomplete="tel"><small class="privacy">${ic('info')}${PRIVACY}</small><button class="btn full red" style="margin-top:10px" data-ok>Send me the quote</button></div></div>`));
  w.querySelector('[data-ok]').onclick = (e) => { const [ni, pi] = w.querySelectorAll('input'), name = ni.value.trim(), phone = pi.value.trim(); if (!name) { ni.focus(); toast('Please add your name ♡'); return; } if (phone.replace(/\D/g, '').length < 10) { pi.focus(); toast('Please add your WhatsApp number'); return; } e.target.disabled = true; e.target.textContent = 'Sent ✓'; S.name = S.name || name; if (!S.phone) plus1('WhatsApp number'); S.phone = phone; updateHeader(); persist(); res({ name, phone }); }; });
SCR.book = async () => { CTX = 'book';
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
SCR.person = async () => { CTX = 'person';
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
  await bot(`Thanks, ${esc(a.name)}! One of our Vivaha team members will ${a.prefer === 'Call' ? 'call' : a.prefer === 'WhatsApp' ? 'WhatsApp' : 'call or WhatsApp'} you soon. You can keep chatting with me meanwhile 🌸`, { ms: 500 });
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

const route = (t) => { const sv = V.services.find(x => !x.hidden && t.toLowerCase().includes(x.name.toLowerCase().replace(/\s*\(.*\)/, ''))); if (sv) return () => askAbout(sv); const r = ROUTES.find(([re]) => re.test(t)); if (r) return SCR[r[1]]; return async () => { await bot('Hmm, let me think about that 💭 I can explain every service and function, costs and booking. Try one of these:'); chips([['Explore all services', 'explore'], ['What will it cost?', 'cost'], ['Explain the functions', 'learnfun']]); }; };
const sendTyped = () => { const i = $('#inp'), t = i.value.trim(); if (!t) return; if (t.split(/\s+/).length >= 2) S.lang = langOf(t); i.value = ''; $$('.qchips', chat).forEach(c => c.remove()); me(t); if (isLive()) { runFlow(() => liveAsk(t)); return; } if (S.whisper) { runFlow(async () => { await bot('Asked anonymously 🤫 Your name isn’t attached. Here’s my honest answer:'); await route(t)(); }); } else runFlow(route(t)); };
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
const playStory = (i) => { $('#intro').classList.add('gone'); closeDrawer(); $$('.story').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); $('#welcome').classList.add('gone'); updateHeader(); closeSheet(); runFlow(STORIES[i][3]); };
$('#stories').addEventListener('click', e => { const b = e.target.closest('.story'); if (b) playStory(+b.dataset.i); });
$('#newChat').onclick = () => { closeSheet(); $$('.story').forEach(b => b.classList.toggle('on', false)); go(0); runFlow(SCR.welcome); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n' && $('#intro').classList.contains('gone')) { e.preventDefault(); $('#newChat').click(); } });

/* ---------- sheet ---------- */
const sheet = $('#sheet'), scrim = $('#scrim');
const openSheet = (html, bind) => { sheet.innerHTML = html; sheet.scrollTop = 0; sheet.classList.add('on'); scrim.classList.add('on'); bind && bind(sheet); };
const closeSheet = () => { sheet.classList.remove('on'); scrim.classList.remove('on'); };
scrim.onclick = closeSheet;
addEventListener('keydown', e => { if (e.key === 'Escape' && sheet.classList.contains('on')) closeSheet(); });
const ASK = { flowers: ['Are they fresh on the day?', 'How long do they last in heat?', 'Delivery time to the mahal?'], photo: ['How many edited photos?', 'When do we get the album?', 'Can we see a full wedding, not just highlights?'], beauty: ['Is a trial included?', 'Which brands do you use?', 'Touch-ups during the day?'], food: ['Is tasting free?', 'Cost per plate, all inclusive?', 'What happens to leftovers?'], music: ['How many hours?', 'Sound system included?', 'Song list in advance?'], rituals: ['What items should we buy?', 'How long is each ritual?', 'Dakshina expected?'], invites: ['Proof before printing?', 'Delivery time?', 'Extra cards price?'], guests: ['What’s included in the rent?', 'Cancellation policy?', 'Power backup?'] };
const openSvc = (s) => {
  const opts = s.options && s.options.length ? s.options : null;
  const g = V.groups.find(x => x.id === s.group) || { name: '' };
  openSheet(`<button class="close">${ic('close')}</button><div class="grab"></div><div class="shero">${scene(s)}</div><div class="sb">
    <h3>${s.name}</h3><div class="sub">${g.name}</div>
    <div class="ls"><h5>${ic('help')}What is it?</h5><p>${s.blurb}</p></div>
    <div class="ls"><h5>${ic('pin')}Where it’s used</h5><div class="usedat">${usedAt(s).map(n => `<span>${ic('flower')}${n}</span>`).join('')}</div></div>
    <div class="ls"><h5>${ic('info')}Good to know</h5><p>${s.good}</p></div>
    <div class="pricebox"><div><small>Typical price range</small><b data-p>${V.priceOf(s)}</b></div><span style="color:var(--goldt)">${ic('rupee')}</span></div>
    ${opts ? `<div class="note pink">Make it yours. The price moves as you tap.</div>${opts.map(([l, o], oi) => `<div class="opt"><small>${l}</small><div class="chips" data-o="${oi}">${o.map((x, xi) => `<button class="chip${xi === 0 ? ' on' : ''}" data-m="${xi}">${x}</button>`).join('')}</div></div>`).join('')}` : ''}
    ${(ASK[s.group] || []).length ? `<div class="opt"><small>Good questions to ask</small>${ASK[s.group].map(q => `<div class="check" style="cursor:default"><span class="bx" style="color:var(--goldt);border:0">${ic('help')}</span><span>${q}</span></div>`).join('')}</div>` : ''}
    <button class="btn ghost full" data-smp style="margin-top:12px">${ic('photo')} See sample images</button>
    <div class="sacts"><button class="btn ghost" data-q>Get a quote</button><button class="btn red" data-add>${inPlan(s) ? 'Update my plan' : ic('heart') + ' Add to my plan'}</button></div></div>`, sh => {
    let mult = opts ? opts.map(() => 0) : [];
    s._f = 1;
    sh.querySelector('.close').onclick = closeSheet;
    sh.addEventListener('click', e => {
      const c = e.target.closest('[data-m]'); if (c) { const gr = c.parentElement; gr.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); c.classList.add('on'); mult[+gr.dataset.o] = +c.dataset.m; const f = 1 + mult.reduce((a, b) => a + b, 0) * .18; const p = sh.querySelector('[data-p]'); p.textContent = V.priceOf({ ...s, lo: Math.round(s.lo * f), hi: Math.round(s.hi * f) }); p.parentElement.parentElement.animate([{ transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 300 }); s._f = f; }
      const a = e.target.closest('[data-add]'); if (a) { const was = inPlan(s); addItem(s, s._f || 1); if (!was) { burst(a); fly(a); } a.textContent = was ? 'Updated ✓' : 'In your plan ✓'; if (tab === 2) renderPlan(); setTimeout(closeSheet, 700); }
      if (e.target.closest('[data-smp]')) { closeSheet(); go(0); me('Show me samples of ' + s.name.toLowerCase()); runFlow(() => C.samples(s)); }
      if (e.target.closest('[data-q]')) { closeSheet(); go(0); if (!inPlan(s)) addItem(s, s._f || 1); me('Can I get a quote for ' + s.name.toLowerCase() + '?'); runFlow(() => SCR.quote(s)); }
    });
  });
};
const usedAt = s => (s.usedAt && s.usedAt.length) ? s.usedAt : ['Wedding day'];
const svcById = id => V.services.find(s => s.id === id);
const openFunc = (f) => {
  const dec = (f.decor || []).map(svcById).filter(Boolean);
  openSheet(`<button class="close">${ic('close')}</button><div class="grab"></div><div class="shero">${scene(f, 'func')}</div><div class="sb"><h3>${f.name}</h3><div class="sub">${f.sub}${f.tag ? ' · ' + f.tag : ''} · function ${V.functions.indexOf(f) + 1} of ${V.functions.length}</div><div class="ls"><h5>${ic('help')}What happens?</h5><p>${f.desc}</p></div><div class="ls"><h5>${ic('clock')}When</h5><p>${f.when || 'Around the wedding day.'}</p></div><div class="ls"><h5>${ic('info')}Good to know</h5><p>${f.tip}</p></div><div class="opt"><small>Services for this function</small><div class="mini">${dec.map(s => `<button data-s="${s.id}"><i>${art(s.motif, false)}</i>${s.name}</button>`).join('')}</div></div><div class="sacts"><button class="btn ghost" data-ask>Ask Vivaha AI</button><button class="btn red" data-add>${S.funcs.has(f.id) ? 'In my wedding ✓' : ic('heart') + ' Add to my wedding'}</button></div></div>`, sh => {
    sh.querySelector('.close').onclick = closeSheet;
    sh.addEventListener('click', e => { const m = e.target.closest('[data-s]'); if (m) openSvc(V.services.find(s => s.id === m.dataset.s)); const a = e.target.closest('[data-add]'); if (a && !S.funcs.has(f.id)) { S.funcs.add(f.id); burst(a); fly(a); a.textContent = 'In my wedding ✓'; plus1(f.name); syncLearn(); } if (e.target.closest('[data-ask]')) { closeSheet(); go(0); me('What happens at ' + f.name + '?'); runFlow(async () => { await bot(`<b>${f.name}</b> (${f.sub}): ${f.desc}`); C.fact(f.tip, f.motif); if (dec.length) C.svc(dec.map(d => d.name)); }); } });
  });
};

/* ---------- learn ---------- */
const L = { mode: 'functions', group: 'all', q: '' };
const setLearn = (mode, group, q) => { Object.assign(L, { mode, group: group || 'all', q: q || '' }); renderLearn(true); };
const renderLearn = (force) => {
  const host = $('#learn');
  if (!host.dataset.init || force) {
    host.dataset.init = 1;
    host.innerHTML = `<div class="hero2"><h3>Every function,<br>every little thing</h3><p>${V.functions.length} functions and ${V.services.length} services, drawn in gold. Tap any to learn.</p><div class="hart">${art('lotus')}</div></div>
    <div class="seg"><span class="pill"></span><button data-m="functions">Functions · ${V.functions.length}</button><button data-m="services">Services · ${V.services.length}</button></div>
    <div class="learnhint">${ic('info')}<span>Tap any picture to see what it is, where it’s used, sample looks and the usual price.</span></div><label class="search">${ic('search')}<input placeholder="Search haldi, garland, car…" value="${esc(L.q)}"></label><div class="gchips"></div><div id="lres"></div>`;
    host.querySelector('.seg').onclick = e => { const b = e.target.closest('button'); if (b) { L.mode = b.dataset.m; L.group = 'all'; drawRes(); } };
    host.querySelector('.search input').oninput = e => { L.q = e.target.value; if (L.q.trim()) L.group = 'all'; drawRes(); };
    host.querySelector('.gchips').onclick = e => { const b = e.target.closest('.chip'); if (b) { L.group = b.dataset.g; L.q = ''; host.querySelector('.search input').value = ''; drawRes(); } };
    host.querySelector('#lres').onclick = e => { const t = e.target.closest('.tile'); if (!t) return; if (t.dataset.f) openFunc(V.functions.find(f => f.id === t.dataset.f)); else openSvc(V.services.find(s => s.id === t.dataset.s)); };
  }
  drawRes();
};
const syncLearn = () => { if ($('#learn').dataset.init) drawRes(); };
const drawRes = () => {
  const host = $('#learn'), q = L.q.toLowerCase().trim();
  host.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.m === L.mode));
  host.querySelector('.pill').style.transform = L.mode === 'services' ? 'translateX(100%)' : 'none';
  const gc = host.querySelector('.gchips');
  gc.innerHTML = L.mode === 'services' ? [['all', 'All'], ...V.groups.map(g => [g.id, ic({ decor: 'stage', flowers: 'flower', photo: 'camera', beauty: 'sparkle', food: 'food', music: 'music', rituals: 'lotus', invites: 'quote', guests: 'users' }[g.id]) + g.name])].map(([id, n]) => `<button class="chip${L.group === id ? ' on' : ''}" data-g="${id}">${n}</button>`).join('') : '';
  gc.style.display = L.mode === 'services' ? 'flex' : 'none';
  const res = host.querySelector('#lres');
  /* a search looks through everything: functions and services in every group, whatever tab or chip is on */
  const fnHTML = (list) => `<div class="gtitle"><h4>Wedding functions</h4><small>${q ? list.length : 'in order'}</small></div><div class="grid">${list.map((f, i) => `<button class="tile" data-f="${f.id}" style="--i:${i}">${f.tag ? `<span class="tag m">${f.tag}</span>` : ''}${S.funcs.has(f.id) ? `<span class="added">${ic('heartf')}</span>` : ''}<div class="pic">${scene(f, 'func')}</div><div class="txt"><b>${f.name}</b><small>${f.sub}</small><p>${f.desc}</p></div></button>`).join('')}</div>`;
  const fns = V.functions.filter(f => !q || (f.name + ' ' + f.sub + ' ' + f.desc).toLowerCase().includes(q));
  if (L.mode === 'functions' && !q) {
    res.innerHTML = fnHTML(fns);
  } else {
    let html = q && L.mode === 'functions' && fns.length ? fnHTML(fns) : '', n = 0;
    V.groups.filter(g => q || L.group === 'all' || g.id === L.group).forEach(g => {
      const list = V.services.filter(s => s.group === g.id && (!q || (s.name + ' ' + s.blurb).toLowerCase().includes(q)));
      if (!list.length) return;
      html += `<div class="gtitle"><h4>${g.name}</h4><small>${list.length}</small></div><div class="grid">${list.map(s => `<button class="tile" data-s="${s.id}" style="--i:${Math.min(n++, 14)}">${inPlan(s) ? `<span class="added">${ic('heartf')}</span>` : ''}<div class="pic">${scene(s)}</div><div class="txt"><b>${s.name}</b><p>${s.blurb}</p><span class="pr">${V.priceOf(s)}</span></div></button>`).join('')}</div>`;
    });
    if (q && L.mode === 'services' && fns.length) html += fnHTML(fns);
    res.innerHTML = html || emptyRes();
  }
};
const emptyRes = () => `<div class="empty">${art('flower', false).replace('class="art"', 'class="art" style="width:60px;height:60px"')}<br>Nothing found for “${esc(L.q)}”. Try “stage” or “haldi” ♡</div>`;

/* ---------- plan ---------- */
const renderPlan = () => {
  const p = readiness(), items = [...S.items.entries()], [lo, hi] = planTotal(), bud = S.budget, showP = V.vendor.showPrices !== false;
  const gname = (v, id) => (V.groups.find(g => g.id === (v.group || (V.services.find(x => x.id === id) || {}).group)) || {}).name || 'Service';
  const over = bud && lo > bud.max, pct = bud ? Math.min(100, Math.round(lo / bud.max * 100)) : 0;
  $('#plan').innerHTML = `<div class="phead"><div class="ring"><svg viewBox="0 0 66 66" width="66" height="66"><circle class="bg" cx="33" cy="33" r="28"/><circle class="fg" cx="33" cy="33" r="28" stroke-dasharray="176" stroke-dashoffset="176"/></svg><b>${p}%</b></div><div><h3>${esc(S.name || 'Your')}${S.name ? '’s' : ''} wedding plan</h3><small>${p < 30 ? 'Just started. It fills up as you chat ✿' : p < 70 ? 'Coming along nicely' : 'Almost ready!'}</small></div></div>
  <div class="pfacts">
    <div class="pf" data-f="date">${ic('calendar')}<div><small>Wedding date</small><b>${S.date ? S.date[0] : S.month ? 'Around ' + esc(S.month) : 'Not fixed yet'}</b>${S.date ? `<em>${S.days} day${S.days === 1 ? '' : 's'} to go</em>` : ''}</div><button class="ed" data-ed="date">${S.date || S.month ? 'Change' : 'Add'}</button></div>
    <div class="pf" data-f="hall">${ic('pin')}<div><small>Mahal</small><b>${S.hall ? esc(S.hall.name) : 'Not set'}</b></div><button class="ed" data-ed="hall">${S.hall ? 'Change' : 'Add'}</button></div>
    <div class="pf" data-f="budget">${ic('rupee')}<div><small>Budget</small><b>${bud ? esc(bud.label) : 'Not set'}</b></div><button class="ed" data-ed="budget">${bud ? 'Change' : 'Add'}</button></div>
  </div>
  <div class="total"><small>Your total</small><div class="num"><span data-lo>₹0</span></div><p>${items.length ? (showP ? 'Up to ' + money(hi) + ' · market price ' + money(Math.round(lo / 0.8)) : 'Exact quote at your free meeting') : 'Save ideas from the chat or Learn to see your total'}</p>${items.length ? '<div class="save20">' + ic('sparkle') + ' You save 20% through Vivaha</div>' : ''}
  ${bud && items.length && showP ? `<div class="bbar${over ? ' over' : ''}"><div class="bt"><span>${over ? 'Over your budget' : 'Within your budget'}</span><span>${money(lo)} of ${esc(bud.label)}</span></div><div class="track"><i style="width:${pct}%"></i></div></div>` : ''}</div>
  ${S.booked ? `<div class="card keep" style="margin-bottom:12px;padding:16px"><small>Your meeting</small><div class="when">${S.booked.long || S.booked.day} · ${S.booked.time}</div><p>${esc(S.booked.place)} with the Vivaha team</p></div>` : ''}
  <div class="sec"><h4>Saved ideas</h4><small>${items.length} saved</small></div>
  ${items.length ? items.map(([id, v], i) => `<div class="pitem" style="--i:${i}"><i>${art(v.motif, false)}</i><div class="pt"><b>${esc(v.name)}</b><small>${esc(gname(v, id))}</small></div><div class="pp">${showP ? k(v.lo) + '–' + k(v.hi) : 'Quote at meeting'}</div><button class="ed" data-edit="${id}">Edit</button><button class="rm" data-rm="${id}" data-tip="Remove" aria-label="Remove">${ic('close')}</button></div>`).join('') : `<div class="emptyplan"><i>${art('heart', false)}</i>Nothing saved yet. Tap “Add to plan” on any card ♡</div>`}
  <div class="sec"><h4>Functions</h4><small>${S.funcs.size}</small></div>
  ${S.funcs.size ? `<div class="fpills">${[...S.funcs].map(id => `<span>${(V.functions.find(f => f.id === id) || { name: id }).name}<button data-rmf="${id}" aria-label="Remove">${ic('close')}</button></span>`).join('')}</div>` : '<div class="emptyplan">Pick functions in Learn or chat</div>'}
  <div style="display:flex;gap:8px;margin-top:16px"><button class="btn ghost full" data-share>${ic('wa')} Share with family</button><button class="btn red full" data-book>${S.booked ? 'Meeting booked ✓' : 'Book a meeting'}</button></div>
  <p class="pnote">Prices are market ranges, final quote after meeting.</p>`;
  const host = $('#plan');
  setTimeout(() => { const fg = host.querySelector('.fg'); if (fg) fg.style.strokeDashoffset = 176 - 176 * p / 100; if (!showP) host.querySelector('[data-lo]').textContent = items.length + ' idea' + (items.length === 1 ? '' : 's'); else countUp(host.querySelector('[data-lo]'), lo); }, 120);
};
/* inline editors for date, mahal and budget */
const editFact = (f, row) => {
  if (row.querySelector('.pedit')) return;
  const t = new Date(), min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  const html = f === 'date' ? `<input type="date" min="${min}" value="${S.date ? S.date[3] : ''}"><button class="chip" data-v="nf">Not fixed yet</button>`
    : f === 'hall' ? `${V.halls.map((h, i) => `<button class="chip${S.hall && S.hall.name === h.name ? ' on' : ''}" data-v="${i}">${esc(h.name)}</button>`).join('')}<button class="chip" data-v="nf">Not booked yet</button>`
    : `${BUDGETS.map((b, i) => `<button class="chip${S.budget && S.budget.label === b[0] ? ' on' : ''}" data-v="${i}">${b[0]}</button>`).join('')}<button class="chip" data-v="nf">Not sure</button>`;
  const ed = el(`<div class="pedit">${html}</div>`); row.after(ed);
  const inp = ed.querySelector('input'); if (inp) inp.onchange = () => { if (!inp.value) return; S.date = dateFromISO(inp.value); S.days = S.date[1]; S.month = ''; saveProfile({ wedding_date: S.date[3] }); updateHeader(); plus1('Wedding date'); renderPlan(); };
  ed.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v;
    if (f === 'date') { S.date = null; saveProfile({ wedding_date: '' }); toast('Date cleared'); persist(); }
    if (f === 'hall') { S.hall = v === 'nf' ? null : V.halls[+v]; saveProfile({ hall: S.hall ? S.hall.name : '' }); S.hall ? plus1('Mahal') : persist(); }
    if (f === 'budget') { const bb = BUDGETS[+v]; S.budget = v === 'nf' ? null : { label: bb[0], max: bb[1] }; saveProfile({ budget: S.budget ? S.budget.label : '' }); S.budget ? plus1('Budget') : persist(); }
    updateHeader(); renderPlan(); };
};
$('#plan').addEventListener('click', e => {
  const r = e.target.closest('[data-rm]'); if (r) { S.items.delete(r.dataset.rm); bumpBadge(); toast('Removed from your plan'); persist(); renderPlan(); syncLearn(); return; }
  const ef = e.target.closest('[data-edit]'); if (ef) { const s = V.services.find(x => x.id === ef.dataset.edit); if (s) openSvc(s); return; }
  const rf = e.target.closest('[data-rmf]'); if (rf) { S.funcs.delete(rf.dataset.rmf); persist(); renderPlan(); syncLearn(); return; }
  const ed = e.target.closest('[data-ed]'); if (ed) { editFact(ed.dataset.ed, ed.closest('.pf')); return; }
  if (e.target.closest('[data-share]')) { go(0); me('Can my family see my plan?'); runFlow(SCR.share); }
  if (e.target.closest('[data-book]') && !S.booked) { go(0); me('I’d like to book a meeting'); runFlow(SCR.book); }
});

/* ---------- intro: how Vivaha works ---------- */
const SLIDES = [
  ['1', { motif: 'mahal' }, 'guests', 'Tell us about your wedding', 'Your name, date and mahal. Takes 10 seconds.', [['calendar', 'Date, or “not fixed yet”'], ['pin', 'Your mahal']]],
  ['2', { motif: 'lotus' }, 'func', 'Learn everything', 'Ask anything in English or Tanglish. Vivaha AI explains every function and service, simply.', [['chat', 'Chat with Vivaha AI'], ['learn', 'See all functions and services']]],
  ['3', { motif: 'heart' }, 'func', 'Save and plan', 'Add ideas to My plan, see your total, and talk to a real person when you’re ready.', [['plan', 'Your plan and total'], ['users', 'A real person, any time']]]
];
$('#slides').innerHTML = SLIDES.map(([b, it, k2, h, p, li]) => `<div class="slide"><div class="pic">${scene(it, k2)}</div><small>Step ${b} of 3</small><h3>${h}</h3><p>${p}</p><ul>${li.map(([i, t]) => `<li>${ic(i)}${t}</li>`).join('')}</ul></div>`).join('');
$('#idots').innerHTML = SLIDES.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
$('#isteps').innerHTML = SLIDES.map((x, i) => `<button class="${i ? '' : 'on'}" data-s="${i}" aria-label="Step ${i + 1}"><b>${i + 1}</b></button>`).join('<i></i>');
$('#isteps').onclick = e => { const b = e.target.closest('[data-s]'); if (b) toSlide(+b.dataset.s); };
$('#introBack').onclick = () => slide > 0 && toSlide(slide - 1);
let slide = 0;
const toSlide = (n) => { slide = n; $('#slides').style.transform = `translateX(-${n * 100}%)`; $$('#idots i').forEach((d, i) => d.classList.toggle('on', i === n)); $('#introNext').textContent = n === SLIDES.length - 1 ? 'Let’s begin' : 'Next'; $$('#isteps [data-s]').forEach((d, i) => { d.classList.toggle('on', i === n); d.classList.toggle('done', i < n); }); $('#introBack').classList.toggle('show', n > 0); };
const endIntro = (start = true) => { if ($('#intro').classList.contains('gone') && !start) return; $('#intro').classList.add('gone'); $('#welcome').classList.add('gone'); if (start) enter(); };
$('#introNext').onclick = () => slide < SLIDES.length - 1 ? toSlide(slide + 1) : endIntro();
$('#introSkip').onclick = () => endIntro();
let sx = null; $('#slides').addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true }); $('#slides').addEventListener('touchend', e => { if (sx === null) return; const d = e.changedTouches[0].clientX - sx; sx = null; if (d < -40 && slide < SLIDES.length - 1) toSlide(slide + 1); if (d > 40 && slide > 0) toSlide(slide - 1); }); $('#slides').addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') sx = e.clientX; }); addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (d < -40 && slide < SLIDES.length - 1) toSlide(slide + 1); if (d > 40 && slide > 0) toSlide(slide - 1); });

/* ---------- back (desktop) ---------- */
const tabHist = [];
const _go = go;
const backState = () => sheet.classList.contains('on') ? 'sheet' : tabHist.length ? 'tab' : !$('#intro').classList.contains('gone') ? (slide > 0 ? 'slide' : '') : '';
const doBack = () => { const st = backState(); if (st === 'sheet') closeSheet(); else if (st === 'tab') { _go(tabHist.pop()); } else if (st === 'app') { $('#welcome').classList.remove('gone'); token++; } else if (st === 'welcome') $('#intro').classList.remove('gone'); else if (st === 'slide') toSlide(slide - 1); };
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b && +b.dataset.t !== tab) tabHist.push(tab); }, true);
$('#backBtn').onclick = doBack;
setInterval(() => { if (!document.hidden) $('#backBtn').disabled = !backState(); }, 300);

/* deep links: ?story=3 or #learn */
/* ---------- live backend (Cloudflare). Off on the GitHub Pages demo, where scripted answers run. ---------- */
const isLive = () => !!(window.API && API.live);
const LV = { lead: localStorage.getItem('vivaha-lead') || ('c_' + (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '').slice(0, 20) : Date.now().toString(36) + Math.random().toString(36).slice(2, 10))), after: -1, poll: null, planSent: '' };
try { localStorage.setItem('vivaha-lead', LV.lead); } catch (e) {}
const planJSON = () => JSON.stringify({ items: [...S.items].map(([id, v]) => ({ id, name: v.name, lo: v.lo, hi: v.hi })), checklist: [], functions: [...S.funcs] });
const syncPlan = () => { if (!isLive()) return; const p = planJSON(); if (p === LV.planSent) return; LV.planSent = p; API.call('/session/' + LV.lead, { method: 'PATCH', body: { plan: JSON.parse(p) }, keepalive: true }).catch(() => { LV.planSent = ''; }); };
setInterval(() => { if (!document.hidden) syncPlan(); }, 4000);
/* while the app is hidden (they switched to WhatsApp etc.) nothing runs in the background; it catches up on return */
document.addEventListener('visibilitychange', () => { syncPlan(); if (!document.hidden && LV.poll) pollTeam(); });
const pollTeam = async () => { try { const d = await API.call('/chat/' + LV.lead + '?after=' + Math.max(0, LV.after)); const seed = LV.after < 0; for (const m of d.messages) { LV.after = Math.max(LV.after, m.id); if (!seed && m.role === 'team') await team(esc(m.text).replace(/\n/g, '<br>')); } if (seed && LV.after < 0) LV.after = 0; } catch (e) {} };
const startPoll = () => { if (LV.poll || !isLive()) return; pollTeam(); LV.poll = setInterval(() => { if (!document.hidden) pollTeam(); }, 7000); };
const fnCards = (list) => { const w = add(el(`<div class="hscroll">${list.map((f, i) => `<div class="scard" style="--i:${i}" data-f="${f.id}"><div class="pic">${scene(f, 'func')}</div><div class="txt"><b>${esc(f.name)}</b><small>${esc(f.sub)}</small><div class="acts"><button>Read more</button></div></div></div>`).join('')}</div>`)); w.onclick = e => { const c = e.target.closest('[data-f]'); if (c) openFunc(V.functions.find(f => f.id === c.dataset.f)); }; };
// End-to-end against the local Worker (MOCK_AI): owner admin + couple app
const liveAsk = async (t, retry = false) => {
  CTX = /price|cost|evlo|how much|rate|budget/i.test(t) ? 'cost' : /book|meet/i.test(t) ? 'book' : /photo|video|drone|album/i.test(t) ? 'photo' : /food|cater|sapadu|menu|cake/i.test(t) ? 'food' : /makeup|hair|saree|mehendi artist|beauty/i.test(t) ? 'beauty' : /music|nadaswaram|band|dj|dance/i.test(t) ? 'music' : /priest|vadhyar|ritual|homam|pooja/i.test(t) ? 'rituals' : /invit|gift|card/i.test(t) ? 'invites' : /guest|room|transport|car|parking/i.test(t) ? 'guests' : /garland|maalai|jasmine|flower/i.test(t) ? 'flowers' : /haldi|mehendi/i.test(t) ? 'haldi' : /decor|stage|mandap|entrance/i.test(t) ? 'decor' : 'general';
  const set = LOADS[CTX] || LOADS.general, tl = add(el(`<div class="typing">${ldr}<div class="lt"><b class="tw">Vivaha AI is typing…</b><span>${pick(set)}</span><div class="bar"></div></div></div>`));
  const swap = setInterval(() => { const sp = tl.querySelector('span'); if (sp) sp.textContent = pick(set.concat(LOADS.general)); }, 2200);
  let d; if (!navigator.onLine) d = { error: 'offline' }; else try { d = await API.call('/chat', { method: 'POST', body: S.whisper ? { text: t, whisper: true } : { lead: LV.lead, text: t, retry } }); } catch (e) { d = { error: e.status === 429 ? 'slow' : !navigator.onLine ? 'offline' : 'net' }; }
  clearInterval(swap); tl.remove();
  if (d.waiting) { if (!LV.told) { ev('The Vivaha team will reply to you here personally ✿'); LV.told = 1; } startPoll(); return; }
  if (!d.reply && !(d.services || []).length) return missed(t, d.error, retry);
  if (!S.whisper) startPoll();
  if (d.lang === 'tanglish' || d.lang === 'en') S.lang = d.lang;
  learnFacts(d.facts || {});
  if (d.reply && d.reply.trim()) await bot(esc(d.reply.trim()).replace(/\n/g, '<br>'), { ms: 250 });
  const svcs = (d.services || []).map(id => V.services.find(s => s.id === id)).filter(Boolean).slice(0, ['where', 'book', 'cost'].includes(d.intent) ? 4 : 1);
  if (svcs.length) C.svc(svcs);
  const fns = svcs.length ? [] : (d.functions || []).map(id => V.functions.find(f => f.id === id)).filter(Boolean).slice(0, 1);
  if (fns.length) fnCards(fns);
  if (d.intent === 'book' && !S.booked) { CTX = 'book'; await C.book(); await booked(); return; }
  if (d.intent === 'person') { await SCR.person(); return; }
  if (d.intent === 'studio') await SCR.studio();
  else if (d.intent === 'share') C.share();
  const one = svcs.length === 1 ? svcs[0] : null;
  const extra = one ? [['See sample images', () => C.samples(one)]] : [];
  chips(extra.concat((d.chips || []).filter(Boolean).map(c => [c, () => liveAsk(c)])).slice(0, 4));
};
/* when the AI can't answer: offline -> send when back; too fast -> wait a minute; else one "Try again", then the built-in answer */
const TL = () => S.lang === 'tanglish';
const missed = async (t, why, retried) => {
  if (why === 'offline') {
    await bot(TL() ? 'Ippo internet illa 📶 Net vandhavudane naan idha anuppiduven 🌸' : 'You’re offline right now 📶 I’ll send this the moment you’re back 🌸', { ms: 200 });
    LV.queued = t; return;
  }
  if (why === 'slow') { await bot(TL() ? 'Konjam fast ah anuppureenga 😅 Oru nimisham wait panni thirumba kelunga.' : 'You’re sending messages a little fast 😅 Please wait a minute and ask again.', { ms: 200 }); chips([[TL() ? 'Thirumba try pannu' : 'Try again', () => liveAsk(t, true)]]); return; }
  if (retried) return route(t)(); // still no answer: the built-in answer, as before
  await bot(TL() ? 'Sorry, adhu miss aayiduchu 🌸 Thirumba try pannalama?' : 'Sorry, I missed that 🌸 Shall I try again?', { ms: 200 });
  chips([[TL() ? 'Thirumba try pannu' : 'Try again', () => liveAsk(t, true)]]);
};
addEventListener('online', () => { const t = LV.queued; if (!t || !isLive()) return; LV.queued = ''; toast(TL() ? 'Net vandhuduchu ✓' : 'Back online ✓'); runFlow(() => liveAsk(t, true)); });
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
  $('#whall').innerHTML = V.halls.map(h => `<option>${esc(h.name)}</option>`).join('') + '<option>Not booked yet</option>';
  $('#learn').dataset.init = ''; if (tab === 1) renderLearn(true); if (tab === 2) renderPlan();
});
/* ---------- chat with a real person ---------- */
$('#humanBtn').onclick = () => { closeDrawer(); go(0); me('I’d like to talk to a real person'); runFlow(SCR.person); };
document.addEventListener('vivaha:live', () => { const a = $('#adminLink'); if (a) a.style.display = 'none'; $$('.shead, #stories').forEach(x => x.style.display = 'none'); if (S.hall) S.hall = V.halls.find(h => h.name === S.hall.name) || S.hall; });
/* bring back what this device already told us */
(() => { try { const m = JSON.parse(localStorage.getItem(ME) || 'null'); if (!m) return; Object.assign(S, { name: m.name || '', month: m.month || '', budget: m.budget || null, phone: m.phone || '', booked: m.booked || null, dateAsked: m.dateAsked, hallAsked: m.hallAsked, budgetAsked: m.budgetAsked, lang: m.lang || 'en' });
  if (m.date) { S.date = dateFromISO(m.date); S.days = S.date[1]; } if (m.hall) S.hall = V.halls.find(h => h.name === m.hall) || { name: m.hall, area: '', cap: '', stage: '', note: '' };
  (m.items || []).forEach(([id, v]) => S.items.set(id, v)); (m.funcs || []).forEach(f => S.funcs.add(f)); bumpBadge(); updateHeader(); } catch (e) {} })();
setInterval(persist, 3000);
/* add to home screen: Android/desktop Chrome hands us the prompt; iPhone users use Share > Add to Home Screen */
let installEv = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; $('#installBtn').hidden = false; });
$('#installBtn').onclick = async () => { if (!installEv) return; installEv.prompt(); await installEv.userChoice.catch(() => {}); installEv = null; $('#installBtn').hidden = true; };
addEventListener('appinstalled', () => { $('#installBtn').hidden = true; toast('Vivaha is on your home screen ✿'); });
/* start over: forget this device's plan and chat */
$('#startOver').onclick = (e) => { const b = e.currentTarget, t = b.querySelector('.lbl'); if (!b.dataset.sure) { b.dataset.sure = 1; t.textContent = 'Tap again to clear everything'; setTimeout(() => { delete b.dataset.sure; t.textContent = 'Start over'; }, 3500); return; } try { localStorage.removeItem(ME); localStorage.removeItem(LOG); localStorage.removeItem('vivaha-lead'); } catch (er) {} location.href = location.pathname; };
/* Admin edits in another tab show up here live */
addEventListener('storage', e => { if (e.key !== V.STORE) return; V.useData(V.loadSaved() || JSON.parse(JSON.stringify(V.defaultData))); learnCount(); $('#learn').dataset.init = ''; if (tab === 1) renderLearn(true); if (tab === 2) renderPlan(); toast(V.vendor.short + ' updated the catalogue ✿'); });
const qs = new URLSearchParams(location.search);
if (qs.has('story') || location.hash === '#learn') endIntro();
else if (S.name) endIntro(); // returning on this device: straight back to the chat
if (qs.has('story')) setTimeout(() => playStory(Math.min(STORIES.length - 1, +qs.get('story') || 0)), 300);
if (location.hash === '#learn') { enter(true); go(1); }
})();
