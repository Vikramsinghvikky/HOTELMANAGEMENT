import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, UserPlus, TimerOff, PackageX } from 'lucide-react';

export function DemoControls({
  paneerOutOfStock,
  onTogglePaneerStock,
  onSimulateFriendAdd,
  onSkipGraceTimer,
  showSkipGrace,
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-4 left-4 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="mb-2 w-64 rounded-xl bg-[#221a14]/95 border border-amber-500/35 p-3 shadow-2xl backdrop-blur-md space-y-2"
          >
            <p className="text-[10px] font-mono-num uppercase tracking-widest text-amber-300/90 font-bold">
              Demo Controls
            </p>

            <button
              type="button"
              onClick={onTogglePaneerStock}
              className={`w-full px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                paneerOutOfStock
                  ? 'bg-red-900/60 text-red-200 border border-red-500/50'
                  : 'bg-stone-800 hover:bg-stone-700 text-stone-200'
              }`}
            >
              <PackageX className="w-3.5 h-3.5 shrink-0" />
              {paneerOutOfStock
                ? 'Restock Paneer Tikka'
                : 'Mark Paneer Tikka Out of Stock'}
            </button>

            <button
              type="button"
              onClick={onSimulateFriendAdd}
              className="w-full px-3 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0 text-amber-400" />
              + Simulate Friend Adding Item
            </button>

            {showSkipGrace && (
              <button
                type="button"
                onClick={onSkipGraceTimer}
                className="w-full px-3 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
              >
                <TimerOff className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                Skip 60s Grace Timer
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="Demo Controls"
        className="w-10 h-10 rounded-full bg-[#2a2018]/90 hover:bg-[#3a2c21] border border-amber-500/40 text-amber-300 shadow-lg flex items-center justify-center transition cursor-pointer"
      >
        <Settings className={`w-4 h-4 transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>
    </div>
  );
}
