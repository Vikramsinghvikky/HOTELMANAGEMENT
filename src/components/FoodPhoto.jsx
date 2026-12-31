import React, { useState } from 'react';

const FALLBACK_INDIAN_DISH_URL =
  'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=500&q=80';

export function FoodPhoto({
  src,
  alt,
  fallbackGradient = 'from-amber-500 to-red-700',
  className = '',
}) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_INDIAN_DISH_URL);
  const [hardFailed, setHardFailed] = useState(false);

  if (hardFailed) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br ${fallbackGradient} ${className}`}
        aria-label={alt}
      />
    );
  }

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== FALLBACK_INDIAN_DISH_URL) {
          setImgSrc(FALLBACK_INDIAN_DISH_URL);
        } else {
          setHardFailed(true);
        }
      }}
      className={`w-full h-full object-cover select-none ${className}`}
    />
  );
}
