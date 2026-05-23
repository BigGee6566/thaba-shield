import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import ThreeRingShield from '../../components/ThreeRingShield';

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
      {/* Top nav */}
      <View style={s.navbar}>
        <View style={s.brand}>
          <ThreeRingShield size={28} />
          <Text style={s.brandName}>ThabaShield</Text>
        </View>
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

      {/* Page content */}
      <View style={s.content}>
        <Slot />
      </View>

      {/* Footer */}
      <View style={s.footer}>
        <Text style={s.footerText}>© 2026 ThabaShield · Team SentinelX · Built for ITWeb Cybersecurity Challenge</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFB' },
  navbar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#E5EAF0',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, marginRight: 20 },
  brandName: { fontSize: 16, fontWeight: '800', color: '#0A1428' },
  navLinks: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  navItem: { paddingHorizontal: 12, paddingVertical: 6 },
  navLabel: { fontSize: 13, color: '#6B7A99', fontWeight: '500' },
  navActive: { color: '#1E63D8', fontWeight: '700' },
  loginBtn: {
    marginLeft: 8, backgroundColor: '#1E63D8',
    paddingHorizontal: 16, paddingVertical: 7, borderRadius: 6,
  },
  loginText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  content: { flex: 1 },
  footer: {
    paddingVertical: 16, paddingHorizontal: 20,
    borderTopWidth: 1, borderTopColor: '#E5EAF0', backgroundColor: '#fff',
  },
  footerText: { fontSize: 10, color: '#9AAAC0', textAlign: 'center' },
});
