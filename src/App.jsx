import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Receipt, ChevronUp, ChevronDown, Volume2, VolumeX } from 'lucide-react';
import { INITIAL_MENU, CATEGORIES, CATEGORY_STEP_LABELS } from './data/menu';
import { PopArtCorners } from './components/PopArtCorners';
import { TablePass } from './components/TablePass';
import { ThaliPlate } from './components/ThaliPlate';
import { ChafingDishes } from './components/ChafingDishes';
import { CashRegister } from './components/CashRegister';
import { OrderTracker } from './components/OrderTracker';
import { DemoControls } from './components/DemoControls';
import { FoodPhoto } from './components/FoodPhoto';
import {
  playMetallicClink,
  playRegisterChime,
  setSoundMuted,
} from './utils/sounds';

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
  const [muted, setMuted] = useState(false);
  const [flyingDish, setFlyingDish] = useState(null);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
  };

  useEffect(() => {
    if (!showOrderModal || graceSeconds <= 0) return;
    const timer = setInterval(() => {
      setGraceSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [showOrderModal, graceSeconds]);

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

  const handlePlaceOrder = () => {
    if (cartItems.length === 0) return;
    playRegisterChime();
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
      {/* Subtle SVG Noise / Paper Grain Overlay */}
      <div className="pointer-events-none fixed inset-0 noise-overlay z-0" />

      {/* Ambient Glow Orbs behind Register and Bottom Buffet Bar */}
      <div className="pointer-events-none fixed top-1/4 right-12 w-72 h-72 rounded-full bg-amber-300/20 blur-[80px] z-0" />
      <div className="pointer-events-none fixed bottom-8 left-1/3 w-96 h-48 rounded-full bg-teal-200/20 blur-[80px] z-0" />

      {/* Top-Right Sound Toggle */}
      <button
        type="button"
        onClick={toggleMute}
        title={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
        className="fixed top-4 right-4 z-30 w-10 h-10 rounded-full bg-black/45 backdrop-blur-md border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] flex items-center justify-center text-white hover:bg-black/65 transition cursor-pointer"
      >
        {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>

      {/* Celebratory Spice / Confetti Bursts on Order Finale */}
      <AnimatePresence>
        {placingFinale && !showOrderModal && (
          <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
            {[...Array(10)].map((_, i) => {
              const angle = (i / 10) * Math.PI * 2;
              const colors = ['#f5b82e', '#d63826', '#ec4899', '#22c55e', '#fff8e7'];
              return (
                <motion.span
                  key={i}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{
                    x: Math.cos(angle) * 180,
                    y: Math.sin(angle) * 180,
                    scale: [0, 1.3, 0.7],
                    opacity: [1, 1, 0],
                  }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                  style={{ backgroundColor: colors[i % colors.length] }}
                  className="absolute w-4 h-4 rounded-full border border-[#1f1a17]"
                />
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {/* 4-Corner Vintage Indian Pop-Art Accents (Tertiary) */}
      <PopArtCorners />

      {/* Main 4-Part Layout: Strict 24px (p-6) outer padding and 24px (gap-6) section gaps */}
      <div className="relative z-10 flex-1 flex flex-col justify-between max-w-[1440px] w-full mx-auto p-6 pb-20 lg:pb-6 gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center flex-1">
          {/* LEFT COLUMN: Scalloped Brand Badge + Layer 1 Glass Step Banner & Group Cart */}
          <motion.div
            animate={placingFinale ? { x: -120, opacity: 0 } : { x: 0, opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-3 flex flex-col items-center lg:items-start gap-4"
          >
            {/* Vintage Scalloped / Framed Indian Signboard (Display 32px) */}
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
              className="relative p-2 rounded-2xl mandala-border border border-white/30 shadow-[0_12px_24px_rgba(0,0,0,0.28)] -rotate-1"
            >
              <div className="px-6 py-2 rounded-xl bg-[#d63826] border-2 border-[#f5b82e] flex flex-col items-center">
                <span className="text-[12px] leading-[16px] font-medium font-mono-num tracking-widest text-[#f5b82e] uppercase">
                  SMARTDINE OS
                </span>
                <h1 className="text-[32px] leading-[40px] font-bold font-display text-white tracking-wide">
                  TIKKA HOUSE
                </h1>
              </div>
            </motion.div>

            {/* Layer 1 Base Glass Step Banner (Heading 20px + Caption 12px) */}
            <div className="w-full max-w-xs rounded-2xl bg-white/15 backdrop-blur-xl border border-white/25 shadow-[0_8px_32px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.45)] p-4 flex flex-col gap-2">
              <h2 className="text-[20px] leading-[24px] font-bold font-display text-[#f5b82e] uppercase tracking-tight drop-shadow">
                {CATEGORY_STEP_LABELS[activeCategory] || 'PICK YOUR DISH'}
              </h2>
              <p className="text-[12px] leading-[16px] font-medium text-white/90">
                Tap a tray to fill a spot.
              </p>
            </div>

            {/* Layer 1 Base Glass Table #4 • Group Cart Pill (Caption 12px) */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 backdrop-blur-xl border border-white/25 shadow-[0_8px_32px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.45)] flex-wrap">
              <span className="flex items-center gap-2 text-[12px] leading-[16px] font-medium text-white">
                <Users className="w-4 h-4 text-[#f5b82e]" />
                Table #{tableNumber}
              </span>
              <span className="h-4 w-px bg-white/30" />
              {members.map((m) => (
                <span
                  key={m}
                  className={`text-[12px] leading-[16px] font-medium px-2 py-0.5 rounded-full ${
                    m === currentUser
                      ? 'bg-[#f5b82e] text-[#1f1a17]'
                      : 'bg-black/30 text-white'
                  }`}
                >
                  {m === currentUser ? `${m} (You)` : m}
                </span>
              ))}
            </div>
          </motion.div>

          {/* CENTER STAGE: Primary Focal Point Thali */}
          <motion.div
            animate={placingFinale ? { scale: 1.06 } : { scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 20 }}
            className="lg:col-span-6 flex items-center justify-center"
          >
            <ThaliPlate cartItems={cartItems} />
          </motion.div>

          {/* RIGHT COLUMN (Desktop): 3D Red Cash Register */}
          <motion.div
            animate={placingFinale ? { x: 140, opacity: 0 } : { x: 0, opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="hidden lg:flex lg:col-span-3 justify-center items-end"
          >
            <div className="w-full max-w-[304px]">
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

        {/* BOTTOM BAR: 3 Full-Bleed Stainless-Steel Buffet Pans */}
        <motion.div
          animate={placingFinale ? { y: 180, opacity: 0 } : { y: 0, opacity: 1 }}
          transition={{ duration: 0.45 }}
          className="w-full"
        >
          <ChafingDishes
            menu={menu}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            onAddDish={handleDishClickWithFly}
          />
        </motion.div>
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

      {/* Mobile Compact Retro Register Bar */}
      {verified && !placingFinale && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30">
          <div className="bg-[#d63826] border-t-2 border-white/30 rounded-t-2xl shadow-[0_-8px_24px_rgba(0,0,0,0.35)]">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen((o) => !o)}
              className="w-full px-4 py-4 flex items-center justify-between text-white text-[14px] leading-[20px] font-medium cursor-pointer"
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
                  className="overflow-hidden px-4 pb-4 max-h-[75vh] overflow-y-auto bg-[#18b5c4]/95 pt-4"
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
