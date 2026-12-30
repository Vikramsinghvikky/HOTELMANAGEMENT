import React, { useState } from 'react';

export function FoodPhoto({
  src,
  alt,
  fallbackGradient = 'from-amber-500 to-red-700',
  className = '',
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br ${fallbackGradient} ${className}`}
        aria-label={alt}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover select-none ${className}`}
    />
  );
}
