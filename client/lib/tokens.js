/**
 * Secure token storage using expo-secure-store.
 * On web, expo-secure-store falls back to localStorage — acceptable for MVP demo,
 * noted as a production limitation (tokens should be in httpOnly cookies for web).
 */
import * as SecureStore from 'expo-secure-store';

const ACCESS_KEY  = 'ts_access_token';
const REFRESH_KEY = 'ts_refresh_token';

export async function getTokens() {
  const [accessToken, refreshToken] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_KEY),
    SecureStore.getItemAsync(REFRESH_KEY),
  ]);
  if (!accessToken || !refreshToken) return null;
  return { accessToken, refreshToken };
}

export async function setTokens({ accessToken, refreshToken }) {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_KEY, accessToken),
    SecureStore.setItemAsync(REFRESH_KEY, refreshToken),
  ]);
}

export async function clearTokens() {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_KEY),
    SecureStore.deleteItemAsync(REFRESH_KEY),
  ]);
}
