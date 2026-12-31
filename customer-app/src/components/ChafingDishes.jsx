import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Plus } from 'lucide-react';
import { FoodPhoto } from './FoodPhoto';

const FOOD_CATEGORIES = [
  'ALL',
  'STARTERS',
  'CURRIES',
  'DAL',
  'RICE & BIRYANI',
  'TANDOOR & BREADS',
  'DESSERTS',
  'DRINKS',
];

function matchesFoodCategory(dish, selectedCat) {
  if (selectedCat === 'ALL') return true;
  if (selectedCat === 'STARTERS') return dish.category === 'Starters';
  if (selectedCat === 'CURRIES') return dish.category === 'Curries';
  if (selectedCat === 'DAL') return dish.compartment === 'Dal';
  if (selectedCat === 'RICE & BIRYANI') return dish.compartment === 'Rice';
  if (selectedCat === 'TANDOOR & BREADS') return dish.category === 'Tandoor';
  if (selectedCat === 'DESSERTS') return dish.compartment === 'Sweet';
  if (selectedCat === 'DRINKS') return dish.compartment === 'Drink/Dip';
  return true;
}

export function ChafingDishes({ menu, onAddDish }) {
  const [dietFilter, setDietFilter] = useState('all'); // 'all' | 'veg' | 'nonveg'
  const [catFilter, setCatFilter] = useState('ALL');

  const filteredDishes = menu.filter((d) => {
    const dietOk =
      dietFilter === 'all' ? true : dietFilter === 'veg' ? d.veg : !d.veg;
    const catOk = matchesFoodCategory(d, catFilter);
    return dietOk && catOk;
  });

  return (
    <div className="w-full flex flex-col gap-2">
      {/* Diet Filter + Food Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 p-1.5 rounded-xl bg-black/45 backdrop-blur-xl border border-[#D4A843]/40">
          <button
            type="button"
            onClick={() => setDietFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-[12px] leading-[16px] font-medium transition cursor-pointer ${
              dietFilter === 'all'
                ? 'bg-gradient-to-b from-[#f3e5ab] to-[#b8860b] text-[#1f1a17] shadow'
                : 'text-white/85 hover:bg-white/10'
            }`}
          >
            ALL
          </button>

          <button
            type="button"
            onClick={() => setDietFilter('veg')}
            className={`px-2.5 py-1 rounded-lg text-[12px] leading-[16px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
              dietFilter === 'veg'
                ? 'bg-gradient-to-b from-[#f3e5ab] to-[#b8860b] text-[#1f1a17] shadow'
                : 'text-white/85 hover:bg-white/10'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white" />
            VEG
          </button>

          <button
            type="button"
            onClick={() => setDietFilter('nonveg')}
            className={`px-2.5 py-1 rounded-lg text-[12px] leading-[16px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
              dietFilter === 'nonveg'
                ? 'bg-gradient-to-b from-[#f3e5ab] to-[#b8860b] text-[#1f1a17] shadow'
                : 'text-white/85 hover:bg-white/10'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 border border-white" />
            NON-VEG
          </button>
        </div>

        {/* Food Category Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scroll p-1.5 rounded-xl bg-black/45 backdrop-blur-xl border border-[#D4A843]/40 max-w-full">
          {FOOD_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] leading-[16px] font-medium whitespace-nowrap transition cursor-pointer ${
                catFilter === cat
                  ? 'bg-gradient-to-b from-[#f3e5ab] to-[#b8860b] text-[#1f1a17] shadow'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 2D Responsive Matrix (Grid) inside Vertically Scrollable Container */}
      <div className="max-h-[168px] overflow-y-auto overflow-x-hidden pr-2 custom-scroll">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredDishes.map((dish) => {
            const isSoldOut = !dish.in_stock;

            return (
              <motion.div
                key={dish.id}
                whileHover={!isSoldOut ? { y: -4, scale: 1.02 } : undefined}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                className="group relative w-full h-[160px] rounded-xl p-1.5 bg-[#2a160c] border-2 border-[#D4A843] shadow-[0_10px_20px_rgba(0,0,0,0.45)] flex flex-col justify-between overflow-hidden"
              >
                <div className="relative w-full h-[96px] rounded-lg overflow-hidden">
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
                  <Plus className="w-3.5 h-3.5" />
                  Add to Thali
                </button>

                {isSoldOut && (
                  <div className="absolute inset-0 ribbed-steel-lid rounded-xl flex flex-col items-center justify-center z-10 border-b-4 border-stone-800">
                    <div className="px-3 py-1 rounded-lg bg-[#d63826] border border-white/40 shadow-lg flex items-center gap-1.5 -rotate-3">
                      <Lock className="w-3.5 h-3.5 text-white" />
                      <span className="font-mono-num text-[12px] leading-[16px] font-medium tracking-wider text-white uppercase">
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
    </div>
  );
}
