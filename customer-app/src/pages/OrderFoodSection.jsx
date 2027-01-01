import React, { useState } from 'react';
import { Bell, Wifi, Copy, Check } from 'lucide-react';
import { SetYourTable } from '../components/SetYourTable';
import { SweetDrinkDeck } from '../components/SweetDrinkDeck';
import { AllergyGuardBar } from '../components/AllergyGuardBar';
import { SmartThaliBuilder } from '../components/SmartThaliBuilder';
import { AIMenuWaiter } from '../components/AIMenuWaiter';
import { useLanguage } from '../i18n/LanguageContext';

export function OrderFoodSection({
  tableNumber,
  qrId,
  menu,
  draftItems,
  sentBatches,
  currentUser,
  billRequested,
  waiterNotified,
  onCallWaiter,
  onAddDish,
  onRemoveDish,
  onSendOrder,
  onCancelBatch,
  onRequestBill,
  onOpenDetail,
  onSwitchToAbout,
}) {
  const { t } = useLanguage();
  const [showWifi, setShowWifi] = useState(false);
  const [wifiCopied, setWifiCopied] = useState(false);
  const [restrictions, setRestrictions] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('tikka_restrictions') || '[]');
    } catch {
      return [];
    }
  });

  const handleRestrictionsChange = (next) => {
    setRestrictions(next);
    sessionStorage.setItem('tikka_restrictions', JSON.stringify(next));
  };

  return (
    <div className="pt-16 pb-20 md:pb-8 bg-[#FBF8F4]">
      {/* Compact Luxury Ordering Hero Strip */}
      <div className="w-full bg-gradient-to-r from-[#430711] via-[#6B0D1D] to-[#1D0B0A] text-white border-b border-[#F1B434]/25 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-3 py-0.5 rounded-full bg-[#F1B434] text-[#1A0A0A] text-[11px] font-bold uppercase tracking-wider">
                TABLE #{tableNumber} {qrId ? `• ${qrId}` : ''}
              </span>
              {currentUser && (
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-[#F6DC8B]">
                  Guest: {currentUser}
                </span>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-4xl uppercase tracking-wide text-white leading-none">
              BUILD YOUR TABLE
            </h1>
            <p className="text-xs text-white/75 mt-1">
              Tap dishes to fill your platter, or add beverages, ice cream &amp; sweets to your KOT.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCallWaiter}
              className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer transition"
            >
              <Bell className="w-3.5 h-3.5 text-[#F1B434]" />
              {waiterNotified ? t('waiterNotified') : t('callWaiter')}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowWifi((w) => !w)}
                className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer transition"
              >
                <Wifi className="w-3.5 h-3.5 text-[#F1B434]" />
                {t('freeWifi')}
              </button>

              {showWifi && (
                <div className="absolute right-0 top-11 w-56 rounded-xl bg-white border-2 border-[#D4A843] p-3 shadow-2xl text-[#3B2012] flex flex-col gap-2 z-40">
                  <div className="text-xs">
                    <span className="text-stone-500 block">Network:</span>
                    <span className="font-bold">TikkaHouse_Guest</span>
                  </div>
                  <div className="text-xs">
                    <span className="text-stone-500 block">Password:</span>
                    <span className="font-bold">Welcome2Table</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText('Welcome2Table').catch(() => {});
                      setWifiCopied(true);
                      setTimeout(() => setWifiCopied(false), 2000);
                    }}
                    className="py-1 px-2 rounded-lg bg-[#7E1F1C] text-[#F6DC8B] text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                  >
                    {wifiCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {wifiCopied ? t('copied') : t('copyPassword')}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onSwitchToAbout}
              className="text-xs font-bold text-[#F1B434] hover:underline px-2 cursor-pointer"
            >
              {t('learnAboutTikka')}
            </button>
          </div>
        </div>
      </div>

      {/* AI Tools Bar: Allergy Guard & Smart Budget Thali Builder */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex-1">
          <AllergyGuardBar restrictions={restrictions} onChange={handleRestrictionsChange} />
        </div>
        <SmartThaliBuilder menu={menu} restrictions={restrictions} onPlateCombo={onAddDish} />
      </div>

      <SetYourTable
        tableNumber={tableNumber}
        menu={menu}
        draftItems={draftItems}
        sentBatches={sentBatches}
        currentUser={currentUser}
        billRequested={billRequested}
        onAddDish={onAddDish}
        onRemoveDish={onRemoveDish}
        onSendOrder={onSendOrder}
        onCancelBatch={onCancelBatch}
        onRequestBill={onRequestBill}
        onOpenDetail={onOpenDetail}
      />

      <SweetDrinkDeck
        draftItems={draftItems}
        currentUser={currentUser}
        onAddToKot={onAddDish}
        onRemoveFromKot={onRemoveDish}
        onOpenDetail={onOpenDetail}
      />

      <AIMenuWaiter menu={menu} restrictions={restrictions} onAddDish={onAddDish} />
    </div>
  );
}
