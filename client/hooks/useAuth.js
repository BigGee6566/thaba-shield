import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../stores/authStore';
import { authApi } from '../lib/api';
import { getTokens, saveTokens, clearTokens } from '../lib/tokens';

const REFRESH_INTERVAL_MS = 12 * 60 * 1000; // 12 min — before 15-min access token expires

export function useAuth() {
  const router = useRouter();
  const { user, accessToken, isAuthenticated, setAuth, updateTokens, clearAuth } = useAuthStore();
  const timerRef = useRef(null);

  async function scheduleRefresh() {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      try {
        const { stored } = await getTokens();
        if (!stored?.refresh) return;
        const { access_token, refresh_token } = await authApi.refresh(stored.refresh);
        updateTokens(access_token, refresh_token);
        await saveTokens(access_token, refresh_token);
        scheduleRefresh();
      } catch {
        await logout();
      }
    }, REFRESH_INTERVAL_MS);
  }

  async function login(email, password) {
    const data = await authApi.login(email, password);
    await saveTokens(data.access_token, data.refresh_token);
    const me = await authApi.me();
    setAuth(me, data.access_token, data.refresh_token);
    scheduleRefresh();
  }

  async function logout() {
    if (timerRef.current) clearTimeout(timerRef.current);
    try { await authApi.logout(); } catch {}
    clearAuth();
    await clearTokens();
    router.replace('/(auth)/login');
  }

  // Hydrate on mount (handled in root _layout, but defensive here too)
  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  return { user, accessToken, isAuthenticated, login, logout, scheduleRefresh };
}
