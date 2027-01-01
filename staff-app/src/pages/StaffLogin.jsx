import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, RefreshCw, Lock, ArrowLeft } from 'lucide-react';
import { api } from '../services/api';

export function StaffLogin({ expectedRole }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [coords, setCoords] = useState(null);
  const [gpsState, setGpsState] = useState('idle'); // 'idle' | 'checking' | 'ok' | 'error'
  const [gpsMsg, setGpsMsg] = useState('Verify your restaurant location to sign in');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const watchIdRef = useRef(null);
  const timerRef = useRef(null);
  const safetyRef = useRef(null);
  const resolvedRef = useRef(false);

  const stopWatch = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    if (safetyRef.current) clearTimeout(safetyRef.current);
    timerRef.current = null;
    safetyRef.current = null;
  };

  const checkGps = () => {
    if (!window.isSecureContext) {
      setGpsState('error');
      setGpsMsg('HTTPS is required for GPS on mobile browsers.');
      return;
    }
    if (!navigator.geolocation) {
      setGpsState('error');
      setGpsMsg('Geolocation is not supported in this browser.');
      return;
    }

    stopWatch();
    resolvedRef.current = false;
    setGpsState('checking');
    setGpsMsg('Locking precise restaurant GPS...');
    setError('');

    let best = null;
    const finish = () => {
      if (resolvedRef.current) return;
      resolvedRef.current = true;
      stopWatch();
      if (!best) {
        setGpsState('error');
        setGpsMsg('GPS timed out. Step near a window and retry.');
        return;
      }
      setCoords(best);
      setGpsState('ok');
      setGpsMsg(`GPS Ready ✓ (±${best.accuracy}m)`);
    };

    safetyRef.current = setTimeout(finish, 12000);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        if (resolvedRef.current) return;
        const reading = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 50),
          timestamp: pos.timestamp || Date.now(),
        };
        if (!best || reading.accuracy < best.accuracy) {
          best = reading;
        }
        if (!timerRef.current) {
          timerRef.current = setTimeout(finish, 6000);
        }
        if (reading.accuracy <= 35) {
          finish();
        }
      },
      (err) => {
        if (resolvedRef.current) return;
        if (best) {
          finish();
          return;
        }
        resolvedRef.current = true;
        stopWatch();
        setGpsState('error');
        setGpsMsg(
          err?.code === 1
            ? 'Location permission denied. Allow location in browser settings and retry.'
            : 'Unable to read GPS. Turn on High Accuracy Location and retry.'
        );
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!coords) {
      setError('Please verify your restaurant location first.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.staffLogin({
        username,
        password,
        expected_role: expectedRole,
        lat: coords.lat,
        lng: coords.lng,
        accuracy: coords.accuracy,
      });
      localStorage.setItem('staff_token', res.access_token);
      localStorage.setItem('staff_role', res.role);
      localStorage.setItem('staff_name', res.full_name);
      if (res.role === 'WAITER') navigate('/waiter');
      else if (res.role === 'KITCHEN') navigate('/kitchen');
      else if (res.role === 'BILLING') navigate('/billing');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-[#13171D] border border-white/10 p-6 shadow-2xl flex flex-col gap-5">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 w-fit cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Portals
        </button>

        <div>
          <p className="text-xs uppercase tracking-widest text-amber-400 font-bold">
            SmartDine OS • {expectedRole} LOGIN
          </p>
          <h1 className="text-xl font-bold mt-1">Staff Sign In</h1>
        </div>

        {/* Step 1: Mandatory GPS Verification */}
        <div
          className={`rounded-xl p-3.5 border flex items-center justify-between gap-2 text-xs font-medium ${
            gpsState === 'ok'
              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
              : gpsState === 'error'
              ? 'bg-red-500/10 border-red-500/40 text-red-300'
              : 'bg-amber-500/10 border-amber-500/40 text-amber-200'
          }`}
        >
          <span className="flex items-center gap-2">
            <MapPin className="w-4 h-4 shrink-0" />
            {gpsMsg}
          </span>
          <button
            type="button"
            onClick={checkGps}
            className="px-3 py-1.5 rounded-lg bg-amber-400 text-black text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${gpsState === 'checking' ? 'animate-spin' : ''}`} />
            {gpsState === 'ok' ? 'Re-verify' : 'Verify Location'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-amber-400"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-amber-400"
          />

          {error && (
            <p className="text-xs text-red-400 bg-red-950/50 border border-red-500/40 rounded-lg p-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={gpsState !== 'ok' || loading}
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {loading ? 'Signing In...' : 'Sign In'}
          </button>

          {import.meta.env.DEV && (
            <button
              type="button"
              onClick={() => {
                setCoords({ lat: 13.926911, lng: 75.580395, accuracy: 18 });
                setGpsState('ok');
                setGpsMsg('Dev GPS Ready ✓ (13.926911, 75.580395 • ±18m)');
                setError('');
              }}
              className="w-full py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 text-xs font-bold cursor-pointer"
            >
              Dev: Simulate Inside Hotel GPS
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
