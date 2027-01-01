import React, { useState } from 'react';
import { VEG_FALLBACK_IMG } from '../data/vegMedia';
import { NON_VEG_FALLBACK_IMG } from '../data/nonVegMedia';
import { REFRESHMENT_FALLBACK_IMG } from '../data/sharedRefreshmentsMedia';

export function LazyImage({
  src,
  alt,
  veg = true,
  isRefreshment = false,
  eager = false,
  className = '',
}) {
  const [loaded, setLoaded] = useState(false);
  const fallback = isRefreshment
    ? REFRESHMENT_FALLBACK_IMG
    : veg
    ? VEG_FALLBACK_IMG
    : NON_VEG_FALLBACK_IMG;

  return (
    <img
      src={src || fallback}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : 'auto'}
      onLoad={() => setLoaded(true)}
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = fallback;
        setLoaded(true);
      }}
      className={`transition-opacity duration-300 ${
        loaded ? 'opacity-100' : 'opacity-70'
      } ${className}`}
    />
  );
}
