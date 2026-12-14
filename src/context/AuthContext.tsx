// ==========================================
// AUTH CONTEXT - Quản lý trạng thái đăng nhập / đăng xuất toàn ứng dụng
// ==========================================

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { api, getStoredToken, type UserProfile } from '../services/api';

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<UserProfile>;
  register: (
    data: {
      fullName: string;
      email: string;
      password: string;
      phone?: string;
      address?: string;
    },
    remember?: boolean
  ) => Promise<UserProfile>;
  logout: () => Promise<void>;
  updateProfile: (data: { fullName: string; phone?: string; address?: string }) => Promise<UserProfile>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => api.getCurrentUser());
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getStoredToken()));

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const me = await api.getMe();
      setUser(me);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Đồng bộ đăng nhập / đăng xuất giữa các tab trình duyệt
  useEffect(() => {
    const handleStorageChange = () => {
      setUser(api.getCurrentUser());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const login = async (email: string, password: string, remember = true) => {
    const data = await api.login(email, password, remember);
    setUser(data.user);
    return data.user;
  };

  const register = async (
    payload: {
      fullName: string;
      email: string;
      password: string;
      phone?: string;
      address?: string;
    },
    remember = true
  ) => {
    const data = await api.register(payload, remember);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await api.logout();
    setUser(null);
  };

  const updateProfile = async (payload: { fullName: string; phone?: string; address?: string }) => {
    const updated = await api.updateProfile(payload);
    setUser(updated);
    return updated;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'ROLE_ADMIN',
        login,
        register,
        logout,
        updateProfile,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
