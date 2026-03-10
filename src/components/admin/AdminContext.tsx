'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface AdminContextProps {
  isAuthenticated: boolean;
  login: (password: string) => boolean;
  logout: () => void;
}

const AdminContext = createContext<AdminContextProps | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Check local storage for mock token
    const token = localStorage.getItem('dealta_admin_token');
    if (token === 'supersecret') {
      setIsAuthenticated(true);
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      if (!isAuthenticated && pathname.startsWith('/admin') && pathname !== '/admin/login') {
        router.push('/admin/login');
      }
    }
  }, [isAuthenticated, isInitialized, pathname, router]);

  const login = (password: string) => {
    if (password === 'admin123') { // Simple mock password
      localStorage.setItem('dealta_admin_token', 'supersecret');
      setIsAuthenticated(true);
      router.push('/admin/produtos');
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('dealta_admin_token');
    setIsAuthenticated(false);
    router.push('/admin/login');
  };

  if (!isInitialized) return null; // Prevent hydration mismatch

  return (
    <AdminContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error('useAdmin must be used within AdminProvider');
  return context;
}
