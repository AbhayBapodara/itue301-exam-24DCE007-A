import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { setUnauthorizedHandler } from '../services/apiClient';
import { loginRequest, registerRequest } from '../services/authService';

const STORAGE_KEY = 'medislot_session';

function readStoredSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { user: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    return {
      user: parsed.user || null,
      token: parsed.token || null,
      role: parsed.role || null,
    };
  } catch {
    return { user: null, token: null, role: null };
  }
}

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initialSession = readStoredSession();

  const [user, setUser] = useState(initialSession.user);
  const [token, setToken] = useState(initialSession.token);
  const [role, setRole] = useState(initialSession.role);

  function persistSession(sessionData) {
    const userRole = sessionData.user?.role || null;
    setUser(sessionData.user);
    setToken(sessionData.token);
    setRole(userRole);

    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          user: sessionData.user,
          token: sessionData.token,
          role: userRole,
        })
      );
    } catch {
      // Ignore storage quota errors
    }

    return {
      user: sessionData.user,
      token: sessionData.token,
      role: userRole,
    };
  }

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setRole(null);

    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  async function login(credentials, expectedRole) {
    const data = await loginRequest(credentials);
    if (expectedRole && data.user?.role !== expectedRole) {
      throw new Error(
        expectedRole === 'doctor'
          ? 'Access denied. This portal is restricted to authorized doctors.'
          : 'Clinician accounts must sign in through the Doctor Login portal.'
      );
    }
    return persistSession(data);
  }

  async function register(formData) {
    const data = await registerRequest(formData);
    return persistSession(data);
  }

  const value = {
    user,
    token,
    role,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
