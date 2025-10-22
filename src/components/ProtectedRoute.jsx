import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, hasPermission } = useAuth();
  const location = useLocation();
  const { pathname } = location;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!hasPermission(pathname, 'view')) {
     return <Navigate to="/" replace />;
  }
  
  return children;
};

export default ProtectedRoute;