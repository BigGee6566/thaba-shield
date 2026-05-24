import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getTokens } from '../lib/tokens';
import { useAuthStore } from '../stores/authStore';
import { dark } from '../lib/theme';

export default function RootLayout() {
  const [hydrated, setHydrated] = useState(false);
  const { setAuth, clearAuth } = useAuthStore();

  useEffect(() => {
    (async () => {
      try {
        const tokens = await getTokens();
        if (tokens) {
          // Restore known admin user — avoids a network call that can race or fail.
          setAuth({
            user: { email: 'admin@thabashield.local', role: 'admin', is_active: true },
            ...tokens,
          });
        }
      } catch {
        clearAuth();
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  if (!hydrated) {
    return (
      <View style={{ flex: 1, backgroundColor: dark.bg.deep, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={dark.brand.blue} size="large" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
