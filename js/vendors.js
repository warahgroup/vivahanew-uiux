/* The vendors behind each service. Used by the couple app, the admin and the server (worker/vendors.js), so all three agree.
   This file is public: no phone numbers here. The owner types those in admin > Catalogue > Vendors, and only the admin ever gets them back.
   vendor: { id, name, place, note, price, tag, own?, outside?, services[], photos[], hidden, phone (admin only) }
   What the owner changes is kept apart, by vendor id, and laid over this list (V.mergeVendors). */
(() => {
  const V = globalThis.V = globalThis.V || {};
  const ids = (g, ...n) => n.map(i => `${g}-${i}`), span = (g, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${g}-${a + i}`);

  /* who comes first for each service: the order here is the order couples and the AI see */
  const ORDER = {};
  const put = (services, ...vendors) => services.forEach(s => { ORDER[s] = vendors; });
  put(ids('decor', 0, 2, 8, 9, 11, 13, 23, 24), 'sivam', 'srilakshmi', '10k', 'ram');
  put(ids('decor', 1), 'sivam', 'srilakshmi', 'ram');
  put(ids('decor', 3, 7), 'sivam', 'srilakshmi', '10k', 'ram', 'manikandan');
  put(ids('decor', 10), 'sivam', 'srilakshmi', '10k', 'ram', 'murugan', 'kumar');
  put(ids('decor', 4, 5, 14, 22), '10k', 'sivam', 'srilakshmi', 'ram');
  put(ids('decor', 6, 16), 'srilakshmi', 'sivam', '10k', 'ram');
  put(ids('decor', 17, 20), 'ram', 'sivam', 'srilakshmi', '10k');
  put(ids('decor', 15), 'srimahendi', 'sonaleekrishnan', 'visha');
  put(ids('decor', 21), 'djmaran', 'gmsound', 'pvrdj');
  put(ids('flowers', 0), 'ashoke', 'marimuthu');
  put(ids('flowers', 2, 4), 'iruthayam', '10k');
  put(ids('flowers', 3), '10k');
  put(ids('flowers', 5), 'member', '10k', 'sivam');
  put(ids('photo', 0, 1, 2, 3, 4, 8), 'studio9', 'arun', 'balaji');
  put(ids('photo', 5, 6), 'movi', 'amn');
  put(ids('photo', 7), 'studio9');
  const COOKS = ['dhave', 'gts', 'gomathi', 'ramamurthi', 'mathi', 'mathimuthu', 'mani', 'tk', 'palani', 'gk', 'sevanandham', 'ganash', 'bombay', 'aswin'];
  put(ids('food', 0, 1, 2, 3, 4, 5, 7), ...COOKS);
  put(ids('food', 8), 'mohan', ...COOKS);
  put(ids('music', 0), 'govindha', 'dharshna');
  put(ids('music', 2), 'gmsound', 'djmaran', 'pvrdj', 'rosary', 'djsathya');
  put(ids('music', 7), 'sivam');
  put(ids('invites', 0, 3, 4, 5, 6), 'rk', 'menaga', 'dharshini', 'venkatesvara');
  put(ids('invites', 1, 2), 'motion');

  /* services the Vivaha team arranges itself: "know" = first ask if they already know someone */
  const ARRANGED = {};
  [...ids('music', 1, 3, 4, 5, 6), ...span('guests', 0, 9)].forEach(s => { ARRANGED[s] = 'team'; });
  [...ids('decor', 18, 19), ...span('rituals', 0, 5)].forEach(s => { ARRANGED[s] = 'know'; });
  /* Sivam may do these; the team confirms first */
  const CONFIRM = { 'flowers-5': ['sivam'], 'music-7': ['sivam'] };
  /* the other decorators are offered next to the four who do general decoration */
  const GENERAL = Object.keys(ORDER).filter(s => s.startsWith('decor-') && ORDER[s].includes('ram'));

  const cook = 'Cooks well. Does every food service we have.', garland = 'Highly skilled and always on time. Can copy any garland design you give.';
  const outside = 'Not a Vivaha vendor. We talk to them, help with the price and give design ideas.';
  const LIST = [
    ['sivam', 'Sivam Events & Decoration', '', '25 years of experience. Always on time and very kind. Also runs events.', { own: true, tag: 'Our own team', price: 'Decoration from ₹30,000, negotiable' }],
    ['srilakshmi', 'Sri Lakshmi & Co Decoration Centre', '', 'Trusted and on time. Many models and samples. Does all decoration work.'],
    ['10k', '10K Decors', 'Thanjavur', 'Trusted local decorator. Good for colourful haldi backdrops and floral work.', { price: 'Decoration from ₹10,000, fixed price' }],
    ['ram', 'Ram Decoration', '', 'Trusted decorator. Many designs and models.'],
    ['manikandan', 'Manikandan'], ['murugan', 'Murugan Valamaram'], ['kumar', 'Kumar’s Valamaram'],
    ['srimahendi', 'Sri Mahendi & Arti Plates'], ['sonaleekrishnan', 'Sonaleekrishnan'], ['visha', 'Visha Mehendi & Saree Box Folding'],
    ['ashoke', 'Ashoke Po', '', garland], ['marimuthu', 'Marimuthu', '', garland], ['iruthayam', 'Iruthayam Flower'], ['member', 'Vivaha member', '', 'Our own member for loose flowers.'],
    ['studio9', 'Studio 9', '', 'Does any kind of shoot, with packages for smaller and bigger budgets.', { tag: 'Top pick' }],
    ['arun', 'Arun Photography', '', 'Budget-friendly. Charges by the hour.'], ['balaji', 'Balaji Photography', '', 'A mid-range choice.'],
    ['movi', 'Movi Digital Graphics'], ['amn', 'AMN LED Wall Live Screen'],
    ['dhave', 'Dhave Catering', '', cook], ['gts', 'GTS Catering', 'Nagapattinam', cook], ['gomathi', 'Gomathi Shanker Catering', 'Chennai', cook], ['ramamurthi', 'Rama Murthi Catering', '', cook],
    ['mathi', 'Mathi Catering', '', cook], ['mathimuthu', 'Mathi Muthu Catering', 'Dindigul', cook], ['mani', 'Mani', '', cook], ['tk', 'TK', '', cook], ['palani', 'Palani', '', cook], ['gk', 'GK', '', cook],
    ['sevanandham', 'Sevanandham', '', cook], ['ganash', 'Ganash Catering', '', cook], ['bombay', 'Bombay Sweets', 'Thanjavur', cook], ['aswin', 'Aswin', '', cook],
    ['mohan', 'Mohan (NATHI Waters)', '', 'Water bottles with your names on them.'],
    ['govindha', 'TK Govidtha Rajan'], ['dharshna', 'Dharshna Murthi Utharapathi'],
    ['gmsound', 'GM Soundsystems & DJ Service'], ['djmaran', 'DJ Maran'], ['pvrdj', 'PVR DJ Events'], ['rosary', 'Rosary Events'], ['djsathya', 'DJ Sathya'],
    ['rk', 'RK Printer'], ['menaga', 'Menaga'], ['dharshini', 'Dharshini'], ['venkatesvara', 'Venkatesvara'], ['motion', 'Motion Invite'],
    ...['Royal Decor Thanjavur', 'Kavin Decorations', 'JV Decorations', 'The Elite Planners & Event Management', 'RR Decoration Center', 'Master Decors', 'Annai Decorations']
      .map((n, i) => ['other-' + i, n, '', outside, { outside: true }])
  ];
  V.defaultVendors = LIST.map(([id, name, place = '', note = '', more = {}]) => ({ id, name, place, note, price: '', tag: '', ...more, services: more.outside ? GENERAL.slice() : Object.keys(ORDER).filter(s => ORDER[s].includes(id)), photos: [], hidden: false }));

  /* the owner's changes laid over the list; vendors the owner added come last */
  V.mergeVendors = (saved) => { const s = saved && typeof saved === 'object' ? saved : {}, known = new Set(V.defaultVendors.map(v => v.id));
    return V.defaultVendors.map(v => ({ ...v, ...(s[v.id] || {}), id: v.id, own: !!v.own, outside: !!v.outside }))
      .concat(Object.keys(s).filter(id => !known.has(id)).map(id => ({ place: '', note: '', price: '', tag: '', services: [], photos: [], hidden: false, ...s[id], id, own: false, outside: false }))); };
  /* the demo without a server keeps the owner's changes in this browser */
  V.VSTORE = 'vivaha-vendors-v1';
  V.savedVendors = () => { try { return JSON.parse(localStorage.getItem(V.VSTORE)) || {}; } catch (e) { return {}; } };
  V.vendors = V.mergeVendors(V.savedVendors());

  /* who does a service: { list, others, arranged }. noOwn = they picked another decorator, so our own team steps back */
  V.vendorsFor = (service, { noOwn = false, from = V.vendors } = {}) => {
    const order = ORDER[service] || [], rank = (v) => { const i = order.indexOf(v.id); return i < 0 ? 99 : i; };
    const all = from.filter(v => !v.hidden && (v.services || []).includes(service));
    return { list: all.filter(v => !v.outside && !(noOwn && v.own)).sort((a, b) => rank(a) - rank(b)).map(v => ({ ...v, confirm: (CONFIRM[service] || []).includes(v.id),
        price: /^decoration/i.test(v.price || '') && !service.startsWith('decor-') ? '' : v.price })), // a decoration price says nothing about their flowers
      others: all.filter(v => v.outside), arranged: ARRANGED[service] || '' };
  };
  /* they last chose another decorator for work our own team also does: our own team steps back until they ask for it again */
  V.steppedBack = (requests, from = V.vendors) => { const own = from.filter(v => v.own), names = own.map(v => v.name);
    const last = (requests || []).filter(r => r.vendor && (!r.service || (r.service.startsWith('decor-') && own.some(v => v.services.includes(r.service))))).pop();
    return !!last && !names.includes(last.vendor); };
})();
