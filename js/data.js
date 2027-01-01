/* Vivaha prototype: all mock data. Nothing here talks to a server. */
var V = window.V = window.V || {};

V.couple = { bride: 'Priya', groom: 'Karthik', date: 'Sun, 14 Feb 2027', days: 68, hall: 'Raj Mahal', city: 'Thanjavur' };

/* the real mahals: js/mahals.js */
V.halls = V.mahals;

/* 18 functions: id, name, sub, tag, desc, motif, did-you-know */
V.functions = [
  ['ponnu', 'Ponnu paarkum', 'Bride viewing', '', 'The two families meet for the first time over coffee, sweets and a lot of shy smiles.', 'teacup', 'Many families now do this at a café or over video first.'],
  ['nichayam', 'Nichayathartham', 'Engagement', '', 'Families formally agree and exchange thambulam: betel, fruits, flowers and the lagna patrikai.', 'rings', 'The lagna patrikai is read aloud, so keep a clear spot on stage for it.'],
  ['preshoot', 'Pre-wedding shoot', 'Photoshoot', 'Modern', 'Couple photos and a short film before the wedding, often used in the invite.', 'camera', 'Golden hour, the hour before sunset, gives the softest skin tones.'],
  ['bachelor', 'Bachelor party', 'Groom and friends', 'Modern', 'A night out or a party for the groom and his gang.', 'glass', 'Keep it at least a week before the wedding. Trust us.'],
  ['bachelorette', 'Bachelorette and bridal shower', 'Bride and friends', 'Modern', 'Pastel balloons, sashes, games and a lot of dancing with the girls.', 'balloon', 'A small floral photo wall makes every picture look like a magazine.'],
  ['pandhakaal', 'Pandha kaal muhurtham', 'Start of preparations', '', 'A small pooja to plant the first pandal post. The wedding officially begins.', 'post', 'Usually done 3 to 7 days before the wedding at home.'],
  ['sumangali', 'Sumangali prarthanai', 'Family prayer', '', 'Honouring the married women of the family with sarees, food and blessings.', 'lamp', 'Nine yards sarees are traditional. Plan seating on the floor with mats.'],
  ['nalangu', 'Nalangu', 'Games and turmeric', '', 'Playful games for the couple: rolling the coconut, finding the ring, lots of teasing.', 'coconut', 'An oonjal (swing) makes nalangu photos look magical.'],
  ['haldi', 'Haldi', 'Turmeric ceremony', '', 'Yellow everything: marigolds, turmeric, a swing and a lot of laughter.', 'marigold', 'Wear something you don’t mind staining. Turmeric wins every time.'],
  ['mehendi', 'Mehendi', 'Henna', '', 'Henna for the bride and family with music, snacks and colourful cushions.', 'henna', 'Apply 2 days before the wedding for the darkest colour on the day.'],
  ['sangeet', 'Sangeet', 'Music and dance', 'Modern', 'Both families perform. Expect Amma to steal the show.', 'music', 'Book a choreographer 4 to 6 weeks ahead for family dances.'],
  ['cocktail', 'Cocktail night', 'Evening party', 'Modern', 'DJ, lights and friends for a relaxed evening before the big day.', 'disco', 'Warm white lights flatter everyone more than coloured ones.'],
  ['mappillai', 'Mappillai azhaippu', 'Groom’s welcome', '', 'The groom is welcomed with a procession, nadaswaram and aarthi.', 'umbrella2', 'A decorated car or vintage car makes this entry unforgettable.'],
  ['kasi', 'Kasi yatra', 'Playful ritual', '', 'The groom pretends to leave for Kasi, and the bride’s father brings him back.', 'umbrella', 'Keep the umbrella, fan and slippers ready in one basket.'],
  ['muhurtham', 'Muhurtham', 'The wedding', '', 'The thali is tied at the auspicious time. The most important 10 minutes.', 'mandap', 'Muhurtham times are early. Decor must be ready the night before.'],
  ['reception', 'Reception', 'Evening celebration', '', 'A grand stage, photos with every guest and a big dinner.', 'stage', 'Plan about 1 minute per family for stage photos. It adds up!'],
  ['griha', 'Grihapravesam', 'Home welcome', '', 'The bride is welcomed into her new home with aarthi and a kolam.', 'house', 'A flower kolam at the door makes the moment so special.'],
  ['maruveedu', 'Maruveedu', 'Post-wedding visit', '', 'The couple visits the bride’s home for a feast and a lot of hugs.', 'leaf', 'A small welcome board with the new couple’s names is a sweet touch.']
].map(f => ({ id: f[0], name: f[1], sub: f[2], tag: f[3], desc: f[4], motif: f[5], tip: f[6] }));

/* 89 services in 9 groups. Decoration = sold by us. Others are explained only. */
V.groups = [
  { id: 'decor', name: 'Decoration', ours: true, emoji: '✿' },
  { id: 'flowers', name: 'Flowers and garlands', emoji: '❀' },
  { id: 'photo', name: 'Photo and video', emoji: '◉' },
  { id: 'beauty', name: 'Beauty and styling', emoji: '♡' },
  { id: 'food', name: 'Food', emoji: '◍' },
  { id: 'music', name: 'Music and entertainment', emoji: '♪' },
  { id: 'rituals', name: 'Rituals', emoji: '✺' },
  { id: 'invites', name: 'Invitations and gifts', emoji: '✉' },
  { id: 'guests', name: 'Guests and logistics', emoji: '⌂' }
];

