import React from 'react';
import { HeroWheel } from '../components/HeroWheel';
import { KitchenBanner } from '../components/KitchenBanner';
import { DiningAccordion } from '../components/DiningAccordion';
import { MenuBook } from '../components/MenuBook';
import { SpecialPromo } from '../components/SpecialPromo';
import { MoodSection } from '../components/MoodSection';
import { FireSteamSlider } from '../components/FireSteamSlider';
import { HotelInfoCard } from '../components/HotelInfoCard';
import { Footer } from '../components/Footer';
import { useLanguage } from '../i18n/LanguageContext';

export function AboutHotelSection({
  tableNumber,
  menu,
  waiterNotified,
  onCallWaiter,
  onOpenDetail,
  onSwitchToOrder,
}) {
  const { t } = useLanguage();

  return (
    <div className="pb-16 md:pb-0">
      <HeroWheel menu={menu} readOnly onOpenDetail={onOpenDetail} />
      <KitchenBanner
        readOnly
        onExploreMenu={() =>
          document.getElementById('menu-book')?.scrollIntoView({ behavior: 'smooth' })
        }
        onOpenDetail={onOpenDetail}
      />
      <DiningAccordion />
      <MenuBook menu={menu} readOnly onOpenDetail={onOpenDetail} />
      <SpecialPromo onAddClick={onSwitchToOrder} />
      <MoodSection />
      <FireSteamSlider onActionClick={onSwitchToOrder} />
      <HotelInfoCard
        tableNumber={tableNumber}
        waiterNotified={waiterNotified}
        onCallWaiter={onCallWaiter}
      />

      {/* Ready to Dine Transition Banner */}
      <div className="w-full bg-[#6B0D1D] py-10 px-6 text-center text-white flex flex-col items-center gap-4">
        <h2 className="font-display text-3xl sm:text-5xl uppercase">
          {t('readyToDine')}
        </h2>
        <button
          type="button"
          onClick={onSwitchToOrder}
          className="px-8 py-3 rounded-full bg-[#F1B434] hover:brightness-110 text-[#1A0A0A] text-xs font-bold uppercase tracking-wider shadow-xl cursor-pointer"
        >
          {t('goToOrderFood')}
        </button>
      </div>

      <Footer />
    </div>
  );
}
