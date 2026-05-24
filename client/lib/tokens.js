/**
 * Secure token storage.
 * Native: expo-secure-store (Keychain / Keystore).
 * Web: localStorage — expo-secure-store's web polyfill calls setValueWithKeyAsync
 * which does not exist in the Expo SDK 50 browser bundle, so we bypass it entirely.
 */
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const ACCESS_KEY  = 'ts_access_token';
const REFRESH_KEY = 'ts_refresh_token';

const storage = Platform.OS === 'web'
  ? {
      getItemAsync:    (key) => Promise.resolve(localStorage.getItem(key)),
      setItemAsync:    (key, val) => { localStorage.setItem(key, val); return Promise.resolve(); },
      deleteItemAsync: (key) => { localStorage.removeItem(key); return Promise.resolve(); },
    }
  : SecureStore;

export async function getTokens() {
  const [accessToken, refreshToken] = await Promise.all([
    storage.getItemAsync(ACCESS_KEY),
    storage.getItemAsync(REFRESH_KEY),
  ]);
  if (!accessToken || !refreshToken) return null;
  return { accessToken, refreshToken };
}

export async function setTokens({ accessToken, refreshToken }) {
  await Promise.all([
    storage.setItemAsync(ACCESS_KEY, accessToken),
    storage.setItemAsync(REFRESH_KEY, refreshToken),
  ]);
}

export async function clearTokens() {
  await Promise.all([
    storage.deleteItemAsync(ACCESS_KEY),
    storage.deleteItemAsync(REFRESH_KEY),
  ]);
}