/* [name, motif, short blurb, low, high, unit] (prices in ₹ thousands unless unit given) */
const S = {
  decor: [
    ['Stage decoration', 'stage', 'The backdrop of every photo. Style, flowers and lights set the whole mood.', 45, 180],
    ['Muhurtham mandap', 'mandap', 'Four pillars and a canopy where the thali is tied. Traditional and photogenic.', 35, 120],
    ['Entrance arch', 'arch', 'The first thing guests see. Flowers, drapes or a temple gopuram style.', 18, 60],
    ['Pathway decor', 'path', 'Petals, lamps and flower stands guiding guests from gate to hall.', 10, 35],
    ['Welcome name board', 'board', 'Your names in gold with flowers, at the entrance. Everyone takes a selfie here.', 4, 15],
    ['Selfie and photo booth', 'frame', 'A pretty corner with props, a swing or a neon sign for guest photos.', 12, 40],
    ['Ceiling and drape decor', 'drape', 'Soft fabric waves and hanging flowers that make a plain hall feel royal.', 25, 90],
    ['Lighting and fairy lights', 'bulb', 'Warm lights, chandeliers and fairy curtains. Lighting is half the magic.', 15, 70],
    ['Fresh flower decor', 'rose', 'Real flowers across stage, entrance and pillars. Smells like a wedding.', 30, 150],
    ['Thoranam (mango leaf and flower)', 'thoranam', 'Mango leaves and flowers across doorways for good luck.', 3, 12],
    ['Banana tree entrance', 'banana', 'Two banana trees at the gate: a classic South Indian welcome.', 2, 6],
    ['Diya and lamp decor', 'lamp', 'Brass lamps and diyas glowing along the stage and steps.', 6, 25],
    ['Kolam and rangoli', 'kolam', 'Flower or colour kolam at the entrance and stage front.', 3, 15],
    ['Swing (oonjal) for nalangu and haldi', 'swing', 'A flower-wrapped swing for the cutest couple photos.', 12, 35],
    ['Haldi backdrop', 'marigold', 'Yellow marigold curtains, umbrellas and a low seating setup.', 15, 45],
    ['Mehendi seating setup', 'cushion', 'Floor cushions, low tables, colourful umbrellas and drapes.', 15, 50],
    ['Dining hall decor', 'table', 'Flowers and lights for the dining hall so dinner feels special too.', 10, 40],
    ['Table centrepieces', 'vase', 'Small flower arrangements and candles on guest tables.', 5, 20],
    ['Plate decor (seer varisai thattu)', 'plate', 'Beautifully dressed plates of fruits, sweets and sarees for the seer varisai.', 3, 11],
    ['Aarthi plate decor', 'aarthi', 'Decorated aarthi plates with flowers, lamps and kumkum.', 1, 5],
    ['Car decoration', 'car', 'Flowers and ribbons on the wedding car. Front only or the full car.', 4, 18],
    ['Couple entry setup (petal shower, cold pyro)', 'sparkle', 'Petal shower, cold pyro and music for a grand couple entry.', 12, 45],
    ['Balloon decor', 'balloon', 'Pastel or gold balloon arches for bridal showers and receptions.', 6, 25],
    ['Home entrance decor', 'house', 'Flowers, lights and a kolam at the home for grihapravesam.', 5, 20],
    ['First night room decor', 'heart', 'Rose petals, candles and soft flower strings. Romantic and private.', 5, 18]
  ],
  flowers: [
    ['Wedding garlands (maalai)', 'garland', 'The garlands you exchange. Rose, jasmine or tuberose, heavy or light.', 3, 15],
    ['Bridal hair flowers (poo jadai)', 'braid', 'Jasmine woven down the braid. Fresh on the morning of the wedding.', 2, 8],
    ['Bouquets', 'bouquet', 'For the couple, for the entry, or for guests to hold.', 1, 5],
    ['Flower jewellery for haldi and mehendi', 'necklace', 'Earrings, tikka and bangles made of real flowers. So pretty!', 2, 8],
    ['Petal baskets', 'basket', 'Baskets of petals for showering the couple.', 1, 4],
    ['Loose flowers for rituals', 'flower', 'Flowers the priest will need for poojas. Ask him for the list.', 1, 4]
  ],
  photo: [
    ['Candid photography', 'camera', 'Natural moments, laughs and tears, without posing.', 60, 250],
    ['Traditional photography', 'camera', 'Posed family photos with every guest on stage.', 30, 100],
    ['Cinematic wedding film', 'film', 'A 5 to 10 minute film of your wedding, like a movie trailer.', 60, 300],
    ['Drone shots', 'drone', 'Aerial shots of the hall, procession and crowd.', 15, 40],
    ['Pre-wedding shoot', 'camera', 'A day of couple photos and a short film before the wedding.', 40, 150],
    ['Live streaming', 'screen', 'Stream the wedding for relatives abroad.', 10, 35],
    ['LED wall live screen', 'screen', 'A big screen in the hall so the last row sees the thali tying.', 15, 50],
    ['Instant photo prints', 'print', 'Guests take home a printed photo in a few minutes.', 10, 30],
    ['Album design', 'book', 'A printed album that your grandchildren will flip through.', 15, 80]
  ],
  beauty: [
    ['Bridal makeup', 'brush', 'Makeup for every function. HD and airbrush are the common types.', 25, 120],
    ['Groom styling', 'tie', 'Grooming, hair and a light touch-up for the groom.', 5, 25],
    ['Family makeup', 'brush', 'Makeup for Amma, sisters and cousins.', 2, 6, 'per person'],
    ['Hairstyling', 'braid', 'Buns, braids and flower setting to match each look.', 3, 15],
    ['Saree draping', 'saree', 'Perfect pleats that stay all day. Worth every rupee.', 2, 8],
    ['Mehendi artist', 'henna', 'Bridal henna for hands and feet, plus family designs.', 8, 40],
    ['Nail art', 'nail', 'Pretty nails that match your saree and mehendi.', 1, 5],
    ['Bridal jewellery rental', 'necklace', 'Temple jewellery sets on rent for the day.', 5, 30],
    ['Groom costume rental', 'tie', 'Sherwanis and veshti sets on rent.', 3, 15]
  ],
  food: [
    ['Catering, veg or non-veg', 'pot', 'The biggest part of most budgets. Priced per plate.', 0.35, 1.2, 'per plate'],
    ['Banana leaf serving', 'banana', 'The classic South Indian meal on a fresh leaf.', 0.05, 0.1, 'per guest'],
    ['Live food counters', 'counter', 'Dosa, chaat or ice cream made fresh in front of guests.', 15, 60],
    ['Welcome drinks', 'glass', 'Rose milk, panakam or mocktails as guests arrive.', 5, 20],
    ['Early morning tiffin for muhurtham', 'cup', 'Idli, pongal and filter coffee before the early muhurtham.', 20, 60],
    ['Sweet and snack boxes', 'box', 'A box of sweets for every family to take home.', 0.1, 0.4, 'per box'],
    ['Wedding cake', 'cake', 'Mostly for receptions and cocktail nights.', 5, 25],
    ['Beeda and paan counter', 'leaf', 'Sweet paan after the meal. Guests love it.', 5, 15],
    ['Named water bottles', 'bottle', 'Water bottles with your names on the label.', 3, 10]
  ],
  music: [
    ['Nadaswaram and thavil', 'nadaswaram', 'The traditional wedding sound. Essential for the muhurtham.', 15, 45],
    ['Live band or orchestra', 'music', 'Film songs and melodies through the reception.', 30, 120],
    ['DJ', 'disco', 'For sangeet and cocktail nights.', 15, 60],
    ['Sangeet choreographer', 'dance', 'Teaches both families their dances.', 20, 80],
    ['Anchor and emcee', 'mic', 'Hosts games, entries and keeps the energy up.', 10, 40],
    ['Games host for nalangu', 'coconut', 'Fun games so nobody is shy at nalangu.', 5, 15],
    ['Kids entertainment', 'balloon', 'Magician, tattoo artist or a play corner.', 8, 25],
    ['Cold pyro and special effects', 'sparkle', 'Cold sparklers and fog for the couple entry.', 8, 30]
  ],
  rituals: [
    ['Priest (vadhyar)', 'lamp', 'Conducts every ritual. Book early in wedding season.', 10, 40],
    ['Pooja items', 'aarthi', 'Everything the priest lists: turmeric, kumkum, rice and more.', 3, 10],
    ['Homam setup', 'fire', 'The sacred fire pit with bricks, sand and ghee.', 2, 8],
    ['Seer varisai items', 'plate', 'The gift plates from the bride’s family.', 20, 200],
    ['Kasi yatra items (umbrella, fan, slippers)', 'umbrella', 'The props for the groom’s mock pilgrimage.', 1, 4],
    ['Coconut and betel arrangements', 'coconut', 'Thambulam: coconut, betel leaves and fruits.', 3, 12]
  ],
  invites: [
    ['Printed invitations', 'letter', 'The card that goes to every home. Order 15 percent extra.', 0.05, 0.4, 'per card'],
    ['Digital and video invites', 'phone', 'A short video invite for WhatsApp.', 2, 15],
    ['Wedding website', 'screen', 'One link with dates, venue map and your story.', 2, 10],
    ['Thamboolam bags and return gifts', 'gift', 'A small thank-you every guest carries home.', 0.05, 0.5, 'per bag'],
    ['Welcome hampers for guests', 'basket', 'Snacks and essentials in guest rooms.', 0.3, 1.5, 'per hamper'],
    ['Signage and place cards', 'board', 'Boards that guide guests: dining, rooms, parking.', 3, 12],
    ['Thank-you cards', 'letter', 'A sweet note after the wedding.', 0.02, 0.1, 'per card']
  ],
  guests: [
    ['Mahal and venue', 'temple', 'The hall itself. Usually the first thing booked.', 100, 600],
    ['Guest rooms', 'house', 'Rooms for out-of-town relatives near the mahal.', 1.5, 5, 'per room'],
    ['Guest transport', 'bus', 'Vans or buses between hotels and the mahal.', 8, 30],
    ['Bridal car', 'car', 'A nice car for the couple on the day.', 4, 15],
    ['Vintage car or horse for entry', 'horse', 'A grand entry for the groom’s welcome.', 10, 40],
    ['Valet parking', 'key', 'Parking help so guests don’t walk far in silk.', 5, 15],
    ['Day coordinator', 'clipboard', 'One calm person who runs the day so you don’t have to.', 15, 50],
    ['Welcome team and ushers', 'people', 'Friendly faces greeting and seating guests.', 5, 20],
    ['Power backup', 'bulb', 'A generator so the lights never go out.', 5, 20],
    ['Security', 'shield', 'Guards for the hall, gifts and jewellery.', 5, 20]
  ]
};

