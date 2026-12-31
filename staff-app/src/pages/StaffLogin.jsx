import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, RefreshCw, Lock, ArrowLeft } from 'lucide-react';
import { api } from '../services/api';

export function StaffLogin({ expectedRole }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [coords, setCoords] = useState(null);
  const [gpsState, setGpsState] = useState('checking'); // 'checking' | 'ok' | 'error'
  const [gpsMsg, setGpsMsg] = useState('Checking Restaurant GPS...');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const checkGps = () => {
    setGpsState('checking');
    setGpsMsg('Checking Restaurant GPS...');
    if (!navigator.geolocation) {
      setGpsState('error');
      setGpsMsg('GPS Denied ✗');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsState('ok');
        setGpsMsg('GPS Ready ✓ (Location acquired)');
      },
      () => {
        setGpsState('error');
        setGpsMsg('GPS Denied ✗ — Enable location to sign in');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    checkGps();
  }, [expectedRole]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.staffLogin({
        username,
        password,
        expected_role: expectedRole,
        lat: coords?.lat,
        lng: coords?.lng,
      });
      localStorage.setItem('staff_token', res.access_token);
      localStorage.setItem('staff_role', res.role);
      localStorage.setItem('staff_name', res.full_name);
      navigate(`/${expectedRole.toLowerCase()}`);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-white flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl bg-[#14171C] border border-white/10 p-6 flex flex-col gap-5 shadow-2xl">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="text-xs text-stone-400 hover:text-white flex items-center gap-1 w-fit cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Portals
        </button>

        <div>
          <p className="text-[11px] font-mono-num uppercase tracking-widest text-amber-400">
            SmartDine OS • {expectedRole} LOGIN
          </p>
          <h1 className="text-[22px] font-bold mt-1">Staff Sign In</h1>
        </div>

        {/* Mandatory GPS Verification Panel */}
        <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between gap-2">
          <span
            className={`text-xs font-semibold flex items-center gap-2 ${
              gpsState === 'ok'
                ? 'text-emerald-400'
                : gpsState === 'error'
                ? 'text-red-400'
                : 'text-amber-300'
            }`}
          >
            <MapPin className="w-4 h-4 shrink-0" />
            {gpsMsg}
          </span>
          <button
            type="button"
            onClick={checkGps}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
