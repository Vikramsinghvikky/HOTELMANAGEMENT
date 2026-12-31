import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useLanguage } from '../i18n/LanguageContext';
import { VEG_FALLBACK_IMG } from '../data/vegMedia';
import { NON_VEG_FALLBACK_IMG } from '../data/nonVegMedia';
import { formatINR, getDishPrice } from '../utils/formatINR';

const FINISHES = [
  { id: 'brass', key: 'brassThali' },
  { id: 'steel', key: 'steelThali' },
  { id: 'banana', key: 'bananaLeaf' },
];

function getSlotPositions(items) {
  const n = items.length;
  if (n === 0) return [];
  if (n === 1) return [{ left: '50%', top: '50%', size: 'w-[46%] h-[46%]' }];
  if (n === 2) {
    return [
      { left: '35%', top: '50%', size: 'w-[36%] h-[36%]' },
      { left: '66%', top: '50%', size: 'w-[32%] h-[32%]' },
    ];
  }
  if (n === 3) {
    return [
      { left: '50%', top: '64%', size: 'w-[34%] h-[34%]' },
      { left: '31%', top: '34%', size: 'w-[28%] h-[28%]' },
      { left: '69%', top: '34%', size: 'w-[28%] h-[28%]' },
    ];
  }

  // 4 to 7+ items: authentic Indian Thali semicircle arc + center-lower focal dish
  const arcCount = n - 1;
  const slots = [];
  for (let i = 0; i < arcCount; i++) {
    const startAngle = Math.PI * 1.08;
    const endAngle = Math.PI * 1.92;
    const angle =
      arcCount === 1
        ? Math.PI * 1.5
        : startAngle + (i / (arcCount - 1)) * (endAngle - startAngle);
    const radius = n >= 6 ? 31 : 29;
    slots.push({
      left: `${50 + radius * Math.cos(angle)}%`,
      top: `${52 + radius * Math.sin(angle)}%`,
      size: n >= 6 ? 'w-[22%] h-[22%]' : 'w-[25%] h-[25%]',
    });
  }
  // Center-lower focal well
  slots.push({
    left: '50%',
    top: '64%',
    size: n >= 6 ? 'w-[28%] h-[28%]' : 'w-[31%] h-[31%]',
  });
  return slots;
}

