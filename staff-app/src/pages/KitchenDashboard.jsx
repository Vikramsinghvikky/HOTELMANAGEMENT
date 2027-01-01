import React, { useEffect, useState } from 'react';
import { Flame, CheckCircle2, Clock } from 'lucide-react';
import { api, connectWS } from '../services/api';

const STATIONS = ['ALL', 'MAIN_KITCHEN', 'TANDOOR', 'BAR'];

export function KitchenDashboard() {
  const [batches, setBatches] = useState([]);
  const [pendingWaiterCount, setPendingWaiterCount] = useState(0);
  const [menu, setMenu] = useState([]);
  const [station, setStation] = useState('ALL');

  const loadData = async () => {
    try {
      const [kData, mData] = await Promise.all([
        api.getKitchenBatches(),
        api.getMenu(),
      ]);
      setBatches(kData?.batches || []);
      setPendingWaiterCount(kData?.pending_waiter_approval_count || 0);
      setMenu(mData);
    } catch {
      // ignore if offline
    }
  };

  useEffect(() => {
    loadData();
    const pollId = setInterval(loadData, 4000);
    const disconnect = connectWS('/ws/kitchen', () => {
      loadData();
    });
    return () => {
      clearInterval(pollId);
      disconnect();
    };
  }, []);

  const handleStatus = async (batchId, status) => {
    await api.updateKitchenStatus(batchId, status);
    loadData();
  };

  const handleToggleStock = async (itemId) => {
    const target = menu.find((m) => m.id === itemId);
    const nextAvail = target ? !target.in_stock : false;
    await api.toggleKitchenMenuStock(itemId, nextAvail, nextAvail ? null : 'Sold out by kitchen');
    loadData();
  };

  const filteredBatches = batches.filter((b) => {
    if (station === 'ALL') return true;
    return b.items?.some((i) => i.station === station);
  });

  const columns = [
    {
      title: 'NEW',
      statusMatch: ['NEW', 'GRACE', 'APPROVED'],
      badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
      nextStatus: 'PREPARING',
      nextLabel: 'Start Cooking',
    },
    {
      title: 'COOKING',
      statusMatch: ['PREPARING'],
      badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      nextStatus: 'READY',
      nextLabel: 'Mark Ready',
    },
    {
      title: 'READY',
      statusMatch: ['READY'],
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      nextStatus: 'SERVED',
      nextLabel: 'Mark Served',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0D10] text-white p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Main 3-Column Kanban Area */}
      <div className="lg:col-span-9 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-[12px] leading-[16px] font-mono-num uppercase tracking-widest text-amber-400">
                SmartDine OS • KDS
              </p>
              <h1 className="text-[20px] leading-[24px] font-bold mt-1">
                Kitchen Display System
              </h1>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[12px] leading-[16px] font-mono-num animate-pulse">
              • LIVE
            </span>
          </div>

          <div className="flex items-center gap-2">
            {STATIONS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStation(st)}
                className={`px-3 py-1.5 rounded-xl text-[12px] leading-[16px] font-mono-num transition cursor-pointer ${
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

        {/* 3-Column Kanban */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {columns.map((col) => {
            const colBatches = filteredBatches.filter((b) =>
              col.statusMatch.includes(b.status)
            );
            return (
              <div
                key={col.title}
                className="rounded-2xl bg-[#14171C] border border-white/10 p-4 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span
                    className={`px-3 py-1 rounded-full text-[12px] leading-[16px] font-mono-num font-bold border ${col.badgeClass}`}
                  >
                    {col.title}
                  </span>
                  <span className="text-[12px] leading-[16px] font-mono-num text-stone-400">
                    {colBatches.length} tickets
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {colBatches.map((batch) => (
                    <div
                      key={batch.batch_id}
                      className="rounded-xl bg-black/40 border border-white/10 p-3 flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] leading-[20px] font-bold text-amber-400">
                          Table #{batch.table_no} • #{batch.batch_id}
                        </span>
                        <Clock className="w-4 h-4 text-stone-400" />
                      </div>

                      <ul className="flex flex-col gap-1">
                        {batch.items?.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-center justify-between text-[13px] leading-[18px]"
                          >
                            <span>
                              {item.name}{' '}
                              <span className="text-stone-400">({item.member_name})</span>
                            </span>
                            <span className="font-mono-num font-bold">×{item.qty}</span>
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        onClick={() => handleStatus(batch.batch_id, col.nextStatus)}
                        className="w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-[12px] leading-[16px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {col.title === 'NEW' ? (
                          <Flame className="w-4 h-4" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        {col.nextLabel}
                      </button>
                    </div>
                  ))}

                  {colBatches.length === 0 && (
                    <p className="text-[12px] leading-[16px] text-stone-500 text-center py-6">
                      No {col.title.toLowerCase()} tickets
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Stock Sidebar */}
      <div className="lg:col-span-3 rounded-2xl bg-[#14171C] border border-white/10 p-4 flex flex-col gap-4 max-h-[calc(100vh-48px)] overflow-y-auto custom-scroll">
        <h2 className="text-[14px] leading-[20px] font-bold uppercase tracking-wider text-amber-400">
          Live Menu Stock Control
        </h2>
        <div className="flex flex-col gap-2">
          {menu.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-2 rounded-xl bg-black/30 border border-white/5"
            >
              <span className="text-[13px] leading-[18px] truncate pr-2">
                {item.name}
              </span>
              <button
                type="button"
                onClick={() => handleToggleStock(item.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] leading-[16px] font-mono-num font-bold cursor-pointer ${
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
