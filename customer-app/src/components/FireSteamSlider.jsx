import React, { useState, useRef } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { WokImg } from './WokImg';
import { useDiet } from '../context/DietContext';

export function FireSteamSlider({ onActionClick }) {
  const { dietMode } = useDiet();
  const [pos, setPos] = useState(50);
  const containerRef = useRef(null);

  const fireImg =
    dietMode === 'VEG'
      ? 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=1200&q=80'
      : 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=1200&q=80';
  const steamImg =
    dietMode === 'VEG'
      ? 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80'
      : 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=1200&q=80';

  const updatePos = (clientX) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(8, Math.min(92, pct)));
  };

  return (
    <section className="w-full bg-[#FBF8F4] px-4 sm:px-8 py-12">
      <div
        ref={containerRef}
        onMouseMove={(e) => {
          if (e.buttons === 1) updatePos(e.clientX);
        }}
        onTouchMove={(e) => {
          if (e.touches[0]) updatePos(e.touches[0].clientX);
        }}
        onClick={(e) => updatePos(e.clientX)}
        className="relative max-w-7xl mx-auto h-[380px] sm:h-[480px] rounded-3xl overflow-hidden shadow-2xl select-none cursor-ew-resize"
      >
        {/* Right Layer: STEAM */}
        <WokImg
          src={steamImg}
          dietType={dietMode === 'VEG' ? 'VEG' : 'NON_VEG'}
          alt="Dum Handi Biryani Steam"
          className="absolute inset-0 w-full h-full"
        />

        {/* Left Layer: FIRE */}
        <div
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
          className="absolute inset-0"
        >
          <WokImg
            src={fireImg}
            dietType={dietMode === 'VEG' ? 'VEG' : 'NON_VEG'}
            alt="Tandoor Charcoal Fire"
            className="w-full h-full"
          />
        </div>

        <div className="pointer-events-none absolute top-5 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/25 text-white text-[11px] font-bold tracking-[0.22em] uppercase z-20 whitespace-nowrap">
          TWO STATIONS. ONE KITCHEN.
        </div>

        <span className="pointer-events-none absolute bottom-6 left-6 px-4 py-1.5 rounded-full bg-[#981122] text-white font-display text-2xl tracking-wider z-20">
          FIRE
        </span>
        <span className="pointer-events-none absolute bottom-6 right-6 px-4 py-1.5 rounded-full bg-white text-[#1A0A0A] font-display text-2xl tracking-wider z-20">
          STEAM
        </span>

        <div
          style={{ left: `${pos}%` }}
          className="pointer-events-none absolute inset-y-0 w-1 bg-white shadow-lg z-20 -translate-x-1/2 flex items-center justify-center"
        >
          <div className="w-10 h-10 rounded-full bg-white text-[#1A0A0A] shadow-xl flex items-center justify-center">
            <MoveHorizontal className="w-5 h-5" />
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onActionClick?.();
          }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 px-6 py-2.5 rounded-full bg-[#F1B434] hover:brightness-110 text-[#1A0A0A] text-xs font-bold tracking-wider uppercase shadow-xl cursor-pointer whitespace-nowrap"
        >
          SET YOUR TABLE
        </button>
      </div>
    </section>
  );
}
