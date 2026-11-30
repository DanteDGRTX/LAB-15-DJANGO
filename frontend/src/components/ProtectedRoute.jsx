import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getStoredTokens } from '../services/auth';

/**
 * Protección estricta de rutas privadas:
 * Verifica tanto el estado de React como la existencia real del token en localStorage.
 * Si no existe token en localStorage, redirige inmediatamente a /login.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const { access } = getStoredTokens();

  if (!isAuthenticated || !access) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
