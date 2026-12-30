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
    <div className="fixed inset-0 z-40 bg-[#0d6f79]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Vibrant Red-and-Gold Scalloped/Mandala Border Frame */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="w-full max-w-2xl p-2.5 sm:p-3 rounded-3xl mandala-border border-4 border-[#1f1a17] shadow-[10px_10px_0_#1f1a17,0_25px_55px_rgba(0,0,0,0.5)] my-auto"
      >
        <div className="bg-[#fff8e7] text-[#1f1a17] rounded-2xl border-2 border-[#1f1a17] p-5 sm:p-6 space-y-5">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-dashed border-stone-300 pb-4">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#d63826] text-white text-[10px] font-mono-num font-extrabold uppercase tracking-widest">
                SmartDine OS • Table #{tableNumber}
              </span>
              <h2 className="text-2xl font-serif-display font-bold mt-1">
                {isPreparing ? 'Kitchen is Preparing!' : 'Order Confirmed'}
              </h2>
            </div>

            {isPreparing ? (
              <div className="px-4 py-2 rounded-xl bg-emerald-100 border-2 border-emerald-700 text-emerald-900 flex items-center gap-2.5">
                <ChefHat className="w-5 h-5 text-emerald-700" />
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                    AI Kitchen ETA
                  </p>
                  <p className="font-mono-num font-extrabold text-sm">Est. 14 mins</p>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSkipGrace}
                className="px-3.5 py-2 rounded-xl bg-[#f5b82e] hover:bg-[#fbbf24] text-[#1f1a17] text-xs font-extrabold border-2 border-[#1f1a17] shadow-[2px_2px_0_#1f1a17] transition cursor-pointer"
              >
                Simulate Chef Started Cooking
              </button>
            )}
          </div>

          {/* 60-Second Grace Lock Bar */}
          <div className="p-4 rounded-xl bg-white border-2 border-[#1f1a17] shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs sm:text-sm font-extrabold flex items-center gap-2">
                {isPreparing ? (
                  <>
                    <Lock className="w-4 h-4 text-[#d63826]" />
                    Order Locked — Cooking in Progress
                  </>
                ) : (
                  <>
                    <Clock className="w-4 h-4 text-[#d63826]" />
                    You can edit or cancel for{' '}
                    <span className="font-mono-num text-[#d63826] font-extrabold">
                      {graceSeconds}s
                    </span>
                  </>
                )}
              </span>

              <button
                type="button"
                disabled={isPreparing}
                onClick={onCancelOrder}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 border-2 border-[#1f1a17] transition ${
                  isPreparing
                    ? 'bg-stone-200 text-stone-400 border-stone-300 cursor-not-allowed'
                    : 'bg-[#d63826] hover:bg-[#e04330] text-white shadow-[2px_2px_0_#1f1a17] cursor-pointer'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {isPreparing ? 'Locked' : 'Edit / Cancel'}
              </button>
            </div>

            <div className="w-full h-3 bg-stone-200 rounded-full overflow-hidden border border-[#1f1a17]">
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
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold uppercase tracking-wide">
                Per-Person Split Bill
              </h3>
              <span className="font-mono-num font-extrabold text-sm text-[#d63826]">
                Total: ₹{cartItems.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto custom-scroll pr-1">
              {Object.entries(groupedByMember).map(([memberName, data]) => {
                const isPaid = paidMembers[memberName];
                const isYou = memberName === currentUser;

                return (
                  <div
                    key={memberName}
                    className="rounded-xl bg-white p-3.5 border-2 border-[#1f1a17] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-stone-200 pb-1.5 mb-2">
                        <span className="font-extrabold text-sm">
                          {isYou ? `${memberName} (You)` : memberName}
                        </span>
                        <span className="font-mono-num font-extrabold text-sm text-[#d63826]">
                          ₹{data.total.toFixed(2)}
                        </span>
                      </div>

                      <ul className="space-y-1 text-xs font-mono-num text-stone-700 mb-3">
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
                      <div className="w-full py-1.5 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-extrabold flex items-center justify-center gap-1.5 border border-emerald-600">
                        <CheckCircle2 className="w-4 h-4" />
                        Paid via UPI
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setUpiModalMember({ name: memberName, total: data.total })
                        }
                        className="w-full py-2 rounded-lg bg-[#1f1a17] hover:bg-stone-800 text-[#f5b82e] text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <Smartphone className="w-3.5 h-3.5" />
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
              className="w-full max-w-sm rounded-2xl bg-[#fff8e7] text-[#1f1a17] p-6 border-4 border-[#1f1a17] shadow-[8px_8px_0_#1f1a17] relative"
            >
              <button
                type="button"
                onClick={() => setUpiModalMember(null)}
                className="absolute right-4 top-4 text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <p className="text-[10px] font-mono-num uppercase tracking-widest text-[#d63826] font-extrabold">
                Simulated UPI Checkout
              </p>
              <h3 className="text-xl font-bold mt-1">
                Pay ₹{upiModalMember.total.toFixed(2)}
              </h3>
              <p className="text-xs text-stone-700 mt-1">
                Paying share for <strong>{upiModalMember.name}</strong> at Table #{tableNumber}
              </p>

              <div className="my-4 p-3.5 rounded-xl bg-white border-2 border-[#1f1a17] text-center">
                <p className="font-mono-num text-[10px] text-stone-500 mb-0.5">UPI ID</p>
                <p className="font-mono-num font-extrabold text-sm">
                  tikkahouse.table{tableNumber}@okaxis
                </p>
              </div>

              <button
                type="button"
                onClick={handleConfirmUpi}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm border-2 border-[#1f1a17] shadow-[0_4px_0_#1f1a17] transition cursor-pointer"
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
