import { REFRESHMENT_IMAGES } from './sharedRefreshmentsMedia';

export const FALLBACK_INDIAN_IMG =
  'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80';

export const HERO_WHEEL_DISHES = [
  {
    id: 'butter-chicken',
    eyebrow: '01 / 08 · HOUSE SIGNATURE',
    name: 'BUTTER CHICKEN',
    veg: false,
    category: 'CURRIES',
    station: 'MAIN_KITCHEN',
    bg: '#6B0D1D',
    halo: 'rgba(241, 180, 52, 0.35)',
    note: 'Smoky, velvety, spiced',
    desc: 'Char-grilled tandoori chicken simmered in a rich tomato-cashew makhani gravy.',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=700&q=80',
    pins: ['Kasuri Methi', 'Tomato Makhani', 'Cream', 'Butter'],
  },
  {
    id: 'paneer-tikka',
    eyebrow: '02 / 08 · TO START',
    name: 'PANEER TIKKA',
    veg: true,
    category: 'STARTERS',
    station: 'TANDOOR',
    bg: '#7A2416',
    halo: 'rgba(220, 38, 38, 0.4)',
    note: 'Charred, tangy, aromatic',
    desc: 'Cottage cheese cubes marinated in hung curd & Kashmiri chili, roasted over charcoal.',
    image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=700&q=80',
    pins: ['Smoked Paneer', 'Kashmiri Chili', 'Hung Curd', 'Chaat Masala'],
  },
  {
    id: 'hyderabadi-biryani',
    eyebrow: '03 / 08 · DUM HANDI',
    name: 'HYDERABADI BIRYANI',
    veg: false,
    category: 'RICE & BIRYANI',
    station: 'MAIN_KITCHEN',
    bg: '#7C3919',
    halo: 'rgba(249, 115, 22, 0.4)',
    note: 'Fragrant, layered, royal',
    desc: 'Aged basmati rice slow-cooked on dum with saffron, mint, and spiced chicken.',
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=700&q=80',
    pins: ['Saffron', 'Aged Basmati', 'Mint', 'Fried Onion'],
  },
  {
    id: 'dal-makhani',
    eyebrow: '04 / 08 · SLOW SIMMERED',
    name: 'DAL MAKHANI',
    veg: true,
    category: 'DAL',
    station: 'MAIN_KITCHEN',
    bg: '#5A1E15',
    halo: 'rgba(241, 180, 52, 0.35)',
    note: 'Creamy, earthy, comforting',
    desc: '24-hour slow-simmered black urad lentils finished with white butter and cream.',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80',
    pins: ['Black Urad', 'White Butter', 'Ginger', 'Cream'],
  },
  {
    id: 'chicken-seekh',
    eyebrow: '05 / 08 · TANDOOR',
    name: 'CHICKEN SEEKH',
    veg: false,
    category: 'STARTERS',
    station: 'TANDOOR',
    bg: '#6E161E',
    halo: 'rgba(234, 88, 12, 0.4)',
    note: 'Juicy, smoky, herbaceous',
    desc: 'Minced spiced chicken skewers char-grilled in the clay oven with coriander.',
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=700&q=80',
    pins: ['Charcoal Smoke', 'Coriander', 'Clove', 'Green Chili'],
  },
  {
    id: 'palak-paneer',
    eyebrow: '06 / 08 · CURRIES',
    name: 'PALAK PANEER',
    veg: true,
    category: 'CURRIES',
    station: 'MAIN_KITCHEN',
    bg: '#263D28',
    halo: 'rgba(34, 197, 94, 0.3)',
    note: 'Silky, garlicky, vibrant',
    desc: 'Tempered baby spinach puree folded with soft paneer cubes and roasted cumin.',
    image: 'https://images.unsplash.com/photo-1618449840665-9ed506d73a34?auto=format&fit=crop&w=700&q=80',
    pins: ['Spinach', 'Garlic', 'Cumin', 'Malai'],
  },
  {
    id: 'mutton-rogan-josh',
    eyebrow: '07 / 08 · KASHMIRI',
    name: 'MUTTON ROGAN JOSH',
    veg: false,
    category: 'CURRIES',
    station: 'MAIN_KITCHEN',
    bg: '#721B18',
    halo: 'rgba(220, 38, 38, 0.4)',
    note: 'Deep, aromatic, rich',
    desc: 'Slow-braised Kashmiri lamb shoulder infused with ratan jot and cardamom.',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=80',
    pins: ['Ratan Jot', 'Cardamom', 'Fennel', 'Ghee'],
  },
  {
    id: 'garlic-naan',
    eyebrow: '08 / 08 · TANDOOR & BREADS',
    name: 'GARLIC NAAN',
    veg: true,
    category: 'TANDOOR & BREADS',
    station: 'TANDOOR',
    bg: '#6B381B',
    halo: 'rgba(241, 180, 52, 0.35)',
    note: 'Blistered, buttery, crisp',
    desc: 'Hand-stretched tandoori flatbread brushed with roasted garlic and cilantro butter.',
    image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=700&q=80',
    pins: ['Roasted Garlic', 'Cilantro', 'Tandoor Butter', 'Maida'],
  },
];

