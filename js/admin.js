/* Vivaha admin. On the GitHub Pages demo everything is mock and lives in memory.
   On Cloudflare (API.live) it reads and writes the real backend: leads, chats, meetings, reminders, catalogue, photos. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL = { hot: '#a3122a', warm: '#c9a24a', new: '#3557a6', booked: '#0e5a4f', needs: '#c8213f', won: '#0e5a4f' };
/* names, messages and plans come from the public app: angle brackets never reach the page */
let weak = []; // AI answers someone tapped 👎 on
const cl = (s) => String(s ?? '').replace(/[<>]/g, '');
const cleanAll = (o) => typeof o === 'string' ? cl(o) : Array.isArray(o) ? o.map(cleanAll) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([a, b]) => [a, cleanAll(b)])) : o;
const ini = n => n.replace(/[^A-Za-z]/g, ' ').trim()[0] || '?';
const leads = V.leads.map(l => ({ ...l, chat: (V.chats[l.id] || []).slice(), ai: true }));
const tasks = V.tasks.map(t => ({ ...t, done: false }));
const meetings = V.meetings.slice();
const alerts = V.alerts.map(a => ({ a, read: false }));
let LIVE = false;
const dayOf = (d) => ({ label: d.toLocaleDateString('en-US', { weekday: 'short' }) + ' ' + d.getDate(), month: d.toLocaleDateString('en-US', { month: 'short' }), iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` });
const calDays = (from = 0, n = 7) => { const t = new Date(); return Array.from({ length: n }, (_, k) => dayOf(new Date(t.getFullYear(), t.getMonth(), t.getDate() + from + k))); };
let calFrom = 0;
const hourOf = t => { const m = String(t).match(/(\d{1,2})(?::\d\d)?\s*(AM|PM)?/i); if (!m) return 10; let h = +m[1]; if (m[2] && /pm/i.test(m[2]) && h < 12) h += 12; if (m[2] && /am/i.test(m[2]) && h === 12) h = 0; return h; };

$$('[data-ic]').forEach(e => e.innerHTML = ic(e.dataset.ic));
$$('[data-theme-btn]').forEach(b => b.innerHTML = themeIcon());
const VIEWS = [
  ['brief', 'today', 'Today'], ['close', 'quote', 'Quotes'], ['inbox', 'inbox', 'Inbox'], ['leads', 'leads', 'Leads'], ['cal', 'calendar', 'Calendar'],
  ['tasks', 'tasks', 'Tasks'], ['alerts', 'bell', 'Alerts'], ['cat', 'grid', 'Catalogue'], ['whis', 'whisper', 'Whispers']
];
const counts = () => ({ close: V.deal.list(leads).now.length, inbox: leads.reduce((a, l) => a + l.unread, 0), leads: leads.length, tasks: tasks.filter(t => !t.done).length, alerts: alerts.filter(a => !a.read).length });
$('#rail').insertAdjacentHTML('beforeend', VIEWS.map(([id, i, n]) => `<button class="nav" data-v="${id}"><span class="i">${ic(i)}</span>${n}<span class="n" data-n="${id}" style="display:none"></span></button>`).join('') + '<a class="back" href="index.html">Open the couple app</a>');
$('#mobnav').innerHTML = VIEWS.map(([id, i, n]) => `<button data-v="${id}"><span>${ic(i)}</span>${n}</button>`).join('') + '<button onclick="location.href=\'index.html\'"><span>' + ic('chat') + '</span>App</button>';
const updCounts = (bump) => { const c = counts(); for (const k in c) { const n = $(`[data-n="${k}"]`); if (!n) continue; n.style.display = c[k] ? 'grid' : 'none'; if (n.textContent != c[k]) { n.textContent = c[k]; if (bump) { n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); } } } $('#belln').textContent = c.alerts; $('#belln').style.display = c.alerts ? 'grid' : 'none'; };

const body = $('#body');
body.innerHTML = VIEWS.map(([id]) => `<section class="pane${id === 'inbox' ? ' flush' : ''}" data-p="${id}"></section>`).join('');
let cur = null; const vh = [];
const show = (id, isBack) => { if (cur && cur !== id && !isBack) vh.push(cur); $('#aback').disabled = !vh.length; cur = id; $$('.nav,.mobnav button').forEach(b => b.classList.toggle('on', b.dataset.v === id)); $$('.pane').forEach(p => p.classList.toggle('on', p.dataset.p === id)); $('#vtitle').textContent = VIEWS.find(v => v[0] === id)[2]; R[id](); history.replaceState(null, '', '#' + id); };
document.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b && (b.closest('#rail') || b.closest('#mobnav'))) show(b.dataset.v); });
$('#bell').onclick = () => show('alerts');
$('#aback').onclick = () => { if (vh.length) show(vh.pop(), true); };

/* notifications */
/* background alerts: a system pop-up and a count in the tab title while this tab is hidden */
let missed = 0; const baseTitle = document.title;
const plain = (h) => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent; };
const sysAlert = (t, s, go) => { if (!document.hidden) return; missed++; document.title = `(${missed}) ${baseTitle}`;
  try { if (window.Notification && Notification.permission === 'granted') { const n = new Notification(plain(t), { body: plain(s), tag: 'vivaha-' + Date.now(), icon: 'icons/icon-192.png' }); n.onclick = () => { window.focus(); go && go(); n.close(); }; } } catch (e) {} };
document.addEventListener('visibilitychange', () => { if (!document.hidden) { missed = 0; document.title = baseTitle; } });
const notify = (t, s, go) => { sysAlert(t, s, go); const n = el(`<div class="nt"><b>${t}</b><small>${s || 'just now'}</small></div>`); $('#ntf').prepend(n); n.onclick = () => { go && go(); n.remove(); }; setTimeout(() => { n.classList.add('out'); setTimeout(() => n.remove(), 450); }, 5200); const b = $('#bell'); b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); };
const countUp = (node, to, pre = '') => { if (reduce) { node.textContent = pre + to; return; } const t0 = performance.now(); const st = x => { const q = Math.min(1, (x - t0) / 900); node.textContent = pre + Math.round(to * (1 - Math.pow(1 - q, 3))).toLocaleString('en-IN'); if (q < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); };

const R = {};
/* ---------- hot leads: gave a date and a budget, or asked for you ---------- */
let hotAll = false;
const hotBox = () => { const all = V.hot.list(leads), list = hotAll ? all : all.slice(0, 5);
  return `<div class="box hotbox"><h4>Hot leads <small>${all.length ? 'nearest wedding first' : ''}</small></h4>${list.map(l => { const st = V.hot.state(l), t = [niceDate(l.date), l.budget].filter(x => x && !/^(–|Not set|Not sure)$/.test(x)).join(' · ');
    return `<div class="mrow hot" data-open="${l.id}"><span class="av" style="background:${COL[l.status]}">${ini(l.name)}</span><div class="hl"><b>${esc(l.name)}${l.status === 'needs' ? ' <span class="pill p-needs">Wants you</span>' : ''}${l.unread ? ` <span class="pill p-new">${l.unread} new</span>` : ''}</b><small>${esc(t || 'No date or budget yet')}</small><small class="${st === 'quiet' ? 'miss' : ''}">${st === 'quiet' ? 'Quiet for ' + quietFor(l) : st === 'followed' ? 'You followed up ' + agoText(l.followed) : esc(l.last)}</small>${st === 'quiet' && l.phone && !V.deal.open(l) ? `<small class="wamsg">“${esc(V.hot.message(l))}”</small>` : ''}</div>${V.deal.open(l) ? '<button class="btn sm" data-go="close">Open in Quotes</button>' : st !== 'quiet' ? '' : l.phone ? `<button class="btn sm wa" data-fu="${l.id}">${ic('wa')} Follow up on WhatsApp</button>` : '<small class="nonum">No WhatsApp number yet</small>'}</div>`; }).join('') || '<p class="chint">No hot leads now. Couples show here once they give a wedding date and a budget, or ask for you.</p>'}${all.length > 5 ? `<button class="btn sm ghost" data-allhot>${hotAll ? 'Show fewer' : `Show all ${all.length}`}</button>` : ''}</div>`; };
const span = (iso) => { const h = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 36e5)), d = Math.floor(h / 24); return d ? d + (d === 1 ? ' day' : ' days') : h ? h + (h === 1 ? ' hour' : ' hours') : ''; };
const niceDate = (d) => /^\d{4}-\d\d-\d\d$/.test(d) ? new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : d;
const quietFor = (l) => span(l.updated), agoText = (iso) => span(iso) ? span(iso) + ' ago' : 'just now';
/* opens WhatsApp with the message ready; the owner presses send there */
const followUp = (l) => { if (!l || !l.phone) return;
  if (LIVE) { window.open(waLink(l.phone, V.hot.message(l)), '_blank'); A2.call('/leads/' + l.id, { method: 'PATCH', body: { followed: true } }).catch(() => notify('Follow-up not noted', 'WhatsApp opened, but this couple may still show as quiet')); }
  else notify('Opening WhatsApp…', 'Prototype: nothing is sent');
  l.followed = new Date().toISOString(); R.brief(); };

/* ---------- today ---------- */
R.brief = () => {
  const p = $('[data-p=brief]'), h = new Date().getHours();
  p.innerHTML = `<div class="hello"><div class="sun">${art('lotus')}</div><div><h3>${h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'} ✿</h3><p>${LIVE ? `${meetings.filter(m => m.d === 0).length} meetings today, ${tasks.filter(t => !t.done).length} reminders open, ${leads.filter(l => l.unread).length} chats waiting.` : '2 meetings today, ' + tasks.filter(t => !t.done).length + ' tasks, 1 quote to send. Priya &amp; Karthik turned hot last night.'}</p></div></div>
  ${closeBar()}
  ${hotBox()}
  <div class="stats">${(LIVE ? [['Couples', leads.length, 'who chatted or saved'], ['Hot leads', V.hot.list(leads).length, 'date and budget, or want you'], ['Meetings ahead', meetings.filter(m => m.d >= 0).length, meetings.filter(m => m.d === 0).length + ' today'], ['Booked', leads.filter(l => l.status === 'booked' || l.status === 'won').length, 'couples']] : [['New leads this week', 21, '+6 vs last week'], ['Hot leads', V.hot.list(leads).length, 'date and budget, or want you'], ['Meetings this week', meetings.length, '2 today'], ['Booked this month', 145000, '₹ confirmed']]).map((s, i) => `<div class="stat" style="--i:${i}"><small>${s[0]}</small><b data-c="${s[1]}" data-p="${i === 3 && !LIVE ? '₹' : ''}">0</b><span>${s[2]}</span></div>`).join('')}</div>
  <div class="cols"><div>
    <div class="box"><h4>Today’s meetings <small>tap to open</small></h4>${(LIVE ? meetings.filter(m => m.d === 0).map(m => [m.time, m.who, m.place, m.lead]) : [['11:00', 'Priya & Karthik', 'Studio · bring jasmine samples', 'priya'], ['4:00', 'Meena’s family', 'At Meenakshi Grand · site visit', 'meena']]).map(m => `<div class="mrow" data-open="${m[3]}"><span class="t">${m[0]}</span><div><b>${m[1]}</b><small>${m[2]}</small></div></div>`).join('') || '<p class="chint">No meetings today.</p>'}</div>
    <div class="box"><h4>Leads per day <small>last 7 days</small></h4><div class="bars">${(LIVE ? perDay() : [['Tue', 3], ['Wed', 5], ['Thu', 2], ['Fri', 6], ['Sat', 9], ['Sun', 7], ['Mon', 4]]).map(d => `<div><em>${d[1]}</em><i data-h="${Math.min(100, d[1] * 11)}"></i><small>${d[0]}</small></div>`).join('')}</div></div>
  </div><div>
    <div class="box"><h4>New messages</h4>${leads.filter(l => l.unread && !V.hot.isHot(l)).map(l => `<div class="mrow" data-open="${l.id}"><span class="av" style="background:${COL[l.status]};width:36px;height:36px;font-size:17px">${ini(l.name)}</span><div><b>${l.name}</b><small>${esc(l.last)}</small></div></div>`).join('') || '<p class="chint">All caught up. No other new messages.</p>'}</div>
    ${weak.length ? `<div class="box"><h4>Answers people didn’t like <small>👎 in the chat</small></h4>${weak.slice(0, 5).map(w => `<div class="mrow" data-open="${esc(w.lead_id)}"><div><b>${esc(w.question || 'Question')}</b><small>${esc(w.text)}</small></div></div>`).join('')}</div>` : ''}
    ${LIVE && !V.whispers.length ? '' : `<div class="box"><h4>This week’s worries <small>anonymous</small></h4>${(V.whispers.length ? V.whispers : [['No anonymous questions yet', '', 0]]).slice(0, 3).map(w => `<div class="mrow" data-go="whis"><span class="t" style="width:34px">${w[2]}</span><div><b>${w[0]}</b><small>${w[1]}</small></div></div>`).join('')}</div>`}
  </div></div>`;
  $$('[data-c]', p).forEach(n => countUp(n, +n.dataset.c, n.dataset.p));
  setTimeout(() => $$('.bars i', p).forEach(i => i.style.height = i.dataset.h + '%'), 150);
  p.onclick = e => { const fu = e.target.closest('[data-fu]'); if (fu) return followUp(leads.find(l => l.id === fu.dataset.fu)); if (e.target.closest('[data-allhot]')) { hotAll = !hotAll; return R.brief(); }
    const g = e.target.closest('[data-go]'); if (g) return show(g.dataset.go); const o = e.target.closest('[data-open]'); if (o) openLead(o.dataset.open); };
};

/* ---------- quotes: every request from "wants a price" to booked or lost. The rules are in js/deal.js ---------- */
const DN = { new: ['Wants a price', 'needs'], asked: ['Asked the vendor', 'warm'], quoted: ['Quotation sent', 'new'], yes: ['Said YES', 'won'], won: ['Booked', 'won'], lost: ['Lost', 'warm'] };
const inDays = (ms) => { const h = Math.ceil((ms - Date.now()) / 36e5); return h <= 24 ? (h <= 1 ? 'in an hour' : `in ${h} hours`) : `in ${Math.ceil(h / 24)} days`; };
const closeBar = () => { const { now } = V.deal.list(leads); if (!now.length) return ''; const n = (s) => now.filter(l => s.includes(V.deal.stage(l))).length, p = [[n(['yes']), 'said yes'], [n(['new', 'asked']), 'waiting for a price'], [n(['quoted']), 'to follow up']].filter(x => x[0]);
  return `<button class="closebar" data-go="close"><span>${ic('quote')}</span><b>${p.map(x => x.join(' ')).join(' · ')}</b><em>Open Quotes</em></button>`; };
/* the step is applied here at once; the server does the same and keeps it */
const dealStep = (l, b) => { const next = b.do === 'number' ? l.deal : V.deal.apply(l.deal, b); if (typeof next === 'string') { notify('Not saved', next); return false; }
  const was = [l.deal, l.status]; l.deal = next; if (b.do === 'won' || b.do === 'lost') l.status = b.do; else if (b.do === 'reopen') l.status = 'hot'; else if (b.do === 'quote' && ['needs', 'lost'].includes(l.status)) l.status = 'hot';
  if (b.do === 'followed') l.followed = new Date().toISOString();
  l.tag = TAG[l.status] || l.tag; if (b.do === 'quote') { l.unread = 0; l.last = 'You: Quotation sent · ' + V.deal.rs(next.quote.total); l.chat.push(['y', V.deal.quoteText(l, next.quote, next.quote.lang)]); }
  if (LIVE) A2.call(`/leads/${l.id}/deal`, { method: 'POST', body: b }).then(r => { const c = lead(l); c.deal = r.deal; c.status = r.status; c.tag = TAG[r.status] || c.tag; loadReminders().catch(() => {}); redrawDeal(); }).catch(e => { const c = lead(l); [c.deal, c.status] = was; c.tag = TAG[c.status] || c.tag; notify('Not saved', esc(e.message) + '. Please try again'); redrawDeal(); });
  redrawDeal(); return true; };
const redrawDeal = () => { updCounts(true); if (['close', 'brief', 'leads'].includes(cur)) R[cur](); else if (cur === 'inbox') { drawRows(); drawThread(); drawProf(); } };
/* WhatsApp opens in the same tap, or the browser blocks it */
const toWa = (phone, text) => { if (LIVE) window.open(waLink(phone, text), '_blank'); else notify('Opening WhatsApp…', 'Prototype: nothing is sent'); };
const phoneOf = (v) => (v && v.phone ? v.phone.split(/[\/,]/)[0].trim() : '');

const dealCard = (l) => { const s = V.deal.stage(l), d = l.deal || {}, n = (d.fu || {}).n || 0, due = V.deal.isDue(l), its = V.deal.items(l), won = V.deal.lastWon(l), b = (a, t, c = 'ghost', i = '') => `<button class="btn sm ${c}" data-d="${a}">${i ? ic(i) + ' ' : ''}${t}</button>`;
  const waits = s === 'new' ? `Waiting for ${span(new Date(V.deal.askedAt(l)).toISOString()) || 'a few minutes'}` : s === 'asked' ? `Asked ${esc((d.asked.to || []).join(', ') || 'the vendor')} ${agoText(d.asked.at)}` : s === 'yes' ? `Said yes ${agoText(d.yes)}. Call now to confirm` : s === 'quoted' ? `${V.deal.rs(d.quote.total)} sent ${agoText(d.quote.at)}${n ? ` · followed up ${n} time${n > 1 ? 's' : ''}` : ''}` : s === 'won' ? (won ? `${V.deal.rs(won.amount)}${won.commission ? ` · your commission ${V.deal.rs(won.commission)}` : ''}` : 'No amount written') : esc(d.lost.reason);
  const next = !V.deal.open(l) ? '' : due ? { new: 'Ask the vendor for the price, or send the quotation', asked: 'Got the price? Send the quotation', quoted: n >= 3 ? 'No answer after 3 follow-ups. Try a call, or mark it lost' : `Time for follow-up ${n + 1}`, yes: 'Call them and take the advance' }[s] : `Next step ${inDays(V.deal.due(l))}`;
  const wa = (a, t) => l.phone ? b(a, t, 'wa', 'wa') : '';
  const acts = { new: b('ask', 'Ask vendors the price', 'red') + b('quote', 'Make quotation'), asked: b('quote', 'Make quotation', 'red') + b('ask', 'Ask vendors again'), quoted: (n < 3 ? wa('follow', 'Follow up') : '') + (l.phone ? b('said', 'They said…') : '') + b('quote', 'Change quotation'), yes: wa('thank', 'Message them') + b('quote', 'Change quotation'), won: b('reopen', 'Undo'), lost: b('reopen', 'Open again') }[s];
  return `<div class="dcard${due ? ' due' : ''}" data-id="${l.id}"><div class="dh"><b>${esc(l.name)}</b><span class="pill p-${DN[s][1]}">${DN[s][0]}</span>${l.unread ? `<span class="pill p-new">${l.unread} new</span>` : ''}</div>
  <small>${esc([niceDate(l.date), l.hall, l.guests && l.guests + ' guests', l.budget && 'budget ' + l.budget].filter(x => x && !/(–|Not set|Not sure)/.test(x)).join(' · ') || 'No wedding details yet')}</small>
  ${V.deal.open(l) ? `<ul>${its.map(r => `<li>${esc(r.name)}${r.vendor ? ` · ${esc(r.vendor)}` : ''}${r.wants ? `<small>${esc(r.wants)}</small>` : ''}</li>`).join('')}</ul>` : ''}
  <p class="dw">${waits}</p>${next ? `<p class="dn">${next}</p>` : ''}${s === 'quoted' && due && n < 3 && l.phone ? `<small class="wamsg">“${esc(V.deal.followText(l))}”</small>` : ''}
  ${V.deal.open(l) && !l.phone ? `<p class="dw">No WhatsApp number yet. ${b('number', 'Ask for it in their Vivaha chat')}</p>` : ''}
  <div class="da">${acts}</div>${V.deal.open(l) ? `<div class="da two">${l.phone ? `<a class="btn sm ghost" href="tel:${esc(l.phone.replace(/[^\d+]/g, ''))}">Call</a>` : ''}${b('chat', 'See chat')}${b('later', 'Later')}${b('won', 'Booked ✓')}${b('lost', 'Lost')}</div>` : ''}</div>`; };
let closeSeen = '';
R.close = () => {
  const p = $('[data-p=close]'), g = V.deal.list(leads), mon = istDay(Date.now()).slice(0, 7), wins = leads.flatMap(l => (l.deal || {}).won || []).filter(w => istDay(Date.parse(w.at)).startsWith(mon)), sum = (k) => wins.reduce((a, w) => a + w[k], 0), out = [...g.now, ...g.wait].filter(l => ['quoted', 'yes'].includes(V.deal.stage(l)));
  const why = V.deal.REASONS.map(r => [r, g.lost.filter(l => l.deal.lost.reason === r).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  const sec = (t, l, none) => l.length ? `<h4 class="dt">${t} <small>${l.length}</small></h4><div class="dgrid">${l.map(dealCard).join('')}</div>` : none ? `<h4 class="dt">${t}</h4><p class="chint">${none}</p>` : '';
  const old = (t, l, top = '') => l.length ? `<details class="dold"${$(`[data-old="${t}"]`, p)?.open ? ' open' : ''} data-old="${t}"><summary>${t} <small>${l.length}</small></summary>${top}<div class="dgrid">${l.map(dealCard).join('')}</div></details>` : '';
  const html = `<div class="stats">${[['Quotations out', V.deal.rs(out.reduce((a, l) => a + l.deal.quote.total, 0)), `${out.length} waiting for an answer`], ['Booked this month', V.deal.rs(sum('amount')), wins.length + (wins.length === 1 ? ' booking' : ' bookings')], ['Your commission this month', V.deal.rs(sum('commission')), 'as you typed it']].map(s => `<div class="stat"><small>${s[0]}</small><b>${s[1]}</b><span>${s[2]}</span></div>`).join('')}</div>
  ${sec('Do now', g.now, 'Nothing to do now. A new request shows here the moment it comes.')}${sec('Waiting', g.wait)}${old('Booked', g.won)}${old('Lost', g.lost, why.length ? `<p class="chint">Why: ${why.map(x => `${esc(x[0])} ${x[1]}`).join(' · ')}</p>` : '')}`;
  if (html !== closeSeen || !p.innerHTML) { p.innerHTML = html; closeSeen = html; }
  p.onclick = e => { const c = e.target.closest('.dcard'), a = e.target.closest('[data-d]')?.dataset.d, l = c && leads.find(x => x.id === c.dataset.id); if (!l || !a) return;
    if (a === 'chat') openLead(l.id); if (a === 'ask') askBox(l); if (a === 'quote') quoteBox(l); if (a === 'won') wonBox(l); if (a === 'said') saidBox(l);
    if (a === 'follow') { toWa(l.phone, V.deal.followText(l)); dealStep(l, { do: 'followed' }); }
    if (a === 'thank') toWa(l.phone, V.deal.yesText(l));
    if (a === 'number' && dealStep(l, { do: 'number' })) notify('✓ Asked in their Vivaha chat', 'If they type the number there, it is saved here');
    if (a === 'reopen') dealStep(l, { do: 'reopen' });
    if (a === 'later') form('Remind me again', [['When', ['Tomorrow', 'In 3 days', 'In a week', 'In 2 weeks']]], (v, i) => dealStep(l, { do: 'later', days: [1, 3, 7, 14][i[0]] }));
    if (a === 'lost') form(`Why did ${esc(l.name)} say no?`, [['Reason', V.deal.REASONS]], v => dealStep(l, { do: 'lost', reason: v[0] })); };
};
const box = (html, on) => { const m = $('#modal'), b = $('#mbox'); b.className = 'mbox form dbox'; b.innerHTML = html; m.classList.add('on'); b.scrollTop = 0; b.oninput = b.onchange = null; b.onclick = e => { if (e.target.closest('[data-x]')) return m.classList.remove('on'); on && on(e, b, () => m.classList.remove('on')); }; return b; };
/* the price question for each vendor; the couple's name and number are never in it */
const askBox = (l) => { const its = V.deal.items(l);
  box(`<h3>Ask vendors the price</h3><p class="chint">The message has the service, date and mahal. It never has the couple’s name or number.</p>${its.map((r, i) => { const all = r.service ? V.vendorsFor(r.service, { from: V.vendors }).list : [], own = V.vendors.find(v => v.name === r.vendor), vs = (own ? [own, ...all.filter(v => v.id !== own.id)] : all).slice(0, 6);
    return `<div class="askv"><b>${esc(r.name)}</b>${r.wants ? `<small>${esc(r.wants)}</small>` : ''}${vs.map(v => { const full = V.vendors.find(x => x.id === v.id) || v; return `<div class="askr"><span>${esc(v.name)}${own && v.id === own.id ? ' <em>they chose</em>' : ''}</span>${phoneOf(full) ? `<button class="btn sm wa" data-av="${esc(v.id)}" data-i="${i}">${ic('wa')} Ask</button>` : `<button class="btn sm ghost" data-ev="${esc(v.id)}">Add phone</button>`}</div>`; }).join('') || '<small>No vendor in your list for this one.</small>'}</div>`; }).join('')}<div class="da"><button class="btn ghost" data-x>Close</button><button class="btn red" data-mk>Make quotation</button></div>`, (e, b, shut) => {
    const a = e.target.closest('[data-av]'), ev = e.target.closest('[data-ev]'); if (a) { const v = V.vendors.find(x => x.id === a.dataset.av); toWa(phoneOf(v), V.deal.vendorText(l, its[+a.dataset.i])); a.textContent = 'Asked ✓'; dealStep(lead(l), { do: 'asked', to: v.name }); }
    if (ev) editVendor(V.vendors.find(x => x.id === ev.dataset.ev)); if (e.target.closest('[data-mk]')) { shut(); quoteBox(lead(l)); } }); };
/* the quotation: prices in, message out */
const quoteBox = (l) => { const q = (l.deal || {}).quote, want = V.deal.items(l), nm = (r) => r.name + (r.vendor ? ` (${r.vendor})` : ''), has = (n) => q && q.items.some(i => i.name === n);
  const rows = q ? [...q.items, ...want.filter(r => !has(nm(r)) && Date.parse(r.at) > Date.parse(q.at)).map(r => ({ name: nm(r), price: '' }))] : want.length ? want.map(r => ({ name: nm(r), price: '' })) : [{ name: '', price: '' }];
  let lang = (q && q.lang) || (['ta', 'tanglish'].includes(l.lang) ? l.lang : 'en');
  const row = (r) => `<div class="qr"><input data-n value="${esc(r.name)}" placeholder="Service" aria-label="Service"><input data-pr inputmode="numeric" value="${r.price}" placeholder="₹" aria-label="Price"><button class="iconbtn" data-del aria-label="Remove">${ic('close')}</button></div>`;
  const read = (b) => ({ do: 'quote', items: $$('.qr', b).map(x => ({ name: $('[data-n]', x).value, price: $('[data-pr]', x).value })), note: $('#qnote', b).value, adv: $('#qadv', b).value, until: $('#quntil', b).value, lang });
  const draw = (b) => { const v = read(b), it = v.items.map(i => ({ name: i.name.trim(), price: V.deal.num(i.price) })).filter(i => i.name || i.price), total = it.reduce((a, i) => a + i.price, 0); $('#qtot', b).textContent = V.deal.rs(total); $('#qprev', b).textContent = V.deal.quoteText(l, { ...v, items: it, total, adv: Math.min(100, V.deal.num(v.adv)) }, lang); $$('[data-l]', b).forEach(x => x.classList.toggle('on', x.dataset.l === lang)); };
  const b = box(`<h3>Quotation for ${esc(l.name)}</h3><div id="qrows">${rows.map(row).join('')}</div><button class="btn sm ghost" data-addr>${ic('plus')} Add a line</button><div class="qsum"><span>Total</span><b id="qtot"></b></div>
  ${fld('What is included, or a note', `<textarea id="qnote" rows="2" maxlength="300" placeholder="Like: transport and fitting included">${esc(q ? q.note : '')}</textarea>`)}<div class="two">${fld('Advance % (can be empty)', `<input id="qadv" inputmode="numeric" value="${q && q.adv ? q.adv : ''}" placeholder="Like ${esc(V.vendor.advance || 30)}">`)}${fld('Valid until (can be empty)', `<input id="quntil" type="date" min="${istDay(Date.now())}" value="${q && q.until >= istDay(Date.now()) ? q.until : ''}">`)}</div>
  <div class="chips">${[['en', 'English'], ['tanglish', 'Tanglish'], ['ta', 'தமிழ்']].map(x => `<button class="chip" data-l="${x[0]}">${x[1]}</button>`).join('')}</div><pre id="qprev"></pre><p class="qerr" role="alert"></p>
  <p class="chint">${l.phone ? 'WhatsApp opens with this message, and you press send there. ' : 'They have not given a WhatsApp number, so this goes only to their Vivaha chat. '}It also shows in their Vivaha chat with a “Yes, I want this” button.</p><div class="da"><button class="btn ghost" data-x>Cancel</button>${l.phone ? `<button class="btn wa" data-send="wa">${ic('wa')} Send on WhatsApp</button>` : '<button class="btn red" data-send="app">Send in Vivaha chat</button>'}</div>`, (e, b, shut) => {
    if (e.target.closest('[data-addr]')) { $('#qrows', b).append(el(row({ name: '', price: '' }))); $$('[data-n]', b).at(-1).focus(); } if (e.target.closest('[data-del]')) { e.target.closest('.qr').remove(); draw(b); } const g = e.target.closest('[data-l]'); if (g) { lang = g.dataset.l; draw(b); }
    const s = e.target.closest('[data-send]'); if (!s) return; const v = read(b), c = lead(l), t = V.deal.apply(c.deal, v); if (typeof t === 'string') { $('.qerr', b).textContent = t; return; }
    if (s.dataset.send === 'wa') toWa(l.phone, V.deal.quoteText(c, t.quote, lang)); shut(); if (dealStep(c, v)) notify('✓ Quotation saved for ' + esc(l.name), 'You get a reminder to follow up'); });
  b.oninput = () => draw(b); draw(b); };
const saidBox = (l) => box(`<h3>What did they say?</h3><p class="chint">Tap one. WhatsApp opens with an answer you can change before sending.</p>${V.deal.REPLIES.map((r, i) => `<button class="saidr" data-r="${i}"><b>${r[0]}</b><small>${esc(V.deal.replyText(l, i))}</small></button>`).join('')}<div class="da"><button class="btn ghost" data-x>Close</button></div>`, (e, b, shut) => { const r = e.target.closest('[data-r]'); if (!r) return; toWa(l.phone, V.deal.replyText(l, +r.dataset.r)); shut(); dealStep(lead(l), { do: 'followed' }); });
const wonBox = (l) => { const q = (l.deal || {}).quote; box(`<h3>Booked! 🎉</h3><p class="chint">Only you see these amounts.</p><div class="two">${fld('Final amount (₹)', `<input id="wamt" inputmode="numeric" value="${q ? q.total : ''}">`)}${fld('Your commission (₹)', '<input id="wcom" inputmode="numeric" placeholder="Can be empty">')}</div><p class="chint">If you type a commission, a reminder to collect it is added for the day after the wedding.</p><div class="da"><button class="btn ghost" data-x>Cancel</button><button class="btn red" data-ok>Save booking</button></div>`, (e, b, shut) => { if (!e.target.closest('[data-ok]')) return; const amount = $('#wamt', b).value, commission = $('#wcom', b).value; shut(); if (dealStep(lead(l), { do: 'won', amount, commission })) notify('🎉 Booked: ' + esc(l.name), 'Well done'); }); };


/* ---------- inbox ---------- */
let sel = 'priya', filt = 'All';
const openLead = (id) => { sel = id; show('inbox'); $('.inbox')?.classList.add('open'); drawThread(true); };
R.inbox = () => {
  const p = $('[data-p=inbox]');
  if (!p.dataset.init) {
    p.dataset.init = 1;
    p.innerHTML = `<div class="inbox"><div class="ilist"><div class="ifilters">${['All', 'Hot', 'Needs you', 'Booked', 'New'].map(f => `<button class="chip${f === filt ? ' on' : ''}" data-f="${f}">${f}</button>`).join('')}</div><div id="lrows"></div></div><div class="thread" id="thread"></div><aside class="prof" id="prof"></aside></div>`;
    p.querySelector('.ifilters').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; filt = b.dataset.f; $$('.ifilters .chip').forEach(c => c.classList.toggle('on', c === b)); drawRows(); };
    $('#lrows').onclick = e => { const r = e.target.closest('.lrow'); if (r) { sel = r.dataset.id; p.querySelector('.inbox').classList.add('open'); drawRows(); drawThread(true); drawProf(); } };
  }
  drawRows(); drawThread(); drawProf();
};
const fmatch = l => filt === 'All' || (filt === 'Hot' && V.hot.isHot(l)) || (filt === 'Needs you' && l.status === 'needs') || (filt === 'Booked' && l.status === 'booked') || (filt === 'New' && l.status === 'new');
const drawRows = (flash) => { const lr = $('#lrows'); if (!lr) return; lr.innerHTML = leads.filter(fmatch).map(l => `<button class="lrow${l.id === sel ? ' on' : ''}${flash === l.id ? ' flash' : ''}" data-id="${l.id}"><span class="av" style="background:${COL[l.status]}">${ini(l.name)}</span><span class="lt"><b>${l.name}<small>${l.time}</small></b><p>${esc(l.last)}</p><span class="pill p-${l.status}">${l.tag}</span></span>${l.unread && l.id !== sel ? `<span class="un">${l.unread}</span>` : ''}</button>`).join(''); };
const bubble = ([t, x, r]) => t === 'tap' ? `<div class="msg c"><span class="who">Tapped a button</span>${esc(x)}</div>` : t === 'auto' ? `<div class="msg a"><span class="who">Vivaha · ready-made answer</span>${esc(x)}</div>` : t === 'c' ? `<div class="msg c">${esc(x)}</div>` : t === 'a' ? `<div class="msg a"><span class="who">Vivaha AI${r === -1 ? ' · 👎 not helpful' : r === 1 ? ' · 👍 helpful' : ''}</span>${esc(x)}</div>` : t === 'y' ? `<div class="msg y"><span class="who">You · Vivaha team</span>${esc(x)}</div>` : t === 'sg' ? `<div class="sugg">✦ ${esc(x)} <button class="btn sm" data-act="meet">Offer meeting</button></div>` : `<div class="event">${esc(x)}</div>`;
/* jump: go to the newest message. Otherwise a refresh keeps the place you are reading and the reply you are typing. */
const drawThread = (jump) => {
  const l = leads.find(x => x.id === sel), t = $('#thread'); if (!t) return; if (!l) { t.innerHTML = `<div class="empty" style="margin:auto">${LIVE ? 'No chats yet. When people write to Vivaha AI, they appear here.' : ''}</div>`; return; } if (LIVE && !l._loaded && !l.err) openThread(l); if (LIVE && l.unread) A2.patch(l.id, { read: true }); l.unread = 0; updCounts();
  const same = t.dataset.lead === l.id, om = $('#tmsgs'), oi = $('#tin'), was = same && om ? { top: om.scrollTop, h: om.scrollHeight, end: om.scrollHeight - om.scrollTop - om.clientHeight < 60, v: oi.value, f: document.activeElement === oi, a: oi.selectionStart, b: oi.selectionEnd } : null;
  const top = !LIVE ? '' : !l.got ? `<div class="tmore">${l.err ? 'This chat did not load.<br><button class="btn sm ghost" data-act="retry">Try again</button>' : 'Loading the chat…'}</div>` : l.more ? `<div class="tmore"><button class="btn sm ghost" data-act="older"${l.fetching ? ' disabled' : ''}>${l.fetching ? 'Loading…' : 'Show older messages'}</button></div>` : '';
  const html = `<div class="thead"><button class="iconb" data-act="back" style="display:none">${ic('back')}</button><span class="av" style="background:${COL[l.status]}">${ini(l.name)}</span><b>${l.name}</b>${l.ai ? '<button class="btn sm red" data-act="take">Take over chat</button>' : ''}<button class="btn sm ghost" data-act="wa">WhatsApp</button><button class="btn sm ghost" data-act="quote">Send quote</button><button class="btn sm ghost profbtn" data-act="prof">Details</button></div>
  ${l.ai ? '' : `<div class="banner">You’re live in ${l.name.split(' ')[0]}’s chat as “Vivaha team”. The AI is paused.<button data-act="back2ai">Hand back to AI</button></div>`}
  <div class="tmsgs" id="tmsgs">${top}${l.chat.map(bubble).join('')}</div>
  <div class="saved">${['Happy to help! 🌸', 'We have real samples at the studio this Saturday.', 'Shall I book you a slot?', 'Our quote is on its way ✨'].map(s => `<button class="chip" data-saved>${s}</button>`).join('')}</div>
  <div class="tcomp"><input id="tin" placeholder="${l.ai ? 'Reply as the Vivaha team, or let the AI continue…' : 'Type as the Vivaha team…'}"><button class="send" data-act="send">${ic('send')}</button></div>`;
  const drawn = !same || t._html !== html; if (drawn) { t.innerHTML = html; t._html = html; t.dataset.lead = l.id; }
  if (matchMedia('(max-width:760px)').matches) t.querySelector('[data-act=back]').style.display = 'grid';
  const m = $('#tmsgs'); if (drawn && was) { const i = $('#tin'); i.value = was.v; if (was.f) { i.focus({ preventScroll: true }); i.setSelectionRange(was.a, was.b); } }
  if (jump === true || !was || was.end) m.scrollTop = m.scrollHeight; else if (drawn) m.scrollTop = jump === 'older' ? was.top + m.scrollHeight - was.h : was.top;
  t.onclick = e => { const a = e.target.closest('[data-act]')?.dataset.act; const s = e.target.closest('[data-saved]'); if (s) { $('#tin').value = s.textContent; $('#tin').focus(); }
    if (a === 'take') { if (LIVE) A2.patch(l.id, { ai: false }); l.ai = false; l.chat.push(['ev', 'You took over the chat · AI paused']); drawThread(); notify('You’re live in ' + l.name + '’s chat', 'The couple sees “Vivaha team”'); }
    if (a === 'back2ai') { if (LIVE) A2.patch(l.id, { ai: true }); l.ai = true; l.chat.push(['ev', 'Handed back to AI']); drawThread(); }
    if (a === 'send') sendAdmin(l);
    if (a === 'retry') { l.err = false; drawThread(); }
    if (a === 'older') loadOlder(l);
    if (a === 'back') $('.inbox').classList.remove('open');
    if (a === 'wa') { if (LIVE) { if (l.phone) window.open(waLink(l.phone, 'Hi ' + l.name.split(' ')[0] + ' 🌸'), '_blank'); else notify('No number yet', 'They share it when they book a meeting'); } else notify('Opening WhatsApp…', 'Prototype: nothing is sent'); }
    if (a === 'quote') quoteBox(l);
    if (a === 'meet') bookFor(l);
    if (a === 'prof') $('#prof').classList.add('show'); /* narrow screens: the profile (plan, phone, Book meeting) slides in */
  };
  $('#tin').onkeydown = e => { if (e.key === 'Enter') sendAdmin(l); };
};
const sendAdmin = (l) => { const i = $('#tin'), v = i.value.trim(); if (!v) return;
  if (LIVE) { i.value = ''; l.ai = false; l.chat.push(['y', v]); l.last = 'You: ' + v; drawThread(true); drawRows(); A2.call('/leads/' + l.id + '/reply', { method: 'POST', body: { text: v } }).catch(e => notify('Not sent', e.message)); return; } if (l.ai) { l.ai = false; l.chat.push(['ev', 'You took over the chat · AI paused']); } l.chat.push(['y', v]); l.last = 'You: ' + v; drawThread(true); drawRows();
  setTimeout(() => { const rep = ['Oh that’s great! 😍', 'Yes Saturday works for us', 'Thank you so much 🙏', 'Can Amma also come?', 'Super, see you then!'][Math.floor(Math.random() * 5)]; l.chat.push(['c', rep]); l.last = rep; if (sel === l.id && cur === 'inbox') drawThread(); drawRows(l.id); }, 1800); };
const drawProf = () => { const l = leads.find(x => x.id === sel), p = $('#prof'); if (!p || !l) return;
  p.innerHTML = `<button class="iconb profx" data-a="close" aria-label="Close details">${ic('close')}</button><div style="text-align:center"><span class="av" style="background:${COL[l.status]};width:64px;height:64px;font-size:30px;margin:0 auto 6px">${ini(l.name)}</span><b style="font-family:var(--serif);font-size:22px;color:var(--head)">${l.name}</b><div><span class="pill p-${l.status}">${l.tag}</span></div></div>
  <h5>Lead profile</h5><div class="kv"><span>WhatsApp</span><b style="font-weight:500">${l.phone ? `<a href="tel:${esc(l.phone)}" style="color:inherit">${esc(l.phone)}</a>` : 'Not shared yet'}</b></div>${[['Date', l.date], ['Mahal', l.hall], ['Guests', l.guests], ['Budget', l.budget], ['Decides', l.decides], ['Source', l.source]].map(([a, b]) => `<div class="kv"><span>${a}</span><b style="font-weight:500">${b}</b></div>`).join('')}
  <h5>Saved plan</h5>${l.plan.length ? l.plan.map(([a, b]) => `<div class="pl"><span>${a}</span><b>${b}</b></div>`).join('') : '<small style="color:var(--mute)">Nothing saved yet</small>'}
  ${(l.requests || []).length ? `<h5>Quotation request</h5>${l.requests.map(r => { const v = V.vendors.find(x => x.name === r.vendor), ph = v && v.phone ? v.phone.split(/[\/,]/)[0].trim() : ''; return `<div class="rqa"><b>${esc(r.name)}</b><span>${r.vendor ? esc(r.vendor) + (r.outside ? ' · not our vendor' : '') : 'No vendor chosen'}</span>${r.wants ? `<small>${esc(r.wants)}</small>` : ''}${ph ? `<a href="tel:${esc(ph.replace(/[^\d+]/g, ''))}">Call ${esc(ph)}</a>` : v ? '<small>Vendor phone missing</small>' : ''}</div>`; }).join('')}` : ''}
  ${l.facts ? `<h5>Key facts (never forgotten)</h5><div class="memo">${esc(l.facts)}</div>` : ''}<h5>Memory ✿</h5><div class="memo">${l.memory}</div>
  <div class="pacts"><button class="btn ghost" data-a="task">+ Task</button><button class="btn ghost" data-a="rem">+ Reminder</button><button class="btn red" data-a="meet">Book meeting</button></div>`;
  p.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'close' || a === 'meet') p.classList.remove('show'); if ((a === 'task' || a === 'rem') && LIVE) { const due = new Date(Date.now() + 864e5); due.setHours(10, 0, 0, 0); A2.call('/reminders', { method: 'POST', body: { lead: l.id, title: (a === 'task' ? 'Follow up with ' : 'Call ') + l.name, due_at: due.toISOString() } }).then(() => { loadReminders(); notify('✓ Reminder added', 'Tomorrow 10 AM · ' + l.name, () => show('tasks')); }); return; }
    if (a === 'task' || a === 'rem') { tasks.unshift({ t: (a === 'task' ? 'Follow up with ' : 'Remind: call ') + l.name, due: 'Tomorrow 10:00 AM', tag: 'You', g: 'Tomorrow', done: false }); updCounts(true); notify('✓ ' + (a === 'task' ? 'Task' : 'Reminder') + ' added', 'Follow up with ' + l.name + ' · tomorrow 10 AM', () => show('tasks')); } if (a === 'meet') bookFor(l); };
};
const bookFor = (l) => { const CD = calDays(0, 14), slots = V.vendor.meetSlots && V.vendor.meetSlots.length ? V.vendor.meetSlots : ['11 AM', '4 PM', '6 PM'], places = V.vendor.meetPlaces && V.vendor.meetPlaces.length ? V.vendor.meetPlaces : ['Studio', 'At the mahal', 'Video call']; form(`Book a meeting with ${esc(l.name)}`, [['Day', CD.map(d => d.label)], ['Time', slots], ['Place', places]], v => {
  const d = CD.findIndex(x => x.label === v[0]); const hh = hourOf(v[1]);
  if (LIVE) { A2.call('/meetings', { method: 'POST', body: { lead: l.id, who: l.name, day: CD[d].iso, time: v[1], place: v[2] } }).then((r) => { l.status = 'booked'; l.tag = 'Booked'; loadMeetings(); notify('✓ Meeting booked with ' + l.name, `${v[0]} · ${v[1]} · ${v[2]}${r && r.clash ? ' · Note: another meeting is already at this time' : ''}`, () => show('cal')); if (l.phone) A2.call('/reminders', { method: 'POST', body: { lead: l.id, title: 'Send ' + l.name + ' a reminder for tomorrow', due_at: new Date(new Date(CD[d].iso + 'T18:00:00+05:30').getTime() - 864e5).toISOString(), kind: 'whatsapp', to_phone: l.phone, message: `Hi ${l.name}, see you tomorrow at ${v[1]} · ${v[2]} 🌸` } }).then(loadReminders); }).catch(e => notify('Could not book', e.message)); return; }
  meetings.push({ d, h: hh, len: 1, who: l.name, kind: v[2] === 'Video call' ? 'video' : v[2] === 'Studio' ? 'studio' : 'site' });
  l.status = 'booked'; l.tag = 'Booked'; l.chat.push(['ev', `Meeting booked by you · ${v[0]} Dec, ${v[1]} · ${v[2]} · prep task created`]);
  tasks.unshift({ t: 'Prepare samples for ' + l.name, due: v[0] + ', before ' + v[1], tag: 'From booking', g: 'This week', done: false });
  updCounts(true); if (cur === 'inbox') { drawThread(); drawRows(); drawProf(); }
  notify('✓ Meeting booked with ' + l.name, `${v[0]} · ${v[1]} · ${v[2]}`, () => show('cal'));
}); };
const form = (title, fields, done) => { const m = $('#modal'), b = $('#mbox'); b.className = 'mbox form'; b.innerHTML = `<h3>${title}</h3>${fields.map(([l, o]) => `<small style="font-size:11px;letter-spacing:1.3px;text-transform:uppercase;color:var(--goldt)">${l}</small><div class="chips" style="margin:6px 0 12px" data-f>${o.map((x, i) => `<button class="chip${i === 0 ? ' on' : ''}">${x}</button>`).join('')}</div>`).join('')}<div style="display:flex;gap:8px"><button class="btn ghost full" data-x>Cancel</button><button class="btn red full" data-ok>Confirm</button></div>`; m.classList.add('on');
  b.onclick = e => { const c = e.target.closest('.chip'); if (c) { c.parentElement.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); c.classList.add('on'); } if (e.target.closest('[data-x]')) m.classList.remove('on'); if (e.target.closest('[data-ok]')) { const gs = $$('[data-f]', b); done(gs.map(g => g.querySelector('.on').textContent), gs.map(g => [...g.children].findIndex(x => x.classList.contains('on')))); m.classList.remove('on'); } }; };
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' && !e.currentTarget.dataset.lock) e.currentTarget.classList.remove('on'); });

/* ---------- leads board ---------- */
R.leads = () => {
  const cols = [['new', 'New'], ['warm', 'Warm'], ['hot', 'Hot'], ['booked', 'Meeting booked'], ['won', 'Won']];
  const grp = s => s === 'needs' ? 'hot' : s;
  const extra = LIVE ? { new: [], warm: [], hot: [], booked: [], won: [] } : { new: [['Karthika', 'Reception · Mar'], ['Anonymous', 'Asked about price']], warm: [], hot: [], booked: [['Harish', 'Mon 6 PM · video']], won: [] };
  const p = $('[data-p=leads]');
  p.innerHTML = `<div class="legend">Drag cards between columns. Couples move here on their own as they chat, save and book.</div><div style="overflow-x:auto;padding-bottom:10px"><div class="kan">${cols.map(([id, n]) => { const ls = id === 'hot' ? [...V.hot.list(leads), ...leads.filter(l => l.status === 'hot' && !V.hot.isHot(l))] : leads.filter(l => grp(l.status) === id); return `<div class="kcol" data-col="${id}"><h4>${n}<span>${ls.length + extra[id].length}</span></h4>${ls.map((l, i) => `<div class="kc" draggable="true" data-id="${l.id}" style="--i:${i}"><b>${l.name}</b><small>${l.date} · ${l.plan.length} saved items</small><div class="bar"><i style="width:${{ new: 15, warm: 45, hot: 75, needs: 75, booked: 88, won: 100 }[l.status]}%"></i></div></div>`).join('')}${extra[id].map((x, i) => `<div class="kc" draggable="true" style="--i:${i + ls.length}"><b>${x[0]}</b><small>${x[1]}</small></div>`).join('')}</div>`; }).join('')}</div></div>`;
  let drag = null;
  p.ondragstart = e => { drag = e.target.closest('.kc'); drag?.classList.add('drag'); };
  p.ondragend = () => { drag?.classList.remove('drag'); $$('.kcol', p).forEach(c => c.classList.remove('over')); };
  p.ondragover = e => { const c = e.target.closest('.kcol'); if (c) { e.preventDefault(); $$('.kcol', p).forEach(x => x.classList.toggle('over', x === c)); } };
  p.ondrop = e => { const c = e.target.closest('.kcol'); if (!c || !drag) return; e.preventDefault(); c.appendChild(drag); const l = leads.find(x => x.id === drag.dataset.id); if (l) { if (LIVE) A2.patch(l.id, { status: c.dataset.col }); l.status = c.dataset.col; l.tag = { new: 'New', warm: 'Warm', hot: 'Hot', booked: 'Booked', won: 'Won' }[l.status]; } if (c.dataset.col === 'won') { notify('🎉 Booking won!', (l ? l.name : 'A couple') + ' confirmed'); if (l) wonBox(l); } setTimeout(R.leads, 300); };
  p.onclick = e => { const k = e.target.closest('.kc[data-id]'); if (k) openLead(k.dataset.id); };
};

/* ---------- calendar ---------- */
R.cal = () => {
  const CD = calDays(calFrom), days = CD.map(d => d.label), hours = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  const slotH = (V.vendor.meetSlots || []).map(hourOf);
  const free = (d, h) => LIVE ? slotH.includes(h) && (V.vendor.meetDays || []).includes(days[d].split(' ')[0]) : (h >= 11 && h <= 13) || (h >= 15 && h <= 18 && d !== 2);
  const p = $('[data-p=cal]');
  p.innerHTML = `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px"><b style="font-family:var(--serif);font-size:24px;color:var(--head)">${calFrom ? `${CD[0].month} ${CD[0].label.split(' ')[1]} to ${CD[6].month} ${CD[6].label.split(' ')[1]}` : 'Next 7 days'}</b><button class="btn sm ghost" data-wk="-7"${calFrom ? '' : ' disabled'}>Earlier</button><button class="btn sm ghost" data-wk="7">Later</button>${meetings.filter(m => m.d >= calFrom + 7).length ? `<small class="chint">${meetings.filter(m => m.d >= calFrom + 7).length} more meeting(s) later</small>` : ''}<span style="flex:1"></span><button class="btn sm ghost" data-hours>Set my free hours</button><button class="btn sm red" data-add>+ Meeting</button></div>
  <div style="overflow-x:auto"><div class="cal"><div class="hd"></div>${days.map((d, i) => `<div class="hd${i === 0 && !calFrom ? ' today' : ''}">${d.split(' ')[0]}<b>${d.split(' ')[1]}</b></div>`).join('')}
  ${hours.map(h => `<div class="hr">${h > 12 ? h - 12 : h} ${h >= 12 ? 'PM' : 'AM'}</div>${days.map((_, d) => { const m = meetings.find(x => x.d === d + calFrom && x.h === h); return `<div class="cell${free(d, h) ? ' free' : ''}" data-d="${d}" data-h="${h}">${m ? `<div class="ev ${m.kind}" style="height:${m.len * 52 - 6}px"${m.lead ? ` data-lead="${m.lead}"` : ''}${m.id ? ` data-mid="${m.id}"` : ''}><b>${esc(m.who)}</b><small>${esc(m.place || { studio: 'Studio', video: 'Video call', site: 'At the mahal' }[m.kind])}</small></div>` : ''}</div>`; }).join('')}`).join('')}</div></div>
  <div class="legend"><span><i style="background:var(--red)"></i>Studio</span><span><i style="background:var(--gold)"></i>Video call</span><span><i style="background:var(--maroon)"></i>Site visit</span><span><i style="background:repeating-linear-gradient(135deg,#fff 0 3px,rgba(201,162,74,.5) 3px 5px);border:1px solid var(--line)"></i>Free hours couples can pick</span></div>`;
  p.onclick = e => {
    const wk = e.target.closest('[data-wk]'); if (wk) { calFrom = Math.max(0, calFrom + +wk.dataset.wk); return R.cal(); }
    const ev = e.target.closest('.ev'); if (ev && ev.dataset.mid) return meetingBox(meetings.find(x => x.id === ev.dataset.mid));
    if (ev) { const l = leads.find(x => x.id === ev.dataset.lead) || leads.find(x => ev.textContent.includes(x.name)); if (l) openLead(l.id); else notify(ev.querySelector('b').textContent, ev.querySelector('small').textContent); return; }
    const c = e.target.closest('.cell'); if (c && !c.children.length && LIVE) { if (!leads.length) return notify('No couples yet', 'Meetings are booked for couples who chatted'); const hh = +c.dataset.h, t = (hh > 12 ? hh - 12 : hh) + (hh >= 12 ? ' PM' : ' AM'); form('New meeting · ' + days[+c.dataset.d] + ', ' + t, [['Couple', leads.slice(0, 12).map(l => l.name)], ['Place', V.vendor.meetPlaces && V.vendor.meetPlaces.length ? V.vendor.meetPlaces : ['Studio']]], (v, ix) => { const l = leads[ix[0]]; A2.call('/meetings', { method: 'POST', body: { lead: l ? l.id : null, who: v[0], day: CD[+c.dataset.d].iso, time: t, place: v[1] } }).then(() => { loadMeetings(); notify('✓ Meeting added', v[0] + ' · ' + t); }); }); return; }
    if (c && !c.children.length) form('New meeting', [['Couple', leads.slice(0, 5).map(l => l.name)], ['Place', ['Studio', 'At the mahal', 'Video call']]], v => { meetings.push({ d: +c.dataset.d + calFrom, h: +c.dataset.h, len: 1, who: v[0], kind: v[1] === 'Video call' ? 'video' : v[1] === 'Studio' ? 'studio' : 'site' }); R.cal(); notify('✓ Meeting added', v[0] + ' · reminder set for the day before'); });
    if (e.target.closest('[data-add]')) { if (leads.length) form('Who is the meeting with?', [['Couple', leads.slice(0, 12).map(l => l.name)]], (v, ix) => setTimeout(() => bookFor(leads[ix[0]]), 0)); else notify('No couples yet', 'Meetings are booked for couples who chatted'); }
    if (e.target.closest('[data-hours]') && LIVE) { CT.tab = 'ven'; show('cat'); return; }
    if (e.target.closest('[data-hours]')) form('Your free hours', [['Days', ['Mon–Sat', 'Mon–Fri', 'Every day']], ['Morning', ['11 AM–2 PM', '10 AM–1 PM', 'None']], ['Evening', ['3 PM–7 PM', '4 PM–8 PM', 'None']]], () => notify('✓ Free hours saved', 'Couples can only pick these slots'));
  };
};

/* tap a meeting: open the chat, move it or cancel it. The couple's app follows. */
const meetingBox = (m) => { const box = $('#modal'), b = $('#mbox'), day = new Date(m.day + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' }); b.className = 'mbox form'; b.innerHTML = `<h3>${m.who}</h3><p style="color:var(--mute);font-size:16px;margin-bottom:16px">${day}, ${m.time} · ${m.place}</p><div style="display:grid;gap:8px"><button class="btn red full" data-mv>Move to another time</button>${m.lead ? '<button class="btn ghost full" data-op>Open the chat</button>' : ''}<button class="btn ghost full" data-cn>Cancel the meeting</button><button class="btn ghost full" data-x>Close</button></div>`; box.classList.add('on');
  b.onclick = e => { if (e.target.closest('button')) box.classList.remove('on');
    if (e.target.closest('[data-op]')) openLead(m.lead);
    if (e.target.closest('[data-cn]')) setTimeout(() => confirmBox('Cancel this meeting?', `${m.who}, ${day}, ${m.time}. Their app will show it as cancelled. Please tell them too.`, 'Cancel meeting', () => A2.call('/meetings/' + m.id, { method: 'PATCH', body: { status: 'cancelled' } }).then(() => { loadMeetings(); loadReminders(); loadLeads(); notify('✓ Meeting cancelled', m.who); }).catch(x => notify('Could not cancel', x.message))), 0);
    if (e.target.closest('[data-mv]')) { const CD = calDays(0, 14), v = V.vendor; setTimeout(() => form('Move ' + m.who, [['Day', CD.map(d => d.label)], ['Time', v.meetSlots.length ? v.meetSlots : ['11 AM', '4 PM', '6 PM']], ['Place', v.meetPlaces.length ? v.meetPlaces : ['Studio']]], (t, ix) => A2.call('/meetings/' + m.id, { method: 'PATCH', body: { day: CD[ix[0]].iso, time: t[1], place: t[2] } }).then(r => { loadMeetings(); loadReminders(); notify('✓ Meeting moved', `${t[0]}, ${t[1]}${r.clash ? ' · Note: another meeting is already at this time' : ''}`); }).catch(x => notify('Could not move', x.message))), 0); } }; };

/* ---------- tasks ---------- */
R.tasks = () => {
  const p = $('[data-p=tasks]');
  if (LIVE) return liveTasks(p);
  const groups = ['Today', 'Tomorrow', 'This week'];
  p.innerHTML = `<div class="tadd"><input id="tnew" placeholder="Type: “remind me to call Arun tomorrow 10am” and press Enter"><button class="btn red" id="tgo">Add</button></div>
  ${groups.map(g => { const ts = tasks.filter(t => t.g === g); return ts.length ? `<div class="tgrp">${g}</div>${ts.map((t, i) => `<div class="tk${t.done ? ' done' : ''}" data-i="${tasks.indexOf(t)}" style="animation-delay:${i * 50}ms"><span class="bx">${ic('check')}</span><div><b>${esc(t.t)}</b><small>${t.due}</small></div><span class="tg${t.tag === 'Urgent' ? ' u' : ''}">${t.tag}</span></div>`).join('')}` : ''; }).join('')}
  <div class="tgrp">Reminders going out</div>${[['Priya · WhatsApp', 'Fri 6 PM · “See you tomorrow at 4”'], ['You · push', 'Sat 2 PM · meeting in 2 hours'], ['Morning brief', 'Every day 8 AM']].map(r => `<div class="tk" style="cursor:default"><span class="bx" style="color:var(--goldt);border:0">${ic('clock')}</span><div><b>${r[0]}</b><small>${r[1]}</small></div><span class="tg">Auto</span></div>`).join('')}`;
  p.onclick = e => { const t = e.target.closest('.tk[data-i]'); if (t) { const x = tasks[+t.dataset.i]; x.done = !x.done; t.classList.toggle('done'); updCounts(true); if (x.done) notify('✓ Done: ' + x.t, 'Nice! ' + tasks.filter(t => !t.done).length + ' left'); } };
  const add = () => { const v = $('#tnew').value.trim(); if (!v) return; const tm = (v.match(/(\d{1,2}(:\d\d)?\s?(am|pm))/i) || [])[1]; const g = /tomorrow/i.test(v) ? 'Tomorrow' : /week|fri|sat|mon/i.test(v) ? 'This week' : 'Today'; tasks.unshift({ t: v.replace(/^remind me to /i, '').replace(/\b(tomorrow|today)\b/ig, '').replace(tm || '§', '').trim().replace(/^./, c => c.toUpperCase()), due: g + (tm ? ' · ' + tm.toUpperCase() : ''), tag: 'You', g, done: false }); R.tasks(); updCounts(true); notify('✓ Got it', 'I’ll remind you ' + g.toLowerCase() + (tm ? ' at ' + tm : '')); };
  $('#tgo').onclick = add; $('#tnew').onkeydown = e => { if (e.key === 'Enter') add(); };
};

/* ---------- alerts ---------- */
R.alerts = () => {
  const p = $('[data-p=alerts]');
  p.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-family:var(--serif);font-size:24px;color:var(--head)">Notifications</b><button class="btn sm ghost" id="allread">Mark all read</button></div>
  ${alerts.map((x, i) => `<div class="al${x.read ? ' read' : ''}" style="--i:${i}" data-i="${i}"><span class="ic ${x.a[4]}">${ic(({"!":"bell","★":"star","✓":"check","₹":"rupee","+":"plus","◷":"clock","♥":"heart"})[x.a[0]]||"sparkle")}</span><div><b>${x.a[1]}</b><small>${x.a[2]}</small></div><time>${x.a[3]}</time></div>`).join('')}
  ${LIVE ? `<div class="box" style="margin-top:18px"><h4>What you get alerts for</h4>${[['!', 'New quotation request, a Yes, or someone wants a person', 'An alert on every device where you turned alerts on, even when the admin is closed'], ['✓', 'Meeting booked', 'The same alert'], ['◷', 'Every morning at 9', 'One alert if couples are waiting for a price or a follow-up'], ['+', 'New couple', 'A pop-up here while the admin is open'], ['◷', 'Reminders and WhatsApp messages', 'Listed in Tasks. Nothing is sent on its own: you tap Send on WhatsApp']].map(r => `<div class="mrow" style="cursor:default"><span class="t" style="width:30px">${r[0]}</span><div><b>${r[1]}</b><small>${r[2]}</small></div></div>`).join('')}
    ${window.Notification ? (Notification.permission === 'granted' ? '<p class="chint" style="margin-top:8px">Alerts are on for this phone or computer ✓</p><button class="btn sm ghost" id="altest" style="margin-top:8px">Send a test alert</button>' : Notification.permission === 'denied' ? '<p class="chint" style="margin-top:8px">Background alerts are blocked in this browser. Allow notifications for this site in the browser settings to get them.</p>' : '<button class="btn sm red" id="alon" style="margin-top:10px">Turn on alerts on this device</button>') : /iPhone|iPad/.test(navigator.userAgent) ? '<p class="chint" style="margin-top:8px">On an iPhone: open this page in Safari, tap Share, then Add to Home Screen. Open it from there to turn on alerts.</p>' : ''}</div>`
  : `<div class="box" style="margin-top:18px"><h4>What you get notified about</h4>${[['!', 'Couple wants a person', 'Instant · push and WhatsApp'], ['★', 'Lead turned hot', 'Instant · push'], ['✓', 'Meeting booked', 'Instant · push and WhatsApp'], ['+', 'New lead', 'Grouped every hour'], ['◷', 'Reminders and tasks due', 'Morning brief at 8 AM'], ['₹', 'Quote opened or confirmed', 'Instant · push']].map(r => `<div class="mrow"><span class="t" style="width:30px">${r[0]}</span><div><b>${r[1]}</b><small>${r[2]}</small></div><span class="tog on" style="margin-left:auto" onclick="this.classList.toggle('on');event.stopPropagation()"></span></div>`).join('')}</div>`}`;
  const alon = $('#alon'); if (alon) alon.onclick = () => pushOn().then(() => R.alerts()); const at = $('#altest'); if (at) at.onclick = async () => { at.disabled = true; try { await pushOn(true); const { sent } = await A2.call('/push/test', { method: 'POST', body: {} }); notify(sent ? 'Test alert sent' : 'No device took the alert', sent ? 'It should show in a few seconds' : 'Turn alerts off and on for this site, then try again'); } catch (e) { notify('Could not send it', esc(e.message)); } at.disabled = false; };
  $('#allread').onclick = () => { alerts.forEach(a => a.read = true); updCounts(true); R.alerts(); };
  p.querySelectorAll('.al').forEach(a => a.onclick = () => { alerts[+a.dataset.i].read = true; updCounts(); a.classList.add('read'); const n = alerts[+a.dataset.i].a[1]; const l = leads.find(x => n.includes(x.name.split(' ')[0])); if (l) openLead(l.id); });
};

/* ---------- catalogue: every service, function, group, vendor detail and hall ---------- */
const CT = { tab: 'svc', q: '', g: 'all' };
const fld = (lbl, html, hint) => `<label class="fld"><span>${lbl}</span>${html}${hint ? `<em>${hint}</em>` : ''}</label>`;
const inp = (k, v, ph = '', type = 'text') => `<input data-k="${k}" type="${type}" value="${esc(v ?? '')}" placeholder="${esc(ph)}">`;
const area = (k, v, rows = 3, ph = '') => `<textarea data-k="${k}" rows="${rows}" placeholder="${esc(ph)}">${esc(v ?? '')}</textarea>`;
const list = a => (a || []).join(', ');
const unlist = v => String(v || '').split(',').map(x => x.trim()).filter(Boolean);
const optsText = o => (o || []).map(([l, c]) => l + ': ' + c.join(', ')).join('\n');
const optsParse = t => String(t || '').split('\n').map(l => l.split(':')).filter(x => x.length > 1 && x[0].trim()).map(([l, ...r]) => [l.trim(), unlist(r.join(':'))]).filter(x => x[1].length);
/* mahals the AI heard about from couples; they are in the list here, and stay for good once the owner saves */
const NEWM = [];
const loadNewMahals = async () => { const d = await A2.call('/new-mahals'), l = (d.mahals || []).filter(h => !V.halls.some(x => x.name.toLowerCase() === h.name.toLowerCase())); NEWM.push(...(d.mahals || []).map(h => h.name)); if (!l.length) return; V.halls = l.map(({ lead, at, ...h }) => h).concat(V.halls); notify(l.length + (l.length > 1 ? ' new mahals' : ' new mahal') + ' from customers', 'Check them in Catalogue, Mahals, then save.', () => { CT.tab = 'hall'; show('cat'); }); };
const persist = (msg) => { V.useData(V.exportData()); if (LIVE) { V.saveData(); const body = V.exportData(), halls = CT.tab === 'hall'; if (!halls) body.halls = body.halls.filter(h => !NEWM.includes(h.name)); /* new ones go to couples only when the owner saves the Mahals tab */ A2.call('/catalogue', { method: 'PUT', body }).then(() => { if (halls && NEWM.length) A2.call('/new-mahals', { method: 'DELETE', body: { names: NEWM.splice(0) } }).catch(() => {}); notify('✓ ' + msg, 'Saved. Couples see it now.'); }).catch(e => notify('Could not save', e.message)); drawCat(); return; } const ok = V.saveData(); notify(ok ? '✓ ' + msg : 'Could not save', ok ? 'Saved. Couples see it in Learn and chat.' : 'Browser storage is full. Remove a photo and try again.'); drawCat(); };
const shrink = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const W = 560, sc = Math.min(1, W / im.width), c = document.createElement('canvas'); c.width = im.width * sc; c.height = im.height * sc; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .78)); }; im.onerror = rej; im.src = r.result; }; r.onerror = rej; r.readAsDataURL(file); });
const rupee = n => Math.round((+n || 0) * 1000);

