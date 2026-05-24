import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { authApi } from '../../lib/api';
import { setTokens } from '../../lib/tokens';
import { useAuthStore } from '../../stores/authStore';
import { dark } from '../../lib/theme';
import ShieldMark from '../../components/ShieldMark';

const DEMO_EMAIL    = 'admin@thabashield.local';
const DEMO_PASSWORD = 'Admin@password';

export default function Login() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [email,    setEmail]    = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  async function handleSignIn() {
    setLoading(true);
    setError('');
    try {
      const res = await authApi.login(email.trim(), password);
      const { access_token, refresh_token } = res.data;
      await setTokens({ accessToken: access_token, refreshToken: refresh_token });
      setAuth({
        user: { email: email.trim(), role: 'admin', is_active: true },
        accessToken: access_token,
        refreshToken: refresh_token,
      });
      router.replace('/(console)/dashboard');
    } catch (err) {
      const s = err?.response?.status;
      if (s === 429)      setError('Account temporarily locked. Try again in 2 min, or use Demo Mode below.');
      else if (s === 401) setError('Incorrect email or password.');
      else if (s)         setError(`Server error ${s} — check Railway deployment.`);
      else                setError('Cannot reach server. Use Demo Mode to continue.');
    } finally {
      setLoading(false);
    }
  }

  function enterDemoMode() {
    setAuth({
      user: { email: DEMO_EMAIL, role: 'admin', is_active: true },
      accessToken: 'demo',
      refreshToken: 'demo',
    });
    router.replace('/(console)/dashboard');
  }

  return (
    <View style={s.root}>
      <View style={s.card}>
        <ShieldMark size={88} />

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

        {/* Email */}
        <View style={s.field}>
          <Text style={s.label}>Email</Text>
          <TextInput
            style={s.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            placeholderTextColor={dark.ink.muted}
            selectionColor={dark.brand.blue}
          />
        </View>

        {/* Password */}
        <View style={s.field}>
          <Text style={s.label}>Password</Text>
          <View style={s.pwRow}>
            <TextInput
              style={[s.input, s.pwInput]}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPw}
              autoComplete="current-password"
              placeholderTextColor={dark.ink.muted}
              selectionColor={dark.brand.blue}
            />
            <TouchableOpacity style={s.eyeBtn} onPress={() => setShowPw((v) => !v)}>
              <MaterialIcons
                name={showPw ? 'visibility-off' : 'visibility'}
                size={18}
                color={dark.ink.muted}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sign In */}
        <TouchableOpacity style={s.btn} onPress={handleSignIn} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff" />
            : <>
                <MaterialIcons name="lock-open" size={18} color="#fff" />
                <Text style={s.btnText}>Sign In</Text>
              </>
          }
        </TouchableOpacity>

        {/* Demo bypass — presenter is never stuck if Railway is down */}
        <TouchableOpacity style={s.demoBtn} onPress={enterDemoMode}>
          <Text style={s.demoBtnText}>Dashboard (Demo Mode)</Text>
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
    width: '100%', maxWidth: 400, backgroundColor: dark.bg.panel,
    borderRadius: 20, padding: 36, alignItems: 'center', gap: 12,
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 24, elevation: 12,
    borderWidth: 1, borderColor: dark.ink.hairline,
  },
  brand:   { fontSize: 28, marginTop: 4 },
  tagline: { fontSize: 12, color: dark.ink.muted, marginBottom: 4 },

  errorBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 6,
    backgroundColor: `${dark.status.red}18`, borderRadius: 8,
    padding: 10, width: '100%',
  },
  errorText: { flex: 1, color: dark.status.red, fontSize: 12, lineHeight: 17 },

  field: { width: '100%', gap: 4 },
  label: {
    fontSize: 11, fontWeight: '600', color: dark.ink.muted,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  input: {
    backgroundColor: dark.bg.elev, borderWidth: 1, borderColor: dark.ink.hairline,
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10,
    color: dark.ink.primary, fontSize: 14, width: '100%',
  },
  pwRow:   { flexDirection: 'row', alignItems: 'center' },
  pwInput: { flex: 1, borderTopRightRadius: 0, borderBottomRightRadius: 0, borderRightWidth: 0 },
  eyeBtn: {
    backgroundColor: dark.bg.elev, borderWidth: 1, borderColor: dark.ink.hairline,
    borderTopRightRadius: 8, borderBottomRightRadius: 8,
    paddingHorizontal: 10, paddingVertical: 10,
  },

  btn: {
    backgroundColor: dark.brand.red, borderRadius: 10,
    height: 50, width: '100%', marginTop: 4,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  demoBtn: {
    paddingVertical: 10, width: '100%', alignItems: 'center',
    borderWidth: 1, borderColor: dark.ink.hairline,
    borderRadius: 8, backgroundColor: dark.bg.elev,
  },
  demoBtnText: { color: dark.ink.muted, fontSize: 13 },

  footer: {
    fontSize: 10, color: dark.ink.muted, textAlign: 'center',
    lineHeight: 14, marginTop: 8,
  },
});
