import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function Preloader({ onComplete }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onComplete?.(), 450);
    }, 1800);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.06 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, #3B1109 0%, #160808 55%, #0E0403 100%)',
          }}
        >
          {/* Rising Vertical Tandoor Flame & Ember Sparks */}
          <motion.div
            animate={{ scaleY: [0.9, 1.18, 0.95, 1.12], opacity: [0.55, 0.92, 0.65, 0.88] }}
            transition={{ repeat: Infinity, duration: 1.35, ease: 'easeInOut' }}
            className="w-24 h-44 rounded-full bg-gradient-to-t from-[#981122] via-orange-500 to-amber-300 blur-2xl mb-[-90px] pointer-events-none"
          />

          <div className="relative z-10 flex flex-col items-center">
            <h1 className="font-display text-white text-5xl sm:text-7xl tracking-wider select-none uppercase">
              TIKKA HOUSE
            </h1>
            <span className="mt-3 text-xs sm:text-sm tracking-[0.38em] text-[#F1B434] font-semibold uppercase">
              INDIAN KITCHEN
            </span>
          </div>

          <div className="absolute bottom-10 flex flex-col items-center gap-2 w-60">
            <span className="text-[10px] tracking-[0.3em] text-white/70 uppercase font-semibold">
              FIRING UP THE TANDOOR...
            </span>
            <div className="w-full h-0.5 bg-white/15 rounded-full overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 1.65, ease: 'easeInOut' }}
                className="w-full h-full bg-gradient-to-r from-[#981122] via-[#F1B434] to-white"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
