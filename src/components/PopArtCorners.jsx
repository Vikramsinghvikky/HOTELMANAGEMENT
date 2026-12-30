import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function PopArtCorners() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 14;
      const ny = (e.clientY / window.innerHeight - 0.5) * 14;
      setOffset({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {/* Top-Left: Pink Hibiscus, Green Leaves & Red Chilies */}
      <motion.svg
        animate={{ x: offset.x * -0.7, y: offset.y * -0.7 }}
        transition={{ type: 'spring', stiffness: 80, damping: 20 }}
        width="150"
        height="150"
        viewBox="0 0 150 150"
        className="absolute -top-3 -left-3 opacity-90 drop-shadow-md"
      >
        {/* Leaves */}
        <path d="M18 72 Q40 42 74 58 Q50 84 18 72 Z" fill="#238b45" stroke="#143d20" strokeWidth="2" />
        <path d="M56 20 Q85 38 72 68 Q45 50 56 20 Z" fill="#2ca25f" stroke="#143d20" strokeWidth="2" />
        {/* Red Chilies */}
        <path d="M88 18 Q108 32 96 58 Q86 42 88 18 Z" fill="#d63826" stroke="#4a0e08" strokeWidth="2" />
        <path d="M104 28 Q128 38 118 62 Q104 48 104 28 Z" fill="#ef4444" stroke="#4a0e08" strokeWidth="2" />
        {/* Pink Hibiscus */}
        <circle cx="42" cy="42" r="18" fill="#f43f8e" stroke="#5e0d31" strokeWidth="2" />
        <circle cx="26" cy="34" r="13" fill="#fb7185" stroke="#5e0d31" strokeWidth="2" />
        <circle cx="48" cy="24" r="13" fill="#fb7185" stroke="#5e0d31" strokeWidth="2" />
        <circle cx="58" cy="44" r="13" fill="#f43f8e" stroke="#5e0d31" strokeWidth="2" />
        <circle cx="38" cy="58" r="13" fill="#fb7185" stroke="#5e0d31" strokeWidth="2" />
        <circle cx="42" cy="42" r="6" fill="#f5b82e" stroke="#5e0d31" strokeWidth="1.5" />
      </motion.svg>

      {/* Top-Right: Retro Bollywood / Pop-Art Starburst Motif */}
      <motion.svg
        animate={{ x: offset.x * 0.6, y: offset.y * -0.6 }}
        transition={{ type: 'spring', stiffness: 80, damping: 20 }}
        width="135"
        height="135"
        viewBox="0 0 140 140"
        className="absolute -top-4 -right-4 opacity-90 drop-shadow-md"
      >
        <polygon
          points="70,8 84,38 118,26 102,58 132,72 100,86 114,118 82,104 68,134 54,102 22,114 36,82 6,68 38,54 24,22 56,36"
          fill="#f5b82e"
          stroke="#1f1a17"
          strokeWidth="2.5"
        />
        <circle cx="70" cy="70" r="24" fill="#d63826" stroke="#1f1a17" strokeWidth="2.5" />
        <circle cx="70" cy="70" r="10" fill="#fffdf7" />
      </motion.svg>

      {/* Bottom-Left: Classic Cutting-Chai Glass & Tiny Yellow-Green Auto-Rickshaw */}
      <motion.svg
        animate={{ x: offset.x * -0.5, y: offset.y * 0.5 }}
        transition={{ type: 'spring', stiffness: 80, damping: 20 }}
        width="165"
        height="120"
        viewBox="0 0 165 120"
        className="hidden sm:block absolute bottom-2 left-2 opacity-90 drop-shadow-md"
      >
        {/* Cutting Chai Glass */}
        <polygon points="18,46 46,46 41,92 23,92" fill="#e69d45" stroke="#1f1a17" strokeWidth="2" />
        <polygon points="18,46 46,46 44,56 20,56" fill="#fffdf7" opacity="0.65" />
        <path d="M26 36 Q29 28 26 22 M36 34 Q39 26 36 20" stroke="#fffdf7" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8" />

        {/* Tiny Yellow-Green Auto-Rickshaw */}
        <g transform="translate(64, 52)">
          <path d="M8 22 L16 6 L48 6 L56 22 L56 36 L8 36 Z" fill="#15803d" stroke="#1f1a17" strokeWidth="2" />
          <rect x="10" y="22" width="44" height="14" rx="3" fill="#facc15" stroke="#1f1a17" strokeWidth="2" />
          <rect x="18" y="10" width="14" height="10" rx="1" fill="#bae6fd" stroke="#1f1a17" strokeWidth="1.5" />
          <circle cx="18" cy="38" r="6" fill="#1f1a17" />
          <circle cx="46" cy="38" r="6" fill="#1f1a17" />
        </g>
      </motion.svg>

      {/* Bottom-Right: Warm Marigold / Sunburst Graphic */}
      <motion.svg
        animate={{ x: offset.x * 0.7, y: offset.y * 0.7 }}
        transition={{ type: 'spring', stiffness: 80, damping: 20 }}
        width="140"
        height="140"
        viewBox="0 0 140 140"
        className="hidden sm:block absolute -bottom-5 -right-5 opacity-90 drop-shadow-md"
      >
        <circle cx="85" cy="85" r="46" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" strokeDasharray="10 6" />
        <circle cx="85" cy="85" r="32" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
        <circle cx="85" cy="85" r="16" fill="#d63826" stroke="#78350f" strokeWidth="2" />
      </motion.svg>
    </div>
  );
}
