import React from 'react';
import { WokImg } from './WokImg';
import { useDiet } from '../context/DietContext';
import { VEG_MOOD_IMAGES } from '../data/vegMedia';
import { NON_VEG_MOOD_IMAGES } from '../data/nonVegMedia';

const MOODS = [
  {
    title: 'TANDOOR NIGHTS',
    desc: 'Charcoal skewers & smoky kebabs',
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80',
  },
  {
    title: 'SUNSET CHAI',
    desc: 'Evening kulhad chai & crispy snacks',
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80',
  },
  {
    title: 'BIRYANI FRIDAY',
    desc: 'Handi dum biryani unsealed tableside',
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=500&q=80',
  },
  {
    title: 'FAMILY DASTARKHWAN',
    desc: 'Generous curries, dal & naan',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=500&q=80',
  },
  {
    title: 'FESTIVE FEAST',
    desc: 'Saffron rasmalai & warm gulab jamun',
    image: 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=500&q=80',
  },
];

export function MoodSection() {
  const { dietMode } = useDiet();
  const moodCards =
    dietMode === 'VEG'
      ? VEG_MOOD_IMAGES
      : dietMode === 'NON_VEG'
      ? NON_VEG_MOOD_IMAGES
      : MOODS;

  return (
    <>
      <section
        className="w-full py-16 px-4 sm:px-8 text-white"
        style={{
          background: 'linear-gradient(180deg, #850F1E 0%, #630814 100%)',
        }}
      >
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-bold tracking-[0.25em] text-[#F1B434] uppercase">
            AT TIKKA HOUSE THIS WEEK
          </span>
          <h2 className="font-display text-5xl sm:text-7xl uppercase leading-none mt-2 mb-10">
            EVERY NIGHT HAS A MOOD.
          </h2>

          <div className="flex gap-5 overflow-x-auto pb-4 custom-scroll">
            {moodCards.map((m) => (
              <div
                key={m.title}
                className="shrink-0 w-64 rounded-2xl overflow-hidden bg-white text-[#1A0A0A] shadow-xl flex flex-col"
              >
                <div className="h-52 overflow-hidden">
                  <WokImg src={m.image} alt={m.title} className="w-full h-full" />
                </div>
                <div className="p-4 flex flex-col gap-1">
                  <h3 className="font-display text-xl text-[#981122] uppercase">
                    {m.title}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="w-full bg-[#FBF8F4] py-8 overflow-hidden select-none">
        <div className="animate-marquee-left font-display text-5xl sm:text-7xl uppercase tracking-tight">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="px-4 flex items-center gap-4">
              <span className="text-[#B81829]">TANDOOR</span>
              <span className="text-stroke-crimson">• MASALA •</span>
              <span className="text-[#B81829]">DUM •</span>
            </span>
          ))}
        </div>

        <div className="animate-marquee-right font-display text-5xl sm:text-7xl uppercase tracking-tight mt-2">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="px-4 flex items-center gap-4">
              <span className="text-stroke-crimson">FRESHLY SPICED</span>
              <span className="text-[#B81829]">• MADE TO ORDER •</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
