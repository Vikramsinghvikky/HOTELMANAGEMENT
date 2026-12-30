import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DishIllustration } from './DishIllustration';

// 6 outer compartments arranged around 1 center bowl (Rice)
const OUTER_WELLS = [
  { key: 'Starter', label: 'Starter', angle: -90 },
  { key: 'Curry', label: 'Curry', angle: -30 },
  { key: 'Dal', label: 'Dal', angle: 30 },
  { key: 'Tandoor/Bread', label: 'Tandoor', angle: 90 },
  { key: 'Drink/Dip', label: 'Drink', angle: 150 },
  { key: 'Sweet', label: 'Sweet', angle: 210 },
];

export function ThaliPlate({ cartItems, onInspectCompartment }) {
  const [selectedWell, setSelectedWell] = useState(null);

  const compartmentItems = {};
  const compartmentCounts = {};

  cartItems.forEach((item) => {
    compartmentItems[item.compartment] = item;
    compartmentCounts[item.compartment] =
      (compartmentCounts[item.compartment] || 0) + item.qty;
  });

  const renderWellContent = (compartmentKey, label, sizePx = 62) => {
    const item = compartmentItems[compartmentKey];
    const count = compartmentCounts[compartmentKey] || 0;

    return (
      <AnimatePresence mode="popLayout">
        {item ? (
          <motion.div
            key={`${item.id}-${count}`}
            initial={{ scale: 1.65, y: -32, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 18 }}
            className="relative flex items-center justify-center"
          >
            {/* Subtle metallic clink/ripple ring */}
            <motion.span
              initial={{ scale: 0.7, opacity: 0.85 }}
              animate={{ scale: 1.45, opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-white/80"
            />

            {/* Gentle steam/shimmer for hot dishes */}
            {item.hot && (
              <motion.span
                animate={{ y: [-2, -8, -2], opacity: [0.35, 0.7, 0.35] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                className="pointer-events-none absolute -top-2 w-6 h-3 rounded-full bg-white/40 blur-[3px]"
              />
            )}

            <DishIllustration visual={item.visual} size={sizePx} />

            {count > 1 && (
              <span className="absolute -top-1 -right-1 bg-[#d63826] text-white text-[10px] font-mono-num font-extrabold w-5 h-5 rounded-full flex items-center justify-center shadow border border-white">
                ×{count}
              </span>
            )}
          </motion.div>
        ) : (
          <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-stone-500/80 text-center px-1 select-none">
            {label}
          </span>
        )}
      </AnimatePresence>
    );
  };

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Round 7-Compartment Gleaming Stainless-Steel Thali */}
      <div className="relative w-[300px] h-[300px] sm:w-[390px] sm:h-[390px] rounded-full thali-rim flex items-center justify-center">
        {/* Inner engraved rim */}
        <div className="pointer-events-none absolute inset-3 rounded-full border border-white/55" />

        {/* Center Bowl: Rice */}
        <button
          type="button"
          onClick={() => {
            const item = compartmentItems['Rice'];
            if (item) {
              setSelectedWell(selectedWell === 'Rice' ? null : 'Rice');
              onInspectCompartment?.('Rice', item);
            }
          }}
          className="relative z-10 w-24 h-24 sm:w-32 sm:h-32 rounded-full thali-well flex items-center justify-center cursor-pointer transition hover:brightness-105"
        >
          {renderWellContent('Rice', 'Rice / Biryani', 76)}
        </button>

        {/* 6 Outer Circular Compartments */}
        {OUTER_WELLS.map((well) => {
          const rad = (well.angle * Math.PI) / 180;
          const radiusPct = 33.5; // % from center
          const left = `${50 + radiusPct * Math.cos(rad)}%`;
          const top = `${50 + radiusPct * Math.sin(rad)}%`;
          const item = compartmentItems[well.key];

          return (
            <button
              key={well.key}
              type="button"
              onClick={() => {
                if (item) {
                  setSelectedWell(selectedWell === well.key ? null : well.key);
                  onInspectCompartment?.(well.key, item);
                }
              }}
              style={{ left, top }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-[72px] h-[72px] sm:w-[92px] sm:h-[92px] rounded-full thali-well flex items-center justify-center cursor-pointer transition hover:brightness-105 z-10"
            >
              {renderWellContent(well.key, well.label, 58)}
            </button>
          );
        })}
      </div>

      {/* Inspect Popover when clicking a filled compartment */}
      <AnimatePresence>
        {selectedWell && compartmentItems[selectedWell] && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            className="mt-2 px-3.5 py-1.5 rounded-full bg-[#fff8e7] text-[#1f1a17] border-2 border-[#1f1a17] shadow-[3px_3px_0_#1f1a17] text-xs font-bold flex items-center gap-2"
          >
            <span>{compartmentItems[selectedWell].name}</span>
            <span className="px-1.5 py-0.5 rounded bg-[#f5b82e] text-[10px] font-mono-num">
              [{compartmentItems[selectedWell].member}]
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
