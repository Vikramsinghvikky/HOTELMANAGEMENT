import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Clock, Lock, BellRing, CheckCircle2, Send, Info } from 'lucide-react';
import { FOOD_CATEGORIES, CATEGORY_DOCK } from '../data/tikkaData';
import { WokImg } from './WokImg';
import { TickerRibbon } from './TickerRibbon';
import { RealisticThali } from './RealisticThali';
import { PairingSuggestions } from './PairingSuggestions';
import { useLanguage } from '../i18n/LanguageContext';
import { useDiet, isSharedRefreshment } from '../context/DietContext';
import { formatINR, getDishPrice } from '../utils/formatINR';

function getBatchDisplayStage(batch) {
  if (!batch) return { stageIdx: -1, label: '', isWaiterPending: false, isChefQueued: false };
  const approval = String(batch.approval_status || '').toUpperCase();
  const status = String(batch.status || '').toUpperCase();

  if (approval === 'REJECTED' || status === 'REJECTED') {
    return { stageIdx: -1, label: 'Rejected', isRejected: true };
  }
  if (approval === 'CANCELLED' || status === 'CANCELLED') {
    return { stageIdx: -1, label: 'Cancelled', isCancelled: true };
  }
  if (approval !== 'APPROVED') {
    return {
      stageIdx: 1,
      label: 'Waiting for Waiter Approval',
      isWaiterPending: true,
      subNote: 'Starts after waiter approves',
    };
  }
  if (status === 'NEW' || status === 'APPROVED' || status === 'GRACE' || status === 'IN GRACE WINDOW') {
    return {
      stageIdx: 2,
      label: 'Sent to Kitchen · Waiting for Chef to Start',
      isChefQueued: true,
    };
  }
  if (status === 'PREPARING' || status === 'COOKING') {
    return { stageIdx: 2, label: 'Chef is Preparing', isChefPreparing: true };
  }
  if (status === 'READY' || status === 'READY_TO_SERVE') {
    return { stageIdx: 3, label: 'Ready — Being Brought to Your Table', isReady: true };
  }
  if (status === 'SERVED' || status === 'COMPLETED' || status === 'DELIVERED') {
    return { stageIdx: 4, label: 'Served ✓', isServed: true };
  }
  return { stageIdx: 1, label: 'Waiting for Waiter Approval', isWaiterPending: true };
}

