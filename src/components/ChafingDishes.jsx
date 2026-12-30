import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock } from 'lucide-react';
import { CATEGORIES } from '../data/menu';
import { FoodPhoto } from './FoodPhoto';

export function ChafingDishes({
  menu,
  activeCategory,
  onCategoryChange,
  onAddDish,
}) {
  const [displayCategory, setDisplayCategory] = useState(activeCategory);
  const [lidClosed, setLidClosed] = useState(false);

  const handleCategorySwitch = (cat) => {
    if (cat === activeCategory) return;
    onCategoryChange(cat);
    setLidClosed(true);
    setTimeout(() => {
      setDisplayCategory(cat);
      setTimeout(() => {
        setLidClosed(false);
      }, 170);
    }, 260);
  };

  const visibleDishes = menu
    .filter((d) => d.category === displayCategory)
    .slice(0, 3);

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Layer 1 Base Glass Category Tab Bar */}
      <div className="inline-flex items-center gap-2 p-2 rounded-2xl bg-white/15 backdrop-blur-xl border border-white/25 shadow-[0_8px_32px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.45)] overflow-x-auto custom-scroll self-start max-w-full">
        {CATEGORIES.map((cat) => {
          const isActive = cat === activeCategory;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategorySwitch(cat)}
              className={`px-4 py-2 rounded-xl text-[14px] leading-[20px] font-medium whitespace-nowrap transition cursor-pointer ${
                isActive
                  ? 'bg-[#f5b82e] text-[#1f1a17] shadow-[0_4px_12px_rgba(0,0,0,0.2)]'
                  : 'text-white/90 hover:bg-white/20'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* 3 Deep 3D-Beveled Full-Bleed Stainless-Steel Buffet Pans */}
      <div className="flex md:grid md:grid-cols-3 gap-6 overflow-x-auto md:overflow-visible pb-2 md:pb-0 snap-x snap-mandatory custom-scroll">
        {visibleDishes.map((dish, idx) => {
          const isSoldOut = !dish.in_stock;

          return (
            <motion.button
              key={dish.id}
              type="button"
              disabled={isSoldOut}
              whileHover={!isSoldOut ? { y: -6, scale: 1.03 } : undefined}
              whileTap={!isSoldOut ? { scale: 0.97 } : undefined}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              onClick={(e) =>
                !isSoldOut && onAddDish(dish, e.currentTarget.getBoundingClientRect())
              }
              className={`group relative min-w-[264px] md:min-w-0 h-40 snap-center p-2 bg-gradient-to-b from-slate-200 via-slate-400 to-slate-300 rounded-xl shadow-[0_12px_24px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.65)] border border-white/40 flex flex-col text-left ${
                isSoldOut ? 'cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              {/* Inner Full-Bleed Food Pan */}
              <div className="relative w-full h-full rounded-lg overflow-hidden shadow-[inset_0_4px_12px_rgba(0,0,0,0.5)]">
                <FoodPhoto
                  src={dish.image}
                  alt={dish.name}
                  fallbackGradient={dish.fallbackGradient}
                  className="transition-transform duration-500 group-hover:scale-105"
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

                {!isSoldOut && (
                  <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out bg-gradient-to-r from-transparent via-white/35 to-transparent z-10" />
                )}

                {/* Layer 2 Elevated Glass Price Tag Ribbon */}
                <div className="absolute bottom-2 left-2 right-2 z-10 rounded-lg bg-black/50 backdrop-blur-md border-t border-white/30 px-4 py-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-3 h-3 rounded-sm border flex items-center justify-center shrink-0 bg-white ${
                        dish.veg ? 'border-emerald-700' : 'border-red-700'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          dish.veg ? 'bg-emerald-700' : 'bg-red-700'
                        }`}
                      />
                    </span>
                    <span className="text-[14px] leading-[20px] font-medium text-white truncate">
                      {dish.name}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[#f5b82e] text-[#1f1a17] text-[14px] leading-[20px] font-medium font-mono-num shrink-0">
                    ₹{dish.price}
                  </span>
                </div>
              </div>

              {/* Stagger-Slam Ribbed Steel Lid */}
              <AnimatePresence>
                {lidClosed && (
                  <motion.div
                    initial={{ y: '-100%' }}
                    animate={{ y: '0%' }}
                    exit={{ y: '-100%' }}
                    transition={{
                      delay: idx * 0.06,
                      type: 'spring',
                      stiffness: 420,
                      damping: 24,
                    }}
                    className="absolute inset-0 ribbed-steel-lid rounded-xl flex flex-col items-center justify-center border-b-4 border-stone-800 z-20"
                  >
                    <div className="w-16 h-4 rounded-full bg-gradient-to-b from-white via-stone-300 to-stone-600 border border-stone-800 shadow-[0_4px_6px_rgba(0,0,0,0.45)]" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Individual Out-of-Stock Locked Lid */}
              <AnimatePresence>
                {isSoldOut && (
                  <motion.div
                    initial={{ y: '-100%' }}
                    animate={{ y: '0%' }}
                    exit={{ y: '-100%' }}
                    transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                    className="absolute inset-0 ribbed-steel-lid rounded-xl flex flex-col items-center justify-center z-10 border-b-4 border-stone-800"
                  >
                    <div className="px-4 py-2 rounded-lg bg-[#d63826] border border-white/40 shadow-lg flex items-center gap-2 -rotate-3">
                      <Lock className="w-4 h-4 text-white" />
                      <span className="font-mono-num text-[14px] leading-[20px] font-medium tracking-wider text-white uppercase">
                        SOLD OUT
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
