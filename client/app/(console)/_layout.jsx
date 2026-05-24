import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { dark } from '../../lib/theme';
import { useAuthStore } from '../../stores/authStore';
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
  const { user, accessToken, isAuthenticated, clearAuth } = useAuthStore();

  // Redirect to login if not authenticated. Root _layout.jsx completes hydration
  // before this layout renders, so isAuthenticated is already settled on mount.
  useEffect(() => {
    if (!isAuthenticated) {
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
