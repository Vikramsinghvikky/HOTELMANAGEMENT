import React, { useEffect, useState } from 'react';
import { Printer, CheckCircle2, Receipt } from 'lucide-react';
import { api, connectWS } from '../services/api';

export function BillingDashboard() {
  const [tables, setTables] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);

  const loadTables = async () => {
    try {
      const data = await api.getTables();
      // Sort BILL_REQUESTED to top
      const sorted = [...data].sort((a, b) =>
        a.status === 'BILL_REQUESTED' ? -1 : b.status === 'BILL_REQUESTED' ? 1 : 0
      );
      setTables(sorted);
    } catch {
      // ignore if offline
    }
  };

  useEffect(() => {
    loadTables();
    const disconnect = connectWS('/ws/billing', () => {
      loadTables();
    });
    return disconnect;
  }, []);

  const handleGenerateBill = async (tableNo) => {
    const bill = await api.generateBill(tableNo);
    setSelectedBill(bill);
  };

  const handleMarkPaid = async (method) => {
    if (!selectedBill) return;
    await api.markBillPaid(selectedBill.table_no, method);
    setSelectedBill(null);
    loadTables();
  };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-white p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Tables List */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <div className="border-b border-white/10 pb-4">
          <p className="text-[12px] leading-[16px] font-mono-num uppercase tracking-widest text-amber-400">
            SmartDine OS • Cashier
          </p>
          <h1 className="text-[20px] leading-[24px] font-bold mt-1">
            Billing Desk Dashboard
          </h1>
        </div>

        <div className="flex flex-col gap-4">
          {tables.map((t) => (
            <button
              key={t.table_no}
              type="button"
              onClick={() => handleGenerateBill(t.table_no)}
              className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
                t.status === 'BILL_REQUESTED'
                  ? 'bg-red-950/50 border-red-500/60'
                  : 'bg-[#14171C] border-white/10 hover:bg-white/5'
              }`}
            >
              <div>
                <p className="text-[14px] leading-[20px] font-bold">
                  Table #{t.table_no}
                </p>
                <p className="text-[12px] leading-[16px] text-stone-400 font-mono-num">
                  Status: {t.status}
                </p>
              </div>
              <span className="px-3 py-1 rounded-lg bg-amber-500 text-black text-[12px] leading-[16px] font-bold">
                Generate Bill
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Itemized GST Bill */}
      <div className="lg:col-span-7">
        {selectedBill ? (
          <div className="rounded-2xl bg-[#fffdf7] text-stone-900 p-6 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-dashed border-stone-400 pb-4">
              <div>
                <p className="text-[12px] leading-[16px] font-mono-num uppercase text-stone-500">
                  TIKKA HOUSE • TAX INVOICE
                </p>
                <h2 className="text-[20px] leading-[24px] font-bold">
                  Table #{selectedBill.table_no} — Bill #{selectedBill.bill_id}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-stone-900 text-white text-[14px] leading-[20px] font-medium flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print / Handover Bill
              </button>
            </div>

            {/* Per-Guest Split View */}
            <div className="flex flex-col gap-2">
              <p className="text-[12px] leading-[16px] font-mono-num uppercase text-stone-500">
                Per-Guest Breakdown
              </p>
              {Object.entries(selectedBill.member_splits || {}).map(([member, amt]) => (
                <div
                  key={member}
                  className="flex items-center justify-between text-[14px] leading-[20px] border-b border-stone-200 pb-2"
                >
                  <span>{member}</span>
                  <span className="font-mono-num font-bold">₹{amt.toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="p-4 rounded-xl bg-stone-100 flex flex-col gap-2 font-mono-num">
              <div className="flex justify-between text-[14px] leading-[20px]">
                <span>Subtotal</span>
                <span>₹{selectedBill.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[14px] leading-[20px]">
                <span>GST (5%)</span>
                <span>₹{selectedBill.gst_5_percent.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[20px] leading-[24px] font-bold border-t border-stone-300 pt-2">
                <span>Grand Total</span>
                <span>₹{selectedBill.grand_total.toFixed(2)}</span>
              </div>
            </div>

            {/* Mark Paid Buttons */}
            <div className="grid grid-cols-3 gap-4 pt-2">
              {['UPI', 'CASH', 'CARD'].map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => handleMarkPaid(method)}
                  className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[14px] leading-[20px] font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Mark Paid ({method})
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="h-full rounded-2xl bg-[#14171C] border border-white/10 p-6 flex flex-col items-center justify-center text-stone-400 gap-2">
            <Receipt className="w-10 h-10 opacity-50" />
            <p className="text-[14px] leading-[20px]">
              Select a table on the left to generate its itemized GST bill.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
