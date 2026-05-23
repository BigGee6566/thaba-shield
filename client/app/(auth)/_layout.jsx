import { Stack } from 'expo-router';
import { dark } from '../../lib/theme';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: dark.bg.deep },
      }}
    />
  );
}
