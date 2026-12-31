import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, BookOpen, Plus } from 'lucide-react';
import { WokImg } from './WokImg';

const SPREADS = [
  {
    left: {
      type: 'story',
      kanji: 'स्वागत',
      title: 'WELCOME TO TIKKA HOUSE',
      body: 'Crafted from royal North Indian tandoor traditions and slow-simmered copper handis. Every dish is made fresh to share at your table.',
      image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=500&q=80',
    },
    right: {
      title: 'STARTERS',
      kanji: 'शुरुआत',
      subtitle: 'Charred over glowing charcoal',
      items: [
        { id: 'paneer-tikka', name: 'Paneer Tikka', veg: true, note: 'Smoky, spiced' },
        { id: 'chicken-seekh', name: 'Chicken Seekh Kebab', veg: false, note: 'Juicy, herbaceous' },
        { id: 'hara-bhara-kebab', name: 'Hara Bhara Kebab', veg: true, note: 'Crisp, nutty' },
        { id: 'amritsari-fish', name: 'Amritsari Fish Tikka', veg: false, note: 'Ajwain, tangy' },
      ],
    },
  },
  {
    left: {
      type: 'photo',
      label: '02 • Curries & Dal',
      image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80',
    },
    right: {
      title: 'CURRIES & DAL',
      kanji: 'करी और दाल',
      subtitle: '24-hour slow-simmered gravies',
      items: [
        { id: 'butter-chicken', name: 'Butter Chicken', veg: false, note: 'Velvety makhani' },
        { id: 'paneer-butter-masala', name: 'Paneer Butter Masala', veg: true, note: 'Rich tomato-cashew' },
        { id: 'dal-makhani', name: 'Dal Makhani', veg: true, note: '24h black urad' },
        { id: 'mutton-rogan-josh', name: 'Mutton Rogan Josh', veg: false, note: 'Kashmiri spice' },
      ],
    },
  },
  {
    left: {
      type: 'photo',
      label: '03 • Tandoor & Breads',
      image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
    },
    right: {
      title: 'TANDOOR & BREADS',
      kanji: 'तंदूर',
      subtitle: 'Hand-stretched & blistered',
      items: [
        { id: 'garlic-naan', name: 'Butter Garlic Naan', veg: true, note: 'Roasted garlic' },
        { id: 'laccha-paratha', name: 'Lachha Paratha', veg: true, note: 'Flaky, layered' },
      ],
    },
  },
  {
    left: {
      type: 'photo',
      label: '04 • Rice & Biryani',
      image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80',
    },
    right: {
      title: 'RICE & BIRYANI',
      kanji: 'बिरयानी',
      subtitle: 'Aged basmati sealed on dum',
      items: [
        { id: 'hyderabadi-biryani', name: 'Hyderabadi Chicken Biryani', veg: false, note: 'Saffron & mint' },
        { id: 'subz-biryani', name: 'Subz Dum Biryani', veg: true, note: 'Fragrant & spiced' },
        { id: 'jeera-rice', name: 'Jeera Basmati', veg: true, note: 'Roasted cumin' },
      ],
    },
  },
  {
    left: {
      type: 'photo',
      label: '05 • Desserts & Coolers',
      image: 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=600&q=80',
    },
    right: {
      title: 'DESSERTS & COOLERS',
      kanji: 'मिठाई और पेय',
      subtitle: 'Chilled lassi & warm mithai',
      items: [
        { id: 'gulab-jamun', name: 'Gulab Jamun', veg: true, note: 'Cardamom syrup' },
        { id: 'rasmalai', name: 'Shahi Rasmalai', veg: true, note: 'Saffron & pistachio' },
        { id: 'mango-lassi', name: 'Mango Lassi', veg: true, note: 'Alphonso & dahi' },
        { id: 'masala-chaas', name: 'Masala Chaas', veg: true, note: 'Mint & jeera' },
      ],
    },
  },
  {
    left: {
      type: 'story',
      kanji: 'दावत',
      title: 'THE ROYAL THALI EXPERIENCE',
      body: 'Order as many rounds as you like. Every batch goes straight to our live kitchen with a 60-second grace window.',
      image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=500&q=80',
    },
    right: {
      type: 'closing',
      kanji: 'धन्यवाद',
      note: 'Thank you for dining at Tikka House. May your table always be warm.',
    },
  },
];

