import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useSpring } from 'framer-motion';
import { RotateCcw, Trash2, CheckCircle2 } from 'lucide-react';
import { playKeyClick } from '../utils/sounds';

function RollingLedNumber({ value }) {
  const spring = useSpring(value, { stiffness: 160, damping: 22 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useEffect(() => {
    const unsub = spring.on('change', (latest) => {
      setDisplay(latest);
    });
    return () => unsub();
  }, [spring]);

  return <span>₹{display.toFixed(2)}</span>;
}

export function CashRegister({
  cartItems,
  currentUser,
  onUndo,
  onResetMine,
  onPlaceOrder,
}) {
  const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div className="w-full flex flex-col items-center">
      {/* Upward-Printing Paper Receipt Rising Out of the Top Slot */}
      <div className="w-[88%] relative z-10">
        <AnimatePresence>
          {cartItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 24, scaleY: 0.6 }}
              animate={{ opacity: 1, y: 0, scaleY: 1 }}
              exit={{ opacity: 0, y: 24, scaleY: 0.6 }}
              transition={{ type: 'spring', stiffness: 280, damping: 20 }}
              style={{ transformOrigin: 'bottom center' }}
              className="bg-[#fffdf7] text-stone-900 px-4 pt-4 pb-4 shadow-[0_-8px_20px_rgba(0,0,0,0.2)] border-x border-stone-300 relative"
            >
              <div className="absolute -top-2 left-0 right-0 h-2 receipt-zigzag-top" />

              <div className="flex items-center justify-between border-b border-dashed border-stone-400 pb-2 mb-2">
                <span className="text-[12px] leading-[16px] font-medium font-mono-num uppercase tracking-wider text-stone-600">
                  SMARTDINE RECEIPT
                </span>
                <span className="text-[12px] leading-[16px] font-medium font-mono-num text-stone-500">
                  {cartItems.reduce((s, i) => s + i.qty, 0)} items
                </span>
              </div>

              <div className="max-h-40 overflow-y-auto custom-scroll flex flex-col gap-2 pr-2">
                <AnimatePresence initial={false}>
                  {cartItems.map((item) => (
                    <motion.div
                      key={`${item.id}-${item.member}`}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 12 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center justify-between border-b border-stone-200/70 pb-2 gap-2"
                    >
                      <div className="min-w-0">
                        <span className="text-[14px] leading-[20px] font-medium text-stone-900 block truncate">
                          {item.name} ×{item.qty}
                        </span>
                        <span className="inline-block text-[12px] leading-[16px] font-medium px-2 rounded bg-[#f5b82e]/45 text-stone-800">
                          [{item.member}]
                        </span>
                      </div>
                      <span className="text-[14px] leading-[20px] font-medium font-mono-num text-stone-900 shrink-0">
                        ₹{item.price * item.qty}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Metallic Chrome Paper-Feed Slot */}
        <div className="h-4 bg-gradient-to-b from-slate-200 via-slate-400 to-slate-600 rounded-t-lg border-x border-t border-white/50 shadow-inner flex items-center justify-center">
          <div className="w-4/5 h-1 bg-stone-900 rounded-full" />
        </div>
      </div>

      {/* Layered 3D-Shaded Vintage Red Cash Register Body */}
      <div className="w-full rounded-2xl bg-gradient-to-b from-red-500 via-red-600 to-red-800 p-4 border border-white/25 border-b-8 border-b-red-950 drop-shadow-[0_20px_28px_rgba(0,0,0,0.32)] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-[12px] leading-[16px] font-medium font-mono-num uppercase tracking-widest text-[#fff8e7]">
            TIKKA REGISTER
          </span>
          <span className="w-2 h-2 rounded-full bg-[#22d3ee] shadow-[0_0_10px_#22d3ee]" />
        </div>

        {/* Recessed Glass LED Screen */}
        <div className="bg-[#0b0f12] border border-stone-700 rounded-xl px-4 py-2 shadow-[inset_0_4px_10px_rgba(0,0,0,0.85)] flex items-center justify-between gap-2">
          <span className="text-[12px] leading-[16px] font-medium font-mono-num text-amber-400/80 uppercase">
            TOTAL
          </span>
          <span
            style={{ textShadow: '0 0 12px #22d3ee' }}
            className="font-led text-[32px] leading-[40px] font-bold text-[#22d3ee] tracking-wider"
          >
            <RollingLedNumber value={total} />
          </span>
        </div>

        {/* 3D Keyboard Keys */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              playKeyClick();
              onUndo();
            }}
            disabled={cartItems.length === 0}
            className="py-2 px-2 rounded-xl bg-[#fff8e7] hover:bg-white active:translate-y-1 active:shadow-none disabled:opacity-45 text-[#1f1a17] text-[14px] leading-[20px] font-medium shadow-[0_5px_0_rgba(0,0,0,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            UNDO
          </button>

          <button
            type="button"
            onClick={() => {
              playKeyClick();
              onResetMine();
            }}
            disabled={!cartItems.some((i) => i.member === currentUser)}
            className="py-2 px-2 rounded-xl bg-[#fff8e7] hover:bg-white active:translate-y-1 active:shadow-none disabled:opacity-45 text-[#1f1a17] text-[14px] leading-[20px] font-medium shadow-[0_5px_0_rgba(0,0,0,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            RESET
          </button>

          <button
            type="button"
            onClick={onPlaceOrder}
            disabled={cartItems.length === 0}
            className="py-2 px-2 rounded-xl bg-[#f5b82e] hover:bg-[#fbbf24] active:translate-y-1 active:shadow-none disabled:opacity-45 text-[#1f1a17] text-[14px] leading-[20px] font-medium shadow-[0_5px_0_rgba(0,0,0,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            ORDER
          </button>
        </div>
      </div>
    </div>
  );
}
