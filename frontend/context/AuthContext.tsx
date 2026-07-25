'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import api from '@/lib/axios';

interface User {
  id: string;
  name?: string;
  full_name?: string;
  email: string;
  phone?: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, phone: string) => Promise<void>;
  register: (name: string, email: string, phone: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('vticket_token') : null;
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.data?.data) {
            setUser(res.data.data);
          }
        } catch (err) {
          console.error('Lỗi fetch profile:', err);
          localStorage.removeItem('vticket_token');
        }
      }
      setIsLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (email: string, phone: string) => {
    const res = await api.post('/auth/login', { email, phone });
    if (res.data?.data) {
      const { token, user: userData } = res.data.data;
      localStorage.setItem('vticket_token', token);
      setUser(userData);
    }
  };

  const register = async (full_name: string, email: string, phone: string) => {
    const res = await api.post('/auth/register', { full_name, email, phone });
    if (res.data?.data) {
      const { token, user: userData } = res.data.data;
      localStorage.setItem('vticket_token', token);
      setUser(userData);
    }
  };

  const logout = () => {
    localStorage.removeItem('vticket_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