export function MenuBook({ menu, readOnly = false, onQuickAdd, onOpenDetail }) {
  const [isOpen, setIsOpen] = useState(false);
  const [spreadIdx, setSpreadIdx] = useState(0);

  const spread = SPREADS[spreadIdx];

  return (
    <section id="menu-book" className="relative w-full bg-[#FBF8F4] px-4 sm:px-8 py-16 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-10 opacity-[0.05] font-devanagari text-[160px] text-[#981122] select-none">
        <span>रसोई</span>
        <span>मसाला</span>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center">
        <span className="text-xs font-bold tracking-[0.25em] text-[#981122] uppercase">
          THE MENU
        </span>
        <h2 className="font-display text-4xl sm:text-6xl text-[#981122] uppercase tracking-tight mt-1 mb-10">
          OPEN THE BOOK
        </h2>

        <div style={{ perspective: '2000px' }} className="w-full flex justify-center">
          {!isOpen ? (
            <motion.button
              type="button"
              whileHover={{ rotateY: -8, scale: 1.02 }}
              onClick={() => setIsOpen(true)}
              className="w-[290px] sm:w-[340px] h-[420px] rounded-r-2xl rounded-l-md bg-[#160808] border-2 border-[#C99035] p-6 shadow-[0_28px_60px_rgba(0,0,0,0.4)] flex flex-col items-center justify-between text-center cursor-pointer relative"
            >
              <div className="w-full h-full border border-[#C99035]/50 rounded-lg p-6 flex flex-col items-center justify-between">
                <span className="text-[#C99035] text-xs tracking-[0.3em] uppercase">
                  ✦ Royal Tandoor ✦
                </span>
                <div>
                  <h3 className="font-display text-5xl text-[#F1B434] tracking-wider">
                    TIKKA HOUSE
                  </h3>
                  <p className="font-script text-3xl text-[#FBF8F4] mt-2">The Menu</p>
                </div>
                <span className="inline-flex items-center gap-2 text-xs text-[#C99035] uppercase tracking-widest">
                  <BookOpen className="w-4 h-4" />
                  Tap to Open
                </span>
              </div>
            </motion.button>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={spreadIdx}
                initial={{ opacity: 0, rotateY: 18 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: -18 }}
                transition={{ duration: 0.35 }}
                className="w-full max-w-4xl rounded-2xl bg-[#FFFDF9] border-2 border-[#5E3824] shadow-[0_28px_60px_rgba(0,0,0,0.3)] grid grid-cols-1 md:grid-cols-2 overflow-hidden relative"
              >
                <div className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-transparent via-black/10 to-transparent z-10" />

                {/* Left Page */}
                <div className="p-6 sm:p-8 border-b md:border-b-0 md:border-r border-stone-200 flex flex-col justify-between min-h-[340px]">
                  {spread.left.type === 'story' ? (
                    <>
                      <div>
                        <span className="font-devanagari text-3xl text-[#981122]/30">
                          {spread.left.kanji}
                        </span>
                        <h3 className="font-display text-3xl text-[#981122] mt-2">
                          {spread.left.title}
                        </h3>
                        <p className="text-sm text-stone-600 mt-3 leading-relaxed">
                          {spread.left.body}
                        </p>
                      </div>
                      <div className="h-32 rounded-xl overflow-hidden mt-4">
                        <WokImg src={spread.left.image} alt={spread.left.title} className="w-full h-full" />
                      </div>
                    </>
                  ) : (
                    <div className="relative w-full h-full min-h-[280px] rounded-xl overflow-hidden">
                      <WokImg src={spread.left.image} alt={spread.left.label} className="w-full h-full" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <span className="absolute bottom-4 left-4 font-display text-2xl text-white">
                        {spread.left.label}
                      </span>
                    </div>
                  )}
                </div>

                {/* Right Page (Zero Prices) */}
                <div className="p-6 sm:p-8 flex flex-col justify-between min-h-[340px]">
                  {spread.right.type === 'closing' ? (
                    <div className="flex flex-col items-center justify-center h-full text-center gap-4">
                      <span className="font-devanagari text-6xl text-[#981122]/25">
                        {spread.right.kanji}
                      </span>
                      <p className="font-script text-2xl text-stone-700 max-w-xs">
                        {spread.right.note}
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        className="mt-2 px-4 py-2 rounded-full border border-[#981122] text-[#981122] text-xs font-bold uppercase cursor-pointer"
                      >
                        Close Book
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-baseline justify-between border-b-2 border-[#981122] pb-2">
                        <h3 className="font-display text-3xl text-[#981122]">
                          {spread.right.title}
                        </h3>
                        <span className="font-devanagari text-xl text-[#981122]/50">
                          {spread.right.kanji}
                        </span>
                      </div>
                      <p className="text-xs italic text-stone-500 mt-2">
                        {spread.right.subtitle}
                      </p>
                      <ul className="mt-5 space-y-3">
                        {spread.right.items.map((item) => {
                          const dishObj = menu?.find((m) => m.id === item.id);
                          return (
                            <li
                              key={item.name}
                              className="flex items-center justify-between text-sm border-b border-dashed border-stone-200 pb-2 gap-2"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`w-3 h-3 rounded-sm border flex items-center justify-center shrink-0 ${
                                    item.veg ? 'border-emerald-700' : 'border-red-700'
                                  }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      item.veg ? 'bg-emerald-700' : 'bg-red-700'
                                    }`}
                                  />
                                </span>
                                <div className="truncate">
                                  <span className="font-semibold text-stone-800">{item.name}</span>
                                  <span className="text-xs text-stone-400 ml-2">{item.note}</span>
                                </div>
                              </div>
                              {dishObj && !readOnly && (
                                <button
                                  type="button"
                                  disabled={!dishObj.in_stock}
                                  onClick={() => onQuickAdd?.(dishObj)}
                                  className="px-2.5 py-1 rounded-full bg-[#981122] text-white text-[11px] font-bold flex items-center gap-1 shrink-0 disabled:opacity-40 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" /> Add
                                </button>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {isOpen && (
          <div className="mt-6 flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSpreadIdx((i) => Math.max(0, i - 1))}
              disabled={spreadIdx === 0}
              className="w-10 h-10 rounded-full bg-white border border-stone-300 flex items-center justify-center disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              {SPREADS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSpreadIdx(i)}
                  className={`w-2.5 h-2.5 rounded-full transition cursor-pointer ${
                    i === spreadIdx ? 'bg-[#981122] scale-125' : 'bg-stone-300'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSpreadIdx((i) => Math.min(SPREADS.length - 1, i + 1))}
              disabled={spreadIdx === SPREADS.length - 1}
              className="w-10 h-10 rounded-full bg-white border border-stone-300 flex items-center justify-center disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
