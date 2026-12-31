import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, KeyRound, User, ShieldCheck, Navigation, Ticket } from 'lucide-react';
import {
  RESTAURANT_COORDS,
  MAX_ALLOWED_DISTANCE_METERS,
  VALID_TABLE_PIN,
  haversineDistanceMeters,
} from '../utils/haversine';
import { api } from '../services/api';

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

  const handleVerifySubmit = async (e) => {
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

    try {
      const res = await api.verifyTable(tableNumber, {
        pin: pin.trim() || VALID_TABLE_PIN,
      });
      if (res?.active_session_token) {
        sessionStorage.setItem(`smartdine_session_${tableNumber}`, res.active_session_token);
      }
    } catch {
      // Fallback for offline demo mode
      sessionStorage.setItem(`smartdine_session_${tableNumber}`, `demo-session-${tableNumber}`);
    }

    setIsStamped(true);
    setTimeout(() => {
      onVerified(trimmedName);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/45 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.94, rotate: -1 }}
        animate={
          isStamped
            ? {
                opacity: [1, 1, 0],
                y: [0, -4, 4, -2, -70],
                x: [0, -6, 6, -3, 0],
                scale: [1, 1.02, 1, 1, 0.9],
                rotate: [0, -1, 1, 0, -4],
              }
            : { opacity: 1, y: 0, x: 0, scale: 1, rotate: 0 }
        }
        transition={{ duration: isStamped ? 0.85 : 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md rounded-2xl bg-[#fff8e7] text-[#1f1a17] border-2 border-white/40 shadow-[0_24px_48px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.6)] overflow-hidden"
      >
        {/* Retro Ticket Header */}
        <div className="bg-[#d63826] p-6 flex items-center justify-between border-b border-black/20 text-white">
          <div className="flex flex-col gap-2">
            <p className="text-[12px] leading-[16px] font-medium font-mono-num uppercase tracking-widest text-[#f5b82e] flex items-center gap-2">
              <Ticket className="w-4 h-4" />
              SMARTDINE • ADMIT ONE
            </p>
            <h2 className="text-[20px] leading-[24px] font-bold font-display">
              TABLE PASS #{tableNumber}
            </h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#f5b82e] border-2 border-[#1f1a17] flex items-center justify-center text-[#1f1a17] font-mono-num text-[14px] leading-[20px] font-medium">
            #{tableNumber}
          </div>
        </div>

        {/* Ticket Body */}
        <form onSubmit={handleVerifySubmit} className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-[12px] leading-[16px] font-medium uppercase tracking-wider text-stone-700">
              Diner Name (Group Cart)
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-stone-500 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Vikram"
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-stone-300 text-stone-900 text-[14px] leading-[20px] font-medium focus:outline-none focus:ring-2 focus:ring-[#f5b82e]"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#f5b82e]/20 border border-[#f5b82e]/50 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] leading-[16px] font-medium uppercase tracking-wider text-stone-800 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#d63826]" />
                GPS Check-In
              </span>
              <label className="flex items-center gap-2 text-[12px] leading-[16px] font-medium text-stone-800 cursor-pointer select-none">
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
              className="w-full py-2 px-4 rounded-xl bg-[#1f1a17] hover:bg-stone-800 active:translate-y-0.5 text-[#f5b82e] text-[14px] leading-[20px] font-medium flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Navigation className="w-4 h-4" />
              {locating ? 'Checking GPS...' : 'Verify My Table Location'}
            </button>

            {geoStatus && (
              <p
                className={`text-[12px] leading-[16px] font-medium px-2 py-2 rounded-lg border ${
                  geoStatus.ok
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                    : 'bg-amber-100 text-amber-950 border-amber-400'
                }`}
              >
                {geoStatus.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-[12px] leading-[16px] font-medium uppercase tracking-wider text-stone-700">
                Fallback 4-Digit Table PIN
              </label>
              <span className="text-[12px] leading-[16px] font-medium font-mono-num text-[#d63826]">
                PIN: {VALID_TABLE_PIN}
              </span>
            </div>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-stone-500 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="4821"
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-stone-300 text-stone-900 text-[14px] leading-[20px] font-medium font-mono-num tracking-widest focus:outline-none focus:ring-2 focus:ring-[#f5b82e]"
              />
            </div>
          </div>

          {error && (
            <p className="text-[12px] leading-[16px] font-medium text-red-800 bg-red-100 border border-red-400 rounded-xl px-4 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-2 px-4 rounded-xl bg-[#d63826] hover:bg-[#e04330] active:translate-y-1 text-white text-[14px] leading-[20px] font-medium shadow-[0_5px_0_rgba(0,0,0,0.35)] transition cursor-pointer"
          >
            Stamp & Enter Buffet →
          </button>
        </form>

        {/* VERIFIED RUBBER STAMP */}
        <AnimatePresence>
          {isStamped && (
            <motion.div
              initial={{ opacity: 0, scale: 2.5, rotate: -22 }}
              animate={{ opacity: 1, scale: 1, rotate: -8 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 18 }}
              className="absolute inset-0 bg-emerald-950/30 backdrop-blur-[1px] flex items-center justify-center pointer-events-none"
            >
              <div className="border-4 border-emerald-700 bg-emerald-50/95 text-emerald-800 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-emerald-700" />
                <span className="font-mono-num text-[20px] leading-[24px] font-bold tracking-wider">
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