export function RealisticThali({
  foodItems = [],
  refreshmentItems = [],
  onOpenDetail,
}) {
  const { t, getDishName } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [finish, setFinish] = useState(
    () => sessionStorage.getItem('tikka_thali_finish') || 'brass'
  );
  const [hoveredId, setHoveredId] = useState(null);

  const handleFinishChange = (id) => {
    setFinish(id);
    sessionStorage.setItem('tikka_thali_finish', id);
  };

  const visibleItems = foodItems.slice(0, 7);
  const overflowCount = Math.max(0, foodItems.length - 7);
  const positions = getSlotPositions(visibleItems);

  const outerRimStyle =
    finish === 'steel'
      ? {
          background:
            'conic-gradient(from 35deg, #e5e7eb, #9ca3af, #f9fafb, #6b7280, #d1d5db, #e5e7eb)',
        }
      : {
          background:
            'conic-gradient(from 35deg, #f6dc8b, #b68428, #fff1c1, #7c5412, #d4a843, #f6dc8b)',
        };

  const innerWellStyle =
    finish === 'banana'
      ? {
          background:
            'radial-gradient(circle at 32% 28%, #2e7d32 0%, #1b5e20 55%, #0d3b12 100%)',
          boxShadow:
            'inset 0 14px 28px rgba(0,0,0,0.65), inset 0 -6px 14px rgba(255,255,255,0.08)',
        }
      : finish === 'steel'
      ? {
          background:
            'radial-gradient(circle at 32% 28%, #f3f4f6 0%, #d1d5db 52%, #9ca3af 100%)',
          boxShadow:
            'inset 0 14px 28px rgba(0,0,0,0.35), inset 0 -6px 14px rgba(255,255,255,0.45)',
        }
      : {
          background:
            'radial-gradient(circle at 32% 28%, #f3d57a 0%, #c89632 55%, #8c6420 100%)',
          boxShadow:
            'inset 0 14px 28px rgba(45,24,4,0.55), inset 0 -6px 14px rgba(255,240,190,0.28)',
        };

  return (
    <div className="flex flex-col items-center w-full">
      {/* Studio Tabletop Backdrop + Thali */}
      <div
        className="relative w-full max-w-[360px] sm:max-w-[390px] aspect-square rounded-3xl p-4 flex items-center justify-center overflow-hidden"
        style={{
          background:
            'radial-gradient(circle at 28% 24%, #4a2a18 0%, #24120a 58%, #120804 100%)',
        }}
      >
        {/* Subtle Linen Napkin Corner (Bottom-Left) */}
        <div
          className="absolute -bottom-8 -left-8 w-36 h-36 rotate-12 rounded-xl bg-[#FBF8F4]/90 border-2 border-[#981122]/30 shadow-lg pointer-events-none"
          aria-hidden="true"
        />

        {/* Grounded Thali Plate */}
        <div
          className="relative w-full h-full rounded-full p-3 sm:p-3.5 transition-all duration-300"
          style={{
            ...outerRimStyle,
            boxShadow:
              '0 22px 45px rgba(0,0,0,0.55), 0 6px 14px rgba(0,0,0,0.35)',
          }}
        >
          {/* Inner Recessed Well */}
          <div
            className="relative w-full h-full rounded-full overflow-hidden"
            style={innerWellStyle}
          >
            {/* Banana Leaf Veins */}
            {finish === 'banana' && (
              <svg
                viewBox="0 0 200 200"
                className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
              >
                <line x1="100" y1="0" x2="100" y2="200" stroke="#a5d6a7" strokeWidth="2" />
                {[25, 50, 75, 100, 125, 150, 175].map((y) => (
                  <g key={y}>
                    <line x1="100" y1={y} x2="10" y2={y - 18} stroke="#a5d6a7" strokeWidth="0.9" />
                    <line x1="100" y1={y} x2="190" y2={y - 18} stroke="#a5d6a7" strokeWidth="0.9" />
                  </g>
                ))}
              </svg>
            )}

            {/* Empty State */}
            {visibleItems.length === 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8 pointer-events-none">
                <span
                  className={`font-display text-lg uppercase tracking-[0.22em] ${
                    finish === 'steel' ? 'text-stone-600/55' : 'text-white/45'
                  }`}
                >
                  TIKKA HOUSE
                </span>
                <p
                  className={`text-xs font-medium mt-1.5 leading-relaxed ${
                    finish === 'steel' ? 'text-stone-700/80' : 'text-white/80'
                  }`}
                >
                  {t('emptyThaliHint')}
                </p>
              </div>
            )}

            {/* Plated Food Vessels (Zero Water Glass) */}
            <AnimatePresence>
              {visibleItems.map((item, idx) => {
                const pos = positions[idx] || {
                  left: '50%',
                  top: '50%',
                  size: 'w-[24%] h-[24%]',
                };
                const cat = String(item.category || '').toUpperCase();
                const isRice = cat.includes('RICE') || cat.includes('BIRYANI');
                const isBread = cat.includes('TANDOOR') || cat.includes('BREAD');
                const isStarter = cat.includes('STARTER');
                const fallbackImg = item.veg ? VEG_FALLBACK_IMG : NON_VEG_FALLBACK_IMG;

                return (
                  <motion.button
                    key={`thali-${item.id}`}
                    type="button"
                    onClick={() => onOpenDetail?.(item)}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    initial={
                      shouldReduceMotion
                        ? false
                        : { scale: 0.72, opacity: 0, y: -14 }
                    }
                    animate={{
                      scale: hoveredId === item.id ? 1.06 : 1,
                      opacity: 1,
                      y: 0,
                      rotate: isBread ? -8 : 0,
                    }}
                    exit={shouldReduceMotion ? undefined : { scale: 0.7, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                    style={{
                      left: pos.left,
                      top: pos.top,
                      transformOrigin: 'center',
                      boxShadow: '4px 8px 14px rgba(0,0,0,0.45)',
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 ${pos.size} ${
                      isRice ? 'scale-110 z-10' : ''
                    } ${
                      isBread ? 'rounded-[42%]' : 'rounded-full'
                    } p-[2.5px] cursor-pointer focus:outline-none`}
                  >
                    {/* Vessel Rim */}
                    <div
                      className={`w-full h-full ${
                        isBread ? 'rounded-[42%]' : 'rounded-full'
                      } p-[2px] overflow-hidden relative`}
                      style={{
                        background:
                          finish === 'steel'
                            ? 'conic-gradient(from 40deg, #f3f4f6, #6b7280, #ffffff, #9ca3af)'
                            : 'conic-gradient(from 40deg, #fff1c1, #8c6420, #f6dc8b, #6e4f0b)',
                      }}
                    >
                      <div
                        className={`w-full h-full ${
                          isBread ? 'rounded-[40%]' : 'rounded-full'
                        } overflow-hidden relative ${
                          isStarter ? 'ring-1 ring-emerald-400/50' : ''
                        }`}
                        style={{
                          boxShadow: 'inset 0 6px 12px rgba(0,0,0,0.55)',
                        }}
                      >
                        <img
                          src={item.image || fallbackImg}
                          alt={getDishName(item)}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = fallbackImg;
                          }}
                          className="w-full h-full object-cover"
                        />
                        {/* Subtle top-left gravy sheen */}
                        <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/25 pointer-events-none" />
                      </div>
                    </div>

                    {/* Quantity Badge */}
                    {item.qty > 1 && (
                      <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-[#981122] border border-[#F1B434] text-white text-[10px] font-bold tabular-nums shadow">
                        ×{item.qty}
                      </span>
                    )}

                    {/* Hover Tooltip */}
                    {hoveredId === item.id && (
                      <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-[#160808]/95 border border-[#F1B434]/50 text-white text-[10px] font-semibold z-20 pointer-events-none shadow-lg">
                        {getDishName(item)} · ×{item.qty} · {formatINR(getDishPrice(item) * item.qty)}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </AnimatePresence>

            {/* Overflow Pill */}
            {overflowCount > 0 && (
              <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#160808]/90 border border-[#F1B434] text-[#F1B434] text-[10px] font-bold whitespace-nowrap shadow">
                {t('moreOnKot').replace('{count}', overflowCount)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 3 Selectable Authentic Thali Finishes */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
        {FINISHES.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => handleFinishChange(f.id)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer ${
              finish === f.id
                ? 'bg-[#6B0D1D] text-[#F1B434] border border-[#F1B434] shadow-xs'
                : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-50'
            }`}
          >
            {t(f.key)}
          </button>
        ))}
      </div>

      {/* Below-Thali Strip for Beverages, Ice Cream & Desserts */}
      {refreshmentItems.length > 0 && (
        <div className="mt-3 w-full max-w-xs rounded-xl bg-white border border-stone-200 px-3 py-2 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#981122] block mb-1">
            Drinks, Ice Cream &amp; Sweets Added
          </span>
          <div className="flex flex-wrap gap-1.5">
            {refreshmentItems.map((item, idx) => (
              <span
                key={`ref-pill-${item.id}-${idx}`}
                className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-semibold text-[#3B2012]"
              >
                {item.name} ×{item.qty}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