R.cat = () => {
  const p = $('[data-p=cat]');
  p.innerHTML = `<div class="cathead"><div><b class="ct">Catalogue and vendor</b><small>Everything couples read in Learn and chat. ${LIVE ? 'Changes go live for couples right away.' : 'Changes save in this browser right away.'}</small></div>
  <div class="catbtns"><button class="btn sm ghost" id="cexp">${ic('arrow')} Export JSON</button><label class="btn sm ghost" style="cursor:pointer">${ic('plus')} Import JSON<input type="file" accept="application/json,.json" id="cimp" hidden></label><button class="btn sm ghost" id="crst">Reset</button><a class="btn sm" href="index.html#learn" target="_blank" rel="noopener">${ic('share')} See couple view</a></div></div>
  <div class="ctabs" id="ctabs">${[['svc', 'Services'], ['fn', 'Functions'], ['grp', 'Groups'], ['vds', 'Vendors'], ['ven', 'My business'], ['hall', 'Mahals']].map(([k, l]) => `<button data-ct="${k}">${l}<i></i></button>`).join('')}</div>
  <div id="cbody"></div>`;
  $('#ctabs').onclick = e => { const b = e.target.closest('[data-ct]'); if (b) { CT.tab = b.dataset.ct; CT.q = ''; drawCat(); } };
  $('#cexp').onclick = () => { const blob = new Blob([JSON.stringify(V.exportData(), null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'vivaha-catalogue.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); notify('✓ Exported', 'vivaha-catalogue.json downloaded'); };
  $('#cimp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { const d = JSON.parse(t); if (!d || d.version !== 1 || !Array.isArray(d.services) || !Array.isArray(d.functions)) throw 0; V.useData(d); persist('Imported ' + d.services.length + ' services, ' + d.functions.length + ' functions'); }).catch(() => notify('Could not import', 'That file is not a Vivaha catalogue export')); e.target.value = ''; };
  $('#crst').onclick = () => confirmBox('Reset everything?', 'All your edits, photos and vendor details go back to the starting demo data.', 'Reset', () => { V.resetData(); persist('Reset: back to the starting catalogue'); }); /* persist also saves it to the server on live, so the reset sticks */
  drawCat();
};
const confirmBox = (t, s, ok, fn) => { const m = $('#modal'), b = $('#mbox'); b.className = 'mbox form'; b.innerHTML = `<h3>${t}</h3><p style="color:var(--mute);font-size:14px;margin-bottom:16px">${s}</p><div style="display:flex;gap:8px"><button class="btn ghost full" data-x>Cancel</button><button class="btn red full" data-ok>${ok}</button></div>`; m.classList.add('on'); b.onclick = e => { if (e.target.closest('[data-x]')) m.classList.remove('on'); if (e.target.closest('[data-ok]')) { m.classList.remove('on'); fn(); } }; };

const drawCat = () => {
  const host = $('#cbody'); if (!host) return;
  $$('#ctabs button').forEach(b => { b.classList.toggle('on', b.dataset.ct === CT.tab); if (b.dataset.ct === CT.tab) b.parentElement.scrollLeft = b.offsetLeft - 20; b.querySelector('i').textContent = { svc: V.allServices.length, fn: V.allFunctions.length, grp: V.groups.length, vds: V.vendors.length, ven: '', hall: V.halls.length }[b.dataset.ct]; });
  const q = CT.q.toLowerCase();
  if (CT.tab === 'svc') {
    const l = V.allServices.filter(s => (CT.g === 'all' || s.group === CT.g) && (!q || (s.name + s.blurb).toLowerCase().includes(q)));
    host.innerHTML = `<div class="ctool"><input id="cq" placeholder="Search ${V.allServices.length} services…" value="${esc(CT.q)}"><select id="cg"><option value="all">All groups</option>${V.groups.map(g => `<option value="${g.id}"${CT.g === g.id ? ' selected' : ''}>${esc(g.name)}</option>`).join('')}</select><button class="btn sm red" id="cadd">${ic('plus')} New service</button></div>
    <div class="catg">${l.map((s, i) => `<button class="ci${s.hidden ? ' off' : ''}" style="--i:${Math.min(i, 20)}" data-sid="${s.id}"><div class="pic2">${scene(s)}<span class="badge">${esc((V.groups.find(g => g.id === s.group) || {}).name || '')}</span>${s.hidden ? '<span class="badge hid">Hidden</span>' : ''}${s.photos && s.photos.length ? `<span class="ph">${ic('photo')} ${s.photos.length}</span>` : ''}</div><div class="cb"><b>${esc(s.name)}</b><small>${esc((V.groups.find(g => g.id === s.group) || {}).name || '')} · ${V.fmtPrice(s.lo, s.hi, s.unit)}</small></div></button>`).join('') || '<p class="empty">Nothing matches.</p>'}</div>`;
  } else if (CT.tab === 'fn') {
    const l = V.allFunctions.filter(f => !q || (f.name + f.sub + f.desc).toLowerCase().includes(q));
    host.innerHTML = `<div class="ctool"><input id="cq" placeholder="Search ${V.allFunctions.length} functions…" value="${esc(CT.q)}"><button class="btn sm red" id="cadd">${ic('plus')} New function</button></div>
    <div class="catg">${l.map((f, i) => `<button class="ci${f.hidden ? ' off' : ''}" style="--i:${i}" data-fid="${f.id}"><div class="pic2">${scene(f, 'func')}${f.tag ? `<span class="badge">${esc(f.tag)}</span>` : ''}${f.hidden ? '<span class="badge hid">Hidden</span>' : ''}</div><div class="cb"><b>${esc(f.name)}</b><small>${esc(f.sub)} · ${(f.decor || []).length} services</small></div></button>`).join('') || '<p class="empty">Nothing matches.</p>'}</div>`;
  } else if (CT.tab === 'grp') {
    host.innerHTML = `<p class="chint">Groups sort the services in Learn. Every group is shown to couples the same way.</p>${V.groups.map((g, i) => `<div class="grow" data-gi="${i}">${fld('Group name', inp('name', g.name))}<span data-gs hidden class="${g.ours ? 'on' : ''}"></span>${fld('Good to know (shown on every service in this group)', area('good', g.good, 2))}<small class="gcount">${V.allServices.filter(s => s.group === g.id).length} services</small></div>`).join('')}<div class="savebar"><button class="btn red" id="gsave">Save groups</button></div>`;
  } else if (CT.tab === 'vds') {
    const gOf = v => [...new Set((v.services || []).map(id => (V.allServices.find(s => s.id === id) || {}).group).filter(Boolean))], gn = id => (V.groups.find(g => g.id === id) || {}).name || '';
    const l = V.vendors.filter(v => (CT.g === 'all' || gOf(v).includes(CT.g)) && (!q || (v.name + ' ' + v.place + ' ' + v.note).toLowerCase().includes(q))), noPh = V.vendors.filter(v => !v.outside && !v.phone).length;
    host.innerHTML = `<p class="chint">Tap a vendor to add their phone number and photos. Couples see the name, the note and the photos. Phone numbers stay here with you.${noPh ? ` <b>${noPh} still need a phone number.</b>` : ''}</p>
    <div class="ctool"><input id="cq" placeholder="Search ${V.vendors.length} vendors…" value="${esc(CT.q)}"><select id="cg"><option value="all">All groups</option>${V.groups.map(g => `<option value="${g.id}"${CT.g === g.id ? ' selected' : ''}>${esc(g.name)}</option>`).join('')}</select><button class="btn sm red" id="cadd">${ic('plus')} New vendor</button></div>
    <div class="vlist">${l.map(v => `<button class="vli${v.hidden ? ' off' : ''}" data-vid="${esc(v.id)}">${vface(v)}<span class="vlt"><b>${esc(v.name)}</b><small>${v.outside ? 'Other decorator, not our vendor' : esc(gOf(v).map(gn).join(', ') || 'No service chosen')}</small><small class="${v.phone ? '' : 'miss'}">${v.phone ? esc(v.phone) : v.outside ? 'No phone' : 'Phone missing'} · ${(v.photos || []).length ? v.photos.length + ' photo' + (v.photos.length > 1 ? 's' : '') : 'no photos yet'}${v.hidden ? ' · hidden' : ''}</small></span></button>`).join('') || '<p class="empty">No vendor here yet. Tap New vendor to add one.</p>'}</div>`;
  } else if (CT.tab === 'ven') {
    const v = V.vendor, D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    host.innerHTML = `<div class="vgrid" id="vform">
    <div class="vsec"><h4>${ic('sparkle')} Business</h4>${fld('Business name', inp('business', v.business))}${fld('Short name', inp('short', v.short), 'Short name used in sentences')}${fld('Tagline', inp('tagline', v.tagline))}${fld('Owner name', inp('owner', v.owner, 'Your name'))}${fld('Assistant name', inp('assistant', v.assistant), 'The chat helper couples talk to')}${fld('About you', area('about', v.about, 3))}</div>
    <div class="vsec"><h4>${ic('chat')} Contact</h4>${fld('Phone', inp('phone', v.phone, '+91', 'tel'))}${fld('WhatsApp number', inp('whatsapp', v.whatsapp, '+91', 'tel'))}${fld('Email', inp('email', v.email, 'you@example.com', 'email'))}${fld('Instagram', inp('instagram', v.instagram, '@yourpage'))}${fld('Website', inp('website', v.website, 'https://'))}</div>
    <div class="vsec"><h4>${ic('pin')} Place</h4>${fld('Studio address', area('address', v.address, 2))}${fld('City', inp('city', v.city))}${fld('Areas you serve', inp('area', v.area))}${fld('Google Maps link', inp('mapLink', v.mapLink, 'https://maps.google.com/…'))}</div>
    <div class="vsec"><h4>${ic('calendar')} Meetings</h4><label class="fld"><span>Days you meet couples</span><div class="chips" id="vdays">${D.map(d => `<button type="button" class="chip${v.meetDays.includes(d) ? ' on' : ''}">${d}</button>`).join('')}</div></label>${fld('Time slots', inp('meetSlots', list(v.meetSlots)), 'Comma separated, like 11 AM, 4 PM, 6 PM')}${fld('Meeting places', inp('meetPlaces', list(v.meetPlaces)), 'Comma separated')}${fld('Meeting length (minutes)', inp('meetMinutes', v.meetMinutes, '', 'number'))}${fld('Note under the phone number', inp('numberNote', v.numberNote))}</div>
    <div class="vsec"><h4>${ic('rupee')} Money</h4>${fld('Advance to confirm (%)', inp('advance', v.advance, '', 'number'))}${fld('Payment methods', inp('payments', list(v.payments)), 'Comma separated')}${fld('GST number', inp('gst', v.gst, 'Optional'))}<label class="swl"><span class="tog${v.showPrices !== false ? ' on' : ''}" id="vprice"></span>Show our price ranges to couples</label></div>
    <div class="vsec"><h4>${ic('mic')} Language</h4>${fld('Languages you speak', inp('languages', list(v.languages)), 'Comma separated')}</div>
    </div><div class="savebar"><button class="btn red" id="vsave">Save vendor details</button></div>`;
    $('#vdays').onclick = e => { const c = e.target.closest('.chip'); if (c) c.classList.toggle('on'); };
    $('#vprice').onclick = e => e.currentTarget.classList.toggle('on');
    $('#vsave').onclick = () => { const o = {}; $$('#vform [data-k]').forEach(x => o[x.dataset.k] = x.value.trim()); ['meetSlots', 'meetPlaces', 'payments', 'languages'].forEach(k => o[k] = unlist(o[k])); o.meetMinutes = +o.meetMinutes || 45; o.advance = +o.advance || 0; o.meetDays = $$('#vdays .chip.on').map(c => c.textContent); o.showPrices = $('#vprice').classList.contains('on'); Object.assign(V.vendor, o); persist('Vendor details saved'); };
  } else {
    host.innerHTML = `<p class="chint">The mahal list couples pick from on the welcome screen. An empty box means not confirmed, and Vivaha AI says so.</p><input class="hfind" id="hfind" placeholder="Find a mahal by name or place" aria-label="Find a mahal"><div id="hrows">${NEWM.length ? `<p class="chint"><b>New from customers:</b> ${NEWM.map(esc).join(', ')}. Add the place, landmark and capacity, then save.</p>` : ''}${V.halls.map((h, i) => `<div class="hrow2" data-hi="${i}">${fld('Mahal name', inp('name', h.name))}${fld('Area', inp('area', h.area))}${fld('Town', inp('town', h.town || ''))}${fld('Landmark', inp('landmark', h.landmark || ''))}${fld('AC', inp('ac', h.ac || '', 'Not confirmed'))}${fld('Capacity', inp('cap', h.cap))}${fld('Stage', inp('stage', h.stage))}${fld('Note', inp('note', h.note))}<button class="iconbtn" data-hdel="${i}" title="Remove">${ic('close')}</button></div>`).join('')}</div><div class="savebar"><button class="btn ghost" id="hadd">${ic('plus')} Add mahal</button><button class="btn red" id="hsave">Save mahals</button></div>`;
    const read = () => $$('#hrows .hrow2').map(r => { const o = {}; $$('[data-k]', r).forEach(x => o[x.dataset.k] = x.value.trim()); return o; }).filter(h => h.name);
    $('#hfind').oninput = e => { const q = e.target.value.toLowerCase().trim(); $$('#hrows .hrow2').forEach(r => { r.style.display = $$('input', r).some(x => x.value.toLowerCase().includes(q)) ? '' : 'none'; }); };
    $('#hadd').onclick = () => { V.halls = read(); V.halls.push({ name: '', area: '', town: '', landmark: '', ac: '', cap: '', stage: '', note: '' }); drawCat(); $$('#hrows .hrow2 input').slice(-8)[0].focus(); };
    $('#hrows').onclick = e => { const d = e.target.closest('[data-hdel]'); if (d) { V.halls = read().filter((_, i) => i !== +d.dataset.hdel); drawCat(); } };
    $('#hsave').onclick = () => { V.halls = read(); persist(V.halls.length + ' mahals saved'); };
  }
  const cq = $('#cq'); if (cq) { cq.oninput = e => { CT.q = e.target.value; const pos = e.target.selectionStart; drawCat(); const n = $('#cq'); n.focus(); n.setSelectionRange(pos, pos); }; }
  const cg = $('#cg'); if (cg) cg.onchange = e => { CT.g = e.target.value; drawCat(); };
  const ca = $('#cadd'); if (ca) ca.onclick = () => CT.tab === 'svc' ? editSvc(null) : CT.tab === 'vds' ? editVendor(null) : editFn(null);
  host.onclick = e => { const s = e.target.closest('[data-sid]'); if (s) editSvc(V.allServices.find(x => x.id === s.dataset.sid)); const vd = e.target.closest('[data-vid]'); if (vd) editVendor(V.vendors.find(x => x.id === vd.dataset.vid)); const f = e.target.closest('[data-fid]'); if (f) editFn(V.allFunctions.find(x => x.id === f.dataset.fid)); };
  if (CT.tab === 'grp') {
    $$('[data-gs]').forEach(t => t.onclick = () => t.classList.toggle('on'));
    $('#gsave').onclick = () => { $$('.grow').forEach(r => { const g = V.groups[+r.dataset.gi]; g.name = $('[data-k=name]', r).value.trim() || g.name; g.good = $('[data-k=good]', r).value.trim(); g.ours = $('[data-gs]', r).classList.contains('on'); }); persist('Groups saved'); };
  }
};

/* shared editor shell: big modal, photo slot, show toggle, save/delete */
const editor = (title, item, kind, body, onSave, onDelete) => {
  const m = $('#modal'), b = $('#mbox'), max = kind === 'vendor' ? 8 : 4; let photos = (item.photos || []).slice(), video = item.video || '';
  b.className = 'mbox form ed';
  /* up to 4 sample photos: the first is the main picture, all 4 show as samples in the chat */
  const pic = () => `<div class="edpic">${photos[0] ? `<img src="${photos[0]}" alt="">` : kind === 'vendor' ? '<p class="nopic">No photos yet. Couples see the vendor’s first letters until you add one.</p>' : scene(item, kind)}</div><div class="edslots"><small>${kind === 'vendor' ? 'Photos of their work, up to 8. The first one is the main picture.' : 'Sample photos, up to 4. The first one is the main picture. Couples see all of them under “See sample images”.'}</small><div class="slots">${Array.from({ length: max }, (_, i) => i).map(i => photos[i] ? `<div class="slot"><img src="${photos[i]}" alt=""><button type="button" data-rmp="${i}" aria-label="Remove">×</button></div>` : i === photos.length ? `<label class="slot add">${ic('photo')}<span>Add photo</span><input type="file" accept="image/*" data-up="${i}" hidden></label>` : `<div class="slot empty"></div>`).join('')}</div>${kind ? '' : `<small>One short video, if you have one. It plays only when a couple taps it, and starts without sound.</small><div class="slots">${video ? `<div class="slot"><video src="${esc(video)}#t=1" muted playsinline preload="metadata"></video><button type="button" data-rmv aria-label="Remove the video">×</button></div>` : `<label class="slot add">${ic('photo')}<span>Add video</span><input type="file" accept="video/*" data-upv hidden></label>`}</div>`}</div>`;
  b.innerHTML = `<div class="edh"><h3>${title}</h3><button class="iconbtn" data-x>${ic('close')}</button></div><div class="edb"><div data-pic>${pic()}</div>${body}<label class="swl"><span class="tog${item.hidden ? '' : ' on'}" data-show></span>Show to couples</label></div><div class="edf">${onDelete ? `<button class="btn ghost" data-del>Delete</button>` : ''}<span style="flex:1"></span><button class="btn ghost" data-x>Cancel</button><button class="btn red" data-ok>Save</button></div>`;
  m.classList.add('on'); b.scrollTop = 0;
  b.onchange = async e => {
    if (e.target.matches('[data-upv]') && e.target.files[0]) { const f = e.target.files[0], ok = $('[data-ok]', b);
      if (!LIVE) return notify('Videos work on the live site', 'This demo can not store a video');
      if (f.size > 40e6) return notify('That video is too big', 'Keep it under 40 MB, about one minute');
      const sl = e.target.closest('.slot'); if (sl) sl.innerHTML = '<span>Uploading…</span>'; ok.disabled = true;
      try { video = await cloudUpload(f, 'video'); } catch (x) { notify('Could not upload that video', 'Check your internet, or try an MP4 file'); }
      ok.disabled = false; $('[data-pic]', b).innerHTML = pic(); return; }
    if (e.target.matches('[data-up]') && e.target.files[0]) { try { const sl = e.target.closest('.slot'); if (sl) sl.innerHTML = '<span>Uploading…</span>'; const url = LIVE ? await cloudUpload(e.target.files[0]) : await shrink(e.target.files[0]); photos[Math.min(+e.target.dataset.up || 0, photos.length)] = url; photos = photos.filter(Boolean).slice(0, max); $('[data-pic]', b).innerHTML = pic(); } catch (x) { notify('Could not read that photo', 'Try a JPG or PNG'); } } };
  b.onclick = e => {
    if (e.target.closest('[data-x]')) { m.classList.remove('on'); return; }
    if (e.target.closest('[data-show]')) e.target.closest('[data-show]').classList.toggle('on');
    const rp = e.target.closest('[data-rmp]'); if (rp) { photos.splice(+rp.dataset.rmp, 1); $('[data-pic]', b).innerHTML = pic(); }
    if (e.target.closest('[data-rmv]')) { video = ''; $('[data-pic]', b).innerHTML = pic(); }
    if (e.target.closest('[data-del]')) { m.classList.remove('on'); confirmBox('Delete “' + item.name + '”?', kind === 'vendor' ? 'Couples will no longer see them.' : 'It disappears from Learn and chat. You can import a backup to bring it back.', 'Delete', onDelete); }
    if (e.target.closest('[data-ok]')) { const o = {}; $$('[data-k]', b).forEach(x => o[x.dataset.k] = x.type === 'checkbox' ? x.checked : x.value.trim()); o.hidden = !$('[data-show]', b).classList.contains('on'); o.photos = photos; o.video = video; if (onSave(o) !== false) m.classList.remove('on'); }
  };
};

const editSvc = (s) => {
  const isNew = !s;
  if (isNew) s = { id: 'custom-' + Date.now().toString(36), key: '', group: CT.g !== 'all' ? CT.g : 'decor', name: '', motif: 'flower', blurb: '', lo: 5, hi: 15, unit: '', good: '', usedAt: [], options: [], photos: [], hidden: false, order: V.allServices.length, custom: true };
  const body = `<div class="two">${fld('Name', inp('name', s.name, 'Like “Mandap canopy”'))}<label class="fld"><span>Group</span><select data-k="group">${V.groups.map(g => `<option value="${g.id}"${g.id === s.group ? ' selected' : ''}>${esc(g.name)}</option>`).join('')}</select></label></div>
  ${fld('What is it? (one or two simple lines)', area('blurb', s.blurb, 2))}
  <div class="three">${fld('Price from (₹)', inp('lo', rupee(s.lo), '', 'number'))}${fld('Price to (₹)', inp('hi', rupee(s.hi), '', 'number'))}${fld('Unit', inp('unit', s.unit, 'per plate, per hour…'))}</div>
  ${fld('Where it is used', inp('usedAt', list(s.usedAt), 'Muhurtham, Reception'), 'Comma separated function names')}
  ${fld('Good to know', area('good', s.good, 3), 'Leave empty to use the group’s note')}
  ${fld('Customise options (items we sell)', area('options', optsText(s.options), 3, 'Size: Simple, Classic, Grand\nColours: Red & gold, Pastel'), 'One per line: Label: choice, choice, choice')}`;
  editor(isNew ? 'New service' : 'Edit service', s, null, body, o => {
    if (!o.name) { notify('Name needed', 'Give the service a name'); return false; }
    const lo = (+o.lo || 0) / 1000, hi = (+o.hi || 0) / 1000; if (hi < lo) { notify('Check the price', '“To” should be more than “from”'); return false; }
    Object.assign(s, { name: o.name, group: o.group, blurb: o.blurb, lo, hi, unit: o.unit, usedAt: unlist(o.usedAt), good: o.good || (V.groups.find(g => g.id === o.group) || {}).good || '', options: optsParse(o.options), hidden: o.hidden, photos: o.photos, video: o.video });
    if (isNew) V.allServices.push(s);
    persist((isNew ? 'Added ' : 'Saved ') + s.name);
  }, isNew ? null : () => { V.allServices.splice(V.allServices.indexOf(s), 1); V.allFunctions.forEach(f => f.decor = (f.decor || []).filter(id => id !== s.id)); persist('Deleted ' + s.name); });
};

/* ---------- vendors: who does each service. Saved one at a time, apart from the catalogue ---------- */
const vface = (v) => `<span class="vface">${v.photos && v.photos[0] ? `<img src="${esc(v.photos[0])}" alt="">` : esc(v.name.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).slice(0, 2).map((x, i, all) => /^\d/.test(all[0]) ? (i ? '' : x) : x[0]).join('').toUpperCase())}</span>`;
const V_KEYS = ['name', 'phone', 'place', 'note', 'price', 'tag', 'services', 'photos', 'hidden'];
const saveVendor = async (v, gone) => {
  try {
    if (LIVE) await A2.call('/vendors/' + v.id, gone ? { method: 'DELETE' } : { method: 'PUT', body: Object.fromEntries(V_KEYS.map(k => [k, v[k]])) });
    else { const s = V.savedVendors(); if (gone) delete s[v.id]; else s[v.id] = Object.fromEntries(V_KEYS.map(k => [k, v[k]])); localStorage.setItem(V.VSTORE, JSON.stringify(s)); }
  } catch (e) { notify('Could not save ' + esc(v.name), LIVE ? esc(e.message) : 'Browser storage is full. Remove a photo and try again.'); return; }
  const i = V.vendors.findIndex(x => x.id === v.id); if (gone) V.vendors.splice(i, 1); else if (i < 0) V.vendors.push(v); else V.vendors[i] = v;
  notify('✓ ' + (gone ? 'Deleted ' : 'Saved ') + esc(v.name), 'Couples see it now.'); if (cur === 'cat') drawCat();
};
const loadVendors = async () => { V.vendors = (await A2.call('/vendors')).vendors; if (cur === 'cat' && CT.tab === 'vds' && !$('#modal').classList.contains('on')) drawCat(); };
const editVendor = (v) => {
  const isNew = !v, base = v || { id: 'v-' + Date.now().toString(36), name: '', phone: '', place: '', note: '', price: '', tag: '', services: [], photos: [], hidden: false }, has = new Set(base.services);
  const custom = isNew || !V.defaultVendors.some(x => x.id === base.id);
  const body = `<div class="two">${fld('Name', inp('name', base.name, 'Like “Studio 9”'))}${fld('Phone (only you see this)', inp('phone', base.phone, 'Two numbers: put / between them', 'tel'))}</div>
  <div class="two">${fld('Place', inp('place', base.place, 'Like “Thanjavur”'))}${fld('Small label', inp('tag', base.tag, 'Like “Top pick”. Can be empty'))}</div>
  ${fld('About them (couples and Vivaha AI read this)', area('note', base.note, 2, 'What they are good at'))}
  ${fld('Starting price (shown on the card)', inp('price', base.price, 'Empty = price by quotation'), 'Vivaha AI never writes prices in the chat')}
  <div class="fld"><span>What they do</span>${V.groups.map(g => { const l = V.allServices.filter(s => s.group === g.id), n = l.filter(s => has.has(s.id)).length; return `<details class="vsg"${n ? ' open' : ''}><summary>${esc(g.name)}${n ? ` · ${n}` : ''}</summary><div class="dpick">${l.map(s => `<label class="dp"><input type="checkbox" data-vs="${s.id}"${has.has(s.id) ? ' checked' : ''}>${esc(s.name)}</label>`).join('')}</div></details>`; }).join('')}</div>`;
  editor(isNew ? 'New vendor' : 'Edit vendor', base, 'vendor', body, o => {
    if (!o.name) { notify('Name needed', 'Give the vendor a name'); return false; }
    saveVendor({ ...base, ...o, services: $$('#mbox [data-vs]').filter(x => x.checked).map(x => x.dataset.vs) });
  }, custom && !isNew ? () => saveVendor(base, true) : null);
};

const editFn = (f) => {
  const isNew = !f;
  if (isNew) f = { id: 'fn-' + Date.now().toString(36), name: '', sub: '', tag: '', desc: '', motif: 'lotus', tip: '', when: '', decor: [], photos: [], hidden: false, order: V.allFunctions.length, custom: true };
  const dec = V.allServices.filter(s => s.ours);
  const body = `<div class="two">${fld('Name', inp('name', f.name, 'Like “Haldi”'))}${fld('Also called', inp('sub', f.sub, 'Short English name'))}</div>
  ${fld('Tag', inp('tag', f.tag, 'Modern, Optional… (can be empty)'))}
  ${fld('What happens?', area('desc', f.desc, 3))}
  ${fld('When', inp('when', f.when, 'Like “2 days before the wedding”'))}
  ${fld('Good to know', area('tip', f.tip, 2))}
  <label class="fld"><span>Our decor for this function</span><div class="dpick">${dec.map(s => `<label class="dp"><input type="checkbox" data-dec="${s.id}"${(f.decor || []).includes(s.id) ? ' checked' : ''}>${esc(s.name)}</label>`).join('')}</div></label>`;
  editor(isNew ? 'New function' : 'Edit function', f, 'func', body, o => {
    if (!o.name) { notify('Name needed', 'Give the function a name'); return false; }
    const picked = $$('#mbox [data-dec]').filter(x => x.checked).map(x => x.dataset.dec);
    Object.assign(f, { name: o.name, sub: o.sub, tag: o.tag, desc: o.desc, when: o.when, tip: o.tip, decor: picked, hidden: o.hidden, photos: o.photos });
    if (isNew) V.allFunctions.push(f);
    persist((isNew ? 'Added ' : 'Saved ') + f.name);
  }, isNew ? null : () => { V.allFunctions.splice(V.allFunctions.indexOf(f), 1); persist('Deleted ' + f.name); });
};

/* ---------- whispers ---------- */
R.whis = () => {
  const p = $('[data-p=whis]'), max = (V.whispers[0] || [0, 0, 1])[2] || 1;
  p.innerHTML = `<div class="hello" style="margin-bottom:16px"><div><h3>This week’s worries</h3><p>Anonymous questions couples asked, grouped by topic. Never linked to a couple. Perfect ideas for your next reel.</p></div></div>
  ${V.whispers.map((w, i) => `<div class="wh" style="--i:${i}"><span class="c">${w[2]}</span><div class="q"><b>“${w[0]}”</b><small>${w[1]}</small></div><div class="meter"><i data-w="${w[2] / max * 100}"></i></div><button class="btn sm" data-r="${i}">Make a reel idea</button></div>`).join('')}<div id="reel"></div>`;
  setTimeout(() => $$('.meter i', p).forEach(i => i.style.width = i.dataset.w + '%'), 150);
  p.onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; const w = V.whispers[+b.dataset.r]; $('#reel').innerHTML = `<div class="reel"><h4>Reel idea: “${w[0]}”</h4><ol><li>Hook (2s): “${w[2]} brides asked us this week…”</li><li>Show a before and after of a real setup of ours</li><li>Give the honest answer in one line</li><li>End: “Ask Vivaha AI anything, anonymously ♡”</li></ol></div>`; $('#reel').scrollIntoView({ behavior: 'smooth' }); };
};

/* ---------- command bar ---------- */
const CMDS = [['star', 'Show hot leads', () => { filt = 'Hot'; show('inbox'); $$('.ifilters .chip').forEach(c => c.classList.toggle('on', c.dataset.f === 'Hot')); drawRows(); }], ['chat', 'Open Priya’s chat', () => openLead('priya')], ['calendar', 'Go to calendar', () => show('cal')], ['tasks', 'Remind me to call Arun tomorrow 10am', () => { tasks.unshift({ t: 'Call Arun', due: 'Tomorrow · 10AM', tag: 'You', g: 'Tomorrow', done: false }); updCounts(true); notify('✓ Reminder set', 'Call Arun · tomorrow 10 AM', () => show('tasks')); }], ['whisper', 'What are couples worried about?', () => show('whis')], ['grid', 'Edit plate decor price', () => { CT.tab = 'svc'; show('cat'); editSvc(V.allServices.find(x => x.name.startsWith('Plate decor'))); }]];
/* on live the list is made from the real couples, not the demo ones */
const liveCmds = () => [CMDS[0], ...leads.slice(0, 5).map(l => ['chat', 'Open ' + l.name + '’s chat', () => openLead(l.id)]), CMDS[2], ['tasks', 'See my reminders', () => show('tasks')], ['grid', 'Edit prices and services', () => { CT.tab = 'svc'; show('cat'); }]];
const CMDS0 = CMDS;
const openCmd = () => { const CMDS = LIVE ? liveCmds() : CMDS0; const m = $('#modal'), b = $('#mbox'); b.className = 'mbox'; b.innerHTML = `<input id="cin" placeholder="Ask or do anything…" autocomplete="off"><div class="sg" id="csg"></div>`; m.classList.add('on'); const draw = (q = '') => { const l = CMDS.filter(c => c[1].toLowerCase().includes(q.toLowerCase())); $('#csg').innerHTML = (l.length ? l : [['↵', `Do: “${esc(q)}”`, null]]).map((c, i) => `<button class="${i === 0 ? 'sel' : ''}" data-c="${CMDS.indexOf(c)}">${ICONS[c[0]] ? ic(c[0]) : '<span>' + c[0] + '</span>'}${c[1]}<small>${i === 0 ? 'Enter' : ''}</small></button>`).join(''); }; draw(); const run = (i) => { m.classList.remove('on'); if (i >= 0) CMDS[i][2](); else { const v = $('#cin').value; if (/remind|call|task/i.test(v)) { show('tasks'); $('#tnew').value = v; $('#tgo').click(); } else notify('Not sure what to do with that', LIVE ? 'Try a couple’s name, or “call Arun friday 5pm”' : 'Prototype: the real app understands plain words'); } }; setTimeout(() => $('#cin').focus(), 50); $('#cin').oninput = e => draw(e.target.value); $('#cin').onkeydown = e => { if (e.key === 'Enter') run(+$('#csg button').dataset.c); if (e.key === 'Escape') m.classList.remove('on'); }; $('#csg').onclick = e => { const x = e.target.closest('button'); if (x) run(+x.dataset.c); }; };
$('#cmdOpen').onclick = openCmd;
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmd(); } if (e.key === 'Escape') $('#modal').classList.remove('on'); });

/* ---------- live feed: couples chatting right now ---------- */
let fi = 0;
const live = () => { if (LIVE) return; const [id, who, txt, note] = V.liveFeed[fi++ % V.liveFeed.length]; const l = leads.find(x => x.id === id); l.chat.push([who, txt]); l.last = txt; l.time = 'now'; if (!(cur === 'inbox' && sel === id)) l.unread++; alerts.unshift({ a: [note[0], note.slice(2), '“' + txt + '”', 'now', note[0] === '!' ? 'red' : 'gold'], read: false }); updCounts(true); notify(note, '“' + txt + '”', () => openLead(id));
  if (cur === 'inbox') { drawRows(id); if (sel === id) { drawThread(); if (l.ai) setTimeout(() => { l.chat.push(['a', 'Lovely question! Let me show you some ideas ✿']); if (sel === id && cur === 'inbox') drawThread(); }, 1600); } } if (cur === 'alerts') R.alerts(); };
setTimeout(() => { live(); setInterval(live, 16000); }, 6000);

/* ================= live backend ================= */
const A2 = { call: (path, opt) => API.admin(path, opt).catch(e => { if (e.status === 401) askKey(true); throw e; }), patch: (id, body) => API.admin('/leads/' + id, { method: 'PATCH', body }).catch(() => {}) };
const waLink = (phone, text) => 'https://wa.me/' + String(phone).replace(/\D/g, '').replace(/^(\d{10})$/, '91$1') + '?text=' + encodeURIComponent(text);
const ago = (iso) => { const s = (Date.now() - Date.parse(iso)) / 1000; return s < 60 ? 'now' : s < 3600 ? Math.floor(s / 60) + 'm' : s < 86400 ? Math.floor(s / 3600) + 'h' : Math.floor(s / 86400) + 'd'; };
const TAG = { new: 'New', warm: 'Warm', hot: 'Hot', needs: 'Needs you', booked: 'Booked', won: 'Booked', lost: 'Lost' };
const istDay = (ms) => new Date(ms + 330 * 6e4).toISOString().slice(0, 10); // India date of a moment
const perDay = () => { const out = []; for (let k = 6; k >= 0; k--) { const ms = Date.now() - k * 864e5, iso = istDay(ms); out.push([new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }), leads.filter(l => l.created && istDay(Date.parse(l.created)) === iso).length]); } return out; };
const mapLead = (l, old) => ({ id: l.id, name: l.name || 'Couple ' + l.id.slice(-4).toUpperCase(), last: l.last_text || 'Saved ideas', status: l.status, tag: TAG[l.status] || l.status, time: ago(l.updated_at), date: l.wedding_date || (l.profile && l.profile.month ? 'Around ' + l.profile.month : 'Not set'), hall: l.hall || 'Not set', guests: l.guests || '–', budget: l.budget || '–', decides: (l.profile && l.profile.decides) || '–', source: (l.profile && l.profile.source) || 'Vivaha app', plan: ((l.plan && l.plan.items) || []).map(i => [i.name, V.fmtPrice(+(+i.lo).toFixed(1), +(+i.hi).toFixed(1))]), memory: l.memory || 'Nothing remembered yet', requests: l.requests || [], deal: l.deal || {}, contact: (l.profile && l.profile.contact) || null, facts: (() => { const f = l.facts || {}; return [f.likes && f.likes.length && 'Loves: ' + f.likes.join(', '), f.avoid && f.avoid.length && 'Doesn’t want: ' + f.avoid.join(', '), f.functions && f.functions.length && 'Functions: ' + f.functions.join(', '), f.decides && 'Decides: ' + f.decides].filter(Boolean).join(' · '); })(), unread: l.unread, ai: !!l.ai, phone: l.phone, lang: l.lang, followed: l.followed_at, created: l.created_at, chat: old ? old.chat : [], all: old ? old.all : [], got: old ? old.got : false, more: old ? old.more : false, fetching: old ? old.fetching : false, _loaded: old ? old._loaded && old.updated === l.updated_at : false, updated: l.updated_at });
const ROLE = { couple: 'c', ai: 'a', team: 'y', event: 'ev', tap: 'tap', auto: 'auto' };
const toChat = (list) => list.map(m => [ROLE[m.role] || 'ev', m.text, m.data && m.data.rating]);
const lead = (l) => leads.find(x => x.id === l.id) || l; // the list refresh swaps lead objects while a chat is on its way
const loadThread = async (l) => { const d = await A2.call('/leads/' + l.id), c = lead(l), n = d.messages, was = c.all || [];
  const old = n.length && was.length && was[was.length - 1].id >= n[0].id ? was.filter(m => m.id < n[0].id) : []; // older pages already opened stay, unless there would be a gap
  if (!old.length) c.more = !!d.more;
  c.all = old.concat(n); c.chat = toChat(c.all); c.got = true; c.err = false; c.ai = !!d.lead.ai; };