/* things priced per plate, per card and so on: how many a wedding of this size usually needs (the couple can change it) */
V.GUESTS = 300; // assumed until they tell us
V.unitQty = (unit, guests) => { const g = guests || V.GUESTS, u = String(unit || '').toLowerCase(), r = n => Math.max(10, Math.round(n / 10) * 10);
  return !u ? 1 : /plate|guest|head/.test(u) ? g : /card/.test(u) ? r(g / 3 * 1.15) : /box|bag/.test(u) ? r(g / 3) : /room|hamper/.test(u) ? 10 : /person/.test(u) ? 4 : 1; };
V.unitWord = (unit, n) => { const w = String(unit || '').replace(/^per\s+/i, ''); return n === 1 || !w ? w : w === 'person' ? 'people' : /x$/.test(w) ? w + 'es' : w + 's'; };

V.services = [];
V.groups.forEach(g => S[g.id].forEach((s, i) => V.services.push({
  id: g.id + '-' + i, group: g.id, ours: !!g.ours, name: s[0], motif: s[1], blurb: s[2], lo: s[3], hi: s[4], unit: s[5] || ''
})));

V.fmtPrice = (lo, hi, unit) => {
  const f = n => n >= 100 ? '₹' + (n / 100).toFixed(n % 100 ? 1 : 0) + 'L' : n >= 1 ? '₹' + n + 'k' : '₹' + Math.round(n * 1000);
  return f(lo) + ' to ' + f(hi) + (unit ? ' ' + unit : '');
};
/* the cake is made to order: the Vivaha team gives its price, the app shows none */
V.noPrice = (s) => s.name === 'Wedding cake';
V.priceOf = (s, unit = true) => V.noPrice(s) ? 'Price on request' : s.ours && V.vendor && V.vendor.showPrices === false ? 'Exact price at a free meeting' : V.fmtPrice(s.lo, s.hi, unit ? s.unit : '');
V.svc = name => V.services.find(s => s.name.toLowerCase().startsWith(name.toLowerCase()));

