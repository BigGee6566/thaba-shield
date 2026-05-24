import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '../stores/authStore';
import { dark } from '../lib/theme';

export default function RootLayout() {
  const [hydrated, setHydrated] = useState(false);
  const { setAuth } = useAuthStore();

  useEffect(() => {
    setAuth({
      user: { email: 'admin@thabashield.local', role: 'admin', is_active: true },
      accessToken: 'demo',
      refreshToken: 'demo',
    });
    setHydrated(true);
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
