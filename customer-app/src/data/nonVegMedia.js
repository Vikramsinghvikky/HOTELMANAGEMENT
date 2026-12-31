export const NON_VEG_FALLBACK_IMG =
  'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80';

export const NON_VEG_DISH_IMAGES = {
  'Butter Chicken': 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80',
  'Chicken Seekh Kebab': 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
  'Amritsari Fish Tikka': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80',
  'Mutton Rogan Josh': 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
  'Hyderabadi Chicken Biryani': 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80',
  'Tandoori Chicken': 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80',
};

export const NON_VEG_CATEGORY_IMAGES = {
  STARTERS: NON_VEG_DISH_IMAGES['Chicken Seekh Kebab'],
  CURRIES: NON_VEG_DISH_IMAGES['Butter Chicken'],
  'RICE & BIRYANI': NON_VEG_DISH_IMAGES['Hyderabadi Chicken Biryani'],
};

export const NON_VEG_BANNER_IMAGE = NON_VEG_DISH_IMAGES['Chicken Seekh Kebab'];

export const NON_VEG_ACCORDION_IMAGES = [
  { id: 'nv-1', label: 'Chicken Tikka Skewers', image: NON_VEG_DISH_IMAGES['Tandoori Chicken'] },
  { id: 'nv-2', label: 'Charcoal Seekh Grill', image: NON_VEG_DISH_IMAGES['Chicken Seekh Kebab'] },
  { id: 'nv-3', label: 'Hyderabadi Chicken Dum', image: NON_VEG_DISH_IMAGES['Hyderabadi Chicken Biryani'] },
  { id: 'nv-4', label: 'Butter Chicken Kadai', image: NON_VEG_DISH_IMAGES['Butter Chicken'] },
  { id: 'nv-5', label: 'Mutton Rogan Josh', image: NON_VEG_DISH_IMAGES['Mutton Rogan Josh'] },
  { id: 'nv-6', label: 'Amritsari Fish Tikka', image: NON_VEG_DISH_IMAGES['Amritsari Fish Tikka'] },
];

export const NON_VEG_PROMO_IMAGES = [
  NON_VEG_DISH_IMAGES['Tandoori Chicken'],
  NON_VEG_DISH_IMAGES['Hyderabadi Chicken Biryani'],
  NON_VEG_DISH_IMAGES['Mutton Rogan Josh'],
];

export const NON_VEG_MOOD_IMAGES = [
  { title: 'CHICKEN TIKKA NIGHTS', desc: 'Charcoal tandoori skewers', image: NON_VEG_DISH_IMAGES['Tandoori Chicken'] },
  { title: 'SEEKH GRILL', desc: 'Smoky minced chicken seekh', image: NON_VEG_DISH_IMAGES['Chicken Seekh Kebab'] },
  { title: 'HYDERABADI BIRYANI', desc: 'Handi dum chicken biryani', image: NON_VEG_DISH_IMAGES['Hyderabadi Chicken Biryani'] },
  { title: 'BUTTER CHICKEN', desc: 'Velvety makhani gravy', image: NON_VEG_DISH_IMAGES['Butter Chicken'] },
  { title: 'ROGAN JOSH NIGHT', desc: 'Slow-braised Kashmiri lamb', image: NON_VEG_DISH_IMAGES['Mutton Rogan Josh'] },
];

export const NON_VEG_SLIDER_IMAGES = {
  fire: NON_VEG_DISH_IMAGES['Chicken Seekh Kebab'],
  steam: NON_VEG_DISH_IMAGES['Hyderabadi Chicken Biryani'],
};
