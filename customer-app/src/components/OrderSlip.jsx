import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RotateCcw,
  Trash2,
  Send,
  Plus,
  BellRing,
  Clock,
  Lock,
  CheckCircle2,
  X,
} from 'lucide-react';
import { playKeyClick } from '../utils/sounds';

function formatCountdown(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function OrderSlip({
  draftItems,
  sentBatches,
  currentUser,
  billRequested,
  onUndo,
  onResetMine,
  onSendToKitchen,
  onCancelBatch,
  onAddMoreItems,
  onRequestFinalBill,
}) {
  const [showBillModal, setShowBillModal] = useState(false);

  const activeGraceBatch = [...sentBatches].reverse().find((b) => b.graceSeconds > 0);
  const latestBatch = sentBatches[sentBatches.length - 1];
  const stageMap = {
    'In Grace Window': 0,
    GRACE: 0,
    Preparing: 1,
    PREPARING: 1,
    Ready: 2,
    READY: 2,
    Served: 3,
    SERVED: 3,
  };
  const activeStageIdx = latestBatch ? stageMap[latestBatch.status] ?? 0 : -1;
  const stages = ['Received', 'Preparing', 'Ready', 'Served'];

  return (
    <div className="w-full flex flex-col items-center">
      {/* Upward-Extruding Crisp White Thermal KOT Paper */}
      <div className="w-[88%] relative z-10">
        <AnimatePresence>
          {(draftItems.length > 0 || sentBatches.length > 0) && (
            <motion.div
              initial={{ opacity: 0, y: 20, scaleY: 0.75 }}
              animate={{ opacity: 1, y: 0, scaleY: 1 }}
              style={{ transformOrigin: 'bottom center' }}
              className="bg-[#fffdf7] text-stone-900 px-4 pt-4 pb-4 shadow-[0_-8px_20px_rgba(0,0,0,0.35)] border-x border-stone-300 relative"
            >
              <div className="absolute -top-2 left-0 right-0 h-2 receipt-zigzag-top" />

              <div className="flex items-center justify-between border-b border-dashed border-stone-400 pb-2 mb-2">
                <span className="text-[12px] leading-[16px] font-medium font-mono-num uppercase tracking-wider text-stone-700">
                  KITCHEN ORDER TICKET
                </span>
                <span className="text-[12px] leading-[16px] font-medium font-mono-num text-stone-500">
                  NO BILL SHOWN
                </span>
              </div>

              <div className="max-h-40 overflow-y-auto custom-scroll flex flex-col gap-2 pr-2">
                {draftItems.map((item) => (
                  <div
                    key={`draft-${item.id}-${item.member}`}
                    className="flex items-center justify-between text-[14px] leading-[20px] font-medium font-mono-num border-b border-stone-200 pb-1"
                  >
                    <span className="truncate pr-2">
                      {item.name} ({item.member})
                    </span>
                    <span className="shrink-0">×{item.qty}</span>
                  </div>
                ))}

                {sentBatches.flatMap((b) =>
                  b.items.map((item) => (
                    <div
                      key={`${b.id}-${item.id}-${item.member}`}
                      className="flex items-center justify-between text-[14px] leading-[20px] font-medium font-mono-num text-stone-600 border-b border-stone-200 pb-1"
                    >
                      <span className="truncate pr-2">
                        {item.name} ({item.member})
                      </span>
                      <span className="shrink-0">×{item.qty}</span>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Brass Paper-Feed Slot */}
        <div className="h-4 bg-gradient-to-b from-[#FFF7CC] via-[#D4AF37] to-[#8A6612] rounded-t-lg border-x border-t border-[#451a03]/50 shadow-inner flex items-center justify-center">
          <div className="w-4/5 h-1 bg-stone-900 rounded-full" />
        </div>
      </div>

      {/* Vintage Red-and-Brass Order Machine Ticket Printer */}
      <div className="w-full rounded-2xl bg-gradient-to-b from-red-700 via-red-800 to-red-950 p-4 border-2 border-[#D4AF37]/70 border-b-8 border-b-red-950 drop-shadow-[0_20px_28px_rgba(0,0,0,0.5)] shadow-[inset_0_1px_0_rgba(255,247,204,0.35)] flex flex-col gap-2">
        <div className="flex items-center justify-between pb-2 border-b border-[#D4AF37]/30">
          <span className="text-[12px] leading-[16px] font-medium font-mono-num uppercase tracking-widest text-[#F5D76E]">
            Order Machine Ticket Printer
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        </div>

        {/* Live 4-Stage Order Progress Bar */}
        {sentBatches.length > 0 && (
          <div className="p-2 rounded-xl bg-black/35 border border-[#D4AF37]/30 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[11px] leading-[14px] font-mono-num text-[#F5D76E]">
              <span>LIVE ORDER STATUS</span>
              <span>Est. {latestBatch?.predictedWaitMins || 12} mins</span>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {stages.map((st, idx) => (
                <div key={st} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-full h-1.5 rounded-full ${
                      idx <= activeStageIdx ? 'bg-emerald-400' : 'bg-white/20'
                    }`}
                  />
                  <span
                    className={`text-[10px] leading-[12px] font-medium ${
                      idx <= activeStageIdx ? 'text-white' : 'text-white/45'
                    }`}
                  >
                    {st}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Send Draft to Kitchen */}
        {draftItems.length > 0 && (
          <button
            type="button"
            onClick={onSendToKitchen}
            className="w-full py-2 px-4 rounded-xl bg-gradient-to-b from-[#f3e5ab] to-[#b8860b] hover:brightness-110 active:translate-y-0.5 text-[#1f1a17] text-[14px] leading-[20px] font-medium shadow-[0_4px_0_rgba(0,0,0,0.35)] flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            SEND TO KITCHEN
          </button>
        )}

        {/* + ADD MORE ITEMS TO ORDER (Always Enabled, No Time Limit) */}
        <button
          type="button"
          onClick={onAddMoreItems}
          className="w-full py-2 px-4 rounded-xl bg-[#f5b82e] hover:bg-[#fbbf24] active:translate-y-0.5 text-[#1f1a17] text-[14px] leading-[20px] font-medium shadow-[0_4px_0_rgba(0,0,0,0.35)] flex flex-col items-center justify-center transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            ADD MORE ITEMS TO ORDER
          </span>
          <span className="text-[12px] leading-[16px] font-medium text-stone-800">
            Add items anytime • Unlimited rounds
          </span>
        </button>

        {/* CANCEL / EDIT ORDER (60s Kitchen Grace Window) */}
        {activeGraceBatch ? (
          <button
            type="button"
            onClick={() => onCancelBatch(activeGraceBatch.id)}
            className="w-full py-2 px-4 rounded-xl bg-[#fff8e7] hover:bg-white active:translate-y-0.5 text-[#1f1a17] text-[14px] leading-[20px] font-medium shadow-[0_4px_0_rgba(0,0,0,0.35)] flex flex-col items-center justify-center transition cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#d63826]" />
              CANCEL / EDIT ORDER ({formatCountdown(activeGraceBatch.graceSeconds)})
            </span>
            <span className="text-[12px] leading-[16px] font-medium text-stone-600">
              60s kitchen grace window
            </span>
          </button>
        ) : (
          <div className="w-full py-2 px-4 rounded-xl bg-black/35 border border-white/15 text-white/60 text-[12px] leading-[16px] font-medium flex items-center justify-center gap-2">
            <Lock className="w-4 h-4" />
            {sentBatches.length > 0
              ? 'Kitchen Grace Window Closed'
              : '60s kitchen grace window'}
          </div>
        )}

        {/* REQUEST FINAL BILL FROM WAITER */}
        <button
          type="button"
          onClick={() => {
            onRequestFinalBill();
            setShowBillModal(true);
          }}
          disabled={sentBatches.length === 0 && draftItems.length === 0}
          className="w-full py-2 px-4 rounded-xl bg-[#fff8e7] hover:bg-white disabled:opacity-45 text-[#1f1a17] text-[14px] leading-[20px] font-medium shadow-[0_4px_0_rgba(0,0,0,0.35)] flex flex-col items-center justify-center transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <BellRing className="w-4 h-4 text-[#8b6508]" />
            REQUEST FINAL BILL FROM WAITER
          </span>
          <span className="text-[12px] leading-[16px] font-medium text-stone-600">
            Waiter will generate bill and hand it to table
          </span>
        </button>

        {/* UNDO & RESET Cream-Gold Tactile Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              playKeyClick();
              onUndo();
            }}
            disabled={draftItems.length === 0}
            className="py-2 px-2 rounded-xl bg-gradient-to-b from-[#fff8e7] to-[#e6d5a7] hover:brightness-105 active:translate-y-0.5 disabled:opacity-45 text-[#1f1a17] text-[14px] leading-[20px] font-medium shadow-[0_4px_0_rgba(0,0,0,0.35)] flex items-center justify-center gap-2 transition cursor-pointer"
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
            disabled={!draftItems.some((i) => i.member === currentUser)}
            className="py-2 px-2 rounded-xl bg-gradient-to-b from-[#fff8e7] to-[#e6d5a7] hover:brightness-105 active:translate-y-0.5 disabled:opacity-45 text-[#1f1a17] text-[14px] leading-[20px] font-medium shadow-[0_4px_0_rgba(0,0,0,0.35)] flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            RESET
          </button>
        </div>
      </div>

      {/* Waiter Handover Confirmation Modal (No Bill Total Shown) */}
      <AnimatePresence>
        {showBillModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 16 }}
              className="w-full max-w-sm rounded-2xl bg-[#fff8e7] text-[#1f1a17] p-6 border-2 border-[#D4AF37] shadow-2xl relative flex flex-col gap-4 text-center"
            >
              <button
                type="button"
                onClick={() => setShowBillModal(false)}
                className="absolute right-4 top-4 text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="text-[20px] leading-[24px] font-bold font-display">
                Waiter Notified!
              </h3>
              <p className="text-[14px] leading-[20px] font-medium text-stone-700">
                Your final bill is being prepared at the billing desk and will be handed to your table shortly.
              </p>

              <button
                type="button"
                onClick={() => setShowBillModal(false)}
                className="w-full py-2 px-4 rounded-xl bg-[#1f1a17] text-[#f5b82e] text-[14px] leading-[20px] font-medium cursor-pointer"
              >
                Got It
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
