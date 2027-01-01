import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StaffHome } from './pages/StaffHome';
import { StaffLogin } from './pages/StaffLogin';
import { WaiterDashboard } from './pages/WaiterDashboard';
import { KitchenDashboard } from './pages/KitchenDashboard';
import { BillingDashboard } from './pages/BillingDashboard';
import { ProtectedRoute } from './components/ProtectedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StaffHome />} />
        <Route path="/waiter/login" element={<StaffLogin expectedRole="WAITER" />} />
        <Route path="/kitchen/login" element={<StaffLogin expectedRole="KITCHEN" />} />
        <Route path="/billing/login" element={<StaffLogin expectedRole="BILLING" />} />

        <Route
          path="/waiter"
          element={
            <ProtectedRoute requiredRole="WAITER">
              <WaiterDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/kitchen"
          element={
            <ProtectedRoute requiredRole="KITCHEN">
              <KitchenDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/billing"
          element={
            <ProtectedRoute requiredRole="BILLING">
              <BillingDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
