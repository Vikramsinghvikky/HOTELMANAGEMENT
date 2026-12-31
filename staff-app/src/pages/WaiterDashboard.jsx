import React, { useEffect, useState } from 'react';
import { RefreshCw, AlertTriangle, Check, X, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';
import { api, connectWS } from '../services/api';

const REJECT_REASONS = [
  'Guest cancelled',
  'Duplicate order',
  'Out of stock',
  'Unverified table',
];

const STATUS_BADGES = {
  AVAILABLE: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  OCCUPIED: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  BILL_REQUESTED: 'bg-red-500/20 text-red-300 border-red-500/40 animate-pulse',
  PAID: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
};

export function WaiterDashboard() {
  const [tables, setTables] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [approvalScope, setApprovalScope] = useState('all'); // 'mine' | 'all'
  const [approvingId, setApprovingId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [prankAlerts, setPrankAlerts] = useState([]);
  const [waiterCalls, setWaiterCalls] = useState([]);
  const [isOnShift, setIsOnShift] = useState(true);
  const [tableTab, setTableTab] = useState('MINE'); // 'MINE' | 'ALL'
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState(REJECT_REASONS[0]);

  const currentStaffName = localStorage.getItem('staff_name') || '';

  const loadData = async () => {
    try {
      const [tData, oData, pData] = await Promise.all([
        api.getTables(),
        api.getActiveOrders(),
        api.getWaiterPendingApprovals('all').catch(() => []),
      ]);
      setTables(tData);
      setPendingApprovals(Array.isArray(pData) ? pData : []);
      setPrankAlerts(oData.filter((o) => o.is_flagged_prank));
    } catch {
      // ignore if backend offline
    }
  };

  useEffect(() => {
    loadData();
    const pollId = setInterval(loadData, 4000);
    const disconnect = connectWS('/ws/waiter', (msg) => {
      if ((msg.event === 'NEW_KOT_BATCH' || msg.event === 'WAITER_APPROVAL_REQUIRED') && msg.is_flagged_prank) {
        setPrankAlerts((prev) => [msg, ...prev]);
      } else if (msg.event === 'CALL_WAITER') {
        setWaiterCalls((prev) => [
          { id: Date.now(), table_no: msg.table_no },
          ...prev,
        ]);
      }
      loadData();
    });
    return () => {
      clearInterval(pollId);
      disconnect();
    };
  }, []);

  const handleToggleShift = async () => {
    const next = !isOnShift;
    setIsOnShift(next);
    await api.toggleWaiterShift(next).catch(() => {});
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleApproveBatch = async (batchId, reassignToMe = false) => {
    setApprovingId(batchId);
    try {
      await api.approveWaiterBatch(batchId, reassignToMe);
      setPendingApprovals((prev) => prev.filter((b) => b.batch_id !== batchId));
      showToast('Approved & sent to Kitchen ✓');
      loadData();
    } catch (err) {
      showToast(err.message || 'Failed to approve order');
    } finally {
      setApprovingId(null);
    }
  };

  const handleRejectBatch = async () => {
    if (!rejectTarget) return;
    try {
      await api.rejectWaiterBatch(rejectTarget, rejectReason);
      setPendingApprovals((prev) => prev.filter((b) => b.batch_id !== rejectTarget));
      setRejectTarget(null);
      showToast('Order rejected');
      loadData();
    } catch (err) {
      showToast(err.message || 'Failed to reject order');
    }
  };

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
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleToggleShift}
            className={`px-3 py-2 rounded-xl text-[13px] font-bold border cursor-pointer ${
              isOnShift
                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                : 'bg-white/5 border-white/15 text-slate-400'
            }`}
          >
            {isOnShift ? '● On Shift' : '○ Off Shift'}
          </button>
          <button
            type="button"
            onClick={loadData}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[14px] leading-[20px] font-medium flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="rounded-xl bg-emerald-500/20 border border-emerald-400 px-4 py-2.5 text-xs font-bold text-emerald-200">
          {toastMsg}
        </div>
      )}

      {/* Pending Customer Orders Panel (Always visible) */}
      <div className="rounded-2xl bg-amber-500/10 border border-amber-400/50 p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[13px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
            <Clock className="w-4 h-4 animate-pulse" />
            Pending Customer Orders ({pendingApprovals.length})
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setApprovalScope('mine')}
              className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                approvalScope === 'mine' ? 'bg-amber-400 text-black' : 'bg-white/10 text-slate-300'
              }`}
            >
              Assigned to Me ({pendingApprovals.filter((b) => b.is_assigned_to_me).length})
            </button>
            <button
              type="button"
              onClick={() => setApprovalScope('all')}
              className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                approvalScope === 'all' ? 'bg-amber-400 text-black' : 'bg-white/10 text-slate-300'
              }`}
            >
              All Pending ({pendingApprovals.length})
            </button>
          </div>
        </div>

        {pendingApprovals.filter((b) => approvalScope === 'all' || b.is_assigned_to_me).length === 0 ? (
          <p className="text-xs text-slate-400 py-2">
            All customer orders reviewed — no pending approvals.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingApprovals
              .filter((b) => approvalScope === 'all' || b.is_assigned_to_me)
              .map((b) => (
                <div key={b.batch_id} className="rounded-xl bg-[#13171D] border border-white/10 p-3.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-amber-400 text-black text-xs font-bold">
                        TABLE #{b.table_no}
                      </span>
                      <span className="text-xs text-slate-400">Batch #{b.batch_id} • {b.guest_name}</span>
                    </div>
                    <span className={`text-[11px] font-semibold ${b.is_assigned_to_me ? 'text-amber-300' : 'text-slate-400'}`}>
                      {b.is_assigned_to_me ? 'Assigned to You' : `Assigned to ${b.assigned_waiter_name}`}
                    </span>
                  </div>
                  <div className="text-xs text-slate-200 flex flex-col gap-1 border-y border-white/10 py-2">
                    {(b.items || []).map((it, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{it.qty} × {it.name}</span>
                        <span className="text-amber-300 font-semibold">₹{Math.round(it.line_total || 0)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between font-bold text-white pt-1 border-t border-white/10">
                      <span>Order Total</span>
                      <span>₹{Math.round(b.batch_total || 0)}</span>
                    </div>
                  </div>
                  {b.is_flagged_prank && (
                    <p className="text-[11px] font-bold text-red-400">
                      ⚠ Verify with guest before approving
                    </p>
                  )}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={approvingId === b.batch_id}
                      onClick={() => handleApproveBatch(b.batch_id, !b.is_assigned_to_me)}
                      className="flex-1 min-h-[44px] rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {b.is_assigned_to_me ? '✓ Approve & Send to Chef' : 'Take Over & Approve'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejectTarget(b.batch_id)}
                      className="min-h-[44px] px-4 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 text-xs font-bold cursor-pointer"
                    >
                      ✕ Reject
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {rejectTarget && (
        <div className="rounded-xl bg-[#13171D] border border-red-500/40 p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold text-red-300">Select Rejection Reason:</span>
          <select
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white"
          >
            {REJECT_REASONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <button type="button" onClick={handleRejectBatch} className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer">
              Confirm Reject
            </button>
            <button type="button" onClick={() => setRejectTarget(null)} className="px-3 py-1.5 rounded-lg bg-white/10 text-xs cursor-pointer">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* My Assigned Tables vs All Tables Tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTableTab('MINE')}
          className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
            tableTab === 'MINE' ? 'bg-amber-400 text-black' : 'bg-white/10 text-slate-300'
          }`}
        >
          My Assigned Tables
        </button>
        <button
          type="button"
          onClick={() => setTableTab('ALL')}
          className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
            tableTab === 'ALL' ? 'bg-amber-400 text-black' : 'bg-white/10 text-slate-300'
          }`}
        >
          All Tables ({tables.length})
        </button>
      </div>

      {/* Waiter Call Alert Banners */}
      {waiterCalls.length > 0 && (
        <div className="flex flex-col gap-2">
          {waiterCalls.map((call) => (
            <div
              key={call.id}
              className="rounded-xl bg-amber-500/20 border border-amber-400 p-4 flex items-center justify-between gap-4"
            >
              <span className="text-[14px] leading-[20px] font-bold text-amber-200">
                🔔 Table #{call.table_no} Called a Waiter
              </span>
              <button
                type="button"
                onClick={() =>
                  setWaiterCalls((prev) => prev.filter((c) => c.id !== call.id))
                }
                className="px-4 py-1.5 rounded-lg bg-amber-500 text-black text-[12px] leading-[16px] font-bold cursor-pointer"
              >
                Acknowledge
              </button>
            </div>
          ))}
        </div>
      )}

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
