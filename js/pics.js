/* One small illustration per Learn item: 89 services + 18 functions. Flat, soft colours with gold outlines. Drawn in code. */
(() => {
const G = '#c9a24a', G2 = '#e8c874', R = '#a3122a', MR = '#5b0e23', OR = '#f2a516', OR2 = '#e8812a', PK = '#f3a7b5', PK2 = '#e88fa0', WH = '#fffdf6', GR = '#4f8a3c', LG = '#7fb35a', SK = '#c98a5e', HR = '#2b1a14', CR = '#fff1d6', BL = '#3b5ba5', PU = '#9b7ad1', YE = '#ffd54a', BR = '#8a5a2b', GY = '#8c8c96', TL = '#0e5a4f';
const S = 'stroke="#7a5616" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"';
const c = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o} ${S}/>`;
const cn = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const p = (d, f = 'none', o = '') => `<path d="${d}" fill="${f}" ${o} ${S}/>`;
const pn = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const rc = (x, y, w, h, f, rx = 2, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${o} ${S}/>`;
const el = (x, y, rx, ry, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o} ${S}/>`;
const sh = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${(w * .13).toFixed(1)}" fill="#000" opacity=".13"/>`;
const tx = (x, y, t, s = 7, f = MR, o = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-family="Cormorant Garamond,serif" font-weight="700" ${o}>${t}</text>`;
const g = (inner, t) => `<g transform="${t}">${inner}</g>`;

/* ---- flowers ---- */
const flower = (x, y, r, col = PK, mid = YE) => { let s = ''; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; s += cn((x + Math.cos(a) * r * .55).toFixed(1), (y + Math.sin(a) * r * .55).toFixed(1), (r * .5).toFixed(1), col); } return s + cn(x, y, (r * .32).toFixed(1), mid); };
const mari = (x, y, r) => cn(x, y, r, OR2) + cn(x, y, r * .72, OR) + cn(x, y, r * .38, '#f7c548');
const jas = (x, y, r) => flower(x, y, r, WH, '#e8e0a0');
const rose = (x, y, r) => cn(x, y, r, PK2) + `<path d="M${x - r * .5} ${y}a${r * .5} ${r * .5} 0 1 1 ${r * .5} ${r * .5}a${r * .3} ${r * .3} 0 1 1 0 -${r * .6}" fill="none" stroke="#b9506a" stroke-width=".9"/>`;
const leaf = (x, y, l, a, col = LG) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0q${l / 2} -${l / 3} ${l} 0q-${l / 2} ${l / 3} -${l} 0z" fill="${col}" stroke="#3d6b2c" stroke-width=".7"/>`;
const curve = (x1, y1, x2, y2, sag, n, fn) => { let s = ''; for (let i = 0; i <= n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + sag * 4 * t * (1 - t); s += fn(x, y, i); } return s; };
const garland = (x1, y1, x2, y2, sag, n = 9, kinds = 'mj') => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}" fill="none" stroke="${GR}" stroke-width="1"/>` + curve(x1, y1, x2, y2, sag, n, (x, y, i) => { const k = kinds[i % kinds.length]; return k === 'm' ? mari(x, y, 3.4) : k === 'j' ? jas(x, y, 3) : rose(x, y, 3); });
const bulbs = (x1, y1, x2, y2, sag, n = 10) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}" fill="none" stroke="#6b5a3a" stroke-width=".7"/>` + curve(x1, y1, x2, y2, sag, n, (x, y, i) => `<circle class="tw" cx="${x.toFixed(1)}" cy="${(y + 2).toFixed(1)}" r="1.8" fill="${YE}" style="animation-delay:${(i % 5) * .3}s"/>`);
const sparkle = (x, y, r = 4, f = G2) => `<path class="tw" d="M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}z" fill="${f}"/>`;

