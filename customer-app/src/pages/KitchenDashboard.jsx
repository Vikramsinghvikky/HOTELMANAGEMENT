import React, { useEffect, useState } from 'react';
import { Flame, CheckCircle2, Clock } from 'lucide-react';
import { api, connectWS } from '../services/api';

const STATIONS = ['ALL', 'MAIN_KITCHEN', 'TANDOOR', 'BAR'];

export function KitchenDashboard() {
  const [batches, setBatches] = useState([]);
  const [menu, setMenu] = useState([]);
  const [station, setStation] = useState('ALL');

  const loadData = async () => {
    try {
      const [oData, mData] = await Promise.all([
        api.getActiveOrders(),
        api.getMenu(),
      ]);
      setBatches(oData);
      setMenu(mData);
    } catch {
      // ignore if offline
    }
  };

  useEffect(() => {
    loadData();
    const disconnect = connectWS('/ws/kitchen', () => {
      loadData();
    });
    return disconnect;
  }, []);

  const handleStatus = async (batchId, status) => {
    await api.updateKitchenStatus(batchId, status);
    loadData();
  };

  const handleToggleStock = async (itemId) => {
    await api.toggleMenuStock(itemId);
    loadData();
  };

  const filteredBatches = batches.filter((b) => {
    if (station === 'ALL') return true;
    return b.items?.some((i) => i.station === station);
  });

  return (
    <div className="min-h-screen bg-[#0B0D10] text-white p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Main KDS Area */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-[12px] leading-[16px] font-mono-num uppercase tracking-widest text-amber-400">
              SmartDine OS • KDS
            </p>
            <h1 className="text-[20px] leading-[24px] font-bold mt-1">
              Kitchen Display System
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {STATIONS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStation(st)}
                className={`px-4 py-2 rounded-xl text-[12px] leading-[16px] font-mono-num transition cursor-pointer ${
                  station === st
                    ? 'bg-amber-500 text-black font-bold'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Live KOT Ticket Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredBatches.map((batch) => (
            <div
              key={batch.batch_id}
              className="rounded-2xl bg-[#14171C] border border-white/10 p-4 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-[14px] leading-[20px] font-bold text-amber-400">
                  Table #{batch.table_no} • Batch #{batch.batch_id}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-[12px] leading-[16px] font-mono-num flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {batch.status}
                </span>
              </div>

              <ul className="flex flex-col gap-2">
                {batch.items?.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between text-[14px] leading-[20px]"
                  >
                    <span>
                      {item.name} <span className="text-stone-400">({item.member_name})</span>
                    </span>
                    <span className="font-mono-num font-bold">×{item.qty}</span>
                  </li>
                ))}
              </ul>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleStatus(batch.batch_id, 'PREPARING')}
                  disabled={batch.status === 'PREPARING' || batch.status === 'READY'}
                  className="py-2 px-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black text-[12px] leading-[16px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Flame className="w-4 h-4" />
                  Start Preparing
                </button>
                <button
                  type="button"
                  onClick={() => handleStatus(batch.batch_id, 'READY')}
                  disabled={batch.status === 'READY'}
                  className="py-2 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-[12px] leading-[16px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Mark Ready
                </button>
              </div>
            </div>
          ))}

          {filteredBatches.length === 0 && (
            <p className="text-[14px] leading-[20px] text-stone-400 col-span-2 py-8 text-center">
              No active KOT tickets for this station.
            </p>
          )}
        </div>
      </div>

      {/* Live Stock Sidebar */}
      <div className="lg:col-span-4 rounded-2xl bg-[#14171C] border border-white/10 p-4 flex flex-col gap-4 max-h-[calc(100vh-48px)] overflow-y-auto custom-scroll">
        <h2 className="text-[14px] leading-[20px] font-bold uppercase tracking-wider text-amber-400">
          Live Menu Stock Control
        </h2>
        <div className="flex flex-col gap-2">
          {menu.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-2 rounded-xl bg-black/30 border border-white/5"
            >
              <span className="text-[14px] leading-[20px] truncate pr-2">
                {item.name}
              </span>
              <button
                type="button"
                onClick={() => handleToggleStock(item.id)}
                className={`px-3 py-1 rounded-lg text-[12px] leading-[16px] font-mono-num font-bold cursor-pointer ${
                  item.in_stock
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-red-500/20 text-red-300 border border-red-500/40'
                }`}
              >
                {item.in_stock ? 'IN STOCK' : 'SOLD OUT'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
