import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import ThreeRingShield from '../../components/ThreeRingShield';

const LAYERS = [
  {
    icon: 'fingerprint',
    title: 'Secure Univio',
    subtitle: 'Layer 1 — Identity & Document Integrity',
    body: 'Hash-based provenance verification identifies forged or tampered credentials before they reach your systems.',
    color: '#1E63D8',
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
    color: '#2FAE5A',
  },
];

export default function MarketingHome() {
  const router = useRouter();

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.container}>
      {/* Hero */}
      <View style={s.hero}>
        <ThreeRingShield size={96} />
        <Text style={s.heroTitle}>Cyber Resilience at Every Layer</Text>
        <Text style={s.heroSub}>
          ThabaShield unifies identity protection, API behavioural intelligence, and physical-layer safety
          into a single operational dashboard — so threats are detected before damage is done.
        </Text>
        <View style={s.ctaRow}>
          <TouchableOpacity style={s.ctaPrimary} onPress={() => router.push('/(auth)/login')}>
            <Text style={s.ctaPrimaryText}>Access Dashboard</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.ctaSecondary} onPress={() => router.push('/(marketing)/solutions')}>
            <Text style={s.ctaSecondaryText}>Learn More</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Layer cards */}
      <View style={s.layers}>
        {LAYERS.map((l) => (
          <View key={l.title} style={[s.layerCard, { borderTopColor: l.color }]}>
            <MaterialIcons name={l.icon} size={28} color={l.color} />
            <Text style={s.layerTitle}>{l.title}</Text>
            <Text style={s.layerSub}>{l.subtitle}</Text>
            <Text style={s.layerBody}>{l.body}</Text>
          </View>
        ))}
      </View>

      {/* POPIA notice */}
      <View style={s.popia}>
        <MaterialIcons name="security" size={16} color="#6B7A99" />
        <Text style={s.popiaText}>
          Your uploaded documents are analysed for security threats. Only file metadata and hash are stored. Files are purged after 30 days.
        </Text>
      </View>

      {/* Stats strip */}
      <View style={s.stats}>
        {[['3', 'Security Layers'], ['100%', 'Hash-only Storage'], ['30 day', 'Data TTL'], ['0', 'Raw Files Stored']].map(([v, l]) => (
          <View key={l} style={s.stat}>
            <Text style={s.statValue}>{v}</Text>
            <Text style={s.statLabel}>{l}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#F8FAFB' },
  container: { paddingBottom: 48 },
  hero: { alignItems: 'center', padding: 40, gap: 16, backgroundColor: '#fff' },
  heroTitle: { fontSize: 28, fontWeight: '800', color: '#0A1428', textAlign: 'center', lineHeight: 36 },
  heroSub: { fontSize: 15, color: '#6B7A99', textAlign: 'center', lineHeight: 22, maxWidth: 560 },
  ctaRow: { flexDirection: 'row', gap: 12, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' },
  ctaPrimary: { backgroundColor: '#1E63D8', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  ctaPrimaryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  ctaSecondary: { borderWidth: 2, borderColor: '#1E63D8', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 8 },
  ctaSecondaryText: { color: '#1E63D8', fontWeight: '700', fontSize: 14 },
  layers: { padding: 20, gap: 14 },
  layerCard: {
    backgroundColor: '#fff', borderRadius: 12, padding: 20, gap: 6,
    borderTopWidth: 4, shadowColor: '#000', shadowOpacity: 0.06,
    shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  layerTitle: { fontSize: 16, fontWeight: '800', color: '#0A1428' },
  layerSub: { fontSize: 11, color: '#9AAAC0', fontWeight: '600', textTransform: 'uppercase' },
  layerBody: { fontSize: 13, color: '#6B7A99', lineHeight: 20 },
  popia: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#EEF3FB', margin: 20, borderRadius: 8, padding: 12,
  },
  popiaText: { flex: 1, fontSize: 11, color: '#6B7A99', lineHeight: 16 },
  stats: { flexDirection: 'row', backgroundColor: '#0A1428', paddingVertical: 24, paddingHorizontal: 20, gap: 0 },
  stat: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { fontSize: 22, fontWeight: '800', color: '#fff' },
  statLabel: { fontSize: 9, color: '#93A4BF', textAlign: 'center', textTransform: 'uppercase' },
});