/* Customise options per item we sell (others get a generic set) */
V.options = {
  'Plate decor (seer varisai thattu)': [['Plates', ['11', '21', '51']], ['Theme colour', ['Red & gold', 'Pastel pink', 'Silver']], ['On the plates', ['Fruits', 'Sweets', 'Sarees', 'Mixed']]],
  'Car decoration': [['Car type', ['Sedan', 'SUV', 'Vintage']], ['Coverage', ['Front only', 'Full car']], ['Flowers', ['Rose', 'Orchid', 'Mixed']]],
  'Stage decoration': [['Style', ['Temple', 'Arch', 'Floral wall', 'Canopy']], ['Flowers', ['Marigold', 'Rose', 'Jasmine', 'Orchid']], ['Mood', ['Royal red', 'Soft pastel', 'Golden glow']]],
  'Welcome name board': [['Size', ['Small', 'Medium', 'Grand']], ['Style', ['Floral', 'Gold frame', 'Neon']], ['Photo', ['With photo', 'Names only']]],
  'Entrance arch': [['Style', ['Gopuram', 'Round floral', 'Drape']], ['Flowers', ['Marigold', 'Rose', 'Mixed']]],
  'Swing (oonjal) for nalangu and haldi': [['Wrap', ['Marigold', 'Jasmine', 'Pastel roses']], ['Seat', ['Couple', 'Single']]]
};
V.defaultOptions = [['Size', ['Simple', 'Classic', 'Grand']], ['Colours', ['Red & gold', 'Pastel', 'Ivory & white']]];
/* every group gets choices that move the price, not only decoration */
V.groupOptions = {
  decor: V.defaultOptions,
  flowers: [['Flowers', ['Jasmine', 'Rose', 'Marigold', 'Orchid']], ['Size', ['Simple', 'Classic', 'Grand']]],
  photo: [['Style', ['Traditional', 'Candid', 'Cinematic', 'Mixed']], ['Coverage', ['Half day', 'Full day', 'All functions']]],
  beauty: [['Look', ['Natural', 'Classic', 'Glam', 'HD']], ['Sessions', ['Wedding only', 'Wedding + reception', 'All functions']]],
  food: [['Menu', ['Simple', 'Classic', 'Grand', 'Royal']], ['Serving', ['Banana leaf', 'Buffet', 'Live counters']]],
  music: [['Style', ['Traditional', 'Light music', 'Band', 'DJ']], ['Hours', ['2 hours', '4 hours', 'Full event']]],
  rituals: [['Tradition', ['Iyer', 'Iyengar', 'Chettiar', 'Other']], ['Scale', ['Simple', 'Classic', 'Grand']]],
  invites: [['Style', ['Classic', 'Modern', 'Royal', 'Eco']], ['Quantity', ['Small', 'Medium', 'Large']]],
  guests: [['Scale', ['Small', 'Medium', 'Large']], ['Days', ['1 day', '2 days', '3 days']]]
};
/* each function links services from every group, so no single kind of service leads */
V.funcMore = {
  ponnu: ['Sweet and snack boxes', 'Coconut and betel arrangements', 'Traditional photography'],
  nichayam: ['Catering', 'Traditional photography', 'Wedding garlands (maalai)', 'Priest (vadhyar)'],
  preshoot: ['Pre-wedding shoot', 'Bridal makeup', 'Groom costume rental'],
  bachelor: ['DJ', 'Live food counters'], bachelorette: ['Nail art', 'Instant photo prints', 'Wedding cake'],
  pandhakaal: ['Priest (vadhyar)', 'Pooja items', 'Early morning tiffin for muhurtham'],
  sumangali: ['Catering', 'Pooja items', 'Saree draping'],
  nalangu: ['Games host for nalangu', 'Flower jewellery for haldi and mehendi', 'Candid photography'],
  haldi: ['Flower jewellery for haldi and mehendi', 'Candid photography', 'Welcome drinks'],
  mehendi: ['Mehendi artist', 'Live food counters', 'DJ'],
  sangeet: ['Sangeet choreographer', 'DJ', 'Anchor and emcee', 'Cinematic wedding film'],
  cocktail: ['DJ', 'Live food counters', 'Valet parking'],
  mappillai: ['Bridal car', 'Nadaswaram and thavil', 'Vintage car or horse for entry'],
  kasi: ['Kasi yatra items (umbrella, fan, slippers)', 'Nadaswaram and thavil', 'Candid photography'],
  muhurtham: ['Priest (vadhyar)', 'Nadaswaram and thavil', 'Bridal makeup', 'Candid photography', 'Early morning tiffin for muhurtham', 'Wedding garlands (maalai)'],
  reception: ['Catering', 'Live band or orchestra', 'LED wall live screen', 'Bridal makeup', 'Thamboolam bags and return gifts'],
  griha: ['Priest (vadhyar)', 'Homam setup', 'Home entrance decor'],
  maruveedu: ['Catering', 'Seer varisai items', 'Guest transport']
};

