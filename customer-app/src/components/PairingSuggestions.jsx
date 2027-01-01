import React, { useEffect, useState } from 'react';
import { Sparkles, Plus } from 'lucide-react';
import { api } from '../services/api';
import { useDiet } from '../context/DietContext';
import { formatINR } from '../utils/formatINR';

export function PairingSuggestions({ draftItems = [], menu = [], onAddDish }) {
  const { dietMode } = useDiet();
  const [pairings, setPairings] = useState([]);

  useEffect(() => {
    const ids = draftItems.map((d) => d.backendId).filter(Boolean);
    if (ids.length === 0) {
      setPairings([]);
      return;
    }
    api
      .aiPairings(ids, dietMode)
      .then((res) => setPairings(res?.pairings || []))
      .catch(() => {});
  }, [draftItems.length, dietMode]);

  if (pairings.length === 0) return null;

  return (
    <div className="rounded-xl bg-amber-50/80 border border-[#D4A843]/50 p-2.5 flex flex-col gap-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-[#981122] flex items-center gap-1">
        <Sparkles className="w-3 h-3 text-[#F1B434]" />
        Pairs Well With Your Table
      </span>
      <div className="flex flex-col gap-1.5">
        {pairings.slice(0, 3).map((p) => {
          const fullDish = menu.find((m) => m.backendId === p.id || m.name === p.name) || {
            id: `ai-${p.id}`,
            backendId: p.id,
            name: p.name,
            price: p.price,
            veg: p.diet_type === 'VEG',
            category: p.category,
          };
          return (
            <div key={p.id} className="flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <span className="font-semibold text-[#160808] block truncate">{p.name}</span>
                <span className="text-[10px] text-stone-500 block truncate">{p.reason}</span>
              </div>
              <button
                type="button"
                onClick={() => onAddDish?.(fullDish)}
                className="px-2.5 py-1 rounded-full bg-[#F1B434] hover:brightness-110 text-[#160808] text-[10px] font-bold flex items-center gap-1 shrink-0 cursor-pointer tabular-nums"
              >
                <Plus className="w-3 h-3" />
                {formatINR(p.price)}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
