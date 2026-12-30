import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock } from 'lucide-react';
import { CATEGORIES } from '../data/menu';
import { DishIllustration } from './DishIllustration';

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
      }, 150);
    }, 220);
  };

  const handleTrayClick = (dish) => {
    if (!dish.in_stock) return;
    onAddDish(dish);
  };

  const visibleDishes = menu
    .filter((d) => d.category === displayCategory)
    .slice(0, 3);

  return (
    <div className="w-full">
      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scroll">
        {CATEGORIES.map((cat) => {
          const isActive = cat === activeCategory;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategorySwitch(cat)}
              className={`px-3.5 py-1.5 rounded-t-xl text-xs font-extrabold uppercase tracking-wider whitespace-nowrap border-2 border-b-0 border-[#1f1a17] transition cursor-pointer ${
                isActive
                  ? 'bg-[#f5b82e] text-[#1f1a17] shadow-[2px_0_0_#1f1a17]'
                  : 'bg-[#fff8e7]/85 text-stone-700 hover:bg-[#fff8e7]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* 3 Rectangular Brushed-Steel Buffet Trays (Horizontal swipeable on mobile) */}
      <div className="flex md:grid md:grid-cols-3 gap-3.5 overflow-x-auto md:overflow-visible pb-2 md:pb-0 snap-x snap-mandatory custom-scroll">
        {visibleDishes.map((dish) => {
          const isSoldOut = !dish.in_stock;

          return (
            <motion.button
              key={dish.id}
              type="button"
              disabled={isSoldOut}
              whileTap={!isSoldOut ? { scale: 0.98 } : undefined}
              onClick={() => handleTrayClick(dish)}
              className={`relative min-w-[250px] md:min-w-0 snap-center overflow-hidden rounded-2xl brushed-steel border-2 border-[#1f1a17] shadow-[0_10px_22px_rgba(7,68,76,0.45)] flex flex-col justify-between text-left transition ${
                isSoldOut
                  ? 'cursor-not-allowed'
                  : 'cursor-pointer hover:brightness-105'
              }`}
            >
              {/* Top-Down Dish Visual inside Recessed Steel Tray */}
              <div className="p-3.5 flex items-center gap-3.5">
                <div className="relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-full thali-well flex items-center justify-center p-1">
                  <DishIllustration visual={dish.visual} size={62} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-1">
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
                    <span className="text-[10px] font-mono-num font-bold uppercase text-stone-600">
                      {dish.compartment}
                    </span>
                  </div>
                  <p className="text-xs text-stone-700 font-medium line-clamp-2 leading-snug">
                    {dish.desc}
                  </p>
                </div>
              </div>

              {/* Bold Yellow-Orange Label Strip */}
              <div className="w-full bg-gradient-to-r from-[#f5b82e] to-[#f97316] border-t-2 border-[#1f1a17] px-3.5 py-2 flex items-center justify-between">
                <span className="font-extrabold text-xs sm:text-sm text-[#1f1a17] uppercase tracking-tight truncate pr-2">
                  {dish.name}
                </span>
                <span className="font-mono-num font-extrabold text-xs sm:text-sm text-[#1f1a17] shrink-0">
                  ₹{dish.price}
                </span>
              </div>

              {/* Ribbed Sliding Steel Lid (Category Switch) */}
              <AnimatePresence>
                {lidClosed && (
                  <motion.div
                    initial={{ y: '-100%' }}
                    animate={{ y: '0%' }}
                    exit={{ y: '-100%' }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="absolute inset-0 ribbed-steel-lid flex flex-col items-center justify-center border-b-4 border-[#1f1a17] z-20"
                  >
                    <div className="w-14 h-2.5 rounded-full bg-stone-800 border border-white/50 shadow-md" />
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
                    className="absolute inset-0 ribbed-steel-lid flex flex-col items-center justify-center z-10 border-b-4 border-[#1f1a17]"
                  >
                    <div className="px-3.5 py-1.5 rounded-lg bg-[#d63826] border-2 border-[#1f1a17] shadow-[3px_3px_0_#1f1a17] flex items-center gap-1.5 -rotate-3">
                      <Lock className="w-3.5 h-3.5 text-white" />
                      <span className="font-mono-num text-xs font-extrabold tracking-widest text-white uppercase">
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
