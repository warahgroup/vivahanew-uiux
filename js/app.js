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
const S = { name: '', date: null, days: 68, hall: null, items: new Map(), check: new Set(), done: new Set(), funcs: new Set(), about: {}, booked: null, whisper: false, priceAsks: 0 };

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
  $('#tsub').textContent = (S.date ? S.date[0].replace(' 2027', '') : 'Date not fixed') + ' · ' + (S.hall ? S.hall.name : 'Mahal not set');
  $('#cd').textContent = S.date ? S.days : '–'; $('#meSub').textContent = S.date ? S.days + ' days to go' : 'Date not fixed yet'; $('#meName').textContent = S.name || 'You';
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
const bumpBadge = () => ['#pbadge', '#sbadge'].forEach(id => { const b = $(id); b.textContent = S.items.size + S.check.size; b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });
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
const add = (node) => { chat.appendChild(node); scrollDown(); return node; };
const LOADS = {
  general: ['Planning your wedding…', 'Thinking like a wedding planner…', 'Counting the days to your muhurtham…', 'Asking the elders for advice…', 'Writing your wedding plan…'],
  decor: ['Picking flowers for your stage…', 'Stringing jasmine for your garlands…', 'Sketching your stage…', 'Lighting the diyas…', 'Matching colours to your saree…'],
  cost: ['Adding up honest prices…', 'Checking prices for your hall…', 'Finding smart ways to save…'],
  book: ['Finding free slots with the team…', 'Getting your keepsake card ready…', 'Saving your meeting…'],
  haldi: ['Mixing the haldi…', 'Hanging the marigolds…', 'Setting up the swing…'],
  learn: ['Opening the wedding book…', 'Remembering every ritual…', 'Drawing each function in gold…'],
  memory: ['Remembering what you said…', 'Reading your wedding board…', 'Checking what Amma liked…'],
  person: ['Calling the decor team…', 'Finding someone who can help…']
};
let CTX = 'general';
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const typing = async (txt, ms = 900) => { const set = LOADS[CTX] || LOADS.general, first = txt || pick(set); const t = add(el(`<div class="typing">${ldr}<div class="lt"><span>${first}</span><div class="bar"></div></div></div>`)); if (ms > 1100) { await sleep(ms / 2); const sp = t.querySelector('span'); sp.style.opacity = 0; await sleep(180); sp.textContent = pick(set.filter(x => x !== first).concat(LOADS.general.filter(x => x !== first)).slice(0, 6)); sp.style.opacity = 1; await sleep(ms / 2 - 180); } else await sleep(ms); t.remove(); };
const bot = async (html, o = {}) => { await typing(o.lo, o.ms || 700 + Math.min(1400, html.length * 9)); return add(el(`<div class="msg bot">${html}<div class="mact"><button data-tip="Copy" data-m="copy">${ic('copy')}</button><button data-tip="Love it" data-m="love">${ic('heart')}</button><button data-tip="Helpful" data-m="good">${ic('thumb')}</button><button data-tip="Say it again" data-m="again">${ic('refresh')}</button></div></div>`)); };
chat.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; const m = b.dataset.m, msg = b.closest('.msg');
  if (m === 'copy') { navigator.clipboard?.writeText(msg.firstChild.textContent || msg.textContent).catch(() => {}); toast('Copied'); }
  if (m === 'love') { b.classList.toggle('on'); b.innerHTML = ic(b.classList.contains('on') ? 'heartf' : 'heart'); if (b.classList.contains('on')) burst(b); }
  if (m === 'good') { b.classList.toggle('on'); toast('Thanks! Vivaha AI learns from this'); }
  if (m === 'again') { msg.animate([{ opacity: 1 }, { opacity: .3 }, { opacity: 1 }], { duration: 600 }); toast('Vivaha AI will say it another way'); } });
const team = async (html) => { await typing('Decor team is typing…', 1200); return add(el(`<div class="msg team"><span class="who">Decor team · a real person</span>${html}</div>`)); };
const me = (t) => add(el(`<div class="msg me">${S.whisper ? '<span class="who">🤫 anonymous</span>' : ''}${esc(t)}</div>`));
const ev = (t) => add(el(`<div class="event">${t}</div>`));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const chips = (list) => { $$('.qchips', chat).forEach(c => c.remove()); const c = add(el(`<div class="qchips">${list.map((x, i) => `<button class="chip" data-i="${i}">${iconLabel(x[0])}</button>`).join('')}</div>`)); c.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const x = list[+b.dataset.i]; c.remove(); me(stripSym(x[0])); runFlow(typeof x[1] === 'function' ? x[1] : SCR[x[1]]); }; };
const typeInto = async (t) => { const i = $('#inp'); i.value = ''; for (const ch of t) { i.value += ch; await sleep(reduce ? 0 : 28); } await sleep(250); i.value = ''; me(t); };
const runFlow = async (fn) => { const tk = ++token; try { await fn(tk); } catch (e) { if (!(e instanceof Cancel)) console.error(e); } };