/* ---- things ---- */
const diya = (x, y, s = 1) => g(p('M-8 0q8 7 16 0z', BR) + `<path class="fl2" d="M0 -1c-3 -4 0 -8 0 -11c2 4 4 7 0 11z" fill="${OR}"/>` + `<path class="fl2" d="M0 -2c-1.5 -2 0 -4 0 -6c1 2 2 4 0 6z" fill="${YE}"/>`, `translate(${x} ${y}) scale(${s})`);
const lampStand = (x, y, s = 1) => g(p('M-6 0h12M0 0v-22M-5 -22q5 5 10 0z', G) + diya(0, -23, .7), `translate(${x} ${y}) scale(${s})`);
const person = (x, y, s, o = {}) => { const f = o.k !== 'm', body = o.c || (f ? R : CR), hair = HR; return g((f ? cn(0, -33, 6.2, hair) + cn(5, -36, 3.5, hair) : '') + c(0, -32, 5, SK) + (f ? '' : pn('M-5 -34a5 5 0 0 1 10 0q-5 -3 -10 0z', hair)) + (f ? p('M-7 -26q7 -3 14 0l4 26h-22z', body) + p('M6 -25q-9 9 -6 25', 'none', 'stroke-width="2" stroke="' + G + '"') : p('M-7 -26h14l1 14h-16z', body) + p('M-7 -12h14l1 12h-16z', o.b || WH)) + (o.extra || ''), `translate(${x} ${y}) scale(${s})`); };
const couple = (x, y, s = 1) => person(x - 8 * s, y, s, { k: 'm', c: CR, b: WH }) + person(x + 8 * s, y, s, { c: R });
const pillar = (x, y, h, col = WH) => rc(x, y - h, 7, h, col, 1) + rc(x - 2, y - h - 3, 11, 3, G, 1) + rc(x - 2, y - 2, 11, 3, G, 1);
const drape = (x1, x2, y, col = R) => { let s = '', w = (x2 - x1) / 3; for (let i = 0; i < 3; i++) s += p(`M${x1 + i * w} ${y}q${w / 2} 12 ${w} 0`, 'none', `stroke="${col}" stroke-width="3"`); return s; };
const platform = (x, y, w) => rc(x - w / 2, y - 6, w, 6, MR, 1) + rc(x - w / 2 + 6, y - 9, w - 12, 3, G, 1);
const sofa = (x, y, w = 34, col = R) => p(`M${x - w / 2} ${y}v-14q0 -6 6 -6h${w - 12}q6 0 6 6v14z`, col) + rc(x - w / 2 + 4, y - 8, w - 8, 6, CR, 2);
const table = (x, y, w = 60, col = WH) => p(`M${x - w / 2} ${y - 16}h${w}l-3 8h-${w - 6}z`, col) + p(`M${x - w / 2 + 6} ${y - 8}v8M${x + w / 2 - 6} ${y - 8}v8`);
const plate = (x, y, r = 10, items = [OR, R, LG]) => el(x, y, r, r * .32, G) + items.map((col, i) => c(x - r * .5 + i * r * .5, y - 3, r * .22, col)).join('');
const banana = (x, y, h = 50) => p(`M${x} ${y}v-${h}`, 'none', `stroke="${GR}" stroke-width="3"`) + [[-1, .8], [1, .7], [-1, .55], [1, .45], [-1, .3]].map(([d, t]) => leaf(x, y - h * t, 22, d < 0 ? 200 : -20, LG)).join('');
const kolam = (x, y, r = 14) => { let s = ''; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) s += cn(x + i * r * .55, y + j * r * .3, 1, '#7a5616'); return p(`M${x - r} ${y}q${r} -${r * .7} ${r * 2} 0q-${r} ${r * .7} -${r * 2} 0z`, 'none', `stroke="${R}"`) + p(`M${x} ${y - r * .45}q${r * .9} ${r * .45} 0 ${r * .9}q-${r * .9} -${r * .45} 0 -${r * .9}z`, 'none', `stroke="${OR2}"`) + s; };
const swing = (x, y, w = 34) => p(`M${x - w / 2 - 4} ${y - 52}h${w + 8}`, 'none', `stroke="${BR}" stroke-width="3"`) + p(`M${x - w / 2} ${y - 52}v40M${x + w / 2} ${y - 52}v40`, 'none', 'stroke-dasharray="2 2"') + curve(x - w / 2, y - 52, x - w / 2, y - 12, 0, 6, (a, b) => mari(a, b, 2.2)) + curve(x + w / 2, y - 52, x + w / 2, y - 12, 0, 6, (a, b) => mari(a, b, 2.2)) + rc(x - w / 2 - 3, y - 13, w + 6, 5, BR, 2);
const umbrella = (x, y, s = 1, col = R) => g(p('M-16 0a16 12 0 0 1 32 0q-4 -3 -8 0q-4 -3 -8 0q-4 -3 -8 0q-4 -3 -8 0z', col) + p('M0 0v18q0 4 -4 4', 'none') + cn(0, -12, 1.6, G), `translate(${x} ${y}) scale(${s})`);
const balloon = (x, y, r, col) => el(x, y, r, r * 1.2, col) + p(`M${x} ${y + r * 1.2}q-2 6 1 12`, 'none', 'stroke-width=".6"');
const car = (x, y, s = 1, col = WH) => g(p('M-26 0v-9l6 -2 7 -9h24l8 9 7 2v9z', col) + p('M-12 -11l5 -7h8v7zM4 -11v-7h6l5 7z', '#cfe3f2') + c(-15, 1, 5, '#333') + c(15, 1, 5, '#333') + cn(-15, 1, 2, GY) + cn(15, 1, 2, GY), `translate(${x} ${y}) scale(${s})`);
const house = (x, y, s = 1, col = CR) => g(p('M-20 0v-22h40v22z', col) + p('M-24 -21l24 -16 24 16z', R) + rc(-5, -13, 10, 13, BR, 1) + rc(-15, -16, 6, 6, '#cfe3f2', 1) + rc(9, -16, 6, 6, '#cfe3f2', 1), `translate(${x} ${y}) scale(${s})`);
const camera = (x, y, s = 1, col = '#333') => g(rc(-14, -10, 28, 19, col, 3) + rc(-6, -14, 10, 4, col, 1) + c(0, -1, 7, '#6f7d8c') + cn(0, -1, 3.5, '#cfe3f2') + cn(9, -6, 1.5, R), `translate(${x} ${y}) scale(${s})`);
const screen = (x, y, w, h, inner = '') => rc(x - w / 2, y - h, w, h, '#222', 2) + rc(x - w / 2 + 2, y - h + 2, w - 4, h - 4, '#3a2a40', 1) + inner;
const phone = (x, y, s = 1, inner = '') => g(rc(-9, -18, 18, 32, '#222', 4) + rc(-7, -15, 14, 24, CR, 2) + inner, `translate(${x} ${y}) scale(${s})`);
const gift = (x, y, s = 1, col = R) => g(rc(-10, -14, 20, 14, col, 1) + rc(-11, -18, 22, 5, col, 1) + p('M0 -18v18', 'none', `stroke="${G}" stroke-width="2"`) + p('M0 -18c-4 -6 -10 -4 -8 -1s8 1 8 1c4 -6 10 -4 8 -1s-8 1 -8 1', G), `translate(${x} ${y}) scale(${s})`);
const env = (x, y, s = 1, col = CR) => g(rc(-16, -12, 32, 22, col, 2) + p('M-16 -12l16 12 16 -12', 'none') + c(0, 0, 3.5, R), `translate(${x} ${y}) scale(${s})`);
const note = (x, y, s = 1, col = MR) => g(p('M0 0v-14l8 -2v12', 'none', `stroke="${col}" stroke-width="1.6"`) + cn(-2, 0, 2.6, col) + cn(6, -2, 2.6, col), `translate(${x} ${y}) scale(${s})`);
const glass = (x, y, s = 1, col = PK) => g(p('M-6 -18h12l-2 10a4 4 0 0 1 -8 0z', col) + p('M0 -4v8M-4 4h8') + cn(3, -17, 2, LG), `translate(${x} ${y}) scale(${s})`);
const cake = (x, y, s = 1) => g(rc(-14, -10, 28, 10, CR, 2) + rc(-10, -19, 20, 9, PK, 2) + rc(-6, -26, 12, 7, CR, 2) + p('M0 -26v-5') + `<path class="fl2" d="M0 -31c-1.5 -2 0 -4 0 -5c1 2 2 3 0 5z" fill="${OR}"/>` + flower(-8, -12, 3, PK2) + flower(8, -12, 3, PK2), `translate(${x} ${y}) scale(${s})`);
const pot = (x, y, s = 1, col = G) => g(p('M-14 -16h28M-12 -16c-10 8 -8 20 12 22c20 -2 22 -14 12 -22', col) + p('M-8 -16c0 -6 16 -6 16 0', col) + `<path class="st" d="M-4 -24q-3 -4 0 -8M4 -24q-3 -4 0 -8" fill="none" stroke="${GY}" stroke-width=".8"/>`, `translate(${x} ${y}) scale(${s})`);
const leafPlate = (x, y, s = 1) => g(p('M-30 0q30 -14 60 0q-30 10 -60 0z', LG) + p('M-28 0h56', 'none', 'stroke="#3d6b2c" stroke-width=".6"') + c(-14, -3, 4, WH) + c(-4, -4, 3.5, YE) + c(6, -3, 3.5, OR2) + c(16, -2, 3, R) + c(-20, 0, 2.5, '#d9a066'), `translate(${x} ${y}) scale(${s})`);
const fire = (x, y, s = 1) => g(rc(-14, -6, 28, 8, '#b5673a', 1) + `<path class="fl2" d="M0 -6c-10 -8 -2 -18 0 -24c4 8 12 14 0 24z" fill="${OR2}"/>` + `<path class="fl2" d="M0 -7c-4 -4 0 -10 0 -13c2 4 5 8 0 13z" fill="${YE}"/>`, `translate(${x} ${y}) scale(${s})`);
const coconut = (x, y, r = 8) => c(x, y, r, '#8b5a2b') + cn(x - 2, y - 2, 1.2, '#3a2010') + cn(x + 2, y - 2, 1.2, '#3a2010') + leaf(x, y - r, 12, -70, LG) + leaf(x, y - r, 12, -110, GR);
const betel = (x, y) => p(`M${x} ${y}c-10 -6 -8 -18 0 -22c8 4 10 16 0 22z`, LG) + p(`M${x} ${y}v-20`, 'none', 'stroke="#3d6b2c" stroke-width=".6"');
const hand = (x, y, s = 1, henna = true) => g(p('M-8 20v-16l-4 -8q2 -3 5 0l2 4v-16q0 -3 3 -3t3 3v12v-15q0 -3 3 -3t3 3v15v-12q0 -3 3 -3t3 3v16q0 14 -10 16z', SK) + (henna ? c(4, 6, 4, 'none', `stroke="${MR}"`) + cn(4, 6, 1.5, MR) + p('M-3 -6v6M3 -9v6M9 -6v6', 'none', `stroke="${MR}" stroke-dasharray="1 1.5"`) : ''), `translate(${x} ${y}) scale(${s})`);
const necklace = (x, y, s = 1, kind = 'gold') => g(p('M-18 -14q18 30 36 0', 'none', `stroke="${kind === 'gold' ? G : GR}" stroke-width="1.4"`) + curve(-16, -10, 16, -10, 6, 8, (a, b) => kind === 'gold' ? cn(a, b, 2, G) : jas(a, b, 2.4)) + (kind === 'gold' ? c(0, 6, 5, R) + cn(0, 6, 2, G) : rose(0, 6, 4.5)), `translate(${x} ${y}) scale(${s})`);
const braid = (x, y, h = 50) => p(`M${x} ${y - h}c-6 8 6 12 0 20s6 12 0 20s4 10 0 ${h - 40}`, 'none', `stroke="${HR}" stroke-width="7"`) + curve(x, y - h + 4, x, y - 6, 0, 8, (a, b, i) => jas(a + (i % 2 ? 4 : -4), b, 2.6));
const bouquet = (x, y, s = 1, cols = [PK2, WH, R, PK]) => g(p('M-8 6l8 22 8 -22z', CR) + p('M-8 6h16', 'none', `stroke="${R}" stroke-width="2"`) + leaf(-6, 2, 12, 200) + leaf(6, 2, 12, -20) + rose(-6, -2, 5) + flower(6, -3, 5, cols[1]) + rose(0, -9, 5) + flower(-9, -10, 4, cols[3]) + flower(9, -11, 4, cols[3]), `translate(${x} ${y}) scale(${s})`);
const basket = (x, y, s = 1, fill = '') => g(fill + p('M-16 -10h32l-4 14h-24z', '#d9a066') + p('M-14 -6h28M-13 -2h26', 'none', 'stroke-width=".6"') + p('M-12 -10q12 -18 24 0', 'none', `stroke="${BR}" stroke-width="2"`), `translate(${x} ${y}) scale(${s})`);
const mic = (x, y, s = 1) => g(rc(-4, -20, 8, 12, GY, 4) + p('M0 -8v20M-6 12h12'), `translate(${x} ${y}) scale(${s})`);
const drum = (x, y, s = 1) => g(el(0, 0, 12, 7, BR) + p('M-12 0v4a12 7 0 0 0 24 0v-4') + p('M-10 3l20 4M10 3l-20 4', 'none', 'stroke-width=".6"'), `translate(${x} ${y}) scale(${s})`);
const nadas = (x, y, s = 1) => g(p('M-2 -30h4l2 26q4 2 6 8h-20q2 -6 6 -8z', BR) + [-22, -16, -10].map(t => cn(0, t, 1, CR)).join(''), `translate(${x} ${y}) scale(${s})`);
const speaker = (x, y, s = 1) => g(rc(-8, -28, 16, 28, '#2a2a33', 2) + c(0, -18, 4, GY) + c(0, -7, 5, GY), `translate(${x} ${y}) scale(${s})`);
const bus = (x, y, s = 1) => g(rc(-28, -22, 56, 20, OR, 4) + [-20, -8, 4].map(a => rc(a, -19, 10, 7, '#cfe3f2', 1)).join('') + rc(16, -19, 9, 15, '#cfe3f2', 1) + c(-16, -1, 4.5, '#333') + c(16, -1, 4.5, '#333'), `translate(${x} ${y}) scale(${s})`);
const horse = (x, y, s = 1) => g(p('M-18 0v-14q0 -8 10 -8h14l6 -10l4 2l-2 6l6 6l-3 3l-5 -3v12l-2 6h-3v-6h-16v6h-3l-2 -6z', WH) + p('M2 -32q-4 4 -2 10', 'none', `stroke="${G}" stroke-width="2"`) + p('M-12 -22h16', 'none', `stroke="${R}" stroke-width="3"`), `translate(${x} ${y}) scale(${s})`);
const board = (x, y, w, h, t, col = CR) => p(`M${x - w / 2 + 6} ${y}l4 -14M${x + w / 2 - 6} ${y}l-4 -14`, 'none', `stroke="${BR}" stroke-width="2"`) + rc(x - w / 2, y - 14 - h, w, h, col, 3) + rc(x - w / 2 + 3, y - 11 - h, w - 6, h - 6, 'none', 2, `stroke="${G}"`) + t;
const bed = (x, y, s = 1) => g(rc(-30, -12, 60, 12, WH, 2) + rc(-32, -28, 6, 28, BR, 1) + rc(-24, -18, 12, 6, PK, 3) + rc(-30, -4, 60, 4, R, 1), `translate(${x} ${y}) scale(${s})`);
const heart = (x, y, r, col = R) => `<path d="M${x} ${y + r}l-${r} -${r}a${r * .55} ${r * .55} 0 0 1 ${r} -${r * .75}a${r * .55} ${r * .55} 0 0 1 ${r} ${r * .75}z" fill="${col}" ${S}/>`;
const mirror = (x, y, s = 1) => g(el(0, -18, 14, 18, '#dfeef5') + p('M-6 -26l6 -4', 'none', 'stroke="#fff" stroke-width="2"') + rc(-3, 0, 6, 6, G, 1) + Array.from({ length: 8 }, (_, i) => { const a = Math.PI + i / 7 * Math.PI; return `<circle class="tw" cx="${(Math.cos(a) * 17).toFixed(1)}" cy="${(-18 + Math.sin(a) * 21).toFixed(1)}" r="1.6" fill="${YE}"/>`; }).join(''), `translate(${x} ${y}) scale(${s})`);
const lipstick = (x, y, s = 1) => g(rc(-4, -6, 8, 12, G, 1) + p('M-3 -6v-8l6 -4v12z', R), `translate(${x} ${y}) scale(${s})`);
const brush = (x, y, s = 1) => g(p('M-1 0v-16h2v16z', BR) + p('M-4 -16q4 -12 8 0z', PK2), `translate(${x} ${y}) scale(${s})`);
const palette = (x, y) => el(x, y, 14, 8, CR) + [PK2, R, OR, BR, '#d9a066'].map((col, i) => cn(x - 8 + i * 4, y - 1 + (i % 2) * 2, 2, col)).join('');
const pyro = (x, y) => p(`M${x - 4} ${y}h8l-2 -6h-4z`, '#444') + Array.from({ length: 9 }, (_, i) => `<circle class="tw" cx="${x + (i - 4) * 2.5}" cy="${y - 8 - (i % 3) * 7 - Math.abs(i - 4) * -1}" r="2" fill="${i % 2 ? YE : WH}" style="animation-delay:${i * .12}s"/>`).join('');
const thoranam = (x1, x2, y) => p(`M${x1} ${y}H${x2}`, 'none', `stroke="${GR}" stroke-width="1.2"`) + Array.from({ length: Math.floor((x2 - x1) / 8) }, (_, i) => leaf(x1 + 4 + i * 8, y, 12, 90, i % 2 ? LG : GR) + (i % 3 === 1 ? mari(x1 + 4 + i * 8, y + 2, 2.4) : '')).join('');
const vase = (x, y, s = 1) => g(p('M-6 0q-4 -10 0 -16h12q4 6 0 16z', TL) + flower(-5, -20, 4, PK2) + flower(5, -21, 4, WH) + rose(0, -25, 4) + leaf(0, -16, 10, -40), `translate(${x} ${y}) scale(${s})`);
const chandelier = (x, y) => p(`M${x} ${y - 30}v10`) + el(x, y - 18, 14, 4, G) + curve(x - 14, y - 16, x + 14, y - 16, 4, 6, (a, b) => `<path d="M${a} ${b}v6" stroke="${G2}" stroke-width=".8"/><circle class="tw" cx="${a}" cy="${b + 7}" r="1.6" fill="${YE}"/>`);
const film = (x, y, s = 1) => g(rc(-24, -14, 48, 26, '#222', 2) + [-20, -12, -4, 4, 12, 20].map(a => rc(a - 2, -12, 4, 3, CR, .5) + rc(a - 2, 7, 4, 3, CR, .5)).join('') + rc(-18, -7, 36, 12, '#5b4a6a', 1) + couple(0, 5, .32), `translate(${x} ${y}) scale(${s})`);
const drone = (x, y, s = 1) => g(rc(-8, -4, 16, 8, '#444', 3) + p('M-8 -2l-10 -6M8 -2l10 -6M-8 2l-10 6M8 2l10 6') + [[-20, -9], [20, -9], [-20, 9], [20, 9]].map(([a, b]) => el(a, b, 8, 2, '#cfe3f2')).join('') + cn(0, 4, 2, R), `translate(${x} ${y}) scale(${s})`);
const book = (x, y, s = 1) => g(p('M-24 -16q12 -4 24 2v30q-12 -6 -24 -2z', CR) + p('M24 -16q-12 -4 -24 2v30q12 -6 24 -2z', WH) + rc(-20, -10, 16, 12, '#cfe3f2', 1) + couple(-12, 2, .25) + rc(4, -10, 16, 12, PK, 1), `translate(${x} ${y}) scale(${s})`);
const print = (x, y, s = 1) => g(rc(-18, -12, 36, 16, GY, 3) + rc(-12, -4, 24, 26, WH, 1) + rc(-9, -1, 18, 15, '#cfe3f2', 0) + couple(0, 13, .28), `translate(${x} ${y}) scale(${s})`);
const key = (x, y) => c(x - 8, y, 6, G) + cn(x - 8, y, 2, '#fff8') + p(`M${x - 2} ${y}h16v5M${x + 9} ${y}v4`, 'none', `stroke="${G}" stroke-width="2.4"`);
const clip = (x, y, s = 1) => g(rc(-14, -20, 28, 36, '#d9a066', 2) + rc(-10, -16, 20, 28, WH, 1) + rc(-5, -23, 10, 6, GY, 2) + [-10, -4, 2, 8].map(t => p(`M-6 ${t}l2 2 3 -4M1 ${t}h6`, 'none', `stroke="${GR}"`)).join(''), `translate(${x} ${y}) scale(${s})`);
const shield = (x, y, s = 1) => g(p('M0 -24l16 6v10c0 12 -8 18 -16 22c-8 -4 -16 -10 -16 -22v-10z', TL) + p('M-6 -4l5 5 8 -9', 'none', 'stroke="#fff" stroke-width="2"'), `translate(${x} ${y}) scale(${s})`);
const gen = (x, y, s = 1) => g(rc(-20, -18, 40, 18, OR, 3) + rc(-14, -14, 14, 10, '#333', 1) + p('M8 -14l-4 6h5l-3 6', 'none', `stroke="${YE}" stroke-width="1.6"`) + c(-12, 2, 3, '#333') + c(12, 2, 3, '#333'), `translate(${x} ${y}) scale(${s})`);
const bottle = (x, y, s = 1) => g(p('M-4 -28h8v4l3 4v20h-14v-20l3 -4z', '#dff3fb') + rc(-7, -16, 14, 8, R, 0) + tx(0, -10.5, 'P♥K', 4, '#fff'), `translate(${x} ${y}) scale(${s})`);
const box = (x, y, s = 1) => g(rc(-14, -10, 28, 12, PK, 2) + p('M-14 -10l4 -6h20l4 6', CR) + cn(-6, -13, 2.5, YE) + cn(0, -13, 2.5, OR2) + cn(6, -13, 2.5, '#d9a066') + p('M0 -10v12', 'none', `stroke="${G}" stroke-width="1.6"`), `translate(${x} ${y}) scale(${s})`);
const cup = (x, y, s = 1) => g(p('M-6 -10h12l-1 10h-10z', '#c9c9cf') + el(0, 0, 9, 2.5, '#c9c9cf') + `<path class="st" d="M-2 -13q-2 -3 0 -6M2 -13q-2 -3 0 -6" fill="none" stroke="${GY}" stroke-width=".8"/>`, `translate(${x} ${y}) scale(${s})`);
const idli = (x, y) => el(x, y, 6, 3, WH) + el(x + 9, y + 1, 6, 3, WH);
const counter = (x, y, w = 60) => rc(x - w / 2, y - 18, w, 18, R, 2) + rc(x - w / 2 - 3, y - 22, w + 6, 4, G, 1) + p(`M${x - w / 2 + 4} ${y - 22}v-16h${w - 8}v16`, 'none', `stroke="${G}"`) + p(`M${x - w / 2} ${y - 38}h${w}`, 'none', `stroke="${OR}" stroke-width="3"`);
const dosa = (x, y) => el(x, y, 16, 4, '#e8b04a') + p(`M${x - 14} ${y}q14 -10 28 0`, 'none', 'stroke-width=".6"');
const lantern = (x, y) => p(`M${x} ${y - 14}v4`) + rc(x - 4, y - 10, 8, 10, OR, 2) + `<circle class="tw" cx="${x}" cy="${y - 5}" r="2" fill="${YE}"/>`;
const ring = (x, y, r = 7) => c(x, y, r, 'none', `stroke="${G}" stroke-width="2.2"`) + p(`M${x - 3} ${y - r - 1}l3 -5 3 5z`, '#dff3fb');
const coneH = (x, y, s = 1) => g(p('M-3 0l20 -20 4 4 -20 20z', '#4d2a14') + p('M-3 0l-3 4 4 -1z', '#4d2a14'), `translate(${x} ${y}) scale(${s})`);
const cushion = (x, y, col) => el(x, y, 10, 5, col) + p(`M${x - 8} ${y - 2}h16`, 'none', `stroke="${G}" stroke-dasharray="1.5 1.5"`);
const fan = (x, y) => p(`M${x} ${y}l-10 -14a12 12 0 0 1 20 0z`, PK) + p(`M${x} ${y}v8`, 'none', `stroke="${BR}" stroke-width="2"`);
const slippers = (x, y) => el(x - 4, y, 3, 7, BR) + el(x + 4, y, 3, 7, BR);
const post = (x, y, h = 48) => rc(x - 3, y - h, 6, h, '#b5673a', 1) + thoranam(x - 14, x + 14, y - h + 8) + cn(x, y - h - 3, 3, YE) + p(`M${x - 3} ${y - h + 20}h6M${x - 3} ${y - h + 26}h6`, 'none', `stroke="${YE}" stroke-width="2"`);
const people = (x, y, n, s = .7) => Array.from({ length: n }, (_, i) => person(x + (i - (n - 1) / 2) * 13 * s * 1.4, y, s, { k: i % 2 ? 'm' : 'f', c: [PU, TL, OR2, PK2, BL][i % 5], b: CR })).join('');
const temple = (x, y, s = 1) => g(rc(-26, -24, 52, 24, CR, 1) + p('M-16 -24l4 -12h24l4 12z', OR) + p('M-10 -36l3 -9h14l3 9z', OR) + p('M-5 -45l2 -6h6l2 6z', OR) + cn(0, -53, 2, G) + rc(-6, -14, 12, 14, BR, 6) + pillar(-22, 0, 20, WH) + pillar(15, 0, 20, WH), `translate(${x} ${y}) scale(${s})`);
const sun = (x, y, r) => cn(x, y, r, '#ffcf6b', 'opacity=".85"') + cn(x, y, r * 1.6, '#ffcf6b', 'opacity=".2"');
const sash = (x, y) => p(`M${x - 6} ${y - 26}l12 22`, 'none', `stroke="${PK2}" stroke-width="3.5"`);
const tikka = (x, y) => cn(x, y, 1.4, R);
const rice = (x, y) => Array.from({ length: 8 }, (_, i) => `<ellipse cx="${x + (i % 4) * 3}" cy="${y + Math.floor(i / 4) * 2}" rx="1" ry=".5" fill="${WH}" stroke="#ccc" stroke-width=".3"/>`).join('');
const floor = (y = 90) => `<path d="M0 ${y}H160" stroke="${G}" stroke-width=".8" opacity=".5"/>`;
const hallBack = () => drape(10, 150, 6, R) + bulbs(6, 6, 154, 6, 5, 16);

