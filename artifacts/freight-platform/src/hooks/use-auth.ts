import { create } from 'zustand';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive?: boolean;
  companyId?: number | null;
}

const TOKEN_KEY = 'biter_token';
const USER_KEY  = 'biter_user';

// migrate old freightlink keys if present
(function migrate() {
  const oldToken = localStorage.getItem('freightlink_token');
  const oldUser  = localStorage.getItem('freightlink_user');
  if (oldToken && !localStorage.getItem(TOKEN_KEY)) {
    localStorage.setItem(TOKEN_KEY, oldToken);
    localStorage.removeItem('freightlink_token');
  }
  if (oldUser && !localStorage.getItem(USER_KEY)) {
    localStorage.setItem(USER_KEY, oldUser);
    localStorage.removeItem('freightlink_user');
  }
})();

interface AuthState {
  token: string | null;
  user: User | null;
  setAuth: (token: string | null, user: User | null) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  token: localStorage.getItem(TOKEN_KEY),
  user: (() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); }
    catch { return null; }
  })(),
  setAuth: (token, user) => {
    if (token && user) {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
    set({ token, user });
  },
  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    set({ token: null, user: null });
  },
}));
