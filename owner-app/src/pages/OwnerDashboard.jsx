import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Layers,
  ClipboardCheck,
  Users,
  MapPin,
  Sparkles,
  HardDrive,
  Star,
  LogOut,
  Plus,
  Upload,
  Trash2,
} from 'lucide-react';
import { api } from '../services/api';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'menu', label: 'Menu & Prices', icon: UtensilsCrossed },
  { id: 'combos', label: 'Combos & Offers', icon: Layers },
  { id: 'approvals', label: 'Orders & Approvals', icon: ClipboardCheck },
  { id: 'staff', label: 'Staff & Tables', icon: Users },
  { id: 'location', label: 'Hotel Location', icon: MapPin },
  { id: 'ai', label: 'AI Insights', icon: Sparkles },
  { id: 'system', label: 'Backups & Health', icon: HardDrive },
  { id: 'reviews', label: 'Reviews', icon: Star },
];

export function OwnerDashboard() {
  const navigate = useNavigate();
  const ownerName = localStorage.getItem('owner_name') || 'Owner';
  const [tab, setTab] = useState('overview');
  const [analytics, setAnalytics] = useState({});
  const [menu, setMenu] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [combos, setCombos] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [staff, setStaff] = useState([]);
  const [tables, setTables] = useState([]);
  const [locForm, setLocForm] = useState({ lat: 13.926911, lng: 75.580395, radius_meters: 75, max_accuracy_meters: 150 });
  const [secEvents, setSecEvents] = useState([]);
  const [aiEng, setAiEng] = useState(null);
  const [aiForecast, setAiForecast] = useState(null);
  const [sysHealth, setSysHealth] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [toast, setToast] = useState('');

  // New Dish Form
  const [newDish, setNewDish] = useState({ name: '', diet_type: 'VEG', category: 'CURRIES', station: 'MAIN_KITCHEN', price: 240, cost_price: 90, image_url: '' });
  // Edit Existing Dish (Price & Photo)
  const [editingDish, setEditingDish] = useState(null);
  const [undoLog, setUndoLog] = useState(null);
  // New Combo Form
  const [newCombo, setNewCombo] = useState({ title: '', diet_type: 'VEG', combo_price: 399, itemIds: [] });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadAll = async () => {
    const [a, m, al, c, ap, s, t, l, se, eng, f, sh, rv] = await Promise.all([
      api.getAnalytics().catch(() => ({})),
      api.getMenu().catch(() => []),
      api.getAuditLogs().catch(() => []),
      api.getCombos().catch(() => []),
      api.getPendingApprovals().catch(() => []),
      api.getStaff().catch(() => []),
      api.getTables().catch(() => []),
      api.getLocation().catch(() => null),
      api.getSecurityEvents().catch(() => []),
      api.getMenuEngineering().catch(() => null),
      api.getDemandForecast().catch(() => null),
      api.getSystemHealth().catch(() => null),
      api.getReviews().catch(() => []),
    ]);
    setAnalytics(a);
    setMenu(m);
    setAuditLogs(al);
    setCombos(c);
    setApprovals(ap);
    setStaff(s);
    setTables(t);
    if (l) setLocForm(l);
    setSecEvents(se);
    setAiEng(eng);
    setAiForecast(f);
    setSysHealth(sh);
    setReviews(rv);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('owner_token');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#0E0A09] text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#17110F] border-b lg:border-b-0 lg:border-r border-white/10 p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-[#F1B434] font-bold">
              Tikka House
            </span>
            <h1 className="text-base font-bold">{ownerName}</h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-stone-300 cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#F1B434] text-black font-bold'
                    : 'text-stone-300 hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {t.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 overflow-y-auto flex flex-col gap-5">
        {toast && (
          <div className="rounded-xl bg-emerald-500/20 border border-emerald-400 px-4 py-2 text-xs font-bold text-emerald-200">
            {toast}
          </div>
        )}

        {tab === 'overview' && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-[#17110F] border border-white/10">
              <span className="text-xs text-stone-400">Orders Today</span>
              <p className="text-2xl font-bold text-[#F1B434] mt-1">{analytics.orders_today || 0}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#17110F] border border-white/10">
              <span className="text-xs text-stone-400">Tables Busy</span>
              <p className="text-2xl font-bold text-white mt-1">{analytics.tables_busy || 0}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#17110F] border border-white/10">
              <span className="text-xs text-stone-400">Pending Approvals</span>
              <p className="text-2xl font-bold text-amber-400 mt-1">{approvals.length}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#17110F] border border-white/10">
              <span className="text-xs text-stone-400">Sold Out Items</span>
              <p className="text-2xl font-bold text-red-400 mt-1">
                {menu.filter((m) => !m.in_stock).length}
              </p>
            </div>
          </div>
        )}

        {tab === 'menu' && (
          <div className="flex flex-col gap-5">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await api.createMenuItem(newDish);
                setNewDish({ name: '', diet_type: 'VEG', category: 'CURRIES', station: 'MAIN_KITCHEN', price: 240, cost_price: 90, image_url: '' });
                notify('Dish added ✓');
                loadAll();
              }}
              className="p-4 rounded-2xl bg-[#17110F] border border-[#F1B434]/30 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
            >
              <label className="sm:col-span-2 text-xs text-stone-300 flex flex-col gap-1">
                Dish Name
                <input
                  required
                  value={newDish.name}
                  onChange={(e) => setNewDish((p) => ({ ...p, name: e.target.value }))}
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                />
              </label>
              <label className="text-xs text-stone-300 flex flex-col gap-1">
                Diet
                <select
                  value={newDish.diet_type}
                  onChange={(e) => setNewDish((p) => ({ ...p, diet_type: e.target.value }))}
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                >
                  <option value="VEG">VEG</option>
                  <option value="NON_VEG">NON_VEG</option>
                </select>
              </label>
              <label className="text-xs text-stone-300 flex flex-col gap-1">
                Price (₹)
                <input
                  type="number"
                  required
                  value={newDish.price}
                  onChange={(e) => setNewDish((p) => ({ ...p, price: Number(e.target.value) }))}
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                />
              </label>
              <label className="text-xs text-stone-300 flex flex-col gap-1">
                Upload Image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const res = await api.uploadDishImage(f);
                    setNewDish((p) => ({ ...p, image_url: res.image_url }));
                    notify('Image uploaded ✓');
                  }}
                  className="text-[11px]"
                />
              </label>
              <button
                type="submit"
                className="py-2 px-4 rounded-xl bg-[#F1B434] text-black text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Dish
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {menu.map((m) => (
                <div key={m.id} className="p-3.5 rounded-xl bg-[#17110F] border border-white/10 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-white block truncate">{m.name}</span>
                    <span className="text-[11px] text-stone-400">
                      {m.category} • {m.diet_type} • ₹{m.price}
                    </span>
                    {!m.in_stock && m.stock_updated_by_name && (
                      <span className="text-[10px] text-red-400 block">
                        Sold Out by {m.stock_updated_by_name}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingDish({ ...m })}
                      className="px-2.5 py-1 rounded-lg bg-[#F1B434]/20 hover:bg-[#F1B434]/30 text-[#F1B434] text-[11px] font-bold cursor-pointer"
                    >
                      Edit Price/Photo
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.toggleStock(m.id, !m.in_stock, m.in_stock ? 'Marked out by Owner' : null);
                        loadAll();
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        m.in_stock ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                      }`}
                    >
                      {m.in_stock ? 'In Stock' : 'Sold Out'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.archiveMenuItem(m.id);
                        loadAll();
                      }}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-stone-400 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {editingDish && (
              <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await api.patchMenuPrice(editingDish.id, {
                      price: Number(editingDish.price),
                      cost_price: Number(editingDish.cost_price || 0),
                      reason: 'Owner price update',
                    });
                    if (editingDish.image_url !== undefined) {
                      await api.updateMenuItem(editingDish.id, { image_url: editingDish.image_url });
                    }
                    setUndoLog({ id: res.audit_log_id, name: editingDish.name });
                    setEditingDish(null);
                    notify('Price & photo updated ✓');
                    loadAll();
                  }}
                  className="w-full max-w-md rounded-2xl bg-[#17110F] border border-[#F1B434]/50 p-5 flex flex-col gap-3"
                >
                  <h3 className="text-sm font-bold text-[#F1B434]">Edit {editingDish.name}</h3>
                  <label className="text-xs text-stone-300 flex flex-col gap-1">
                    Selling Price (₹)
                    <input
                      type="number"
                      min={1}
                      required
                      value={editingDish.price}
                      onChange={(e) => setEditingDish((p) => ({ ...p, price: e.target.value }))}
                      className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                    />
                  </label>
                  <label className="text-xs text-stone-300 flex flex-col gap-1">
                    Cost Price (₹)
                    <input
                      type="number"
                      min={0}
                      value={editingDish.cost_price || 0}
                      onChange={(e) => setEditingDish((p) => ({ ...p, cost_price: e.target.value }))}
                      className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                    />
                  </label>
                  <label className="text-xs text-stone-300 flex flex-col gap-1">
                    Photo URL
                    <input
                      type="text"
                      value={editingDish.image_url || ''}
                      onChange={(e) => setEditingDish((p) => ({ ...p, image_url: e.target.value }))}
                      placeholder="/uploads/dishes/... or https://..."
                      className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                    />
                  </label>
                  <label className="text-xs text-stone-300 flex flex-col gap-1">
                    Or Upload New Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const up = await api.uploadDishImage(f);
                        setEditingDish((p) => ({ ...p, image_url: up.image_url }));
                        notify('Photo uploaded ✓');
                      }}
                      className="text-[11px]"
                    />
                  </label>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingDish(null)}
                      className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#F1B434] text-black text-xs font-bold cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            )}

            {undoLog && (
              <div className="rounded-xl bg-amber-500/20 border border-amber-400 px-4 py-2 flex items-center justify-between text-xs">
                <span>Updated <b>{undoLog.name}</b></span>
                <button
                  type="button"
                  onClick={async () => {
                    await api.undoMenuAudit(undoLog.id);
                    setUndoLog(null);
                    notify('Reverted ✓');
                    loadAll();
                  }}
                  className="px-3 py-1 rounded-lg bg-[#F1B434] text-black font-bold cursor-pointer"
                >
                  Undo
                </button>
              </div>
            )}

            {auditLogs.length > 0 && (
              <div className="p-4 rounded-2xl bg-[#17110F] border border-white/10">
                <h3 className="text-xs font-bold uppercase text-[#F1B434] mb-2">Price &amp; Stock Audit History</h3>
                <div className="max-h-48 overflow-y-auto flex flex-col gap-1.5 text-xs">
                  {auditLogs.map((l) => (
                    <div key={l.id} className="flex justify-between text-stone-300 border-b border-white/5 pb-1">
                      <span>{l.dish_name} — <b>{l.action}</b> ({l.actor_name})</span>
                      <span className="text-stone-500">{l.reason || ''}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'combos' && (
          <div className="flex flex-col gap-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (newCombo.itemIds.length < 2) {
                  notify('Select at least 2 dishes for a combo');
                  return;
                }
                await api.createCombo({
                  title: newCombo.title,
                  diet_type: newCombo.diet_type,
                  combo_price: Number(newCombo.combo_price),
                  items: newCombo.itemIds.map((id) => ({ menu_item_id: id, qty: 1 })),
                });
                setNewCombo({ title: '', diet_type: 'VEG', combo_price: 399, itemIds: [] });
                notify('Combo created ✓');
                loadAll();
              }}
              className="p-4 rounded-2xl bg-[#17110F] border border-[#F1B434]/30 flex flex-col gap-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  value={newCombo.title}
                  onChange={(e) => setNewCombo((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Combo Title"
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white"
                />
                <select
                  value={newCombo.diet_type}
                  onChange={(e) => setNewCombo((p) => ({ ...p, diet_type: e.target.value }))}
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white"
                >
                  <option value="VEG">VEG</option>
                  <option value="NON_VEG">NON_VEG</option>
                </select>
                <input
                  type="number"
                  required
                  value={newCombo.combo_price}
                  onChange={(e) => setNewCombo((p) => ({ ...p, combo_price: e.target.value }))}
                  placeholder="Combo Price (₹)"
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                {menu.map((m) => {
                  const picked = newCombo.itemIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setNewCombo((p) => ({
                          ...p,
                          itemIds: picked ? p.itemIds.filter((x) => x !== m.id) : [...p.itemIds, m.id],
                        }))
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] cursor-pointer ${
                        picked ? 'bg-[#F1B434] text-black font-bold' : 'bg-white/10 text-stone-300'
                      }`}
                    >
                      {m.name} (₹{m.price})
                    </button>
                  );
                })}
              </div>
              <button type="submit" className="w-fit px-4 py-2 rounded-xl bg-[#F1B434] text-black text-xs font-bold cursor-pointer">
                Create Combo
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {combos.map((c) => (
                <div key={c.id} className="p-4 rounded-xl bg-[#17110F] border border-white/10 flex justify-between items-center">
                  <div>
                    <span className="text-sm font-bold text-white block">{c.title}</span>
                    <span className="text-xs text-[#F1B434]">₹{c.combo_price} (Normal ₹{c.normal_total})</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.toggleCombo(c.id);
                      loadAll();
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      c.is_active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-stone-400'
                    }`}
                  >
                    {c.is_active ? 'Active' : 'Paused'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'approvals' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {approvals.length === 0 ? (
              <p className="text-xs text-stone-400">No pending waiter approvals.</p>
            ) : (
              approvals.map((b) => (
                <div key={b.batch_id} className="p-4 rounded-xl bg-[#17110F] border border-amber-400/40 flex flex-col gap-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-[#F1B434]">Table #{b.table_no} • Batch #{b.batch_id}</span>
                    <span>₹{b.batch_total}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.approveBatch(b.batch_id);
                        notify('Approved ✓');
                        loadAll();
                      }}
                      className="flex-1 py-2 rounded-lg bg-emerald-500 text-black text-xs font-bold cursor-pointer"
                    >
                      Approve &amp; Send to Chef
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.rejectBatch(b.batch_id, 'Rejected by Owner');
                        loadAll();
                      }}
                      className="px-3 py-2 rounded-lg bg-red-500/20 text-red-300 text-xs font-bold cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'staff' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tables.map((t) => (
              <div key={t.table_no} className="p-4 rounded-xl bg-[#17110F] border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-white block">Table #{t.table_no}</span>
                  <span className="text-xs text-stone-400">QR: {t.qr_id} • PIN: {t.daily_pin}</span>
                </div>
                <select
                  value={t.assigned_waiter_id || ''}
                  onChange={async (e) => {
                    await api.assignWaiter(t.table_no, Number(e.target.value));
                    loadAll();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white"
                >
                  {staff.filter((s) => s.role === 'WAITER').map((w) => (
                    <option key={w.id} value={w.id}>{w.full_name}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}

        {tab === 'location' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await api.updateLocation({
                lat: Number(locForm.lat),
                lng: Number(locForm.lng),
                radius_meters: Number(locForm.radius_meters),
                max_accuracy_meters: Number(locForm.max_accuracy_meters),
              });
              notify('Hotel location updated ✓');
              loadAll();
            }}
            className="p-5 rounded-2xl bg-[#17110F] border border-[#F1B434]/30 flex flex-col gap-4"
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <input type="number" step="any" value={locForm.lat} onChange={(e) => setLocForm((p) => ({ ...p, lat: e.target.value }))} className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs" />
              <input type="number" step="any" value={locForm.lng} onChange={(e) => setLocForm((p) => ({ ...p, lng: e.target.value }))} className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs" />
              <input type="number" min={25} max={500} value={locForm.radius_meters} onChange={(e) => setLocForm((p) => ({ ...p, radius_meters: e.target.value }))} className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs" />
              <input type="number" min={50} max={250} value={locForm.max_accuracy_meters} onChange={(e) => setLocForm((p) => ({ ...p, max_accuracy_meters: e.target.value }))} className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs" />
            </div>
            <button type="submit" className="w-fit px-5 py-2 rounded-xl bg-[#F1B434] text-black text-xs font-bold cursor-pointer">
              Save Hotel Location
            </button>
            <div className="text-xs text-stone-400">Blocked VPN/Spoof Alerts: {secEvents.length}</div>
          </form>
        )}

        {tab === 'ai' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#17110F] border border-white/10 flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold uppercase text-[#F1B434]">Menu Engineering</h3>
                <button type="button" onClick={async () => { await api.generateCombos(); loadAll(); }} className="px-3 py-1 rounded-lg bg-[#F1B434] text-black text-xs font-bold cursor-pointer">
                  Generate Combo
                </button>
              </div>
              {aiEng && (
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  {['STAR', 'PLOWHORSE', 'PUZZLE', 'DOG'].map((q) => (
                    <div key={q} className="p-2 rounded-lg bg-black/30">
                      <span className="text-[10px] text-stone-400 block">{q}</span>
                      <span className="font-bold">{aiEng.items.filter((i) => i.quadrant === q).length}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="p-4 rounded-2xl bg-[#17110F] border border-white/10 flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold uppercase text-[#F1B434]">Demand Forecast</h3>
                <button type="button" onClick={async () => { await api.retrainAI(); notify('AI models retrained ✓'); }} className="px-3 py-1 rounded-lg bg-white/10 text-xs font-bold cursor-pointer">
                  Retrain AI
                </button>
              </div>
              {(aiForecast?.tomorrow_prep || []).slice(0, 5).map((p) => (
                <div key={p.dish_name} className="flex justify-between text-xs">
                  <span>{p.dish_name}</span>
                  <span className="text-[#F1B434] font-bold">Prep {p.total_to_prep}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'system' && (
          <div className="p-5 rounded-2xl bg-[#17110F] border border-white/10 flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-[#F1B434]">Backups &amp; System Health</h3>
              <button
                type="button"
                onClick={async () => {
                  await api.runBackup();
                  notify('Backup created ✓');
                  loadAll();
                }}
                className="px-4 py-2 rounded-xl bg-[#F1B434] text-black text-xs font-bold cursor-pointer"
              >
                Run Backup Now
              </button>
            </div>
            {sysHealth && (
              <div className="text-xs text-stone-300 flex flex-wrap gap-3">
                <span>DB: <b>{sysHealth.database}</b></span>
                <span>Redis: <b>{sysHealth.redis}</b></span>
                <span>Backups: <b>{sysHealth.backups?.length || 0}</b></span>
              </div>
            )}
          </div>
        )}

        {tab === 'reviews' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {reviews.map((r) => (
              <div key={r.id} className="p-4 rounded-xl bg-[#17110F] border border-white/10 flex justify-between text-xs">
                <span>Table #{r.table_no}</span>
                <span className="text-[#F1B434] font-bold">{r.rating}/5 ★</span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
