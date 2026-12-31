import React, { useState } from 'react';
import { Menu, X, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../i18n/LanguageContext';
import { useDiet } from '../context/DietContext';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Navbar({
  tableNumber = 4,
  qrId,
  activeSection,
  onSectionChange,
  totalDishCount = 0,
  waiterNotified,
  onCallWaiter,
}) {
  const { t } = useLanguage();
  const { dietMode, setDietMode } = useDiet();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { label: t('navHome'), href: '#hero' },
    { label: t('navSetTable'), href: '#set-table' },
    { label: t('navMenuBook'), href: '#menu-book' },
    { label: t('navSpecials'), href: '#specials' },
    { label: t('navServices'), href: '#table-services' },
  ];

  return (
    <header className="fixed top-4 inset-x-0 z-40 px-4 sm:px-8 pointer-events-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between pointer-events-auto">
        <a
          href="#hero"
          className="font-display text-white text-2xl tracking-wider drop-shadow-md uppercase"
        >
          TIKKA HOUSE
        </a>

        {/* Center: Prominent Section Switcher (ORDER FOOD | ABOUT HOTEL) */}
        <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15">
          {[
            { id: 'order', label: t('orderFood'), badge: totalDishCount },
            { id: 'about', label: t('aboutHotel'), badge: 0 },
          ].map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSectionChange(sec.id)}
                className={`relative px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition cursor-pointer flex items-center gap-1.5 ${
                  isActive ? 'text-[#1A0A0A]' : 'text-white/90 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeSectionPill"
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="absolute inset-0 rounded-full bg-[#F1B434] -z-10"
                  />
                )}
                <span>{sec.label}</span>
                {sec.id === 'order' && sec.badge > 0 && activeSection === 'about' && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#981122] text-white text-[10px] font-bold">
                    {sec.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {/* Segmented Diet Switch */}
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15">
            {[
              { id: 'ALL', label: t('all'), activeClass: 'bg-[#F1B434] text-[#1A0A0A]' },
              { id: 'VEG', label: t('veg'), activeClass: 'bg-[#1F8A4C] text-white' },
              { id: 'NON_VEG', label: t('nonVeg'), activeClass: 'bg-[#D92D20] text-white' },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDietMode(d.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  dietMode === d.id ? d.activeClass : 'text-white/80 hover:text-white'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <LanguageSwitcher />
          <button
            type="button"
            onClick={onCallWaiter}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#F1B434] hover:brightness-110 text-[#1A0A0A] text-xs font-bold tracking-wider uppercase shadow-lg transition cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            {waiterNotified
              ? t('waiterNotified')
              : `TABLE #${tableNumber}${qrId ? ` • ${qrId}` : ''} • ${t('callWaiter')}`}
          </button>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="w-10 h-10 rounded-full bg-[#981122]/85 backdrop-blur-md border border-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="md:hidden mt-3 rounded-2xl bg-[#160808]/95 backdrop-blur-xl border border-white/15 p-4 flex flex-col gap-3 pointer-events-auto"
          >
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-semibold tracking-wider text-white py-1.5 border-b border-white/10"
              >
                {l.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onCallWaiter?.();
              }}
              className="w-full py-2.5 rounded-full bg-[#F1B434] text-[#1A0A0A] text-xs font-bold tracking-wider uppercase"
            >
              TABLE #{tableNumber} • CALL WAITER
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Mobile Bottom Section Switcher Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#160808]/95 backdrop-blur-md border-t border-[#D4A843]/30 px-4 py-2 flex items-center justify-around pointer-events-auto">
        <button
          type="button"
          onClick={() => onSectionChange('order')}
          className={`flex-1 py-2 rounded-full text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition ${
            activeSection === 'order'
              ? 'bg-[#F1B434] text-[#1A0A0A]'
              : 'text-white/80'
          }`}
        >
          {t('orderFood')}
          {totalDishCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#981122] text-white text-[10px]">
              {totalDishCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => onSectionChange('about')}
          className={`flex-1 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition ${
            activeSection === 'about'
              ? 'bg-[#F1B434] text-[#1A0A0A]'
              : 'text-white/80'
          }`}
        >
          {t('aboutHotel')}
        </button>
      </div>
    </header>
  );
}
