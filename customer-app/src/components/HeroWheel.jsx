import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_WHEEL_DISHES } from '../data/tikkaData';
import { WokImg } from './WokImg';
import { useLanguage } from '../i18n/LanguageContext';
import { useDiet } from '../context/DietContext';

export function HeroWheel({ menu, readOnly = false, onAddDish, onOpenDetail }) {
  const { t } = useLanguage();
  const { dietMode, matchesDiet } = useDiet();
  const [activeIdx, setActiveIdx] = useState(0);

  const visibleDishes = HERO_WHEEL_DISHES.filter((d) => matchesDiet(d));
  const safeDishes = visibleDishes.length > 0 ? visibleDishes : HERO_WHEEL_DISHES;

  useEffect(() => {
    setActiveIdx(0);
  }, [dietMode]);

  const activeDish = safeDishes[activeIdx % safeDishes.length];
  const liveMatch = menu?.find(
    (m) => m.name.toLowerCase() === activeDish.name.toLowerCase()
  );
  const isSoldOut = liveMatch ? !liveMatch.in_stock : false;

  const handleNext = () =>
    setActiveIdx((i) => (i + 1) % safeDishes.length);
  const handlePrev = () =>
    setActiveIdx((i) => (i - 1 + safeDishes.length) % safeDishes.length);

  return (
    <section
      id="hero"
      className="relative w-full min-h-screen overflow-hidden flex items-center transition-colors duration-700 pt-20 pb-12 px-4 sm:px-10"
      style={{
        backgroundColor: activeDish.bg,
        backgroundImage:
          'radial-gradient(circle at 30% 45%, rgba(255,255,255,0.06) 0%, rgba(67,7,17,0.88) 85%)',
      }}
    >
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left ~40%: Dish Copy (Zero Prices) */}
        <div className="lg:col-span-5 z-20 flex flex-col items-start gap-4 text-white order-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDish.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col items-start gap-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center bg-white ${
                    activeDish.veg ? 'border-emerald-700' : 'border-red-700'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      activeDish.veg ? 'bg-emerald-700' : 'bg-red-700'
                    }`}
                  />
                </span>
                <span className="text-xs font-semibold tracking-[0.24em] text-[#F1B434] uppercase">
                  {activeDish.eyebrow}
                </span>
              </div>

              <h1
                onClick={() => onOpenDetail?.(liveMatch || activeDish)}
                className="font-display text-5xl sm:text-7xl leading-[0.95] uppercase tracking-tight cursor-pointer hover:text-[#F1B434] transition"
              >
                {activeDish.name}
              </h1>

              <button
                type="button"
                onClick={() => onOpenDetail?.(liveMatch || activeDish)}
                className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-[11px] font-semibold tracking-wider uppercase cursor-pointer"
              >
                {t('storyAndIngredients')} →
              </button>

              <p className="text-sm sm:text-base text-white/80 max-w-md leading-relaxed">
                {activeDish.desc}
              </p>

              <span className="font-script text-2xl text-[#F1B434]">
                {activeDish.note}
              </span>

              <div className="flex items-center gap-3 mt-3">
                {readOnly ? (
                  <button
                    type="button"
                    onClick={() => onOpenDetail?.(liveMatch || activeDish)}
                    className="px-6 py-3 rounded-full bg-[#F1B434] hover:brightness-110 text-[#1A0A0A] text-xs font-bold tracking-wider uppercase shadow-xl transition cursor-pointer"
                  >
                    {t('viewDishStory')}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isSoldOut}
                    onClick={() => onAddDish?.(liveMatch || activeDish)}
                    className="px-6 py-3 rounded-full bg-[#F1B434] hover:brightness-110 disabled:opacity-45 text-[#1A0A0A] text-xs font-bold tracking-wider uppercase shadow-xl transition cursor-pointer"
                  >
                    {isSoldOut ? t('soldOut') : t('addToMyTable')}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous dish"
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next dish"
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right ~60%: Curved Light-Stone Platter Edge + Active Bowl + Ingredient Pins */}
        <div className="lg:col-span-7 relative flex items-center justify-center order-2">
          <div
            className="pointer-events-none absolute w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full blur-3xl transition-all duration-700"
            style={{ backgroundColor: activeDish.halo }}
          />

          <div
            className="relative w-[300px] h-[300px] sm:w-[440px] sm:h-[440px] rounded-full border-[12px] border-[#5E3824] shadow-[0_30px_70px_rgba(0,0,0,0.65)] flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #D8C9BA 0%, #EFE4D7 100%)',
            }}
          >
            {/* Curved Rotating SVG Rim Text */}
            <motion.svg
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 40, ease: 'linear' }}
              viewBox="0 0 200 200"
              className="pointer-events-none absolute inset-1 w-[calc(100%-8px)] h-[calc(100%-8px)] opacity-45"
            >
              <defs>
                <path
                  id="tikkaRimPath"
                  d="M 100, 100 m -84, 0 a 84,84 0 1,1 168,0 a 84,84 0 1,1 -168,0"
                />
              </defs>
              <text fill="#5E3824" fontSize="7" fontWeight="700" letterSpacing="3">
                <textPath href="#tikkaRimPath">
                  FIRE & SMOKE • ROYAL TANDOOR • TIKKA HOUSE • INDIAN KITCHEN •
                </textPath>
              </text>
            </motion.svg>

            {/* Center Active Dish Bowl */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDish.id}
                initial={{ scale: 0.75, rotate: -15, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.75, rotate: 15, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                className="relative w-44 h-44 sm:w-64 sm:h-64 rounded-full overflow-hidden border-4 border-white shadow-2xl z-10"
              >
                <WokImg
                  src={activeDish.image}
                  alt={activeDish.name}
                  className="w-full h-full"
                />
              </motion.div>
            </AnimatePresence>

            {/* Floating Ingredient Callout Chips */}
            <div className="hidden sm:flex flex-col gap-2 absolute -right-12 top-1/2 -translate-y-1/2 z-20">
              {activeDish.pins.map((pin, idx) => (
                <motion.div
                  key={`${activeDish.id}-${pin}`}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + idx * 0.06 }}
                  className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/30 text-white text-[11px] font-semibold whitespace-nowrap shadow-lg"
                >
                  {pin}
                </motion.div>
              ))}
            </div>

            {/* 8 Perimeter Bowl Dots */}
            {safeDishes.map((dish, idx) => {
              const angle = (idx / safeDishes.length) * Math.PI * 2 - Math.PI / 2;
              const r = 46;
              const left = `${50 + r * Math.cos(angle)}%`;
              const top = `${50 + r * Math.sin(angle)}%`;
              const isSelected = idx === activeIdx;

              return (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  title={dish.name}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 transition cursor-pointer z-20 ${
                    isSelected
                      ? 'border-[#F1B434] scale-115 shadow-lg'
                      : 'border-white/80 opacity-80 hover:opacity-100'
                  }`}
                >
                  <WokImg src={dish.image} alt={dish.name} className="w-full h-full" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
