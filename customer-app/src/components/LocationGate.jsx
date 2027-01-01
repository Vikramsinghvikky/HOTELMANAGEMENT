import React, { useEffect, useState } from 'react';
import { MapPin, RefreshCw, KeyRound, User, ShieldCheck, ShieldAlert, Navigation, Copy, Check } from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';
import { useDiet } from '../context/DietContext';
import { LANGUAGES } from '../i18n/translations';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useAccurateLocation } from '../hooks/useAccurateLocation';

const HOTEL_LAT = 13.926911;
const HOTEL_LNG = 75.580395;

function haversineMeters(lat1, lon1, lat2, lon2) {
  const r = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatReadableDistance(meters) {
  if (meters == null) return '';
  if (meters < 1000) return `~${Math.round(meters)}m`;
  return `~${(meters / 1000).toFixed(1)} km`;
}

export function LocationGate({ tableNumber, qrId, onVerified }) {
  const { lang, setLang, t } = useLanguage();
  const { dietMode, setDietMode } = useDiet();
  const {
    status: gpsStatus,
    bestSample,
    sampleCount,
    permissionState,
    isSecureContext,
    requestLocation,
  } = useAccurateLocation();
  const [guestName, setGuestName] = useState('Vikram');
  const [pin, setPin] = useState('');
  const [showPinInput, setShowPinInput] = useState(false);
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [status, setStatus] = useState('IDLE'); // 'IDLE' | 'CHECKING' | 'OUTSIDE' | 'DENIED' | 'VPN_BLOCKED' | 'WEAK_GPS' | 'VERIFIED'
  const [distance, setDistance] = useState(null);
  const [error, setError] = useState('');
  const [hotelPin, setHotelPin] = useState({ lat: HOTEL_LAT, lng: HOTEL_LNG });
  const [countdownSec, setCountdownSec] = useState(6);
  const [debugStep, setDebugStep] = useState('IDLE');

  const showGpsDebug = import.meta.env.DEV && import.meta.env.VITE_SHOW_GPS_DEBUG === 'true';

  useEffect(() => {
    api
      .getHotelLocation()
      .then((loc) => {
        if (loc?.lat != null && loc?.lng != null) {
          setHotelPin({ lat: Number(loc.lat), lng: Number(loc.lng) });
        }
      })
      .catch(() => {});
  }, []);

  const isInAppBrowser =
    typeof navigator !== 'undefined' &&
    /GSA|GoogleApp|FBAN|FBAV|Instagram|Line|MicroMessenger|wv/i.test(navigator.userAgent || '');

  // On mount: ONLY validate existing sessionStorage token; NEVER auto-trigger geolocation
  useEffect(() => {
    const existingToken = sessionStorage.getItem(`table_${tableNumber}_token`);
    if (!existingToken) return;
    api
      .checkSession(tableNumber, existingToken)
      .then((res) => {
        if (res?.valid) {
          setStatus('VERIFIED');
          onVerified(guestName.trim() || 'Guest');
        }
      })
      .catch(() => {
        sessionStorage.removeItem(`table_${tableNumber}_token`);
      });
  }, [tableNumber]);

  useEffect(() => {
    if (status !== 'CHECKING') return;
    setCountdownSec(6);
    const id = setInterval(() => {
      setCountdownSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [status]);

  const verifyWithCoords = async (gps) => {
    setDebugStep('CALLING_API');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await api.verifyTable(
        tableNumber,
        {
          lat: gps.lat,
          lng: gps.lng,
          accuracy: gps.accuracy,
          samples: gps.samples,
          client_timezone: gps.client_timezone || 'Asia/Kolkata',
          guest_name: guestName.trim() || 'Guest',
          qr_id: qrId || undefined,
        },
        { signal: controller.signal }
      );
      if (res?.active_session_token) {
        setDebugStep('API_200');
        sessionStorage.setItem(`table_${tableNumber}_token`, res.active_session_token);
        if (qrId) sessionStorage.setItem(`active_qr_id`, qrId);
        setDistance(res.distance_meters);
        setStatus('VERIFIED');
        setTimeout(() => {
          onVerified(guestName.trim() || 'Guest');
        }, 650);
      } else {
        setDebugStep('API_ERROR: missing token');
        setStatus('OUTSIDE');
        setError('Verification did not return a session token. Please retry.');
      }
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const handleVerifyError = (err) => {
    if (err?.name === 'AbortError') {
      setDebugStep('API_TIMEOUT');
      setStatus('WEAK_GPS');
      setError('Server verification timed out. Please check your connection and retry.');
      return;
    }
    if (err && typeof err.code === 'number') {
      setDebugStep(`GPS_${err.mapped || 'ERROR'}`);
      if (err.mapped === 'UNAVAILABLE' || err.mapped === 'TIMEOUT') {
        setStatus('WEAK_GPS');
        setError(
          err.mapped === 'UNAVAILABLE'
            ? 'Device GPS / Location Services appear off. Turn on High Accuracy GPS and retry.'
            : 'GPS timed out indoors. Step closer to a window or entrance and retry.'
        );
      } else {
        setStatus('DENIED');
      }
      return;
    }
    const errDetail = err?.detail || err;
    const errCode = errDetail?.error_code || 'OUTSIDE';
    const errMsg = errDetail?.detail || err?.message || 'Outside restaurant radius';
    setDebugStep(
      err?.status === 403
        ? `API_403 (${errCode}) — ${errMsg}`
        : `API_ERROR (${err?.status || 'ERR'}): ${errMsg}`
    );
    if (
      errCode === 'VPN_DETECTED' ||
      errCode === 'GPS_SPOOF_SUSPECTED' ||
      errDetail?.allow_pin_fallback === false
    ) {
      setStatus('VPN_BLOCKED');
      setError(errMsg);
    } else if (errCode === 'WEAK_GPS') {
      setStatus('WEAK_GPS');
      if (errDetail?.distance_meters != null) setDistance(errDetail.distance_meters);
      const acc = errDetail?.accuracy_meters;
      if (acc != null && acc >= 1000) {
        setError(
          `Coarse IP / Approximate Location detected (±${Math.round(acc)}m). Enable Precise Location on your phone or disable VPN and retry.`
        );
      } else {
        setError(errMsg);
      }
    } else {
      setStatus('OUTSIDE');
      if (errDetail?.distance_meters != null) setDistance(errDetail.distance_meters);
      setError(errMsg || t('outsideArea'));
    }
  };

  const attemptGpsVerify = () => {
    // Synchronously call requestLocation() first to preserve browser user-gesture context
    const gpsPromise = requestLocation();
    setStatus('CHECKING');
    setDebugStep('WATCHING_GPS');
    setError('');

    gpsPromise.then(verifyWithCoords).catch(handleVerifyError);
  };

  const runDevSimulate = (isInside) => {
    const baseLat = isInside ? hotelPin.lat : hotelPin.lat + 0.018;
    const baseLng = hotelPin.lng;
    const now = Date.now();
    setStatus('CHECKING');
    setError('');
    verifyWithCoords({
      lat: baseLat,
      lng: baseLng,
      accuracy: 18,
      samples: [
        { lat: baseLat, lng: baseLng, accuracy: 18, timestamp: now - 1200 },
        { lat: baseLat + 0.00001, lng: baseLng + 0.00001, accuracy: 16, timestamp: now },
      ],
      client_timezone: 'Asia/Kolkata',
    }).catch(handleVerifyError);
  };

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!pin.trim()) {
      setError(t('orEnterPin'));
      return;
    }
    try {
      const res = await api.verifyTable(tableNumber, {
        pin: pin.trim(),
        guest_name: guestName.trim() || 'Guest',
        qr_id: qrId || undefined,
      });
      if (res?.active_session_token) {
        sessionStorage.setItem(`table_${tableNumber}_token`, res.active_session_token);
        if (qrId) sessionStorage.setItem(`active_qr_id`, qrId);
        setStatus('verified');
        setTimeout(() => {
          onVerified(guestName.trim() || 'Guest');
        }, 500);
      }
    } catch (err) {
      setError(err.message || 'Invalid Table PIN.');
    }
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 relative"
      style={{
        background: 'radial-gradient(circle at 50% 45%, #6B0D1D 0%, #160808 85%)',
      }}
    >
      {/* Top-Right Compact Diet + Globe Language Switcher */}
      <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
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
              className={`px-2 py-1 rounded-full text-[10px] font-bold transition cursor-pointer ${
                dietMode === d.id ? d.activeClass : 'text-white/80 hover:text-white'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
        <LanguageSwitcher />
      </div>

      <div className="max-w-lg w-full rounded-3xl bg-[#FBF8F4] border-2 border-[#D4A843] p-6 sm:p-8 shadow-2xl flex flex-col gap-5 text-[#1A0A0A]">
        <div className="text-center">
          <span className="text-[11px] font-bold tracking-[0.22em] text-[#981122] uppercase">
            TIKKA HOUSE • TABLE #{tableNumber} {qrId ? `• QR: ${qrId}` : ''}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl text-[#6B0D1D] uppercase mt-1 leading-relaxed">
            {t('tableCheckIn')}
          </h1>
        </div>

        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-1.5 leading-relaxed">
            {t('yourNameLabel')}
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="e.g. Vikram"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-300 text-sm font-semibold focus:outline-none focus:border-[#981122]"
            />
          </div>
        </div>

        {/* Checking / Verified Status */}
        {status === 'checking' && (
          <div className="p-4 rounded-2xl bg-[#160808] text-[#F1B434] flex items-center gap-2 text-xs font-semibold leading-relaxed">
            <MapPin className="w-4 h-4 animate-bounce shrink-0" />
            {t('checkingLocation')}
          </div>
        )}

        {status === 'verified' && (
          <div className="p-4 rounded-2xl bg-[#160808] text-emerald-400 flex items-center gap-2 text-xs font-bold leading-relaxed">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            {t('gpsVerified')} {distance !== null ? `(${distance}m)` : ''}
          </div>
        )}

        {/* Insecure Context Guard */}
        {!isSecureContext && (
          <div className="rounded-xl bg-red-50 border border-red-300 p-3 text-xs text-red-900 font-medium">
            Location requires HTTPS on mobile browsers. Open the HTTPS site URL or localhost to allow GPS access.
          </div>
        )}

        {/* IDLE: Button-first manual location verification */}
        {status === 'IDLE' && (
          <div className="rounded-2xl bg-[#6B0D1D] border-2 border-[#D4A843] p-5 text-white flex flex-col items-center text-center gap-3 shadow-lg">
            <div className="w-12 h-12 rounded-full bg-[#F1B434]/20 border border-[#F1B434] flex items-center justify-center shadow-[0_0_20px_rgba(241,180,52,0.35)]">
              <MapPin className="w-6 h-6 text-[#F1B434]" />
            </div>
            <h2 className="font-display text-xl uppercase tracking-wide text-white">
              {t('verifyLocationTitle')}
            </h2>
            <p className="text-xs leading-relaxed text-white/90">
              {t('verifyLocationSubtitle')}
            </p>
            <button
              type="button"
              onClick={attemptGpsVerify}
              className="w-full min-h-[52px] rounded-full bg-[#F1B434] hover:brightness-110 text-[#1A0A0A] text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <MapPin className="w-4 h-4" />
              {t('allowLocationBtn')}
            </button>
            {isInAppBrowser && (
              <p className="text-[11px] text-[#F1B434]/90">
                If location popup doesn&apos;t appear, tap ⋮ → Open in Chrome / Safari.
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowPinInput((v) => !v)}
              className="text-[11px] text-white/75 hover:text-[#F1B434] underline cursor-pointer"
            >
              Having GPS trouble? Enter 4-digit table PIN
            </button>
            <button
              type="button"
              onClick={() => onVerified(guestName.trim() || 'Guest')}
              className="w-full py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Continue to Menu →
            </button>
          </div>
        )}

        {/* CHECKING: Live GPS Sampling Progress */}
        {status === 'CHECKING' && (
          <div className="rounded-2xl bg-amber-50 border border-[#D4A843] p-4 text-[#3B2012] flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#981122]">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>{t('checkingLocation')}</span>
            </div>
            {gpsStatus === 'SAMPLING' && (
              <span className="inline-flex w-fit px-2.5 py-0.5 rounded-full bg-[#6B0D1D] text-[#F1B434] text-[11px] font-bold">
                Locking GPS... {countdownSec}s remaining
                {bestSample ? ` · ±${bestSample.accuracy}m` : ''}
              </span>
            )}
          </div>
        )}

        {/* VERIFIED */}
        {status === 'VERIFIED' && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-400 p-4 text-emerald-900 flex items-center justify-center gap-2 text-xs font-bold">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>Welcome to Tikka House ✓ — Opening Menu...</span>
          </div>
        )}

        {/* VPN_BLOCKED (NO PIN fallback) */}
        {status === 'VPN_BLOCKED' && (
          <div className="rounded-2xl bg-[#160808] border-2 border-red-500 p-4 text-white flex flex-col gap-3 shadow-lg">
            <div className="flex items-center gap-2 text-red-400">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider">
                VPN / Proxy / Fake Location Detected
              </span>
            </div>
            <p className="text-xs leading-relaxed text-white/90">
              {error || 'Please turn off your VPN, proxy, or fake location app and try again using mobile data or hotel WiFi.'}
            </p>
            <button
              type="button"
              onClick={attemptGpsVerify}
              className="w-full py-2.5 rounded-full bg-[#F1B434] hover:brightness-110 text-[#1A0A0A] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry After Turning Off VPN
            </button>
          </div>
        )}

        {/* OUTSIDE / DENIED / WEAK_GPS */}
        {(status === 'OUTSIDE' || status === 'DENIED' || status === 'WEAK_GPS') && (
          <div className="rounded-2xl bg-[#6B0D1D] border-2 border-[#D4A843] p-4 text-white flex flex-col gap-3 shadow-lg">
            <span className="text-xs font-bold uppercase tracking-wider text-[#F1B434]">
              {status === 'OUTSIDE'
                ? t('goToHotelTitle')
                : status === 'WEAK_GPS'
                ? 'Weak GPS Signal'
                : t('locationDeniedTitle')}
            </span>

            {/* One-tap language pills right on the card */}
            <div className="flex flex-wrap gap-1.5">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    lang === l.code
                      ? 'bg-[#F1B434] text-[#1A0A0A]'
                      : 'bg-black/35 text-white/85 hover:bg-black/55'
                  }`}
                >
                  {l.short}
                </button>
              ))}
            </div>

            <p className="text-xs sm:text-[13px] leading-relaxed text-white/95">
              {status === 'OUTSIDE'
                ? t('outsideHotelMsg').replace(
                    '{distance}',
                    formatReadableDistance(distance) || 'outside'
                  )
                : status === 'WEAK_GPS'
                ? error
                : t('locationDeniedReason')}
            </p>

            {status === 'DENIED' && (
              <p className="text-[11px] leading-relaxed text-[#F1B434]/95 bg-black/30 rounded-xl p-2.5">
                {t('browserTip')}
              </p>
            )}

            <button
              type="button"
              onClick={attemptGpsVerify}
              className="w-full py-2.5 rounded-full bg-[#F1B434] hover:brightness-110 text-[#1A0A0A] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {status === 'DENIED' ? t('tryLocationAgain') : t('checkAgainBtn')}
            </button>

            {status === 'OUTSIDE' && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${hotelPin.lat},${hotelPin.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 rounded-full border border-[#F1B434]/60 text-[#F1B434] hover:bg-[#F1B434]/10 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Navigation className="w-3.5 h-3.5" />
                {t('directionsBtn')}
              </a>
            )}
          </div>
        )}

        {/* 4-Digit Table PIN Fallback (hidden when VPN_BLOCKED) */}
        {(status === 'OUTSIDE' || status === 'DENIED' || status === 'WEAK_GPS' || (status === 'IDLE' && showPinInput)) && (
          <form onSubmit={handlePinSubmit} className="flex flex-col gap-3 pt-2 border-t border-stone-200">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-600 leading-relaxed">
              {t('orEnterPin')}
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="4-digit PIN (e.g. 4821)"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-300 text-sm font-bold tracking-widest focus:outline-none focus:border-[#981122]"
              />
            </div>

            {error && <p className="text-xs font-semibold text-[#981122]">{error}</p>}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#160808] hover:bg-stone-900 text-[#F1B434] text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer"
            >
              {t('unlockTable')} #{tableNumber}
            </button>
          </form>
        )}

        {/* Live GPS Readout Box (DEV / VITE_SHOW_GPS_DEBUG) */}
        {showGpsDebug && (
          <div className="rounded-xl bg-[#160808]/95 border border-[#D4A843]/40 p-3 text-[11px] font-mono text-stone-200 flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-[#F1B434] font-bold">GPS DEBUG</span>
              {bestSample && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard
                      ?.writeText(`${bestSample.lat.toFixed(6)}, ${bestSample.lng.toFixed(6)}`)
                      .catch(() => {});
                    setCopiedCoords(true);
                    setTimeout(() => setCopiedCoords(false), 1800);
                  }}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[#F1B434] flex items-center gap-1 cursor-pointer"
                >
                  {copiedCoords ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedCoords ? 'Copied' : 'Copy Coords'}
                </button>
              )}
            </div>
            <div>Step: {debugStep}</div>
            <div>Permission: {permissionState}</div>
            <div>
              Detected:{' '}
              {bestSample
                ? `${bestSample.lat.toFixed(6)}, ${bestSample.lng.toFixed(6)}`
                : 'waiting...'}
            </div>
            <div>
              Accuracy:{' '}
              {bestSample
                ? `±${Math.round(bestSample.accuracy)}m (Samples: ${sampleCount})`
                : '—'}
            </div>
            <div>Hotel Pin: {hotelPin.lat}, {hotelPin.lng}</div>
            <div>
              Distance:{' '}
              {distance != null
                ? `${Math.round(distance)}m`
                : bestSample
                ? `${Math.round(haversineMeters(bestSample.lat, bestSample.lng, hotelPin.lat, hotelPin.lng))}m`
                : '—'}
            </div>

            {import.meta.env.DEV && (
              <div className="mt-2 pt-2 border-t border-dashed border-[#D4A843]/40 flex flex-col gap-1.5">
                <span className="text-[10px] text-[#F1B434] font-bold uppercase tracking-wider">
                  LOCAL DEV ONLY
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => runDevSimulate(true)}
                    className="px-2.5 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-300 text-[10px] font-bold cursor-pointer"
                  >
                    Dev: Test Inside Hotel
                  </button>
                  <button
                    type="button"
                    onClick={() => runDevSimulate(false)}
                    className="px-2.5 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-300 text-[10px] font-bold cursor-pointer"
                  >
                    Dev: Test Outside (2 km)
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
