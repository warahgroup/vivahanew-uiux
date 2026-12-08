/* Vivaha admin prototype: no login, no server. Everything is mock and lives in memory. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL = { hot: '#a3122a', warm: '#c9a24a', new: '#3557a6', booked: '#0e5a4f', needs: '#c8213f', won: '#0e5a4f' };
const ini = n => n.replace(/[^A-Za-z]/g, ' ').trim()[0] || '?';
const leads = V.leads.map(l => ({ ...l, chat: (V.chats[l.id] || []).slice(), ai: true }));
const tasks = V.tasks.map(t => ({ ...t, done: false }));
const meetings = V.meetings.slice();
const alerts = V.alerts.map(a => ({ a, read: false }));
const cat = V.services.filter(s => s.sivam).map(s => ({ ...s, on: true }));

$$('[data-ic]').forEach(e => e.innerHTML = ic(e.dataset.ic));
$$('[data-theme-btn]').forEach(b => b.innerHTML = themeIcon());
const VIEWS = [
  ['brief', 'today', 'Today'], ['inbox', 'inbox', 'Inbox'], ['leads', 'leads', 'Leads'], ['cal', 'calendar', 'Calendar'],
  ['tasks', 'tasks', 'Tasks'], ['alerts', 'bell', 'Alerts'], ['cat', 'grid', 'Catalogue'], ['whis', 'whisper', 'Whispers']
];
const counts = () => ({ inbox: leads.reduce((a, l) => a + l.unread, 0), leads: leads.length, tasks: tasks.filter(t => !t.done).length, alerts: alerts.filter(a => !a.read).length });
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
const notify = (t, s, go) => { const n = el(`<div class="nt"><b>${t}</b><small>${s || 'just now'}</small></div>`); $('#ntf').prepend(n); n.onclick = () => { go && go(); n.remove(); }; setTimeout(() => { n.classList.add('out'); setTimeout(() => n.remove(), 450); }, 5200); const b = $('#bell'); b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); };
const countUp = (node, to, pre = '') => { if (reduce) { node.textContent = pre + to; return; } const t0 = performance.now(); const st = x => { const q = Math.min(1, (x - t0) / 900); node.textContent = pre + Math.round(to * (1 - Math.pow(1 - q, 3))).toLocaleString('en-IN'); if (q < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); };

const R = {};
/* ---------- today ---------- */
R.brief = () => {
  const p = $('[data-p=brief]'), h = new Date().getHours();
  p.innerHTML = `<div class="hello"><div class="sun">${art('lotus')}</div><div><h3>${h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'}, Sivam ✿</h3><p>2 meetings today, ${tasks.filter(t => !t.done).length} tasks, 1 quote to send. Priya &amp; Karthik turned hot last night.</p></div></div>
  <div class="stats">${[['New leads this week', 21, '+6 vs last week'], ['Hot leads', leads.filter(l => l.status === 'hot' || l.status === 'needs').length, 'asked price 2×+'], ['Meetings this week', meetings.length, '2 today'], ['Booked this month', 145000, '₹ confirmed']].map((s, i) => `<div class="stat" style="--i:${i}"><small>${s[0]}</small><b data-c="${s[1]}" data-p="${i === 3 ? '₹' : ''}">0</b><span>${s[2]}</span></div>`).join('')}</div>
  <div class="cols"><div>
    <div class="box"><h4>Today’s meetings <small>tap to open</small></h4>${[['11:00', 'Priya & Karthik', 'Studio · bring jasmine samples', 'priya'], ['4:00', 'Meena’s family', 'At Meenakshi Grand · site visit', 'meena']].map(m => `<div class="mrow" data-open="${m[3]}"><span class="t">${m[0]}</span><div><b>${m[1]}</b><small>${m[2]}</small></div></div>`).join('')}</div>
    <div class="box"><h4>Leads per day <small>last 7 days</small></h4><div class="bars">${[['Tue', 3], ['Wed', 5], ['Thu', 2], ['Fri', 6], ['Sat', 9], ['Sun', 7], ['Mon', 4]].map(d => `<div><em>${d[1]}</em><i data-h="${d[1] * 11}"></i><small>${d[0]}</small></div>`).join('')}</div></div>
  </div><div>
    <div class="box"><h4>Needs you now</h4>${leads.filter(l => ['needs', 'hot'].includes(l.status)).map(l => `<div class="mrow" data-open="${l.id}"><span class="av" style="background:${COL[l.status]};width:36px;height:36px;font-size:17px">${ini(l.name)}</span><div><b>${l.name}</b><small>${esc(l.last)}</small></div></div>`).join('')}</div>
    <div class="box"><h4>This week’s worries <small>anonymous</small></h4>${V.whispers.slice(0, 3).map(w => `<div class="mrow" data-go="whis"><span class="t" style="width:34px">${w[2]}</span><div><b>${w[0]}</b><small>${w[1]}</small></div></div>`).join('')}</div>
  </div></div>`;
  $$('[data-c]', p).forEach(n => countUp(n, +n.dataset.c, n.dataset.p));
  setTimeout(() => $$('.bars i', p).forEach(i => i.style.height = i.dataset.h + '%'), 150);
  p.onclick = e => { const o = e.target.closest('[data-open]'); if (o) openLead(o.dataset.open); const g = e.target.closest('[data-go]'); if (g) show(g.dataset.go); };
};

