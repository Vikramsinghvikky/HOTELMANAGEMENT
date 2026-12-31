import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers } from 'lucide-react';
import { FoodPhoto } from './FoodPhoto';

function ProductImg({ src, alt, className = '', fallback }) {
  const [failed, setFailed] = useState(false);
  if (failed) return fallback;
  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`select-none pointer-events-none ${className}`}
    />
  );
}

const CRESCENT_BOWLS = [
  { key: 'Starter', label: 'STARTER', left: '14%', top: '14%' },
  { key: 'Curry1', label: 'CURRY 1', left: '4%', top: '36%' },
  { key: 'Curry2', label: 'CURRY 2', left: '3%', top: '59%' },
  { key: 'Dal', label: 'DAL', left: '12%', top: '80%' },
  { key: 'Side', label: 'SIDE', left: '29%', top: '92%' },
];

export function RoyalThali({ cartItems }) {
  const [exploded, setExploded] = useState(false);

  const zones = {};
  const counts = {};
  const curries = [];

  cartItems.forEach((item) => {
    if (item.compartment === 'Curry') {
      const existingIdx = curries.findIndex((c) => c.id === item.id);
      if (existingIdx === -1) curries.push(item);
    } else if (item.compartment === 'Drink/Dip') {
      zones['Drink'] = item;
      counts['Drink'] = (counts['Drink'] || 0) + item.qty;
    } else {
      zones[item.compartment] = item;
      counts[item.compartment] = (counts[item.compartment] || 0) + item.qty;
    }
  });

  if (curries[0]) {
    zones['Curry1'] = curries[0];
    counts['Curry1'] = curries[0].qty;
  }
  if (curries[1]) {
    zones['Curry2'] = curries[1];
    counts['Curry2'] = curries[1].qty;
  } else if (curries[0] && curries[0].qty > 1) {
    zones['Curry2'] = curries[0];
    counts['Curry2'] = curries[0].qty;
  }

  const renderKatori = (zoneKey, label, sizeClass = 'w-14 h-14 sm:w-20 sm:h-20') => {
    const item = zones[zoneKey];
    const count = counts[zoneKey] || 0;

    return (
      <div className={`relative ${sizeClass} flex items-center justify-center drop-shadow-[0_10px_14px_rgba(0,0,0,0.5)]`}>
        <ProductImg
          src="/products/brass-katori.png"
          alt="Brass Katori"
          className="absolute inset-0 w-full h-full object-contain"
          fallback={
            <div
              className="absolute inset-0 rounded-full p-1"
              style={{
                background:
                  'linear-gradient(135deg, #FFF7CC 0%, #D4AF37 22%, #6E4F0B 48%, #F5D76E 72%, #8A6612 100%)',
              }}
            >
              <div
                className="w-full h-full rounded-full shadow-[inset_0_6px_14px_rgba(45,28,5,0.6)]"
                style={{
                  background:
                    'radial-gradient(circle at 35% 30%, #FFF7CC 0%, #D4AF37 45%, #8A6612 85%, #5C3D04 100%)',
                }}
              />
            </div>
          }
        />

        <div className="relative w-[82%] h-[82%] rounded-full overflow-hidden flex items-center justify-center">
          <AnimatePresence mode="popLayout">
            {item ? (
              <motion.div
                key={`${item.id}-${count}`}
                initial={{ scale: 1.4, rotate: -10, y: -18, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, y: 0, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                className="relative w-full h-full rounded-full overflow-hidden shadow-[inset_0_8px_14px_rgba(0,0,0,0.6)]"
              >
                <FoodPhoto
                  src={item.image}
                  alt={item.name}
                  fallbackGradient={item.fallbackGradient}
                  className="scale-105"
                />
                <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_8px_14px_rgba(0,0,0,0.6)]" />
                {item.hot && (
                  <motion.span
                    animate={{ y: [-2, -14], opacity: [0, 0.75, 0] }}
                    transition={{ repeat: Infinity, duration: 2.1, ease: 'easeOut' }}
                    className="pointer-events-none absolute top-0 left-1/3 w-2 h-4 rounded-full bg-white/60 blur-[3px]"
                  />
                )}
              </motion.div>
            ) : (
              <span className="text-[11px] leading-[14px] font-medium uppercase tracking-tighter text-[#451a03]/75 text-center px-1 select-none">
                {label}
              </span>
            )}
          </AnimatePresence>
        </div>

        {count > 1 && (
          <span className="absolute -top-1 -right-1 bg-[#d63826] text-white text-[12px] leading-[16px] font-medium font-mono-num w-5 h-5 rounded-full flex items-center justify-center shadow border border-white z-20">
            ×{count}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="relative flex flex-col items-center justify-center select-none w-full">
      <div style={{ perspective: '1000px' }} className="relative">
        <motion.div
          animate={{ rotateX: exploded ? 44 : 32 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative w-[360px] h-[310px] sm:w-[540px] sm:h-[400px] flex items-center justify-end"
        >
          {/* PIECE 1: Curved Crescent Side-Tray */}
          <ProductImg
            src="/products/brass-crescent-tray.png"
            alt="Brass Crescent Side Tray"
            className="absolute left-0 top-1/2 -translate-y-1/2 w-[52%] h-[96%] object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.55)] z-10"
            fallback={
              <svg
                viewBox="0 0 260 360"
                className="absolute left-0 top-1/2 -translate-y-1/2 w-[52%] h-[96%] drop-shadow-[0_20px_30px_rgba(0,0,0,0.55)] pointer-events-none z-10"
              >
                <defs>
                  <linearGradient id="crescentBrass" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFF7CC" />
                    <stop offset="22%" stopColor="#D4AF37" />
                    <stop offset="48%" stopColor="#6E4F0B" />
                    <stop offset="72%" stopColor="#F5D76E" />
                    <stop offset="100%" stopColor="#8A6612" />
                  </linearGradient>
                </defs>
                <path
                  d="M 125 18 C 38 35, 8 115, 10 185 C 12 265, 62 335, 165 346 C 192 348, 205 322, 185 305 C 115 280, 92 225, 92 180 C 92 125, 122 72, 175 45 C 195 32, 162 12, 125 18 Z"
                  fill="url(#crescentBrass)"
                  stroke="#451a03"
                  strokeWidth="2"
                />
              </svg>
            }
          />

          {/* 5 Mirror-Polished Brass Katoris */}
          <motion.div
            animate={{ z: exploded ? 36 : 0, y: exploded ? -14 : 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 20 }}
            className="absolute left-0 top-0 w-[52%] h-full z-20"
          >
            {CRESCENT_BOWLS.map((bowl) => (
              <div
                key={bowl.key}
                style={{ left: bowl.left, top: bowl.top }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                {renderKatori(bowl.key, bowl.label)}
              </div>
            ))}
          </motion.div>

          {/* PIECE 2: Main Royal Pital Thali */}
          <div className="relative w-[240px] h-[240px] sm:w-[376px] sm:h-[376px] drop-shadow-[0_24px_32px_rgba(0,0,0,0.65)] z-10 flex items-center justify-center">
            <ProductImg
              src="/products/brass-thali-base.png"
              alt="Royal Pital Thali Base"
              className="absolute inset-0 w-full h-full object-contain"
              fallback={
                <div
                  className="absolute inset-0 rounded-full p-3 sm:p-4"
                  style={{
                    background:
                      'linear-gradient(135deg, #FFF7CC 0%, #D4AF37 22%, #6E4F0B 48%, #F5D76E 72%, #8A6612 100%)',
                  }}
                >
                  <div
                    className="w-full h-full rounded-full shadow-[inset_0_8px_20px_rgba(45,28,5,0.45)]"
                    style={{
                      background:
                        'linear-gradient(145deg, #F5D76E 0%, #FFF7CC 24%, #D4AF37 52%, #8A6612 78%, #F5D76E 100%)',
                    }}
                  />
                </div>
              }
            />

            {/* Top-Left: Tall Brass Glass */}
            <div className="absolute top-[6%] left-[12%] z-20 flex flex-col items-center">
              <div className="relative w-12 h-16 sm:w-16 sm:h-24 drop-shadow-[0_12px_16px_rgba(0,0,0,0.5)] flex flex-col items-center">
                <ProductImg
                  src="/products/brass-glass.png"
                  alt="Brass Lassi Glass"
                  className="w-full h-full object-contain"
                  fallback={
                    <div
                      className="w-full h-full rounded-b-xl rounded-t-full p-1"
                      style={{
                        background:
                          'linear-gradient(90deg, #6E4F0B 0%, #F5D76E 28%, #FFF7CC 50%, #D4AF37 75%, #5C3D04 100%)',
                      }}
                    >
                      <div className="w-full h-5 sm:h-7 rounded-full overflow-hidden border border-[#FFF7CC]/70 shadow-inner bg-amber-300/80">
                        {zones['Drink'] ? (
                          <FoodPhoto
                            src={zones['Drink'].image}
                            alt={zones['Drink'].name}
                            fallbackGradient={zones['Drink'].fallbackGradient}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-amber-200 to-amber-500" />
                        )}
                      </div>
                    </div>
                  }
                />
              </div>
            </div>

            {/* Top-Right: Standalone Brass Katori (Sweet) */}
            <div className="absolute top-[10%] right-[12%] z-20">
              {renderKatori('Sweet', 'SWEET', 'w-12 h-12 sm:w-16 sm:h-16')}
            </div>

            {/* Center-Bottom: Rice & Naan */}
            <div className="absolute bottom-[14%] left-[14%] right-[22%] flex items-end justify-center gap-2 z-20">
              <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-full flex items-center justify-center">
                <AnimatePresence mode="popLayout">
                  {zones['Rice'] && (
                    <motion.div
                      key={`rice-${zones['Rice'].id}`}
                      initial={{ scale: 1.35, y: -20, opacity: 0 }}
                      animate={{ scale: 1, y: 0, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                      className="w-full h-full rounded-full overflow-hidden drop-shadow-[0_10px_16px_rgba(0,0,0,0.5)] border border-[#FFF7CC]/50"
                    >
                      <FoodPhoto
                        src={zones['Rice'].image}
                        alt={zones['Rice'].name}
                        fallbackGradient={zones['Rice'].fallbackGradient}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="relative w-16 h-16 sm:w-24 sm:h-24 rounded-full flex items-center justify-center -ml-4">
                <AnimatePresence mode="popLayout">
                  {zones['Tandoor/Bread'] && (
                    <motion.div
                      key={`naan-${zones['Tandoor/Bread'].id}`}
                      initial={{ scale: 1.35, rotate: -12, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                      className="w-full h-full rounded-full overflow-hidden drop-shadow-[0_10px_16px_rgba(0,0,0,0.5)] border border-[#FFF7CC]/50"
                    >
                      <FoodPhoto
                        src={zones['Tandoor/Bread'].image}
                        alt={zones['Tandoor/Bread'].name}
                        fallbackGradient={zones['Tandoor/Bread'].fallbackGradient}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right Side: Real Water Glass */}
            <div className="pointer-events-none absolute bottom-[18%] right-[8%] z-20 flex flex-col items-center">
              <div className="relative w-12 h-16 sm:w-14 sm:h-20 rounded-b-xl rounded-t-full bg-gradient-to-b from-white/40 via-sky-100/30 to-sky-200/45 border border-white/60 shadow-[0_12px_18px_rgba(0,0,0,0.45),inset_0_2px_6px_rgba(255,255,255,0.7)] backdrop-blur-[2px] flex flex-col items-center overflow-hidden">
                {/* Water Surface Rim */}
                <div className="w-full h-4 sm:h-5 rounded-full bg-gradient-to-b from-sky-100/80 to-sky-300/60 border-b border-white/70 mt-2 shadow-inner" />
                {/* Specular Glass Highlight */}
                <div className="absolute top-1 left-2 w-1.5 h-12 rounded-full bg-white/45 blur-[1px]" />
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <button
        type="button"
        onClick={() => setExploded((e) => !e)}
        className="mt-2 px-4 py-1.5 rounded-full bg-black/45 backdrop-blur-xl border border-[#D4A843]/50 text-[#FFF4DC] text-[12px] leading-[16px] font-medium flex items-center gap-2 hover:bg-black/65 transition cursor-pointer"
      >
        <Layers className="w-4 h-4 text-[#f5b82e]" />
        {exploded ? 'Assemble View' : 'Explode View'}
      </button>
    </div>
  );
}
