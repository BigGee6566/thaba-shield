/**
 * Auth actions on top of the auth store: login, logout, session hydration.
 * Token refresh on 401 is handled transparently by the axios interceptor
 * in lib/api.js — no proactive refresh timer is needed here.
 */
import { useRouter } from 'expo-router';
import { useAuthStore } from '../stores/authStore';
import { authApi } from '../lib/api';
import { getTokens, setTokens, clearTokens } from '../lib/tokens';

export function useAuth() {
  const router = useRouter();
  const { user, accessToken, isAuthenticated, setAuth, clearAuth } = useAuthStore();

  async function login(email, password) {
    const { access_token, refresh_token } = await authApi.login(email, password);
    // Tokens must be in the store before /me so the interceptor attaches them
    setAuth({ user: null, accessToken: access_token, refreshToken: refresh_token });
    await setTokens({ accessToken: access_token, refreshToken: refresh_token });
    const me = await authApi.me();
    setAuth({ user: me, accessToken: access_token, refreshToken: refresh_token });
    return me;
  }

  async function logout() {
    const { refreshToken } = useAuthStore.getState();
    try { await authApi.logout(refreshToken); } catch {}
    clearAuth();
    await clearTokens();
    router.replace('/(auth)/login');
  }

  return { user, accessToken, isAuthenticated, login, logout };
}

/**
 * Restore a persisted session at app start. Returns true if a valid
 * session was restored. Called once from the root layout.
 */
export async function hydrateSession() {
  const stored = await getTokens();
  if (!stored) return false;

  const { setAuth, clearAuth } = useAuthStore.getState();
  setAuth({ user: null, accessToken: stored.accessToken, refreshToken: stored.refreshToken });

  try {
    // The interceptor refreshes automatically if the access token expired
    const me = await authApi.me();
    const { accessToken, refreshToken } = useAuthStore.getState();
    setAuth({ user: me, accessToken, refreshToken });
    return true;
  } catch {
    clearAuth();
    await clearTokens();
    return false;
  }
}
