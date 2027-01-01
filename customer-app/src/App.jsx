import React, { useState, useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LanguageProvider } from './i18n/LanguageContext';
import { DietProvider } from './context/DietContext';
import { TIKKA_MENU_ITEMS } from './data/tikkaData';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { ReviewModal } from './components/ReviewModal';
import { LocationGate } from './components/LocationGate';
import { DishDetailModal } from './components/DishDetailModal';
import { OrderFoodSection } from './pages/OrderFoodSection';
import { AboutHotelSection } from './pages/AboutHotelSection';
import { api, connectWS } from './services/api';

function CustomerTableExperience({ overrideTableNo, overrideQrId }) {
  const { tableNo } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const tableNumber = overrideTableNo || Number(tableNo) || 4;
  const qrId = overrideQrId || searchParams.get('qr') || sessionStorage.getItem('active_qr_id') || '';

  const [activeSection, setActiveSection] = useState(
    () => (searchParams.get('tab') === 'about' ? 'about' : 'order')
  );

  const [isLocationVerified, setIsLocationVerified] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [currentUser, setCurrentUser] = useState('Vikram');
  const [menu, setMenu] = useState(TIKKA_MENU_ITEMS);
  const [draftItems, setDraftItems] = useState([]);
  const [sentBatches, setSentBatches] = useState([]);
  const [waiterNotified, setWaiterNotified] = useState(false);
  const [billRequested, setBillRequested] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);

  const handleSectionChange = (sec) => {
    setActiveSection(sec);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', sec);
    setSearchParams(nextParams, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const savedToken = sessionStorage.getItem(`table_${tableNumber}_token`);
    if (!savedToken) {
      setCheckingSession(false);
      return;
    }
    api
      .checkSession(tableNumber, savedToken)
      .then(() => setIsLocationVerified(true))
      .catch(() => sessionStorage.removeItem(`table_${tableNumber}_token`))
      .finally(() => setCheckingSession(false));
  }, [tableNumber]);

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
              ? {
                  ...localDish,
                  backendId: match.id,
                  in_stock: match.in_stock,
                  station: match.station,
                  price: match.price ?? localDish.price,
                }
              : localDish;
          })
        );
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const disconnect = connectWS(`/ws/table/${tableNumber}`, (msg) => {
      if (msg.event === 'STOCK_UPDATED' || msg.event === 'MENU_STOCK_UPDATED') {
        setMenu((prev) =>
          prev.map((d) =>
            d.backendId === msg.item_id ? { ...d, in_stock: msg.in_stock } : d
          )
        );
      } else if (msg.event === 'MENU_UPDATED') {
        api.getMenu().then((backendMenu) => {
          if (!Array.isArray(backendMenu)) return;
          setMenu((prev) =>
            prev.map((localDish) => {
              const match = backendMenu.find((b) => b.id === localDish.backendId || b.name.toLowerCase() === localDish.name.toLowerCase());
              return match ? { ...localDish, backendId: match.id, in_stock: match.in_stock, price: match.price ?? localDish.price } : localDish;
            })
          );
        }).catch(() => {});
      } else if (
        msg.event === 'BATCH_STATUS_UPDATED' ||
        msg.type === 'BATCH_STATUS_UPDATED' ||
        msg.event === 'KITCHEN_STATUS_UPDATED'
      ) {
        const nextStatus = String(msg.status || '').toUpperCase();
        setSentBatches((prev) =>
          prev.map((b) =>
            Number(b.backendBatchId) === Number(msg.batch_id)
              ? {
                  ...b,
                  status: nextStatus,
                  approval_status: msg.approval_status || b.approval_status,
                  assigned_waiter_name: msg.assigned_waiter_name || b.assigned_waiter_name,
                  rejection_reason: msg.rejection_reason || b.rejection_reason,
                  graceSeconds: ['PREPARING', 'READY', 'SERVED', 'REJECTED'].includes(nextStatus)
                    ? 0
                    : b.graceSeconds,
                }
              : b
          )
        );
      } else if (msg.event === 'SESSION_RESET' || msg.event === 'PAID') {
        sessionStorage.removeItem(`table_${tableNumber}_token`);
        setSessionEnded(true);
      }
    });
    return disconnect;
  }, [tableNumber]);

  // 5-second polling fallback while any active batch is not yet SERVED / CANCELLED / REJECTED
  useEffect(() => {
    const hasPending = sentBatches.some(
      (b) => !['SERVED', 'CANCELLED', 'REJECTED'].includes(String(b.status || '').toUpperCase())
    );
    if (!hasPending) return;
    const id = setInterval(() => {
      api
        .getActiveOrders()
        .then((orders) => {
          if (!Array.isArray(orders)) return;
          setSentBatches((prev) =>
            prev.map((b) => {
              const match = orders.find((o) => Number(o.batch_id) === Number(b.backendBatchId));
              if (!match) return b;
              const nextStatus = String(match.status || '').toUpperCase();
              return {
                ...b,
                status: nextStatus,
                approval_status: match.approval_status || b.approval_status,
                assigned_waiter_name: match.assigned_waiter_name || b.assigned_waiter_name,
              };
            })
          );
        })
        .catch(() => {});
    }, 5000);
    return () => clearInterval(id);
  }, [sentBatches]);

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

  const addDishToDraft = (dish) => {
    if (!dish || dish.in_stock === false) return;
    setDraftItems((prev) => {
      const idx = prev.findIndex((i) => i.id === dish.id && i.member === currentUser);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + 1 };
        return updated;
      }
      return [...prev, { ...dish, member: currentUser, qty: 1 }];
    });
  };

  const removeDishFromDraft = (dishId) => {
    setDraftItems((prev) => {
      const idx = prev.findIndex((i) => i.id === dishId && i.member === currentUser);
      if (idx === -1) return prev;
      if (prev[idx].qty > 1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty - 1 };
        return updated;
      }
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSendOrder = async () => {
    if (draftItems.length === 0) return;
    const sessionToken =
      sessionStorage.getItem(`table_${tableNumber}_token`) ||
      `demo-session-${tableNumber}`;

    let backendBatchId = null;
    let predictedWaitMins = 12;
    let assignedWaiterName = null;
    try {
      const res = await api.createOrderBatch({
        table_no: tableNumber,
        session_token: sessionToken,
        items: draftItems.map((i) => ({
          item_id: i.backendId || 1,
          name: i.name,
          qty: i.qty,
          member_name: i.member,
          price: Number(i.price || 0),
          station: i.station || 'MAIN_KITCHEN',
        })),
      });
      backendBatchId = res.batch_id;
      if (res.predicted_wait_mins) predictedWaitMins = res.predicted_wait_mins;
      if (res.assigned_waiter_name) assignedWaiterName = res.assigned_waiter_name;
    } catch {
      // offline fallback
    }

    setSentBatches((prev) => [
      ...prev,
      {
        id: `batch-${Date.now()}`,
        backendBatchId,
        items: draftItems,
        graceSeconds: 60,
        status: 'PENDING_WAITER_APPROVAL',
        approval_status: 'PENDING_WAITER_APPROVAL',
        assigned_waiter_name: assignedWaiterName,
        predictedWaitMins,
      },
    ]);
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

  const handleCallWaiter = async () => {
    setWaiterNotified(true);
    await api.callWaiter(tableNumber).catch(() => {});
    setTimeout(() => setWaiterNotified(false), 4000);
  };

  const handleRequestBill = async () => {
    setBillRequested(true);
    await api.requestBill(tableNumber).catch(() => {});
  };

  const allItems = [...sentBatches.flatMap((b) => b.items), ...draftItems];
  const totalDishCount = allItems.reduce((s, i) => s + i.qty, 0);

  if (checkingSession) {
    return (
      <div className="min-h-screen w-full bg-[#160808] flex items-center justify-center text-[#F1B434] text-xs font-bold tracking-widest uppercase">
        Verifying Table #{tableNumber}...
      </div>
    );
  }

  if (!isLocationVerified) {
    return (
      <LocationGate
        tableNumber={tableNumber}
        qrId={qrId}
        onVerified={(name) => {
          setCurrentUser(name);
          setIsLocationVerified(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#1A0A0A] overflow-x-hidden">
      <Preloader />
      <Navbar
        tableNumber={tableNumber}
        qrId={qrId}
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        totalDishCount={totalDishCount}
        waiterNotified={waiterNotified}
        onCallWaiter={handleCallWaiter}
      />

      <AnimatePresence mode="wait">
        {activeSection === 'order' ? (
          <motion.div
            key="order-section"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
          >
            <OrderFoodSection
              tableNumber={tableNumber}
              qrId={qrId}
              menu={menu}
              draftItems={draftItems}
              sentBatches={sentBatches}
              currentUser={currentUser}
              billRequested={billRequested}
              waiterNotified={waiterNotified}
              onCallWaiter={handleCallWaiter}
              onAddDish={addDishToDraft}
              onRemoveDish={removeDishFromDraft}
              onSendOrder={handleSendOrder}
              onCancelBatch={handleCancelBatch}
              onRequestBill={handleRequestBill}
              onOpenDetail={setSelectedDish}
              onSwitchToAbout={() => handleSectionChange('about')}
            />
          </motion.div>
        ) : (
          <motion.div
            key="about-section"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
          >
            <AboutHotelSection
              tableNumber={tableNumber}
              menu={menu}
              waiterNotified={waiterNotified}
              onCallWaiter={handleCallWaiter}
              onOpenDetail={setSelectedDish}
              onSwitchToOrder={() => handleSectionChange('order')}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {selectedDish && (
        <DishDetailModal
          dish={selectedDish}
          menu={menu}
          readOnly={activeSection === 'about'}
          draftQty={
            draftItems.find((i) => i.id === selectedDish.id && i.member === currentUser)?.qty || 0
          }
          onClose={() => setSelectedDish(null)}
          onAdd={addDishToDraft}
          onRemove={removeDishFromDraft}
          onSelectDish={setSelectedDish}
        />
      )}

      {sessionEnded && (
        <ReviewModal
          tableNumber={tableNumber}
          onRestart={() => {
            sessionStorage.removeItem(`table_${tableNumber}_token`);
            setSessionEnded(false);
            setIsLocationVerified(false);
            setDraftItems([]);
            setSentBatches([]);
            setBillRequested(false);
          }}
        />
      )}
    </div>
  );
}

function QrTableResolver() {
  const { qrId } = useParams();
  const [resolvedTable, setResolvedTable] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api
      .getTableByQr(qrId)
      .then((res) => {
        sessionStorage.setItem('active_qr_id', res.qr_id);
        setResolvedTable(res.table_no);
      })
      .catch(() => setNotFound(true));
  }, [qrId]);

  if (notFound) {
    return (
      <div className="min-h-screen w-full bg-[#160808] flex flex-col items-center justify-center p-6 text-center text-white gap-4">
        <h1 className="font-display text-4xl text-[#F1B434] uppercase">
          Invalid Table QR Code
        </h1>
        <p className="text-sm text-white/75 max-w-md">
          This QR code ({qrId}) is not registered to an active table at Tikka House.
        </p>
      </div>
    );
  }

  if (!resolvedTable) {
    return (
      <div className="min-h-screen w-full bg-[#160808] flex items-center justify-center text-[#F1B434] text-xs font-bold tracking-widest uppercase">
        Resolving Table QR...
      </div>
    );
  }

  return <CustomerTableExperience overrideTableNo={resolvedTable} overrideQrId={qrId} />;
}

export function App() {
  return (
    <LanguageProvider>
      <DietProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/table/4" replace />} />
            <Route path="/table/:tableNo" element={<CustomerTableExperience />} />
            <Route path="/qr/:qrId" element={<QrTableResolver />} />
          </Routes>
        </BrowserRouter>
      </DietProvider>
    </LanguageProvider>
  );
}

export default App;
