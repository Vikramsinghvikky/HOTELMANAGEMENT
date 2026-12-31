import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Utensils, Flame, Receipt, Crown, MapPin } from 'lucide-react';

export function StaffHome() {
  const navigate = useNavigate();

  const portals = [
    {
      title: 'Waiter Floor',
      role: 'WAITER',
      path: '/waiter/login',
      desc: 'Live tables, AIML prank alerts & waiter calls',
      icon: Utensils,
    },
    {
      title: 'Kitchen (KDS)',
      role: 'KITCHEN',
      path: '/kitchen/login',
      desc: '3-column Kanban KOT tickets & live stock',
      icon: Flame,
    },
    {
      title: 'Billing Desk',
      role: 'BILLING',
      path: '/billing/login',
      desc: 'Generate 5% GST bills & mark payments',
      icon: Receipt,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0D10] text-white p-6 flex flex-col justify-between">
      <div className="flex items-center justify-between max-w-5xl w-full mx-auto pt-4">
        <div>
          <p className="text-[12px] font-mono-num uppercase tracking-widest text-amber-400">
            SmartDine OS • Tikka House
          </p>
          <h1 className="text-[28px] font-bold mt-1">Staff Operations Portal</h1>
        </div>

        <button
          type="button"
          onClick={() => navigate('/owner/login')}
          className="px-4 py-2 rounded-xl bg-[#E5A93B]/15 border border-[#E5A93B]/40 text-[#E5A93B] text-[13px] font-semibold flex items-center gap-2 hover:bg-[#E5A93B]/25 transition cursor-pointer"
        >
          <Crown className="w-4 h-4" />
          Owner Login →
        </button>
      </div>

      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 my-auto py-10">
        {portals.map((p) => {
          const Icon = p.icon;
          return (
            <button
              key={p.role}
              type="button"
              onClick={() => navigate(p.path)}
              className="rounded-2xl bg-[#14171C] border border-white/10 hover:border-amber-500/50 p-6 text-left flex flex-col justify-between gap-6 transition cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono-num text-stone-300 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-amber-400" />
                  Restaurant GPS Required
                </span>
              </div>

              <div>
                <h2 className="text-[20px] font-bold group-hover:text-amber-400 transition">
                  {p.title}
                </h2>
                <p className="text-[13px] text-stone-400 mt-1">{p.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-center text-[12px] text-stone-500 pb-4">
        Owner Portal: Access from anywhere — No GPS required
      </p>
    </div>
  );
}
