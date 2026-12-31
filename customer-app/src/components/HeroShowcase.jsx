import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, Sparkles } from 'lucide-react';
import { FoodPhoto } from './FoodPhoto';

const HERO_DISHES = [
  {
    id: 'rice',
    label: 'Saffron Rice',
    image:
      'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=500&q=80',
    pos: 'center',
  },
  {
    id: 'starter',
    label: 'Smoked Paneer Tikka • 12m prep',
    image:
      'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=500&q=80',
    angle: -90,
  },
  {
    id: 'curry',
    label: 'Butter Chicken',
    image:
      'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=500&q=80',
    angle: -30,
  },
  {
    id: 'dal',
    label: '24h Dal Makhani',
    image:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=500&q=80',
    angle: 30,
  },
  {
    id: 'naan',
    label: 'Butter Naan',
    image:
      'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=500&q=80',
    angle: 90,
  },
  {
    id: 'lassi',
    label: 'Mango Lassi',
    image:
      'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=500&q=80',
    angle: 150,
  },
  {
    id: 'sweet',
    label: 'Gulab Jamun',
    image:
      'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=500&q=80',
    angle: 210,
  },
];

export function HeroShowcase({ tableNumber = 4, onSkipToMenu, onQuickCombo }) {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  // Scroll Camera: 0-30% (38deg), 30-70% (52deg), 70-100% (0deg)
  const rotateX = useTransform(smoothProgress, [0, 0.3, 0.65, 0.95], [38, 52, 52, 0]);
  const scale = useTransform(smoothProgress, [0, 0.3, 0.7, 1], [1.08, 1.12, 1.06, 1]);

  // Exploded View Layer Separation (30% - 70% separated, 70% - 90% snap back)
  const explodeFactor = useTransform(smoothProgress, [0.22, 0.45, 0.68, 0.88], [0, 1, 1, 0]);
  const layer2Z = useTransform(explodeFactor, [0, 1], [0, 40]);
  const layer2Y = useTransform(explodeFactor, [0, 1], [0, -24]);
  const layer3Z = useTransform(explodeFactor, [0, 1], [0, 90]);
  const layer3Y = useTransform(explodeFactor, [0, 1], [0, -56]);
  const layer4Z = useTransform(explodeFactor, [0, 1], [0, 130]);
  const layer4Y = useTransform(explodeFactor, [0, 1], [0, -84]);
  const calloutOpacity = useTransform(explodeFactor, [0.2, 0.6], [0, 1]);

  // Spatial Typography Parallax
  const bgTextY = useTransform(smoothProgress, [0, 1], [0, -120]);
  const fgTextY = useTransform(smoothProgress, [0, 1], [0, -220]);
  const nearBokehY = useTransform(smoothProgress, [0, 1], [0, -260]);
  const farBokehY = useTransform(smoothProgress, [0, 1], [0, -60]);

  // Cross-fade from Low-Key Obsidian (#07090C) to Turquoise Buffet
  const obsidianOpacity = useTransform(smoothProgress, [0.75, 1], [1, 0]);

  return (
    <section
      ref={containerRef}
      className="relative w-screen h-[200vh] overflow-x-clip select-none"
    >
      <div className="sticky top-0 h-screen w-screen overflow-hidden flex items-center justify-center">
        {/* Low-Key Obsidian Studio Backdrop */}
        <motion.div
          style={{ opacity: obsidianOpacity }}
          className="pointer-events-none absolute inset-0 bg-[#07090C] z-0"
        >
          {/* Heavy Radial Edge Vignetting */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, transparent 28%, rgba(0,0,0,0.92) 85%)',
            }}
          />
          {/* Tight Warm Overhead Rim-Spotlight */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(255, 196, 110, 0.22), transparent 58%)',
            }}
          />
        </motion.div>

        {/* Far Background Optical Plane (blur-[6px] opacity-40) */}
        <motion.div
          style={{ y: farBokehY }}
          className="pointer-events-none absolute inset-0 z-0 blur-[6px] opacity-40"
        >
          <div className="absolute top-[18%] left-[14%] w-16 h-16 rounded-full bg-amber-400/35" />
          <div className="absolute top-[24%] right-[18%] w-24 h-24 rounded-full bg-orange-500/25" />
          <div className="absolute bottom-[22%] left-[22%] w-20 h-20 rounded-full bg-yellow-300/25" />
          <div className="absolute bottom-[28%] right-[15%] w-14 h-14 rounded-full bg-red-500/30" />
        </motion.div>

        {/* Spatial 3D Background Typography (z-10, behind Thali) */}
        <motion.div
          style={{ y: bgTextY }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center z-10"
        >
          <span className="font-display font-bold text-[120px] sm:text-[210px] leading-none tracking-tighter text-amber-100/10 uppercase">
            TIKKA
          </span>
        </motion.div>

        {/* Midground Focal Plane: 3D Camera + 4-Layer Exploded Thali (z-20) */}
        <div
          className="relative z-20 flex items-center justify-center will-change-transform"
          style={{ perspective: '1200px' }}
        >
          <motion.div
            style={{
              rotateX,
              scale,
              transformStyle: 'preserve-3d',
            }}
            className="relative w-[296px] h-[296px] sm:w-[400px] sm:h-[400px] flex items-center justify-center will-change-transform"
          >
            {/* LAYER 1: Cast Ambient Shadow & Royal Pital (Brass) Base Plate */}
            <div
              style={{ transform: 'translateZ(0px)' }}
              className="absolute inset-0 rounded-full thali-rim drop-shadow-[0_32px_48px_rgba(0,0,0,0.65)]"
            >
              <svg
                viewBox="0 0 200 200"
                className="pointer-events-none absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] opacity-20"
              >
                <circle
                  cx="100"
                  cy="100"
                  r="94"
                  fill="none"
                  stroke="#451a03"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              </svg>
            </div>

            {/* LAYER 2: 7 Recessed Steel Katori Bowls */}
            <motion.div
              style={{ z: layer2Z, y: layer2Y, transformStyle: 'preserve-3d' }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none will-change-transform"
            >
              {/* Center Katori */}
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full thali-well" />
              {/* 6 Outer Katoris */}
              {HERO_DISHES.filter((d) => d.pos !== 'center').map((dish) => {
                const rad = (dish.angle * Math.PI) / 180;
                const left = `${50 + 33.5 * Math.cos(rad)}%`;
                const top = `${50 + 33.5 * Math.sin(rad)}%`;
                return (
                  <div
                    key={dish.id}
                    style={{ left, top }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-[72px] h-[72px] sm:w-[96px] sm:h-[96px] rounded-full thali-well"
                  />
                );
              })}
            </motion.div>

            {/* LAYER 3: Real Top-Down Indian Dishes Floating Out of Bowls */}
            <motion.div
              style={{ z: layer3Z, y: layer3Y, transformStyle: 'preserve-3d' }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none will-change-transform"
            >
              {/* Center Dish */}
              <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-full overflow-hidden shadow-[0_16px_28px_rgba(0,0,0,0.55)] border border-white/40">
                <FoodPhoto src={HERO_DISHES[0].image} alt={HERO_DISHES[0].label} />
              </div>

              {/* 6 Outer Dishes */}
              {HERO_DISHES.filter((d) => d.pos !== 'center').map((dish) => {
                const rad = (dish.angle * Math.PI) / 180;
                const left = `${50 + 33.5 * Math.cos(rad)}%`;
                const top = `${50 + 33.5 * Math.sin(rad)}%`;
                return (
                  <div
                    key={dish.id}
                    style={{ left, top }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-[64px] h-[64px] sm:w-[88px] sm:h-[88px] rounded-full overflow-hidden shadow-[0_14px_24px_rgba(0,0,0,0.5)] border border-white/40"
                  >
                    <FoodPhoto src={dish.image} alt={dish.label} />
                  </div>
                );
              })}

              {/* Floating Glass Callout Pills during Exploded Inspection */}
              <motion.div
                style={{ opacity: calloutOpacity }}
                className="hidden sm:flex absolute -top-12 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/30 text-white text-[12px] leading-[16px] font-medium whitespace-nowrap shadow-xl"
              >
                Smoked Paneer Tikka • 12m prep
              </motion.div>
              <motion.div
                style={{ opacity: calloutOpacity }}
                className="hidden sm:flex absolute top-1/2 -right-36 -translate-y-1/2 px-4 py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/30 text-white text-[12px] leading-[16px] font-medium whitespace-nowrap shadow-xl"
              >
                24h Dal Makhani
              </motion.div>
              <motion.div
                style={{ opacity: calloutOpacity }}
                className="hidden sm:flex absolute -bottom-10 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/30 text-white text-[12px] leading-[16px] font-medium whitespace-nowrap shadow-xl"
              >
                Saffron Rice
              </motion.div>
            </motion.div>

            {/* LAYER 4: Floating Steam Wisps & Live Kitchen Metadata */}
            <motion.div
              style={{ z: layer4Z, y: layer4Y, transformStyle: 'preserve-3d' }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none will-change-transform"
            >
              <motion.div
                animate={{ y: [-4, -18, -4], opacity: [0.35, 0.75, 0.35] }}
                transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
                className="w-16 h-8 rounded-full bg-white/30 blur-[8px]"
              />
            </motion.div>
          </motion.div>
        </div>

        {/* Spatial 3D Foreground Label (z-30, in front of Thali) */}
        <motion.div
          style={{ y: fgTextY }}
          className="pointer-events-none absolute top-[14%] sm:top-[16%] z-30 px-4 py-2 rounded-full bg-white/15 backdrop-blur-xl border border-white/25 shadow-[0_8px_32px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.45)] flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-[#f5b82e]" />
          <span className="text-[12px] leading-[16px] font-medium font-mono-num uppercase tracking-widest text-white">
            TABLE #{tableNumber} • LIVE KITCHEN
          </span>
        </motion.div>

        {/* Near Foreground Optical Plane (blur-[4px] scale-125 pointer-events-none) */}
        <motion.div
          style={{ y: nearBokehY }}
          className="pointer-events-none fixed inset-0 z-30 blur-[4px] scale-125"
        >
          <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-amber-500/15" />
          <div className="absolute -top-8 -right-8 w-36 h-36 rounded-full bg-orange-400/15" />
        </motion.div>

        {/* Bottom Floating Glass Pill: Scroll Prompt + Skip to Menu */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 p-2 rounded-full bg-black/45 backdrop-blur-md border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
          <span className="px-4 py-2 text-[14px] leading-[20px] font-medium text-white/90 flex items-center gap-2 whitespace-nowrap">
            <ArrowDown className="w-4 h-4 text-[#f5b82e] animate-bounce" />
            Scroll to Explore & Order
          </span>
          <button
            type="button"
            onClick={onSkipToMenu}
            className="px-4 py-2 rounded-full bg-[#f5b82e] hover:bg-[#fbbf24] text-[#1f1a17] text-[14px] leading-[20px] font-medium shadow transition cursor-pointer whitespace-nowrap"
          >
            Skip to Menu
          </button>
        </div>
      </div>

      {/* Royal Kitchen & Live Table Transition Strip (Eliminates any blank gap) */}
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 py-4 -mt-20">
        <div className="rounded-2xl bg-white/15 backdrop-blur-xl border border-white/25 shadow-[0_8px_32px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.45)] p-4 flex flex-col lg:flex-row items-center justify-between gap-4">
          {/* Live Kitchen Pulse */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-[12px] leading-[16px] font-medium text-white">
            <span className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/35 border border-white/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Tandoor Hot • ~12 min avg
            </span>
            <span className="px-4 py-2 rounded-full bg-black/35 border border-white/20">
              100% Fresh Brass-Served Thalis
            </span>
            <span className="px-4 py-2 rounded-full bg-black/35 border border-white/20 text-[#f5b82e]">
              Table #{tableNumber} Verified
            </span>
          </div>

          {/* Chef's Signature Quick-Add Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { id: 'veg', label: 'Royal Veg Thali' },
              { id: 'nonveg', label: 'Maharaja Non-Veg Feast' },
              { id: 'chai', label: 'Quick Chai & Snacks' },
            ].map((combo) => (
              <button
                key={combo.id}
                type="button"
                onClick={() => onQuickCombo?.(combo.id)}
                className="px-4 py-2 rounded-full bg-[#f5b82e] hover:bg-[#fbbf24] text-[#1f1a17] text-[14px] leading-[20px] font-medium shadow-[0_4px_0_rgba(0,0,0,0.25)] active:translate-y-0.5 transition cursor-pointer"
              >
                + {combo.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
