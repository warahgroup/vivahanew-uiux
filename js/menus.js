/* Six wedding menus, simple to royal, each veg and non-veg. Used by the couple app (cards) and the server (worker/menus.js: what the AI may suggest).
   Written 30 Dec 2026 as ideas: the caterer confirms every dish. No prices here: the Vivaha team gives them with the quotation. */
(() => {
  const V = globalThis.V = globalThis.V || {};
  V.menus = [
    { id: 'simple', name: 'Simple', about: 'A small, homely meal that everyone enjoys',
      veg: [['Welcome', 'Rose milk'], ['Meal', 'Rice, sambar, rasam, kootu, poriyal, curd, appalam, pickle'], ['Sweet', 'Kesari, semiya payasam']],
      nonveg: [['Welcome', 'Lemon mint juice'], ['Meal', 'Chicken biryani, onion raita, boiled egg, rice, rasam, curd'], ['Side', 'Chicken 65'], ['Sweet', 'Semiya payasam']],
      special: ['Banana leaf serving', 'Hot jalebi'], specialNon: ['Pepper chicken', 'Hot jalebi'] },
    { id: 'classic', name: 'Classic', about: 'The full wedding meal, for most families',
      veg: [['Welcome', 'Panakam, badam milk'], ['Starter', 'Medhu vadai, vazhakkai bajji'], ['Meal', 'Rice, sambar, vatha kuzhambu, mor kuzhambu, rasam, avial, beans poriyal, curd, appalam'], ['Sweet', 'Paal payasam, Mysore pak']],
      nonveg: [['Welcome', 'Badam milk'], ['Starter', 'Chicken lollipop, onion pakoda'], ['Meal', 'Chicken biryani, raita, mutton kuzhambu, egg masala, rice, rasam, curd'], ['Sweet', 'Bread halwa, ice cream']],
      special: ['Vazhaipoo vadai', 'Elaneer payasam'], specialNon: ['Mutton chukka', 'Fish fry'] },
    { id: 'premium', name: 'Premium', about: 'More starters, North and South together, one live counter',
      veg: [['Welcome', 'Tender coconut, fruit mocktail'], ['Starter', 'Paneer tikka, gobi 65, mini samosa'], ['Meal', 'Vegetable biryani, raita, chapati with paneer butter masala, sambar, rasam, kootu, curd rice'], ['Live counter', 'Ghee roast dosa'], ['Sweet', 'Ashoka halwa, elaneer payasam, ice cream']],
      nonveg: [['Welcome', 'Tender coconut, fruit mocktail'], ['Starter', 'Chicken tikka, fish fry, paneer tikka'], ['Meal', 'Mutton biryani, raita, parotta with chicken salna, nattu kozhi curry, rice, rasam, curd'], ['Live counter', 'Egg appam'], ['Sweet', 'Ashoka halwa, ice cream']],
      special: ['Chaat counter', 'Kumbakonam degree coffee'], specialNon: ['Kothu parotta counter', 'Prawn thokku'] },
    { id: 'royal', name: 'Royal', about: 'A grand feast with many live counters, for a big reception',
      veg: [['Welcome', 'Jigarthanda, mocktail bar'], ['Starter', 'Tandoori paneer, stuffed mushroom, corn cheese balls, chaat'], ['Meal', 'Seeraga samba vegetable biryani, naan, malai kofta, dal makhani, full South Indian leaf meal'], ['Live counters', 'Dosa varieties, pasta, chaat'], ['Sweet', 'Badam halwa, hot jalebi with rabri, tender coconut pudding, kulfi']],
      nonveg: [['Welcome', 'Jigarthanda, mocktail bar'], ['Starter', 'Tandoori chicken, tawa fish, mutton kola urundai, tandoori paneer'], ['Meal', 'Seeraga samba mutton biryani, naan, butter chicken, prawn masala, mutton chukka, rice, rasam, curd'], ['Live counters', 'Kothu parotta, barbecue, egg appam'], ['Sweet', 'Badam halwa, hot jalebi with rabri, kulfi']],
      special: ['Paan counter', 'Fresh fruit carving counter'], specialNon: ['Whole grilled fish counter', 'Paan counter'] },
    { id: 'heritage', name: 'Heritage', about: 'Old family recipes from Thanjavur and Chettinad',
      veg: [['Welcome', 'Panakam, neer mor'], ['Starter', 'Vazhaipoo vadai, kuzhi paniyaram'], ['Meal', 'Idli with Kumbakonam kadappa, rice, arachuvitta sambar, vendhaya kuzhambu, paruppu usili, avial, rasam, curd'], ['Sweet', 'Ashoka halwa, paal payasam, adhirasam'], ['After', 'Kumbakonam degree coffee']],
      nonveg: [['Welcome', 'Nattu kozhi rasam'], ['Starter', 'Mutton kola urundai, karandi omelette'], ['Meal', 'Seeraga samba mutton biryani, Chettinad chicken, meen kuzhambu, idiyappam with mutton paya, rice, rasam, curd'], ['Sweet', 'Ashoka halwa, elaneer payasam']],
      special: ['Karuppatti sweets', 'Kavuni arisi (black rice) sweet'], specialNon: ['Eral thokku', 'Kavuni arisi (black rice) sweet'] },
    { id: 'fusion', name: 'Fusion', about: 'Something different, fun for friends and a younger crowd',
      veg: [['Welcome', 'Pani puri shots, paneer soda'], ['Starter', 'Podi idli skewers, mini dosa rolls, gobi tacos'], ['Meal', 'Millet bisi bele bath, veg kothu parotta, pasta, coconut milk rice with veg stew'], ['Live counters', 'Pizza dosa, momos'], ['Sweet', 'Filter coffee tiramisu, gulkand ice cream, elaneer pudding']],
      nonveg: [['Welcome', 'Paneer soda, jigarthanda'], ['Starter', 'Chicken ghee roast tacos, mutton keema mini dosa, prawn skewers'], ['Meal', 'Bamboo chicken biryani, chicken kothu parotta, coconut milk rice with fish moilee'], ['Live counters', 'Barbecue, chicken momos'], ['Sweet', 'Filter coffee tiramisu, gulkand ice cream']],
      special: ['Cotton candy cart', 'Millet dessert jars'], specialNon: ['Shawarma counter', 'Cotton candy cart'] }
  ];
})();