/* ---- per item ---- */
const PICS = {
  /* decoration */
  'Stage decoration': () => hallBack() + pillar(26, 84, 52) + pillar(127, 84, 52) + garland(26, 32, 134, 32, 8, 12) + platform(80, 90, 110) + sofa(80, 84, 36) + couple(80, 72, .55) + mari(40, 80, 5) + mari(120, 80, 5) + sh(80, 92, 50),
  'Muhurtham mandap': () => pillar(36, 86, 52) + pillar(117, 86, 52) + p('M30 30l50 -20 50 20z', R) + p('M30 30h100', 'none', `stroke="${G}" stroke-width="2"`) + garland(36, 34, 124, 34, 6, 9, 'mj') + fire(80, 86, .8) + couple(80, 86, .62) + banana(20, 88, 40) + banana(140, 88, 40),
  'Entrance arch': () => p('M30 90V48a50 40 0 0 1 100 0v42', 'none', `stroke="${G}" stroke-width="5"`) + curve(30, 88, 30, 50, 0, 7, (a, b) => mari(a, b, 3.5)) + curve(130, 88, 130, 50, 0, 7, (a, b) => mari(a, b, 3.5)) + curve(32, 46, 128, 46, -22, 12, (a, b, i) => i % 2 ? rose(a, b, 3.6) : jas(a, b, 3.4)) + people(80, 90, 2, .6) + floor(),
  'Pathway decor': () => p('M60 100L72 40h16l12 60z', '#f6e7c1') + [0, 1, 2, 3].map(i => lampStand(56 - i * 3 + i * 0, 98 - i * 15, 1 - i * .18) + lampStand(104 + i * 3, 98 - i * 15, 1 - i * .18)).join('') + curve(70, 95, 76, 45, 0, 8, (a, b) => cn(a, b, 1.6, PK2)) + curve(90, 95, 84, 45, 0, 8, (a, b) => cn(a, b, 1.6, PK2)) + arch(80, 40),
  'Welcome name board': () => board(80, 92, 74, 46, tx(80, 58, 'Welcome', 7, G) + tx(80, 72, 'Priya ♥ Karthik', 10, MR) + tx(80, 81, '14 · 02 · 2027', 5, GY)) + flower(46, 34, 7, PK2) + flower(114, 34, 7, PK2) + leaf(40, 40, 12, 120) + leaf(120, 40, 12, 60) + rose(56, 30, 4) + rose(104, 30, 4),
  'Selfie and photo booth': () => rc(34, 12, 92, 70, '#fce6ea', 4) + curve(34, 12, 126, 12, 0, 12, (a, b) => flower(a, b + 2, 5, [PK2, WH, PK][Math.round(a) % 3])) + tx(80, 38, 'Oh Snap!', 11, R) + couple(80, 82, .7) + phone(130, 70, .9, rc(-7, -15, 14, 24, '#fce6ea', 2) + couple(0, 7, .2)) + floor(),
  'Ceiling and drape decor': () => [0, 1, 2, 3].map(i => p(`M${i * 40} 0q20 30 40 0`, 'none', `stroke="${[WH, PK, WH, PK][i]}" stroke-width="6" opacity=".95"`)).join('') + chandelier(80, 50) + curve(10, 20, 10, 60, 0, 5, (a, b) => jas(a, b, 2.5)) + curve(150, 20, 150, 60, 0, 5, (a, b) => jas(a, b, 2.5)) + table(80, 92, 50) + people(80, 92, 3, .55),
  'Lighting and fairy lights': () => `<rect x="0" y="0" width="160" height="100" fill="#2a1430" opacity=".25"/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${10 + i * 15} 0v${50 + (i % 3) * 12}" stroke="#6b5a3a" stroke-width=".5"/>` + Array.from({ length: 6 }, (_, j) => `<circle class="tw" cx="${10 + i * 15}" cy="${8 + j * 10}" r="1.8" fill="${YE}" style="animation-delay:${(i + j) % 5 * .3}s"/>`).join('')).join('') + couple(80, 92, .7),
  'Fresh flower decor': () => garland(10, 14, 150, 14, 10, 14, 'mjr') + bouquet(40, 70, 1.1) + bouquet(120, 70, 1.1) + rose(80, 56, 9) + flower(66, 70, 7, WH) + flower(94, 70, 7, PK) + leaf(70, 80, 14, 160) + leaf(90, 80, 14, 20) + mari(80, 80, 6),
  'Thoranam (mango leaf and flower)': () => rc(36, 22, 88, 70, CR, 1) + rc(48, 30, 64, 62, BR, 1) + thoranam(28, 132, 22) + mari(30, 22, 4) + mari(130, 22, 4) + kolam(80, 94, 12),
  'Banana tree entrance': () => banana(34, 92, 64) + banana(126, 92, 64) + p('M48 92V40h64v52', 'none', `stroke="${G}" stroke-width="2"`) + thoranam(48, 112, 40) + people(80, 92, 2, .55) + floor(92),
  'Diya and lamp decor': () => lampStand(40, 90, 1.6) + lampStand(120, 90, 1.6) + curve(56, 78, 104, 78, 0, 5, (a, b) => diya(a, b, .8)) + curve(60, 92, 100, 92, 0, 4, (a, b) => diya(a, b, .7)) + kolam(80, 60, 10),
  'Kolam and rangoli': () => kolam(80, 54, 34) + curve(46, 54, 114, 54, 0, 6, (a, b, i) => i % 2 ? mari(a, b - 14, 3) : flower(a, b + 14, 3, PK2)) + diya(40, 82, .8) + diya(120, 82, .8),
  'Swing (oonjal) for nalangu and haldi': () => swing(80, 92, 44) + person(72, 78, .55, { c: OR }) + person(88, 78, .55, { k: 'm', c: YE }) + mari(30, 86, 5) + mari(130, 86, 5) + floor(92),
  'Haldi backdrop': () => Array.from({ length: 12 }, (_, i) => curve(8 + i * 13, 0, 8 + i * 13, 60, 0, 7, (a, b) => mari(a, b, 2.6))).join('') + umbrella(30, 30, .8, YE) + umbrella(130, 30, .8, OR) + cushion(80, 86, YE) + person(80, 84, .6, { c: YE }) + pot(112, 90, .5, '#f2c200'),
  'Mehendi seating setup': () => umbrella(40, 28, 1, PU) + umbrella(120, 28, 1, PK2) + cushion(44, 84, TL) + cushion(68, 86, PK2) + cushion(92, 86, OR) + cushion(116, 84, PU) + rc(66, 66, 28, 6, '#d9a066', 2) + hand(80, 56, .55) + bulbs(0, 8, 160, 8, 6, 14),
  'Dining hall decor': () => chandelier(80, 40) + table(46, 90, 50, WH) + table(116, 90, 50, WH) + vase(46, 72, .7) + vase(116, 72, .7) + drape(0, 160, 2, PK),
  'Table centrepieces': () => table(80, 94, 110, WH) + vase(80, 76, 1.4) + [-30, 30].map(d => p(`M${80 + d} 78v-14`, 'none', `stroke="${CR}" stroke-width="4"`) + `<path class="fl2" d="M${80 + d} 62c-2 -3 0 -6 0 -8c1.5 3 3 5 0 8z" fill="${OR}"/>`).join('') + plate(46, 82, 8, [WH]) + plate(114, 82, 8, [WH]),
  'Plate decor (seer varisai thattu)': () => [0, 1, 2].map(i => plate(40 + i * 40, 82, 16, [[OR, '#e84a4a', LG], [R, G, PK2], [YE, OR2, LG]][i]) + (i === 1 ? rc(66, 60, 28, 12, R, 2) + p('M66 66h28', 'none', `stroke="${G}" stroke-width="1.5"`) : '') + (i === 0 ? coconut(40, 68, 6) : '') + (i === 2 ? flower(120, 70, 6, PK2) : '')).join('') + garland(10, 20, 150, 20, 4, 12) + tx(80, 44, '21 thattu', 8, MR),
  'Aarthi plate decor': () => el(80, 74, 34, 11, G) + el(80, 72, 28, 8, '#f6d36a') + diya(80, 68, 1.2) + cn(62, 70, 4, R) + cn(98, 70, 4, OR2) + curve(50, 76, 110, 76, 4, 8, (a, b) => flower(a, b, 2.6, PK2)) + rice(66, 76),
  'Car decoration': () => car(80, 82, 1.9) + garland(40, 58, 120, 58, 4, 10, 'rj') + rose(80, 66, 5) + p('M44 70q36 -8 72 0', 'none', `stroke="${R}" stroke-width="2"`) + heart(80, 52, 6, R) + floor(92),
  'Couple entry setup (petal shower, cold pyro)': () => pyro(22, 90) + pyro(40, 90) + pyro(120, 90) + pyro(138, 90) + couple(80, 90, .9) + Array.from({ length: 14 }, (_, i) => `<ellipse class="pt2" cx="${50 + (i * 23) % 60}" cy="${(i * 13) % 50}" rx="2" ry="3" fill="${[PK2, R, PK][i % 3]}" style="animation-delay:${-i * .4}s"/>`).join(''),
  'Balloon decor': () => p('M16 92Q80 -30 144 92', 'none', 'stroke-width=".5"') + curve(16, 92, 144, 92, -80, 16, (a, b, i) => balloon(a, b - 6, 7, [PK, G2, WH, PK2][i % 4])) + tx(80, 76, 'Oh Baby!', 9, R),
  'Home entrance decor': () => house(80, 90, 1.9) + thoranam(50, 110, 46) + kolam(80, 96, 12) + diya(54, 90, .8) + diya(106, 90, .8) + bulbs(42, 30, 118, 30, -6, 10),
  'First night room decor': () => bed(80, 88, 1.6) + heart(92, 66, 12, PK2) + Array.from({ length: 16 }, (_, i) => cn(52 + (i * 37) % 70, 66 + (i * 7) % 18, 1.8, R)) .join('') + curve(16, 6, 144, 6, 0, 18, (a, b) => p(`M${a} ${b}v${12 + (a % 9)}`, 'none', 'stroke-width=".5"') + jas(a, b + 13 + (a % 9), 2)) + [36, 132].map(x => rc(x - 2, 82, 4, 8, CR, 1) + `<path class="fl2" d="M${x} 81c-2 -3 0 -6 0 -7c1.5 2 3 4 0 7z" fill="${OR}"/>`).join(''),
  /* flowers */
  'Wedding garlands (maalai)': () => [50, 110].map(x => p(`M${x - 16} 16q16 90 32 0`, 'none', `stroke="${GR}"`) + curve(x - 16, 16, x + 16, 16, 34, 14, (a, b, i) => i % 3 === 1 ? rose(a, b, 3.6) : jas(a, b, 3.4))).join('') + rose(50, 84, 5) + rose(110, 84, 5) + tx(80, 22, 'maalai', 8, MR),
  'Bridal hair flowers (poo jadai)': () => c(80, 22, 14, HR) + braid(80, 96, 74) + rose(80, 22, 4) + jas(72, 20, 3) + jas(88, 20, 3) + p('M60 40q20 -8 40 0', 'none', `stroke="${G}" stroke-width="1.5"`),
  'Bouquets': () => bouquet(80, 56, 2.2),
  'Flower jewellery for haldi and mehendi': () => necklace(80, 44, 1.8, 'fl') + [50, 110].map(x => p(`M${x} 18v10`) + jas(x, 30, 3) + rose(x, 37, 3) + jas(x, 44, 2.6)).join('') + curve(50, 80, 110, 80, 0, 9, (a, b) => mari(a, b, 3)),
  'Petal baskets': () => basket(80, 80, 2.4, Array.from({ length: 16 }, (_, i) => `<ellipse cx="${-12 + (i * 5) % 24}" cy="${-11 - (i % 3) * 2}" rx="2.4" ry="1.6" fill="${[R, PK2, PK, OR][i % 4]}"/>`).join('')) + Array.from({ length: 7 }, (_, i) => `<ellipse class="pt2" cx="${60 + i * 7}" cy="${10 + (i % 3) * 8}" rx="2" ry="3" fill="${[R, PK2][i % 2]}" style="animation-delay:${-i * .5}s"/>`).join(''),
  'Loose flowers for rituals': () => el(80, 84, 46, 9, '#d9a066') + Array.from({ length: 22 }, (_, i) => (i % 3 ? mari : jas)(44 + (i * 17) % 72, 74 + (i % 4) * 2.5, 3.2)).join('') + betel(46, 72) + leaf(112, 72, 16, -40) + diya(80, 54, 1),
  /* photo */
  'Candid photography': () => couple(70, 90, 1.1) + p('M66 50q4 -4 8 0', 'none') + camera(126, 44, 1.2) + p('M112 44L88 56', 'none', 'stroke-dasharray="2 2"') + sparkle(30, 30) + sparkle(46, 18, 3),
  'Traditional photography': () => people(80, 92, 5, .78) + camera(80, 20, .9) + p('M70 22h-14v8M90 22h14v8', 'none', 'stroke-dasharray="2 2"'),
  'Cinematic wedding film': () => film(80, 54, 2.2) + tx(80, 92, '▶ our story', 8, MR),
  'Drone shots': () => drone(80, 26, 1.6) + `<path d="M80 34L40 96h80z" fill="${YE}" opacity=".15"/>` + temple(80, 94, .8) + people(46, 94, 2, .4) + people(116, 94, 2, .4),
  'Pre-wedding shoot': () => sun(40, 50, 18) + p('M0 80q40 -14 80 0t80 0v20h-160z', LG) + couple(96, 84, .95) + camera(136, 40, .8) + bird(30, 20) + bird(50, 26),
  'Live streaming': () => screen(80, 80, 96, 60, couple(80, 74, .7) + rc(40, 26, 22, 8, R, 2) + tx(51, 32, 'LIVE', 5.5, '#fff')) + p('M80 80v8M64 90h32') + tx(118, 32, '👁 214', 5, '#fff'),
  'LED wall live screen': () => screen(80, 66, 128, 62, couple(80, 60, .85) + garland(28, 10, 132, 10, 4, 10)) + people(80, 98, 6, .55),
  'Instant photo prints': () => print(66, 64, 2) + g(rc(-12, -14, 24, 28, WH, 1) + rc(-9, -11, 18, 16, '#cfe3f2', 0) + couple(0, 4, .25), 'translate(126 56) rotate(10)'),
  'Album design': () => book(80, 60, 2.4),
  /* beauty */
  'Bridal makeup': () => mirror(56, 90, 2) + person(56, 82, 1, { c: R }) + palette(122, 84) + lipstick(110, 70, 1.2) + brush(132, 72, 1.2),
  'Groom styling': () => mirror(60, 90, 2) + person(60, 82, 1, { k: 'm', c: CR }) + p('M118 40l12 30M130 40l-12 30', 'none', `stroke="${GY}" stroke-width="2"`) + c(116, 36, 4, 'none') + c(132, 36, 4, 'none'),
  'Family makeup': () => people(80, 92, 3, 1.05) + brush(36, 50, 1.4) + palette(128, 46) + sparkle(80, 20),
  'Hairstyling': () => c(80, 44, 22, HR) + c(80, 18, 12, HR) + curve(64, 14, 96, 14, -8, 8, (a, b) => jas(a, b, 2.8)) + c(80, 48, 14, SK) + rose(98, 22, 4) + p('M60 70q20 30 40 0', 'none', `stroke="${HR}" stroke-width="8"`),
  'Saree draping': () => person(80, 92, 2.1, { c: R }) + p('M70 40q-20 30 -10 52', 'none', `stroke="${G}" stroke-width="2.5"`) + Array.from({ length: 5 }, (_, i) => p(`M${64 + i * 4} 92v-16`, 'none', `stroke="${MR}" stroke-width=".7"`)).join(''),
  'Mehendi artist': () => hand(64, 52, 2) + coneH(104, 72, 1.6) + flower(124, 30, 6, OR) + flower(30, 24, 5, PK2),
  'Nail art': () => hand(80, 52, 2.2, false) + [-14, -8, -2, 4, 10].map((d, i) => el(80 + d * 2.2 + 1, 18 + [8, 0, -4, 0, 8][i] * 2.1 + 4, 2.6, 3.6, [R, PK2, G, PK2, R][i])).join(''),
  'Bridal jewellery rental': () => necklace(80, 50, 2.2) + [44, 116].map(x => p(`M${x} 30v8`) + c(x, 44, 5, G) + cn(x, 44, 2, R)).join('') + tx(80, 92, 'temple set', 7, MR),
  'Groom costume rental': () => p('M58 12h44l4 20 -6 60h-40l-6 -60z', CR) + p('M80 12v80', 'none', `stroke="${G}"`) + [24, 36, 48, 60].map(y => cn(84, y, 1.6, G)).join('') + p('M58 12q22 10 44 0', 'none', `stroke="${G}" stroke-width="2"`) + p('M70 4h20', 'none', 'stroke-width="2"') + tx(130, 50, 'veshti', 6, MR),
  /* food */
  'Catering, veg or non-veg': () => pot(50, 80, 1.6) + pot(110, 80, 1.6, '#b0b0b8') + leafPlate(80, 94, .9) + p('M130 40h10l-2 20h-6z', '#c9c9cf'),
  'Banana leaf serving': () => leafPlate(80, 64, 2.3) + rice(76, 58),
  'Live food counters': () => counter(80, 92, 90) + dosa(66, 64) + dosa(96, 64) + person(80, 66, .6, { k: 'm', c: WH }) + c(80, 30, 4, WH),
  'Welcome drinks': () => rc(40, 74, 80, 6, '#d9a066', 1) + glass(52, 74, 1.3, PK) + glass(80, 74, 1.3, OR) + glass(108, 74, 1.3, '#d7b8f0') + tx(80, 26, 'Rose milk · Panakam', 7, MR),
  'Early morning tiffin for muhurtham': () => sun(130, 24, 10) + leafPlate(70, 80, 1.6) + idli(56, 72) + c(84, 72, 4, '#e8c06a') + cup(124, 86, 1.6),
  'Sweet and snack boxes': () => box(56, 82, 2) + box(112, 76, 1.5) + cn(36, 50, 5, YE) + cn(126, 40, 5, OR2) + cn(140, 54, 4, '#d9a066'),
  'Wedding cake': () => cake(80, 92, 2.4) + couple(80, 33, .3),
  'Beeda and paan counter': () => counter(80, 92, 90) + [60, 80, 100].map(x => p(`M${x} 66l-6 -10h12z`, LG) + cn(x, 56, 1.5, R)).join('') + betel(130, 40),
  'Named water bottles': () => bottle(56, 86, 1.6) + bottle(80, 90, 1.8) + bottle(104, 86, 1.6),
  /* music */
  'Nadaswaram and thavil': () => nadas(56, 88, 2) + drum(110, 74, 1.6) + note(30, 30) + note(134, 26) + note(84, 20, .8),
  'Live band or orchestra': () => platform(80, 94, 130) + person(48, 86, .75, { k: 'm', c: BL }) + mic(48, 86, .8) + speaker(20, 88, 1.2) + speaker(140, 88, 1.2) + p('M90 80l20 -8v14', 'none', `stroke="${BR}" stroke-width="3"`) + drum(116, 80) + note(80, 30) + note(104, 22, .8),
  'DJ': () => `<path d="M40 0L20 100h40z" fill="${PU}" opacity=".25"/><path d="M120 0L100 100h40z" fill="${PK2}" opacity=".25"/>` + rc(40, 62, 80, 30, '#222', 3) + c(62, 74, 9, '#444') + c(98, 74, 9, '#444') + cn(62, 74, 2, R) + cn(98, 74, 2, R) + person(80, 62, .7, { k: 'm', c: '#222' }) + note(30, 30) + note(130, 30),
  'Sangeet choreographer': () => people(80, 90, 3, 1) + note(30, 30) + note(130, 26) + p('M60 30q20 -14 40 0', 'none', 'stroke-dasharray="2 3"') + tx(80, 20, '5 6 7 8!', 8, R),
  'Anchor and emcee': () => person(80, 92, 1.5, { k: 'm', c: TL }) + mic(96, 70, .9) + note(40, 30) + `<path d="M116 30q8 -14 20 -6q8 10 -4 16l-8 6v-6q-12 -2 -8 -10z" fill="${WH}" ${S}/>` + tx(126, 32, 'Hi!', 6, R),
  'Games host for nalangu': () => coconut(80, 76, 12) + couple(80, 94, .5) + people(30, 94, 2, .5) + people(130, 94, 2, .5) + ring(120, 40) + tx(52, 32, 'Find it!', 8, R),
  'Kids entertainment': () => balloon(36, 30, 8, PK) + balloon(52, 26, 8, G2) + balloon(124, 28, 8, BL) + person(80, 92, .9, { k: 'm', c: OR }) + p('M66 40l28 0l-14 -16z', PU) + cn(80, 22, 2, YE) + sparkle(110, 50) + people(120, 94, 2, .45),
  'Cold pyro and special effects': () => pyro(30, 92) + pyro(60, 92) + pyro(100, 92) + pyro(130, 92) + `<rect x="0" y="80" width="160" height="20" fill="${WH}" opacity=".5"/>` + sparkle(80, 30, 6),
  /* rituals */
  'Priest (vadhyar)': () => person(80, 88, 1.4, { k: 'm', c: OR, b: OR }) + fire(118, 92, 1) + diya(40, 88, 1) + book(46, 56, .5),
  'Pooja items': () => el(80, 80, 50, 12, G) + cn(52, 74, 6, '#f2c200') + cn(68, 72, 6, R) + rice(78, 70) + coconut(104, 68, 7) + betel(122, 76) + diya(62, 58, .9) + p('M90 50v18', 'none', `stroke="${BR}"`) + `<path class="st" d="M90 48q-3 -6 0 -10q3 -4 0 -8" fill="none" stroke="${GY}" stroke-width=".8"/>`,
  'Homam setup': () => fire(80, 84, 2) + rc(48, 84, 64, 8, '#b5673a', 1) + [52, 108].map(x => diya(x, 82, .8)).join('') + p('M30 92h100', 'none', `stroke="${G}"`) + rice(36, 88),
  'Seer varisai items': () => [0, 1, 2, 3].map(i => plate(28 + i * 35, 80, 13, [[OR, R, LG], [R, R, G], [YE, YE, OR], [WH, PK2, WH]][i])).join('') + rc(54, 44, 52, 16, R, 2) + p('M54 52h52', 'none', `stroke="${G}" stroke-width="2"`) + tx(80, 36, 'sarees · fruits · sweets', 6, MR),
  'Kasi yatra items (umbrella, fan, slippers)': () => umbrella(56, 40, 2, R) + fan(110, 60) + slippers(110, 84) + book(130, 52, .4),
  'Coconut and betel arrangements': () => el(80, 82, 48, 11, G) + coconut(62, 68, 10) + coconut(98, 68, 10) + betel(80, 74) + betel(70, 78) + betel(90, 78) + mari(44, 76, 4) + mari(116, 76, 4),
  /* invites */
  'Printed invitations': () => g(rc(-26, -34, 52, 68, R, 3) + rc(-22, -30, 44, 60, 'none', 2, `stroke="${G}"`) + tx(0, -10, 'Priya', 9, G2) + tx(0, 0, '&amp;', 6, G2) + tx(0, 11, 'Karthik', 9, G2) + mari(0, -22, 3), 'translate(70 52) rotate(-6)') + env(122, 74, 1.2),
  'Digital and video invites': () => phone(80, 60, 2.4, rc(-7, -15, 14, 24, MR, 2) + couple(0, 5, .22) + tx(0, -9, 'save the date', 2.4, G2)) + `<path d="M108 34l8 -4v8z" fill="${TL}"/>` + tx(124, 44, '▶', 8, TL),
  'Wedding website': () => rc(24, 14, 112, 74, WH, 4) + rc(24, 14, 112, 10, '#eee', 4) + cn(32, 19, 2, R) + cn(39, 19, 2, OR) + cn(46, 19, 2, LG) + tx(80, 40, 'Priya &amp; Karthik', 9, MR) + couple(80, 76, .55) + rc(102, 54, 28, 22, '#cfe3f2', 2) + p('M108 64l6 6 10 -10', 'none', `stroke="${R}"`),
  'Thamboolam bags and return gifts': () => g(p('M-14 -16h28l-3 28h-22z', R) + p('M-7 -16v-6a7 7 0 0 1 14 0v6', 'none') + tx(0, 2, 'P♥K', 5, G2), 'translate(56 70) scale(1.6)') + gift(112, 82, 1.6, G) + coconut(126, 54, 6),
  'Welcome hampers for guests': () => basket(80, 82, 2.6, cn(-6, -14, 4, OR) + cn(4, -15, 4, R) + rc(-12, -20, 6, 10, '#dff3fb', 1) + rc(6, -22, 6, 12, YE, 1)) + p('M60 40q20 -10 40 0', 'none', `stroke="${R}" stroke-width="2"`) + tx(80, 30, 'Welcome!', 8, R),
  'Signage and place cards': () => board(56, 92, 52, 30, tx(56, 56, 'Dining →', 8, MR)) + g(p('M-12 0l12 -10l12 10z', CR) + tx(0, -3, 'Amma', 4, MR), 'translate(118 70) scale(1.6)'),
  'Thank-you cards': () => g(rc(-24, -18, 48, 36, CR, 3) + tx(0, -2, 'Thank you', 9, R) + heart(0, 6, 4, PK2), 'translate(80 54) rotate(4) scale(1.6)'),
  /* guests and logistics */
  'Mahal and venue': () => temple(80, 90, 1.7) + banana(20, 92, 40) + banana(140, 92, 40) + bulbs(20, 20, 140, 20, 6, 14),
  'Guest rooms': () => rc(30, 20, 100, 72, CR, 2) + [0, 1, 2].map(r => [0, 1, 2, 3].map(cc => rc(38 + cc * 23, 28 + r * 20, 16, 12, (r + cc) % 3 ? '#cfe3f2' : YE, 1)).join('')).join('') + bed(80, 92, .5) + key(130, 30),
  'Guest transport': () => bus(80, 84, 2) + p('M0 88H160', 'none', `stroke="${GY}" stroke-dasharray="6 4"`),
  'Bridal car': () => car(80, 80, 2) + p('M60 52h40', 'none', `stroke="${R}" stroke-width="2"`) + rose(80, 52, 5) + floor(90),
  'Vintage car or horse for entry': () => horse(110, 88, 1.6) + person(110, 54, .55, { k: 'm', c: CR }) + umbrella(48, 40, 1.2, G) + person(48, 90, .9, { k: 'm', c: R }),
  'Valet parking': () => car(56, 84, 1.2, BL) + car(112, 84, 1.2, R) + key(84, 30) + person(84, 90, .7, { k: 'm', c: '#222' }) + tx(140, 30, 'P', 18, BL),
  'Day coordinator': () => person(66, 92, 1.4, { c: TL }) + clip(118, 58, 1.4) + p('M58 52l-6 -6', 'none', 'stroke-width="2"') + tx(118, 92, 'on time ✓', 6, GR),
  'Welcome team and ushers': () => people(80, 92, 4, 1) + p('M30 52q50 -20 100 0', 'none', `stroke="${R}" stroke-width="2"`) + tx(80, 40, 'Vanakkam', 9, R),
  'Power backup': () => gen(64, 86, 1.8) + p('M100 82h20v-40', 'none', 'stroke-width="2"') + chandelier(124, 70),
  'Security': () => shield(70, 60, 1.6) + person(116, 92, 1.2, { k: 'm', c: '#2a2a33' }) + rc(100, 52, 32, 6, '#2a2a33', 1)
};
function arch(x, y) { return p(`M${x - 14} ${y + 4}v-14a14 14 0 0 1 28 0v14`, 'none', `stroke="${G}" stroke-width="2"`) + curve(x - 14, y - 10, x + 14, y - 10, -8, 6, (a, b) => mari(a, b, 2.2)); }
function bird(x, y) { return `<path d="M${x - 5} ${y}q2.5 -3 5 0q2.5 -3 5 0" fill="none" stroke="#5a4a3a" stroke-width=".8"/>`; }

