import { ScrollView, View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { dark } from '../../lib/theme';
import ShieldMark from '../../components/ShieldMark';

const LAYERS = [
  {
    icon: 'fingerprint',
    title: 'Document Scanner',
    subtitle: 'Layer 1 — Identity & Document Integrity',
    body: 'Hash-based provenance verification identifies forged or tampered credentials before they reach your systems.',
    color: dark.brand.blue,
  },
  {
    icon: 'show-chart',
    title: 'API Anomaly Detection',
    subtitle: 'Layer 2 — Behavioural Intelligence',
    body: 'An Isolation Forest model flags statistical outliers in API traffic — credential stuffing, scraping, and brute-force attacks.',
    color: '#6C3FC5',
  },
  {
    icon: 'ev-station',
    title: 'SafeCharge',
    subtitle: 'Layer 3 — Physical Station Safety',
    body: 'Real-time telemetry from EV charging stations detects tamper events, firmware anomalies, and voltage irregularities.',
    color: dark.status.green,
  },
];

const STATS = [
  ['3',      'Security Layers'],
  ['100%',   'Hash-only Storage'],
  ['30 day', 'Data TTL'],
  ['0',      'Raw Files Stored'],
];

export default function MarketingHome() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isMobile = width < 480;
  const isTablet = width < 768;
  const isDesktop = width >= 1200;

  // Stat grid: 4-col desktop, 2x2 tablet, 1-col mobile
  const statWidth = isMobile ? '100%' : isTablet ? '50%' : '25%';

  // Layer cards: 3-col desktop, 2-col tablet, 1-col mobile
  const layerWidth = isMobile ? '100%' : isTablet ? '100%' : isDesktop ? '31%' : '48%';

  return (
    <ScrollView style={s.scroll} contentContainerStyle={[s.container, { paddingHorizontal: isMobile ? 16 : 24 }]}>

      {/* Hero */}
      <View style={[s.hero, { paddingHorizontal: isMobile ? 8 : 32, paddingTop: isMobile ? 36 : 52 }]}>
        <ShieldMark size={isMobile ? 72 : 96} />
        <Text style={[s.heroTitle, { fontSize: isMobile ? 24 : 30 }]}>
          Cyber Resilience{'\n'}at Every Layer
        </Text>
        <Text style={s.heroSub}>
          ThabaShield unifies identity protection, API behavioural intelligence, and
          physical-layer safety into a single operational dashboard — so threats are
          detected before damage is done.
        </Text>
        <View style={[s.ctaRow, { flexDirection: isMobile ? 'column' : 'row' }]}>
          <TouchableOpacity
            style={[s.ctaPrimary, isMobile && { width: '100%', justifyContent: 'center' }]}
            onPress={() => router.push('/(console)/dashboard')}
          >
            <MaterialIcons name="lock-open" size={16} color="#fff" />
            <Text style={s.ctaPrimaryText}>Access Dashboard</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.ctaSecondary, isMobile && { width: '100%', alignItems: 'center' }]}
            onPress={() => router.push('/(marketing)/solutions')}
          >
            <Text style={s.ctaSecondaryText}>Explore Solutions</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats strip — 4-col → 2x2 → 1-col */}
      <View style={s.stats}>
        {STATS.map(([value, label]) => (
          <View key={label} style={[s.stat, { width: statWidth }]}>
            <Text style={s.statValue}>{value}</Text>
            <Text style={s.statLabel}>{label}</Text>
          </View>
        ))}
      </View>

      {/* Section heading */}
      <View style={s.sectionHead}>
        <Text style={[s.sectionTitle, { fontSize: isMobile ? 16 : 18 }]}>Three-Layer Defence</Text>
        <Text style={s.sectionSub}>
          Each layer operates independently — a breach in one cannot cascade through the others.
        </Text>
      </View>

      {/* Layer cards — 3-col desktop, 1-col mobile */}
      <View style={s.layers}>
        {LAYERS.map((l) => (
          <View key={l.title} style={[s.layerCard, { borderTopColor: l.color, width: layerWidth }]}>
            <View style={[s.iconBadge, { backgroundColor: l.color + '22' }]}>
              <MaterialIcons name={l.icon} size={24} color={l.color} />
            </View>
            <View style={s.layerText}>
              <Text style={s.layerTitle}>{l.title}</Text>
              <Text style={s.layerSub}>{l.subtitle}</Text>
              <Text style={s.layerBody}>{l.body}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* POPIA notice */}
      <View style={s.popia}>
        <MaterialIcons name="security" size={16} color={dark.ink.muted} />
        <Text style={s.popiaText}>
          Your uploaded documents are analysed for security threats. Only file metadata
          and hash are stored. Files are purged after 30 days.
        </Text>
      </View>

    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: dark.bg.deep },
  container: { paddingBottom: 48, maxWidth: 1200, alignSelf: 'center', width: '100%' },

  hero: {
    alignItems: 'center', paddingBottom: 40, gap: 16,
  },
  heroTitle: {
    fontWeight: '800', color: dark.ink.primary,
    textAlign: 'center', lineHeight: 38, marginTop: 8,
  },
  heroSub: {
    fontSize: 14, color: dark.ink.muted,
    textAlign: 'center', lineHeight: 22, maxWidth: 520,
  },
  ctaRow: { gap: 12, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' },
  ctaPrimary: {
    backgroundColor: dark.brand.red, flexDirection: 'row', alignItems: 'center',
    gap: 8, paddingHorizontal: 24, paddingVertical: 13, borderRadius: 8,
  },
  ctaPrimaryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  ctaSecondary: {
    borderWidth: 1, borderColor: dark.ink.hairline, backgroundColor: dark.bg.panel,
    paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8,
  },
  ctaSecondaryText: { color: dark.ink.primary, fontWeight: '600', fontSize: 14 },

  // Stats: flexWrap so 4→2x2→1 col works via statWidth
  stats: {
    flexDirection: 'row', flexWrap: 'wrap', backgroundColor: dark.bg.elev,
    paddingVertical: 22, paddingHorizontal: 16,
    borderTopWidth: 1, borderBottomWidth: 1, borderColor: dark.ink.hairline,
  },
  stat: { alignItems: 'center', gap: 4, paddingVertical: 6 },
  statValue: { fontSize: 20, fontWeight: '800', color: dark.brand.red },
  statLabel: {
    fontSize: 9, color: dark.ink.muted,
    textAlign: 'center', textTransform: 'uppercase', letterSpacing: 0.5,
  },

  sectionHead: { paddingHorizontal: 24, paddingTop: 36, paddingBottom: 4, alignItems: 'center' },
  sectionTitle: { fontWeight: '800', color: dark.ink.primary, textAlign: 'center' },
  sectionSub: {
    fontSize: 12, color: dark.ink.muted,
    textAlign: 'center', lineHeight: 18, marginTop: 6, maxWidth: 420,
  },

  // Layer cards: flexWrap row, each card gets layerWidth from inline style
  layers: { padding: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  layerCard: {
    backgroundColor: dark.bg.panel, borderRadius: 12, padding: 18,
    flexDirection: 'row', gap: 14, alignItems: 'flex-start',
    borderTopWidth: 3, borderWidth: 1, borderColor: dark.ink.hairline,
  },
  iconBadge: {
    width: 44, height: 44, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  layerText: { flex: 1, gap: 4 },
  layerTitle: { fontSize: 15, fontWeight: '800', color: dark.ink.primary },
  layerSub: {
    fontSize: 10, color: dark.ink.muted, fontWeight: '600',
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  layerBody: { fontSize: 13, color: dark.ink.muted, lineHeight: 19 },

  popia: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: dark.bg.panel, marginHorizontal: 20, marginTop: 4,
    borderRadius: 8, padding: 12, borderWidth: 1, borderColor: dark.ink.hairline,
  },
  popiaText: { flex: 1, fontSize: 11, color: dark.ink.muted, lineHeight: 16 },
});
