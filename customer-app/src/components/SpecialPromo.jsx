import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WokImg } from './WokImg';
import { useDiet } from '../context/DietContext';
import { VEG_PROMO_IMAGES } from '../data/vegMedia';
import { NON_VEG_PROMO_IMAGES } from '../data/nonVegMedia';

const PROMO_SLIDES = [
  {
    id: 'tandoor',
    eyebrow: "Today's",
    title: 'TANDOOR SPECIAL',
    sub: 'Fresh from the clay oven',
    cta: 'ADD TO TABLE',
    image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'biryani',
    eyebrow: 'Royal Handi',
    title: 'ROYAL DUM BIRYANI FEAST',
    sub: 'Slow-cooked saffron rice',
    cta: 'ADD TO TABLE',
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'thali',
    eyebrow: 'Weekend',
    title: 'WEEKEND FAMILY THALI',
    sub: 'Curries, dal, breads & mithai',
    cta: null,
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=500&q=80',
  },
];

export function SpecialPromo({ onAddClick }) {
  const { dietMode } = useDiet();
  const [idx, setIdx] = useState(0);

  const slides =
    dietMode === 'NON_VEG'
      ? [
          { id: 'nv-1', eyebrow: "Today's", title: 'SMOKED CHICKEN TIKKA', sub: 'Fresh from the clay oven', cta: 'ADD TO TABLE', image: NON_VEG_PROMO_IMAGES[0] },
          { id: 'nv-2', eyebrow: 'Royal Handi', title: 'HYDERABADI CHICKEN DUM', sub: 'Slow-cooked saffron rice', cta: 'ADD TO TABLE', image: NON_VEG_PROMO_IMAGES[1] },
          { id: 'nv-3', eyebrow: 'Weekend', title: 'MUTTON ROGAN JOSH NIGHT', sub: 'Slow-braised Kashmiri lamb', cta: null, image: NON_VEG_PROMO_IMAGES[2] },
        ]
      : [
          { id: 'v-1', eyebrow: "Today's", title: 'PANEER TIKKA SPECIAL', sub: 'Fresh from the clay oven', cta: 'ADD TO TABLE', image: VEG_PROMO_IMAGES[0] },
          { id: 'v-2', eyebrow: 'Royal Handi', title: 'VEG DUM BIRYANI HANDI', sub: 'Slow-cooked saffron rice', cta: 'ADD TO TABLE', image: VEG_PROMO_IMAGES[1] },
          { id: 'v-3', eyebrow: 'Weekend', title: 'PURE VEG ROYAL THALI', sub: 'Curries, dal, breads & mithai', cta: null, image: VEG_PROMO_IMAGES[2] },
        ];

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((i) => (i + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const slide = slides[idx % slides.length];

  return (
    <section id="specials" className="w-full bg-[#FBF8F4] px-4 sm:px-8 py-10">
      <div className="max-w-5xl mx-auto rounded-3xl bg-[#8E0E1F] text-white p-8 sm:p-10 shadow-2xl relative overflow-hidden">
        <div
          className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-80 h-80 rounded-full opacity-25"
          style={{
            background: 'radial-gradient(circle, #F1B434 0%, transparent 70%)',
          }}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center relative z-10"
          >
            <div className="md:col-span-7 flex flex-col items-start gap-2">
              <span className="font-script text-3xl text-[#F1B434]">
                {slide.eyebrow}
              </span>
              <h3 className="font-display text-4xl sm:text-5xl uppercase leading-none">
                {slide.title}
              </h3>
              <p className="text-sm text-white/80 mt-1">{slide.sub}</p>
              {slide.cta && (
                <button
                  type="button"
                  onClick={onAddClick}
                  className="mt-3 px-6 py-2.5 rounded-full bg-[#F1B434] text-[#1A0A0A] text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {slide.cta}
                </button>
              )}
            </div>

            <div className="md:col-span-5 flex justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 30, ease: 'linear' }}
                className="w-44 h-44 sm:w-52 sm:h-52 rounded-full overflow-hidden border-4 border-[#F1B434]/60 shadow-2xl"
              >
                <WokImg src={slide.image} alt={slide.title} className="w-full h-full" />
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-center gap-2 mt-6 relative z-10">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIdx(i)}
              className={`w-2.5 h-2.5 rounded-full transition cursor-pointer ${
                i === idx ? 'bg-[#F1B434] scale-125' : 'bg-white/35'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
