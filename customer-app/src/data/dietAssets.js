export const FALLBACK_VEG_IMG =
  'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80';

export const FALLBACK_NONVEG_IMG =
  'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80';

export function getDietFallback(dietType) {
  return dietType === 'NON_VEG' ? FALLBACK_NONVEG_IMG : FALLBACK_VEG_IMG;
}
