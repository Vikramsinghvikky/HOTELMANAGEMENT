import React from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { StaffHome } from './pages/StaffHome';
import { StaffLogin } from './pages/StaffLogin';
import { OwnerLogin } from './pages/OwnerLogin';
import { WaiterDashboard } from './pages/WaiterDashboard';
import { KitchenDashboard } from './pages/KitchenDashboard';
import { BillingDashboard } from './pages/BillingDashboard';
import { OwnerDashboard } from './pages/OwnerDashboard';
import { ProtectedRoute } from './components/ProtectedRoute';

function StaffShell({ role, children }) {
  const navigate = useNavigate();
  const staffName = localStorage.getItem('staff_name') || role;

  const handleLogout = () => {
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_role');
    localStorage.removeItem('staff_name');
    navigate(`/${role.toLowerCase()}/login`);
  };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-white flex flex-col">
      <nav className="border-b border-white/10 bg-[#14171C] px-6 py-3 flex items-center justify-between">
        <span className="text-[13px] font-bold tracking-wider text-amber-400 uppercase">
          SmartDine OS • {staffName} ({role})
        </span>
        <button
          type="button"
          onClick={handleLogout}
          className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Logout
        </button>
      </nav>
      <div className="flex-1">{children}</div>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StaffHome />} />
        <Route path="/waiter/login" element={<StaffLogin expectedRole="WAITER" />} />
        <Route path="/kitchen/login" element={<StaffLogin expectedRole="KITCHEN" />} />
        <Route path="/billing/login" element={<StaffLogin expectedRole="BILLING" />} />
        <Route path="/owner/login" element={<OwnerLogin />} />

        <Route
          path="/waiter"
          element={
            <ProtectedRoute requiredRole="WAITER">
              <StaffShell role="WAITER">
                <WaiterDashboard />
              </StaffShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/kitchen"
          element={
            <ProtectedRoute requiredRole="KITCHEN">
              <StaffShell role="KITCHEN">
                <KitchenDashboard />
              </StaffShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/billing"
          element={
            <ProtectedRoute requiredRole="BILLING">
              <StaffShell role="BILLING">
                <BillingDashboard />
              </StaffShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner"
          element={
            <ProtectedRoute requiredRole="OWNER">
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
