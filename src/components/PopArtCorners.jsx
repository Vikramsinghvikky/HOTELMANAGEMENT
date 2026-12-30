import React, { useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export function PopArtCorners() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 70, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 70, damping: 20 });

  const tlX = useTransform(springX, [-0.5, 0.5], [12, -12]);
  const tlY = useTransform(springY, [-0.5, 0.5], [12, -12]);

  const trX = useTransform(springX, [-0.5, 0.5], [-10, 10]);
  const trY = useTransform(springY, [-0.5, 0.5], [10, -10]);

  const blX = useTransform(springX, [-0.5, 0.5], [9, -9]);
  const blY = useTransform(springY, [-0.5, 0.5], [-9, 9]);

  const brX = useTransform(springX, [-0.5, 0.5], [-12, 12]);
  const brY = useTransform(springY, [-0.5, 0.5], [-12, 12]);

  useEffect(() => {
    const handleMove = (e) => {
      mouseX.set(e.clientX / window.innerWidth - 0.5);
      mouseY.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [mouseX, mouseY]);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0 opacity-75">
      {/* Top-Left: Layered Pink Hibiscus, Green Leaves & Red Chilies */}
      <motion.svg
        style={{ x: tlX, y: tlY }}
        animate={{ y: [0, -6, 0], rotate: [-2, 2, -2] }}
        transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
        width="165"
        height="165"
        viewBox="0 0 165 165"
        className="absolute -top-3 -left-3 opacity-95 drop-shadow-[0_10px_14px_rgba(0,0,0,0.22)]"
      >
        <path d="M16 78 Q42 44 82 62 Q54 92 16 78 Z" fill="#15803d" stroke="#143d20" strokeWidth="2.2" />
        <path d="M24 72 Q46 54 70 62" stroke="#4ade80" strokeWidth="1.5" fill="none" />
        <path d="M60 18 Q94 38 78 72 Q48 52 60 18 Z" fill="#22c55e" stroke="#143d20" strokeWidth="2.2" />
        {/* Red Chilies */}
        <path d="M94 14 Q118 30 104 60 Q92 42 94 14 Z" fill="#dc2626" stroke="#450a0a" strokeWidth="2" />
        <path d="M112 24 Q138 36 126 64 Q110 48 112 24 Z" fill="#ef4444" stroke="#450a0a" strokeWidth="2" />
        {/* Layered Hibiscus */}
        <circle cx="44" cy="44" r="20" fill="#ec4899" stroke="#500724" strokeWidth="2.2" />
        <circle cx="26" cy="35" r="14" fill="#f472b6" stroke="#500724" strokeWidth="2" />
        <circle cx="50" cy="24" r="14" fill="#f472b6" stroke="#500724" strokeWidth="2" />
        <circle cx="62" cy="46" r="14" fill="#ec4899" stroke="#500724" strokeWidth="2" />
        <circle cx="40" cy="62" r="14" fill="#f472b6" stroke="#500724" strokeWidth="2" />
        <circle cx="44" cy="44" r="7" fill="#f5b82e" stroke="#500724" strokeWidth="1.8" />
        <circle cx="44" cy="44" r="2.5" fill="#d63826" />
      </motion.svg>

      {/* Top-Right: Retro Bollywood / Pop-Art Starburst Motif */}
      <motion.svg
        style={{ x: trX, y: trY }}
        width="145"
        height="145"
        viewBox="0 0 140 140"
        className="absolute -top-4 -right-4 opacity-95 drop-shadow-[0_10px_14px_rgba(0,0,0,0.22)]"
      >
        <polygon
          points="70,6 85,36 120,24 104,56 134,70 102,85 116,118 84,104 70,134 55,102 22,116 36,84 6,70 38,55 24,22 56,36"
          fill="#f5b82e"
          stroke="#1f1a17"
          strokeWidth="2.5"
        />
        <circle cx="70" cy="70" r="26" fill="#d63826" stroke="#1f1a17" strokeWidth="2.5" />
        <circle cx="70" cy="70" r="14" fill="#fff8e7" stroke="#1f1a17" strokeWidth="1.5" />
        <circle cx="70" cy="70" r="6" fill="#18b5c4" />
      </motion.svg>

      {/* Bottom-Left: Cutting-Chai Glass & Yellow-Green Auto-Rickshaw */}
      <motion.svg
        style={{ x: blX, y: blY }}
        animate={{ y: [0, -5, 0], rotate: [-1.5, 1.5, -1.5] }}
        transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
        width="175"
        height="125"
        viewBox="0 0 175 125"
        className="hidden sm:block absolute bottom-2 left-2 opacity-95 drop-shadow-[0_10px_14px_rgba(0,0,0,0.22)]"
      >
        <polygon points="18,46 48,46 42,96 24,96" fill="#d97706" stroke="#1f1a17" strokeWidth="2.2" />
        <polygon points="18,46 48,46 45,58 21,58" fill="#fffdf7" opacity="0.7" />
        <path d="M26 36 Q30 26 26 18 M38 34 Q42 24 38 16" stroke="#fffdf7" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.85" />
        <g transform="translate(66, 52)">
          <path d="M8 22 L16 6 L50 6 L58 22 L58 38 L8 38 Z" fill="#15803d" stroke="#1f1a17" strokeWidth="2.2" />
          <rect x="10" y="22" width="46" height="16" rx="3" fill="#facc15" stroke="#1f1a17" strokeWidth="2.2" />
          <rect x="18" y="10" width="16" height="10" rx="1.5" fill="#bae6fd" stroke="#1f1a17" strokeWidth="1.5" />
          <circle cx="19" cy="40" r="6.5" fill="#1f1a17" />
          <circle cx="19" cy="40" r="2.5" fill="#d4d4d8" />
          <circle cx="47" cy="40" r="6.5" fill="#1f1a17" />
          <circle cx="47" cy="40" r="2.5" fill="#d4d4d8" />
        </g>
      </motion.svg>

      {/* Bottom-Right: Warm Marigold / Sunburst Graphic */}
      <motion.svg
        style={{ x: brX, y: brY }}
        animate={{ y: [0, -6, 0], rotate: [-2, 2, -2] }}
        transition={{ repeat: Infinity, duration: 6.5, ease: 'easeInOut' }}
        width="145"
        height="145"
        viewBox="0 0 140 140"
        className="hidden sm:block absolute -bottom-5 -right-5 opacity-95 drop-shadow-[0_10px_14px_rgba(0,0,0,0.22)]"
      >
        <circle cx="85" cy="85" r="48" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" strokeDasharray="10 6" />
        <circle cx="85" cy="85" r="34" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
        <circle cx="85" cy="85" r="18" fill="#d63826" stroke="#78350f" strokeWidth="2" />
        <circle cx="85" cy="85" r="7" fill="#fff8e7" />
      </motion.svg>
    </div>
  );
}