/* ---------- inbox ---------- */
let sel = 'priya', filt = 'All';
const openLead = (id) => { sel = id; show('inbox'); $('.inbox')?.classList.add('open'); };
R.inbox = () => {
  const p = $('[data-p=inbox]');
  if (!p.dataset.init) {
    p.dataset.init = 1;
    p.innerHTML = `<div class="inbox"><div class="ilist"><div class="ifilters">${['All', 'Hot', 'Needs you', 'Booked', 'New'].map(f => `<button class="chip${f === filt ? ' on' : ''}" data-f="${f}">${f}</button>`).join('')}</div><div id="lrows"></div></div><div class="thread" id="thread"></div><aside class="prof" id="prof"></aside></div>`;
    p.querySelector('.ifilters').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; filt = b.dataset.f; $$('.ifilters .chip').forEach(c => c.classList.toggle('on', c === b)); drawRows(); };
    $('#lrows').onclick = e => { const r = e.target.closest('.lrow'); if (r) { sel = r.dataset.id; drawRows(); drawThread(); drawProf(); p.querySelector('.inbox').classList.add('open'); } };
  }
  drawRows(); drawThread(); drawProf();
};
const fmatch = l => filt === 'All' || (filt === 'Hot' && l.status === 'hot') || (filt === 'Needs you' && l.status === 'needs') || (filt === 'Booked' && l.status === 'booked') || (filt === 'New' && l.status === 'new');
const drawRows = (flash) => { const lr = $('#lrows'); if (!lr) return; lr.innerHTML = leads.filter(fmatch).map(l => `<button class="lrow${l.id === sel ? ' on' : ''}${flash === l.id ? ' flash' : ''}" data-id="${l.id}"><span class="av" style="background:${COL[l.status]}">${ini(l.name)}</span><span class="lt"><b>${l.name}<small>${l.time}</small></b><p>${esc(l.last)}</p><span class="pill p-${l.status}">${l.tag}</span></span>${l.unread && l.id !== sel ? `<span class="un">${l.unread}</span>` : ''}</button>`).join(''); };
const bubble = ([t, x]) => t === 'c' ? `<div class="msg c">${esc(x)}</div>` : t === 'a' ? `<div class="msg a"><span class="who">Vivaha AI</span>${esc(x)}</div>` : t === 'y' ? `<div class="msg y"><span class="who">You · Sivam team</span>${esc(x)}</div>` : t === 'sg' ? `<div class="sugg">✦ ${esc(x)} <button class="btn sm" data-act="meet">Offer meeting</button></div>` : `<div class="event">${esc(x)}</div>`;
const drawThread = () => {
  const l = leads.find(x => x.id === sel), t = $('#thread'); if (!t || !l) return; l.unread = 0; updCounts();
  t.innerHTML = `<div class="thead"><button class="iconb" data-act="back" style="display:none">${ic('back')}</button><span class="av" style="background:${COL[l.status]}">${ini(l.name)}</span><b>${l.name}</b>${l.ai ? '<button class="btn sm red" data-act="take">Take over chat</button>' : ''}<button class="btn sm ghost" data-act="wa">WhatsApp</button><button class="btn sm ghost" data-act="quote">Send quote</button></div>
  ${l.ai ? '' : `<div class="banner">You’re live in ${l.name.split(' ')[0]}’s chat as “Sivam team”. The AI is paused.<button data-act="back2ai">Hand back to AI</button></div>`}
  <div class="tmsgs" id="tmsgs">${l.chat.map(bubble).join('')}</div>
  <div class="saved">${['Happy to help! 🌸', 'We have real samples at the studio this Saturday.', 'Shall I book you a slot?', 'Our quote is on its way ✨'].map(s => `<button class="chip" data-saved>${s}</button>`).join('')}</div>
  <div class="tcomp"><input id="tin" placeholder="${l.ai ? 'Reply as Sivam team, or let the AI continue…' : 'Type as Sivam team…'}"><button class="send" data-act="send">${ic('send')}</button></div>`;
  if (matchMedia('(max-width:760px)').matches) t.querySelector('[data-act=back]').style.display = 'grid';
  const m = $('#tmsgs'); m.scrollTop = m.scrollHeight;
  t.onclick = e => { const a = e.target.closest('[data-act]')?.dataset.act; const s = e.target.closest('[data-saved]'); if (s) { $('#tin').value = s.textContent; $('#tin').focus(); }
    if (a === 'take') { l.ai = false; l.chat.push(['ev', 'You took over the chat · AI paused']); drawThread(); notify('You’re live in ' + l.name + '’s chat', 'The couple sees “Sivam team”'); }
    if (a === 'back2ai') { l.ai = true; l.chat.push(['ev', 'Handed back to AI']); drawThread(); }
    if (a === 'send') sendAdmin(l);
    if (a === 'back') $('.inbox').classList.remove('open');
    if (a === 'wa') notify('Opening WhatsApp…', 'Prototype: nothing is sent');
    if (a === 'quote') { l.chat.push(['ev', 'Quote sent · ' + (l.plan.length ? l.plan.length + ' items' : 'decor') + ' · ₹1,45,000']); drawThread(); notify('Quote sent to ' + l.name, 'You’ll know when they open it'); setTimeout(() => { l.chat.push(['ev', l.name.split(' ')[0] + ' opened your quote']); if (sel === l.id && cur === 'inbox') drawThread(); notify('₹ ' + l.name + ' opened your quote', 'just now'); }, 4000); }
    if (a === 'meet') bookFor(l);
  };
  $('#tin').onkeydown = e => { if (e.key === 'Enter') sendAdmin(l); };
};
const sendAdmin = (l) => { const i = $('#tin'), v = i.value.trim(); if (!v) return; if (l.ai) { l.ai = false; l.chat.push(['ev', 'You took over the chat · AI paused']); } l.chat.push(['y', v]); l.last = 'You: ' + v; drawThread(); drawRows();
  setTimeout(() => { const rep = ['Oh that’s great! 😍', 'Yes Saturday works for us', 'Thank you so much 🙏', 'Can Amma also come?', 'Super, see you then!'][Math.floor(Math.random() * 5)]; l.chat.push(['c', rep]); l.last = rep; if (sel === l.id && cur === 'inbox') drawThread(); drawRows(l.id); }, 1800); };
