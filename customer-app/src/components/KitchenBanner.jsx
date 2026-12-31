import React from 'react';
import { Flame } from 'lucide-react';
import { FEAST_COMBOS } from '../data/tikkaData';
import { WokImg } from './WokImg';
import { useDiet } from '../context/DietContext';

export function KitchenBanner({ readOnly = false, onAddCombo, onExploreMenu, onOpenDetail }) {
  const { dietMode, matchesDiet } = useDiet();
  const visibleCombos = FEAST_COMBOS.filter((c) => matchesDiet(c));
  const bannerImg =
    dietMode === 'VEG'
      ? 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=1200&q=80'
      : 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=1200&q=80';
  return (
    <section id="the-kitchen" className="w-full bg-[#FBF8F4] px-4 sm:px-8 py-12">
      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        {/* Full-Width Dark Cinematic Tandoor Banner */}
        <div className="relative rounded-3xl overflow-hidden bg-[#160808] text-white min-h-[340px] flex items-center shadow-2xl">
          <WokImg
            src={bannerImg}
            dietType={dietMode === 'VEG' ? 'VEG' : 'NON_VEG'}
            alt="Glowing Tandoor Flames"
            className="absolute inset-0 w-full h-full opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#160808] via-[#160808]/85 to-transparent" />

          <div className="relative z-10 p-8 sm:p-12 max-w-2xl flex flex-col items-start gap-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.22em] text-[#F1B434] uppercase">
              <Flame className="w-4 h-4" />
              THE KITCHEN
            </span>
            <h2 className="font-display text-4xl sm:text-5xl leading-[1.02] uppercase">
              CLEAN FLAVOURS, FIERCE FIRE, HONEST INGREDIENTS
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">
              Every dish is char-grilled in our roaring clay tandoor, slow-simmered in copper handis, or stretched fresh to order.
            </p>
            <button
              type="button"
              onClick={onExploreMenu}
              className="mt-2 px-6 py-3 rounded-full bg-[#F1B434] hover:brightness-110 text-[#1A0A0A] text-xs font-bold tracking-wider uppercase shadow-lg cursor-pointer"
            >
              EXPLORE MENU →
            </button>
          </div>
        </div>

        {/* White Rounded Combo Cards (Filtered by DietMode) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {visibleCombos.map((combo) => (
            <div
              key={combo.id}
              className="rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-sm hover:shadow-xl transition flex flex-col justify-between"
            >
              <div className="relative h-44 overflow-hidden">
                <WokImg
                  src={combo.image}
                  alt={combo.name}
                  className="w-full h-full hover:scale-105 transition-transform duration-500"
                />
                <span
                  className={`absolute top-3 left-3 w-4 h-4 rounded-sm border flex items-center justify-center bg-white shadow ${
                    combo.veg ? 'border-emerald-700' : 'border-red-700'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      combo.veg ? 'bg-emerald-700' : 'bg-red-700'
                    }`}
                  />
                </span>
              </div>

              <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                <div>
                  <h3 className="font-display text-xl text-[#1A0A0A] uppercase">
                    {combo.name}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1 line-clamp-2">
                    {combo.desc}
                  </p>
                </div>

                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => onAddCombo(combo)}
                    className="w-full py-2 rounded-full border border-[#981122] text-[#981122] hover:bg-[#981122] hover:text-white text-xs font-bold transition cursor-pointer"
                  >
                    Add Combo to Table
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
