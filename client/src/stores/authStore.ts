import { create } from 'zustand';
import { api, getErrorMessage } from '../api/client.js';
import { User } from '../types/index.js';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  isLoading: boolean;
  error: string | null;
  checkAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  enterAsGuest: () => void;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isGuest: localStorage.getItem('crackcode_guest') === 'true',
  isLoading: true,
  error: null,

  checkAuth: async () => {
    try {
      set({ isLoading: true, error: null });
      const res = await api.get('/auth/me');
      set({ user: res.data.user, isAuthenticated: true, isGuest: false, isLoading: false });
    } catch {
      const storedGuest = localStorage.getItem('crackcode_guest') === 'true';
      set({ user: null, isAuthenticated: false, isGuest: storedGuest, isLoading: false });
    }
  },

  enterAsGuest: () => {
    localStorage.setItem('crackcode_guest', 'true');
    set({ isGuest: true, isAuthenticated: false, error: null });
  },

  login: async (email, password) => {
    try {
      set({ isLoading: true, error: null });
      const res = await api.post('/auth/login', { email, password });
      localStorage.removeItem('crackcode_guest');
      set({ user: res.data.user, isAuthenticated: true, isGuest: false, isLoading: false });
      return true;
    } catch (err: any) {
      const msg = getErrorMessage(err, 'Invalid email or password.');
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  register: async (name, email, password) => {
    try {
      set({ isLoading: true, error: null });
      const res = await api.post('/auth/register', { name, email, password });
      localStorage.removeItem('crackcode_guest');
      set({ user: res.data.user, isAuthenticated: true, isGuest: false, isLoading: false });
      return true;
    } catch (err: any) {
      const msg = getErrorMessage(err, 'Failed to create account.');
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    } finally {
      localStorage.removeItem('crackcode_guest');
      set({ user: null, isAuthenticated: false, isGuest: false });
    }
  },

  clearError: () => set({ error: null })
}));
