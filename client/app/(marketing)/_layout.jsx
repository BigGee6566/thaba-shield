import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform } from 'react-native';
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
  const rawActive = segments[segments.length - 1] || '';
  const active = rawActive === 'index' ? '' : rawActive;

  function nav(key) {
    if (key === '') router.push('/(marketing)/');
    else router.push(`/(marketing)/${key}`);
  }

  return (
    <View style={s.root}>

      {/* ── Navbar ─────────────────────────────────────────────── */}
      <View style={s.navbar}>

        {/* Brand mark + wordmark */}
        <TouchableOpacity style={s.brand} onPress={() => nav('')} activeOpacity={0.8}>
          <ShieldMark size={36} />
          <Text style={s.wordmark}>
            <Text style={s.wordThaba}>Thaba</Text>
            <Text style={s.wordShield}>Shield</Text>
          </Text>
        </TouchableOpacity>

        {/* Nav links */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.navLinks}
          style={s.navScroll}
        >
          {NAV.map((n) => {
            const isActive = active === n.key;
            return (
              <TouchableOpacity
                key={n.key}
                onPress={() => nav(n.key)}
                style={s.navItem}
                activeOpacity={0.7}
              >
                <Text style={[s.navLabel, isActive && s.navLabelActive]}>
                  {n.label}
                </Text>
                {/* Active indicator — thin red underline */}
                {isActive && <View style={s.navUnderline} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Dashboard CTA */}
        <TouchableOpacity
          style={s.signInBtn}
          onPress={() => router.push('/(console)/dashboard')}
          activeOpacity={0.85}
        >
          <Text style={s.signInText}>Dashboard</Text>
        </TouchableOpacity>

      </View>

      {/* ── Page content ──────────────────────────────────────── */}
      <View style={s.content}>
        <Slot />
      </View>

      {/* ── Footer ────────────────────────────────────────────── */}
      <View style={s.footer}>
        <ShieldMark size={16} />
        <Text style={s.footerText}>
          © 2026 ThabaShield · Team SentinelX · ITWeb Cybersecurity Challenge
        </Text>
      </View>

    </View>
  );
}

const NAVBAR_HEIGHT = Platform.OS === 'web' ? 60 : 56;

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: dark.bg.deep },

  // ── Navbar
  navbar: {
    height: NAVBAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: dark.bg.panel,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: dark.ink.hairline,
    // subtle top red accent line
    borderTopWidth: 3,
    borderTopColor: dark.brand.red,
  },

  // Brand
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginRight: 16 },
  wordmark: { fontSize: 18, fontWeight: '800', letterSpacing: 0.2 },
  wordThaba: { color: dark.ink.primary },
  wordShield: { color: dark.brand.red },

  // Nav links
  navScroll: { flex: 1 },
  navLinks: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingRight: 8 },
  navItem: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  navLabel: { fontSize: 13, color: dark.ink.muted, fontWeight: '500' },
  navLabelActive: { color: dark.ink.primary, fontWeight: '700' },
  navUnderline: {
    position: 'absolute',
    bottom: -2,
    left: 12,
    right: 12,
    height: 2,
    backgroundColor: dark.brand.red,
    borderRadius: 1,
  },

  // Sign In
  signInBtn: {
    backgroundColor: dark.brand.red,
    paddingHorizontal: 18,
    paddingVertical: 8,
    minHeight: 40,
    justifyContent: 'center',
    borderRadius: 6,
    marginLeft: 8,
  },
  signInText: { color: '#fff', fontSize: 13, fontWeight: '700', letterSpacing: 0.2 },

  content: { flex: 1 },

  // Footer
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: dark.ink.hairline,
    backgroundColor: dark.bg.panel,
  },
  footerText: { fontSize: 11, color: dark.ink.muted },
});