export const FOOD_CATEGORIES = [
  'ALL',
  'STARTERS',
  'CURRIES',
  'DAL',
  'RICE & BIRYANI',
  'TANDOOR & BREADS',
  'BEVERAGES',
  'ICE_CREAM',
  'DESSERTS',
];

export const CATEGORY_DOCK = [
  { id: 'STARTERS', label: 'Starters', thumb: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=300&q=80' },
  { id: 'CURRIES', label: 'Curries', thumb: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=300&q=80' },
  { id: 'DAL', label: 'Dal', thumb: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=300&q=80' },
  { id: 'RICE & BIRYANI', label: 'Rice & Biryani', thumb: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=300&q=80' },
  { id: 'TANDOOR & BREADS', label: 'Tandoor', thumb: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=300&q=80' },
  { id: 'BEVERAGES', label: 'Beverages', thumb: REFRESHMENT_IMAGES['Mango Lassi'], isShared: true },
  { id: 'ICE_CREAM', label: 'Ice Cream & Kulfi', thumb: REFRESHMENT_IMAGES['Matka Malai Kulfi'], isShared: true },
  { id: 'DESSERTS', label: 'Desserts', thumb: REFRESHMENT_IMAGES['Warm Gulab Jamun'], isShared: true },
];

export const TIKKA_MENU_ITEMS = [
  // STARTERS
  { id: 'paneer-tikka', name: 'Paneer Tikka', veg: true, category: 'STARTERS', station: 'TANDOOR', in_stock: true, desc: 'Char-grilled cottage cheese & bell peppers', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=500&q=80' },
  { id: 'chicken-seekh', name: 'Chicken Seekh Kebab', veg: false, category: 'STARTERS', station: 'TANDOOR', in_stock: true, desc: 'Minced spiced chicken skewers, mint chutney', image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80' },
  { id: 'hara-bhara-kebab', name: 'Hara Bhara Kebab', veg: true, category: 'STARTERS', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Spinach, green pea & roasted cashew medallions', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=500&q=80' },
  { id: 'amritsari-fish', name: 'Amritsari Fish Tikka', veg: false, category: 'STARTERS', station: 'TANDOOR', in_stock: true, desc: 'Ajwain-spiced river sole, crisp & tender', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80' },

  // CURRIES
  { id: 'butter-chicken', name: 'Butter Chicken', veg: false, category: 'CURRIES', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Tandoori chicken in velvety makhani gravy', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=500&q=80' },
  { id: 'paneer-butter-masala', name: 'Paneer Butter Masala', veg: true, category: 'CURRIES', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Rich tomato-cashew gravy with soft paneer', image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=500&q=80' },
  { id: 'palak-paneer', name: 'Palak Paneer', veg: true, category: 'CURRIES', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Tempered baby spinach puree with paneer', image: 'https://images.unsplash.com/photo-1618449840665-9ed506d73a34?auto=format&fit=crop&w=500&q=80' },
  { id: 'mutton-rogan-josh', name: 'Mutton Rogan Josh', veg: false, category: 'CURRIES', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Slow-braised Kashmiri lamb with ratan jot', image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=500&q=80' },

  // DAL
  { id: 'dal-makhani', name: 'Dal Makhani', veg: true, category: 'DAL', station: 'MAIN_KITCHEN', in_stock: true, desc: '24-hour slow-simmered black urad lentils', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=500&q=80' },
  { id: 'dal-tadka', name: 'Dal Tadka', veg: true, category: 'DAL', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Yellow toor dal tempered with cumin & garlic', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=500&q=80' },

  // RICE & BIRYANI
  { id: 'jeera-rice', name: 'Jeera Basmati', veg: true, category: 'RICE & BIRYANI', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Aged long-grain basmati with roasted cumin', image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=500&q=80' },
  { id: 'subz-biryani', name: 'Subz Dum Biryani', veg: true, category: 'RICE & BIRYANI', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Saffron-infused basmati layered with spices', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80' },
  { id: 'hyderabadi-biryani', name: 'Hyderabadi Chicken Biryani', veg: false, category: 'RICE & BIRYANI', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Aromatic dum biryani with spiced chicken', image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=500&q=80' },

  // TANDOOR & BREADS
  { id: 'garlic-naan', name: 'Butter Garlic Naan', veg: true, category: 'TANDOOR & BREADS', station: 'TANDOOR', in_stock: true, desc: 'Charred clay-oven naan with roasted garlic', image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=500&q=80' },
  { id: 'laccha-paratha', name: 'Lachha Paratha', veg: true, category: 'TANDOOR & BREADS', station: 'TANDOOR', in_stock: true, desc: 'Flaky multi-layered whole wheat bread', image: 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?auto=format&fit=crop&w=500&q=80' },

  // BEVERAGES (Shared across ALL, VEG, NON_VEG)
  { id: 'mango-lassi', name: 'Mango Lassi', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'BEVERAGES', station: 'BAR', in_stock: true, desc: 'Alphonso mango churned with thick farm dahi', image: REFRESHMENT_IMAGES['Mango Lassi'] },
  { id: 'masala-chaas', name: 'Masala Chaas', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'BEVERAGES', station: 'BAR', in_stock: true, desc: 'Spiced buttermilk with roasted jeera & mint', image: REFRESHMENT_IMAGES['Masala Chaas'] },
  { id: 'fresh-nimbu-soda', name: 'Fresh Nimbu Soda', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'BEVERAGES', station: 'BAR', in_stock: true, desc: 'Chilled sparkling lime with black salt & mint', image: REFRESHMENT_IMAGES['Fresh Nimbu Soda'] },
  { id: 'rose-faluda', name: 'Rose Faluda', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'BEVERAGES', station: 'BAR', in_stock: true, desc: 'Chilled rose milk, basil seeds & vermicelli', image: REFRESHMENT_IMAGES['Rose Faluda'] },
  { id: 'kesar-badam-thandai', name: 'Kesar Badam Thandai', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'BEVERAGES', station: 'BAR', in_stock: true, desc: 'Saffron-almond milk infused with fennel & pepper', image: REFRESHMENT_IMAGES['Kesar Badam Thandai'] },
  { id: 'kulhad-masala-chai', name: 'Kulhad Masala Chai', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'BEVERAGES', station: 'BAR', in_stock: true, desc: 'Spiced Assam tea brewed with ginger & cardamom', image: REFRESHMENT_IMAGES['Kulhad Masala Chai'] },
  { id: 'kokum-cooler', name: 'Kokum Cooler', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'BEVERAGES', station: 'BAR', in_stock: true, desc: 'Tangy coastal kokum nectar with roasted cumin', image: REFRESHMENT_IMAGES['Kokum Cooler'] },
  { id: 'classic-cold-coffee', name: 'Classic Cold Coffee', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'BEVERAGES', station: 'BAR', in_stock: true, desc: 'Velvety blended espresso with chilled cream', image: REFRESHMENT_IMAGES['Classic Cold Coffee'] },

  // ICE CREAM & KULFI (Shared across ALL, VEG, NON_VEG)
  { id: 'matka-malai-kulfi', name: 'Matka Malai Kulfi', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'ICE_CREAM', station: 'BAR', in_stock: true, desc: 'Slow-reduced milk kulfi in an earthen pot', image: REFRESHMENT_IMAGES['Matka Malai Kulfi'] },
  { id: 'kesar-pista-kulfi', name: 'Kesar Pista Kulfi', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'ICE_CREAM', station: 'BAR', in_stock: true, desc: 'Saffron & roasted pistachio traditional kulfi', image: REFRESHMENT_IMAGES['Kesar Pista Kulfi'] },
  { id: 'alphonso-mango-ice-cream', name: 'Alphonso Mango Ice Cream', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'ICE_CREAM', station: 'BAR', in_stock: true, desc: 'Rich Ratnagiri Alphonso mango cream scoop', image: REFRESHMENT_IMAGES['Alphonso Mango Ice Cream'] },
  { id: 'tender-coconut-ice-cream', name: 'Tender Coconut Ice Cream', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'ICE_CREAM', station: 'BAR', in_stock: true, desc: 'Fresh malai coconut chunks in light cream', image: REFRESHMENT_IMAGES['Tender Coconut Ice Cream'] },
  { id: 'sitaphal-scoop', name: 'Sitaphal (Custard Apple) Scoop', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'ICE_CREAM', station: 'BAR', in_stock: true, desc: 'Creamy seasonal custard apple artisan scoop', image: REFRESHMENT_IMAGES['Sitaphal (Custard Apple) Scoop'] },
  { id: 'gulkand-paan-kulfi', name: 'Gulkand & Meetha Paan Kulfi', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'ICE_CREAM', station: 'BAR', in_stock: true, desc: 'Rose-petal preserve & betel leaf kulfi', image: REFRESHMENT_IMAGES['Gulkand & Meetha Paan Kulfi'] },
  { id: 'roasted-almond-crunch', name: 'Roasted Almond Crunch Scoop', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'ICE_CREAM', station: 'BAR', in_stock: true, desc: 'Caramelized almond praline in vanilla bean', image: REFRESHMENT_IMAGES['Roasted Almond Crunch Scoop'] },
  { id: 'belgian-dark-chocolate', name: 'Belgian Dark Chocolate Scoop', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'ICE_CREAM', station: 'BAR', in_stock: true, desc: '70% dark cocoa churned to silky perfection', image: REFRESHMENT_IMAGES['Belgian Dark Chocolate Scoop'] },

  // DESSERTS (Shared across ALL, VEG, NON_VEG)
  { id: 'warm-gulab-jamun', name: 'Warm Gulab Jamun', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'DESSERTS', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Warm khoya dumplings in cardamom syrup', image: REFRESHMENT_IMAGES['Warm Gulab Jamun'] },
  { id: 'shahi-rasmalai', name: 'Shahi Rasmalai', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'DESSERTS', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Chilled saffron milk patties with pistachios', image: REFRESHMENT_IMAGES['Shahi Rasmalai'] },
  { id: 'sizzling-brownie', name: 'Sizzling Brownie (Eggless)', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'DESSERTS', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Warm walnut fudge brownie with hot chocolate', image: REFRESHMENT_IMAGES['Sizzling Brownie (Eggless)'] },
  { id: 'gajar-ka-halwa', name: 'Gajar Ka Halwa', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'DESSERTS', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Slow-cooked red carrots in ghee & khoya', image: REFRESHMENT_IMAGES['Gajar Ka Halwa'] },
  { id: 'moong-dal-halwa', name: 'Moong Dal Halwa', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'DESSERTS', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Golden roasted lentil pudding with saffron', image: REFRESHMENT_IMAGES['Moong Dal Halwa'] },
  { id: 'malai-phirni', name: 'Malai Phirni (Matka)', veg: true, diet_type: 'VEG', available_for_all_diets: true, category: 'DESSERTS', station: 'MAIN_KITCHEN', in_stock: true, desc: 'Chilled ground rice pudding in earthen clay', image: REFRESHMENT_IMAGES['Malai Phirni (Matka)'] },
];

export const FEAST_COMBOS = [
  { id: 'combo-1', name: 'TANDOOR STARTER BOX', veg: false, dishIds: ['paneer-tikka', 'chicken-seekh', 'hara-bhara-kebab'], desc: 'Smoky Paneer Tikka, Chicken Seekh & Hara Bhara Kebab.', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=500&q=80' },
  { id: 'combo-2', name: 'ROYAL BIRYANI FEAST', veg: false, dishIds: ['hyderabadi-biryani', 'dal-makhani', 'gulab-jamun'], desc: 'Hyderabadi Dum Biryani, Dal Makhani & Gulab Jamun.', image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=500&q=80' },
  { id: 'combo-3', name: 'CURRY & NAAN COMBO', veg: true, dishIds: ['paneer-butter-masala', 'dal-makhani', 'garlic-naan'], desc: 'Paneer Butter Masala, 24h Dal Makhani & Garlic Naan.', image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=500&q=80' },
  { id: 'combo-4', name: 'FAMILY THALI SET', veg: false, dishIds: ['butter-chicken', 'dal-makhani', 'jeera-rice', 'garlic-naan', 'gulab-jamun'], desc: 'Complete royal sharing spread for the whole table.', image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=500&q=80' },
];

export const ACCORDION_PANELS = [
  { id: 'tandoor-fire', label: 'Tandoor Fire', image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80' },
  { id: 'naan', label: 'Hand-Stretched Naan', image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=800&q=80' },
  { id: 'biryani', label: 'Dum Biryani', image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=800&q=80' },
  { id: 'curries', label: 'Royal Curries', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80' },
  { id: 'masala-bar', label: 'Masala Bar', image: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=800&q=80' },
  { id: 'desserts', label: 'Kesar Desserts', image: 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=800&q=80' },
  { id: 'tables', label: 'Family Tables', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80' },
];

export const SWEET_DRINK_CARDS = [
  { num: '01', id: 'mango-lassi', name: 'MANGO LASSI', tilt: -3, image: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=500&q=80' },
  { num: '02', id: 'masala-chaas', name: 'MASALA CHAAS', tilt: 2, image: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=500&q=80' },
  { num: '03', id: 'rose-faluda', name: 'ROSE FALUDA', tilt: -2.5, image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=500&q=80' },
  { num: '04', id: 'kesar-thandai', name: 'KESAR THANDAI', tilt: 3, image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=80' },
  { num: '05', id: 'gulab-jamun', name: 'GULAB JAMUN', tilt: -2, image: 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=500&q=80' },
  { num: '06', id: 'rasmalai', name: 'SHAHI RASMALAI', tilt: 2.5, image: 'https://images.unsplash.com/photo-1589119908995-c6837fa14848?auto=format&fit=crop&w=500&q=80' },
  { num: '07', id: 'nimbu-soda', name: 'NIMBU SODA', tilt: -3, image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80' },
  { num: '08', id: 'kulhad-chai', name: 'KULHAD CHAI', tilt: 2, image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80' },
];
