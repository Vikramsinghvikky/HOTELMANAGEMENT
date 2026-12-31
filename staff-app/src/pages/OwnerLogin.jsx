import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Crown, Lock, ArrowLeft } from 'lucide-react';
import { api } from '../services/api';

export function OwnerLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.ownerLogin({ username, password });
      localStorage.setItem('owner_token', res.access_token);
      localStorage.setItem('owner_role', res.role);
      localStorage.setItem('owner_name', res.full_name);
      navigate('/owner');
    } catch (err) {
      setError(err.message || 'Invalid owner credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-white flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl bg-[#14171C] border border-[#E5A93B]/40 p-6 flex flex-col gap-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="text-xs text-stone-400 hover:text-white flex items-center gap-1 w-fit cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Staff Portal
        </button>

        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#E5A93B]/15 border border-[#E5A93B]/40 flex items-center justify-center text-[#E5A93B]">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-[20px] font-bold text-[#E5A93B]">
              TIKKA HOUSE — Owner Command
            </h1>
            <p className="text-[12px] text-stone-400">
              Remote Access Enabled • No Location Lock
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Owner Username (e.g. owner1)"
            className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-[#E5A93B]"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-[#E5A93B]"
          />

          {error && (
            <p className="text-xs text-red-400 bg-red-950/50 border border-red-500/40 rounded-lg p-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#E5A93B] hover:brightness-110 disabled:opacity-40 text-black text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {loading ? 'Signing In...' : 'Enter Owner Command'}
          </button>
        </form>
      </div>
    </div>
  );
}
