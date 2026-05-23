import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { TouchableOpacity } from 'react-native';

const SOLUTIONS = [
  {
    color: '#1E63D8',
    icon: 'fingerprint',
    layer: 'Layer 1',
    title: 'Secure Univio',
    tagline: 'Identity & Document Integrity',
    features: [
      'SHA-256 hash-based provenance verification',
      'Heuristic scanning: executable magic bytes, double extensions, macro-enabled formats',
      'MIME-type mismatch detection',
      'Risk labels: Verified / Suspicious / Rejected',
      'POPIA-compliant: metadata only, 30-day TTL, daily purge',
    ],
    disclaimer: 'Integrity & provenance signals only — visual forgery detection is future work',
  },
  {
    color: '#6C3FC5',
    icon: 'show-chart',
    layer: 'Layer 2',
    title: 'API Anomaly Detection',
    tagline: 'Behavioural Intelligence',
    features: [
      'Isolation Forest ML model (scikit-learn)',
      '8-dimensional feature vector: rate, IP entropy, status distribution, payload size',
      'Three severity tiers: Normal / Warning / Threat',
      'Admin-triggered retraining endpoint (rate-limited: 1/hr)',
      'Real-time event stream via Server-Sent Events',
    ],
    disclaimer: 'Statistical anomaly detection — not a signature IDS',
  },
  {
    color: '#2FAE5A',
    icon: 'ev-station',
    layer: 'Layer 3',
    title: 'SafeCharge',
    tagline: 'Physical Station Safety',
    features: [
      'Real-time telemetry: tamper flag, firmware version, transaction rate, voltage',
      'Risk escalation: Safe → Vulnerable → Unsafe',
      'Firmware version comparison against baseline',
      'High-velocity transaction anomaly detection',
      'Critical events surface immediately on unified dashboard',
    ],
    disclaimer: '[SIMULATED DEVICE] — SafeCharge uses a demo emulator',
  },
];

export default function Solutions() {
  const router = useRouter();

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.container}>
      <Text style={s.pageTitle}>Platform Solutions</Text>
      <Text style={s.pageSub}>
        Three specialised security layers, unified into a single operational view.
      </Text>

      {SOLUTIONS.map((sol) => (
        <View key={sol.title} style={[s.card, { borderTopColor: sol.color }]}>
          <View style={s.cardHeader}>
            <View style={[s.layerBadge, { backgroundColor: sol.color }]}>
              <Text style={s.layerText}>{sol.layer}</Text>
            </View>
            <MaterialIcons name={sol.icon} size={22} color={sol.color} />
          </View>
          <Text style={s.title}>{sol.title}</Text>
          <Text style={s.tagline}>{sol.tagline}</Text>
          <View style={s.features}>
            {sol.features.map((f, i) => (
              <View key={i} style={s.featureRow}>
                <MaterialIcons name="check-circle" size={14} color={sol.color} />
                <Text style={s.featureText}>{f}</Text>
              </View>
            ))}
          </View>
          <View style={s.disclaimerBox}>
            <Text style={s.disclaimerText}>{sol.disclaimer}</Text>
          </View>
        </View>
      ))}

      {/* POPIA notice */}
      <View style={s.popia}>
        <MaterialIcons name="lock" size={16} color="#1E63D8" />
        <Text style={s.popiaText}>
          Your uploaded documents are analysed for security threats. Only file metadata and hash are stored. Files are purged after 30 days.
        </Text>
      </View>

      <TouchableOpacity style={s.cta} onPress={() => router.push('/(auth)/login')}>
        <Text style={s.ctaText}>Access the Dashboard</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#F8FAFB' },
  container: { padding: 20, gap: 16, paddingBottom: 48 },
  pageTitle: { fontSize: 24, fontWeight: '800', color: '#0A1428' },
  pageSub: { fontSize: 14, color: '#6B7A99', lineHeight: 20 },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 20, gap: 10,
    borderTopWidth: 4,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  layerBadge: { borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
  layerText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  title: { fontSize: 18, fontWeight: '800', color: '#0A1428' },
  tagline: { fontSize: 11, color: '#9AAAC0', fontWeight: '600', textTransform: 'uppercase' },
  features: { gap: 7 },
  featureRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  featureText: { flex: 1, fontSize: 13, color: '#6B7A99', lineHeight: 18 },
  disclaimerBox: { backgroundColor: '#F5F7FA', borderRadius: 6, padding: 8 },
  disclaimerText: { fontSize: 10, color: '#9AAAC0', fontStyle: 'italic' },
  popia: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#EEF3FB', borderRadius: 8, padding: 12,
  },
  popiaText: { flex: 1, fontSize: 11, color: '#6B7A99', lineHeight: 16 },
  cta: {
    backgroundColor: '#1E63D8', borderRadius: 8,
    paddingVertical: 14, alignItems: 'center',
  },
  ctaText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
