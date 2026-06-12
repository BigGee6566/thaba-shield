import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,           // { id, email, role, is_active }
  accessToken: null,
  refreshToken: null,
  // Kept as a plain boolean (not a getter): zustand's set() merges with
  // Object.assign, which would freeze a getter's value on first update.
  isAuthenticated: false,

  setAuth: ({ user, accessToken, refreshToken }) =>
    set({ user, accessToken, refreshToken, isAuthenticated: !!accessToken }),

  updateTokens: ({ accessToken, refreshToken }) =>
    set({ accessToken, refreshToken, isAuthenticated: !!accessToken }),

  clearAuth: () =>
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false }),
}));
