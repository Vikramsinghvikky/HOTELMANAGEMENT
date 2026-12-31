import React, { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { TIKKA_MENU_ITEMS } from '../data/tikkaData';
import { WokImg } from './WokImg';
import { TickerRibbon } from './TickerRibbon';
import { useDiet } from '../context/DietContext';

const WORDS = ['SERIOUSLY', 'DANGEROUSLY', 'WILDLY'];
const REFRESHMENT_TABS = [
  { id: 'ALL', label: 'ALL' },
  { id: 'BEVERAGES', label: 'BEVERAGES' },
  { id: 'ICE_CREAM', label: 'ICE CREAM' },
  { id: 'DESSERTS', label: 'DESSERTS' },
];

export function SweetDrinkDeck({ onAddToKot }) {
  const { dietMode } = useDiet();
  const trackRef = useRef(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [activeTab, setActiveTab] = useState('ALL');

  const refreshments = TIKKA_MENU_ITEMS.filter((item) => {
    const cat = String(item.category || '').toUpperCase();
    const isRefreshment = cat === 'BEVERAGES' || cat === 'ICE_CREAM' || cat === 'DESSERTS';
    if (!isRefreshment) return false;
    return activeTab === 'ALL' || cat === activeTab;
  });

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max > 0) setScrollPct(el.scrollLeft / max);
  };

  const wordIdx = Math.min(WORDS.length - 1, Math.floor(scrollPct * WORDS.length));

  return (
    <section className="w-full bg-[#160808] pb-14 border-t border-white/10">
      <TickerRibbon
        text="MANGO LASSI • MATKA MALAI KULFI • ROSE FALUDA • KESAR THANDAI • WARM GULAB JAMUN •"
        variant="crimson"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 flex flex-col items-center">
        <span className="text-xs font-bold tracking-[0.25em] text-[#F1B434] uppercase">
          SHARED LOUNGE • COOLERS, KULFI & MITHAI
        </span>

        <h2 className="text-center font-display text-4xl sm:text-6xl leading-[0.95] uppercase mt-2 mb-6">
          <span className="block text-[#F1B434]">{WORDS[wordIdx]}</span>
          <span className="block text-white">DELICIOUS.</span>
        </h2>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {REFRESHMENT_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setScrollPct(0);
                if (trackRef.current) trackRef.current.scrollLeft = 0;
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#F1B434] text-[#1A0A0A] shadow-lg'
                  : 'bg-white/10 text-white/80 hover:bg-white/20 border border-white/15'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="w-full flex gap-5 overflow-x-auto py-4 px-2 custom-scroll scroll-smooth"
        >
          {refreshments.map((card, idx) => (
            <div
              key={card.id}
              className="group relative shrink-0 w-56 h-80 rounded-2xl overflow-hidden bg-[#260E0D] border border-white/10 shadow-xl hover:-translate-y-2 transition-all duration-300"
            >
              <WokImg
                src={card.image}
                alt={card.name}
                className="w-full h-full opacity-85 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160808] via-[#160808]/30 to-black/30" />

              <span className="absolute top-3 left-4 font-display text-2xl text-[#F1B434]">
                {String(idx + 1).padStart(2, '0')}
              </span>

              {dietMode === 'NON_VEG' && (
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                  Shared · Eggless
                </span>
              )}

              <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2">
                <h3 className="font-display text-xl text-white uppercase tracking-wide leading-tight">
                  {card.name}
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    onAddToKot?.({
                      id: card.id,
                      name: card.name,
                      veg: true,
                      diet_type: 'VEG',
                      available_for_all_diets: true,
                      category: card.category,
                      station: card.station || 'BAR',
                      image: card.image,
                    })
                  }
                  className="w-full py-2 rounded-full bg-[#F1B434] hover:brightness-110 text-[#1A0A0A] text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add to KOT
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-3 w-56">
          <div className="flex-1 h-1.5 bg-white/15 rounded-full overflow-hidden">
            <div
              style={{ width: `${Math.max(12, scrollPct * 100)}%` }}
              className="h-full bg-[#F1B434] transition-all duration-150"
            />
          </div>
          <span className="text-xs font-bold text-[#F1B434]">
            {String(refreshments.length).padStart(2, '0')} ITEMS
          </span>
        </div>
      </div>
    </section>
  );
}
