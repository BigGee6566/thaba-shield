import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { authApi } from '../../lib/api';
import { setTokens } from '../../lib/tokens';
import { useAuthStore } from '../../stores/authStore';
import { dark } from '../../lib/theme';
import ShieldMark from '../../components/ShieldMark';

// Defined at module scope so React sees a stable component type across renders.
// If defined inside Login(), every keystroke creates a new type → input loses focus.
function FormSection({ onSubmit, children }) {
  return Platform.OS === 'web'
    ? React.createElement('form', {
        onSubmit: (e) => { e.preventDefault(); onSubmit(); },
        style: { width: '100%' },
      }, children)
    : <View style={{ width: '100%' }}>{children}</View>;
}

export default function Login() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  async function handleLogin() {
    if (!email.trim() || !password) {
      setError('Please enter your username and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await authApi.login(email.trim(), password);
      const { access_token, refresh_token } = res.data;
      await setTokens({ accessToken: access_token, refreshToken: refresh_token });
      useAuthStore.getState().updateTokens({ accessToken: access_token, refreshToken: refresh_token });
      const meRes = await authApi.me();
      setAuth({ user: meRes.data, accessToken: access_token, refreshToken: refresh_token });
      router.replace('/(console)/dashboard');
    } catch (err) {
      const status = err?.response?.status;
      if (status === 429) {
        setError('Account temporarily locked. Too many failed attempts. Please try again later.');
      } else {
        // Generic message — never reveal which field was wrong (OWASP API2)
        setError('Invalid credentials. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  // Uses literal credentials so it doesn't depend on async setState.
  async function handleDemoLogin() {
    setLoading(true);
    setError('');
    try {
      const res = await authApi.login('admin@thabashield.local', 'Admin@password');
      const { access_token, refresh_token } = res.data;
      await setTokens({ accessToken: access_token, refreshToken: refresh_token });
      useAuthStore.getState().updateTokens({ accessToken: access_token, refreshToken: refresh_token });
      const meRes = await authApi.me();
      setAuth({ user: meRes.data, accessToken: access_token, refreshToken: refresh_token });
      router.replace('/(console)/dashboard');
    } catch (err) {
      const status = err?.response?.status;
      if (status === 429) {
        setError('Account temporarily locked. Too many failed attempts. Please try again later.');
      } else if (status === 401) {
        setError('Demo: wrong password or account locked (401). Redeploy Railway hub to reset.');
      } else if (status) {
        setError(`Demo login failed: server returned ${status}.`);
      } else {
        setError('Demo login failed: no response — hub may be down or CORS blocked.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.card}>
          <ShieldMark size={88} />

          <Text style={s.brand}>
            <Text style={{ color: dark.ink.primary, fontWeight: '800' }}>Thaba</Text>
            <Text style={{ color: dark.brand.red, fontWeight: '800' }}>Shield</Text>
          </Text>
          <Text style={s.tagline}>Resilience at Every Layer</Text>

          <Text style={s.heading}>Login</Text>

          <FormSection onSubmit={handleLogin}>
            <View style={s.field}>
              <MaterialIcons name="person" size={20} color={dark.ink.muted} style={s.icon} />
              <TextInput
                nativeID="email"
                style={s.input}
                placeholder="Username"
                placeholderTextColor={dark.ink.muted}
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                autoComplete="email"
              />
            </View>

            <View style={s.field}>
              <MaterialIcons name="lock" size={20} color={dark.ink.muted} style={s.icon} />
              <TextInput
                nativeID="password"
                style={s.input}
                placeholder="Password"
                placeholderTextColor={dark.ink.muted}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                onSubmitEditing={handleLogin}
                autoComplete="current-password"
              />
            </View>

            {error ? <Text style={s.error}>{error}</Text> : null}

            <TouchableOpacity style={s.btn} onPress={handleLogin} disabled={loading}>
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={s.btnText}>Sign In</Text>
              }
            </TouchableOpacity>

            <TouchableOpacity style={s.demoBtn} onPress={handleDemoLogin} disabled={loading}>
              <MaterialIcons name="bolt" size={15} color={dark.brand.blue} />
              <Text style={s.demoBtnText}>Demo Access</Text>
            </TouchableOpacity>
          </FormSection>

          {/* Forgot Password — disabled until reset flow is implemented (fail closed, OWASP A10) */}
          <Text style={s.forgot} onPress={() => {}}>Forgot Password?</Text>

          {/* POPIA notice */}
          <Text style={s.popia}>
            Your uploaded documents are analysed for security threats. Only file metadata
            and hash are stored. Files are purged after 30 days.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: dark.bg.deep },
  scroll: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: {
    width: '100%', maxWidth: 400, backgroundColor: dark.bg.panel,
    borderRadius: 16, padding: 32, alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 20, elevation: 10,
    borderWidth: 1, borderColor: dark.ink.hairline,
  },
  brand: { fontSize: 26, marginTop: 14, color: dark.ink.primary },
  tagline: { fontSize: 12, color: dark.ink.muted, marginBottom: 24 },
  heading: { fontSize: 22, fontWeight: '600', color: dark.ink.primary, marginBottom: 20 },
  field: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: dark.bg.elev, borderRadius: 8,
    marginBottom: 14, width: '100%',
  },
  icon: { paddingLeft: 12, paddingRight: 4 },
  input: {
    flex: 1, height: 48, color: dark.ink.primary,
    fontSize: 15, paddingRight: 12,
  },
  error: { color: dark.status.red, fontSize: 13, marginBottom: 12, textAlign: 'center' },
  btn: {
    backgroundColor: dark.brand.red,
    borderRadius: 8, height: 48, width: '100%',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 14,
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  demoBtn: {
    borderWidth: 1, borderColor: dark.brand.blue, borderRadius: 8,
    height: 44, width: '100%',
    justifyContent: 'center', alignItems: 'center',
    flexDirection: 'row', gap: 6, marginBottom: 14,
  },
  demoBtnText: { color: dark.brand.blue, fontWeight: '600', fontSize: 14 },
  forgot: { color: dark.ink.muted, fontSize: 13, marginBottom: 20 },
  popia: {
    fontSize: 10, color: dark.ink.muted, textAlign: 'center',
    lineHeight: 14, marginTop: 4,
  },
});
