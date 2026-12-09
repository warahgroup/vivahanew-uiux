/* Picture scenes for Learn: each item drawn inside the place it is used (hall, stage, table, mirror…). Code-drawn, nothing downloaded. */
(() => {
const M = () => window.VM;
const motif = (k, x, y, s, cls = '') => `<svg class="mo ${cls}" x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 64 64">${M()[k] || M().flower}</svg>`;
const L = (d, c = 'sl') => `<path class="${c}" d="${d}"/>`;
const dots = (pts, r = 2, c = 'sd') => pts.map(([x, y], i) => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}" style="animation-delay:${(i % 7) * .25}s"/>`).join('');
const couple = (x, y, s = 1) => `<g class="cp" transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-34" r="6"/><path d="M-9 0 L-6 -26 Q0 -30 6 -26 L10 0 Z"/><path d="M6 -24 Q14 -14 12 0" class="sl"/><circle cx="24" cy="-37" r="6"/><path d="M16 0 L17 -28 Q24 -31 31 -28 L32 0 Z"/></g>`;
const guests = (y) => [40, 64, 88, 232, 256, 280].map((x, i) => `<g class="gs"><circle cx="${x}" cy="${y - 14 - (i % 2) * 3}" r="6"/><path d="M${x - 10} ${y + 6} q10 -20 20 0 z"/></g>`).join('');
const swag = () => { let d = 'M0 18', pts = []; for (let i = 0; i < 4; i++) { const x0 = i * 80; d += ` Q${x0 + 40} 52 ${x0 + 80} 18`; for (let j = 1; j < 8; j++) { const t = j / 8, x = x0 + 80 * t, y = 18 + 4 * 34 * t * (1 - t) * .5 * 2; pts.push([x, y + 2]); } } return L(d) + dots(pts, 1.8, 'fl'); };
const pillars = () => [[18, 26], [276, 26]].map(([x]) => `<rect class="sl" x="${x}" y="40" width="26" height="130" rx="3"/><path class="sl" d="M${x - 4} 40h34M${x - 4} 170h34"/>`).join('');
const floor = () => L('M0 172h320') + L('M160 172 L40 200M160 172 L280 200M160 172 L160 200', 'sf2');
const petals = (n = 10) => Array.from({ length: n }, (_, i) => `<ellipse class="pt" cx="${20 + (i * 37) % 290}" cy="${10 + (i * 23) % 60}" rx="3" ry="5" style="animation-delay:${-i * .7}s;animation-duration:${5 + (i % 4)}s"/>`).join('');

const BG = {
  decor: () => swag() + pillars() + floor() + guests(186),
  flowers: () => Array.from({ length: 18 }, (_, i) => { const a = Math.PI + i / 17 * Math.PI, x = 160 + Math.cos(a) * 120, y = 160 + Math.sin(a) * 120; return `<ellipse class="fa" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="10" transform="rotate(${(i / 17 * 180 - 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('') + floor(),
  photo: () => L('M20 40v-20h20M300 40v-20h-20M20 160v20h20M300 160v20h-20') + `<circle class="rec" cx="40" cy="38" r="4"/><text class="tx" x="50" y="42">REC</text>` + L('M150 100h20M160 90v20', 'sf2') + couple(214, 176, 1.1) + floor(),
  beauty: () => `<ellipse class="sl" cx="160" cy="96" rx="78" ry="80"/>` + Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<circle class="fl" cx="${(160 + Math.cos(a) * 90).toFixed(1)}" cy="${(96 + Math.sin(a) * 92).toFixed(1)}" r="4" style="animation-delay:${i * .2}s"/>`; }).join(''),
  food: () => L('M20 158h280') + L('M40 158v30M280 158v30') + `<path class="lf" d="M70 150 q90 -34 180 0 q-90 16 -180 0z"/>` + L('M130 56q-6 -10 0 -20q6 -10 0 -20M160 52q-6 -10 0 -20q6 -10 0 -20M190 56q-6 -10 0 -20q6 -10 0 -20', 'st'),
  music: () => `<path class="spot" d="M70 0 L30 172 L130 172 Z"/><path class="spot" d="M250 0 L190 172 L290 172 Z"/>` + floor() + [[40, 60], [282, 80], [60, 120], [262, 40]].map(([x, y], i) => `<g class="nt" style="animation-delay:${-i}s"><circle cx="${x}" cy="${y}" r="5"/><path class="sl" d="M${x + 5} ${y}v-20l8 4"/></g>`).join(''),
  rituals: () => [60, 260].map(x => `<path class="sl" d="M${x - 16} 160 q16 12 32 0z M${x} 160v-10"/><path class="flame" d="M${x} 148 c-6 -8 0 -16 0 -22 c3 8 8 14 0 22z"/>`).join('') + dots([[110, 186], [130, 186], [150, 186], [170, 186], [190, 186], [210, 186], [120, 194], [160, 194], [200, 194]], 2, 'kd') + floor(),
  invites: () => `<g transform="rotate(-6 160 100)"><rect class="card2" x="70" y="22" width="180" height="150" rx="8"/><rect class="sl" x="80" y="32" width="160" height="130" rx="4"/></g>` + petals(8),
  guests: () => `<path class="sl" d="M40 172V96h240v76M30 96l130-58 130 58"/><path class="sl" d="M140 172v-34a20 20 0 0 1 40 0v34"/>` + dots([[70, 120], [100, 120], [220, 120], [250, 120]], 5, 'win') + L('M0 172h320'),
  func: () => swag() + floor() + guests(186)
};

const SPOTS = { decor: [110, 34, 100], flowers: [116, 52, 88], photo: [56, 56, 64], beauty: [115, 50, 90], food: [124, 78, 72], music: [115, 60, 90], rituals: [115, 56, 92], invites: [118, 48, 84], guests: [126, 100, 66], func: [116, 34, 88] };

window.scene = (item, kind) => {
  if (item.photos && item.photos[0]) return `<img class="scene photo" src="${item.photos[0]}" alt="">`;
  const pc = window.picFor && window.picFor(item, kind);
  if (pc) return `<svg class="scene pic2 sc-${kind || item.group || 'decor'}" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><ellipse cx="80" cy="96" rx="70" ry="6" fill="#c9a24a" opacity=".12"/>${pc}</svg>`;
  const k = kind || item.group || 'decor';
  const [x, y, s] = SPOTS[k] || SPOTS.decor;
  const extra = k === 'func' ? couple(64, 176, .95) + couple(232, 176, .95) : '';
  return `<svg class="scene sc-${k}" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${BG[k] ? BG[k]() : ''}${extra}${motif(item.motif, x, y, s)}${k === 'decor' || k === 'func' ? petals(6) : ''}</svg>`;
};
})();