const openThread = (l) => { l._loaded = true; return loadThread(l).catch(() => { const c = lead(l); c._loaded = false; c.err = !c.got; }).then(() => { if (sel === l.id && cur === 'inbox') drawThread(); }); };
const loadOlder = async (l) => { if (l.fetching) return; const from = l.all[0].id; l.fetching = true; drawThread();
  try { const d = await A2.call(`/leads/${l.id}?before=${from}`), c = lead(l); if (c.all[0].id === from) { c.all = d.messages.concat(c.all); c.chat = toChat(d.messages).concat(c.chat); c.more = !!d.more; } }
  catch (e) { notify('Could not load older messages', 'Please tap the button again'); }
  lead(l).fetching = false; if (sel === l.id) drawThread('older'); };
let firstLoad = true;
/* a soft two-note chime for a new booking or a real-person request (browsers allow sound after the first tap on the page) */
let AC = null; addEventListener('pointerdown', () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) {} }, { once: true });
const chime = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime; [[880, 0], [1318.5, .16]].forEach(([f, d]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.18, t + d + .02); g.gain.exponentialRampToValueAtTime(.001, t + d + .6); o.connect(g).connect(AC.destination); o.start(t + d); o.stop(t + d + .65); }); } catch (e) {} };
const loadLeads = async () => {
  const d = cleanAll(await A2.call('/leads')), before = new Map(leads.map(l => [l.id, l]));
  const next = d.leads.map(l => mapLead(l, before.get(l.id)));
  if (!firstLoad) next.forEach(l => { const o = before.get(l.id);
    if (o && o.phone && l.phone && o.phone !== l.phone) { // new number: forget every copy of the old one
      l.all = []; alerts.forEach(x => { x.a = x.a.map(t => String(t).replaceAll(o.phone, l.phone)); }); loadReminders().catch(() => {}); }
    if (!o) { if (l.status === 'needs' || l.status === 'booked') chime(); alerts.unshift({ a: ['+', 'New couple: ' + l.name, l.last, 'now', 'gold'], read: false }); notify('✿ New couple', l.name + ': “' + l.last + '”', () => openLead(l.id)); }
    else if (o.updated !== l.updated && l.last !== o.last && !l.last.startsWith('You:')) { const k = l.status === 'needs' && (o.status !== 'needs' || /^(Quotation request|Said YES)/.test(l.last)) ? '!' : '♥'; if (k === '!') chime(); alerts.unshift({ a: [k, (/^Quotation request/.test(l.last) ? l.name + ' wants a quotation' : /^Said YES/.test(l.last) ? l.name + ' said YES' : k === '!' ? l.name + ' wants to talk to you' : l.name + ' wrote'), '“' + l.last + '”', 'now', k === '!' ? 'red' : 'gold'], read: false }); notify(/^Quotation request/.test(l.last) ? '! ' + l.name + ' wants a quotation' : /^Said YES/.test(l.last) ? '✓ ' + l.name + ' said YES' : k === '!' ? '! ' + l.name + ' wants a person' : '♥ ' + l.name, '“' + l.last + '”', () => openLead(l.id)); }
    if (o && o.status !== 'booked' && l.status === 'booked') { chime(); alerts.unshift({ a: ['✓', l.name + ' booked a meeting', 'Check your calendar', 'now', 'gold'], read: false }); notify('✓ ' + l.name + ' booked a meeting', 'Tap to open', () => show('cal')); loadMeetings(); loadReminders(); }
  });
  firstLoad = false;
  leads.splice(0, leads.length, ...next);
  if (!leads.find(l => l.id === sel)) sel = leads[0] ? leads[0].id : null;
  const open = leads.find(l => l.id === sel); if (open && cur === 'inbox' && !open._loaded) await openThread(open);
  updCounts(true); if (cur === 'inbox') { drawRows(); drawThread(); drawProf(); } else if (cur === 'brief' || cur === 'close' || cur === 'leads' || cur === 'alerts') R[cur]();
};
const loadMeetings = async () => { const d = cleanAll(await A2.call('/meetings')), CD = calDays(0, 400); meetings.splice(0, meetings.length, ...d.meetings.filter(m => m.status === 'booked').map(m => ({ id: m.id, d: CD.findIndex(x => x.iso === m.day), h: hourOf(m.time), len: 1, who: m.who, kind: /video/i.test(m.place) ? 'video' : /studio/i.test(m.place) ? 'studio' : 'site', place: m.place, time: m.time, lead: m.lead_id, day: m.day })).filter(m => m.d >= 0)); if (cur === 'cal' || cur === 'brief') R[cur](); };
const dueGroup = (iso) => { const d = new Date(iso), t = new Date(); t.setHours(0, 0, 0, 0); const k = Math.floor((d - t) / 864e5); return k < 0 ? 'Overdue' : k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : k < 7 ? 'This week' : 'Later'; };
const dueText = (iso) => new Date(iso).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const loadReminders = async () => { const d = cleanAll(await A2.call('/reminders')); tasks.splice(0, tasks.length, ...d.reminders.map(r => ({ id: r.id, t: r.title, due: dueText(r.due_at), g: r.done ? 'Done' : dueGroup(r.due_at), tag: r.kind === 'whatsapp' ? 'WhatsApp' : r.lead_name ? r.lead_name : 'You', done: !!r.done, kind: r.kind, phone: r.to_phone, msg: r.message, lead: r.lead_id, sent: r.sent_at }))); updCounts(true); if (cur === 'tasks' || cur === 'brief') R[cur](); };
const loadWhispers = async () => { A2.call('/weak').then(d => { weak = d.weak; if (cur === 'brief') R.brief(); }).catch(() => {}); const d = cleanAll(await A2.call('/whispers')), m = new Map(); d.whispers.forEach(w => { const k = w.text.toLowerCase().replace(/[^a-z0-9஀-௿ ]/g, '').trim(); const e = m.get(k) || [w.text, '', 0]; e[2]++; e[1] = 'last asked ' + ago(w.created_at) + ' ago'; m.set(k, e); }); V.whispers.splice(0, V.whispers.length, ...[...m.values()].sort((a, b) => b[2] - a[2])); if (cur === 'whis' || cur === 'brief') R[cur](); };
/* "call Arun friday 5pm" -> next Friday 5 PM. No day = today, or tomorrow if that time has passed */
const readWhen = (v, tm) => { const d = new Date(), W = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], wd = v.match(/\b(?:on |next )?(sun|mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?)(?:day)?\b/i);
  d.setHours(tm[1] ? +tm[1] % 12 + (/pm/i.test(tm[3]) ? 12 : 0) : 10, tm[2] ? +tm[2] : 0, 0, 0);
  if (/tomorrow/i.test(v)) d.setDate(d.getDate() + 1); else if (wd) { let k = (W.indexOf(wd[1].slice(0, 3).toLowerCase()) - d.getDay() + 7) % 7; if (!k && d < new Date()) k = 7; d.setDate(d.getDate() + k); } else if (d < new Date()) d.setDate(d.getDate() + 1);
  const title = v.replace(/^remind me to /i, '').replace(/\b(tomorrow|today)\b/ig, '').replace(wd ? wd[0] : '§', '').replace(tm[0] || '§', '').replace(/\b(at|on)\s*$/i, '').replace(/\s+/g, ' ').trim().replace(/^./, c => c.toUpperCase());
  return { d, title: title || v }; };