/* ---------- chat cards ---------- */
const C = {};
C.date = () => { const d = S.date || ['14 Feb 2027', 68, 'Sun']; const [dd, mm, yy] = d[0].split(' '); return add(el(`<div class="card datecard"><small>${d[2] === 'Sun' ? 'Sunday' : 'Friday'} · a lovely muhurtham day</small><div class="big">${dd} · ${mm} · ${yy}</div><small>Vivaha AI saved your date ✿</small><div class="row3"><div><b>${d[1]}</b>days</div><div><b>${Math.round(d[1] / 7)}</b>weeks</div><div><b>${Math.max(1, Math.round(d[1] / 30))}</b>months</div></div></div>`)); };
C.hall = () => { const h = S.hall || V.halls[0]; return add(el(`<div class="card hallcard"><div class="ch">${ic('sparkle')}We know your hall</div><div class="cb"><div class="hrow"><div class="himg">${art('temple')}</div><ul><li><b>${h.name}</b></li><li>${h.area} · ${h.cap}</li><li>${h.stage}</li><li style="color:var(--red)">♡ ${h.note}</li></ul></div></div></div>`)); };
C.svc = (names) => { const list = names.map(n => V.svc(n)).filter(Boolean).slice(0, 4); const w = add(el(`<div class="hscroll">${list.map((s, i) => scard(s, i)).join('')}</div>`)); bindScards(w); return w; };
const scard = (s, i) => `<div class="scard${s.ours ? ' sv' : ''}" style="--i:${i}" data-id="${s.id}"><div class="pic"><span class="tag${s.ours ? '' : ' x'}">${s.ours ? 'Our decor' : 'Explained'}</span><button class="heart${S.items.has(s.id) || S.check.has(s.id) ? ' on' : ''}" aria-label="Save">${ic('heartf')}</button>${scene(s)}</div><div class="txt"><b>${s.name}</b><small>${V.priceOf(s)}${s.ours ? '' : ' · market'}</small><div class="acts"><button class="addp${S.items.has(s.id) || S.check.has(s.id) ? ' on' : ''}" data-a="add">${S.items.has(s.id) || S.check.has(s.id) ? ic('check') + ' Added' : ic('plus') + (s.ours ? ' Add to plan' : ' Add to list')}</button><button data-a="more">Details</button></div></div></div>`;
const bindScards = (w) => w.addEventListener('click', e => { const c = e.target.closest('.scard'); if (!c) return; const s = V.services.find(x => x.id === c.dataset.id); if (e.target.closest('.heart') || e.target.closest('[data-a=add]')) { const h = c.querySelector('.heart'), ab = c.querySelector('[data-a=add]'); save(s, h); const on = S.items.has(s.id) || S.check.has(s.id); if (ab) { ab.classList.toggle('on', on); ab.innerHTML = on ? ic('check') + ' Added' : ic('plus') + (s.ours ? ' Add to plan' : ' Add to list'); } } else if (e.target.closest('[data-a=more]')) openSvc(s); else if (e.target.closest('[data-a=ask]')) { me('Tell me more about ' + s.name.toLowerCase()); runFlow(() => askAbout(s)); } });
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
    const sv = e.target.closest('[data-save]'); if (sv) { const s = V.svc('Stage decoration'); const lo = V.studio.base[st.style] + V.studio.fl[st.flowers] + V.studio.md[st.mood]; S.items.set(s.id, { name: `${st.style} stage, ${st.flowers.toLowerCase()}`, lo, hi: Math.round(lo * 1.7), motif: 'stage' }); burst(sv); fly(sv); sv.textContent = 'Saved to My plan ✓'; toast('That’s your stage! ♡'); } });
  return w;
};
C.about = () => {
  const w = add(el(`<div class="card about"><div class="ch">${ic('heart')}Help me shape your plan</div><div class="cb"><div style="display:flex;gap:12px;align-items:center;margin-bottom:10px"><div class="ring"><svg viewBox="0 0 66 66" width="66" height="66"><circle class="bg" cx="33" cy="33" r="28"/><circle class="fg" cx="33" cy="33" r="28" stroke-dasharray="176" stroke-dashoffset="176"/></svg><b>0%</b></div><small style="color:var(--mute);font-size:13px">Three taps and I can show you much better options. Every row has skip.</small></div>
  ${[['guests', 'Guests', ['Under 300', '300 to 600', '600+']], ['budget', 'Decor budget', ['Under ₹1L', '₹1L to 2L', '₹2L+', 'Not sure']], ['decides', 'Who decides', ['Us', 'Parents with us', 'Parents']]].map(([k2, l, o]) => `<div class="q"><small>${l}</small><div class="chips" data-k="${k2}">${o.map(x => `<button class="chip">${x}</button>`).join('')}<button class="chip" style="opacity:.6">skip</button></div></div>`).join('')}</div></div>`));
  const ring = () => { const p = readiness(); w.querySelector('.fg').style.strokeDashoffset = 176 - 176 * p / 100; w.querySelector('.ring b').textContent = p + '%'; };
  setTimeout(ring, 200);
  return new Promise(res => w.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; const g = b.parentElement; g.querySelectorAll('.chip').forEach(c => c.classList.remove('on')); b.classList.add('on'); S.about[g.dataset.k] = b.textContent; ring(); if (Object.keys(S.about).length >= 3) res(); }));
};
C.book = () => {
  const vd = V.vendor, md = vd.meetDays && vd.meetDays.length ? vd.meetDays : ['Sat'];
  const DAYS = nextDays(md), days = DAYS.map(d => d.label);
  const slots = vd.meetSlots && vd.meetSlots.length ? vd.meetSlots : ['4 PM'], places = vd.meetPlaces && vd.meetPlaces.length ? vd.meetPlaces : ['Studio'], si = Math.min(1, slots.length - 1);
  const w = add(el(`<div class="card book"><div class="ch">${ic('sparkle')}Meet the decor team</div><div class="cb"><div class="days">${days.map((d, i) => `<button class="${i === 0 ? 'on' : ''}">${d.split(' ')[0]}<b>${d.split(' ')[1]}</b></button>`).join('')}</div>
  <div class="lbl" style="font-size:11px;color:var(--goldt);text-transform:uppercase;letter-spacing:1.2px;margin:10px 0 6px">Time and place</div>
  <div class="chips" data-k="time">${slots.map((t, i) => `<button class="chip${i === si ? ' on' : ''}">${esc(t)}</button>`).join('')}</div>
  <div class="chips" data-k="place" style="margin-top:6px">${places.map((t, i) => `<button class="chip${i === 0 ? ' on' : ''}">${esc(t)}</button>`).join('')}</div>
  <input placeholder="Your name" value="${isLive() ? '' : 'Priya'}" autocomplete="name"><input placeholder="WhatsApp number" value="${isLive() ? '' : '98xxx xxxxx'}" inputmode="tel" autocomplete="tel">
  <small style="display:block;font-size:11.5px;color:var(--mute);margin-top:6px">${esc(vd.numberNote)}</small>
  <button class="btn full red" style="margin-top:10px" data-ok>Confirm ${days[0]}, ${slots[si]}</button></div></div>`));
  const sel = { day: days[0], time: slots[si], place: places[0] };
  const lbl = () => w.querySelector('[data-ok]').textContent = `Confirm ${sel.day}, ${sel.time}`;
  return new Promise(res => w.addEventListener('click', e => {
    const d = e.target.closest('.days button'); if (d) { w.querySelectorAll('.days button').forEach(x => x.classList.remove('on')); d.classList.add('on'); sel.day = d.textContent.replace(/(\D+)(\d+)/, '$1 $2'); lbl(); }
    const c = e.target.closest('.chip'); if (c) { const g = c.parentElement; g.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); c.classList.add('on'); sel[g.dataset.k] = c.textContent; lbl(); }
    if (e.target.closest('[data-ok]')) { const b = e.target.closest('[data-ok]'); if (b.disabled) return; const [ni, pi] = w.querySelectorAll('input'), dd = DAYS.find(x => x.label === sel.day) || DAYS[0];
      const name = ni.value.trim() || (isLive() ? '' : 'Priya'), phone = pi.value.trim();
      if (isLive() && !name) { ni.focus(); toast('Please add your name ♡'); return; }
      if (isLive() && phone.replace(/\D/g, '').length < 10) { pi.focus(); toast('Please add your WhatsApp number'); return; }
      b.disabled = true; b.textContent = 'Booking…';
      const done = () => { b.textContent = 'Booked ✓'; S.booked = { ...sel, name, phone, long: dd.long }; burst(b); res(); };
      if (!isLive()) return done();
      API.call('/book', { method: 'POST', body: { lead: LV.lead, name, phone, day: dd.iso, time: sel.time, place: sel.place } }).then(done).catch(() => { b.disabled = false; lbl(); toast('Could not book right now. Please try again.'); });
    }
  }));
};
C.keep = () => { const b = S.booked || { day: 'Sat 13', time: '4 PM', place: 'Studio', name: 'Priya', long: 'Saturday, 13 Dec' }; confetti(); return add(el(`<div class="card keep"><small>You are invited to a decor consultation</small><h3>${isLive() ? esc(b.name) : esc(b.name) + ' &amp; ' + V.couple.groom}</h3><div class="orn">✦ ✿ ✦</div><p>with ${esc(V.vendor.business)}</p><div class="when">${b.long || b.day} · ${b.time}</div><p>${b.place} · bring your board of ${Math.max(1, S.items.size)} design${S.items.size > 1 ? "s" : ""}</p><div style="display:flex;gap:8px;justify-content:center;margin-top:12px"><button class="btn sm ghost" onclick="this.textContent='Saved to photos ✓'">Save card</button><button class="btn sm" onclick="this.textContent='Shared ♡'">Share</button></div></div>`)); };
C.wa = (t) => add(el(`<div class="wa"><small>WhatsApp · Fri 6 PM</small>${t}</div>`));
C.share = () => { const w = add(el(`<div class="card share"><div class="ch">${ic('heart')}Share with family</div><div class="cb"><b style="font-family:var(--serif);font-size:20px;color:var(--head)">${S.booked?.name || 'Priya'}’s wedding board</b><div style="font-size:12.5px;color:var(--mute)">${Math.max(3, S.items.size)} designs · ${(S.hall || V.halls[0]).name} · ${(S.date || dates[0])[0]}</div><div class="fam"><span>👩</span><span style="animation-delay:.1s">👨</span><span style="animation-delay:.2s">👵</span><span style="animation-delay:.3s">👧</span></div><button class="btn full sm" data-go>Send to Amma &amp; Appa on WhatsApp</button></div></div>`));
  return new Promise(res => w.querySelector('[data-go]').onclick = e => { e.target.textContent = 'Sent ✓'; e.target.disabled = true; res(); }); };
