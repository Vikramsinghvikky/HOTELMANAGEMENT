import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  ChefHat,
  Lock,
  ArrowLeft,
  Smartphone,
  CheckCircle2,
  X,
} from 'lucide-react';

export function OrderTracker({
  cartItems,
  currentUser,
  tableNumber,
  graceSeconds,
  onSkipGrace,
  onCancelOrder,
}) {
  const [upiModalMember, setUpiModalMember] = useState(null);
  const [paidMembers, setPaidMembers] = useState({});

  const isPreparing = graceSeconds <= 0;

  const groupedByMember = cartItems.reduce((acc, item) => {
    if (!acc[item.member]) {
      acc[item.member] = { items: [], total: 0 };
    }
    acc[item.member].items.push(item);
    acc[item.member].total += item.price * item.qty;
    return acc;
  }, {});

  const handleConfirmUpi = () => {
    if (upiModalMember) {
      setPaidMembers((prev) => ({ ...prev, [upiModalMember.name]: true }));
      setUpiModalMember(null);
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="w-full max-w-2xl p-2 rounded-3xl mandala-border border border-white/30 shadow-[0_24px_48px_rgba(0,0,0,0.5)] my-auto"
      >
        <div className="bg-[#fff8e7] text-[#1f1a17] rounded-2xl p-6 flex flex-col gap-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-dashed border-stone-300 pb-4">
            <div className="flex flex-col gap-2">
              <span className="inline-block self-start px-2 py-0.5 rounded-full bg-[#d63826] text-white text-[12px] leading-[16px] font-medium font-mono-num uppercase tracking-wider">
                SmartDine OS • Table #{tableNumber}
              </span>
              <h2 className="text-[20px] leading-[24px] font-bold font-display">
                {isPreparing ? 'Kitchen is Preparing!' : 'Order Confirmed'}
              </h2>
            </div>

            {isPreparing ? (
              <div className="px-4 py-2 rounded-xl bg-emerald-100 border border-emerald-600 text-emerald-900 flex items-center gap-2">
                <ChefHat className="w-5 h-5 text-emerald-700" />
                <div className="flex flex-col">
                  <span className="text-[12px] leading-[16px] font-medium uppercase text-emerald-700">
                    AI Kitchen ETA
                  </span>
                  <span className="font-mono-num text-[14px] leading-[20px] font-medium">
                    Est. 14 mins
                  </span>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSkipGrace}
                className="px-4 py-2 rounded-xl bg-[#f5b82e] hover:bg-[#fbbf24] text-[#1f1a17] text-[14px] leading-[20px] font-medium shadow-[0_4px_0_rgba(0,0,0,0.25)] transition cursor-pointer"
              >
                Simulate Chef Started Cooking
              </button>
            )}
          </div>

          {/* 60-Second Grace Lock Bar */}
          <div className="p-4 rounded-xl bg-white border border-stone-200 shadow-sm flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[14px] leading-[20px] font-medium flex items-center gap-2">
                {isPreparing ? (
                  <>
                    <Lock className="w-4 h-4 text-[#d63826]" />
                    Order Locked — Cooking in Progress
                  </>
                ) : (
                  <>
                    <Clock className="w-4 h-4 text-[#d63826]" />
                    You can edit or cancel for{' '}
                    <span className="font-mono-num text-[#d63826]">
                      {graceSeconds}s
                    </span>
                  </>
                )}
              </span>

              <button
                type="button"
                disabled={isPreparing}
                onClick={onCancelOrder}
                className={`px-4 py-2 rounded-xl text-[14px] leading-[20px] font-medium flex items-center gap-2 transition ${
                  isPreparing
                    ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                    : 'bg-[#d63826] hover:bg-[#e04330] text-white cursor-pointer'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                {isPreparing ? 'Locked' : 'Edit / Cancel'}
              </button>
            </div>

            <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
              <motion.div
                className={`h-full ${isPreparing ? 'bg-emerald-600' : 'bg-[#f5b82e]'}`}
                initial={false}
                animate={{
                  width: isPreparing ? '100%' : `${(graceSeconds / 60) * 100}%`,
                }}
                transition={{ duration: 0.35 }}
              />
            </div>
          </div>

          {/* Per-Person Split Bill */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[20px] leading-[24px] font-bold font-display">
                Per-Person Split Bill
              </h3>
              <span className="font-mono-num text-[14px] leading-[20px] font-medium text-[#d63826]">
                Total: ₹{cartItems.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-64 overflow-y-auto custom-scroll pr-2">
              {Object.entries(groupedByMember).map(([memberName, data]) => {
                const isPaid = paidMembers[memberName];
                const isYou = memberName === currentUser;

                return (
                  <div
                    key={memberName}
                    className="rounded-xl bg-white p-4 border border-stone-200 flex flex-col justify-between gap-4"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                        <span className="text-[14px] leading-[20px] font-medium">
                          {isYou ? `${memberName} (You)` : memberName}
                        </span>
                        <span className="font-mono-num text-[14px] leading-[20px] font-medium text-[#d63826]">
                          ₹{data.total.toFixed(2)}
                        </span>
                      </div>

                      <ul className="flex flex-col gap-2 text-[12px] leading-[16px] font-medium font-mono-num text-stone-700">
                        {data.items.map((item) => (
                          <li key={`${memberName}-${item.id}`} className="flex justify-between">
                            <span>
                              {item.name} ×{item.qty}
                            </span>
                            <span>₹{item.price * item.qty}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {isPaid ? (
                      <div className="w-full py-2 rounded-xl bg-emerald-100 text-emerald-900 text-[14px] leading-[20px] font-medium flex items-center justify-center gap-2 border border-emerald-500">
                        <CheckCircle2 className="w-4 h-4" />
                        Paid via UPI
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setUpiModalMember({ name: memberName, total: data.total })
                        }
                        className="w-full py-2 rounded-xl bg-[#1f1a17] hover:bg-stone-800 text-[#f5b82e] text-[14px] leading-[20px] font-medium flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        <Smartphone className="w-4 h-4" />
                        Pay My Share (UPI)
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Simulated UPI Modal */}
      <AnimatePresence>
        {upiModalMember && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 16 }}
              className="w-full max-w-sm rounded-2xl bg-[#fff8e7] text-[#1f1a17] p-6 border border-white/40 shadow-2xl relative flex flex-col gap-4"
            >
              <button
                type="button"
                onClick={() => setUpiModalMember(null)}
                className="absolute right-4 top-4 text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col gap-2">
                <p className="text-[12px] leading-[16px] font-medium font-mono-num uppercase tracking-widest text-[#d63826]">
                  Simulated UPI Checkout
                </p>
                <h3 className="text-[20px] leading-[24px] font-bold font-display">
                  Pay ₹{upiModalMember.total.toFixed(2)}
                </h3>
                <p className="text-[12px] leading-[16px] font-medium text-stone-700">
                  Paying share for <strong>{upiModalMember.name}</strong> at Table #{tableNumber}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-stone-200 text-center flex flex-col gap-2">
                <p className="font-mono-num text-[12px] leading-[16px] font-medium text-stone-500">
                  UPI ID
                </p>
                <p className="font-mono-num text-[14px] leading-[20px] font-medium">
                  tikkahouse.table{tableNumber}@okaxis
                </p>
              </div>

              <button
                type="button"
                onClick={handleConfirmUpi}
                className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[14px] leading-[20px] font-medium shadow-[0_4px_0_rgba(0,0,0,0.3)] transition cursor-pointer"
              >
                Confirm UPI Payment
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
