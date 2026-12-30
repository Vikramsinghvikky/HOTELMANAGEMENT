import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, KeyRound, User, ShieldCheck, Navigation, Ticket } from 'lucide-react';
import {
  RESTAURANT_COORDS,
  MAX_ALLOWED_DISTANCE_METERS,
  VALID_TABLE_PIN,
  haversineDistanceMeters,
} from '../utils/haversine';

export function TablePass({ tableNumber = 4, onVerified }) {
  const [name, setName] = useState('Vikram');
  const [pin, setPin] = useState('');
  const [simulateInside, setSimulateInside] = useState(false);
  const [geoStatus, setGeoStatus] = useState(null);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [isStamped, setIsStamped] = useState(false);

  const handleCheckLocation = () => {
    setError('');
    if (simulateInside) {
      setGeoStatus({
        ok: true,
        distance: 12,
        message: 'Simulated GPS: 12m from Tikka House (Inside Dining Hall)',
      });
      return;
    }

    if (!navigator.geolocation) {
      setGeoStatus({
        ok: false,
        message: 'Geolocation not supported. Use Table PIN or Dev Toggle.',
      });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const dist = haversineDistanceMeters(
          pos.coords.latitude,
          pos.coords.longitude,
          RESTAURANT_COORDS.lat,
          RESTAURANT_COORDS.lng
        );
        if (dist <= MAX_ALLOWED_DISTANCE_METERS) {
          setGeoStatus({
            ok: true,
            distance: dist,
            message: `Verified GPS: ${dist}m from ${RESTAURANT_COORDS.name}`,
          });
        } else {
          setGeoStatus({
            ok: false,
            distance: dist,
            message: `You are ${dist.toLocaleString()}m away. Enter PIN (${VALID_TABLE_PIN}) or enable Dev Toggle.`,
          });
        }
      },
      () => {
        setLocating(false);
        setGeoStatus({
          ok: false,
          message: `Location permission denied. Enter PIN (${VALID_TABLE_PIN}) or enable Dev Toggle.`,
        });
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    setError('');
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter your name for the shared table cart.');
      return;
    }

    const pinValid = pin.trim() === VALID_TABLE_PIN;
    const geoValid = simulateInside || geoStatus?.ok;

    if (!geoValid && !pinValid) {
      setError(`Verify your GPS location or enter the 4-digit Table PIN (${VALID_TABLE_PIN}).`);
      return;
    }

    setIsStamped(true);
    setTimeout(() => {
      onVerified(trimmedName);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0d6f79]/45 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.94, rotate: -1 }}
        animate={
          isStamped
            ? { opacity: 0, y: -70, scale: 0.9, rotate: -4 }
            : { opacity: 1, y: 0, scale: 1, rotate: 0 }
        }
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md rounded-2xl bg-[#fff8e7] text-[#1f1a17] border-4 border-[#1f1a17] shadow-[8px_8px_0_#1f1a17,0_25px_50px_rgba(0,0,0,0.4)] overflow-hidden"
      >
        {/* Retro Train / Cinema Ticket Header */}
        <div className="bg-[#d63826] px-6 py-4 flex items-center justify-between border-b-4 border-[#1f1a17] text-white">
          <div>
            <p className="text-[10px] font-mono-num uppercase tracking-[0.25em] text-[#f5b82e] font-bold flex items-center gap-1.5">
              <Ticket className="w-3.5 h-3.5" />
              SMARTDINE • ADMIT ONE
            </p>
            <h1 className="text-2xl font-serif-display font-bold tracking-tight">
              TABLE PASS #{tableNumber}
            </h1>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#f5b82e] border-2 border-[#1f1a17] flex items-center justify-center text-[#1f1a17] font-mono-num font-extrabold text-lg shadow-[2px_2px_0_#1f1a17]">
            #{tableNumber}
          </div>
        </div>

        {/* Perforated Ticket Divider */}
        <div className="relative h-4 bg-[#f5b82e]/30 border-b-2 border-dashed border-[#1f1a17]/40 flex items-center justify-between">
          <span className="w-4 h-4 rounded-full bg-[#18b5c4] border-r-2 border-[#1f1a17] -ml-2" />
          <span className="text-[9px] font-mono-num uppercase tracking-[0.3em] text-stone-600 font-bold">
            ANTI-PRANK CHECK-IN
          </span>
          <span className="w-4 h-4 rounded-full bg-[#18b5c4] border-l-2 border-[#1f1a17] -mr-2" />
        </div>

        {/* Ticket Body */}
        <form onSubmit={handleVerifySubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-stone-700 mb-1">
              Diner Name (Group Cart)
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-stone-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Vikram"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border-2 border-[#1f1a17] text-stone-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#f5b82e]"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#f5b82e]/20 border-2 border-[#1f1a17] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#d63826]" />
                GPS Check-In
              </span>
              <label className="flex items-center gap-1.5 text-xs font-bold text-stone-800 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simulateInside}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setSimulateInside(checked);
                    if (checked) {
                      setGeoStatus({
                        ok: true,
                        distance: 12,
                        message: 'Simulated GPS: 12m from Tikka House (Dev Mode)',
                      });
                    } else {
                      setGeoStatus(null);
                    }
                  }}
                  className="accent-[#d63826] rounded"
                />
                Simulate Inside Hotel (Dev)
              </label>
            </div>

            <button
              type="button"
              onClick={handleCheckLocation}
              disabled={locating}
              className="w-full py-2 px-3 rounded-lg bg-[#1f1a17] hover:bg-stone-800 active:translate-y-0.5 text-[#f5b82e] text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              {locating ? 'Checking GPS...' : 'Verify My Table Location'}
            </button>

            {geoStatus && (
              <p
                className={`text-xs font-bold px-2.5 py-1.5 rounded-md border ${
                  geoStatus.ok
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                    : 'bg-amber-100 text-amber-950 border-amber-500'
                }`}
              >
                {geoStatus.message}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-extrabold uppercase tracking-wider text-stone-700">
                Fallback 4-Digit Table PIN
              </label>
              <span className="text-[11px] font-mono-num font-bold text-[#d63826]">
                PIN: {VALID_TABLE_PIN}
              </span>
            </div>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-stone-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="4821"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border-2 border-[#1f1a17] text-stone-900 font-mono-num tracking-[0.35em] font-extrabold focus:outline-none focus:ring-2 focus:ring-[#f5b82e]"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-bold text-red-800 bg-red-100 border-2 border-red-500 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#d63826] hover:bg-[#e04330] active:translate-y-1 text-white font-extrabold uppercase tracking-wider border-2 border-[#1f1a17] shadow-[0_5px_0_#1f1a17] transition cursor-pointer"
          >
            Stamp & Enter Buffet →
          </button>
        </form>

        {/* VERIFIED RUBBER STAMP */}
        <AnimatePresence>
          {isStamped && (
            <motion.div
              initial={{ opacity: 0, scale: 2.3, rotate: -20 }}
              animate={{ opacity: 1, scale: 1, rotate: -8 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className="absolute inset-0 bg-emerald-950/30 backdrop-blur-[1px] flex items-center justify-center pointer-events-none"
            >
              <div className="border-4 border-emerald-700 bg-emerald-50/95 text-emerald-800 px-6 py-3 rounded-xl shadow-2xl flex items-center gap-2.5">
                <ShieldCheck className="w-7 h-7 text-emerald-700" />
                <span className="font-mono-num font-extrabold text-lg tracking-wider">
                  VERIFIED — TABLE #{tableNumber}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
