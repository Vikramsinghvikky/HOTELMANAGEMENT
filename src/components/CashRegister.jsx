import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Trash2, CheckCircle2 } from 'lucide-react';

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
      <div className="w-[86%] relative z-10 -mb-1.5">
        <AnimatePresence>
          {cartItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 24, scaleY: 0.7 }}
              animate={{ opacity: 1, y: 0, scaleY: 1 }}
              exit={{ opacity: 0, y: 20, scaleY: 0.7 }}
              style={{ transformOrigin: 'bottom center' }}
              className="bg-[#fffdf7] text-stone-900 px-3.5 pt-4 pb-3 shadow-[0_-6px_18px_rgba(0,0,0,0.18)] border-x-2 border-[#1f1a17] relative"
            >
              {/* Serrated Zig-Zag Top Edge */}
              <div className="absolute -top-2.5 left-0 right-0 h-2.5 receipt-zigzag-top" />

              <div className="flex items-center justify-between border-b border-dashed border-stone-400 pb-1.5 mb-1.5">
                <span className="text-[10px] font-mono-num font-extrabold uppercase tracking-wider text-stone-700">
                  SMARTDINE RECEIPT
                </span>
                <span className="text-[10px] font-mono-num font-bold text-stone-500">
                  {cartItems.reduce((s, i) => s + i.qty, 0)} items
                </span>
              </div>

              <div className="max-h-40 overflow-y-auto custom-scroll space-y-1.5 pr-1">
                {cartItems.map((item) => (
                  <div
                    key={`${item.id}-${item.member}`}
                    className="flex items-center justify-between text-[11px] font-mono-num border-b border-stone-200/70 pb-1"
                  >
                    <div className="min-w-0 pr-2">
                      <span className="font-bold text-stone-900 block truncate">
                        {item.name} ×{item.qty}
                      </span>
                      <span className="inline-block text-[9px] px-1.5 py-0.2 rounded bg-[#f5b82e]/40 text-stone-900 font-bold">
                        [{item.member}]
                      </span>
                    </div>
                    <span className="font-extrabold text-stone-900 shrink-0">
                      ₹{item.price * item.qty}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Metallic Receipt Slot */}
        <div className="h-2.5 bg-stone-900 rounded-t-md border-x-2 border-t-2 border-[#1f1a17] shadow-inner" />
      </div>

      {/* Vintage Red-and-Cream Tabletop Cash Register Body */}
      <div className="w-full rounded-2xl bg-[#d63826] p-4 border-3 border-[#1f1a17] shadow-[0_14px_28px_rgba(7,68,76,0.45),inset_0_2px_3px_rgba(255,255,255,0.35)]">
        {/* Metallic Trim Header */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-mono-num font-extrabold uppercase tracking-[0.2em] text-[#fff8e7]">
            TIKKA REGISTER
          </span>
          <span className="w-2.5 h-2.5 rounded-full bg-[#22d3ee] shadow-[0_0_8px_#22d3ee] border border-[#1f1a17]" />
        </div>

        {/* Glowing LED Display */}
        <div className="bg-[#121619] border-2 border-[#1f1a17] rounded-xl px-4 py-2.5 shadow-inner flex items-center justify-between">
          <span className="text-[10px] font-mono-num text-amber-400/80 uppercase font-bold">
            TOTAL
          </span>
          <motion.span
            key={total}
            initial={{ scale: 1.08, color: '#67e8f9' }}
            animate={{ scale: 1, color: '#22d3ee' }}
            transition={{ duration: 0.18 }}
            className="font-mono-num text-2xl font-extrabold tracking-wider drop-shadow-[0_0_10px_rgba(34,211,238,0.55)]"
          >
            ₹{total.toFixed(2)}
          </motion.span>
        </div>

        {/* Chunky Tactile 3D Keys */}
        <div className="grid grid-cols-3 gap-2 mt-3.5">
          <button
            type="button"
            onClick={onUndo}
            disabled={cartItems.length === 0}
            className="py-2.5 px-2 rounded-xl bg-[#fff8e7] hover:bg-white active:translate-y-1 disabled:opacity-45 text-[#1f1a17] font-extrabold text-xs border-2 border-[#1f1a17] shadow-[0_4px_0_#1f1a17] transition flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            UNDO
          </button>

          <button
            type="button"
            onClick={onResetMine}
            disabled={!cartItems.some((i) => i.member === currentUser)}
            className="py-2.5 px-2 rounded-xl bg-[#fff8e7] hover:bg-white active:translate-y-1 disabled:opacity-45 text-[#1f1a17] font-extrabold text-xs border-2 border-[#1f1a17] shadow-[0_4px_0_#1f1a17] transition flex items-center justify-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            RESET
          </button>

          <button
            type="button"
            onClick={onPlaceOrder}
            disabled={cartItems.length === 0}
            className="py-2.5 px-2 rounded-xl bg-[#f5b82e] hover:bg-[#fbbf24] active:translate-y-1 disabled:opacity-45 text-[#1f1a17] font-extrabold text-xs border-2 border-[#1f1a17] shadow-[0_4px_0_#1f1a17] transition flex items-center justify-center gap-1 cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            ORDER
          </button>
        </div>
      </div>
    </div>
  );
}
