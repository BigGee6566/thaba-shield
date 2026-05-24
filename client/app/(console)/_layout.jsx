import { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { dark } from '../../lib/theme';
import { useAuthStore } from '../../stores/authStore';
import { authApi } from '../../lib/api';
import { getTokens, saveTokens } from '../../lib/tokens';
import TopBar from '../../components/TopBar';
import TabStrip from '../../components/TabStrip';

const TABS = [
  { key: 'dashboard',     label: 'Dashboard' },
  { key: 'secure-univio', label: 'Document Scanner' },
  { key: 'api-anomaly',   label: 'API Anomaly' },
  { key: 'safecharge',    label: 'SafeCharge' },
  { key: 'audit',         label: 'Audit',  adminOnly: true },
];

export default function ConsoleLayout() {
  const router   = useRouter();
  const segments = useSegments();
  const { user, accessToken, isAuthenticated, setAuth, updateTokens, clearAuth } = useAuthStore();
  const hydrated = useRef(false);

  // Auth guard: hydrate from secure store on first mount
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;

    (async () => {
      if (isAuthenticated) return;
      try {
        const { access, refresh } = await getTokens();
        if (!access || !refresh) throw new Error('no tokens');
        // Refresh immediately to validate
        const tokens = await authApi.refresh(refresh);
        await saveTokens(tokens.access_token, tokens.refresh_token);
        updateTokens(tokens.access_token, tokens.refresh_token);
        const me = await authApi.me();
        setAuth(me, tokens.access_token, tokens.refresh_token);
      } catch {
        clearAuth();
        router.replace('/(auth)/login');
      }
    })();
  }, []);

  // Redirect unauthenticated users
  useEffect(() => {
    if (!isAuthenticated && hydrated.current) {
      router.replace('/(auth)/login');
    }
  }, [isAuthenticated]);

  const activeTab = segments[segments.length - 1] || 'dashboard';
  const visibleTabs = user?.role === 'admin'
    ? TABS
    : TABS.filter((t) => !t.adminOnly);

  function handleTabSelect(key) {
    router.push(`/(console)/${key}`);
  }

  return (
    <View style={s.root}>
      <TopBar />
      <TabStrip tabs={visibleTabs} active={activeTab} onSelect={handleTabSelect} />
      <View style={s.content}>
        <Slot />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: dark.bg.deep },
  content: { flex: 1 },
});
