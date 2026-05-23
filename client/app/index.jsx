import { Redirect } from 'expo-router';
import { useAuthStore } from '../stores/authStore';

export default function Index() {
  const { accessToken } = useAuthStore();
  return accessToken
    ? <Redirect href="/(console)/dashboard" />
    : <Redirect href="/(marketing)/" />;
}
