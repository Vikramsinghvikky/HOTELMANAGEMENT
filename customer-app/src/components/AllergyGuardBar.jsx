import React, { useState } from 'react';
import { ShieldAlert, ChevronDown, ChevronUp } from 'lucide-react';

const PRESETS = [
  { id: 'peanut', label: 'Peanut-Free' },
  { id: 'dairy', label: 'Dairy-Free' },
  { id: 'tree_nut', label: 'Nut-Free' },
  { id: 'gluten', label: 'Gluten-Free' },
  { id: 'jain_no_onion_garlic', label: 'Jain / No Onion-Garlic' },
  { id: 'egg', label: 'Egg-Free' },
];

export function AllergyGuardBar({ restrictions = [], onChange }) {
  const [open, setOpen] = useState(false);

  const toggle = (id) => {
    const next = restrictions.includes(id)
      ? restrictions.filter((r) => r !== id)
      : [...restrictions, id];
    onChange(next);
  };

  return (
    <div className="w-full rounded-2xl bg-white border border-stone-200 px-3.5 py-2.5 shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between text-xs font-bold text-[#6B0D1D] cursor-pointer"
      >
        <span className="flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-[#981122]" />
          Allergy &amp; Diet Safety Guard
          {restrictions.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#981122] text-white text-[10px]">
              {restrictions.length} active
            </span>
          )}
        </span>
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {open && (
        <div className="mt-2.5 pt-2.5 border-t border-stone-100 flex flex-wrap gap-1.5">
          {PRESETS.map((p) => {
            const active = restrictions.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggle(p.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#981122] text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
