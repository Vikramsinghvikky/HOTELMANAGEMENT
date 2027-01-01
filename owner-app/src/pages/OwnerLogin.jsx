import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Crown, Lock } from 'lucide-react';
import { api } from '../services/api';

export function OwnerLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('owner1');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.ownerLogin({ username, password });
      if (res.role !== 'OWNER') {
        setError('Owner access only. Staff members please use the Staff Portal.');
        return;
      }
      localStorage.setItem('owner_token', res.access_token);
      localStorage.setItem('owner_name', res.full_name);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0E0A09] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-[#17110F] border border-[#F1B434]/30 p-6 shadow-2xl flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#F1B434]/15 border border-[#F1B434]/40 flex items-center justify-center">
            <Crown className="w-5 h-5 text-[#F1B434]" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-widest text-[#F1B434] font-bold">
              Tikka House • No GPS Required
            </p>
            <h1 className="text-xl font-bold">Owner Command Center</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Owner Username"
            className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-[#F1B434]"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none focus:border-[#F1B434]"
          />
          {error && (
            <p className="text-xs text-red-400 bg-red-950/50 border border-red-500/40 rounded-lg p-2.5">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#F1B434] hover:brightness-110 text-black text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {loading ? 'Signing In...' : 'Sign In as Owner'}
          </button>
        </form>
      </div>
    </div>
  );
}
