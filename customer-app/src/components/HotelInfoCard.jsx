import React, { useState } from 'react';
import { Bell, Wifi, Copy, Check, Clock, MapPin, ExternalLink } from 'lucide-react';
import { WokImg } from './WokImg';

export function HotelInfoCard({ tableNumber, waiterNotified, onCallWaiter }) {
  const [wifiCopied, setWifiCopied] = useState(false);
  const googleReviewUrl =
    import.meta.env.VITE_GOOGLE_REVIEW_URL || 'https://g.page/r/tikka-house-review';

  return (
    <section id="table-services" className="w-full bg-[#FBF8F4] px-4 sm:px-8 py-14">
      <div
        className="max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-2xl border border-[#C99035]/30"
        style={{
          background: 'linear-gradient(180deg, #1D0B0A 0%, #120606 100%)',
        }}
      >
        <div className="relative h-44 sm:h-52 overflow-hidden">
          <WokImg
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"
            alt="Tikka House Ambience"
            className="w-full h-full opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1D0B0A] via-[#1D0B0A]/40 to-transparent" />
          <h2 className="absolute bottom-4 left-6 sm:left-10 font-display text-4xl sm:text-6xl text-white uppercase">
            ABOUT TIKKA HOUSE<span className="text-[#981122]">.</span>
          </h2>
        </div>

        <div className="p-6 sm:p-10 flex flex-col gap-6 text-white">
          <p className="text-sm text-white/85 leading-relaxed">
            Rooted in classic North Indian tandoor craft and slow-simmered copper handis, Tikka House brings together Pure Veg and Non-Veg kitchens with freshly ground spices and warm hospitality.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#F1B434] shrink-0" />
              <div>
                <span className="font-bold uppercase tracking-wider text-[#F1B434] block">
                  Kitchen Hours
                </span>
                <span className="text-white/80 block mt-1">Mon – Thu: 12 PM – 11 PM</span>
                <span className="text-white/80 block">Fri – Sun: 12 PM – 1 AM</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#F1B434] shrink-0" />
              <div>
                <span className="font-bold uppercase tracking-wider text-[#F1B434] block">
                  Address & Highlights
                </span>
                <span className="text-white/80 block mt-1">
                  Tikka House Flagship • Family Tables • Live Tandoor
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={onCallWaiter}
              className="py-3.5 px-5 rounded-2xl bg-[#F1B434] hover:brightness-110 text-[#1A0A0A] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {waiterNotified ? `Waiter notified · Table #${tableNumber} ✓` : 'CALL A WAITER'}
            </button>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/15 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Wifi className="w-5 h-5 text-[#F1B434]" />
                <div className="text-xs">
                  <span className="block text-white/60">WiFi: TikkaHouse_Guest</span>
                  <span className="font-bold text-white">Pass: Welcome2Table</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText('Welcome2Table').catch(() => {});
                  setWifiCopied(true);
                  setTimeout(() => setWifiCopied(false), 2000);
                }}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                {wifiCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {wifiCopied ? 'Copied ✓' : 'Copy'}
              </button>
            </div>
          </div>

          <a
            href={googleReviewUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold text-[#F1B434] hover:underline flex items-center gap-1.5 w-fit"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Review us on Google
          </a>
        </div>
      </div>
    </section>
  );
}