const drawProf = () => { const l = leads.find(x => x.id === sel), p = $('#prof'); if (!p || !l) return;
  p.innerHTML = `<div style="text-align:center"><span class="av" style="background:${COL[l.status]};width:64px;height:64px;font-size:30px;margin:0 auto 6px">${ini(l.name)}</span><b style="font-family:var(--serif);font-size:22px;color:var(--head)">${l.name}</b><div><span class="pill p-${l.status}">${l.tag}</span></div></div>
  <h5>Lead profile</h5>${[['Date', l.date], ['Mahal', l.hall], ['Guests', l.guests], ['Decor budget', l.budget], ['Decides', l.decides], ['Source', l.source]].map(([a, b]) => `<div class="kv"><span>${a}</span><b style="font-weight:500">${b}</b></div>`).join('')}
  <h5>Decoration plan</h5>${l.plan.length ? l.plan.map(([a, b]) => `<div class="pl"><span>${a}</span><b>${b}</b></div>`).join('') : '<small style="color:var(--mute)">Nothing saved yet</small>'}
  <h5>Memory ✿</h5><div class="memo">${l.memory}</div>
  <div class="pacts"><button class="btn ghost" data-a="task">+ Task</button><button class="btn ghost" data-a="rem">+ Reminder</button><button class="btn red" data-a="meet">Book meeting</button></div>`;
  p.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'task' || a === 'rem') { tasks.unshift({ t: (a === 'task' ? 'Follow up with ' : 'Remind: call ') + l.name, due: 'Tomorrow 10:00 AM', tag: 'You', g: 'Tomorrow', done: false }); updCounts(true); notify('✓ ' + (a === 'task' ? 'Task' : 'Reminder') + ' added', 'Follow up with ' + l.name + ' · tomorrow 10 AM', () => show('tasks')); } if (a === 'meet') bookFor(l); };
};
const bookFor = (l) => form(`Book a meeting with ${l.name}`, [['Day', ['Mon 8', 'Tue 9', 'Wed 10', 'Thu 11', 'Fri 12', 'Sat 13']], ['Time', ['11 AM', '12 PM', '3 PM', '4 PM', '6 PM']], ['Place', ['Studio', 'At the mahal', 'Video call']]], v => {
  const d = ['Mon 8', 'Tue 9', 'Wed 10', 'Thu 11', 'Fri 12', 'Sat 13'].indexOf(v[0]); const hh = { '11 AM': 11, '12 PM': 12, '3 PM': 15, '4 PM': 16, '6 PM': 18 }[v[1]];
  meetings.push({ d, h: hh, len: 1, who: l.name, kind: v[2] === 'Video call' ? 'video' : v[2] === 'Studio' ? 'studio' : 'site' });
  l.status = 'booked'; l.tag = 'Booked'; l.chat.push(['ev', `Meeting booked by you · ${v[0]} Dec, ${v[1]} · ${v[2]} · prep task created`]);
  tasks.unshift({ t: 'Prepare samples for ' + l.name, due: v[0] + ', before ' + v[1], tag: 'From booking', g: 'This week', done: false });
  updCounts(true); if (cur === 'inbox') { drawThread(); drawRows(); drawProf(); }
  notify('✓ Meeting booked with ' + l.name, `${v[0]} · ${v[1]} · ${v[2]}`, () => show('cal'));
});
const form = (title, fields, done) => { const m = $('#modal'), b = $('#mbox'); b.className = 'mbox form'; b.innerHTML = `<h3>${title}</h3>${fields.map(([l, o]) => `<small style="font-size:11px;letter-spacing:1.3px;text-transform:uppercase;color:var(--goldt)">${l}</small><div class="chips" style="margin:6px 0 12px" data-f>${o.map((x, i) => `<button class="chip${i === (o.length > 3 ? 5 % o.length : 0) ? ' on' : ''}">${x}</button>`).join('')}</div>`).join('')}<div style="display:flex;gap:8px"><button class="btn ghost full" data-x>Cancel</button><button class="btn red full" data-ok>Confirm</button></div>`; m.classList.add('on');
  b.onclick = e => { const c = e.target.closest('.chip'); if (c) { c.parentElement.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); c.classList.add('on'); } if (e.target.closest('[data-x]')) m.classList.remove('on'); if (e.target.closest('[data-ok]')) { done($$('[data-f]', b).map(g => g.querySelector('.on').textContent)); m.classList.remove('on'); } }; };
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') e.currentTarget.classList.remove('on'); });

