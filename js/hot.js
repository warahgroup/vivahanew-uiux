/* Hot leads for the admin: who comes first, who went quiet, and the WhatsApp message to send them.
   Nothing here sends anything: the owner taps, WhatsApp opens with the message, and the owner presses send. */
(() => {
const V = globalThis.V, H = 36e5;
const QUIET = 24 * H, AGAIN = 72 * H; // quiet after a day; after a follow-up, wait three days before asking again
const wed = (l) => { const t = Date.parse(l.date); return isNaN(t) ? null : t; };
const past = (l, now) => { const t = wed(l); return t !== null && t < now - 24 * H; };
const isHot = (l, now = Date.now()) => l.status === 'needs' || (l.status === 'hot' && !past(l, now));
/* people who asked for you first, then the nearest wedding */
const list = (leads, now = Date.now()) => leads.filter(l => isHot(l, now)).sort((a, b) => (b.status === 'needs') - (a.status === 'needs') || (wed(a) ?? Infinity) - (wed(b) ?? Infinity));
/* last sign of life from either side; null while it is unknown */
const state = (l, now = Date.now()) => {
  const seen = Date.parse(l.updated), sent = Date.parse(l.followed) || 0;
  if (isNaN(seen) || !isHot(l, now)) return '';
  if (sent > seen) return now - sent >= AGAIN ? 'quiet' : 'followed';
  return now - seen >= QUIET ? 'quiet' : '';
};
/* in the language they chat in; "waiting" = they asked for a person or a quotation and are waiting for the owner */
const message = (l) => {
  const n = /^Couple [A-Z0-9_-]{4}$/.test(l.name) ? '' : ' ' + l.name.split(/\s+/)[0], wait = l.status === 'needs' && !/^You:/.test(l.last || ''), t = wed(l);
  const day = (loc) => t === null ? '' : new Date(t).toLocaleDateString(loc, { day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });
  if (l.lang === 'ta') return wait ? `ஹாய்${n}, விவாஹா குழுவிலிருந்து பேசுகிறோம் 🌸 நீங்கள் கேட்டதைப் பார்த்தோம். இப்போது பேச நேரம் இருக்கிறதா?` : `ஹாய்${n}, விவாஹா குழுவிலிருந்து பேசுகிறோம் 🌸 ${t === null ? 'உங்கள் திருமண' : day('ta-IN') + ' திருமண'} ஏற்பாடுகள் எப்படிப் போகின்றன? ஏதாவது உதவி வேண்டுமா?`;
  if (l.lang === 'tanglish') return wait ? `Hi${n}, Vivaha team la irundhu pesurom 🌸 Neenga kettadha paathom. Ippo pesa time irukka?` : `Hi${n}, Vivaha team la irundhu pesurom 🌸 Unga ${t === null ? '' : day('en-GB') + ' '}wedding planning eppadi pogudhu? Edhavadhu help venuma?`;
  return wait ? `Hi${n}, this is the Vivaha team 🌸 We saw your request. Is now a good time to talk?` : `Hi${n}, this is the Vivaha team 🌸 How is the planning going for your ${t === null ? '' : day('en-GB') + ' '}wedding? Can we help with anything?`;
};
V.hot = { isHot, list, state, message };
})();
