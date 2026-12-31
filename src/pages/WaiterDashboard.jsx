import React, { useEffect, useState } from 'react';
import { RefreshCw, AlertTriangle, Check, X, ShieldAlert } from 'lucide-react';
import { api, connectWS } from '../services/api';

const STATUS_BADGES = {
  AVAILABLE: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  OCCUPIED: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  BILL_REQUESTED: 'bg-red-500/20 text-red-300 border-red-500/40 animate-pulse',
  PAID: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
};

export function WaiterDashboard() {
  const [tables, setTables] = useState([]);
  const [prankAlerts, setPrankAlerts] = useState([]);

  const loadData = async () => {
    try {
      const [tData, oData] = await Promise.all([
        api.getTables(),
        api.getActiveOrders(),
      ]);
      setTables(tData);
      setPrankAlerts(oData.filter((o) => o.is_flagged_prank));
    } catch {
      // ignore if backend offline
    }
  };

  useEffect(() => {
    loadData();
    const disconnect = connectWS('/ws/waiter', (msg) => {
      if (msg.event === 'NEW_KOT_BATCH' && msg.is_flagged_prank) {
        setPrankAlerts((prev) => [msg, ...prev]);
      }
      loadData();
    });
    return disconnect;
  }, []);

  const handleResetTable = async (tableNo) => {
    await api.resetTable(tableNo);
    loadData();
  };

  const handleApprovePrank = async (batchId) => {
    await api.updateKitchenStatus(batchId, 'PREPARING');
    setPrankAlerts((prev) => prev.filter((a) => a.batch_id !== batchId));
  };

  const handleRejectPrank = async (batchId) => {
    await api.cancelOrderBatch(batchId).catch(() => {});
    setPrankAlerts((prev) => prev.filter((a) => a.batch_id !== batchId));
  };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-white p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <p className="text-[12px] leading-[16px] font-mono-num uppercase tracking-widest text-amber-400">
            SmartDine OS • Floor Operations
          </p>
          <h1 className="text-[20px] leading-[24px] font-bold mt-1">
            Waiter Floor Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[14px] leading-[20px] font-medium flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* AIML Prank Alerts */}
      {prankAlerts.length > 0 && (
        <div className="flex flex-col gap-4">
          {prankAlerts.map((alert) => (
            <div
              key={alert.batch_id}
              className="rounded-xl bg-red-950/60 border border-red-500/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <ShieldAlert className="w-6 h-6 text-red-400 shrink-0" />
                <div>
                  <p className="text-[14px] leading-[20px] font-bold text-red-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    AIML Prank Alert — Table #{alert.table_no} (Batch #{alert.batch_id})
                  </p>
                  <p className="text-[12px] leading-[16px] text-red-300">
                    Verify Manually Before Cooking • {alert.items?.length || 0} items
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleApprovePrank(alert.batch_id)}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-[14px] leading-[20px] font-medium flex items-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => handleRejectPrank(alert.batch_id)}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-[14px] leading-[20px] font-medium flex items-center gap-2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Live Grid of Tables 1-6 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {tables.map((t) => (
          <div
            key={t.table_no}
            className="rounded-2xl bg-[#14171C] border border-white/10 p-6 flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] leading-[24px] font-bold">
                Table #{t.table_no}
              </h2>
              <span
                className={`px-2 py-1 rounded-full text-[12px] leading-[16px] font-mono-num border ${
                  STATUS_BADGES[t.status] || STATUS_BADGES.AVAILABLE
                }`}
              >
                {t.status}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
              <span className="text-[12px] leading-[16px] text-stone-400">
                Daily Table PIN
              </span>
              <span className="font-mono-num text-[20px] leading-[24px] font-bold text-amber-400 tracking-widest">
                {t.daily_pin}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleResetTable(t.table_no)}
              className="w-full py-2 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-[14px] leading-[20px] font-medium transition cursor-pointer"
            >
              Reset Table Session
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
