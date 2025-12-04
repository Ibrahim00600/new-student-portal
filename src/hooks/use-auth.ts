'use client';

import { useAuthStore } from '@/stores/auth-store';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

interface LoginCredentials {
  studentId: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  user?: {
    studentId: string;
    firstName: string;
    middleName?: string;
    surname: string;
    email: string;
    phoneNumber?: string;
    courseCode: string;
    studentLevel: string;
    studentSemester: string;
    passportPath?: string;
    status?: string;
  };
  token?: string;
  message?: string;
}

export function useAuth() {
  const router = useRouter();
  const { user, token, isAuthenticated, login: loginStore, logout: logoutStore, updateUser } = useAuthStore();

  const login = useCallback(async (credentials: LoginCredentials) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data: LoginResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      if (data.success && data.user && data.token) {
        loginStore(data.user, data.token);
        return { success: true, user: data.user };
      }

      throw new Error('Invalid response from server');
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }, [loginStore]);

  const logout = useCallback(async () => {
    try {
      // Call logout API to invalidate token on server
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      // Always clear local state
      logoutStore();
      router.push('/');
    }
  }, [token, logoutStore, router]);

  const refreshSession = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/session', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Session expired');
      }

      const data = await response.json();

      if (data.user) {
        updateUser(data.user);
      }

      return data.user;
    } catch (error) {
      console.error('Session refresh error:', error);
      logout();
      throw error;
    }
  }, [token, updateUser, logout]);

  return {
    user,
    token,
    isAuthenticated,
    login,
    logout,
    refreshSession,
  };
}