/* ---------- leads board ---------- */
R.leads = () => {
  const cols = [['new', 'New'], ['warm', 'Warm'], ['hot', 'Hot'], ['booked', 'Meeting booked'], ['won', 'Won']];
  const grp = s => s === 'needs' ? 'hot' : s;
  const extra = { new: [['Karthika', 'Reception · Mar'], ['Anonymous', 'Asked about price']], warm: [], hot: [], booked: [['Harish', 'Mon 6 PM · video']], won: [] };
  const p = $('[data-p=leads]');
  p.innerHTML = `<div class="legend">Drag cards between columns. Couples move here on their own as they chat, save and book.</div><div style="overflow-x:auto;padding-bottom:10px"><div class="kan">${cols.map(([id, n]) => { const ls = leads.filter(l => grp(l.status) === id); return `<div class="kcol" data-col="${id}"><h4>${n}<span>${ls.length + extra[id].length}</span></h4>${ls.map((l, i) => `<div class="kc" draggable="true" data-id="${l.id}" style="--i:${i}"><b>${l.name}</b><small>${l.date} · ${l.plan.length} decor items</small><div class="bar"><i style="width:${{ new: 15, warm: 45, hot: 75, needs: 75, booked: 88, won: 100 }[l.status]}%"></i></div></div>`).join('')}${extra[id].map((x, i) => `<div class="kc" draggable="true" style="--i:${i + ls.length}"><b>${x[0]}</b><small>${x[1]}</small></div>`).join('')}</div>`; }).join('')}</div></div>`;
  let drag = null;
  p.ondragstart = e => { drag = e.target.closest('.kc'); drag?.classList.add('drag'); };
  p.ondragend = () => { drag?.classList.remove('drag'); $$('.kcol', p).forEach(c => c.classList.remove('over')); };
  p.ondragover = e => { const c = e.target.closest('.kcol'); if (c) { e.preventDefault(); $$('.kcol', p).forEach(x => x.classList.toggle('over', x === c)); } };
  p.ondrop = e => { const c = e.target.closest('.kcol'); if (!c || !drag) return; e.preventDefault(); c.appendChild(drag); const l = leads.find(x => x.id === drag.dataset.id); if (l) { l.status = c.dataset.col; l.tag = { new: 'New', warm: 'Warm', hot: 'Hot', booked: 'Booked', won: 'Won' }[l.status]; } if (c.dataset.col === 'won') { notify('🎉 Booking won!', (l ? l.name : 'A couple') + ' confirmed'); } setTimeout(R.leads, 300); };
  p.onclick = e => { const k = e.target.closest('.kc[data-id]'); if (k) openLead(k.dataset.id); };
};

