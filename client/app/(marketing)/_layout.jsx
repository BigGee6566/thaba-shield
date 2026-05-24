import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { dark } from '../../lib/theme';
import ShieldMark from '../../components/ShieldMark';

const NAV = [
  { key: '',          label: 'Home' },
  { key: 'about',     label: 'About' },
  { key: 'solutions', label: 'Solutions' },
  { key: 'team',      label: 'Team' },
  { key: 'contact',   label: 'Contact' },
];

export default function MarketingLayout() {
  const router   = useRouter();
  const segments = useSegments();
  const active   = segments[segments.length - 1] || '';

  function nav(key) {
    if (key === '') router.push('/(marketing)/');
    else router.push(`/(marketing)/${key}`);
  }

  return (
    <View style={s.root}>
      <View style={s.navbar}>
        <TouchableOpacity style={s.brand} onPress={() => nav('')}>
          <ShieldMark size={32} />
          <Text style={s.brandName}>
            <Text style={{ color: dark.ink.primary }}>Thaba</Text>
            <Text style={{ color: dark.brand.red }}>Shield</Text>
          </Text>
        </TouchableOpacity>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.navLinks}>
          {NAV.map((n) => (
            <TouchableOpacity key={n.key} onPress={() => nav(n.key)} style={s.navItem}>
              <Text style={[s.navLabel, (active === n.key || (n.key === '' && active === 'index')) && s.navActive]}>
                {n.label}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={s.loginBtn}>
            <Text style={s.loginText}>Sign In</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <View style={s.content}>
        <Slot />
      </View>

      <View style={s.footer}>
        <Text style={s.footerText}>© 2026 ThabaShield · Team SentinelX · Built for ITWeb Cybersecurity Challenge</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: dark.bg.deep },
  navbar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: dark.bg.panel,
    paddingHorizontal: 20, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: dark.ink.hairline,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginRight: 20 },
  brandName: { fontSize: 17, fontWeight: '800' },
  navLinks: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  navItem: { paddingHorizontal: 12, paddingVertical: 6 },
  navLabel: { fontSize: 13, color: dark.ink.muted, fontWeight: '500' },
  navActive: { color: dark.ink.primary, fontWeight: '700' },
  loginBtn: {
    marginLeft: 8, backgroundColor: dark.brand.red,
    paddingHorizontal: 16, paddingVertical: 7, borderRadius: 6,
  },
  loginText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  content: { flex: 1 },
  footer: {
    paddingVertical: 16, paddingHorizontal: 20,
    borderTopWidth: 1, borderTopColor: dark.ink.hairline,
    backgroundColor: dark.bg.panel,
  },
  footerText: { fontSize: 10, color: dark.ink.muted, textAlign: 'center' },
});
