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
            className="mb-2 w-64 rounded-2xl bg-black/65 backdrop-blur-md border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] p-4 flex flex-col gap-2"
          >
            <p className="text-[12px] leading-[16px] font-medium font-mono-num uppercase tracking-widest text-[#f5b82e]">
              Demo Controls
            </p>

            <button
              type="button"
              onClick={onTogglePaneerStock}
              className={`w-full px-4 py-2 rounded-xl text-[12px] leading-[16px] font-medium flex items-center gap-2 transition cursor-pointer ${
                paneerOutOfStock
                  ? 'bg-red-900/70 text-red-200 border border-red-400/50'
                  : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              <PackageX className="w-4 h-4 shrink-0" />
              {paneerOutOfStock
                ? 'Restock Paneer Tikka'
                : 'Mark Paneer Tikka Out of Stock'}
            </button>

            <button
              type="button"
              onClick={onSimulateFriendAdd}
              className="w-full px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[12px] leading-[16px] font-medium flex items-center gap-2 transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4 shrink-0 text-[#f5b82e]" />
              + Simulate Friend Adding Item
            </button>

            {showSkipGrace && (
              <button
                type="button"
                onClick={onSkipGraceTimer}
                className="w-full px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[12px] leading-[16px] font-medium flex items-center gap-2 transition cursor-pointer"
              >
                <TimerOff className="w-4 h-4 shrink-0 text-emerald-400" />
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
        className="w-10 h-10 rounded-full bg-black/45 backdrop-blur-md border border-white/30 text-[#f5b82e] shadow-lg flex items-center justify-center transition cursor-pointer hover:bg-black/65"
      >
        <Settings className={`w-4 h-4 transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>
    </div>
  );
}
