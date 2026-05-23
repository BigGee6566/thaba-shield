import { create } from 'zustand';

export const useAuthStore = create((set, get) => ({
  user: null,           // { id, email, role, is_active }
  accessToken: null,
  refreshToken: null,

  get isAuthenticated() {
    return !!get().accessToken;
  },

  setAuth: ({ user, accessToken, refreshToken }) =>
    set({ user, accessToken, refreshToken }),

  updateTokens: ({ accessToken, refreshToken }) =>
    set({ accessToken, refreshToken }),

  clearAuth: () => set({ user: null, accessToken: null, refreshToken: null }),
}));
