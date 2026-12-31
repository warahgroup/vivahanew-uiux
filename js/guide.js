/* What to talk about next, so the chat never just stops. Used by the couple app (after a quotation) and the server (worker/guide.js).
   step: { id, about: how to tell it has come up already, n: its name [English, Tamil], q: the question [English, Tanglish, Tamil] } */
(() => {
  const V = globalThis.V = globalThis.V || {};
  const STEPS = {
    date: [/$^/, 'Wedding date', 'கல்யாணத் தேதி', 'Is your wedding date fixed now?', 'Kalyana date ippo fix aagiducha?', 'கல்யாணத் தேதி இப்போது முடிவாகிவிட்டதா?'],
    stage: [/stage|மேடை|medai/i, 'Stage decoration', 'மேடை அலங்காரம்', 'What kind of stage do you have in mind, floral or traditional?', 'Stage eppadi venum, floral ah illa traditional ah?', 'மேடை எப்படி வேண்டும், பூ அலங்காரமா அல்லது பாரம்பரியமா?'],
    manavarai: [/mandap|manavarai|மணவறை/i, 'Manavarai', 'மணவறை', 'Have you thought about the manavarai for the muhurtham?', 'Muhurtham ku manavarai eppadi venum nu yosichingala?', 'முகூர்த்தத்துக்கு மணவறை எப்படி வேண்டும் என்று யோசித்தீர்களா?'],
    arch: [/\barch\b|entrance|வாசல்|நுழைவு|ஆர்ச்|valaimaram|vaazhai/i, 'Entrance arch', 'நுழைவு வளைவு', 'Shall we look at the entrance arch too?', 'Entrance arch um paakalama?', 'நுழைவு வளைவும் பார்க்கலாமா?'],
    path: [/pathway|light|லைட்|விளக்கு/i, 'Pathway and lighting', 'பாதை, விளக்கு அலங்காரம்', 'Do you want the pathway and lights done as well?', 'Pathway um lights um venuma?', 'பாதை மற்றும் விளக்கு அலங்காரமும் வேண்டுமா?'],
    days: [/both days|two days|next day|first day|second day|same decor|rendu naal|adutha naal|mudhal naal|இரண்டு நாள்|அடுத்த நாள்|முதல் நாள்/i, 'Decoration for both days', 'இரண்டு நாள் அலங்காரம்', 'Will the decoration be the same on both days, or different?', 'Rendu naalum ore decoration ah, illa vera vera ah?', 'இரண்டு நாளும் ஒரே அலங்காரமா, அல்லது வேறு வேறா?'],
    level: [/simple|classic|premium|royal|சிம்பிள்|ராயல்|கிளாசிக்|பிரீமிய/i, 'Wedding menu', 'கல்யாண மெனு', 'Which menu suits you, simple, classic or something royal?', 'Endha menu ungaluku set aagum, simple ah, classic ah, illa royal ah?', 'உங்களுக்கு எந்த மெனு பொருந்தும், சிம்பிளா, கிளாசிக்கா அல்லது ராயலா?'],
    kind: [/\bveg|non-?veg|saiva|asaiva|சைவ|அசைவ|வெஜ்/i, 'Veg and non-veg', 'சைவம், அசைவம்', 'Will it be veg only, or non-veg on one of the days?', 'Veg mattum ah, illa oru naal non-veg um venuma?', 'சைவம் மட்டுமா, அல்லது ஒரு நாள் அசைவமும் வேண்டுமா?'],
    counter: [/counter|கவுண்டர்/i, 'Live food counters', 'லைவ் ஃபுட் கவுண்டர்', 'Would a live counter, like dosa or chaat, be fun for your guests?', 'Dosa illa chaat maadhiri live counter venuma?', 'தோசை அல்லது சாட் போன்ற லைவ் கவுண்டர் வேண்டுமா?'],
    guests: [/\d{2,4} ?(guests?|people|per\b|பேர்)|how many guests|evlo per/i, 'Guest count', 'விருந்தினர் எண்ணிக்கை', 'About how many guests are you expecting?', 'Sumaar evlo per varuvaanga?', 'சுமார் எத்தனை பேர் வருவார்கள்?'],
    garland: [/garland|maalai|மாலை/i, 'Wedding garlands', 'கல்யாண மாலை', 'Have you picked the garlands yet?', 'Maalai select pannitingala?', 'மாலை தேர்வு செய்துவிட்டீர்களா?'],
    hair: [/jadai|hair flower|ஜடை/i, 'Bridal hair flowers', 'பூ ஜடை', 'Do you want bridal hair flowers to match?', 'Match ah poo jadai um venuma?', 'அதற்குப் பொருத்தமாக பூ ஜடையும் வேண்டுமா?'],
    preshoot: [/pre-?wedding|outdoor shoot|ப்ரீ ?வெட்டிங்/i, 'Pre-wedding shoot', 'ப்ரீ வெட்டிங் ஷூட்', 'Are you planning a pre-wedding shoot?', 'Pre-wedding shoot plan irukka?', 'ப்ரீ வெட்டிங் ஷூட் எடுக்கும் திட்டம் இருக்கிறதா?'],
    album: [/album|ஆல்பம்/i, 'Album design', 'ஆல்பம்', 'Would you like a printed album as well?', 'Printed album um venuma?', 'அச்சிட்ட ஆல்பமும் வேண்டுமா?'],
    nichayam: [/nichaya|nischaya|engagement|நிச்சய/i, 'Nichayathartham', 'நிச்சயதார்த்தம்', 'Is the nichayathartham done, or shall we plan that too?', 'Nichayathartham mudinjiducha, illa adhaiyum plan pannalama?', 'நிச்சயதார்த்தம் முடிந்துவிட்டதா, அல்லது அதையும் திட்டமிடலாமா?'],
    reception: [/reception|ரிசப்ஷன்|வரவேற்பு/i, 'Reception', 'ரிசப்ஷன்', 'Are you having a reception, and what would you like to do for it?', 'Reception irukka? Adhuku enna panna poreenga?', 'ரிசப்ஷன் இருக்கிறதா? அதற்கு என்ன செய்யப் போகிறீர்கள்?'],
    haldi: [/haldi|nalangu|mehendi|ஹல்தி|நலங்கு|மெஹந்தி/i, 'Haldi and mehendi', 'ஹல்தி, மெஹந்தி', 'Will there be a haldi or mehendi function?', 'Haldi illa mehendi function irukka?', 'ஹல்தி அல்லது மெஹந்தி விழா இருக்கிறதா?'],
    food: [/food|cater|menu|sapadu|saapadu|சாப்பா|மெனு|கேட்டரிங்/i, 'Catering', 'கேட்டரிங்', 'Have you thought about the food yet?', 'Saapadu pathi yosichingala?', 'சாப்பாடு பற்றி யோசித்தீர்களா?'],
    decor: [/decor|stage|mandap|அலங்கார|மேடை|டெக்கர/i, 'Decoration', 'அலங்காரம்', 'Shall we talk about the decoration next?', 'Adhuthu decoration pathi pesalama?', 'அடுத்து அலங்காரம் பற்றிப் பேசலாமா?'],
    photo: [/photo|video|candid|போட்டோ|ஃபோட்டோ/i, 'Photography', 'போட்டோகிராபி', 'Is your photography decided?', 'Photography mudivu pannitingala?', 'போட்டோகிராபி முடிவு செய்துவிட்டீர்களா?'],
    makeup: [/make-?up|மேக்கப்/i, 'Bridal makeup', 'மேக்கப்', 'What about bridal makeup, natural or grand?', 'Bridal makeup natural ah, illa grand ah?', 'மேக்கப் இயல்பாகவா, அல்லது கிராண்டாகவா?'],
    music: [/music|nadas|nadhas|\bdj\b|நாதஸ்வர|இசை|டிஜே/i, 'Music', 'இசை', 'What music do you have in mind, nadaswaram, DJ or both?', 'Music enna venum, nadaswaram ah, DJ ah, illa rendum ah?', 'இசை என்ன வேண்டும், நாதஸ்வரமா, டிஜேவா அல்லது இரண்டுமா?'],
    invite: [/invit|pathirik|பத்திரிகை|அழைப்பிதழ்/i, 'Invitations', 'பத்திரிகை', 'Are your invitations ready?', 'Pathirikkai ready ah?', 'பத்திரிகை தயாரா?']
  };
  const WAYS = { decor: ['stage', 'manavarai', 'arch', 'path', 'days'], flowers: ['garland', 'hair', 'manavarai', 'arch'], food: ['level', 'kind', 'counter', 'guests'], photo: ['preshoot', 'album'] };
  const THEN = ['nichayam', 'reception', 'haldi', 'food', 'decor', 'photo', 'makeup', 'music', 'invite'];
  V.step = (id) => { const [about, en, ta, q, tq, taq] = STEPS[id]; return { id, about, n: [en, ta], q: { en: q, tanglish: tq, ta: taq } }; };
  /* what has not come up yet: first the rest of this group, then the other functions and services */
  V.nextSteps = (group, said = '') => [...(WAYS[group] || []), ...THEN].map(V.step).filter(s => !s.about.test(said));
})();
