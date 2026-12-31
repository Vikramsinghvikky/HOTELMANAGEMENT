import React, { useState, useEffect } from 'react';
import { VEG_ACCORDION_IMAGES } from '../data/vegMedia';
import { NON_VEG_ACCORDION_IMAGES } from '../data/nonVegMedia';
import { ACCORDION_PANELS } from '../data/tikkaData';
import { WokImg } from './WokImg';
import { useDiet } from '../context/DietContext';

export function DiningAccordion() {
  const { dietMode } = useDiet();
  const panels =
    dietMode === 'VEG'
      ? VEG_ACCORDION_IMAGES
      : dietMode === 'NON_VEG'
      ? NON_VEG_ACCORDION_IMAGES
      : ACCORDION_PANELS;

  const [activeId, setActiveId] = useState(panels[0].id);

  useEffect(() => {
    setActiveId(panels[0].id);
  }, [dietMode]);

  return (
    <section className="w-full bg-[#FBF8F4] px-4 sm:px-8 py-14">
      <div className="max-w-7xl mx-auto">
        <h2 className="font-display text-4xl sm:text-6xl text-[#981122] text-center uppercase tracking-tight mb-8">
          DINING AT TIKKA HOUSE
        </h2>

        <div className="hidden md:flex gap-3 h-[400px]">
          {panels.map((panel) => {
            const isActive = panel.id === activeId;
            return (
              <button
                key={panel.id}
                type="button"
                onMouseEnter={() => setActiveId(panel.id)}
                onClick={() => setActiveId(panel.id)}
                className={`relative rounded-2xl overflow-hidden transition-all duration-500 ease-out cursor-pointer ${
                  isActive ? 'flex-[3.5]' : 'flex-[0.6]'
                }`}
              >
                <WokImg src={panel.image} alt={panel.label} className="w-full h-full" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <span
                  className={`absolute bottom-4 left-4 font-display text-xl text-white uppercase tracking-wide whitespace-nowrap transition-opacity ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {panel.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex md:hidden flex-col gap-3">
          {panels.slice(0, 4).map((panel) => {
            const isActive = panel.id === activeId;
            return (
              <button
                key={panel.id}
                type="button"
                onClick={() => setActiveId(panel.id)}
                className={`relative w-full rounded-2xl overflow-hidden transition-all duration-500 ${
                  isActive ? 'h-48' : 'h-16'
                }`}
              >
                <WokImg src={panel.image} alt={panel.label} className="w-full h-full" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <span className="absolute bottom-3 left-4 font-display text-lg text-white uppercase">
                  {panel.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
