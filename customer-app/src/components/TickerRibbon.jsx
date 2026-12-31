import React from 'react';

export function TickerRibbon({
  text = 'TANDOOR HOT • FRESH NAAN • ROYAL SPICE • LIVE KITCHEN • UNLIMITED ROUNDS •',
  variant = 'cream',
}) {
  const isCrimson = variant === 'crimson';

  return (
    <div
      className={`w-full overflow-hidden py-2 border-y ${
        isCrimson
          ? 'bg-[#981122] text-[#FBF8F4] border-[#F1B434]/30'
          : 'bg-[#FBF8F4] text-[#981122] border-[#981122]/20'
      }`}
    >
      <div className="animate-marquee-left">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="text-[11px] font-bold tracking-[0.22em] uppercase whitespace-nowrap px-4"
          >
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
