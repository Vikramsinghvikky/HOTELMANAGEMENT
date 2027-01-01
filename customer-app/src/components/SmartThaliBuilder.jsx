import React, { useState } from 'react';
import { Sparkles, X, Users, Plus, Minus } from 'lucide-react';
import { api } from '../services/api';
import { useDiet } from '../context/DietContext';
import { formatINR } from '../utils/formatINR';

export function SmartThaliBuilder({ menu = [], restrictions = [], onPlateCombo }) {
  const { dietMode } = useDiet();
  const [open, setOpen] = useState(false);
  const [headcount, setHeadcount] = useState(2);
  const [budget, setBudget] = useState(800);
  const [spiceLevel, setSpiceLevel] = useState('MEDIUM');
  const [budgetMode, setBudgetMode] = useState('BEST_VALUE');
  const [loading, setLoading] = useState(false);
  const [proposal, setProposal] = useState(null);

  const handleBuild = async (overrideMode) => {
    const modeToUse = typeof overrideMode === 'string' ? overrideMode : budgetMode;
    setLoading(true);
    try {
      const res = await api.aiThaliBuilder({
        headcount,
        diet_mode: dietMode,
        spice_level: spiceLevel,
        target_budget: Number(budget),
        restrictions,
        include_drinks: true,
        include_dessert: true,
        budget_mode: modeToUse,
      });
      setProposal(res);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const handlePlate = () => {
    if (!proposal?.items?.length) return;
    proposal.items.forEach((it) => {
      const match = menu.find((m) => m.backendId === it.id || m.name === it.name);
      if (match) {
        for (let q = 0; q < it.qty; q++) onPlateCombo?.(match);
      }
    });
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="px-4 py-2 rounded-full bg-[#F1B434] hover:brightness-110 text-[#160808] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer"
      >
        <Sparkles className="w-3.5 h-3.5" />
        Build a Thali by Budget
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#FBF8F4] rounded-3xl border-2 border-[#D4A843] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-[#6B0D1D] text-white px-5 py-4 flex items-center justify-between">
              <span className="font-display text-xl uppercase tracking-wide">
                Smart Budget &amp; Group Thali Builder
              </span>
              <button type="button" onClick={() => setOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white border border-stone-200 p-3">
                  <span className="text-[11px] font-bold text-stone-500 uppercase flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> People
                  </span>
                  <div className="mt-1.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setHeadcount((h) => Math.max(1, h - 1))}
                      className="w-7 h-7 rounded-full bg-stone-100 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-bold text-base tabular-nums">{headcount}</span>
                    <button
                      type="button"
                      onClick={() => setHeadcount((h) => Math.min(12, h + 1))}
                      className="w-7 h-7 rounded-full bg-stone-100 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-stone-200 p-3">
                  <span className="text-[11px] font-bold text-stone-500 uppercase">
                    Target Budget (₹)
                  </span>
                  <input
                    type="number"
                    min={150}
                    max={50000}
                    step={50}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="mt-1 w-full font-bold text-base bg-transparent focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                {['MILD', 'MEDIUM', 'SPICY'].map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSpiceLevel(sp)}
                    className={`flex-1 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                      spiceLevel === sp
                        ? 'bg-[#981122] text-white'
                        : 'bg-white border border-stone-200 text-stone-600'
                    }`}
                  >
                    {sp}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                {[
                  { id: 'BEST_VALUE', label: 'Best Value' },
                  { id: 'GRAND_FEAST', label: 'Grand Feast' },
                  { id: 'STRICT_BUDGET', label: 'Tight Budget' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setBudgetMode(m.id);
                      if (proposal) handleBuild(m.id);
                    }}
                    className={`flex-1 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                      budgetMode === m.id
                        ? 'bg-[#F1B434] text-[#160808]'
                        : 'bg-white border border-stone-200 text-stone-600'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleBuild()}
                disabled={loading}
                className="w-full py-2.5 rounded-full bg-[#160808] text-[#F1B434] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                {loading ? 'Building Balanced Thali...' : 'Generate Balanced Thali'}
              </button>

              {proposal && (
                <div className="rounded-2xl bg-white border border-[#D4A843] p-4 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#981122]">{proposal.summary}</p>
                    {proposal.remaining_budget > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold shrink-0 tabular-nums">
                        Saved {formatINR(proposal.remaining_budget)}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5 border-y border-stone-100 py-2">
                    {proposal.items.map((it) => (
                      <div key={it.id} className="flex justify-between text-xs">
                        <span>
                          {it.qty} × {it.name}
                        </span>
                        <span className="font-bold tabular-nums">{formatINR(it.line_total)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-xs font-bold text-[#160808]">
                    <span>Estimated Total (incl. 5% GST)</span>
                    <span className="text-[#981122] tabular-nums">
                      {formatINR(proposal.estimated_total)} ({formatINR(proposal.per_person_cost)}/person)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handlePlate}
                    className="w-full py-3 rounded-full bg-[#F1B434] text-[#160808] text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Plate This Combo on My Thali
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
