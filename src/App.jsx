import React, { useState, useEffect, useRef } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
  useNavigate,
  useLocation,
} from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  ClipboardList,
  ChevronUp,
  ChevronDown,
  Volume2,
  VolumeX,
  Briefcase,
} from 'lucide-react';
import { INITIAL_MENU } from './data/menu';
import { TablePass } from './components/TablePass';
import { RoyalThali } from './components/RoyalThali';
import { ChafingDishes } from './components/ChafingDishes';
import { OrderSlip } from './components/OrderSlip';
import { DemoControls } from './components/DemoControls';
import { FoodPhoto } from './components/FoodPhoto';
import { WaiterDashboard } from './pages/WaiterDashboard';
import { KitchenDashboard } from './pages/KitchenDashboard';
import { BillingDashboard } from './pages/BillingDashboard';
import { api, connectWS } from './services/api';
import {
  playMetallicClink,
  playRegisterChime,
  setSoundMuted,
} from './utils/sounds';

function StaffModeSwitcher() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const modes = [
    { label: 'Customer (Table #4)', path: '/table/4' },
    { label: 'Waiter Floor', path: '/waiter' },
    { label: 'Kitchen (KDS)', path: '/kitchen' },
    { label: 'Billing Desk', path: '/billing' },
  ];

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="rounded-2xl bg-[#14171C]/95 backdrop-blur-md border border-white/20 p-2 shadow-2xl flex flex-col gap-1 min-w-[180px]"
          >
            {modes.map((m) => (
              <button
                key={m.path}
                type="button"
                onClick={() => {
                  navigate(m.path);
                  setOpen(false);
                }}
                className={`px-3 py-2 rounded-xl text-left text-[12px] leading-[16px] font-medium transition cursor-pointer ${
                  location.pathname === m.path
                    ? 'bg-[#f5b82e] text-[#1f1a17] font-bold'
                    : 'text-white/85 hover:bg-white/10'
                }`}
              >
                {m.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="px-3 py-2 rounded-full bg-[#14171C]/90 backdrop-blur-md border border-white/25 text-[#f5b82e] text-[12px] leading-[16px] font-medium shadow-xl flex items-center gap-2 hover:bg-[#14171C] transition cursor-pointer"
      >
        <Briefcase className="w-4 h-4" />
        Staff Mode
      </button>
    </div>
  );
}

function CustomerTableView() {
  const { tableNo } = useParams();
  const tableNumber = Number(tableNo) || 4;

  const [verified, setVerified] = useState(
    () => Boolean(sessionStorage.getItem(`smartdine_session_${tableNumber}`))
  );
  const [sessionEnded, setSessionEnded] = useState(false);
  const [currentUser, setCurrentUser] = useState('Vikram');
  const [menu, setMenu] = useState(INITIAL_MENU);
  const [draftItems, setDraftItems] = useState([]);
  const [sentBatches, setSentBatches] = useState([]);
  const [billRequested, setBillRequested] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [flyingDish, setFlyingDish] = useState(null);
  const [stageScale, setStageScale] = useState(1);

  const menuStripRef = useRef(null);

  useEffect(() => {
    const updateScale = () => {
      const scaleX = window.innerWidth / 1344;
      const scaleY = window.innerHeight / 756;
      setStageScale(Math.min(scaleX, scaleY));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Fetch live menu stock from backend
  useEffect(() => {
    api
      .getMenu()
      .then((backendMenu) => {
        if (!Array.isArray(backendMenu) || backendMenu.length === 0) return;
        setMenu((prev) =>
          prev.map((localDish) => {
            const match = backendMenu.find(
              (b) => b.name.toLowerCase() === localDish.name.toLowerCase()
            );
            return match
              ? { ...localDish, backendId: match.id, in_stock: match.in_stock, station: match.station }
              : localDish;
          })
        );
      })
      .catch(() => {
        // stay on local mock menu if backend offline
      });
  }, []);

  // Connect WebSocket for live stock, kitchen status, and session reset
  useEffect(() => {
    if (!verified) return;
    const disconnect = connectWS(`/ws/table/${tableNumber}`, (msg) => {
      if (msg.event === 'STOCK_UPDATED') {
        setMenu((prev) =>
          prev.map((d) =>
            d.backendId === msg.item_id ? { ...d, in_stock: msg.in_stock } : d
          )
        );
      } else if (msg.event === 'KITCHEN_STATUS_UPDATED') {
        setSentBatches((prev) =>
          prev.map((b) =>
            b.backendBatchId === msg.batch_id
              ? { ...b, status: msg.status, graceSeconds: msg.status === 'PREPARING' ? 0 : b.graceSeconds }
              : b
          )
        );
      } else if (msg.event === 'SESSION_RESET') {
        sessionStorage.removeItem(`smartdine_session_${tableNumber}`);
        setSessionEnded(true);
      }
    });
    return disconnect;
  }, [verified, tableNumber]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
  };

  useEffect(() => {
    const hasActiveGrace = sentBatches.some((b) => b.graceSeconds > 0);
    if (!hasActiveGrace) return;
    const timer = setInterval(() => {
      setSentBatches((prev) =>
        prev.map((b) =>
          b.graceSeconds > 0
            ? { ...b, graceSeconds: b.graceSeconds - 1 }
            : { ...b, status: b.status === 'In Grace Window' ? 'Preparing' : b.status }
        )
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [sentBatches]);

  const scrollToMenuStrip = () => {
    menuStripRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDishClickWithFly = (dish, rect) => {
    if (rect) {
      setFlyingDish({
        id: `${dish.id}-${Date.now()}`,
        image: dish.image,
        name: dish.name,
        fallbackGradient: dish.fallbackGradient,
        startX: rect.left + rect.width / 2 - 36,
        startY: rect.top + rect.height / 2 - 36,
      });
      setTimeout(() => {
        setFlyingDish(null);
      }, 360);
    }
    addDishToCart(dish, currentUser);
  };

  const addDishToCart = (dish, memberName = currentUser) => {
    playMetallicClink();
    setDraftItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.id === dish.id && i.member === memberName
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + 1 };
        return updated;
      }
      return [...prev, { ...dish, member: memberName, qty: 1 }];
    });
  };

  const handleUndo = () => {
    setDraftItems((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      if (last.qty > 1) {
        return [...prev.slice(0, -1), { ...last, qty: last.qty - 1 }];
      }
      return prev.slice(0, -1);
    });
  };

  const handleResetMine = () => {
    setDraftItems((prev) => prev.filter((i) => i.member !== currentUser));
  };

  const handleSendToKitchen = async () => {
    if (draftItems.length === 0) return;
    playRegisterChime();

    const sessionToken =
      sessionStorage.getItem(`smartdine_session_${tableNumber}`) ||
      `demo-session-${tableNumber}`;

    let backendBatchId = null;
    try {
      const res = await api.createOrderBatch({
        table_no: tableNumber,
        session_token: sessionToken,
        items: draftItems.map((i) => ({
          item_id: i.backendId || 1,
          name: i.name,
          qty: i.qty,
          member_name: i.member,
          price: i.price,
          station: i.station || 'MAIN_KITCHEN',
        })),
      });
      backendBatchId = res.batch_id;
    } catch {
      // offline fallback
    }

    const newBatch = {
      id: `batch-${Date.now()}`,
      backendBatchId,
      items: draftItems,
      graceSeconds: 60,
      status: 'In Grace Window',
    };
    setSentBatches((prev) => [...prev, newBatch]);
    setDraftItems([]);
  };

  const handleCancelBatch = async (batchId) => {
    const batch = sentBatches.find((b) => b.id === batchId);
    if (!batch || batch.graceSeconds <= 0) return;
    if (batch.backendBatchId) {
      await api.cancelOrderBatch(batch.backendBatchId).catch(() => {});
    }
    setDraftItems((prev) => [...prev, ...batch.items]);
    setSentBatches((prev) => prev.filter((b) => b.id !== batchId));
  };

  const handleRequestBill = async () => {
    setBillRequested(true);
    await api.requestBill(tableNumber).catch(() => {});
  };

  const handleSkipGraceAll = () => {
    setSentBatches((prev) =>
      prev.map((b) => ({ ...b, graceSeconds: 0, status: 'Preparing' }))
    );
  };

  const handleTogglePaneerStock = () => {
    setMenu((prev) =>
      prev.map((d) =>
        d.id === 'paneer-tikka' ? { ...d, in_stock: !d.in_stock } : d
      )
    );
  };

  const handleSimulateFriendAdd = () => {
    const butterNaan = menu.find((d) => d.id === 'butter-naan') || menu[0];
    addDishToCart(butterNaan, 'Shreyas');
  };

  const paneerOutOfStock =
    menu.find((d) => d.id === 'paneer-tikka')?.in_stock === false;

  const allThaliItems = [
    ...sentBatches.flatMap((b) => b.items),
    ...draftItems,
  ];

  const members = Array.from(
    new Set([currentUser, 'Shreyas', 'Ananya', ...allThaliItems.map((i) => i.member)])
  );

  const totalDishCount = allThaliItems.reduce((s, i) => s + i.qty, 0);

  if (sessionEnded) {
    return (
      <div className="w-screen h-screen bg-[#5A3420] flex items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-2xl bg-[#FFF4DC] border-2 border-[#D4A843] p-8 shadow-2xl flex flex-col gap-4 text-[#3B2012]">
          <h1
            style={{ fontFamily: "'Cinzel', serif" }}
            className="text-[28px] leading-[34px] font-bold text-[#7E1F1C]"
          >
            Thank you for dining at Tikka House!
          </h1>
          <p className="text-[14px] leading-[20px]">
            Your table session has been closed. We hope you enjoyed the Royal Pital Thali experience.
          </p>
          <button
            type="button"
            onClick={() => {
              setSessionEnded(false);
              setVerified(false);
              setDraftItems([]);
              setSentBatches([]);
            }}
            className="py-2 px-4 rounded-xl bg-[#7E1F1C] text-[#F6DC8B] text-[14px] leading-[20px] font-medium cursor-pointer"
          >
            Start New Session
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-screen h-screen overflow-hidden flex items-center justify-center relative"
      style={{
        backgroundColor: '#5A3420',
        backgroundImage: `radial-gradient(circle at 18% 15%, rgba(255, 224, 170, 0.28) 0%, transparent 55%), repeating-linear-gradient(90deg, rgba(59, 32, 18, 0.18) 0px, rgba(59, 32, 18, 0.18) 2px, transparent 2px, transparent 18px), linear-gradient(135deg, #7A4A2B 0%, #5A3420 100%)`,
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* Top-Right Sound Toggle */}
      <button
        type="button"
        onClick={toggleMute}
        title={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
        className="fixed top-4 right-4 z-40 w-10 h-10 rounded-full bg-[#7E1F1C] border-2 border-[#D4A843] shadow-lg flex items-center justify-center text-[#F6DC8B] hover:brightness-110 transition cursor-pointer"
      >
        {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>

      {/* 1344x756 Scaled Stage */}
      <div
        style={{
          width: '1344px',
          height: '756px',
          transform: `scale(${stageScale})`,
          transformOrigin: 'center center',
        }}
        className="relative shrink-0"
      >
        {/* 1. Logo Sign + Marigold Garland & Diyas */}
        <div
          style={{ left: '68px', top: '24px', width: '285px' }}
          className="absolute flex flex-col items-center z-20"
        >
          <svg width="240" height="44" viewBox="0 0 240 44" aria-hidden="true">
            <path d="M8 6 Q60 36 120 8 Q180 36 232 6" fill="none" stroke="#15803d" strokeWidth="4" />
            {[24, 48, 72, 96, 120, 144, 168, 192, 216].map((cx, i) => (
              <circle
                key={cx}
                cx={cx}
                cy={i % 2 === 0 ? 18 : 24}
                r="7"
                fill={i % 2 === 0 ? '#f59e0b' : '#ea580c'}
              />
            ))}
          </svg>

          <div className="relative w-[285px] h-[100px] rounded-xl bg-[#7E1F1C] border-2 border-[#D4A843] shadow-[0_12px_28px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center px-4 text-center">
            <div className="absolute -left-6 bottom-2 w-5 h-3 rounded-b-full bg-gradient-to-b from-[#F6DC8B] to-[#8C6420] border border-[#3B2012]">
              <motion.div
                animate={{ scale: [1, 1.2, 0.95, 1.1] }}
                transition={{ repeat: Infinity, duration: 1.4 }}
                className="w-2.5 h-4 -mt-4 mx-auto rounded-full bg-gradient-to-t from-orange-500 via-amber-300 to-white shadow-[0_0_10px_#f59e0b]"
              />
            </div>
            <div className="absolute -right-6 bottom-2 w-5 h-3 rounded-b-full bg-gradient-to-b from-[#F6DC8B] to-[#8C6420] border border-[#3B2012]">
              <motion.div
                animate={{ scale: [1, 1.15, 0.9, 1.2] }}
                transition={{ repeat: Infinity, duration: 1.6 }}
                className="w-2.5 h-4 -mt-4 mx-auto rounded-full bg-gradient-to-t from-orange-500 via-amber-300 to-white shadow-[0_0_10px_#f59e0b]"
              />
            </div>

            <h1
              style={{ fontFamily: "'Cinzel', serif" }}
              className="text-[28px] leading-[32px] font-extrabold text-[#F6DC8B] tracking-wider"
            >
              TIKKA HOUSE
            </h1>
            <span className="text-[11px] leading-[16px] font-medium tracking-[0.2em] text-[#FFF4DC] uppercase mt-1">
              ROYAL PITAL THALI EXPERIENCE
            </span>
          </div>
        </div>

        {/* 2. Table Banner with Glowing Marquee Bulbs */}
        <div
          style={{ left: '556px', top: '22px', width: '604px', height: '64px' }}
          className="absolute z-20 rounded-xl bg-[#FFF4DC] border-4 border-[#7E1F1C] shadow-[0_8px_20px_rgba(0,0,0,0.45),0_0_0_2px_#D4A843] px-6 flex flex-col justify-center text-[#3B2012]"
        >
          <div className="pointer-events-none absolute -top-1.5 left-3 right-3 flex justify-between">
            {[...Array(16)].map((_, i) => (
              <span
                key={`t-${i}`}
                className="w-2 h-2 rounded-full bg-[#FFF7CC] shadow-[0_0_6px_#f59e0b]"
              />
            ))}
          </div>
          <div className="pointer-events-none absolute -bottom-1.5 left-3 right-3 flex justify-between">
            {[...Array(16)].map((_, i) => (
              <span
                key={`b-${i}`}
                className="w-2 h-2 rounded-full bg-[#FFF7CC] shadow-[0_0_6px_#f59e0b]"
              />
            ))}
          </div>

          <div className="flex items-center justify-center text-[12px] leading-[16px] font-semibold">
            <span className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#7E1F1C]" />
              TABLE #{tableNumber} • {members.length} GUESTS ACTIVE:{' '}
              {members.map((m) => (m === currentUser ? `${m} (You)` : m)).join(', ')}
            </span>
          </div>
          <div className="flex items-center justify-center gap-2 text-[11px] leading-[16px] font-medium text-[#7E1F1C] mt-0.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            LIVE KITCHEN: TANDOOR HOT • PREP TIME ~12 MINS
          </div>
        </div>

        {/* 3. Thali */}
        <div
          style={{ left: '358px', top: '150px', width: '610px', height: '370px' }}
          className="absolute z-10 flex items-center justify-center"
        >
          <RoyalThali cartItems={allThaliItems} />
        </div>

        {/* 4. Ticket & Printer + Action Panel */}
        <div
          style={{ left: '1030px', top: '176px', width: '305px', height: '572px' }}
          className="absolute z-20 flex flex-col justify-end"
        >
          <OrderSlip
            draftItems={draftItems}
            sentBatches={sentBatches}
            currentUser={currentUser}
            billRequested={billRequested}
            onUndo={handleUndo}
            onResetMine={handleResetMine}
            onSendToKitchen={handleSendToKitchen}
            onCancelBatch={handleCancelBatch}
            onAddMoreItems={scrollToMenuStrip}
            onRequestFinalBill={handleRequestBill}
          />
        </div>

        {/* 5. Dish Carousel */}
        <div
          ref={menuStripRef}
          style={{ left: '0px', top: '530px', width: '1020px', height: '226px' }}
          className="absolute z-20 px-4 flex items-end"
        >
          <ChafingDishes menu={menu} onAddDish={handleDishClickWithFly} />
        </div>
      </div>

      {/* Flying Dish Clone Animation */}
      <AnimatePresence>
        {flyingDish && (
          <motion.div
            key={flyingDish.id}
            initial={{
              position: 'fixed',
              left: flyingDish.startX,
              top: flyingDish.startY,
              scale: 1,
              opacity: 1,
              zIndex: 50,
            }}
            animate={{
              left: '50%',
              top: '38%',
              x: '-50%',
              y: '-50%',
              scale: 0.75,
              opacity: 0,
            }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-2xl"
          >
            <FoodPhoto
              src={flyingDish.image}
              alt={flyingDish.name}
              fallbackGradient={flyingDish.fallbackGradient}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Compact Order Slip Bar */}
      {verified && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30">
          <div className="bg-[#1f1a17] border-t-2 border-[#f5b82e]/50 rounded-t-2xl shadow-[0_-8px_24px_rgba(0,0,0,0.35)]">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen((o) => !o)}
              className="w-full px-4 py-4 flex items-center justify-between text-white text-[14px] leading-[20px] font-medium cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-[#f5b82e]" />
                Order Slip ({totalDishCount} dishes)
              </span>
              {mobileDrawerOpen ? (
                <ChevronDown className="w-4 h-4 text-white" />
              ) : (
                <ChevronUp className="w-4 h-4 text-white" />
              )}
            </button>

            <AnimatePresence>
              {mobileDrawerOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden px-4 pb-4 max-h-[75vh] overflow-y-auto bg-[#5A3420] pt-4"
                >
                  <OrderSlip
                    draftItems={draftItems}
                    sentBatches={sentBatches}
                    currentUser={currentUser}
                    billRequested={billRequested}
                    onUndo={handleUndo}
                    onResetMine={handleResetMine}
                    onSendToKitchen={handleSendToKitchen}
                    onCancelBatch={handleCancelBatch}
                    onAddMoreItems={() => {
                      setMobileDrawerOpen(false);
                      scrollToMenuStrip();
                    }}
                    onRequestFinalBill={handleRequestBill}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Table Pass Gatekeeper */}
      {!verified && (
        <TablePass
          tableNumber={tableNumber}
          onVerified={(name) => {
            setCurrentUser(name);
            setVerified(true);
          }}
        />
      )}

      {/* Collapsible Demo Controls */}
      {verified && (
        <DemoControls
          paneerOutOfStock={paneerOutOfStock}
          onTogglePaneerStock={handleTogglePaneerStock}
          onSimulateFriendAdd={handleSimulateFriendAdd}
          onSkipGraceTimer={handleSkipGraceAll}
          showSkipGrace={sentBatches.some((b) => b.graceSeconds > 0)}
        />
      )}
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/table/4" replace />} />
        <Route path="/table/:tableNo" element={<CustomerTableView />} />
        <Route path="/waiter" element={<WaiterDashboard />} />
        <Route path="/kitchen" element={<KitchenDashboard />} />
        <Route path="/billing" element={<BillingDashboard />} />
      </Routes>
      <StaffModeSwitcher />
    </BrowserRouter>
  );
}

export default App;
