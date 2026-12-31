import React, { useRef, useState } from 'react';
import { COCKTAIL_CARDS } from '../data/wokData';
import { WokImg } from './WokImg';
import { TickerRibbon } from './TickerRibbon';

const WORDS = ['SERIOUSLY', 'DANGEROUSLY', 'MUCH TOO', 'WILDLY'];

export function CocktailDeck() {
  const trackRef = useRef(null);
  const [scrollPct, setScrollPct] = useState(0);

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max > 0) setScrollPct(el.scrollLeft / max);
  };

  const wordIdx = Math.min(WORDS.length - 1, Math.floor(scrollPct * WORDS.length));

  return (
    <section className="w-full bg-[#FBF8F4] pb-14">
      <TickerRibbon
        text="JASMINE NEGRONI • LYCHEE SPRITZ • CHAMPAGNE NIGHTS • SUNSET SESSIONS • NEON FRIDAYS •"
        variant="crimson"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-14 flex flex-col items-center">
        <span className="text-xs font-bold tracking-[0.25em] text-[#981122] uppercase">
          THE COCKTAIL BAR OF THE WOK
        </span>

        {/* Giant Stacked Headline with Scroll-Linked Word Swap */}
        <h2 className="text-center font-display text-5xl sm:text-7xl leading-[0.95] uppercase mt-2 mb-10">
          <span className="block text-[#981122]">{WORDS[wordIdx]}</span>
          <span className="block text-[#1A0A0A]">DELICIOUS.</span>
        </h2>

        {/* 8 Tilted Moody Photo Cards */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="w-full flex gap-6 overflow-x-auto py-6 px-4 custom-scroll scroll-smooth"
        >
          {COCKTAIL_CARDS.map((card) => (
            <div
              key={card.num}
              style={{ transform: `rotate(${card.tilt}deg)` }}
              className="group relative shrink-0 w-56 h-80 rounded-2xl overflow-hidden bg-[#160808] shadow-xl hover:rotate-0 hover:-translate-y-2 transition-all duration-300"
            >
              <WokImg
                src={card.image}
                alt={card.name}
                className="w-full h-full opacity-80 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160808] via-transparent to-black/30" />

              <span className="absolute top-3 left-4 font-display text-3xl text-[#981122]">
                {card.num}
              </span>
              <h3 className="absolute bottom-4 left-4 right-4 font-display text-2xl text-white uppercase tracking-wide">
                {card.name}
              </h3>
            </div>
          ))}
        </div>

        {/* Centered Crimson Scroll Progress Bar */}
        <div className="mt-4 flex items-center gap-3 w-56">
          <div className="flex-1 h-1.5 bg-stone-200 rounded-full overflow-hidden">
            <div
              style={{ width: `${Math.max(12, scrollPct * 100)}%` }}
              className="h-full bg-[#981122] transition-all duration-150"
            />
          </div>
          <span className="text-xs font-bold text-[#981122]">
            0{Math.min(8, Math.floor(scrollPct * 7) + 1)} / 08
          </span>
        </div>
      </div>
    </section>
  );
}
