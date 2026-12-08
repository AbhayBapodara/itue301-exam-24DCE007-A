import { createContext, useContext, useState } from 'react';
import { loginRequest, logoutRequest } from '../services/authService';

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

  async function login(credentials) {
    const session = await loginRequest(credentials);

    setUser(session.user);
    setToken(session.token);
    setRole(session.role);

    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          user: session.user,
          token: session.token,
          role: session.role,
        })
      );
    } catch {
      // Ignore storage quota errors in restricted browsers
    }

    return session;
  }

  async function logout() {
    const activeToken = token;
    setUser(null);
    setToken(null);
    setRole(null);

    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }

    if (activeToken) {
      await logoutRequest(activeToken).catch(() => {});
    }
  }

  const value = {
    user,
    token,
    role,
    isAuthenticated: Boolean(token && user),
    login,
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