C.quote = () => { const w = add(el(`<div class="card quote"><div class="ch">${ic('sparkle')}Your decor quote</div><div class="cb">${[['Temple stage, jasmine', 85000], ['Entrance arch', 30000], ['Reception lights', 30000]].map(x => `<div class="li"><span>${x[0]}</span><b>${money(x[1])}</b></div>`).join('')}<div class="tot"><span>Total</span><span data-n>₹0</span></div><button class="btn full red" data-ok>Confirm booking ♡</button></div></div>`)); countUp(w.querySelector('[data-n]'), 145000, 1100); return new Promise(res => w.querySelector('[data-ok]').onclick = e => { e.target.textContent = 'Confirmed! ✓'; burst(e.target); confetti(); res(); }); };
C.rating = () => { const w = add(el(`<div class="card"><div class="ch">${ic('sparkle')}How was your meeting?</div><div class="cb"><div class="stars">${[1, 2, 3, 4, 5].map(i => `<button data-s="${i}">★</button>`).join('')}</div></div></div>`)); return new Promise(res => w.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const n = +b.dataset.s; w.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('on', +x.dataset.s <= n)); burst(b); setTimeout(() => res(n), 400); })); };
C.compare = (rows) => add(el(`<div class="card"><div class="ch">${ic('sparkle')}Side by side</div><div class="cb" style="font-size:13px">${rows.map((r, i) => `<div style="display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:6px;padding:7px 0;border-bottom:1px dashed var(--line);${i === 0 ? 'font-weight:600;color:var(--goldt)' : ''}">${r.map(c => `<span>${c}</span>`).join('')}</div>`).join('')}</div></div>`));

/* ---------- saving ---------- */
const save = (s, node) => {
  const set = s.ours ? S.items : S.check;
  if (set.has(s.id)) { set.delete(s.id); node && node.classList.remove('on'); bumpBadge(); toast('Removed from your plan'); syncLearn(); return; }
  if (s.ours) set.set(s.id, { name: s.name, lo: s.lo, hi: s.hi, motif: s.motif }); else set.add(s.id);
  if (node) { node.classList.add('on'); burst(node); fly(node); }
  toast(s.ours ? 'Added to My plan ♡' : 'Added to your checklist ✓'); syncLearn();
};
const readiness = () => { let p = 10; if (S.date) p += 15; if (S.hall) p += 15; if (S.funcs.size) p += 10; if (S.items.size) p += 15; if (S.items.size >= 3) p += 5; p += Object.keys(S.about).length * 5; if (S.booked) p += 15; return Math.min(100, p); };

/* ---------- scripts ---------- */
const SCR = {};
const QC = [['stage', 'Decoration ideas', 'what’s trending now', 'What’s trending in decoration?', 'decor'], ['learn', 'Explain the functions', 'from engagement to reception', 'Explain the wedding functions', 'learnfun'], ['rupee', 'What will it cost?', 'simple price ranges', 'What will my wedding cost?', 'cost'], ['help', 'Will a small stage look cheap?', 'an honest answer', 'Will a small stage look cheap?', 'smallstage']];
const askLive = (t, key) => isLive() ? () => liveAsk(t) : SCR[key];
const exploreCards = () => { const qc = add(el(`<div class="qcards">${QC.map((q, i) => `<button class="qcard" data-i="${i}" style="--i:${i}">${ic(q[0])}<span><b>${q[1]}</b><small>${q[2]}</small></span></button>`).join('')}</div>`)); qc.onclick = e => { const b = e.target.closest('.qcard'); if (!b) return; const q = QC[+b.dataset.i]; qc.remove(); me(q[3]); runFlow(askLive(q[3], q[4])); }; };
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
C.mahal = () => new Promise(res => { const w = add(el(`<div class="card ask1"><div class="cb"><label>Your mahal</label><div class="hpick">${V.halls.slice(0, 3).map((h, i) => `<button data-h="${i}"><b>${esc(h.name)}</b><small>${esc(h.area)}${h.cap ? ' · ' + esc(h.cap) : ''}</small></button>`).join('')}</div><button class="chip nf" data-nf>Not booked yet</button></div></div>`));
  w.onclick = e => { const b = e.target.closest('[data-h]'); if (b) { const h = V.halls[+b.dataset.h]; w.remove(); me(h.name); res(h); } if (e.target.closest('[data-nf]')) { w.remove(); me('Not booked yet'); res(null); } }; });
