'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { logger } from '@/lib/logger';
import { ApiRequestError, clearAuthToken, getAuthToken } from '@/services/api';
import { getMe, logout } from '@/services/auth';
import type { AuthResponse, Tenant, User } from '@/types';

interface AuthContextValue {
  user: User | null;
  tenant: Tenant | null;
  isLoading: boolean;
  setSession: (data: AuthResponse) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function hydrate() {
      const token = getAuthToken();
      if (!token) {
        if (isMounted) setIsLoading(false);
        return;
      }

      try {
        const data = await getMe();
        if (isMounted) {
          setUser(data.user);
          setTenant(data.tenant);
        }
      } catch (err) {
        logger.warn('hooks/useAuth', 'Failed to hydrate owner session', {
          error: err,
        });
        if (err instanceof ApiRequestError && err.status === 401) {
          clearAuthToken();
        }
        if (isMounted) {
          setUser(null);
          setTenant(null);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    hydrate();
    return () => {
      isMounted = false;
    };
  }, []);

  const setSession = useCallback((data: AuthResponse) => {
    setUser(data.user);
    setTenant(data.tenant);
  }, []);

  const signOut = useCallback(() => {
    logout();
    setUser(null);
    setTenant(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, tenant, isLoading, setSession, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
