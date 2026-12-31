import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MapPin,
  Flame,
  Clock,
  AlertTriangle,
  Plus,
  Minus,
  Sparkles,
  Check,
} from 'lucide-react';
import { getDishStory } from '../data/dishStories';
import { useLanguage } from '../i18n/LanguageContext';
import { useDiet } from '../context/DietContext';
import { WokImg } from './WokImg';

export function DishDetailModal({
  dish,
  menu,
  readOnly = false,
  draftQty = 0,
  onClose,
  onAdd,
  onRemove,
  onSelectDish,
}) {
  const { t, getDishName } = useLanguage();
  const { matchesDiet } = useDiet();

  useEffect(() => {
    if (!dish) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [dish, onClose]);

  if (!dish) return null;

  const story = getDishStory(dish);
  const isSoldOut = dish.in_stock === false;
  const dietType = dish.veg ? 'VEG' : 'NON_VEG';

  // Filter Best Pairings by global DietContext
  const pairingDishes = (story.bestPairings || [])
    .map((pName) =>
      menu?.find((m) => m.name.toLowerCase() === pName.toLowerCase())
    )
    .filter((p) => p && matchesDiet(p));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
        {/* Darkened Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#160808]/80 backdrop-blur-md"
        />

        {/* Modal (Desktop centered / Mobile bottom sheet) */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="relative z-10 w-full md:max-w-3xl max-h-[90vh] overflow-y-auto custom-scroll rounded-t-3xl md:rounded-3xl bg-[#FBF8F4] text-[#1A0A0A] border-2 border-[#D4A843]/60 shadow-2xl flex flex-col"
        >
          {/* Mobile Drag Handle */}
          <div className="md:hidden w-12 h-1.5 rounded-full bg-stone-300 mx-auto mt-3 mb-1 shrink-0" />

          {/* Top-Right Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish details"
            className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/25 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* 1. Hero Food Photo Banner */}
          <div className="relative h-56 sm:h-72 w-full shrink-0 overflow-hidden bg-[#160808]">
            <WokImg
              src={dish.image}
              dietType={dietType}
              alt={getDishName(dish)}
              className="w-full h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#160808] via-[#160808]/35 to-transparent" />

            <div className="absolute bottom-4 left-6 right-6 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                    dish.veg
                      ? 'bg-[#1F8A4C] text-white'
                      : 'bg-[#D92D20] text-white'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-white" />
                  {dish.veg ? t('pureVeg') : 'NON-VEG'}
                </span>

                {isSoldOut && (
                  <span className="px-2.5 py-0.5 rounded-full bg-black/80 border border-red-400 text-red-300 text-[10px] font-bold uppercase">
                    {t('soldOut')}
                  </span>
                )}
              </div>

              <h2 className="font-display text-3xl sm:text-5xl text-white uppercase leading-none">
                {getDishName(dish)}
              </h2>
            </div>
          </div>

          {/* Modal Body */}
          <div className="p-6 flex flex-col gap-6">
            {/* 2. Quick Metadata Pills Row */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#981122]" />
                {story.originRegion}
              </span>

              <span className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-orange-600" />
                {story.cookingMethod}
              </span>

              <span className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#981122]" />
                {t('typicalPrep')}: ~{dish.base_prep_mins || 12} mins
              </span>

              {/* Visual Spice Meter */}
              <div className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                <span>{t('spiceLevel')}:</span>
                {story.spiceLevel === 0 ? (
                  <span className="text-emerald-700 font-bold">{t('sweetMild')}</span>
                ) : (
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <Flame
                        key={lvl}
                        className={`w-3.5 h-3.5 ${
                          lvl <= story.spiceLevel
                            ? 'fill-[#D92D20] text-[#D92D20]'
                            : 'text-stone-300'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 3. Origin & Background Story */}
            <div className="p-4 rounded-2xl bg-white border-l-4 border-[#981122] shadow-xs flex flex-col gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#981122]">
                {t('originAndHeritage')} • {story.culinaryEra}
              </span>
              <p className="text-sm text-stone-700 leading-relaxed">{story.story}</p>
            </div>

            {/* 4. Ingredients & Spices */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                  {t('keyIngredients')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {story.mainIngredients.map((ing) => (
                    <span
                      key={ing}
                      className="px-3 py-1 rounded-full bg-amber-50 border border-[#D4A843]/40 text-xs font-semibold text-[#3B2012] flex items-center gap-1"
                    >
                      <Check className="w-3 h-3 text-[#8C6420]" />
                      {ing}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                  {t('spicesAndHerbs')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {story.spices.map((sp) => (
                    <span
                      key={sp}
                      className="px-3 py-1 rounded-full bg-[#981122]/10 border border-[#981122]/25 text-xs font-semibold text-[#6B0D1D]"
                    >
                      {sp}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 5. Flavor Profile & Allergens */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-600 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#F1B434]" />
                  {t('flavorProfile')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {story.flavorProfile.map((fl) => (
                    <span
                      key={fl}
                      className="px-2.5 py-1 rounded-lg bg-stone-100 text-xs font-medium text-stone-700"
                    >
                      {fl}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#160808] text-[#F1B434] flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-bold uppercase tracking-wider block">
                    {t('allergensAndDietary')}
                  </span>
                  <span className="text-white/90">
                    {story.allergens.join(' · ')}
                  </span>
                </div>
              </div>
            </div>

            {/* 6. Best Paired With (Respects Global DietMode) */}
            {pairingDishes.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                  {t('bestPairedWith')}
                </span>
                <div className="flex flex-wrap gap-2">
                  {pairingDishes.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectDish(p)}
                      className="px-3 py-1.5 rounded-full bg-white border border-stone-200 hover:border-[#981122] flex items-center gap-2 text-xs font-bold text-stone-800 shadow-xs transition cursor-pointer"
                    >
                      <div className="w-6 h-6 rounded-full overflow-hidden shrink-0">
                        <WokImg
                          src={p.image}
                          dietType={p.veg ? 'VEG' : 'NON_VEG'}
                          alt={getDishName(p)}
                          className="w-full h-full"
                        />
                      </div>
                      {getDishName(p)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 7. Sticky Bottom Order Bar (Hidden in Read-Only About Hotel Mode) */}
          {!readOnly && (
            <div className="sticky bottom-0 bg-[#FBF8F4]/95 backdrop-blur-md border-t border-stone-200 px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {draftQty > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => onRemove(dish.id)}
                      className="w-9 h-9 rounded-full border border-stone-300 flex items-center justify-center hover:bg-stone-100 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-bold w-6 text-center">{draftQty}</span>
                  </>
                )}
                <button
                  type="button"
                  disabled={isSoldOut}
                  onClick={() => onAdd(dish)}
                  className="w-9 h-9 rounded-full bg-[#981122] text-white flex items-center justify-center hover:brightness-110 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={isSoldOut}
                onClick={() => {
                  onAdd(dish);
                  onClose();
                }}
                className="flex-1 py-3 rounded-full bg-[#F1B434] hover:brightness-110 disabled:opacity-45 text-[#1A0A0A] text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer"
              >
                {isSoldOut ? t('soldOut') : t('addToMyTable')}
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