SCR.welcome = async () => { CTX = 'general';
  chat.innerHTML = '';
  add(el(`<div class="chero"><div class="mascot">${mascot(64)}</div><h2>Let’s plan your wedding</h2><p>Vivaha AI explains every function and service in simple words. No pressure to buy anything.</p></div>`));
  await sleep(400);
  if (!S.name) { await bot('Hi! I’m <b>Vivaha AI</b> 🌸 What’s your first name?', { lo: 'Getting ready…', ms: 700 }); S.name = await C.name(); updateHeader(); saveProfile({ name: S.name }); }
  if (S.date === null && !S.dateAsked) { await bot(`Nice to meet you, ${esc(S.name)}! When is the wedding?`, { ms: 600 }); const d = await C.when(); S.dateAsked = true; if (d) { S.date = d; S.days = d[1]; updateHeader(); saveProfile({ wedding_date: d[3] }); await bot('Saved! Look how close it is ✨', { ms: 500 }); C.date(); await sleep(700); } else { await bot('No problem. You can add it later in My plan.', { ms: 500 }); } }
  if (!S.hall && !S.hallAsked) { await bot('Which mahal is it at?', { ms: 500 }); const h = await C.mahal(); S.hallAsked = true; if (h) { S.hall = h; updateHeader(); saveProfile({ hall: h.name }); await bot(`I know <b>${esc(h.name)}</b> well.`, { ms: 500 }); C.hall(); await sleep(600); } else saveProfile({ hall: '' }); }
  await bot('What would you like to explore first? Tap one, or just ask me anything 💬', { ms: 600 });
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
  const n = S.funcs.size;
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
  await bot('Honest answer: it depends on 3 things. Size of hall, real or artificial flowers, and how many functions.', { lo: 'Adding up typical prices…' });
  C.compare([['Look', 'Decor range', 'Feels like'], ['Simple & sweet', '₹40k–80k', 'Cosy, pretty'], ['Classic', '₹80k–1.5L', 'Grand photos'], ['Royal', '₹1.5L–3L+', 'Movie set']]);
  await sleep(600);
  await bot('These are our ranges for decoration. Exact quote only after we see your plan, so no surprises later.');
  chips(S.priceAsks > 1 ? [['📅 Get my exact quote', 'book'], ['✦ Design my stage', 'studio']] : [['♡ Help me shape my plan', 'about'], ['✦ Design my stage', 'studio'], ['🍛 What about catering?', 'catering']]);
};
SCR.about = async () => { CTX = 'memory';
  await bot('Three tiny questions, then I can show much better ideas. Skip anything you like ♡');
  await C.about();
  await bot(`Got it! ${S.about.budget === 'Under ₹1L' ? 'Under ₹1L can still look gorgeous. I’ll pick smart ideas that photograph big.' : 'Lovely, that gives us room for a beautiful stage and entrance.'} Your plan is <b>${readiness()}% ready</b>.`);
  chips([['👨‍👩‍👧 Share with Amma & Appa', 'share'], ['📅 Book a meeting', 'book']]);
};
SCR.share = async () => { CTX = 'memory';
  await bot('Want Amma and Appa to see your board? They can heart designs too 😄');
  await C.share();
  ev('Shared your board with family');
  await sleep(1500); ev('👩 Amma opened your board');
  await sleep(1200); ev('♥ Amma hearted the temple stage');
  await bot('Amma loves the temple stage! 💛 That’s a good sign.');
  chips([['📅 Book a meeting', 'book'], ['✿ More ideas', 'decor']]);
};
SCR.quote = async (s) => { CTX = 'book';
  if (S.booked) { await bot(`I’ve added <b>${esc(s.name)}</b> to your plan. Your meeting is on <b>${S.booked.long || S.booked.day}, ${S.booked.time}</b>, and the team will give you the exact price there ✨`, { lo: 'Adding it to your quote…' }); renderPlan(); return; }
  await bot(`<b>${esc(s.name)}</b> is in your plan${V.vendor.showPrices === false ? '' : ' (' + V.priceOf(S.items.get(s.id) ? { ...s, ...S.items.get(s.id) } : s) + ')'}. The exact price depends on your hall and size, so the team gives it at a free meeting. Pick a time 👇`, { lo: 'Preparing your quote…' });
  await C.book(); ev(`Meeting booked · ${S.booked.long || S.booked.day}, ${S.booked.time} · ${S.booked.place}`); await sleep(400); C.keep(); renderPlan();
};
SCR.book = async () => { CTX = 'book';
  await bot('See real samples and get an exact quote. Pick a time that suits you ✨', { lo: 'Finding free slots…' });
  await C.book();
  ev(`Meeting booked · ${S.booked.day}, ${S.booked.time} · ${S.booked.place}`);
  await sleep(400);
  C.keep();
  await sleep(1400);
  await bot('Here’s your keepsake! I’ll send you a WhatsApp reminder the day before.');
  C.wa(`Hi ${S.booked.name}, see you tomorrow at ${S.booked.time} at the ${S.booked.place.toLowerCase()}. Your board is ready 🌸`);
  chips([['⏩ Skip to after the meeting', 'after'], ['✿ Keep exploring', 'decor']]);
  renderPlan();
};
SCR.after = async () => { CTX = 'book';
  ev('The next evening');
  await bot('How was your meeting with the decor team? ✨');
  const n = await C.rating();
  await bot(n >= 4 ? 'Yay! 🥰 So happy you liked it.' : 'Thank you for telling me. I’ll make sure the team calls you.');
  await sleep(600); ev('The decor team sent you a quote');
  await C.quote();
  await bot('Congratulations! 🎉 Your decoration is booked. I’ll keep helping with everything else, for free.');
};
SCR.haldi = async () => { CTX = 'haldi';
  await bot('Haldi and mehendi are my favourite! 🌼 Bright, playful and so photogenic.', { lo: 'Picking sunny ideas…' });
  C.svc(['Haldi backdrop', 'Swing (oonjal)', 'Mehendi seating setup', 'Flower jewellery', 'Balloon decor']);
  await sleep(700);
  C.fact(V.functions.find(f => f.id === 'mehendi').tip, 'henna');
  chips([['🌸 Pastel or yellow?', async () => { await bot('Yellow is classic and cheerful. Pastel pink with white jasmine is trending and looks dreamy on camera. Both are ₹15k to ₹45k.'); chips([['✿ Show me in Learn', () => { go(1); setLearn('services', 'decor', 'haldi'); }], ['📅 Book a meeting', 'book']]); }], ['✿ More decor', 'decor']]);
};
SCR.learnfun = async () => { CTX = 'learn';
  await bot('A wedding here can have up to 18 functions! Here are a few. The full list with pictures is in <b>Learn</b> ✿');
  const w = add(el(`<div class="hscroll">${['nichayam', 'nalangu', 'haldi', 'kasi', 'muhurtham', 'reception'].map(id => V.functions.find(x => x.id === id)).filter(Boolean).map((f, i) => { const id = f.id; return `<div class="scard" style="--i:${i}" data-f="${id}"><div class="pic">${scene(f, 'func')}</div><div class="txt"><b>${f.name}</b><small>${f.sub}</small><div class="acts"><button>Read more</button></div></div></div>`; }).join('')}</div>`));
  w.onclick = e => { const c = e.target.closest('[data-f]'); if (c) openFunc(V.functions.find(f => f.id === c.dataset.f)); };
  chips([['📚 Open Learn', () => go(1)], ['♡ Pick my functions', 'functions']]);
};
SCR.catering = async () => { CTX = 'cost';
  await bot('We don’t do catering ourselves, but I’ll explain it honestly 🍛', { lo: 'Checking market prices…' });
  await bot('Usually <b>₹350 to ₹1,200 per plate</b>. Banana leaf meals are classic; live counters add fun. Ask caterers about tasting and leftovers.');
  C.svc(['Catering', 'Live food counters', 'Early morning tiffin']);
  await sleep(500);
  await bot('<small style="color:var(--mute)">Market ranges, just to help you plan. Tap ♥ to add to your checklist.</small>');
  chips([['✿ Dining hall decor ideas', async () => { C.svc(['Dining hall decor', 'Table centrepieces']); }], ['₹ Total cost help', 'cost']]);
};
SCR.person = async () => { CTX = 'person';
  ev('Vivaha AI called the decor team · they got an alert');
  await team('Hi! This is Meena from the decor team 😊 How can I help?');
  chips([['Can we see real jasmine samples?', async () => { await team('Of course! We have them at the studio this Saturday. Shall I book you?'); chips([['Yes please!', 'book']]); }]]);
};
const askAbout = async (s) => {
  await bot(`<b>${s.name}</b>: ${s.blurb}`, { lo: 'Opening the catalogue…' });
  await bot(s.ours ? (V.vendor.showPrices === false ? `We give you an exact price for your hall at a free meeting. Want to customise it first?` : `For your hall it’s usually <b>${V.fmtPrice(s.lo, s.hi)}</b> from us. Want to customise it?`) : `The usual market range is <b>${V.priceOf(s)}</b>. We don’t sell this, it’s just to help you plan.`);
  chips(s.ours ? [['✦ Customise it', () => openSvc(s)], ['♥ Save it', () => save(s)]] : [['✓ Add to checklist', () => save(s)], ['✿ Decor ideas instead', 'decor']]);
};

