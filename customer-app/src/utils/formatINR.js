const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(amount) {
  const num = Number(amount || 0);
  if (Number.isNaN(num)) return '₹0';
  return inrFormatter.format(num);
}

const DEFAULT_PRICES = {
  'paneer-tikka': 240,
  'chicken-seekh': 290,
  'hara-bhara-kebab': 210,
  'amritsari-fish': 320,
  'butter-chicken': 280,
  'paneer-butter-masala': 260,
  'palak-paneer': 245,
  'mutton-rogan-josh': 360,
  'dal-makhani': 240,
  'dal-tadka': 195,
  'jeera-rice': 160,
  'subz-biryani': 270,
  'hyderabadi-biryani': 330,
  'garlic-naan': 85,
  'laccha-paratha': 85,
  'mango-lassi': 140,
  'masala-chaas': 90,
  'fresh-nimbu-soda': 95,
  'rose-faluda': 165,
  'kesar-badam-thandai': 175,
  'kulhad-masala-chai': 75,
  'kokum-cooler': 110,
  'classic-cold-coffee': 155,
  'matka-malai-kulfi': 145,
  'kesar-pista-kulfi': 160,
  'alphonso-mango-ice-cream': 150,
  'tender-coconut-ice-cream': 155,
  'sitaphal-scoop': 165,
  'gulkand-paan-kulfi': 160,
  'roasted-almond-crunch': 170,
  'belgian-dark-chocolate': 185,
  'warm-gulab-jamun': 130,
  'shahi-rasmalai': 160,
  'sizzling-brownie': 220,
  'gajar-ka-halwa': 175,
  'moong-dal-halwa': 190,
  'malai-phirni': 155,
};

export function getDishPrice(dish) {
  if (!dish) return 0;
  if (dish.price != null && Number(dish.price) > 0) return Number(dish.price);
  return DEFAULT_PRICES[dish.id] || 220;
}
