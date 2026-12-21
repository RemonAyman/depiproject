import { createContext, useContext, useEffect, useState } from 'react';
import { API } from '../../../lib/api.js';

const AuthContext = createContext(null);

const TOKEN_KEY = 'malabak_token';

async function request(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  let response;
  try {
    response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('تعذر الاتصال بالخادم (تأكد من تشغيل الـ Backend على المنفذ 5000)');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'حدث خطأ في الاتصال بالخادم');
  return data;
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    request('/auth/me')
      .then((d) => setCurrentUser(d.user))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    try {
      const d = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem(TOKEN_KEY, d.token);
      setCurrentUser(d.user);
      return { success: true, user: d.user };
    } catch (e) {
      return { success: false, message: e.message };
    }
  }

  async function register(userData) {
    try {
      const d = await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
      localStorage.setItem(TOKEN_KEY, d.token);
      setCurrentUser(d.user);
      return { success: true, user: d.user };
    } catch (e) {
      return { success: false, message: e.message };
    }
  }

  async function refresh() {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setCurrentUser(null);
      return null;
    }
    try {
      const d = await request('/auth/me');
      setCurrentUser(d.user);
      return d.user;
    } catch {
      return null;
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setCurrentUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        login,
        register,
        logout,
        refresh,
        loading,
        token: () => localStorage.getItem(TOKEN_KEY),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const c = useContext(AuthContext);
  if (!c) throw new Error('useAuth يجب أن يُستخدم داخل AuthProvider');
  return c;
}