/* free typing */
const ROUTES = [
  [/cheap|small stage|chinna/i, 'smallstage'], [/haldi|mehendi|henna|turmeric|yellow/i, 'haldi'], [/cost|price|how much|budget|evlo|rate/i, 'cost'],
  [/book|meet|appointment|visit|sample/i, 'book'], [/stage|studio|design/i, 'studio'], [/function|nalangu|kasi|ceremony|ritual/i, 'learnfun'],
  [/food|cater|meal|sapadu|saapadu/i, 'catering'], [/person|human|call|talk|someone/i, 'person'], [/share|amma|appa|family/i, 'share'],
  [/decor|idea|flower|jasmine|malli|rose/i, 'decor'], [/plan|guest/i, 'about']
];
const route = (t) => { const r = ROUTES.find(([re]) => re.test(t)); if (r) return SCR[r[1]]; return async () => { await bot('Hmm, let me think about that 💭 I can help with decoration, every function, costs and booking. Try one of these:'); chips([['✿ Decoration ideas', 'decor'], ['₹ What will it cost?', 'cost'], ['📚 Explain the functions', 'learnfun']]); }; };
const sendTyped = () => { const i = $('#inp'), t = i.value.trim(); if (!t) return; i.value = ''; $$('.qchips', chat).forEach(c => c.remove()); me(t); if (isLive()) { runFlow(() => liveAsk(t)); return; } if (S.whisper) { runFlow(async () => { await bot('Asked anonymously 🤫 Your name isn’t attached. Here’s my honest answer:'); await route(t)(); }); } else runFlow(route(t)); };
$('#send').onclick = sendTyped;
$('#inp').addEventListener('keydown', e => { if (e.key === 'Enter') sendTyped(); });
$('#whisper').onclick = () => { S.whisper = !S.whisper; $('#whisper').classList.toggle('on', S.whisper); $('#inp').placeholder = S.whisper ? 'Ask anything, anonymously…' : 'Ask Vivaha AI anything…'; toast(S.whisper ? 'Whisper mode: no name attached' : 'Whisper mode off'); };

