import React from 'react';

export function EmptyState({ icon: Icon, title, subtitle, actionLabel, onAction }) {
  return (
    <div className="w-full rounded-2xl border border-stone-200 bg-white/80 p-6 flex flex-col items-center text-center gap-2.5">
      {Icon && (
        <div className="w-11 h-11 rounded-full bg-[#6B0D1D]/10 border border-[#D4A843]/60 flex items-center justify-center">
          <Icon className="w-5 h-5 text-[#981122]" />
        </div>
      )}
      <h3 className="font-display text-lg uppercase text-[#160808]">{title}</h3>
      {subtitle && <p className="text-xs text-stone-500 max-w-xs">{subtitle}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-1 px-4 py-2 rounded-full bg-[#F1B434] hover:brightness-110 text-[#160808] text-xs font-bold uppercase tracking-wider cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