/* Stage studio */
V.studio = {
  style: ['Temple', 'Arch', 'Floral wall', 'Canopy'],
  flowers: ['Marigold', 'Rose', 'Jasmine', 'Orchid'],
  mood: ['Royal red', 'Soft pastel', 'Golden glow'],
  base: { Temple: 55, Arch: 42, 'Floral wall': 48, Canopy: 60 },
  fl: { Marigold: 0, Rose: 12, Jasmine: 8, Orchid: 22 },
  md: { 'Royal red': 6, 'Soft pastel': 0, 'Golden glow': 10 }
};


/* ================= Learn content + vendor: one backend-friendly shape =================
   service:  { id, key, group, ours, name, motif, blurb, lo, hi, unit, good, usedAt[], options[[label,[choices]]], photos[], hidden, order, custom? }
   function: { id, name, sub, tag, desc, motif, tip, when, decor[serviceId], photos[], hidden, order, custom? }
   group:    { id, name, ours, good }
   vendor:   see V.vendor below.   hall: { name, area, cap, stage, note }
   Prices are in thousands of rupees (lo 25 = ₹25,000). The admin saves the whole bundle
   (V.exportData()) to localStorage 'vivaha-data-v1'; a real backend will serve the same JSON. */
(() => {
  const GOOD = { decor: 'The price depends on size, real or artificial flowers, and your hall. You get an exact quote at a free meeting.', flowers: 'Fresh flowers wilt in heat, so they are delivered on the morning of the function.', photo: 'Book early, good teams fill up in wedding season. Ask to see one full wedding, not just highlights.', beauty: 'Always do a trial a few weeks before, with your real saree and jewellery.', food: 'Usually priced per plate. Plan for about 10 percent more guests than you invite.', music: 'Share your song list early so they can practise.', rituals: 'Your priest will give you the full list of items a week before.', invites: 'Order about 15 percent extra and print 6 to 8 weeks before.', guests: 'Ask what is included in the price so there are no surprises.' };
  const USED = { flowers: ['Muhurtham', 'Reception', 'Haldi', 'Mehendi'], photo: ['Every function', 'Pre-wedding shoot'], beauty: ['Muhurtham', 'Reception', 'Haldi', 'Mehendi'], food: ['Muhurtham', 'Reception', 'Nichayathartham'], music: ['Mappillai azhaippu', 'Muhurtham', 'Sangeet', 'Reception'], rituals: ['Muhurtham', 'Nichayathartham', 'Pandha kaal muhurtham'], invites: ['Before the wedding', 'After the wedding'], guests: ['Wedding day', 'Reception'] };
  const WHEN = { ponnu: 'A few months before, when families first meet.', nichayam: 'Usually 1 to 6 months before the wedding.', preshoot: '1 to 2 months before, so photos are ready for the invite.', bachelor: 'About a week or two before.', bachelorette: 'About a week or two before.', pandhakaal: '3 to 7 days before the wedding, at home.', sumangali: 'A few days before the wedding, at home.', nalangu: 'The evening before, or after the wedding.', haldi: '1 or 2 days before the wedding, in the morning.', mehendi: '2 days before, so the colour is darkest on the day.', sangeet: 'The night before, or two nights before.', cocktail: 'The night before the wedding.', mappillai: 'The evening before the wedding.', kasi: 'Wedding morning, just before the muhurtham.', muhurtham: 'Wedding morning, at the auspicious time.', reception: 'Wedding evening, or the next day.', griha: 'Right after the wedding.', maruveedu: 'A few days after the wedding.' };
  const FDECOR = { ponnu: ['Home entrance decor', 'Fresh flower decor'], nichayam: ['Stage decoration', 'Plate decor', 'Welcome name board'], preshoot: ['Selfie and photo booth'], bachelor: ['Lighting and fairy lights', 'Balloon decor'], bachelorette: ['Balloon decor', 'Selfie and photo booth'], pandhakaal: ['Thoranam', 'Banana tree entrance'], sumangali: ['Diya and lamp decor', 'Kolam and rangoli'], nalangu: ['Swing (oonjal)', 'Kolam and rangoli', 'Aarthi plate decor'], haldi: ['Haldi backdrop', 'Swing (oonjal)'], mehendi: ['Mehendi seating setup', 'Lighting and fairy lights'], sangeet: ['Stage decoration', 'Lighting and fairy lights'], cocktail: ['Lighting and fairy lights', 'Table centrepieces'], mappillai: ['Car decoration', 'Pathway decor'], kasi: ['Pathway decor'], muhurtham: ['Muhurtham mandap', 'Fresh flower decor', 'Entrance arch'], reception: ['Stage decoration', 'Couple entry setup', 'Ceiling and drape decor'], griha: ['Home entrance decor', 'Kolam and rangoli'], maruveedu: ['Home entrance decor', 'First night room decor'] };
  const clone = o => JSON.parse(JSON.stringify(o));
  V.groups.forEach(g => { g.ours = !!g.ours; g.good = GOOD[g.id] || ''; delete g.emoji; });
  V.functions.forEach((f, i) => { f.when = WHEN[f.id] || 'Around the wedding day.'; f.decor = [...new Set((FDECOR[f.id] || []).concat(V.funcMore[f.id] || []).map(n => (V.svc(n) || {}).id).filter(Boolean))]; f.mix = 1; f.photos = []; f.hidden = false; f.order = i; });
  V.services.forEach((s, i) => {
    s.key = s.name; s.order = i; s.hidden = false; s.photos = [];
    s.good = GOOD[s.group] || '';
    if (s.ours) { const u = V.functions.filter(f => (FDECOR[f.id] || []).some(n => s.name.startsWith(n))).map(f => f.name); s.usedAt = u.length ? u : ['Reception', 'Muhurtham']; }
    else s.usedAt = (USED[s.group] || ['Wedding day']).slice();
    s.options = clone(s.ours ? (V.options[s.name] || V.options[Object.keys(V.options).find(k => s.name.startsWith(k.split(' (')[0]))] || V.defaultOptions) : (V.groupOptions[s.group] || V.defaultOptions));
  });

  /* Everything a couple sees about the vendor. Placeholders until the owner fills them in admin. */
  V.vendor = {
    business: 'Vivaha', short: 'Vivaha', tagline: 'Every wedding service, explained simply', owner: '', assistant: 'Vivaha AI',
    phone: '', whatsapp: '', email: '', instagram: '', website: '',
    address: '', city: 'Thanjavur', area: 'Thanjavur and nearby towns', mapLink: '',
    meetDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], meetSlots: ['11 AM', '4 PM', '6 PM'], meetPlaces: ['Studio', 'At the mahal', 'Video call'], meetMinutes: 45,
    advance: 30, payments: ['UPI', 'Bank transfer', 'Cash'], gst: '', languages: ['Tamil', 'English'],
    about: 'Vivaha helps you plan every part of your wedding: decor, food, photos, makeup, music, rituals and more.',
    numberNote: 'The only time we ask for your number. Promise ♡', showPrices: true
  };

  V.STORE = 'vivaha-data-v2';
  V.exportData = () => clone({ version: 1, savedAt: new Date().toISOString(), vendor: V.vendor, halls: V.halls, groups: V.groups, functions: V.allFunctions, services: V.allServices });
  V.defaultData = clone({ version: 1, vendor: V.vendor, halls: V.halls, groups: V.groups, functions: V.functions, services: V.services });
  V.useData = d => {
    V.vendor = V.fixPlace(Object.assign(clone(V.defaultData.vendor), d.vendor || {}));
    V.halls = V.mergeHalls(d.halls); V.groups = d.groups || V.groups;
    V.allFunctions = (d.functions || V.functions).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    V.allServices = (d.services || V.services).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    V.allServices.forEach(s => { const g = V.groups.find(x => x.id === s.group); s.ours = !!(g && g.ours); if (!s.options || !s.options.length) s.options = clone(V.groupOptions[s.group] || V.defaultOptions); });
    /* catalogues saved before every group was treated alike: link services from all groups to each function, neutral vendor text */
    V.allFunctions.forEach(f => { if (f.mix) return; const def = (V.defaultData.functions || []).find(x => x.id === f.id); if (def) f.decor = [...new Set((f.decor || []).concat(def.decor || []))].filter(id => V.allServices.some(s => s.id === id)); f.mix = 1; });
    /* the app helps with every group, so the old "we don't sell this" / "we make this" notes are dropped from saved catalogues too */
    const plainNote = t => String(t || '').replace(/^\s*We (don[’']t sell|make) this( for you)?\.\s*/i, '');
    V.groups.forEach(g => g.good = plainNote(g.good)); V.allServices.forEach(s => s.good = plainNote(s.good));
    if (/^Malli$/i.test(V.vendor.assistant || '')) V.vendor.assistant = V.defaultData.vendor.assistant;
    if (/^Vivaha Decor$/i.test(V.vendor.business)) V.vendor.business = 'Vivaha';
    if (/decoration, made with love/i.test(V.vendor.tagline || '')) V.vendor.tagline = V.defaultData.vendor.tagline;
    if (/^We design stages/i.test(V.vendor.about || '')) V.vendor.about = V.defaultData.vendor.about;
    V.functions = V.allFunctions.filter(f => !f.hidden);
    V.services = V.allServices.filter(s => !s.hidden);
  };
  V.loadSaved = () => { try { const d = JSON.parse(localStorage.getItem(V.STORE)); return d && d.version === 1 ? d : null; } catch (e) { return null; } };
  V.saveData = () => { try { localStorage.setItem(V.STORE, JSON.stringify(V.exportData())); return true; } catch (e) { return false; } };
  V.resetData = () => { localStorage.removeItem(V.STORE); V.useData(clone(V.defaultData)); };
  V.useData(V.loadSaved() || clone(V.defaultData));
})();

/* Admin mock data */
V.leads = [
  { id: 'priya', phone: '+91 90000 00001', requests: [{ service: 'decor-0', name: 'Stage decoration', vendor: 'Sri Lakshmi & Co Decoration Centre', wants: 'temple stage with jasmine', at: new Date(Date.now() - 3 * 36e5).toISOString() }, { service: 'photo-0', name: 'Candid photography', vendor: 'Studio 9', wants: '', at: new Date(Date.now() - 2 * 36e5).toISOString() }], name: 'Priya & Karthik', last: 'ok now what flowers for the reception stage?', updated: new Date(Date.now() - 0 * 36e5).toISOString(), status: 'hot', tag: 'Hot · asked price 3×', time: '2m', date: 'Sun 14 Feb 2027', hall: 'Sri Lakshmi Mahal', guests: '300 to 600', budget: '₹1L to 2L', decides: 'Parents with couple', source: 'Instagram', plan: [['Temple stage, jasmine', '₹55k–95k'], ['Entrance arch', '₹20k–40k'], ['Plate decor × 21', '₹6k–11k']], memory: 'Amma loves jasmine. Worried a small stage looks cheap. Prefers red and gold. Wants photos to look grand.', unread: 2 },
  { id: 'arun', name: 'Arun', last: 'Added plate decor and car decoration', status: 'warm', tag: 'Warm', time: '18m', date: 'Thu 22 Jan 2027', hall: 'Kalyana Vaibhavam Hall', guests: 'Under 300', budget: '–', decides: 'Us', source: 'WhatsApp link', plan: [['Plate decor × 11', '₹3k–6k'], ['Car decoration, full', '₹8k–18k']], memory: 'Groom planning alone, wants to surprise the bride with the car. Likes orchids.', unread: 1 },
  { id: 'meena', name: 'Meena’s family', last: 'Booked Sat 4 PM · mahal', status: 'booked', tag: 'Booked', time: '1h', date: 'Sun 7 Mar 2027', hall: 'Meenakshi Grand', guests: '600+', budget: '₹2L+', decides: 'Parents', source: 'Referral', plan: [['Grand floral stage', '₹1.2L–1.8L'], ['Ceiling drapes', '₹40k–90k'], ['Couple entry', '₹20k–45k']], memory: 'Mother is planning. Wants everything grand. Asked about real photos at Meenakshi Grand.', unread: 0 },
  { id: 'divya', name: 'Divya', last: 'Can I talk to someone?', updated: new Date(Date.now() - 1 * 36e5).toISOString(), status: 'needs', tag: 'Needs you', time: '1h', date: 'Fri 30 Apr 2027', hall: 'Rose Garden Lawn', guests: '300 to 600', budget: 'Not sure', decides: 'Us', source: 'Google', plan: [['Fairy lights', '₹15k–70k'], ['Selfie booth', '₹12k–40k']], memory: 'Outdoor lawn wedding. Worried about rain. Wants a pastel look.', unread: 3 },
  { id: 'visitor', name: 'New visitor', last: 'Browsing haldi and mehendi in Learn', status: 'new', tag: 'New', time: '3h', date: 'Not set', hall: 'Not set', guests: '–', budget: '–', decides: '–', source: 'Instagram', plan: [], memory: 'Only browsing so far. Opened haldi twice.', unread: 0 },
  { id: 'sanjay', requests: [{ service: 'decor-18', name: 'Plate decor', vendor: '', wants: '51 plates', at: new Date(Date.now() - 60 * 36e5).toISOString() }], deal: { quote: { id: 'q1', at: new Date(Date.now() - 50 * 36e5).toISOString(), items: [{ name: 'Plate decor × 51', price: 12000 }], total: 12000, note: '', adv: 0, until: '', lang: 'tanglish' }, fu: { n: 0, at: '' } }, name: 'Sanjay & Nila', last: 'how much for plate decor 51?', updated: new Date(Date.now() - 50 * 36e5).toISOString(), phone: '+91 90000 00000', lang: 'tanglish', status: 'hot', tag: 'Hot · date and budget', time: '2d', date: 'Sun 21 Feb 2027', hall: 'Thamarai Thirumana Mandapam', guests: '300 to 600', budget: '₹1L to 2L', decides: 'Parents with us', source: 'Instagram', plan: [['Plate decor × 51', '₹9k–15k'], ['Entrance arch', '₹18k–40k']], memory: 'Nila’s grandmother insists on banana trees. Budget-conscious.', unread: 0 },
  { id: 'lakshmi', deal: { won: [{ at: new Date(Date.now() - 24 * 36e5).toISOString(), amount: 145000, commission: 0 }] }, name: 'Lakshmi & Vikram', last: 'Quote viewed twice', status: 'won', tag: 'Won · ₹1.45L', time: '1d', date: 'Sun 24 Jan 2027', hall: 'Sri Lakshmi Mahal', guests: '600+', budget: '₹1L to 2L', decides: 'Us', source: 'Referral', plan: [['Temple stage', '₹85k'], ['Entrance', '₹30k'], ['Reception lights', '₹30k']], memory: 'Confirmed! Advance paid. Loves peacock blue accents.', unread: 0 },
  { id: 'revathi', name: 'Revathi', last: 'Amma hearted the haldi swing ♥', updated: new Date(Date.now() - 26 * 36e5).toISOString(), status: 'hot', tag: 'Hot · date and budget', time: '1d', date: 'Mon 10 May 2027', hall: 'Rose Garden Lawn', guests: 'Under 300', budget: 'Under ₹1L', decides: 'Parents with us', source: 'Instagram', plan: [['Haldi backdrop', '₹15k–45k'], ['Swing (oonjal)', '₹12k–35k']], memory: 'Shared plan with family. Amma loves the swing.', unread: 0 }
];

V.chats = {
  priya: [
    ['ev', 'Added to plan: temple stage, jasmine garlands · 7:42 PM'],
    ['c', 'how much for the stage with real jasmine?'],
    ['a', 'For your hall, a temple stage with real jasmine is usually ₹55k to ₹95k. Want the team to show real samples?'],
    ['c', 'will a small stage look cheap? 🙈'],
    ['a', 'Not at all! Sri Lakshmi Mahal has a high ceiling, so we go tall instead of wide. Height looks grand in photos.'],
    ['c', 'ok now what flowers for the reception stage?'],
    ['a', 'Since your amma loves jasmine, how about white jasmine and pale pink roses on a soft gold-lit stage? It ties back to the garlands you liked.'],
    ['sg', 'Vivaha suggests: offer a meeting, she has asked about price 3 times']
  ],
  arun: [
    ['c', 'hi, I want to surprise my fiancée with a decorated car'],
    ['a', 'Aww, she’s lucky! 💛 Front only or the full car? Full car with orchids is a showstopper.'],
    ['c', 'full car. orchids. also plate decor for 11 plates'],
    ['a', 'Lovely. Full car with orchids is ₹8k to ₹18k, and 11 plates are ₹3k to ₹6k. Both are in your plan now.'],
    ['ev', 'Added to plan: car decoration, plate decor × 11']
  ],
  meena: [
    ['c', 'We need everything grand. 700 guests at Meenakshi Grand.'],
    ['a', 'A 40 ft stage deserves a grand floral wall. Want to see the canopy style too?'],
    ['c', 'Yes. Can we meet at the mahal itself?'],
    ['ev', 'Meeting booked · Sat 13 Dec, 4 PM at Meenakshi Grand · prep task created'],
    ['a', 'Done! The team will meet you at the mahal on Saturday at 4 PM. 🌸']
  ],
  divya: [
    ['c', 'what if it rains on the lawn?'],
    ['a', 'Good question! We plan a German hanger tent as backup. Fairy lights go inside it beautifully.'],
    ['c', 'hmm ok'],
    ['c', 'Can I talk to someone?'],
    ['ev', 'Divya asked for a person · you were alerted on WhatsApp']
  ],
  visitor: [['ev', 'Opened Learn → Haldi'], ['ev', 'Opened Learn → Mehendi seating setup'], ['ev', 'Opened Learn → Haldi (again)']],
  sanjay: [
    ['c', 'how much for plate decor?'], ['a', 'For 21 plates it’s ₹6k to ₹11k. Want to pick a theme?'],
    ['c', 'how much for plate decor 51?'], ['a', '51 plates are ₹9k to ₹15k. Silver theme adds about 15 percent.']
  ],
  lakshmi: [['ev', 'Quote sent · ₹1,45,000'], ['c', 'Confirming! So happy 😍'], ['ev', 'Booking confirmed · advance paid']],
  revathi: [['ev', 'Shared plan with family'], ['ev', 'Amma hearted the haldi swing ♥'], ['c', 'Amma says yes to the swing 😄']]
};

V.tasks = [
  { t: 'Prepare jasmine samples for Priya', due: 'Today 3 PM', tag: 'From booking', g: 'Today' },
  { t: 'Reply to Divya', due: 'Asked for a person · 1h ago', tag: 'Urgent', g: 'Today' },
  { t: 'Send quote to Meena’s family', due: 'Meeting was yesterday', tag: 'Rule', g: 'Today' },
  { t: 'Call Arun about car decoration', due: 'Tomorrow 10:00 AM', tag: 'You', g: 'Tomorrow' },
  { t: 'Nudge Sanjay & Nila', due: 'Asked price twice, no booking', tag: 'Rule', g: 'Tomorrow' },
  { t: 'Order 200 jasmine strings for Lakshmi', due: 'Fri', tag: 'You', g: 'This week' }
];

V.meetings = [
  { d: 0, h: 11, len: 1, who: 'Priya & Karthik', kind: 'studio' },
  { d: 1, h: 15, len: 1, who: 'Arun', kind: 'video' },
  { d: 2, h: 12, len: 2, who: 'Site visit · Sri Lakshmi', kind: 'site' },
  { d: 3, h: 17, len: 1, who: 'Divya', kind: 'studio' },
  { d: 4, h: 18, len: 1, who: 'Harish', kind: 'video' },
  { d: 5, h: 16, len: 2, who: 'Meena’s family', kind: 'site' }
];

V.alerts = [
  ['!', 'Divya wants to talk to a person', '“Can I talk to someone?” · sent to your WhatsApp too', '1h', 'red'],
  ['★', 'Priya & Karthik turned hot', 'Asked about price 3 times · ₹1L to 2L budget', '2m', 'gold'],
  ['✓', 'Meena’s family booked a meeting', 'Sat 4 PM at the mahal · prep task created', '1h', 'green'],
  ['₹', 'Lakshmi & Vikram opened your quote', 'Viewed twice in 10 minutes', '3h', 'gold'],
  ['+', '5 new leads this hour', '3 from Instagram, 2 from WhatsApp links', '4h', 'mute'],
  ['◷', 'Morning brief', '2 meetings, 4 tasks, 1 quote to send', '8 AM', 'mute']
];

V.whispers = [
  ['Will a small stage look cheap?', 'Size, budget, what family will think', 9],
  ['Do we have to feed the decoration team?', 'Etiquette', 6],
  ['Real or artificial flowers?', 'Cost and how long they last', 5],
  ['How early should we book?', 'Season and dates', 4],
  ['Can we skip the reception?', 'Budget', 3],
  ['Is it ok to say no to my MIL’s colour choice?', 'Family', 3],
  ['Will marigold stain my saree at haldi?', 'Haldi', 2]
];

/* Live events that pop up in admin as if couples are chatting right now */
V.liveFeed = [
  ['priya', 'c', 'can the stage have a small peacock too? 🦚', '★ Priya added a wish: peacock motif'],
  ['visitor', 'c', 'hi! what is nalangu exactly?', '+ New visitor started chatting'],
  ['arun', 'c', 'can I pay advance online?', '₹ Arun asked about payment'],
  ['revathi', 'c', 'appa also hearted the swing 😂', '♥ Revathi’s appa joined the board'],
  ['divya', 'c', 'hello? anyone there?', '! Divya is waiting for a person']
];
