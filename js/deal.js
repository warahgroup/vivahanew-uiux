/* From quotation request to booking. Used by the admin and by the server (worker/deals.js), so both agree on where a couple stands.
   deal: { asked: {at, to[]}, quote: {id, at, items[{name, price}], total, note, adv, until, lang}, fu: {n, at}, later, yes, won[{at, amount, commission}], lost: {at, reason} }
   Nothing here sends anything: every message opens in WhatsApp, and the owner presses send. */
(() => {
const V = globalThis.V = globalThis.V || {}, D = 864e5, ms = (s) => Date.parse(s) || 0;
const GAPS = [1, 2, 4]; // days to wait before the 1st, 2nd and 3rd follow-up
const REASONS = ['Too costly', 'Booked someone else', 'No reply', 'Wedding moved or cancelled', 'Other'];
const num = (s) => Math.max(0, Math.round(+String(s ?? '').replace(/[^\d.]/g, '') || 0));
const rs = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

/* l: { status, requests[], contact{need, at}, deal, date } */
const rough = (l) => { const c = l.contact || {}; return /^rough quote/i.test(c.need || '') ? { at: c.at, names: c.need.replace(/^rough quote on whatsapp:\s*/i, '').split(', ').filter(Boolean) } : null; };
/* everything they want a price for: asked in the chat, or on the "rough quote" form */
const items = (l) => { const a = (l.requests || []).map(r => ({ ...r })), c = rough(l);
  if (c) c.names.forEach(n => { if (!a.some(r => n.toLowerCase().includes(String(r.name).toLowerCase()))) a.push({ service: '', name: n, vendor: '', wants: '', at: c.at }); });
  return a; };
const askedAt = (l) => Math.max(0, ...(l.requests || []).map(r => ms(r.at)), ms((rough(l) || {}).at));
const lastWon = (l) => ((l.deal || {}).won || []).at(-1);
const stage = (l) => { const d = l.deal || {}, ra = askedAt(l), q = d.quote ? ms(d.quote.at) : 0, w = lastWon(l) ? ms(lastWon(l).at) : 0, x = d.lost ? ms(d.lost.at) : 0, end = Math.max(w, x);
  if (end && end >= ra && end >= q) return w >= x ? 'won' : 'lost';
  if (!w && l.status === 'won') return 'won';
  if (q && q >= ra) return ms(d.yes) >= q ? 'yes' : 'quoted';
  if (ra) return d.asked && ms(d.asked.at) >= ra ? 'asked' : 'new';
  return ''; };
const open = (l) => ['new', 'asked', 'quoted', 'yes'].includes(stage(l));
const wedIn = (l, now) => { const t = Date.parse(l.date); return isNaN(t) ? null : (t - now) / D; };
/* when the owner has to act on it */
const due = (l, now = Date.now()) => { const d = l.deal || {}, s = stage(l), later = ms(d.later); if (!open(l)) return Infinity;
  if (s === 'yes') return ms(d.yes);
  if (later) return later;
  if (s === 'new') return askedAt(l);
  if (s === 'asked') return ms(d.asked.at) + D;
  const n = (d.fu || {}).n || 0, near = wedIn(l, now); // close to the wedding there is no time to wait
  return (ms((d.fu || {}).at) || ms(d.quote.at)) + (near !== null && near < 21 ? 1 : GAPS[Math.min(n, 2)]) * D; };
const isDue = (l, now = Date.now()) => due(l, now) <= now;
const RANK = { yes: 0, new: 1, quoted: 2, asked: 3 };
const list = (leads, now = Date.now()) => { const a = leads.filter(open), by = (x, y) => RANK[stage(x)] - RANK[stage(y)] || due(x, now) - due(y, now);
  return { now: a.filter(l => isDue(l, now)).sort(by), wait: a.filter(l => !isDue(l, now)).sort((x, y) => due(x, now) - due(y, now)), won: leads.filter(l => stage(l) === 'won'), lost: leads.filter(l => stage(l) === 'lost') }; };

/* one step on a deal; returns the new deal, or an error in words */
const apply = (old, b, at = new Date().toISOString()) => { const d = JSON.parse(JSON.stringify(old || {})), str = (s, n) => String(s ?? '').trim().slice(0, n);
  if (b.do === 'asked') { const to = str(b.to, 80), was = d.asked || { to: [] }; d.asked = { at, to: [...new Set([...(was.to || []), to])].filter(Boolean).slice(-12) }; d.later = ''; }
  else if (b.do === 'quote') { const it = (Array.isArray(b.items) ? b.items : []).slice(0, 25).map(i => ({ name: str(i && i.name, 120), price: num(i && i.price) })).filter(i => i.name || i.price);
    if (!it.length) return 'Add at least one service'; if (it.some(i => !i.name || !i.price)) return 'Every line needs a name and a price';
    d.quote = { id: 'q' + ms(at).toString(36), at, items: it, total: it.reduce((s, i) => s + i.price, 0), note: str(b.note, 300), adv: Math.min(100, num(b.adv)), until: /^\d{4}-\d\d-\d\d$/.test(b.until || '') ? b.until : '', lang: ['ta', 'tanglish'].includes(b.lang) ? b.lang : 'en' };
    d.fu = { n: 0, at: '' }; d.yes = ''; d.later = ''; d.lost = null; }
  else if (b.do === 'followed') { if (!d.quote) return 'No quotation yet'; d.fu = { n: ((d.fu || {}).n || 0) + 1, at }; d.later = ''; }
  else if (b.do === 'later') { d.later = new Date(ms(at) + Math.min(60, Math.max(1, num(b.days))) * D).toISOString(); }
  else if (b.do === 'yes') { if (!d.quote) return 'No quotation yet'; d.yes = at; d.later = ''; }
  else if (b.do === 'won') { d.won = [...(d.won || []), { at, amount: num(b.amount), commission: num(b.commission) }].slice(-20); d.lost = null; d.later = ''; }
  else if (b.do === 'lost') { d.lost = { at, reason: REASONS.includes(b.reason) ? b.reason : 'Other' }; d.later = ''; }
  else if (b.do === 'reopen') { if (d.lost) d.lost = null; else (d.won || []).pop(); d.later = ''; }
  else return 'Unknown step';
  return d; };

/* ---------- messages, in the language they chat in ---------- */
const L = (l, lang) => (lang || l.lang) === 'ta' ? 2 : (lang || l.lang) === 'tanglish' ? 1 : 0;
const hi = (l) => !l.name || /^Couple [A-Z0-9_-]{4}$/.test(l.name) ? '' : ' ' + l.name.split(/\s+/)[0];
const day = (iso, k) => { const t = Date.parse(iso); return isNaN(t) ? '' : new Date(t).toLocaleDateString(k === 2 ? 'ta-IN' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' }); };
const set = (s) => s && !/^(–|Not set|Not sure)$/.test(s) ? s : '';
const quoteText = (l, q, lang) => { const k = L(l, lang), n = hi(l), about = [day(l.date, k), set(l.hall)].filter(Boolean).join(' · '), adv = q.adv ? rs(Math.round(q.total * q.adv / 100)) : '', till = q.until ? day(q.until, k) : '';
  return [[`Hi${n}, here is your quotation from the Vivaha team 🌸`, `Hi${n}, Vivaha team la irundhu unga quotation 🌸`, `ஹாய்${n}, Vivaha குழுவிலிருந்து உங்கள் கொட்டேஷன் 🌸`][k], about, '',
    ...q.items.map(i => `• ${i.name}: ${rs(i.price)}`), `${['Total', 'Total', 'மொத்தம்'][k]}: ${rs(q.total)}`, q.note ? '\n' + q.note : '',
    adv ? [`Advance to confirm: ${adv} (${q.adv}%)`, `Confirm panna advance: ${adv} (${q.adv}%)`, `உறுதி செய்ய முன்பணம்: ${adv} (${q.adv}%)`][k] : '',
    till ? [`This price is valid until ${till}.`, `Indha price ${till} varaikkum.`, `இந்த விலை ${till} வரை.`][k] : '', '',
    ['Reply YES to book, or tell me what you want to change.', 'Book panna YES nu reply pannunga. Edhavadhu maathanum na sollunga.', 'பதிவு செய்ய YES என்று பதில் அனுப்புங்கள். ஏதாவது மாற்ற வேண்டுமென்றால் சொல்லுங்கள்.'][k]].filter((x, i, a) => x || (i && a[i - 1])).join('\n').trim(); };
const followText = (l) => { const k = L(l), n = hi(l), d = l.deal || {}, i = Math.min((d.fu || {}).n || 0, 2), t = d.quote ? rs(d.quote.total) : '';
  return [
    [`Hi${n}, did you get to see the quotation (${t})? Any doubt, just ask me 🌸`, `Hi${n}, quotation (${t}) paatheengala? Edhavadhu doubt irundha kelunga 🌸`, `ஹாய்${n}, கொட்டேஷன் (${t}) பார்த்தீர்களா? ஏதாவது சந்தேகம் இருந்தால் கேளுங்கள் 🌸`],
    [`Hi${n}, shall we go ahead with this, or do you want to change something? If the budget is tight, tell me your number and I will see what we can adjust.`, `Hi${n}, idha confirm pannalama, illa edhavadhu maathanuma? Budget konjam tight na, unga budget sollunga, enna adjust panna mudiyum nu paakren.`, `ஹாய்${n}, இதை உறுதி செய்யலாமா, இல்லை ஏதாவது மாற்ற வேண்டுமா? பட்ஜெட் குறைவாக இருந்தால், உங்கள் பட்ஜெட்டைச் சொல்லுங்கள், என்ன மாற்ற முடியும் என்று பார்க்கிறேன்.`],
    [`Hi${n}, I don’t want to disturb you. Are you still looking, or have you already decided? Either answer is fine 🙏`, `Hi${n}, ungala disturb panna virumbala. Innum paathutu irukeengala, illa mudivu panniteengala? Edhuva irundhalum parava illa 🙏`, `ஹாய்${n}, உங்களைத் தொந்தரவு செய்ய விரும்பவில்லை. இன்னும் பார்த்துக்கொண்டிருக்கிறீர்களா, அல்லது முடிவு செய்துவிட்டீர்களா? எதுவாக இருந்தாலும் பரவாயில்லை 🙏`]
  ][i][k]; };
/* what couples usually say after a quotation, and an honest answer to send back */
const REPLIES = [
  ['Too costly', ['I understand. Tell me the amount you are comfortable with. I will ask the vendor what can be changed to come close to it, and show you clearly what is different.', 'Puriyudhu. Unga budget evlo nu sollunga. Adhuku kitta vara enna maathalam nu vendor kitta kettu, enna difference nu theliva solren.', 'புரிகிறது. உங்களுக்கு வசதியான தொகையைச் சொல்லுங்கள். அதற்கு அருகில் வர என்ன மாற்றலாம் என்று கேட்டு, என்ன வித்தியாசம் என்று தெளிவாகச் சொல்கிறேன்.']],
  ['Have to ask family', ['Of course, please discuss with your family. Shall I call when everyone is together, so they can ask me directly? Which day suits you?', 'Kandippa, veetla pesitu sollunga. Ellarum irukkum podhu naan call pannava, avanga direct ah kekkalam? Endha naal seri varum?', 'கண்டிப்பாக, வீட்டில் பேசிவிட்டுச் சொல்லுங்கள். எல்லோரும் இருக்கும்போது நான் அழைக்கட்டுமா, அவர்கள் நேரடியாகக் கேட்கலாம்? எந்த நாள் சரியாக இருக்கும்?']],
  ['Got a lower price', ['Thanks for telling me. Please check if that price has the same things: size, flowers, transport and extra hours. You can send me their quotation and I will compare it with you.', 'Sonnadhuku thanks. Andha price la same things ellam irukka nu paarunga: size, flowers, transport, extra hours. Avanga quotation anuppunga, naan ungaloda compare panren.', 'சொன்னதற்கு நன்றி. அந்த விலையில் இதே அளவு, பூக்கள், போக்குவரத்து, கூடுதல் நேரம் எல்லாம் உள்ளதா என்று பாருங்கள். அவர்களின் கொட்டேஷனை அனுப்புங்கள், சேர்ந்து ஒப்பிடலாம்.']],
  ['Want to see their work', ['Sure. I can send photos and videos of their work, or we can meet once. Which do you prefer?', 'Kandippa. Avanga panna work photos, videos anuppuren, illa oru vaati meet pannalam. Edhu ungaluku seri?', 'கண்டிப்பாக. அவர்கள் செய்த வேலையின் படங்கள், வீடியோக்களை அனுப்புகிறேன், அல்லது ஒருமுறை சந்திக்கலாம். எது உங்களுக்கு வசதி?']]
];
const replyText = (l, i) => REPLIES[i][1][L(l)];
const yesText = (l) => [`Hi${hi(l)}, so happy you said yes 🌸 I will check the date with the vendor and confirm. When can I call you?`, `Hi${hi(l)}, neenga yes sonnadhu romba sandhosham 🌸 Vendor kitta date check panni confirm panren. Eppo call pannalam?`, `ஹாய்${hi(l)}, நீங்கள் சம்மதம் சொன்னதில் மிக்க மகிழ்ச்சி 🌸 தேதியை உறுதி செய்துவிட்டுச் சொல்கிறேன். எப்போது அழைக்கலாம்?`][L(l)];
const numberText = (l) => [`Hi${hi(l)}, this is the Vivaha team 🌸 We are getting your quotation ready. Which WhatsApp number can we send it to?`, `Hi${hi(l)}, Vivaha team la irundhu pesurom 🌸 Unga quotation ready panrom. Endha WhatsApp number ku anuppalam?`, `ஹாய்${hi(l)}, Vivaha குழுவிலிருந்து பேசுகிறோம் 🌸 உங்கள் கொட்டேஷனைத் தயார் செய்கிறோம். எந்த WhatsApp எண்ணுக்கு அனுப்பலாம்?`][L(l)];
/* to a vendor: the couple's name and number are left out on purpose */
const vendorText = (l, r) => [`Vanakkam, Vivaha team la irundhu pesurom 🙏 Oru wedding ku price venum.`, `Service: ${r.name}`, r.wants && `Venum nu kettadhu: ${r.wants}`, `Date: ${day(l.date, 0) ? day(l.date, 0) + ' ' + new Date(Date.parse(l.date)).getUTCFullYear() : 'innum fix aagala'}`, set(l.hall) && `Mahal: ${l.hall}`, set(l.guests) && `Guests: ${l.guests}`, 'Andha date free ah? Ungaloda best price sollunga, edhellam include nu um sollunga.'].filter(Boolean).join('\n');

V.deal = { stage, open, due, isDue, list, items, askedAt, lastWon, apply, num, rs, REASONS, REPLIES, quoteText, followText, replyText, yesText, numberText, vendorText };
})();
