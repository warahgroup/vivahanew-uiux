/* The mahals around Thanjavur, from the owner's list (Dec 2026). Used by the app, the admin and the server.
   Not confirmed in that list = left empty here: never shown or said as a fact. The owner edits the list in the admin. */
(() => {
  const V = globalThis.V = globalThis.V || {};
  /* name, area, town, landmark, AC, guests */
  V.mahals = [
    ['Maharaja Mahal (Thanjavur)', 'Nanjikottai / Trichy Main Rd', 'Thanjavur', 'AVP Azhagammal Nagar, New Housing Unit', '', '1500-1600 seated / up to 5000 floating (reported)'],
    ['Andal Thirumana Mandabam and Mini Hall', 'Medical College Rd', 'Thanjavur', 'Vallalar Nagar / Krishna Nagar', '', '600 seated / 1000 floating (reported)'],
    ['Gurudhayal Sharma Marriage Hall', 'Pudupattinam', 'Thanjavur', 'SH 99A / Nagai Main Rd, Evergreen Nagar', 'Non-AC/AC', '500-800 guests (reported)'],
    ['Shri Vaari Sesha Mahal', 'Rahuman Nagar', 'Thanjavur', 'Near New Bus Stand / Kalaignar Nagar', '', ''],
    ['PK Mahal A/C', 'Medical College Rd', 'Thanjavur', 'Municipal Colony Bus Stop', 'AC', ''],
    ['Tamil Arasi Mahal', 'Parisutham Nagar', 'Thanjavur', 'Pudukkottai Rd', '', ''],
    ['Victory Mahal', 'Pookara Street / Nanjikottai Rd', 'Thanjavur', 'Arul Theatre Compound, near Mary’s Corner', '', ''],
    ['Sri Meenakshi Mahal A/C', 'Anna Nagar / Reddipalayam', 'Thanjavur', 'Reddipalayam Main Rd, near Medical College Rd', 'AC', ''],
    ['Arulanandham Mahal', 'Krishna Nagar / Vidhya Nagar', 'Thanjavur', 'Reddipalayam Rd', '', ''],
    ['Kavery Kalyana Mandapam', 'Parisutham Nagar / NK Road', 'Thanjavur', 'Southern city roads', '', ''],
    ['Vinoth Mahal', 'Annai Sathya Nagar', 'Thanjavur', 'NH 67, Rajaliar Nagar', '', ''],
    ['GKS Gardens / GKS Hall', 'Melavasthachavadi / Annai Sathya Nagar', 'Thanjavur', 'Madhakottai Rd, Nalla Nagar', '', ''],
    ['Reena Mithra Mahal', 'Chinthamani / Pillaiyarpatti', 'Thanjavur', 'Near South Zone Cultural Centre, Medical College Rd', '', ''],
    ['N N Palace', 'Indira Nagar', 'Thanjavur', 'Trichy Tanjore Rd, 1.9 km to Mullivaikal Murtram', '', ''],
    ['Deerga Sumangali Mahal', 'Parisutham Nagar', 'Thanjavur', 'Thanjavur Housing Unit', '', ''],
    ['Grand Vijay Convention Centre', 'New Bus Stand Rd', 'Thanjavur', 'Trichy Main Rd', '', ''],
    ['Chola Thirumana Mandapam', 'Evergreen Nagar', 'Thanjavur', 'Pattukkottai Rd', '', ''],
    ['Kamakshi Hall Thirumana Mandapam', 'Thanjavur Town', 'Thanjavur', '2nd Street Tanjore', '', ''],
    ['Sri Aishvaryam Mahal / Iswaryam Mahal', 'Ganapathi Nagar', 'Thanjavur', 'MC Road', 'AC', '450 guests (reported)'],
    ['Sri Ambal Mahal', 'Punnainallur / Mariamman Kovil', 'Thanjavur', 'Near Perumalkovil Sannathi St', '', ''],
    ['GJ Residency', 'Tholkappiar Square', 'Thanjavur', 'Near Sudar Hospital', 'AC', ''],
    ['Sikara Mahal', 'Adakara Street', 'Thanjavur', 'Central Thanjavur', '', ''],
    ['Sailaja Marriage Hall', 'Collectorate Area', 'Thanjavur', 'Villa Road', '', ''],
    ['New Star Thirumana Maligai', 'Maharnonbu Chavadi', 'Thanjavur', 'New Vanakara St', 'Non-AC', '200 guests (reported)'],
    ['JC Mahal AC', 'Mariamman Kovil', 'Thanjavur', 'Mariamman Koil Main Rd', 'AC', ''],
    ['Vijay Mahal', 'Pillaiyarpatti', 'Thanjavur', 'Trichy Main Road', '', ''],
    ['Diamond Hall', 'P&T Colony', 'Thanjavur', 'Nanjikottai Bye Pass Road', '', ''],
    ['Sri Raja Rajadevi Marriage Hall', 'Mariamman Kovil', 'Thanjavur', 'Nagai Main Road', '', ''],
    ['Ramasamy Pathar Thirumana Mandapam', 'Trichy Main Rd', 'Thanjavur', 'Thanjavur Road', '', ''],
    ['Santhipriya Kalyana Mandabam', 'Arokiya Nagar', 'Thanjavur', 'EB Colony', '', ''],
    ['Pushpam Thirumana Mahal', 'Srinivasapuram', 'Thanjavur', 'Srinivasapuram Main', 'Non-AC', '250 guests (reported)'],
    ['GG Mahal', 'Srinivasapuram', 'Thanjavur', 'Srinivasapuram Main', 'Non-AC', '150 guests (reported)'],
    ['Lakshmi Mahal', 'Srinivasapuram', 'Thanjavur', '', 'Non-AC', '300 guests (reported)'],
    ['Vishodhan Mini Hall', 'Srinivasapuram', 'Thanjavur', '', 'Non-AC', '100 guests (reported)'],
    ['Arumuga Nadar Muthamal Thirumana Mandapam', 'Thanjavur Town', 'Thanjavur', '', 'Non-AC', '300 guests (reported)'],
    ['Raj Mahal', 'Maharnonbu Chavadi', 'Thanjavur', '', 'Non-AC', '1200 guests (reported)'],
    ['Gracy Mahal by Raj Mahal', 'Maharnonbu Chavadi', 'Thanjavur', '', 'Non-AC', '1000 guests (reported)'],
    ['PLA Chidhambaram Mahal AC', 'Ganapathi Nagar', 'Thanjavur', '', 'AC', ''],
    ['Lakshmi Marriage Hall', 'Madhakottai', 'Thanjavur', 'Madhakottai Rd', '', ''],
    ['Lakshmi Mini Marriage Hall', 'Madhakottai', 'Thanjavur', 'Madhakottai Rd', '', ''],
    ['Hotel Vedha Stay', 'Anna Nagar', 'Thanjavur', '', 'AC', ''],
    ['Sangam Hotel Banquet', 'Trichy Road', 'Thanjavur', '2 km from city centre', 'AC', '200-500 guests (reported)'],
    ['Hotel Oriental Towers', 'Srinivasam Pillai Rd', 'Thanjavur', 'City Centre', 'AC', '150-350 guests (reported)'],
    ['Ideal River View Resort', 'Outer Thanjavur', 'Thanjavur', 'Vennar River Bank', 'AC', '100-300 guests (reported)'],
    ['Bharathi Mahal', 'Thirukavithalam', 'Thanjavur District', 'Outside core city', '', '300 seated / 700 floating (reported)'],
    ['STD Thirumana Mahal', 'Peravurani', 'Peravurani', 'State Highway 71', '', ''],
    ['Muthamil Arangam AC', 'Orathanadu', 'Orathanadu', 'Pudur Bypass Road', 'AC', ''],
    ['Riaz Mahal', 'Kumbakonam', 'Kumbakonam', '', '', ''],
    ['Uthamar Gandhi Thirumana Mandapam', 'Kumbakonam', 'Kumbakonam', '', '', ''],
    ['Sarvamangala Kalyana Mandapam', 'Kumbakonam', 'Kumbakonam', '', '', ''],
    ['KRG Mahal', 'Kumbakonam', 'Kumbakonam', '', '', ''],
    ['PLA Hall', 'Kumbakonam', 'Kumbakonam', '', '', ''],
    ['Velu Vellaiyammal Thirumana Mandapam', 'Kumbakonam', 'Kumbakonam', '', 'Non-AC', '300 guests (reported)'],
    ['Taj Mahal', 'Kumbakonam', 'Kumbakonam', '', 'Non-AC', '400 guests (reported)'],
    ['Maharaja Mahal (Kumbakonam)', 'Kumbakonam', 'Kumbakonam', '', 'Non-AC', '400 guests (reported)'],
    ['Annai Mahal', 'Kumbakonam', 'Kumbakonam', '', 'Non-AC', '400 guests (reported)'],
    ['SR Mahal', 'Pattukkottai', 'Pattukkottai', '', '', ''],
    ['Parvathi Mahal', 'Pattukkottai', 'Pattukkottai', '', '', ''],
    ['Sudar Mahal', 'Ammapettai', 'Ammapettai', 'Ammapettai Main', '', ''],
    ['Annamalaiyar Mahal', 'Ammapettai', 'Ammapettai', 'Ammapettai Main', '', '']
  ].map(([name, area, town, landmark, ac, cap]) => ({ name, area, town, landmark, ac, cap, stage: '', note: '' }));

  /* the made-up Madurai halls from the prototype are still inside catalogues saved before this list */
  const SAMPLES = { 'Sri Lakshmi Mahal': 'Anna Nagar', 'Kalyana Vaibhavam Hall': 'KK Nagar', 'Meenakshi Grand': 'Bypass Road', 'Rose Garden Lawn': 'Thiruparankundram', 'Thamarai Thirumana Mandapam': 'Simmakkal' };
  const isSample = (h) => SAMPLES[h.name] !== undefined && SAMPLES[h.name] === h.area;
  /* a saved list with samples: they go, the real ones come in, and what the owner added stays. Any other saved list is the owner's own */
  V.mergeHalls = (saved) => { if (!Array.isArray(saved)) return V.mahals.map(h => ({ ...h })); if (!saved.some(isSample)) return saved;
    const own = saved.filter(h => !isSample(h)); return own.concat(V.mahals.filter(m => !own.some(h => h.name === m.name)).map(h => ({ ...h }))); };
  /* the Madurai placeholders go too. The studio address stays empty until the owner types it */
  V.fixPlace = (v) => { if (v.address === 'Our studio, Madurai') v.address = ''; if (v.city === 'Madurai') v.city = 'Thanjavur'; if (v.area === 'Madurai and nearby towns') v.area = 'Thanjavur and nearby towns'; return v; };
  V.hallPlace = (h) => { const a = [h.area, h.town].filter(Boolean); return (a[1] && a[0].toLowerCase().includes(a[1].toLowerCase()) ? a.slice(0, 1) : a).join(', '); };

  /* ---------- finding a mahal by what people type ---------- */
  const COMMON = /^(mahal|mahaal|mahall|hall|halls|marriage|wedding|thirumana|kalyana|mandapam|mandabam|mandap|mantapam|maligai|mini|ac|a|c|sri|shri|the|by|and|at|in|near|hotel|banquet|convention|centre|center|palace|new)$/;
  /* one spelling for the many ways to write a Tamil name: Kaveri, Kavery and Cauvery's sound; Meenakshi and Minakshi */
  const sound = (w) => w.replace(/ee|ea|y/g, 'i').replace(/oo/g, 'u').replace(/aa/g, 'a').replace(/ck/g, 'k').replace(/sh/g, 's').replace(/th|dh/g, 't').replace(/bh/g, 'b').replace(/w/g, 'v').replace(/(.)\1+/g, '$1');
  const words = (t) => String(t || '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean);
  const near = (a, b) => { if (a === b) return true; if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i), y = b.slice(i); return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1); };
  const TOWNS = ['thanjavur', 'tanjore', 'thanjai', 'kumbakonam', 'pattukkottai', 'pattukottai', 'peravurani', 'orathanadu', 'ammapettai'];
  const townOf = (w) => { const s = sound(w); const t = TOWNS.find(x => near(sound(x), s)); return !t ? '' : /^(tanjore|thanjai)$/.test(t) ? 'thanjavur' : t === 'pattukottai' ? 'pattukkottai' : t; };
  /* the mahals a name can mean: none, one, or several that are alike */
  V.findHalls = (name, from = V.halls || V.mahals) => {
    const typed = words(name).join(' '); if (!typed) return [];
    const exact = from.filter(h => words(h.name).join(' ') === typed); if (exact.length === 1) return exact;
    const all = words(name), towns = all.map(townOf).filter(Boolean), key = all.filter(w => !COMMON.test(w) && !townOf(w)).map(sound); if (!key.length) return [];
    const hit = from.filter(h => { const own = words(h.name.replace(/\(.*?\)/g, '')).filter(w => !COMMON.test(w)).map(sound); return own.length && key.every(k => own.some(o => near(o, k))); });
    const here = towns.length ? hit.filter(h => towns.some(t => words(h.town).includes(t))) : hit;
    return towns.length ? here : hit;
  };
  /* while they type: also part of a word, the area or the town */
  V.searchHalls = (q, from = V.halls || V.mahals) => { const w = words(q).map(sound); if (!w.length) return from; return from.filter(h => { const t = words([h.name, h.area, h.town].join(' ')).map(sound); return w.every(x => t.some(y => y.startsWith(x))); }); };
})();
