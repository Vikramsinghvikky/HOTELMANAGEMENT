import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FoodPhoto } from './FoodPhoto';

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

  const renderWellContent = (compartmentKey, label) => {
    const item = compartmentItems[compartmentKey];
    const count = compartmentCounts[compartmentKey] || 0;

    return (
      <AnimatePresence mode="popLayout">
        {item ? (
          <motion.div
            key={`${item.id}-${count}`}
            initial={{ scale: 1.4, rotate: -12, y: -24, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, y: 0, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 18 }}
            className="relative w-[92%] h-[92%] rounded-full"
          >
            <motion.span
              initial={{ scale: 0.7, opacity: 0.9 }}
              animate={{ scale: 1.45, opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-white/90 z-20"
            />

            <div className="w-full h-full rounded-full overflow-hidden relative shadow-[inset_0_4px_12px_rgba(0,0,0,0.45)]">
              <FoodPhoto
                src={item.image}
                alt={item.name}
                fallbackGradient={item.fallbackGradient}
              />
              <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_4px_12px_rgba(0,0,0,0.45)]" />
            </div>

            {item.hot && (
              <>
                <motion.span
                  animate={{ y: [-2, -16], opacity: [0, 0.75, 0], x: [-2, 3, -1] }}
                  transition={{ repeat: Infinity, duration: 2.1, ease: 'easeOut' }}
                  className="pointer-events-none absolute -top-2 left-1/3 w-2 h-4 rounded-full bg-white/60 blur-[3px] z-20"
                />
                <motion.span
                  animate={{ y: [-1, -18], opacity: [0, 0.65, 0], x: [2, -3, 2] }}
                  transition={{ repeat: Infinity, duration: 2.5, delay: 0.6, ease: 'easeOut' }}
                  className="pointer-events-none absolute -top-2 right-1/3 w-2 h-4 rounded-full bg-white/50 blur-[3px] z-20"
                />
              </>
            )}

            {count > 1 && (
              <span className="absolute -top-1 -right-1 bg-[#d63826] text-white text-[12px] leading-[16px] font-medium font-mono-num w-6 h-6 rounded-full flex items-center justify-center shadow border border-white z-30">
                ×{count}
              </span>
            )}
          </motion.div>
        ) : (
          <span className="text-[12px] leading-[16px] font-medium uppercase tracking-wider text-stone-600/80 text-center px-2 select-none">
            {label}
          </span>
        )}
      </AnimatePresence>
    );
  };

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Warm Radial Ambient Spotlight behind Thali */}
      <div
        className="pointer-events-none absolute w-[480px] h-[480px] rounded-full blur-[40px] -z-10"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 244, 214, 0.34) 0%, rgba(255, 244, 214, 0) 70%)',
        }}
      />

      {/* Primary Focal Point: Round 7-Compartment Stainless-Steel Thali */}
      <div className="relative w-[304px] h-[304px] sm:w-[400px] sm:h-[400px] rounded-full thali-rim drop-shadow-[0_28px_36px_rgba(0,0,0,0.34)] flex items-center justify-center">
        <div className="pointer-events-none absolute inset-4 rounded-full border border-white/65" />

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
          {renderWellContent('Rice', 'Rice')}
        </button>

        {/* 6 Outer Circular Compartments */}
        {OUTER_WELLS.map((well) => {
          const rad = (well.angle * Math.PI) / 180;
          const radiusPct = 33.5;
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
              className="absolute -translate-x-1/2 -translate-y-1/2 w-[72px] h-[72px] sm:w-[96px] sm:h-[96px] rounded-full thali-well flex items-center justify-center cursor-pointer transition hover:brightness-105 z-10"
            >
              {renderWellContent(well.key, well.label)}
            </button>
          );
        })}
      </div>

      {/* Layer 2 Elevated Glass Inspect Popover */}
      <AnimatePresence>
        {selectedWell && compartmentItems[selectedWell] && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            className="mt-4 px-4 py-2 rounded-full bg-black/45 backdrop-blur-md border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] text-white text-[14px] leading-[20px] font-medium flex items-center gap-2"
          >
            <span>{compartmentItems[selectedWell].name}</span>
            <span className="px-2 py-0.5 rounded bg-[#f5b82e] text-[#1f1a17] text-[12px] leading-[16px] font-medium font-mono-num">
              [{compartmentItems[selectedWell].member}]
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
