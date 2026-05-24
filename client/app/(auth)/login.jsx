import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { authApi } from '../../lib/api';
import { setTokens } from '../../lib/tokens';
import { useAuthStore } from '../../stores/authStore';
import { dark } from '../../lib/theme';
import ShieldMark from '../../components/ShieldMark';

export default function Login() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  async function enter() {
    setLoading(true);
    setError('');
    try {
      const res = await authApi.login('admin@thabashield.local', 'Admin@password');
      const { access_token, refresh_token } = res.data;
      await setTokens({ accessToken: access_token, refreshToken: refresh_token });
      // Skip /api/auth/me — set known user directly to avoid interceptor timing issues.
      setAuth({
        user: { email: 'admin@thabashield.local', role: 'admin', is_active: true },
        accessToken: access_token,
        refreshToken: refresh_token,
      });
      router.replace('/(console)/dashboard');
    } catch (err) {
      const s = err?.response?.status;
      if (s === 429)      setError('Account locked — try again in 15 min.');
      else if (s === 401) setError('Credentials rejected (401). Redeploy Railway to reset.');
      else if (s)         setError(`Server error ${s} — check Railway logs.`);
      else                setError('No response — Railway hub may be restarting. Try again in a moment.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={s.root}>
      <View style={s.card}>
        <ShieldMark size={100} />

        <Text style={s.brand}>
          <Text style={{ color: dark.ink.primary, fontWeight: '800' }}>Thaba</Text>
          <Text style={{ color: dark.brand.red,   fontWeight: '800' }}>Shield</Text>
        </Text>
        <Text style={s.tagline}>Resilience at Every Layer</Text>

        {error ? (
          <View style={s.errorBox}>
            <MaterialIcons name="error-outline" size={14} color={dark.status.red} />
            <Text style={s.errorText}>{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity style={s.btn} onPress={enter} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff" />
            : <>
                <MaterialIcons name="lock-open" size={18} color="#fff" />
                <Text style={s.btnText}>Enter Dashboard</Text>
              </>
          }
        </TouchableOpacity>

        <Text style={s.footer}>
          ThabaShield — Cybersecurity Platform · TUT IFS313E · 2026
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1, backgroundColor: dark.bg.deep,
    justifyContent: 'center', alignItems: 'center', padding: 24,
  },
  card: {
    width: '100%', maxWidth: 380, backgroundColor: dark.bg.panel,
    borderRadius: 20, padding: 40, alignItems: 'center', gap: 12,
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 24, elevation: 12,
    borderWidth: 1, borderColor: dark.ink.hairline,
  },
  brand: { fontSize: 30, marginTop: 8 },
  tagline: { fontSize: 12, color: dark.ink.muted, marginBottom: 8 },
  errorBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 6,
    backgroundColor: `${dark.status.red}18`, borderRadius: 8,
    padding: 10, width: '100%',
  },
  errorText: { flex: 1, color: dark.status.red, fontSize: 12, lineHeight: 17 },
  btn: {
    backgroundColor: dark.brand.red, borderRadius: 10,
    height: 52, width: '100%', marginTop: 8,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  footer: {
    fontSize: 10, color: dark.ink.muted, textAlign: 'center',
    lineHeight: 14, marginTop: 12,
  },
});
