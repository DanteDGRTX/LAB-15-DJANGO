import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getStoredTokens,
  loginWithJWT,
  clearTokens,
  refreshAccessToken as refreshService,
} from '../services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initial = getStoredTokens();
  const [accessToken, setAccessToken] = useState(initial.access);
  const [refreshToken, setRefreshToken] = useState(initial.refresh);
  const [username, setUsername] = useState(initial.username);

  const syncFromStorage = useCallback(() => {
    const current = getStoredTokens();
    setAccessToken(current.access);
    setRefreshToken(current.refresh);
    setUsername(current.username);
  }, []);

  useEffect(() => {
    window.addEventListener('storage', syncFromStorage);
    return () => window.removeEventListener('storage', syncFromStorage);
  }, [syncFromStorage]);

  const login = async (user, pass) => {
    const data = await loginWithJWT(user, pass);
    setAccessToken(data.access);
    setRefreshToken(data.refresh);
    setUsername(user);
    return data;
  };

  const logout = useCallback(() => {
    clearTokens();
    setAccessToken(null);
    setRefreshToken(null);
    setUsername('');
  }, []);

  const refreshAccessToken = async () => {
    const newAccess = await refreshService();
    setAccessToken(newAccess);
    return newAccess;
  };

  const isAuthenticated = Boolean(accessToken && localStorage.getItem('access'));

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        refreshToken,
        username,
        isAuthenticated,
        login,
        logout,
        refreshAccessToken,
        syncFromStorage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return ctx;
}