/* ---------- calendar ---------- */
R.cal = () => {
  const days = ['Mon 8', 'Tue 9', 'Wed 10', 'Thu 11', 'Fri 12', 'Sat 13'], hours = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
  const free = (d, h) => (h >= 11 && h <= 13) || (h >= 15 && h <= 18 && d !== 2);
  const p = $('[data-p=cal]');
  p.innerHTML = `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px"><b style="font-family:var(--serif);font-size:24px;color:var(--head)">This week</b><span style="flex:1"></span><button class="btn sm ghost" data-hours>Set my free hours</button><button class="btn sm red" data-add>+ Meeting</button></div>
  <div style="overflow-x:auto"><div class="cal"><div class="hd"></div>${days.map((d, i) => `<div class="hd${i === 0 ? ' today' : ''}">${d.split(' ')[0]}<b>${d.split(' ')[1]}</b></div>`).join('')}
  ${hours.map(h => `<div class="hr">${h > 12 ? h - 12 : h} ${h >= 12 ? 'PM' : 'AM'}</div>${days.map((_, d) => { const m = meetings.find(x => x.d === d && x.h === h); return `<div class="cell${free(d, h) ? ' free' : ''}" data-d="${d}" data-h="${h}">${m ? `<div class="ev ${m.kind}" style="height:${m.len * 52 - 6}px"><b>${m.who}</b><small>${{ studio: 'Studio', video: 'Video call', site: 'At the mahal' }[m.kind]}</small></div>` : ''}</div>`; }).join('')}`).join('')}</div></div>
  <div class="legend"><span><i style="background:var(--red)"></i>Studio</span><span><i style="background:var(--gold)"></i>Video call</span><span><i style="background:var(--maroon)"></i>Site visit</span><span><i style="background:repeating-linear-gradient(135deg,#fff 0 3px,rgba(201,162,74,.5) 3px 5px);border:1px solid var(--line)"></i>Free hours couples can pick</span></div>`;
  p.onclick = e => {
    const ev = e.target.closest('.ev'); if (ev) { const l = leads.find(x => ev.textContent.includes(x.name)); if (l) openLead(l.id); else notify(ev.querySelector('b').textContent, ev.querySelector('small').textContent); return; }
    const c = e.target.closest('.cell'); if (c && !c.children.length) form('New meeting', [['Couple', leads.slice(0, 5).map(l => l.name)], ['Place', ['Studio', 'At the mahal', 'Video call']]], v => { meetings.push({ d: +c.dataset.d, h: +c.dataset.h, len: 1, who: v[0], kind: v[1] === 'Video call' ? 'video' : v[1] === 'Studio' ? 'studio' : 'site' }); R.cal(); notify('✓ Meeting added', v[0] + ' · reminder set for the day before'); });
    if (e.target.closest('[data-add]')) bookFor(leads[1]);
    if (e.target.closest('[data-hours]')) form('Your free hours', [['Days', ['Mon–Sat', 'Mon–Fri', 'Every day']], ['Morning', ['11 AM–2 PM', '10 AM–1 PM', 'None']], ['Evening', ['3 PM–7 PM', '4 PM–8 PM', 'None']]], () => notify('✓ Free hours saved', 'Couples can only pick these slots'));
  };
};

