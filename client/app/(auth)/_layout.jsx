import { Redirect, Stack } from 'expo-router';
import { dark } from '../../lib/theme';
import { useAuthStore } from '../../stores/authStore';

export default function AuthLayout() {
  const { isAuthenticated } = useAuthStore();

  // Already signed in — skip the login screen
  if (isAuthenticated) {
    return <Redirect href="/(console)/dashboard" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: dark.bg.deep },
      }}
    />
  );
}
