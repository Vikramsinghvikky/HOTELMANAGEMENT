import React, { useState, useEffect } from 'react';
import { getDietFallback } from '../data/dietAssets';

export function WokImg({ src, alt, dietType = 'VEG', className = '' }) {
  const fallback = getDietFallback(dietType);
  const [imgSrc, setImgSrc] = useState(src || fallback);

  useEffect(() => {
    setImgSrc(src || fallback);
  }, [src, fallback]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== fallback) setImgSrc(fallback);
      }}
      className={`object-cover select-none ${className}`}
    />
  );
}
