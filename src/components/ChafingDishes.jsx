import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Plus } from 'lucide-react';
import { FoodPhoto } from './FoodPhoto';

export function ChafingDishes({ menu, onAddDish }) {
  const scrollRef = useRef(null);
  const [dietFilter, setDietFilter] = useState('all'); // 'all' | 'veg' | 'nonveg'

  const filteredDishes = menu.filter((d) => {
    if (dietFilter === 'veg') return d.veg;
    if (dietFilter === 'nonveg') return !d.veg;
    return true;
  });

  const handleWheel = (e) => {
    if (scrollRef.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      scrollRef.current.scrollLeft += e.deltaY;
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Brass-and-Glass Veg / Non-Veg Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-2 p-2 rounded-2xl bg-black/45 backdrop-blur-xl border border-[#D4A843]/40 shadow-[0_8px_32px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,247,204,0.25)]">
          <button
            type="button"
            onClick={() => {
              setDietFilter('all');
              if (scrollRef.current) scrollRef.current.scrollLeft = 0;
            }}
            className={`px-3 py-1.5 rounded-xl text-[12px] leading-[16px] font-medium transition cursor-pointer ${
              dietFilter === 'all'
                ? 'bg-gradient-to-b from-[#f3e5ab] to-[#b8860b] text-[#1f1a17] shadow'
                : 'text-white/85 hover:bg-white/10'
            }`}
          >
            ALL
          </button>

          <button
            type="button"
            onClick={() => {
              setDietFilter('veg');
              if (scrollRef.current) scrollRef.current.scrollLeft = 0;
            }}
            className={`px-3 py-1.5 rounded-xl text-[12px] leading-[16px] font-medium flex items-center gap-2 transition cursor-pointer ${
              dietFilter === 'veg'
                ? 'bg-gradient-to-b from-[#f3e5ab] to-[#b8860b] text-[#1f1a17] shadow'
                : 'text-white/85 hover:bg-white/10'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white" />
            VEG SECTION
          </button>

          <button
            type="button"
            onClick={() => {
              setDietFilter('nonveg');
              if (scrollRef.current) scrollRef.current.scrollLeft = 0;
            }}
            className={`px-3 py-1.5 rounded-xl text-[12px] leading-[16px] font-medium flex items-center gap-2 transition cursor-pointer ${
              dietFilter === 'nonveg'
                ? 'bg-gradient-to-b from-[#f3e5ab] to-[#b8860b] text-[#1f1a17] shadow'
                : 'text-white/85 hover:bg-white/10'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 border border-white" />
            NON-VEG SECTION
          </button>
        </div>

        <span className="text-[12px] leading-[16px] font-medium font-mono-num uppercase tracking-wider text-[#F5D76E]">
          ← SCROLL TO EXPLORE ALL DISHES (CONTINUOUS SCROLL) →
        </span>
      </div>

      {/* Continuous Horizontal Scroll Strip (220x220 Brass-Framed Cards) */}
      <div
        ref={scrollRef}
        onWheel={handleWheel}
        className="flex gap-4 overflow-x-auto scroll-smooth pb-2 custom-scroll"
      >
        {filteredDishes.map((dish) => {
          const isSoldOut = !dish.in_stock;

          return (
            <motion.div
              key={dish.id}
              whileHover={!isSoldOut ? { y: -4, scale: 1.02 } : undefined}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="group relative shrink-0 min-w-[230px] h-[176px] rounded-xl p-1.5 bg-[#2a160c] border-2 border-[#D4A843] shadow-[0_10px_20px_rgba(0,0,0,0.45)] flex flex-col justify-between overflow-hidden"
            >
              <div className="relative w-full h-[108px] rounded-lg overflow-hidden">
                <FoodPhoto
                  src={dish.image}
                  alt={dish.name}
                  fallbackGradient={dish.fallbackGradient}
                  className="group-hover:scale-105 transition-transform duration-300"
                />
                <span
                  className={`absolute top-1.5 left-1.5 w-3.5 h-3.5 rounded-sm border flex items-center justify-center bg-white shadow ${
                    dish.veg ? 'border-emerald-700' : 'border-red-700'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      dish.veg ? 'bg-emerald-700' : 'bg-red-700'
                    }`}
                  />
                </span>
              </div>

              <p className="text-[12px] leading-[16px] font-semibold text-[#FFF4DC] uppercase tracking-wide text-center truncate px-1">
                {dish.name}
              </p>

              <button
                type="button"
                disabled={isSoldOut}
                onClick={(e) =>
                  !isSoldOut && onAddDish(dish, e.currentTarget.getBoundingClientRect())
                }
                className="w-full py-1 rounded-lg bg-gradient-to-b from-[#F6DC8B] to-[#D4A843] hover:brightness-110 active:translate-y-0.5 disabled:opacity-45 text-[#3B2012] text-[12px] leading-[16px] font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
              >
                Add to Thali
              </button>

              {isSoldOut && (
                <div className="absolute inset-0 ribbed-steel-lid rounded-2xl flex flex-col items-center justify-center z-10 border-b-4 border-stone-800">
                  <div className="px-4 py-2 rounded-lg bg-[#d63826] border border-white/40 shadow-lg flex items-center gap-2 -rotate-3">
                    <Lock className="w-4 h-4 text-white" />
                    <span className="font-mono-num text-[14px] leading-[20px] font-medium tracking-wider text-white uppercase">
                      SOLD OUT
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
