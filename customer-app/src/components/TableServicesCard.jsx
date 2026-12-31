import React, { useState } from 'react';
import { Bell, Wifi, Copy, Check, MapPin, ShieldCheck, BellRing } from 'lucide-react';
import { WokImg } from './WokImg';
import {
  RESTAURANT_COORDS,
  VALID_TABLE_PIN,
  haversineDistanceMeters,
} from '../utils/haversine';
import { api } from '../services/api';

export function TableServicesCard({
  tableNumber,
  verified,
  currentUser,
  members,
  totalDishCount,
  latestStatus,
  waiterNotified,
  billRequested,
  onVerified,
  onCallWaiter,
  onRequestBill,
}) {
  const [guestName, setGuestName] = useState(currentUser || 'Vikram');
  const [pin, setPin] = useState('');
  const [gpsStatus, setGpsStatus] = useState(null);
  const [error, setError] = useState('');
  const [wifiCopied, setWifiCopied] = useState(false);

  const handleCheckGps = () => {
    setError('');
    if (!navigator.geolocation) {
      setGpsStatus({ ok: false, msg: 'Outside Radius — Enter 4-Digit Table PIN' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = haversineDistanceMeters(
          pos.coords.latitude,
          pos.coords.longitude,
          RESTAURANT_COORDS.lat,
          RESTAURANT_COORDS.lng
        );
        if (dist <= 75) {
          setGpsStatus({ ok: true, msg: `Inside Restaurant Zone ✓ (${dist}m)` });
        } else {
          setGpsStatus({ ok: false, msg: `Outside Radius (${dist}m) — Enter 4-Digit Table PIN` });
        }
      },
      () => {
        setGpsStatus({ ok: false, msg: 'Outside Radius — Enter 4-Digit Table PIN' });
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    const trimmed = guestName.trim();
    if (!trimmed) {
      setError('Please enter your name.');
      return;
    }
    if (!gpsStatus?.ok && pin.trim() !== VALID_TABLE_PIN) {
      setError(`Verify GPS or enter 4-digit PIN (${VALID_TABLE_PIN}).`);
      return;
    }
    try {
      const res = await api.verifyTable(tableNumber, {
        pin: pin.trim() || VALID_TABLE_PIN,
      });
      if (res?.active_session_token) {
        sessionStorage.setItem(`smartdine_session_${tableNumber}`, res.active_session_token);
      }
    } catch {
      sessionStorage.setItem(`smartdine_session_${tableNumber}`, `demo-session-${tableNumber}`);
    }
    onVerified?.(trimmed);
  };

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
            alt="Tikka House Dining"
            className="w-full h-full opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1D0B0A] via-[#1D0B0A]/40 to-transparent" />
          <h2 className="absolute bottom-4 left-6 sm:left-10 font-display text-4xl sm:text-6xl text-white uppercase">
            TABLE #{tableNumber} • LIVE<span className="text-[#981122]">.</span>
          </h2>
        </div>

        <div className="p-6 sm:p-10 flex flex-col gap-6 text-white">
          {/* Location & PIN Verification */}
          {!verified ? (
            <form onSubmit={handleVerify} className="p-4 rounded-2xl bg-white/5 border border-[#C99035]/40 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#F1B434] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  Table Check-In (13.927189, 75.580430)
                </span>
                <button
                  type="button"
                  onClick={handleCheckGps}
                  className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                >
                  Check GPS
                </button>
              </div>

              {gpsStatus && (
                <p className={`text-xs font-semibold ${gpsStatus.ok ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {gpsStatus.msg}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Your Name (e.g. Vikram)"
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:border-[#C99035] focus:outline-none text-sm"
                />
                <input
                  type="text"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  placeholder={`4-Digit PIN (${VALID_TABLE_PIN})`}
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:border-[#C99035] focus:outline-none text-sm tracking-widest"
                />
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#F1B434] text-[#1A0A0A] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                VERIFY TABLE
              </button>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40">
              <span className="text-xs font-bold text-emerald-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                Table #{tableNumber} Verified • Active Session
              </span>
              <div className="flex flex-wrap gap-1.5">
                {members.map((m) => (
                  <span
                    key={m}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      m === currentUser
                        ? 'bg-[#F1B434] text-[#1A0A0A]'
                        : 'bg-white/10 text-white'
                    }`}
                  >
                    {m === currentUser ? `${m} (You)` : m}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions Row: Call a Waiter + Free WiFi */}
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

          {/* Synced Active KOT Strip (Zero Prices) */}
          <div className="p-4 rounded-xl bg-[#F1B434]/15 border border-[#F1B434]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#F1B434] block">
                Active Kitchen Ticket (KOT)
              </span>
              <span className="text-xs text-white/80">
                {totalDishCount} dishes • Stage: {latestStatus || 'Ready to Order'}
              </span>
            </div>
            <button
              type="button"
              disabled={totalDishCount === 0 || billRequested}
              onClick={onRequestBill}
              className="px-4 py-2 rounded-full bg-[#981122] hover:brightness-110 disabled:opacity-45 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <BellRing className="w-3.5 h-3.5" />
              {billRequested ? 'Bill Requested ✓' : 'REQUEST FINAL BILL FROM WAITER'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
