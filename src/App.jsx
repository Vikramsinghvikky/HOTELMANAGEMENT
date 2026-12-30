import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Receipt, ChevronUp, ChevronDown } from 'lucide-react';
import { INITIAL_MENU, CATEGORIES, CATEGORY_STEP_LABELS } from './data/menu';
import { PopArtCorners } from './components/PopArtCorners';
import { TablePass } from './components/TablePass';
import { ThaliPlate } from './components/ThaliPlate';
import { ChafingDishes } from './components/ChafingDishes';
import { CashRegister } from './components/CashRegister';
import { OrderTracker } from './components/OrderTracker';
import { DemoControls } from './components/DemoControls';

function getTableNumberFromPath() {
  const match = window.location.pathname.match(/\/table\/(\d+)/i);
  return match ? Number(match[1]) : 4;
}

export function App() {
  const tableNumber = getTableNumberFromPath();
  const [verified, setVerified] = useState(false);
  const [currentUser, setCurrentUser] = useState('Vikram');
  const [menu, setMenu] = useState(INITIAL_MENU);
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);
  const [cartItems, setCartItems] = useState([]);
  const [placingFinale, setPlacingFinale] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [graceSeconds, setGraceSeconds] = useState(60);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // 60s grace countdown when order modal is open
  useEffect(() => {
    if (!showOrderModal || graceSeconds <= 0) return;
    const timer = setInterval(() => {
      setGraceSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [showOrderModal, graceSeconds]);

  const addDishToCart = (dish, memberName = currentUser) => {
    setCartItems((prev) => {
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
    setCartItems((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      if (last.qty > 1) {
        return [...prev.slice(0, -1), { ...last, qty: last.qty - 1 }];
      }
      return prev.slice(0, -1);
    });
  };

  const handleResetMine = () => {
    setCartItems((prev) => prev.filter((i) => i.member !== currentUser));
  };

  // Order Placement Finale:
  // Slide chafing dishes down & register out, center loaded Thali + floating receipt for 1s,
  // then open Order Confirmation & 60s Grace Lock Modal.
  const handlePlaceOrder = () => {
    if (cartItems.length === 0) return;
    setMobileDrawerOpen(false);
    setPlacingFinale(true);
    setTimeout(() => {
      setGraceSeconds(60);
      setShowOrderModal(true);
    }, 1050);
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

  const totalAmount = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  const members = Array.from(
    new Set([currentUser, ...cartItems.map((i) => i.member)])
  );

  return (
    <div className="min-h-screen popart-tabletop relative overflow-hidden flex flex-col justify-between">
      {/* 4-Corner Vintage Indian Pop-Art Accents */}
      <PopArtCorners />

      {/* Main 4-Part Layout */}
      <div className="relative z-10 flex-1 flex flex-col justify-between max-w-[1440px] w-full mx-auto px-3 sm:px-6 pt-3 sm:pt-5 pb-20 lg:pb-5 gap-4">
        {/* Top 3 Columns: Left (Badge + Step), Center (Thali), Right (Register) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center flex-1">
          {/* LEFT COLUMN: Brand Badge & Guided Step Pill */}
          <motion.div
            animate={placingFinale ? { x: -120, opacity: 0 } : { x: 0, opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-3 flex flex-col items-center lg:items-start gap-3"
          >
            {/* Retro Scalloped/Starburst Red-and-Gold Restaurant Badge */}
            <div className="relative inline-flex flex-col items-center px-5 py-2.5 rounded-2xl bg-[#d63826] border-3 border-[#1f1a17] shadow-[5px_5px_0_#1f1a17] -rotate-1">
              <span className="text-[10px] font-mono-num font-extrabold tracking-[0.28em] text-[#f5b82e] uppercase">
                SMARTDINE OS
              </span>
              <h1 className="text-xl sm:text-2xl font-serif-display font-bold text-white tracking-wide leading-tight">
                TIKKA HOUSE
              </h1>
            </div>

            {/* Chunky Mustard-Yellow Step Banner */}
            <div className="w-full max-w-xs rounded-2xl bg-[#f5b82e] border-3 border-[#1f1a17] shadow-[5px_5px_0_#1f1a17] px-4 py-3 text-[#1f1a17]">
              <p className="text-sm sm:text-base font-extrabold uppercase tracking-tight">
                {CATEGORY_STEP_LABELS[activeCategory] || 'PICK YOUR DISH'}
              </p>
              <p className="text-xs font-bold text-stone-800 mt-0.5">
                Tap a tray to fill a spot.
              </p>
            </div>

            {/* Live Table #4 • Group Cart Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#fff8e7] border-2 border-[#1f1a17] shadow-[3px_3px_0_#1f1a17] flex-wrap">
              <span className="flex items-center gap-1 text-xs font-extrabold text-[#d63826]">
                <Users className="w-3.5 h-3.5" />
                Table #{tableNumber}
              </span>
              <span className="h-3.5 w-0.5 bg-stone-300" />
              {members.map((m) => (
                <span
                  key={m}
                  className={`text-[11px] px-2 py-0.5 rounded-full font-bold border ${
                    m === currentUser
                      ? 'bg-[#f5b82e] text-[#1f1a17] border-[#1f1a17]'
                      : 'bg-stone-200 text-stone-800 border-stone-400'
                  }`}
                >
                  {m === currentUser ? `${m} (You)` : m}
                </span>
              ))}
            </div>
          </motion.div>

          {/* CENTER STAGE: 7-Compartment Gleaming Stainless-Steel Thali */}
          <motion.div
            animate={placingFinale ? { scale: 1.06 } : { scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 20 }}
            className="lg:col-span-6 flex items-center justify-center"
          >
            <ThaliPlate cartItems={cartItems} />
          </motion.div>

          {/* RIGHT COLUMN (Desktop): Vintage Red Cash Register + Upward Receipt */}
          <motion.div
            animate={placingFinale ? { x: 140, opacity: 0 } : { x: 0, opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="hidden lg:flex lg:col-span-3 justify-center items-end"
          >
            <div className="w-full max-w-[300px]">
              <CashRegister
                cartItems={cartItems}
                currentUser={currentUser}
                onUndo={handleUndo}
                onResetMine={handleResetMine}
                onPlaceOrder={handlePlaceOrder}
              />
            </div>
          </motion.div>
        </div>

        {/* BOTTOM BAR: 3 Rectangular Stainless-Steel Chafing Dishes */}
        <motion.div
          animate={placingFinale ? { y: 180, opacity: 0 } : { y: 0, opacity: 1 }}
          transition={{ duration: 0.45 }}
          className="w-full"
        >
          <ChafingDishes
            menu={menu}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            onAddDish={(dish) => addDishToCart(dish, currentUser)}
          />
        </motion.div>
      </div>

      {/* Mobile Compact Retro Register Bar (Bottom Dock) */}
      {verified && !placingFinale && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30">
          <div className="bg-[#d63826] border-t-3 border-[#1f1a17] rounded-t-2xl shadow-[0_-8px_24px_rgba(0,0,0,0.35)]">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen((o) => !o)}
              className="w-full px-4 py-3 flex items-center justify-between text-white font-extrabold text-sm cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#f5b82e]" />
                Register ({cartItems.reduce((s, i) => s + i.qty, 0)} items)
              </span>
              <span className="flex items-center gap-2 font-mono-num text-[#22d3ee]">
                ₹{totalAmount.toFixed(2)}
                {mobileDrawerOpen ? (
                  <ChevronDown className="w-4 h-4 text-white" />
                ) : (
                  <ChevronUp className="w-4 h-4 text-white" />
                )}
              </span>
            </button>

            <AnimatePresence>
              {mobileDrawerOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden px-3 pb-4 max-h-[75vh] overflow-y-auto bg-[#18b5c4]/95 pt-3"
                >
                  <CashRegister
                    cartItems={cartItems}
                    currentUser={currentUser}
                    onUndo={handleUndo}
                    onResetMine={handleResetMine}
                    onPlaceOrder={handlePlaceOrder}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Screen 1: Table Pass Gatekeeper */}
      {!verified && (
        <TablePass
          tableNumber={tableNumber}
          onVerified={(name) => {
            setCurrentUser(name);
            setVerified(true);
          }}
        />
      )}

      {/* Screen 3: Order Confirmation & 60-Second Grace Lock Modal */}
      {showOrderModal && (
        <OrderTracker
          cartItems={cartItems}
          currentUser={currentUser}
          tableNumber={tableNumber}
          graceSeconds={graceSeconds}
          onSkipGrace={() => setGraceSeconds(0)}
          onCancelOrder={() => {
            setShowOrderModal(false);
            setPlacingFinale(false);
          }}
        />
      )}

      {/* Collapsible Demo Controls (Bottom-Left Gear) */}
      {verified && (
        <DemoControls
          paneerOutOfStock={paneerOutOfStock}
          onTogglePaneerStock={handleTogglePaneerStock}
          onSimulateFriendAdd={handleSimulateFriendAdd}
          onSkipGraceTimer={() => setGraceSeconds(0)}
          showSkipGrace={showOrderModal && graceSeconds > 0}
        />
      )}
    </div>
  );
}

export default App;
