import React, { useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { TIKKA_MENU_ITEMS } from '../data/tikkaData';
import { WokImg } from './WokImg';
import { TickerRibbon } from './TickerRibbon';
import { useDiet } from '../context/DietContext';
import { useLanguage } from '../i18n/LanguageContext';
import { formatINR, getDishPrice } from '../utils/formatINR';

const WORDS = ['SERIOUSLY', 'DANGEROUSLY', 'WILDLY'];
const REFRESHMENT_TABS = [
  { id: 'ALL', label: 'ALL' },
  { id: 'BEVERAGES', label: 'BEVERAGES' },
  { id: 'ICE_CREAM', label: 'ICE CREAM' },
  { id: 'DESSERTS', label: 'DESSERTS' },
];

export function SweetDrinkDeck({
  draftItems = [],
  currentUser = 'Vikram',
  onAddToKot,
  onRemoveFromKot,
  onOpenDetail,
}) {
  const { dietMode } = useDiet();
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const trackRef = useRef(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [activeTab, setActiveTab] = useState('ALL');

  const refreshments = TIKKA_MENU_ITEMS.filter((item) => {
    const cat = String(item.category || '').toUpperCase();
    const isRefreshment = cat === 'BEVERAGES' || cat === 'ICE_CREAM' || cat === 'DESSERTS';
    if (!isRefreshment) return false;
    return activeTab === 'ALL' || cat === activeTab;
  });

  const getQty = (id) => {
    const match = draftItems.find((d) => d.id === id && d.member === currentUser);
    return match ? match.qty : 0;
  };

  const totalSectionQty = refreshments.reduce((sum, item) => sum + getQty(item.id), 0);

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
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-bold tracking-[0.25em] text-[#F1B434] uppercase">
            SHARED LOUNGE • COOLERS, KULFI &amp; MITHAI
          </span>
          {totalSectionQty > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#981122] border border-[#F1B434] text-white text-[11px] font-bold">
              {t('addedCount').replace('{count}', totalSectionQty)}
            </span>
          )}
        </div>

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
          {refreshments.map((card, idx) => {
            const qty = getQty(card.id);
            const isSoldOut = card.in_stock === false;

            return (
              <div
                key={card.id}
                onClick={() => onOpenDetail?.(card)}
                className={`group relative shrink-0 w-56 h-80 rounded-2xl overflow-hidden bg-[#260E0D] shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer ${
                  qty > 0 ? 'ring-2 ring-[#F1B434]/80' : 'border border-white/10'
                }`}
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

                {qty > 0 && (
                  <motion.span
                    key={`badge-${card.id}-${qty}`}
                    initial={shouldReduceMotion ? false : { scale: 1.3 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                    className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#981122] border border-[#F1B434] text-white text-xs font-bold tabular-nums shadow-md"
                  >
                    ×{qty}
                  </motion.span>
                )}

                {qty === 0 && dietMode === 'NON_VEG' && (
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                    Shared · Eggless
                  </span>
                )}

                {isSoldOut && (
                  <div className="absolute inset-0 bg-black/65 flex items-center justify-center">
                    <span className="px-3 py-1 rounded bg-[#981122] text-white text-xs font-bold uppercase tracking-wider">
                      SOLD OUT
                    </span>
                  </div>
                )}

                <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2">
                  <div className="flex items-end justify-between gap-2">
                    <h3 className="font-display text-xl text-white uppercase tracking-wide leading-tight">
                      {card.name}
                    </h3>
                    <span className="px-2 py-0.5 rounded-md bg-[#160808]/90 border border-[#F1B434]/50 text-[#F1B434] text-xs font-bold tabular-nums shrink-0">
                      {formatINR(getDishPrice(card))}
                    </span>
                  </div>

                  <div onClick={(e) => e.stopPropagation()}>
                    <AnimatePresence mode="wait" initial={false}>
                      {qty === 0 ? (
                        <motion.button
                          key="add-btn"
                          type="button"
                          disabled={isSoldOut}
                          initial={shouldReduceMotion ? false : { opacity: 0.7, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={shouldReduceMotion ? undefined : { opacity: 0.7, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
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
                          className="w-full py-2 rounded-full bg-[#F1B434] hover:brightness-110 disabled:opacity-40 text-[#160808] text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          ADD
                        </motion.button>
                      ) : (
                        <motion.div
                          key="stepper-btn"
                          initial={shouldReduceMotion ? false : { opacity: 0.7, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={shouldReduceMotion ? undefined : { opacity: 0.7, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="w-full py-1 px-2 rounded-full bg-[#160808] border border-[#F1B434] flex items-center justify-between text-white"
                        >
                          <button
                            type="button"
                            onClick={() => onRemoveFromKot?.(card.id)}
                            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                            aria-label={`Remove ${card.name}`}
                          >
                            <Minus className="w-3.5 h-3.5 text-[#F1B434]" />
                          </button>
                          <span className="text-sm font-bold tabular-nums text-[#F1B434] px-2">
                            {qty}
                          </span>
                          <button
                            type="button"
                            disabled={isSoldOut}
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
                            className="w-7 h-7 rounded-full bg-[#F1B434] hover:brightness-110 disabled:opacity-40 text-[#160808] flex items-center justify-center cursor-pointer"
                            aria-label={`Add one more ${card.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            );
          })}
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