const liveTasks = (p) => {
  const G = ['Overdue', 'Today', 'Tomorrow', 'This week', 'Later', 'Done'];
  p.innerHTML = `<div class="tadd"><input id="tnew" placeholder="Type: “call Arun tomorrow 10am” and press Enter"><button class="btn red" id="tgo">Add</button></div>
  <p class="chint" style="margin:-4px 0 12px">WhatsApp reminders are not sent automatically. Tap <b>Send on WhatsApp</b> and the message opens ready to send from your phone.</p>
  ${G.map(g => { const ts = tasks.filter(t => t.g === g); return ts.length ? `<div class="tgrp">${g}</div>${ts.map((t, i) => `<div class="tk${t.done ? ' done' : ''}" data-id="${t.id}" style="animation-delay:${i * 40}ms"><span class="bx">${ic('check')}</span><div><b>${esc(t.t)}</b><small>${t.due}${t.kind === 'whatsapp' ? ' · ' + esc(t.phone || 'no number') : ''}</small>${t.kind === 'whatsapp' && t.msg ? `<small class="wamsg">“${esc(t.msg)}”</small>` : ''}</div>${t.kind === 'whatsapp' && !t.done ? `<button class="btn sm wa" data-wa="${t.id}">${ic('wa')} Send on WhatsApp</button>` : `<span class="tg">${esc(t.tag)}</span>`}</div>`).join('')}` : ''; }).join('') || '<p class="empty">No reminders yet. Bookings add them for you, or type one above.</p>'}`;
  p.onclick = e => {
    const w = e.target.closest('[data-wa]'); if (w) { const t = tasks.find(x => x.id === w.dataset.wa); if (!t.phone) return notify('No number', 'This couple has not shared a WhatsApp number'); window.open(waLink(t.phone, t.msg), '_blank'); t.done = true; A2.call('/reminders/' + t.id, { method: 'PATCH', body: { sent: true } }).then(loadReminders); notify('✓ Marked as sent', t.t); return; }
    const k = e.target.closest('.tk[data-id]'); if (k) { const t = tasks.find(x => x.id === k.dataset.id); t.done = !t.done; k.classList.toggle('done'); A2.call('/reminders/' + t.id, { method: 'PATCH', body: { done: t.done } }).then(loadReminders); updCounts(true); }
  };
  const add = () => { const v = $('#tnew').value.trim(); if (!v) return; const tm = (v.match(/(\d{1,2})(?::(\d\d))?\s?(am|pm)/i) || []); const { d, title } = readWhen(v, tm);
    $('#tnew').value = ''; A2.call('/reminders', { method: 'POST', body: { title, due_at: d.toISOString() } }).then(() => { loadReminders(); notify('✓ Got it', 'I’ll remind you ' + dueText(d.toISOString())); }); };
  $('#tgo').onclick = add; $('#tnew').onkeydown = e => { if (e.key === 'Enter') add(); };
};
const cloudUpload = async (file, type = 'image') => {
  const sg = await A2.call('/upload-sign', { method: 'POST', body: {} });
  const fd = new FormData(); fd.append('file', file); fd.append('api_key', sg.apiKey); fd.append('timestamp', sg.timestamp); fd.append('folder', sg.folder); fd.append('signature', sg.signature);
  const r = await fetch(`https://api.cloudinary.com/v1_1/${sg.cloudName}/${type}/upload`, { method: 'POST', body: fd }); const d = await r.json();
  if (!r.ok) throw new Error(d.error ? d.error.message : 'upload failed');
  if (type === 'video') return d.secure_url.replace('/upload/', '/upload/c_limit,q_auto:eco,vc_h264,w_480/').replace(/\.\w+$/, '.mp4');
  return d.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_900/');
};
const askKey = (again) => new Promise(res => { const m = $('#modal'), b = $('#mbox'); b.className = 'mbox form'; b.innerHTML = `<h3>Owner key</h3><p style="color:var(--mute);font-size:14px;margin-bottom:12px">${again ? 'That key did not work. ' : ''}Type the admin passcode you set as ADMIN_KEY. This browser remembers it.</p><input id="okey" type="password" autocomplete="current-password" placeholder="Owner key"><button class="btn red full" id="okgo" style="margin-top:6px">Open admin</button>`; m.classList.add('on'); m.dataset.lock = 1; const go = async () => { const k = $('#okey').value.trim(); if (!k) return; API.setKey(k); try { await API.admin('/check'); delete m.dataset.lock; m.classList.remove('on'); res(true); } catch (e) { b.querySelector('p').textContent = e.status === 429 ? e.message : 'That key did not work. Try again.'; } }; $('#okgo').onclick = go; $('#okey').onkeydown = e => { if (e.key === 'Enter') go(); }; setTimeout(() => $('#okey').focus(), 50); });
const goLive = async () => {
  LIVE = true;
  leads.length = 0; tasks.length = 0; meetings.length = 0; alerts.length = 0; V.whispers.length = 0;
  const sub = document.querySelector('.brand small'); if (sub) sub.textContent = 'Owner admin · live';
  try { await API.admin('/check'); } catch (e) { await askKey(!!API.key); }
  if (API.noCatalogue) { /* only when the server says it has none: a failed load must never overwrite the owner's photos */ await A2.call('/catalogue', { method: 'PUT', body: V.exportData() }).catch(() => {}); API.serverCatalogue = true; }
  await Promise.all([loadLeads(), loadMeetings(), loadReminders(), loadWhispers(), loadVendors(), loadNewMahals()]).catch(e => notify('Could not load', e.message));
  if (!V.whispers.length) { $$('[data-v=whis]').forEach(x => x.style.display = 'none'); if (cur === 'whis') show('brief'); } // couples can't ask anonymously right now
  if (cur) R[cur]();
  if (window.Notification && Notification.permission === 'default') setTimeout(() => notify('Turn on alerts?', 'Tap here to get an alert for every new request, even when the admin is closed.', () => pushOn()), 2500); else pushOn(true);
  setInterval(() => { loadLeads().catch(() => {}); if (cur === 'inbox') { const l = leads.find(x => x.id === sel); if (l && !l.ai) loadThread(l).then(() => drawThread()).catch(() => {}); } }, 10000);
  setInterval(() => { loadReminders().catch(() => {}); loadMeetings().catch(() => {}); loadWhispers().catch(() => {}); }, 60000);
};
/* alerts on this device even when the admin is closed. quiet = only refresh, never ask */
const pushOn = async (quiet) => { try {
  if (!LIVE || !window.Notification) return; if ((quiet ? Notification.permission : await Notification.requestPermission()) !== 'granted' || !navigator.serviceWorker || !window.PushManager) return;
  await navigator.serviceWorker.register('admin-sw.js'); const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription(); if (!sub) { const { key } = await A2.call('/push'); sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); }
  await A2.call('/push', { method: 'POST', body: { endpoint: sub.endpoint } }); if (!quiet) notify('✓ Alerts are on', 'You can send a test from the Alerts page');
} catch (e) { if (!quiet) notify('Alerts did not turn on', 'This browser refused. Try Chrome on your phone'); } };
API.ready.then(on => { if (on) goLive(); });

updCounts();
show((location.hash.slice(1) && R[location.hash.slice(1)]) ? location.hash.slice(1) : 'brief');
})();
