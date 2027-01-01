import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  Users,
  UtensilsCrossed,
  ShoppingBag,
  MessageCircle,
  LogOut,
  Star,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { api } from '../services/api';

export function OwnerDashboard() {
  const navigate = useNavigate();
  const ownerName = localStorage.getItem('owner_name') || 'Owner';

  const [analytics, setAnalytics] = useState({
    orders_today: 0,
    tables_busy: 0,
    staff_on_shift: 4,
    total_menu_items: 26,
    daily_sales_total: 0,
    seven_day_revenue: [
      { day: 'Mon', total: 14200 },
      { day: 'Tue', total: 16800 },
      { day: 'Wed', total: 15400 },
      { day: 'Thu', total: 19100 },
      { day: 'Fri', total: 24500 },
      { day: 'Sat', total: 31200 },
      { day: 'Today', total: 18450 },
    ],
  });
  const [menu, setMenu] = useState([]);
  const [staff, setStaff] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [tables, setTables] = useState([]);
  const [securityEvents, setSecurityEvents] = useState([]);
  const [locForm, setLocForm] = useState({
    lat: 13.926911,
    lng: 75.580395,
    radius_meters: 75,
    max_accuracy_meters: 150,
    updated_at: null,
  });
  const [locAccuracy, setLocAccuracy] = useState(null);
  const [locSampling, setLocSampling] = useState(false);
  const [locMsg, setLocMsg] = useState('');
  const [locError, setLocError] = useState('');
  const [aiEng, setAiEng] = useState(null);
  const [aiForecast, setAiForecast] = useState(null);
  const [aiModels, setAiModels] = useState([]);
  const [retraining, setRetraining] = useState(false);

  const loadData = async () => {
    try {
      const [aData, mData, sData, rData, tData, secData, locData, engData, fData, modData] = await Promise.all([
        api.getOwnerAnalytics(),
        api.getMenu(),
        api.getOwnerStaff(),
        api.getOwnerReviews(),
        api.getTables(),
        api.getOwnerSecurityEvents().catch(() => []),
        api.getOwnerLocation().catch(() => null),
        api.getOwnerMenuEngineering(30).catch(() => null),
        api.getOwnerDemandForecast(7).catch(() => null),
        api.getOwnerModelRuns().catch(() => []),
      ]);
      setAnalytics(aData);
      setMenu(mData);
      setStaff(sData);
      setReviews(rData);
      setTables(tData);
      setSecurityEvents(secData);
      if (locData) setLocForm(locData);
      if (engData) setAiEng(engData);
      if (fData) setAiForecast(fData);
      if (Array.isArray(modData)) setAiModels(modData);
    } catch {
      // ignore
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocError('Geolocation is not supported in this browser.');
      return;
    }
    setLocSampling(true);
    setLocError('');
    setLocMsg('');
    let best = null;
    let watchId = null;

    const finish = () => {
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      setLocSampling(false);
      if (best) {
        setLocForm((prev) => ({
          ...prev,
          lat: Number(best.lat.toFixed(6)),
          lng: Number(best.lng.toFixed(6)),
        }));
        setLocAccuracy(best.accuracy);
      }
    };

    const timer = setTimeout(finish, 6500);
    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const acc = Math.round(pos.coords.accuracy || 999);
        if (!best || acc < best.accuracy) {
          best = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: acc };
          setLocAccuracy(acc);
        }
        if (acc <= 35) {
          clearTimeout(timer);
          finish();
        }
      },
      () => {
        clearTimeout(timer);
        setLocSampling(false);
        setLocError('Could not read GPS location. Check browser permission.');
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
    );
  };

  const handleSaveLocation = async (e) => {
    e.preventDefault();
    setLocError('');
    setLocMsg('');
    try {
      const saved = await api.updateOwnerLocation({
        lat: Number(locForm.lat),
        lng: Number(locForm.lng),
        radius_meters: Number(locForm.radius_meters),
        max_accuracy_meters: Number(locForm.max_accuracy_meters),
        accuracy_meters: locAccuracy,
      });
      setLocForm(saved);
      setLocAccuracy(null);
      setLocMsg('Hotel location updated ✓ — active immediately');
    } catch (err) {
      setLocError(err.message || 'Failed to update hotel location');
    }
  };

  const handleAssignWaiter = async (tableNo, waiterId) => {
    await api.assignTableWaiter(tableNo, Number(waiterId));
    loadData();
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleStock = async (itemId) => {
    await api.toggleMenuStock(itemId);
    loadData();
  };

  const handleLogout = () => {
    localStorage.removeItem('owner_token');
    localStorage.removeItem('owner_role');
    localStorage.removeItem('owner_name');
    navigate('/owner/login');
  };

  const maxRev = Math.max(...analytics.seven_day_revenue.map((d) => d.total), 1);

  const whatsappText = encodeURIComponent(
    `Tikka House Daily Report:\nOrders Today: ${analytics.orders_today}\nTables Busy: ${analytics.tables_busy}\nDaily Sales: ₹${analytics.daily_sales_total}`
  );

  return (
    <div className="min-h-screen bg-[#0B0D10] text-white p-6 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-[12px] font-mono-num uppercase tracking-widest text-[#E5A93B]">
            SmartDine OS • Owner Command ({ownerName})
          </p>
          <h1 className="text-[22px] font-bold mt-1">
            Executive Analytics & Control
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={`https://wa.me/?text=${whatsappText}`}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[13px] font-medium flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            Send Daily Report to WhatsApp
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[13px] font-medium flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Orders Today', value: analytics.orders_today, icon: ShoppingBag },
          { label: 'Tables Busy', value: analytics.tables_busy, icon: Users },
          { label: 'Staff Accounts Active', value: staff.length || analytics.staff_on_shift, icon: TrendingUp },
          { label: 'Menu Items', value: analytics.total_menu_items, icon: UtensilsCrossed },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl bg-[#14171C] border border-[#E5A93B]/25 p-5 flex items-center justify-between"
            >
              <div>
                <p className="text-[11px] text-stone-400 uppercase font-mono-num">
                  {kpi.label}
                </p>
                <p className="text-[28px] font-bold text-[#E5A93B] mt-1">
                  {kpi.value}
                </p>
              </div>
              <Icon className="w-8 h-8 text-[#E5A93B]/60" />
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day Revenue Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-[#14171C] border border-white/10 p-6 flex flex-col gap-4">
          <h2 className="text-[16px] font-bold text-[#E5A93B]">
            7-Day Revenue Overview
          </h2>
          <div className="flex items-end justify-between gap-3 h-48 pt-4">
            {analytics.seven_day_revenue.map((d) => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div
                  style={{ height: `${Math.round((d.total / maxRev) * 100)}%` }}
                  className="w-full rounded-t-lg bg-gradient-to-t from-[#b8860b] to-[#E5A93B] min-h-[12px]"
                  title={`₹${d.total}`}
                />
                <span className="text-[12px] font-mono-num text-stone-400">
                  {d.day}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Live Menu & Stock Control */}
        <div className="lg:col-span-5 rounded-2xl bg-[#14171C] border border-white/10 p-6 flex flex-col gap-4 max-h-80 overflow-y-auto custom-scroll">
          <h2 className="text-[16px] font-bold text-[#E5A93B]">
            Live Menu & Stock Control
          </h2>
          <div className="flex flex-col gap-2">
            {menu.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-2 rounded-xl bg-black/30 border border-white/5"
              >
                <span className="text-[13px] truncate pr-2">{item.name}</span>
                <button
                  type="button"
                  onClick={() => handleToggleStock(item.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-num font-bold cursor-pointer ${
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

      {/* Staff Directory & Customer 5-Star Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#14171C] border border-white/10 p-6 flex flex-col gap-3">
          <h2 className="text-[16px] font-bold text-[#E5A93B]">Staff Directory</h2>
          <div className="flex flex-col gap-2">
            {staff.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between p-3 rounded-xl bg-black/30 border border-white/5 text-sm"
              >
                <span>{u.full_name} ({u.username})</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E5A93B]/20 text-[#E5A93B] text-xs font-mono-num">
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#14171C] border border-white/10 p-6 flex flex-col gap-3 max-h-72 overflow-y-auto custom-scroll">
          <h2 className="text-[16px] font-bold text-[#E5A93B]">
            Customer 5-Star Reviews
          </h2>
          {reviews.length === 0 ? (
            <p className="text-xs text-stone-500">No guest reviews submitted yet.</p>
          ) : (
            reviews.map((r) => (
              <div
                key={r.id}
                className="p-3 rounded-xl bg-black/30 border border-white/5 flex items-center justify-between"
              >
                <div>
                  <span className="text-xs font-bold text-white">Table #{r.table_no}</span>
                  <div className="flex gap-1 mt-1">
                    {(r.tags || []).map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] text-stone-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="flex items-center gap-1 text-[#E5A93B] font-bold text-sm">
                  <Star className="w-4 h-4 fill-[#E5A93B]" /> {r.rating}/5
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Table-Waiter Assignment & Blocked VPN / Spoof Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="rounded-2xl bg-[#13171D] border border-white/10 p-5 flex flex-col gap-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#E5A93B]">
            Table–Waiter Assignment
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tables.map((t) => {
              const waiters = staff.filter((s) => s.role === 'WAITER');
              return (
                <div key={t.table_no} className="p-3 rounded-xl bg-black/30 border border-white/10 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-white block">Table #{t.table_no}</span>
                    <span className="text-[10px] text-stone-400">{t.status}</span>
                  </div>
                  <select
                    value={t.assigned_waiter_id || ''}
                    onChange={(e) => handleAssignWaiter(t.table_no, e.target.value)}
                    className="px-2 py-1 rounded-lg bg-[#0B0D10] border border-white/15 text-xs text-white"
                  >
                    <option value="" disabled>Assign Waiter</option>
                    {waiters.map((w) => (
                      <option key={w.id} value={w.id}>{w.full_name}</option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-[#13171D] border border-white/10 p-5 flex flex-col gap-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-red-400">
            Blocked VPN / Spoof Alerts ({securityEvents.length})
          </h2>
          {securityEvents.length === 0 ? (
            <p className="text-xs text-stone-400">No blocked VPN or spoof attempts recorded.</p>
          ) : (
            <div className="max-h-56 overflow-y-auto flex flex-col gap-2">
              {securityEvents.map((ev) => (
                <div key={ev.id} className="p-2.5 rounded-xl bg-red-950/30 border border-red-500/30 text-xs flex items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-red-300">{ev.error_code}</span>
                    <span className="text-stone-300 block">{ev.reason}</span>
                  </div>
                  <span className="text-[10px] text-stone-400 shrink-0">
                    {ev.table_no ? `Table #${ev.table_no}` : 'Staff'} • {ev.masked_ip}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hotel Location & Geofence Card */}
      <form
        onSubmit={handleSaveLocation}
        className="mt-6 rounded-2xl bg-[#13171D] border border-[#E5A93B]/40 p-5 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#E5A93B] flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Hotel Location &amp; Geofence
            </h2>
            {locForm.updated_at && (
              <p className="text-[11px] text-stone-400 mt-0.5">
                Last updated: {new Date(locForm.updated_at).toLocaleString()}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`https://www.google.com/maps?q=${locForm.lat},${locForm.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Preview on Google Maps
            </a>
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={locSampling}
              className="px-3.5 py-1.5 rounded-lg bg-[#E5A93B] hover:brightness-110 text-black text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {locSampling ? 'Locking GPS...' : 'Use My Current Location'}
            </button>
          </div>
        </div>

        {locAccuracy != null && (
          <div
            className={`rounded-xl p-3 text-xs font-semibold ${
              locAccuracy > 200
                ? 'bg-amber-500/20 border border-amber-400 text-amber-200'
                : 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300'
            }`}
          >
            Signal accuracy: ±{locAccuracy}m
            {locAccuracy > 200 &&
              ' — Low accuracy (likely Wi-Fi/IP fallback). Try on your phone with GPS ON, or paste coordinates from Google Maps.'}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="flex flex-col gap-1 text-xs text-stone-300">
            Latitude
            <input
              type="number"
              step="any"
              value={locForm.lat}
              onChange={(e) => {
                setLocAccuracy(null);
                setLocForm((p) => ({ ...p, lat: e.target.value }));
              }}
              className="px-3 py-2 rounded-lg bg-[#0B0D10] border border-white/15 text-white text-xs"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-stone-300">
            Longitude
            <input
              type="number"
              step="any"
              value={locForm.lng}
              onChange={(e) => {
                setLocAccuracy(null);
                setLocForm((p) => ({ ...p, lng: e.target.value }));
              }}
              className="px-3 py-2 rounded-lg bg-[#0B0D10] border border-white/15 text-white text-xs"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-stone-300">
            Allowed Radius (m)
            <input
              type="number"
              min={25}
              max={500}
              value={locForm.radius_meters}
              onChange={(e) => setLocForm((p) => ({ ...p, radius_meters: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-[#0B0D10] border border-white/15 text-white text-xs"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-stone-300">
            Max GPS Accuracy (m)
            <input
              type="number"
              min={50}
              max={500}
              value={locForm.max_accuracy_meters}
              onChange={(e) => setLocForm((p) => ({ ...p, max_accuracy_meters: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-[#0B0D10] border border-white/15 text-white text-xs"
            />
          </label>
        </div>

        {locError && <p className="text-xs font-semibold text-red-400">{locError}</p>}
        {locMsg && <p className="text-xs font-semibold text-emerald-400">{locMsg}</p>}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={locAccuracy !== null && locAccuracy > 200}
            className="px-5 py-2 rounded-xl bg-[#E5A93B] hover:brightness-110 disabled:opacity-40 text-black text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Save Hotel Location
          </button>
        </div>
      </form>

      {/* AI Insights: Menu Engineering, Demand Forecast & Model Health */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#13171D] border border-white/10 p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#E5A93B]">
              AI Menu Engineering &amp; Combos
            </h2>
            <button
              type="button"
              onClick={async () => {
                await api.generateOwnerCombos();
                loadData();
              }}
              className="px-3 py-1 rounded-lg bg-[#E5A93B] text-black text-xs font-bold cursor-pointer"
            >
              Generate Combo
            </button>
          </div>
          {aiEng && (
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              {['STAR', 'PLOWHORSE', 'PUZZLE', 'DOG'].map((q) => (
                <div key={q} className="p-2 rounded-xl bg-black/30 border border-white/10">
                  <span className="text-[10px] text-stone-400 block">{q}</span>
                  <span className="font-bold text-white text-sm">
                    {aiEng.items.filter((i) => i.quadrant === q).length}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
            {(aiEng?.combos || []).map((c) => (
              <div key={c.id} className="p-3 rounded-xl bg-black/30 border border-white/10 text-xs flex flex-col gap-1.5">
                <div className="flex justify-between font-bold text-white">
                  <span>{c.title}</span>
                  <span className="text-[#E5A93B]">₹{c.suggested_price} (vs ₹{c.normal_total})</span>
                </div>
                <p className="text-[11px] text-stone-400">{c.rationale}</p>
                {c.status === 'PENDING' ? (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.approveOwnerCombo(c.id);
                        loadData();
                      }}
                      className="px-3 py-1 rounded bg-emerald-500 text-black font-bold cursor-pointer"
                    >
                      Approve Combo
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.dismissOwnerCombo(c.id);
                        loadData();
                      }}
                      className="px-3 py-1 rounded bg-white/10 text-stone-300 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                ) : (
                  <span className="text-[10px] font-bold text-emerald-400">Status: {c.status}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#13171D] border border-white/10 p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#E5A93B]">
              Tomorrow&apos;s Demand Forecast &amp; AI Models
            </h2>
            <button
              type="button"
              disabled={retraining}
              onClick={async () => {
                setRetraining(true);
                await api.retrainOwnerAI().catch(() => {});
                setRetraining(false);
                loadData();
              }}
              className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {retraining ? 'Retraining...' : 'Retrain AI Models'}
            </button>
          </div>
          {aiForecast?.tomorrow_prep && (
            <div className="max-h-40 overflow-y-auto flex flex-col gap-1.5 text-xs">
              {aiForecast.tomorrow_prep.slice(0, 6).map((p) => (
                <div key={p.dish_name} className="flex justify-between p-2 rounded-lg bg-black/30 border border-white/5">
                  <span className="text-white font-medium">{p.dish_name}</span>
                  <span className="text-[#E5A93B] font-bold">
                    Prep {p.total_to_prep} ({p.boost_tag})
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="text-[11px] text-stone-400 flex flex-wrap gap-2 pt-1">
            {aiModels.slice(0, 4).map((m) => (
              <span key={m.id} className="px-2 py-0.5 rounded bg-white/5 border border-white/10">
                {m.model_name}: {m.row_count} rows
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