function formatCountdown(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function SetYourTable({
  tableNumber,
  menu,
  draftItems,
  sentBatches,
  currentUser,
  billRequested,
  onAddDish,
  onRemoveDish,
  onSendOrder,
  onCancelBatch,
  onRequestBill,
  onOpenDetail,
}) {
  const { t, getCategoryLabel, getDishName, getDishDesc } = useLanguage();
  const { dietMode, setDietMode, matchesDiet } = useDiet();
  const [catFilter, setCatFilter] = useState('ALL');

  const dietMenu = menu.filter((d) => matchesDiet(d));

  // Auto-hide empty category pills
  const availableCategories = FOOD_CATEGORIES.filter(
    (cat) => cat === 'ALL' || dietMenu.some((d) => d.category === cat)
  );

  useEffect(() => {
    if (!availableCategories.includes(catFilter)) {
      setCatFilter('ALL');
    }
  }, [dietMode]);

  const filteredDishes = dietMenu.filter((d) =>
    catFilter === 'ALL' ? true : d.category === catFilter
  );

  // Combine draft + sent food items for the platter (NO drinks/ice cream/desserts on platter)
  const allItems = [...sentBatches.flatMap((b) => b.items), ...draftItems];
  const platterFoodItems = allItems
    .filter((i) => !isSharedRefreshment(i))
    .slice(0, 8);
  const refreshmentItems = allItems.filter((i) => isSharedRefreshment(i));

  const totalDishCount = allItems.reduce((s, i) => s + i.qty, 0);
  const activeGraceBatch = [...sentBatches].reverse().find((b) => b.graceSeconds > 0);
  const latestBatch = sentBatches[sentBatches.length - 1];

  const batchStage = getBatchDisplayStage(latestBatch);
  const activeStageIdx = batchStage.stageIdx;
  const stages = ['Order Sent', 'Waiter Approval', 'Chef Preparing', 'Ready', 'Served'];
  const subtotalAmount = allItems.reduce((sum, item) => sum + getDishPrice(item) * item.qty, 0);
  const gstAmount = Math.round(subtotalAmount * 0.05);
  const estimatedTotal = subtotalAmount + gstAmount;

  const getBowlPosition = (idx, total) => {
    if (total === 1) return { left: '50%', top: '50%' };
    if (total === 2) {
      return idx === 0
        ? { left: '34%', top: '50%' }
        : { left: '66%', top: '50%' };
    }
    const angle = (idx / total) * Math.PI * 2 - Math.PI / 2;
    const r = total <= 3 ? 24 : 30;
    return {
      left: `${50 + r * Math.cos(angle)}%`,
      top: `${50 + r * Math.sin(angle)}%`,
    };
  };

  return (
    <section id="set-table" className="w-full bg-[#FBF8F4]">
      <TickerRibbon
        text="• TANDOOR HOT • FRESH NAAN • ROYAL SPICE • LIVE KITCHEN • UNLIMITED ROUNDS •"
        variant="crimson"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14">
        <h2 className="font-display text-4xl sm:text-6xl text-[#981122] uppercase tracking-tight mb-8 text-center lg:text-left leading-relaxed">
          {t('setYourOwnTable')}
        </h2>

        {/* 3-Column Desktop Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 1. Left: Realistic Top-Down Indian Plate / Thali (Zero Water Glass) */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <RealisticThali
              foodItems={platterFoodItems}
              refreshmentItems={refreshmentItems}
              onOpenDetail={onOpenDetail}
            />
          </div>

          {/* 2. Center: Diet + Category Filter Bar & 2D Matrix Grid (Zero Prices) */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            {/* Global Diet Toggle */}
            <div className="flex items-center gap-2">
              {[
                { id: 'ALL', label: t('all') },
                { id: 'VEG', label: t('veg') },
                { id: 'NON_VEG', label: t('nonVeg') },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDietMode(d.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    dietMode === d.id
                      ? 'bg-[#981122] text-white shadow'
                      : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            {dietMode === 'NON_VEG' && (
              <p className="text-[11px] font-medium text-[#981122] bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
                {t('nonVegHelperNote')}
              </p>
            )}

            {/* Category Pills (Auto-hide empty) */}
            <div className="flex items-center gap-1.5 overflow-x-auto custom-scroll pb-1">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${
                    catFilter === cat
                      ? 'bg-[#F1B434] text-[#1A0A0A] shadow-xs'
                      : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  {getCategoryLabel(cat)}
                </button>
              ))}
            </div>

            {/* 2D Responsive Matrix */}
            <div className="max-h-[380px] overflow-y-auto custom-scroll pr-1">
              <div className="grid grid-cols-2 gap-3">
                {filteredDishes.map((dish) => {
                  const inDraft = draftItems.find(
                    (c) => c.id === dish.id && c.member === currentUser
                  );
                  const qty = inDraft?.qty || 0;
                  const isSoldOut = !dish.in_stock;

                  return (
                    <div
                      key={dish.id}
                      onClick={() => onOpenDetail?.(dish)}
                      className={`relative rounded-2xl bg-white border border-stone-200 p-2.5 shadow-xs flex flex-col justify-between gap-2 cursor-pointer hover:border-[#981122]/60 transition ${
                        isSoldOut ? 'opacity-55' : ''
                      }`}
                    >
                      <div className="relative aspect-[4/3] rounded-xl overflow-hidden">
                        <WokImg src={dish.image} alt={dish.name} className="w-full h-full" />
                        <span
                          className={`absolute top-1.5 left-1.5 w-3.5 h-3.5 rounded-sm border flex items-center justify-center bg-white shadow ${
                            dish.veg ? 'border-emerald-700' : 'border-red-700'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              dish.veg ? 'bg-emerald-700' : 'bg-red-700'
                            }`}
                          />
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenDetail?.(dish);
                          }}
                          aria-label={`Details for ${dish.name}`}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                        {isSoldOut && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                            <span className="px-2 py-0.5 rounded bg-[#981122] text-white text-[10px] font-bold uppercase">
                              SOLD OUT
                            </span>
                          </div>
                        )}
                      </div>

                      <div>
                        <h3 className="font-display text-sm text-[#1A0A0A] uppercase truncate leading-relaxed">
                          {getDishName(dish)}
                        </h3>
                        <p className="text-[11px] text-stone-500 line-clamp-1 leading-relaxed">
                          {getDishDesc(dish)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#981122] tabular-nums">
                          {formatINR(getDishPrice(dish))}
                        </span>
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                        {qty > 0 ? (
                          <div className="flex items-center gap-1.5 bg-stone-100 rounded-full px-1.5 py-0.5 border border-stone-200">
                            <button
                              type="button"
                              onClick={() => onRemoveDish(dish.id)}
                              className="w-6 h-6 rounded-full bg-white border border-stone-300 flex items-center justify-center hover:bg-stone-50 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold w-4 text-center">{qty}</span>
                            <button
                              type="button"
                              disabled={isSoldOut}
                              onClick={() => onAddDish(dish)}
                              className="w-6 h-6 rounded-full bg-[#981122] text-white flex items-center justify-center hover:brightness-110 disabled:opacity-40 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isSoldOut}
                            onClick={() => onAddDish(dish)}
                            className="px-3 py-1 rounded-full bg-[#981122] text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 hover:brightness-110 disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            Add
                          </button>
                        )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. Right: Floating YOUR TABLE Red-Header KOT Ticket Card (Zero Prices) */}
          <div className="lg:col-span-4 rounded-2xl overflow-hidden bg-white border border-stone-200 shadow-xl">
            <div className="bg-[#9E1222] px-5 py-3.5 flex items-center justify-between text-white">
              <span className="font-display text-xl tracking-wide uppercase">
                {t('yourTable')} • #{tableNumber}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold">
                {totalDishCount} {t('items')}
              </span>
            </div>

            <div className="p-5 flex flex-col gap-3">
              {/* Live 5-Stage Order Progress Bar */}
              {sentBatches.length > 0 && (
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#981122]">
                    <span>LIVE ORDER STATUS</span>
                    <span>Est. {latestBatch?.predictedWaitMins || 12} mins</span>
                  </div>
                  {latestBatch?.status === 'REJECTED' ? (
                    <div className="rounded-lg bg-red-50 border border-red-200 p-2 text-xs text-red-800">
                      <span className="font-bold block">Order Rejected by Waiter</span>
                      <span>{latestBatch?.rejection_reason || 'Please modify your order and try again.'}</span>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-5 gap-1">
                        {stages.map((st, idx) => {
                          const isWaiterPulse = idx === 1 && batchStage.isWaiterPending;
                          const isChefQueued = idx === 2 && batchStage.isChefQueued;
                          const isChefPulse = idx === 2 && batchStage.isChefPreparing;
                          const isCompleted =
                            batchStage.isServed ||
                            (idx < activeStageIdx) ||
                            (idx === 1 && !batchStage.isWaiterPending && activeStageIdx >= 2) ||
                            (idx === 3 && batchStage.isReady);

                          return (
                            <div key={st} className="flex flex-col items-center gap-1">
                              <div
                                className={`w-full h-1.5 rounded-full ${
                                  isWaiterPulse
                                    ? 'bg-[#F1B434] animate-pulse'
                                    : isChefPulse
                                    ? 'bg-[#981122] animate-pulse'
                                    : isChefQueued
                                    ? 'bg-amber-300'
                                    : isCompleted
                                    ? 'bg-emerald-600'
                                    : 'bg-stone-200'
                                }`}
                              />
                              <span
                                className={`text-[9px] text-center font-semibold leading-tight ${
                                  isCompleted || isWaiterPulse || isChefPulse || isChefQueued
                                    ? 'text-stone-900'
                                    : 'text-stone-400'
                                }`}
                              >
                                {st}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                      {batchStage.isWaiterPending && (
                        <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1">
                          Waiting for Waiter Approval • Starts after waiter approves
                        </p>
                      )}
                      {batchStage.isChefQueued && (
                        <p className="text-[11px] font-semibold text-stone-700 bg-stone-100 border border-stone-200 rounded-lg px-2 py-1">
                          Approved by {latestBatch?.assigned_waiter_name || 'Waiter'} ✓ • Waiting for Chef to Start
                        </p>
                      )}
                      {batchStage.isChefPreparing && (
                        <p className="text-[11px] font-bold text-[#981122] bg-red-50 border border-red-200 rounded-lg px-2 py-1">
                          Chef is Preparing
                        </p>
                      )}
                      {batchStage.isReady ? (
                        <p className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-1">
                          Ready — Being Brought to Your Table
                        </p>
                      ) : batchStage.isServed ? (
                        <p className="text-[11px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 rounded-lg px-2 py-1">
                          Served ✓
                        </p>
                      ) : null}
                      {sentBatches.length > 1 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {sentBatches.map((b, i) => (
                            <span
                              key={`batch-pill-${b.id || i}`}
                              className="px-2 py-0.5 rounded-full bg-white border border-stone-200 text-[10px] font-semibold text-stone-700"
                            >
                              Batch #{i + 1}: {String(b.status || '').replace(/_/g, ' ')}
                            </span>
                          ))}
                        </div>
                      )}
                      {latestBatch?.assigned_waiter_name && (
                        <p className="text-[11px] text-stone-600">
                          Assigned Waiter:{' '}
                          <span className="font-bold text-[#3B2012]">
                            {latestBatch.assigned_waiter_name}
                          </span>
                          {latestBatch?.status === 'PENDING_WAITER_APPROVAL' &&
                            ' • Reviewing your order before chef starts'}
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* KOT Items List (Strictly NO Prices) */}
              {allItems.length === 0 ? (
                <p className="text-xs text-stone-400 text-center py-6">
                  Your table platter is empty. Add dishes to send a KOT to the kitchen.
                </p>
              ) : (
                <div className="max-h-44 overflow-y-auto custom-scroll flex flex-col gap-2 pr-1">
                  {draftItems.map((item) => (
                    <div
                      key={`draft-${item.id}-${item.member}`}
                      onClick={() => onOpenDetail?.(item)}
                      className="flex items-center justify-between text-xs border-b border-dashed border-stone-200 pb-2 cursor-pointer hover:text-[#981122]"
                    >
                      <span className="font-semibold text-stone-800 truncate pr-2">
                        {item.name} ({item.member})
                      </span>
                      <span className="font-bold text-[#981122] shrink-0 tabular-nums">
                        ×{item.qty} · {formatINR(getDishPrice(item) * item.qty)}
                      </span>
                    </div>
                  ))}

                  {sentBatches.flatMap((b) =>
                    b.items.map((item) => (
                      <div
                        key={`${b.id}-${item.id}-${item.member}`}
                        className="flex items-center justify-between text-xs text-stone-500 border-b border-dashed border-stone-200 pb-2"
                      >
                        <span className="truncate pr-2">
                          {item.name} ({item.member})
                        </span>
                        <span className="font-bold shrink-0 tabular-nums">
                          ×{item.qty} · {formatINR(getDishPrice(item) * item.qty)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {draftItems.length > 0 && (
                <PairingSuggestions draftItems={draftItems} menu={menu} onAddDish={onAddDish} />
              )}

              {/* SEND ORDER / + ADD MORE ITEMS */}
              <button
                type="button"
                onClick={onSendOrder}
                disabled={draftItems.length === 0}
                className="w-full py-3 rounded-full bg-[#F1B434] hover:brightness-110 disabled:opacity-45 text-[#1A0A0A] text-xs font-bold tracking-wider uppercase shadow-md transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                {sentBatches.length > 0 ? t('addMoreItems') : t('sendOrder')}
              </button>

              {/* 60s Timed Cancel */}
              {activeGraceBatch ? (
                <button
                  type="button"
                  onClick={() => onCancelBatch(activeGraceBatch.id)}
                  className="w-full py-2.5 rounded-full border border-[#981122] text-[#981122] hover:bg-[#981122]/5 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Clock className="w-4 h-4" />
                  {t('cancelOrder')} ({formatCountdown(activeGraceBatch.graceSeconds)})
                </button>
              ) : sentBatches.length > 0 ? (
                <div className="w-full py-2 rounded-full bg-stone-100 text-stone-400 text-[11px] font-semibold flex items-center justify-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  {t('graceClosed')}
                </div>
              ) : null}

              {/* Request Final Bill from Waiter */}
              {billRequested ? (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-400 text-emerald-800 text-xs font-semibold flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  {t('billRequestedMsg')}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onRequestBill}
                  disabled={allItems.length === 0}
                  className="w-full py-2.5 rounded-full bg-[#160808] hover:bg-stone-900 disabled:opacity-40 text-[#F1B434] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BellRing className="w-4 h-4" />
                  {t('requestBill')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Real-Photo Category Dock (Filtered by DietMode) */}
        <div className="mt-10 flex items-center justify-center gap-3 overflow-x-auto custom-scroll pb-2">
          {CATEGORY_DOCK.filter((cat) => availableCategories.includes(cat.id)).map((cat) => {
            const isActive = cat.id === catFilter;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCatFilter(cat.id)}
                className={`flex flex-col items-center gap-1.5 px-3 py-2 rounded-2xl transition cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#981122] text-white shadow-md'
                    : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-50'
                }`}
              >
                <div className="w-12 h-12 rounded-full overflow-hidden border border-white/40">
                  <WokImg src={cat.thumb} alt={cat.label} className="w-full h-full" />
                </div>
                <span className="text-[11px] font-bold whitespace-nowrap">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Craving Strip */}
        <div className="mt-8 flex items-center gap-4 overflow-x-auto custom-scroll pb-2">
          <span className="font-script text-3xl text-[#981122] -rotate-6 shrink-0 pr-2">
            craving
          </span>
          {CATEGORY_DOCK.filter((cat) => availableCategories.includes(cat.id)).map((cat) => (
            <button
              key={`crave-${cat.id}`}
              type="button"
              onClick={() => setCatFilter(cat.id)}
              className="px-4 py-2 rounded-full bg-white border border-stone-200 hover:border-[#981122] text-xs font-bold text-stone-800 whitespace-nowrap shadow-xs cursor-pointer"
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Sticky Bottom KOT Bar (Zero Prices) */}
      {allItems.length > 0 && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#981122] text-white px-4 py-3 flex items-center justify-between shadow-2xl border-t border-[#F1B434]/40">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-white/80 block">
              Table #{tableNumber} KOT
            </span>
            <span className="font-display text-xl">{totalDishCount} dishes</span>
          </div>
          <button
            type="button"
            onClick={onSendOrder}
            disabled={draftItems.length === 0}
            className="px-4 py-2 rounded-full bg-[#F1B434] disabled:opacity-50 text-[#1A0A0A] text-xs font-bold uppercase tracking-wider"
          >
            {draftItems.length > 0 ? 'SEND ORDER' : 'ORDER SENT ✓'}
          </button>
        </div>
      )}
    </section>
  );
}