/* ---------- tasks ---------- */
R.tasks = () => {
  const p = $('[data-p=tasks]');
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
  <div class="box" style="margin-top:18px"><h4>What you get notified about</h4>${[['!', 'Couple wants a person', 'Instant · push and WhatsApp'], ['★', 'Lead turned hot', 'Instant · push'], ['✓', 'Meeting booked', 'Instant · push and WhatsApp'], ['+', 'New lead', 'Grouped every hour'], ['◷', 'Reminders and tasks due', 'Morning brief at 8 AM'], ['₹', 'Quote opened or confirmed', 'Instant · push']].map(r => `<div class="mrow"><span class="t" style="width:30px">${r[0]}</span><div><b>${r[1]}</b><small>${r[2]}</small></div><span class="tog on" style="margin-left:auto" onclick="this.classList.toggle('on');event.stopPropagation()"></span></div>`).join('')}</div>`;
  $('#allread').onclick = () => { alerts.forEach(a => a.read = true); updCounts(true); R.alerts(); };
  p.querySelectorAll('.al').forEach(a => a.onclick = () => { alerts[+a.dataset.i].read = true; updCounts(); a.classList.add('read'); const n = alerts[+a.dataset.i].a[1]; const l = leads.find(x => n.includes(x.name.split(' ')[0])); if (l) openLead(l.id); });
};

/* ---------- catalogue ---------- */
R.cat = () => {
  const p = $('[data-p=cat]');
  p.innerHTML = `<div class="drop" id="drop">${ic('photo')} <b>Drop your real photos here</b><br><small>They replace the generated gold drawings for couples. (Prototype: nothing uploads.)</small></div>
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-family:var(--serif);font-size:24px;color:var(--head)">${cat.length} decoration items · by Sivam</b><button class="btn sm red" id="csave">Save changes</button></div>
  <div class="catg">${cat.map((s, i) => `<div class="ci" style="--i:${i}"><div class="pic">${art(s.motif)}<span class="ph">${(i * 7) % 13} photos</span></div><div class="cb"><b>${s.name}</b><div class="pr">₹<input value="${Math.round(s.lo * 1000)}" data-i="${i}" data-k="lo"> to ₹<input value="${Math.round(s.hi * 1000)}" data-i="${i}" data-k="hi"><span class="tog${s.on ? ' on' : ''}" data-t="${i}" title="Show to couples"></span></div></div></div>`).join('')}</div>`;
  p.oninput = e => { const i = e.target.dataset.i; if (i) cat[+i][e.target.dataset.k] = +e.target.value / 1000; };
  p.onclick = e => { const t = e.target.closest('[data-t]'); if (t) { t.classList.toggle('on'); cat[+t.dataset.t].on = t.classList.contains('on'); notify(cat[+t.dataset.t].name, t.classList.contains('on') ? 'Visible to couples' : 'Hidden from couples'); } if (e.target.closest('#csave')) notify('✓ Prices saved', 'Couples see the new ranges right away'); if (e.target.closest('#drop')) notify('📸 Photo picker', 'Prototype: pick photos in the real app'); };
};

/* ---------- whispers ---------- */
R.whis = () => {
  const p = $('[data-p=whis]'), max = V.whispers[0][2];
  p.innerHTML = `<div class="hello" style="margin-bottom:16px"><div><h3>This week’s worries</h3><p>Anonymous questions couples asked, grouped by topic. Never linked to a couple. Perfect ideas for your next reel.</p></div></div>
  ${V.whispers.map((w, i) => `<div class="wh" style="--i:${i}"><span class="c">${w[2]}</span><div class="q"><b>“${w[0]}”</b><small>${w[1]}</small></div><div class="meter"><i data-w="${w[2] / max * 100}"></i></div><button class="btn sm" data-r="${i}">Make a reel idea</button></div>`).join('')}<div id="reel"></div>`;
  setTimeout(() => $$('.meter i', p).forEach(i => i.style.width = i.dataset.w + '%'), 150);
  p.onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; const w = V.whispers[+b.dataset.r]; $('#reel').innerHTML = `<div class="reel"><h4>Reel idea: “${w[0]}”</h4><ol><li>Hook (2s): “${w[2]} brides asked us this week…”</li><li>Show a before and after of a real Sivam setup</li><li>Give the honest answer in one line</li><li>End: “Ask Malli anything, anonymously ♡”</li></ol></div>`; $('#reel').scrollIntoView({ behavior: 'smooth' }); };
};

/* ---------- command bar ---------- */
const CMDS = [['star', 'Show hot leads', () => { filt = 'Hot'; show('inbox'); $$('.ifilters .chip').forEach(c => c.classList.toggle('on', c.dataset.f === 'Hot')); drawRows(); }], ['chat', 'Open Priya’s chat', () => openLead('priya')], ['calendar', 'Go to calendar', () => show('cal')], ['tasks', 'Remind me to call Arun tomorrow 10am', () => { tasks.unshift({ t: 'Call Arun', due: 'Tomorrow · 10AM', tag: 'You', g: 'Tomorrow', done: false }); updCounts(true); notify('✓ Reminder set', 'Call Arun · tomorrow 10 AM', () => show('tasks')); }], ['whisper', 'What are couples worried about?', () => show('whis')], ['grid', 'Edit plate decor price', () => show('cat')]];
const openCmd = () => { const m = $('#modal'), b = $('#mbox'); b.className = 'mbox'; b.innerHTML = `<input id="cin" placeholder="Ask or do anything…" autocomplete="off"><div class="sg" id="csg"></div>`; m.classList.add('on'); const draw = (q = '') => { const l = CMDS.filter(c => c[1].toLowerCase().includes(q.toLowerCase())); $('#csg').innerHTML = (l.length ? l : [['↵', `Do: “${esc(q)}”`, null]]).map((c, i) => `<button class="${i === 0 ? 'sel' : ''}" data-c="${CMDS.indexOf(c)}">${ICONS[c[0]] ? ic(c[0]) : '<span>' + c[0] + '</span>'}${c[1]}<small>${i === 0 ? 'Enter' : ''}</small></button>`).join(''); }; draw(); const run = (i) => { m.classList.remove('on'); if (i >= 0) CMDS[i][2](); else { const v = $('#cin').value; if (/remind|call|task/i.test(v)) { show('tasks'); $('#tnew').value = v; $('#tgo').click(); } else notify('✦ ' + v, 'Prototype: the real app understands plain words'); } }; setTimeout(() => $('#cin').focus(), 50); $('#cin').oninput = e => draw(e.target.value); $('#cin').onkeydown = e => { if (e.key === 'Enter') run(+$('#csg button').dataset.c); if (e.key === 'Escape') m.classList.remove('on'); }; $('#csg').onclick = e => { const x = e.target.closest('button'); if (x) run(+x.dataset.c); }; };
$('#cmdOpen').onclick = openCmd;
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmd(); } if (e.key === 'Escape') $('#modal').classList.remove('on'); });

/* ---------- live feed: couples chatting right now ---------- */
let fi = 0;
const live = () => { const [id, who, txt, note] = V.liveFeed[fi++ % V.liveFeed.length]; const l = leads.find(x => x.id === id); l.chat.push([who, txt]); l.last = txt; l.time = 'now'; if (!(cur === 'inbox' && sel === id)) l.unread++; alerts.unshift({ a: [note[0], note.slice(2), '“' + txt + '”', 'now', note[0] === '!' ? 'red' : 'gold'], read: false }); updCounts(true); notify(note, '“' + txt + '”', () => openLead(id));
  if (cur === 'inbox') { drawRows(id); if (sel === id) { drawThread(); if (l.ai) setTimeout(() => { l.chat.push(['a', 'Lovely question! Let me show you some ideas ✿']); if (sel === id && cur === 'inbox') drawThread(); }, 1600); } } if (cur === 'alerts') R.alerts(); };
setTimeout(() => { live(); setInterval(live, 16000); }, 6000);

updCounts();
show((location.hash.slice(1) && R[location.hash.slice(1)]) ? location.hash.slice(1) : 'brief');
})();
