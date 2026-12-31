export const VEG_FALLBACK_IMG =
  'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80';

export const VEG_DISH_IMAGES = {
  'Paneer Tikka': 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
  'Hara Bhara Kebab': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
  'Paneer Butter Masala': 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
  'Palak Paneer': 'https://images.unsplash.com/photo-1618449840665-9ed506d73a34?auto=format&fit=crop&w=600&q=80',
  'Dal Makhani': 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
  'Dal Tadka': 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
  'Jeera Basmati': 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=600&q=80',
  'Subz Dum Biryani': 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
  'Butter Garlic Naan': 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
  'Lachha Paratha': 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?auto=format&fit=crop&w=600&q=80',
  'Gulab Jamun': 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=600&q=80',
  'Shahi Rasmalai': 'https://images.unsplash.com/photo-1589119908995-c6837fa14848?auto=format&fit=crop&w=600&q=80',
  'Mango Lassi': 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=600&q=80',
  'Masala Chaas': 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=600&q=80',
};

export const VEG_CATEGORY_IMAGES = {
  STARTERS: VEG_DISH_IMAGES['Paneer Tikka'],
  CURRIES: VEG_DISH_IMAGES['Paneer Butter Masala'],
  DAL: VEG_DISH_IMAGES['Dal Makhani'],
  'RICE & BIRYANI': VEG_DISH_IMAGES['Subz Dum Biryani'],
  'TANDOOR & BREADS': VEG_DISH_IMAGES['Butter Garlic Naan'],
  DESSERTS: VEG_DISH_IMAGES['Gulab Jamun'],
  DRINKS: VEG_DISH_IMAGES['Mango Lassi'],
};

export const VEG_BANNER_IMAGE = VEG_DISH_IMAGES['Paneer Tikka'];

export const VEG_ACCORDION_IMAGES = [
  { id: 'veg-1', label: 'Tandoori Paneer Fire', image: VEG_DISH_IMAGES['Paneer Tikka'] },
  { id: 'veg-2', label: 'Garlic Naan Stretch', image: VEG_DISH_IMAGES['Butter Garlic Naan'] },
  { id: 'veg-3', label: 'Veg Dum Handi', image: VEG_DISH_IMAGES['Subz Dum Biryani'] },
  { id: 'veg-4', label: 'Creamy Dal Makhani', image: VEG_DISH_IMAGES['Dal Makhani'] },
  { id: 'veg-5', label: 'Palak Paneer', image: VEG_DISH_IMAGES['Palak Paneer'] },
  { id: 'veg-6', label: 'Kesar Mithai', image: VEG_DISH_IMAGES['Gulab Jamun'] },
  { id: 'veg-7', label: 'Mango Lassi', image: VEG_DISH_IMAGES['Mango Lassi'] },
];

export const VEG_PROMO_IMAGES = [
  VEG_DISH_IMAGES['Paneer Tikka'],
  VEG_DISH_IMAGES['Subz Dum Biryani'],
  VEG_DISH_IMAGES['Dal Makhani'],
];

export const VEG_MOOD_IMAGES = [
  { title: 'TANDOOR PANEER NIGHTS', desc: 'Smoky paneer skewers & mint chutney', image: VEG_DISH_IMAGES['Paneer Tikka'] },
  { title: 'SUNSET LASSI', desc: 'Chilled Alphonso mango lassi', image: VEG_DISH_IMAGES['Mango Lassi'] },
  { title: 'BIRYANI FRIDAY', desc: 'Saffron veg dum biryani', image: VEG_DISH_IMAGES['Subz Dum Biryani'] },
  { title: 'DAL MAKHANI', desc: '24-hour slow-simmered lentils', image: VEG_DISH_IMAGES['Dal Makhani'] },
  { title: 'FESTIVE MITHAI', desc: 'Warm gulab jamun & rasmalai', image: VEG_DISH_IMAGES['Gulab Jamun'] },
];

export const VEG_SLIDER_IMAGES = {
  fire: VEG_DISH_IMAGES['Paneer Tikka'],
  steam: VEG_DISH_IMAGES['Subz Dum Biryani'],
};
