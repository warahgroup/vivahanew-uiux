/* Vivaha icon set: custom line icons, 24px grid, drawn in code. */
(() => {
const P = {
  chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.4c-.5.4-1.3 0-1.3-.6V17A2.5 2.5 0 0 1 4 14.5z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" stroke-width="2.6"/>',
  learn: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"/><path d="M12 6.5v13"/>',
  plan: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M9.5 11l1.8 1.8 3.4-3.6"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  heartf: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
  flower: '<circle cx="12" cy="12" r="2.4"/><path d="M12 9.6C10 7 10 4.5 12 3.5c2 1 2 3.5 0 6.1zM14.4 12c2.6-2 5.1-2 6.1 0-1 2-3.5 2-6.1 0zM12 14.4c2 2.6 2 5.1 0 6.1-2-1-2-3.5 0-6.1zM9.6 12c-2.6 2-5.1 2-6.1 0 1-2 3.5-2 6.1 0z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  send: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  whisper: '<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><path d="M12 14.5v2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M19 4.5V9h-4.5"/>',
  thumb: '<path d="M7 10.5V20H4.5V10.5zM7 10.5l3.5-6.5c1.4 0 2.3 1 2 2.4L12 10h5.6a2 2 0 0 1 2 2.4l-1.3 5.8A2.3 2.3 0 0 1 16 20H7"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><circle cx="12" cy="15" r="1.3" fill="currentColor"/>',
  star: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>',
  car: '<path d="M4 16v-3.5l2-4.5h12l2 4.5V16z"/><path d="M4 12.5h16"/><circle cx="8" cy="16.5" r="1.8"/><circle cx="16" cy="16.5" r="1.8"/>',
  rupee: '<path d="M7 5h10M7 9h10M10 5c5 0 5 8 0 8H7l7 6"/>',
  users: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M15.5 14.2a4.5 4.5 0 0 1 5 4.8"/>',
  person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  camera: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.5-2h5L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.3"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  today: '<circle cx="12" cy="13" r="3.5"/><path d="M12 4v2M5 13H3M21 13h-2M6.6 7.6L5.2 6.2M17.4 7.6l1.4-1.4M4 19h16"/>',
  inbox: '<path d="M4 13l2.5-7.5h11L20 13v5.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z"/><path d="M4 13h4.5l1 2.5h5l1-2.5H20"/>',
  leads: '<rect x="4" y="4.5" width="4.5" height="15" rx="1.5"/><rect x="9.75" y="4.5" width="4.5" height="10" rx="1.5"/><rect x="15.5" y="4.5" width="4.5" height="6.5" rx="1.5"/>',
  tasks: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.3l2.4 2.4 4.6-5"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  cmd: '<path d="M9 9V6.5A2.5 2.5 0 1 0 6.5 9H9zm0 0h6m-6 0v6m6-6V6.5A2.5 2.5 0 1 1 17.5 9H15zm0 0v6m0 0h-6m6 0v2.5a2.5 2.5 0 1 0 2.5-2.5H15zm-6 0v2.5A2.5 2.5 0 1 1 6.5 15H9z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  play: '<path d="M8 5.5v13l10-6.5z"/>',
  book: '<path d="M5 4.5h10.5A2.5 2.5 0 0 1 18 7v12.5H7.5A2.5 2.5 0 0 1 5 17z"/><path d="M5 17a2.5 2.5 0 0 1 2.5-2.5H18"/>',
  help: '<circle cx="12" cy="12" r="8"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4"/><path d="M12 16.8h.01" stroke-width="2.6"/>',
  food: '<path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M9 8c0-1.5 1.5-1.5 1.5-3M13.5 8c0-1.5 1.5-1.5 1.5-3"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  glass: '<path d="M7 4h10l-1 7a4 4 0 0 1-8 0z"/><path d="M12 15v5M8.5 20h7"/>',
  lotus: '<path d="M12 19c-2.5-3-2.5-8 0-12 2.5 4 2.5 9 0 12zM12 19c-4-.5-7-3.5-8-8 4 .5 7 3.5 8 8zM12 19c4-.5 7-3.5 8-8-4 .5-7 3.5-8 8z"/>',
  stage: '<path d="M4 18V6h16v12"/><path d="M3 18h18M9 18v-4h6v4"/><path d="M4 6c2.5 3 5.5 3 8 0 2.5 3 5.5 3 8 0"/>',
  quote: '<path d="M6 4h9l3 3v13H6z"/><path d="M9 11h6M9 14.5h6M9 8h3"/>',
  share: '<circle cx="17.5" cy="6" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18" r="2.5"/><path d="M8.7 10.8l6.6-3.6M8.7 13.2l6.6 3.6"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  photo: '<rect x="4" y="5" width="16" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 16.5l5-4.5 4 3.5 2.5-2 4.5 4"/>',
  wa: '<path d="M5 19l1.2-3.6A7.5 7.5 0 1 1 9 18.2z"/><path d="M9.5 9.5c.3 2.3 2.2 4.3 4.6 4.7l1-1.2-1.6-.8-.6.6c-.8-.4-1.5-1.1-1.9-1.9l.6-.6-.8-1.6z" fill="currentColor" stroke="none"/>',
  ring: '<circle cx="12" cy="14.5" r="5.5"/><path d="M9.5 6l2.5-2.5L14.5 6 12 8.5z"/>',
  mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M6 11.5a6 6 0 0 0 12 0M12 17.5V21"/>',
  info: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5"/><path d="M12 8h.01" stroke-width="2.6"/>',
  menu: '<path d="M4 7h16M4 12h10M4 17h16"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'
};
window.ICONS = P;
window.ic = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || P.sparkle}</svg>`;
/* leading symbol in a label -> icon */
const SYM = { '✿': 'flower', '♡': 'heart', '♥': 'heart', '🤔': 'help', '₹': 'rupee', '📚': 'book', '✦': 'sparkle', '🌼': 'flower', '📅': 'calendar', '👨‍👩‍👧': 'users', '⏩': 'play', '🍛': 'food', '🌸': 'flower', '✓': 'check', '🔥': 'star', '💬': 'chat', '🤫': 'whisper' };
window.iconLabel = (t) => { for (const k in SYM) if (t.startsWith(k)) return ic(SYM[k]) + '<span>' + t.slice(k.length).trim() + '</span>'; return '<span>' + t + '</span>'; };
window.stripSym = (t) => { for (const k in SYM) if (t.startsWith(k)) return t.slice(k.length).trim(); return t; };
/* theme */
const saved = localStorage.getItem('vivaha-theme');
if (saved) document.documentElement.dataset.theme = saved;
window.toggleTheme = () => { const d = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = d; localStorage.setItem('vivaha-theme', d); document.querySelectorAll('[data-theme-btn]').forEach(b => b.innerHTML = ic(d === 'dark' ? 'sun' : 'moon')); };
window.themeIcon = () => ic(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon');
})();