/* functions */
const FPICS = {
  ponnu: () => sofa(50, 88, 40, TL) + people(50, 80, 2, .55) + sofa(116, 88, 40, PK2) + people(116, 80, 2, .55) + table(83, 98, 26) + cup(78, 80, .7) + cup(88, 80, .7) + plate(83, 84, 6, [YE, OR]),
  nichayam: () => plate(50, 80, 16, [OR, R, LG]) + plate(110, 80, 16, [YE, G, R]) + ring(80, 46, 8) + ring(92, 46, 8) + people(30, 94, 1, .55) + people(130, 94, 1, .55) + p('M66 70l28 0', 'none', 'stroke-dasharray="2 2"') + tx(80, 22, 'lagna patrikai', 7, MR),
  preshoot: () => sun(130, 40, 16) + p('M0 82q40 -14 80 0t80 0v20h-160z', LG) + couple(70, 86, 1) + camera(34, 40, .9) + bird(110, 20),
  bachelor: () => `<path d="M80 0L50 100h60z" fill="${PU}" opacity=".2"/>` + people(80, 92, 3, .85) + glass(36, 50, 1.2, OR) + glass(124, 50, 1.2, '#d7b8f0') + note(80, 20),
  bachelorette: () => balloon(26, 30, 9, PK) + balloon(44, 22, 9, G2) + balloon(120, 24, 9, WH) + balloon(138, 32, 9, PK2) + people(80, 92, 3, .95) + sash(80, 92) + tx(80, 20, 'Bride to be', 9, R),
  pandhakaal: () => post(80, 92, 62) + diya(52, 90, .9) + diya(108, 90, .9) + coconut(126, 82, 7) + kolam(80, 96, 10),
  sumangali: () => people(80, 92, 4, .9) + lampStand(18, 92, 1.1) + lampStand(142, 92, 1.1) + leafPlate(80, 96, .6) + garland(10, 10, 150, 10, 4, 12, 'jm'),
  nalangu: () => swing(80, 92, 40) + couple(80, 80, .55) + coconut(36, 84, 7) + people(132, 94, 2, .5) + kolam(80, 96, 8),
  haldi: () => Array.from({ length: 10 }, (_, i) => curve(10 + i * 16, 0, 10 + i * 16, 40, 0, 5, (a, b) => mari(a, b, 2.6))).join('') + cushion(80, 88, YE) + person(80, 86, .9, { c: YE }) + pot(38, 90, .7, '#f2c200') + person(124, 90, .75, { c: OR }),
  mehendi: () => hand(56, 52, 1.7) + hand(104, 52, 1.7) + umbrella(20, 24, .7, PU) + umbrella(140, 24, .7, PK2) + coneH(80, 86, 1.2),
  sangeet: () => platform(80, 96, 150) + people(80, 88, 4, .95) + note(26, 26) + note(136, 22) + `<path d="M30 0L10 90h40z" fill="${PK}" opacity=".2"/><path d="M130 0L110 90h40z" fill="${G2}" opacity=".2"/>`,
  cocktail: () => bulbs(0, 8, 160, 8, 8, 16) + table(80, 96, 56) + glass(70, 78, 1.1, PK) + glass(90, 78, 1.1, OR) + people(30, 94, 2, .6) + people(130, 94, 2, .6),
  mappillai: () => car(56, 86, 1.4) + garland(32, 70, 80, 70, 3, 6) + person(110, 90, .9, { k: 'm', c: CR }) + nadas(138, 92, .9) + umbrella(110, 44, .7, G),
  kasi: () => person(80, 92, 1.4, { k: 'm', c: CR, b: OR }) + umbrella(80, 30, 1.4, R) + fan(110, 72) + slippers(56, 92) + book(120, 52, .35),
  muhurtham: () => pillar(28, 92, 60) + pillar(125, 92, 60) + p('M22 32l58 -22 58 22z', R) + garland(28, 36, 132, 36, 6, 10) + couple(80, 90, 1) + fire(80, 94, .7) + p('M76 62q4 3 8 0', 'none', `stroke="${G}" stroke-width="1.5"`),
  reception: () => hallBack() + platform(80, 92, 120) + sofa(80, 86, 40) + couple(80, 80, .7) + people(30, 98, 2, .5) + people(130, 98, 2, .5) + bouquet(124, 70, .7),
  griha: () => house(80, 90, 1.8) + person(80, 90, .7, { c: R }) + kolam(80, 96, 10) + el(46, 76, 8, 3, G) + diya(46, 74, .6) + rice(100, 92),
  maruveedu: () => house(120, 88, 1.2) + couple(56, 74, .7) + leafPlate(56, 92, 1.2) + heart(30, 30, 6, PK2) + heart(90, 24, 4, PK2)
};

window.PICS = PICS; window.FPICS = FPICS;
window.picFor = (item, kind) => { const f = kind === 'func' ? FPICS[item.id] : PICS[item.key || item.name]; return f ? f() : null; };
})();
