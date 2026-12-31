import React from 'react';
import { Navigate } from 'react-router-dom';

export function ProtectedRoute({ requiredRole, children }) {
  const isOwner = requiredRole === 'OWNER';
  const token = isOwner
    ? localStorage.getItem('owner_token')
    : localStorage.getItem('staff_token');
  const savedRole = isOwner
    ? localStorage.getItem('owner_role')
    : localStorage.getItem('staff_role');

  if (!token || savedRole !== requiredRole) {
    const loginPath = isOwner
      ? '/owner/login'
      : `/${requiredRole.toLowerCase()}/login`;
    return <Navigate to={loginPath} replace />;
  }

  return children;
}
