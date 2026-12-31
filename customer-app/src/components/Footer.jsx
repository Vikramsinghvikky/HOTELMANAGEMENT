import React from 'react';
import { TickerRibbon } from './TickerRibbon';

export function Footer() {
  const googleReviewUrl =
    import.meta.env.VITE_GOOGLE_REVIEW_URL || 'https://g.page/r/tikka-house-review';

  return (
    <footer className="w-full bg-[#981122] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-14 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-white/20">
          <h2 className="font-display text-5xl sm:text-6xl leading-[0.95] uppercase">
            Let&apos;s <br />
            Feast Together <br />
            Tonight.
          </h2>

          <div className="flex items-center gap-4">
            <span className="font-display text-4xl tracking-wider">TIKKA HOUSE</span>
            <span className="font-devanagari text-3xl text-[#F1B434]">स्वागत</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10 text-xs">
          <div className="flex flex-col gap-2">
            <span className="font-bold tracking-[0.2em] text-[#F1B434] uppercase mb-1">
              EXPLORE
            </span>
            <a href="#hero" className="text-white/85 hover:text-white">Signatures</a>
            <a href="#set-table" className="text-white/85 hover:text-white">Set Your Table</a>
            <a href="#menu-book" className="text-white/85 hover:text-white">Menu Book</a>
            <a href="#specials" className="text-white/85 hover:text-white">Specials</a>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-bold tracking-[0.2em] text-[#F1B434] uppercase mb-1">
              TABLE SERVICES
            </span>
            <a href="#table-services" className="text-white/85 hover:text-white">Call a Waiter</a>
            <a href="#table-services" className="text-white/85 hover:text-white">Free WiFi</a>
            <a href="#set-table" className="text-white/85 hover:text-white">Live KOT Tracker</a>
            <a
              href={googleReviewUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[#F1B434] hover:underline font-semibold"
            >
              Review us on Google
            </a>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-bold tracking-[0.2em] text-[#F1B434] uppercase mb-1">
              FIND US
            </span>
            <span className="text-white/85">Tikka House Flagship</span>
            <span className="text-white/85">Open 7 days</span>
            <span className="text-white/85">hello@tikkahouse.example</span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-bold tracking-[0.2em] text-[#F1B434] uppercase mb-1">
              KITCHEN HOURS
            </span>
            <span className="text-white/85">Mon – Thu: 12 PM – 11 PM</span>
            <span className="text-white/85">Fri – Sun: 12 PM – 1 AM</span>
            <span className="text-white/85">Live Tandoor nightly</span>
          </div>
        </div>

        <div className="pt-6 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/70">
          <span>© 2026 Tikka House. All rights reserved.</span>
          <span>INDIAN KITCHEN & TANDOOR</span>
        </div>
      </div>

      <TickerRibbon
        text="TANDOOR HOT • FRESH NAAN • ROYAL SPICE • LIVE KITCHEN •"
        variant="cream"
      />
    </footer>
  );
}