/* ---------- stories (example chats that play themselves) ---------- */
const story = (fn) => async () => { CTX = 'general'; go(0); chat.innerHTML = '<div class="day">Story</div>'; await fn(); };
const STORIES = [
  ['flower', 'Priya’s first visit', 'Date, hall, ideas and a stage', story(async () => { S.date = dates[0]; S.hall = V.halls[0]; updateHeader(); await SCR.welcome(); await sleep(1200); await typeInto('Show me decoration ideas'); await SCR.decor(); })],
  ['help', 'Will a small stage look cheap?', 'A worried bride, a kind answer', story(async () => { await typeInto('will a small stage look cheap? my hall is small 🙈'); await SCR.smallstage(); })],
  ['today', 'Haldi in pastel', 'Swing, flower jewellery, mehendi', story(async () => { await typeInto('haldi ideas? I want something cute and pastel'); await SCR.haldi(); })],
  ['car', 'Arun’s car surprise', 'A groom plans a secret', story(async () => { await typeInto('hi, I want to surprise my fiancée with a decorated car'); await bot('Aww, she’s lucky! 💛 Front only or the full car? Full car with orchids is a showstopper.'); C.svc(['Car decoration', 'Bouquets']); await sleep(900); await typeInto('full car, orchids. also plate decor for 11 plates'); await bot('Lovely! Full car with orchids is <b>₹8k to ₹18k</b>, and 11 plates are <b>₹3k to ₹6k</b>.'); const s1 = V.svc('Car decoration'), s2 = V.svc('Plate decor'); save(s1); save(s2); ev('Added to plan: car decoration, plate decor × 11'); await bot('Both are in your plan. Your secret is safe with me 🤫'); })],
  ['heart', 'Amma loves jasmine', 'Vivaha AI remembers, 98 messages later', story(async () => { await typeInto('small doubt. my amma loves jasmine, can we use it somewhere?'); await bot('Of course! Jasmine works beautifully for garlands and the entrance. I’ve noted it ♡'); ev('Saved to memory: family loves jasmine'); await sleep(900); ev('· · · 98 messages later · · ·'); await sleep(900); await typeInto('ok now what flowers for the reception stage?'); await bot('Since your amma loves jasmine, how about <b>white jasmine and pale pink roses</b> on a soft gold-lit stage? It ties back to the jasmine garlands you liked 🌸', { lo: 'Remembering what you said…', ms: 1800 }); C.studio(); })],
  ['rupee', 'Budget bride, under ₹1L', 'Smart ideas that look grand', story(async () => { await typeInto('my decor budget is under 1 lakh. is it possible?'); await bot('Absolutely possible! 💪 Spend on what the camera sees: the stage and the entrance.'); C.compare([['Item', 'Smart pick', 'Range'], ['Stage', 'Floral wall', '₹45k–70k'], ['Entrance', 'Thoranam + banana', '₹5k–15k'], ['Lights', 'Fairy curtain', '₹15k']]); await sleep(900); C.fact('Artificial flowers in the back rows and real ones in front saves up to 40 percent. Nobody can tell in photos!', 'rose'); })],
  ['calendar', 'Booking a meeting', 'One card, then a keepsake', story(async () => { S.items.size || save(V.svc('Stage decoration')); await typeInto('can I see real samples?'); await SCR.book(); })],
  ['star', 'After the meeting', 'Rating, quote and confirm', story(async () => { S.booked = S.booked || { day: 'Sat 13', time: '4 PM', place: 'Studio', name: 'Priya' }; await SCR.after(); })],
  ['food', 'Honest about catering', 'Explained, not sold', story(async () => { await typeInto('how much does catering cost?'); await SCR.catering(); })],
  ['glass', 'Bachelorette with the girls', 'Balloons, sashes, a photo wall', story(async () => { await typeInto('planning a bachelorette for my bestie 💃 ideas?'); await bot('Ooh fun! 🎀 Pastel balloons, a flower photo wall and matching sashes. Here are cute ideas:'); C.svc(['Balloon decor', 'Selfie and photo booth', 'Flower jewellery', 'Wedding cake']); await sleep(800); C.fact(V.functions.find(f => f.id === 'bachelorette').tip, 'balloon'); })],
  ['chat', 'Tanglish chat', 'Vivaha AI follows your style', story(async () => { await typeInto('nalangu ku enna decoration venum?'); await bot('Nalangu ku oru <b>oonjal</b> (swing) irundha semma cute ah irukum! 😍 Marigold or jasmine wrap, small kolam in front.'); C.svc(['Swing (oonjal)', 'Kolam and rangoli', 'Aarthi plate decor']); await sleep(700); await typeInto('evlo aagum?'); await bot('Swing ku <b>₹12k to ₹35k</b>. Kolam <b>₹3k to ₹15k</b>. Full nalangu setup approx <b>₹20k to ₹50k</b> 💛'); })],
  ['whisper', 'A whisper question', 'Asked without a name', story(async () => { if (!S.whisper) $('#whisper').click(); await typeInto('do we have to feed the decoration team?'); await bot('Asked anonymously 🤫 Honest answer: it’s a kind gesture but not required. Most families give the team simple lunch packets on the day.'); C.fact('6 other couples asked this week. The decor team will make a reel about it!', 'heart'); $('#whisper').click(); })],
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
const ASK = { flowers: ['Are they fresh on the day?', 'How long do they last in heat?', 'Delivery time to the mahal?'], photo: ['How many edited photos?', 'When do we get the album?', 'Can we see a full wedding, not just highlights?'], beauty: ['Is a trial included?', 'Which brands do you use?', 'Touch-ups during the day?'], food: ['Is tasting free?', 'Cost per plate, all inclusive?', 'What happens to leftovers?'], music: ['How many hours?', 'Sound system included?', 'Song list in advance?'], rituals: ['What items should we buy?', 'How long is each ritual?', 'Dakshina expected?'], invites: ['Proof before printing?', 'Delivery time?', 'Extra cards price?'], guests: ['What’s included in the rent?', 'Cancellation policy?', 'Power backup?'] };
const openSvc = (s) => {
  const opts = s.ours && s.options && s.options.length ? s.options : null;
  const g = V.groups.find(x => x.id === s.group);
  openSheet(`<button class="close">${ic('close')}</button><div class="grab"></div><div class="shero${s.ours ? ' sv' : ''}">${scene(s)}</div><div class="sb">
    <h3>${s.name}</h3><div class="sub">${g.name} · ${s.ours ? 'Made by our decor team' : 'Explained, not sold'}</div>
    <div class="ls"><h5>${ic('help')}What is it?</h5><p>${s.blurb}</p></div>
    <div class="ls"><h5>${ic('pin')}Where it’s used</h5><div class="usedat">${usedAt(s).map(n => `<span>${ic('flower')}${n}</span>`).join('')}</div></div>
    <div class="ls"><h5>${ic('info')}Good to know</h5><p>${s.good}</p></div>
    <div class="pricebox"><div><small>${s.ours ? 'Our price range' : 'Typical market range'}</small><b data-p>${V.priceOf(s)}</b></div><span style="color:var(--goldt)">${ic(s.ours ? 'flower' : 'info')}</span></div>
    ${s.ours ? `<div class="note pink">Customise it. The price moves as you tap.</div>${opts.map(([l, o], oi) => `<div class="opt"><small>${l}</small><div class="chips" data-o="${oi}">${o.map((x, xi) => `<button class="chip${xi === 0 ? ' on' : ''}" data-m="${xi}">${x}</button>`).join('')}</div></div>`).join('')}` : `<div class="note">We don’t sell this. We explain it so your wedding is complete.</div><div class="opt"><small>What to ask a vendor</small>${(ASK[s.group] || []).map(q => `<div class="check" style="cursor:default"><span class="bx" style="color:var(--goldt);border:0">${ic('help')}</span><span>${q}</span></div>`).join('')}</div>`}
    <div class="sacts">${s.ours ? `<button class="btn ghost" data-q>Get a quote</button><button class="btn red" data-add>${S.items.has(s.id) ? 'In your plan ✓' : ic('heart') + ' Add to my plan'}</button>` : `<button class="btn ghost" data-ask>Ask Vivaha AI</button><button class="btn" data-add>${S.check.has(s.id) ? 'On checklist ✓' : '✓ Add to checklist'}</button>`}</div></div>`, sh => {
    let mult = opts ? opts.map(() => 0) : [];
    sh.querySelector('.close').onclick = closeSheet;
    sh.addEventListener('click', e => {
      const c = e.target.closest('[data-m]'); if (c) { const gr = c.parentElement; gr.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); c.classList.add('on'); mult[+gr.dataset.o] = +c.dataset.m; const f = 1 + mult.reduce((a, b) => a + b, 0) * .18; const p = sh.querySelector('[data-p]'); p.textContent = V.priceOf({ ...s, lo: Math.round(s.lo * f), hi: Math.round(s.hi * f) }); p.parentElement.parentElement.animate([{ transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 300 }); s._f = f; }
      const a = e.target.closest('[data-add]'); if (a) { const f = s._f || 1; if (s.ours && !S.items.has(s.id)) { S.items.set(s.id, { name: s.name, lo: Math.round(s.lo * f), hi: Math.round(s.hi * f), motif: s.motif }); burst(a); fly(a); toast('Added to My plan ♡'); syncLearn(); } else if (!s.ours && !S.check.has(s.id)) { save(s, null); burst(a); fly(a); } a.textContent = s.ours ? 'In your plan ✓' : 'On checklist ✓'; setTimeout(closeSheet, 700); }
      if (e.target.closest('[data-q]')) { const f = s._f || 1; closeSheet(); go(0); if (!S.items.has(s.id)) { S.items.set(s.id, { name: s.name, lo: Math.round(s.lo * f), hi: Math.round(s.hi * f), motif: s.motif }); bumpBadge(); syncLearn(); } me('Can I get a quote for ' + s.name.toLowerCase() + '?'); runFlow(() => SCR.quote(s)); }
      if (e.target.closest('[data-ask]')) { closeSheet(); go(0); me('Tell me more about ' + s.name.toLowerCase()); runFlow(() => askAbout(s)); }
    });
  });
};
const usedAt = s => (s.usedAt && s.usedAt.length) ? s.usedAt : ['Wedding day'];
const svcById = id => V.services.find(s => s.id === id);
const openFunc = (f) => {
  const dec = (f.decor || []).map(svcById).filter(Boolean);
  openSheet(`<button class="close">${ic('close')}</button><div class="grab"></div><div class="shero">${scene(f, 'func')}</div><div class="sb"><h3>${f.name}</h3><div class="sub">${f.sub}${f.tag ? ' · ' + f.tag : ''} · function ${V.functions.indexOf(f) + 1} of ${V.functions.length}</div><div class="ls"><h5>${ic('help')}What happens?</h5><p>${f.desc}</p></div><div class="ls"><h5>${ic('clock')}When</h5><p>${f.when || 'Around the wedding day.'}</p></div><div class="ls"><h5>${ic('info')}Good to know</h5><p>${f.tip}</p></div><div class="opt"><small>Decor for this function, by us</small><div class="mini">${dec.map(s => `<button data-s="${s.id}"><i>${art(s.motif, false)}</i>${s.name}</button>`).join('')}</div></div><div class="sacts"><button class="btn ghost" data-ask>Ask Vivaha AI</button><button class="btn red" data-add>${S.funcs.has(f.id) ? 'In my wedding ✓' : ic('heart') + ' Add to my wedding'}</button></div></div>`, sh => {
    sh.querySelector('.close').onclick = closeSheet;
    sh.addEventListener('click', e => { const m = e.target.closest('[data-s]'); if (m) openSvc(V.services.find(s => s.id === m.dataset.s)); const a = e.target.closest('[data-add]'); if (a && !S.funcs.has(f.id)) { S.funcs.add(f.id); burst(a); fly(a); a.textContent = 'In my wedding ✓'; toast(f.name + ' added ♡'); syncLearn(); } if (e.target.closest('[data-ask]')) { closeSheet(); go(0); me('What happens at ' + f.name + '?'); runFlow(async () => { await bot(`<b>${f.name}</b> (${f.sub}): ${f.desc}`); C.fact(f.tip, f.motif); if (dec.length) C.svc(dec.map(d => d.name)); }); } });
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
    <div class="learnhint">${ic('info')}<span>Tap any picture to see what it is, where it’s used and what it costs. Red tiles are made by our decor team.</span></div><label class="search">${ic('search')}<input placeholder="Search haldi, garland, car…" value="${esc(L.q)}"></label><div class="gchips"></div><div id="lres"></div>`;
    host.querySelector('.seg').onclick = e => { const b = e.target.closest('button'); if (b) { L.mode = b.dataset.m; L.group = 'all'; drawRes(); } };
    host.querySelector('.search input').oninput = e => { L.q = e.target.value; drawRes(); };
    host.querySelector('.gchips').onclick = e => { const b = e.target.closest('.chip'); if (b) { L.group = b.dataset.g; drawRes(); } };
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
  if (L.mode === 'functions') {
    const list = V.functions.filter(f => !q || (f.name + f.sub + f.desc).toLowerCase().includes(q));
    res.innerHTML = list.length ? `<div class="gtitle"><h4>Wedding functions</h4><small>in order</small></div><div class="grid">${list.map((f, i) => `<button class="tile" data-f="${f.id}" style="--i:${i}">${f.tag ? `<span class="tag m">${f.tag}</span>` : ''}${S.funcs.has(f.id) ? `<span class="added">${ic('heartf')}</span>` : ''}<div class="pic">${scene(f, 'func')}</div><div class="txt"><b>${f.name}</b><small>${f.sub}</small><p>${f.desc}</p></div></button>`).join('')}</div>` : emptyRes();
  } else {
    let html = '', n = 0;
    V.groups.filter(g => L.group === 'all' || g.id === L.group).forEach(g => {
      const list = V.services.filter(s => s.group === g.id && (!q || (s.name + s.blurb).toLowerCase().includes(q)));
      if (!list.length) return;
      html += `<div class="gtitle"><h4>${g.name}</h4><small>${g.ours ? '✦ Our decor' : 'Explained'} · ${list.length}</small></div><div class="grid">${list.map(s => `<button class="tile${s.ours ? ' sv' : ''}" data-s="${s.id}" style="--i:${Math.min(n++, 14)}">${s.ours ? '<span class="tag">Our decor</span>' : ''}${S.items.has(s.id) || S.check.has(s.id) ? `<span class="added">${ic('heartf')}</span>` : ''}<div class="pic">${scene(s)}</div><div class="txt"><b>${s.name}</b><p>${s.blurb}</p><span class="pr">${V.priceOf(s)}${s.ours ? '' : ' · market'}</span></div></button>`).join('')}</div>`;
    });
    res.innerHTML = html || emptyRes();
  }
};
const emptyRes = () => `<div class="empty">${art('flower', false).replace('class="art"', 'class="art" style="width:60px;height:60px"')}<br>Nothing found for “${esc(L.q)}”. Try “stage” or “haldi” ♡</div>`;

/* ---------- plan ---------- */
const renderPlan = () => {
  const p = readiness(), items = [...S.items.entries()], check = [...S.check].map(id => V.services.find(s => s.id === id));
  const lo = items.reduce((a, [, v]) => a + v.lo, 0), hi = items.reduce((a, [, v]) => a + v.hi, 0);
  $('#plan').innerHTML = `<div class="phead"><div class="ring"><svg viewBox="0 0 66 66" width="66" height="66"><circle class="bg" cx="33" cy="33" r="28"/><circle class="fg" cx="33" cy="33" r="28" stroke-dasharray="176" stroke-dashoffset="176"/></svg><b>${p}%</b></div><div><h3>${esc(S.name || S.booked?.name || 'Your')}${S.name || S.booked?.name ? '’s' : ''} wedding plan</h3><small>${S.hall ? esc(S.hall.name) : 'Mahal not set'}</small></div></div>
  <div class="pdate">${ic('calendar')}<div><small>Wedding date</small><b>${S.date ? S.date[0] : 'Not fixed yet'}</b></div>${S.date ? `<span class="dleft">${S.days} days to go</span>` : '<button class="btn sm ghost" data-setdate>Add date</button>'}</div>
  <div class="total"><small>Your total</small><div class="num"><span data-lo>₹0</span></div><p>${items.length ? 'Market price ' + money(Math.round(lo * 1000 / 0.8)) + ' · exact quote at the meeting' : 'Add decor to see your total'}</p>${items.length ? '<div class="save20">' + ic('sparkle') + ' You save 20% through Vivaha</div>' : ''}</div>
  ${S.booked ? `<div class="card keep" style="margin-bottom:12px;padding:16px"><small>Your meeting</small><div class="when">${S.booked.day} · ${S.booked.time}</div><p>${S.booked.place} with the decor team</p></div>` : ''}
  <div class="sec"><h4>Decoration</h4><small>${items.length} saved</small></div>
  ${items.length ? items.map(([id, v], i) => `<div class="pitem" style="--i:${i}"><i>${art(v.motif, false)}</i><div class="pt"><b>${v.name}</b><small>Our decor</small></div><div class="pp">${V.vendor.showPrices === false ? 'Quote at meeting' : k(v.lo) + '–' + k(v.hi)}</div><button class="rm" data-rm="${id}" data-tip="Remove">${ic('close')}</button></div>`).join('') : `<div class="emptyplan"><i>${art('heart', false)}</i>Tap ♥ on any decoration to start your board</div>`}
  <div class="sec"><h4>Functions</h4><small>${S.funcs.size}</small></div>
  ${S.funcs.size ? `<div class="fpills">${[...S.funcs].map(id => `<span>${V.functions.find(f => f.id === id).name}</span>`).join('')}</div>` : '<div class="emptyplan">Pick functions in Learn or chat</div>'}
  <div class="sec"><h4>Checklist</h4><small>to plan yourself</small></div>
  ${(check.length ? check : ['Catering, veg', 'Candid photography', 'Bridal makeup', 'Priest (vadhyar)'].map(n => V.svc(n))).map(s => `<button class="check${S.done.has(s.id) ? ' done' : ''}" data-ck="${s.id}"><span class="bx">${ic('check')}</span><span>${s.name}</span><small style="margin-left:auto;color:var(--mute);font-size:11.5px">${V.priceOf(s)}</small></button>`).join('')}
  <div style="display:flex;gap:8px;margin-top:16px"><button class="btn ghost full" data-share>Share with family</button><button class="btn red full" data-book>${S.booked ? 'Meeting booked ✓' : 'Book a meeting'}</button></div>`;
  const host = $('#plan');
  setTimeout(() => { const fg = host.querySelector('.fg'); if (fg) fg.style.strokeDashoffset = 176 - 176 * p / 100; if (V.vendor.showPrices === false) { host.querySelector('[data-lo]').textContent = items.length + ' design' + (items.length === 1 ? '' : 's'); host.querySelector('.total p').textContent = 'Exact quote at your free meeting'; } else countUp(host.querySelector('[data-lo]'), lo * 1000); }, 120);
};
$('#plan').addEventListener('click', e => {
  const r = e.target.closest('[data-rm]'); if (r) { S.items.delete(r.dataset.rm); bumpBadge(); renderPlan(); syncLearn(); }
  const c = e.target.closest('[data-ck]'); if (c) { const id = c.dataset.ck; S.done.has(id) ? S.done.delete(id) : (S.done.add(id), burst(c.querySelector('.bx'))); c.classList.toggle('done'); }
  if (e.target.closest('[data-share]')) { go(0); me('Can my family see my plan?'); runFlow(SCR.share); }
  if (e.target.closest('[data-book]') && !S.booked) { go(0); me('I’d like to book a meeting'); runFlow(SCR.book); }
  if (e.target.closest('[data-setdate]')) { go(0); runFlow(async () => { await bot('When is the wedding?', { ms: 400 }); const d = await C.when(); if (d) { S.date = d; S.days = d[1]; updateHeader(); saveProfile({ wedding_date: d[3] }); C.date(); renderPlan(); } }); }
});

/* ---------- intro: how Vivaha works ---------- */
const SLIDES = [
  ['1', { motif: 'mahal' }, 'guests', 'Tell us about your wedding', 'Your name, date and mahal. Takes 10 seconds.', [['calendar', 'Date, or “not fixed yet”'], ['pin', 'Your mahal']]],
  ['2', { motif: 'stage' }, 'decor', 'Learn everything', 'Ask anything in English or Tanglish. Vivaha AI explains every function and service, simply.', [['chat', 'Chat with Vivaha AI'], ['learn', 'See all functions and services']]],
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
setInterval(() => { $('#backBtn').disabled = !backState(); }, 300);

/* deep links: ?story=3 or #learn */
/* ---------- live backend (Cloudflare). Off on the GitHub Pages demo, where scripted answers run. ---------- */
const nextDays = (md) => { const out = [], t = new Date(); for (let k = 1; k <= 21 && out.length < 6; k++) { const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + k), wd = d.toLocaleDateString('en-US', { weekday: 'short' }); if (!md.includes(wd)) continue; out.push({ label: wd + ' ' + d.getDate(), iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, long: d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' }) }); } return out.length ? out : [{ label: 'Sat 13', iso: '', long: 'Saturday' }]; };
const isLive = () => !!(window.API && API.live);
const LV = { lead: localStorage.getItem('vivaha-lead') || ('c_' + (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '').slice(0, 20) : Date.now().toString(36) + Math.random().toString(36).slice(2, 10))), after: -1, poll: null, planSent: '' };
try { localStorage.setItem('vivaha-lead', LV.lead); } catch (e) {}
const planJSON = () => JSON.stringify({ items: [...S.items].map(([id, v]) => ({ id, name: v.name, lo: v.lo, hi: v.hi })), checklist: [...S.check], functions: [...S.funcs] });
setInterval(() => { if (!isLive()) return; const p = planJSON(); if (p === LV.planSent) return; LV.planSent = p; API.call('/session/' + LV.lead, { method: 'PATCH', body: { plan: JSON.parse(p) } }).catch(() => { LV.planSent = ''; }); }, 4000);
const pollTeam = async () => { try { const d = await API.call('/chat/' + LV.lead + '?after=' + Math.max(0, LV.after)); const seed = LV.after < 0; for (const m of d.messages) { LV.after = Math.max(LV.after, m.id); if (!seed && m.role === 'team') await team(esc(m.text).replace(/\n/g, '<br>')); } if (seed && LV.after < 0) LV.after = 0; } catch (e) {} };
const startPoll = () => { if (LV.poll || !isLive()) return; pollTeam(); LV.poll = setInterval(pollTeam, 7000); };
const fnCards = (list) => { const w = add(el(`<div class="hscroll">${list.map((f, i) => `<div class="scard" style="--i:${i}" data-f="${f.id}"><div class="pic">${scene(f, 'func')}</div><div class="txt"><b>${esc(f.name)}</b><small>${esc(f.sub)}</small><div class="acts"><button>Read more</button></div></div></div>`).join('')}</div>`)); w.onclick = e => { const c = e.target.closest('[data-f]'); if (c) openFunc(V.functions.find(f => f.id === c.dataset.f)); }; };
const liveAsk = async (t) => {
  CTX = /price|cost|evlo|how much|rate|budget/i.test(t) ? 'cost' : /book|meet/i.test(t) ? 'book' : /haldi|mehendi/i.test(t) ? 'haldi' : /decor|stage|flower/i.test(t) ? 'decor' : 'general';
  const set = LOADS[CTX] || LOADS.general, tl = add(el(`<div class="typing">${ldr}<div class="lt"><span>${pick(set)}</span><div class="bar"></div></div></div>`));
  const swap = setInterval(() => { const sp = tl.querySelector('span'); if (sp) sp.textContent = pick(set.concat(LOADS.general)); }, 2200);
  let d; try { d = await API.call('/chat', { method: 'POST', body: S.whisper ? { text: t, whisper: true } : { lead: LV.lead, text: t } }); } catch (e) { d = { error: 'net' }; }
  clearInterval(swap); tl.remove();
  if (d.waiting) { if (!LV.told) { ev('The decor team will reply to you here personally ✿'); LV.told = 1; } startPoll(); return; }
  if (!d.reply) return route(t)(); // AI not reachable: fall back to the built-in answers
  if (!S.whisper) startPoll();
  await bot(esc(d.reply).replace(/\n/g, '<br>'), { ms: 250 });
  const svcs = (d.services || []).map(id => V.services.find(s => s.id === id)).filter(Boolean).slice(0, ['where', 'book', 'cost'].includes(d.intent) ? 4 : 1);
  if (svcs.length) { const w = add(el(`<div class="hscroll">${svcs.map((s, i) => scard(s, i)).join('')}</div>`)); bindScards(w); }
  const fns = svcs.length ? [] : (d.functions || []).map(id => V.functions.find(f => f.id === id)).filter(Boolean).slice(0, 1);
  if (fns.length) fnCards(fns);
  if (d.intent === 'book' && !S.booked) { CTX = 'book'; await C.book(); ev(`Meeting booked · ${S.booked.long || S.booked.day}, ${S.booked.time} · ${S.booked.place}`); await sleep(400); C.keep(); renderPlan(); }
  else if (d.intent === 'studio') await SCR.studio();
  else if (d.intent === 'share') C.share();
  if (d.chips && d.chips.length) chips(d.chips.map(c => [c, () => liveAsk(c)]));
};
document.addEventListener('vivaha:live', () => {
  $('#whall').innerHTML = V.halls.map(h => `<option>${esc(h.name)}</option>`).join('') + '<option>Not booked yet</option>';
  $('#learn').dataset.init = ''; if (tab === 1) renderLearn(true); if (tab === 2) renderPlan();
});
/* ---------- chat with a real person ---------- */
$('#humanBtn').onclick = () => { closeDrawer(); go(0); me('I’d like to talk to a real person'); runFlow(async () => {
  if (isLive()) { await API.call('/human', { method: 'POST', body: { lead: LV.lead, name: S.name } }).catch(() => {}); await bot('Sure! I’ve told our decor team. A real person will reply right here soon 🌸', { ms: 500 }); ev('You’ll see their reply in this chat'); startPoll(); }
  else await SCR.person();
}); };
document.addEventListener('vivaha:live', () => { const a = $('#adminLink'); if (a) a.style.display = 'none'; });
/* Admin edits in another tab show up here live */
addEventListener('storage', e => { if (e.key !== V.STORE) return; V.useData(V.loadSaved() || JSON.parse(JSON.stringify(V.defaultData))); $('#learn').dataset.init = ''; if (tab === 1) renderLearn(true); if (tab === 2) renderPlan(); toast(V.vendor.short + ' updated the catalogue ✿'); });
const qs = new URLSearchParams(location.search);
if (qs.has('story') || location.hash === '#learn') endIntro();
if (qs.has('story')) setTimeout(() => playStory(Math.min(STORIES.length - 1, +qs.get('story') || 0)), 300);
if (location.hash === '#learn') { enter(true); go(1); }
})();
