import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Image, useWindowDimensions } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { dark } from '../../lib/theme';

const SOLUTIONS = [
  {
    color: dark.brand.blue,
    icon: 'fingerprint',
    layer: 'Layer 1',
    title: 'Document Scanner',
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
    color: dark.status.green,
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
  const { width } = useWindowDimensions();
  const isMobile  = width < 480;
  const isDesktop = width >= 1200;

  // 3-col desktop, 2-col tablet, 1-col mobile
  const cardWidth = isMobile ? '100%' : isDesktop ? '31%' : '48%';

  return (
    <ScrollView style={s.scroll} contentContainerStyle={[s.container, { paddingHorizontal: isMobile ? 16 : 20 }]}>
      <Text style={[s.pageTitle, { fontSize: isMobile ? 20 : 24 }]}>Platform Solutions</Text>
      <Text style={s.pageSub}>
        Three specialised security layers, unified into a single operational view.
      </Text>

      <Image
        source={require('../../assets/thabashield_solutions_banner.png')}
        style={[s.banner, { height: isMobile ? 160 : 220 }]}
        resizeMode="cover"
        accessible={true}
        accessibilityLabel="Three specialised security layers — Document Scanner, API Anomaly Detection, and SafeCharge"
      />

      {/* Cards: row + wrap gives 3→2→1 col via cardWidth */}
      <View style={s.grid}>
        {SOLUTIONS.map((sol) => (
          <View key={sol.title} style={[s.card, { borderTopColor: sol.color, width: cardWidth }]}>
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
      </View>

      <View style={s.popia}>
        <MaterialIcons name="lock" size={16} color={dark.brand.blue} />
        <Text style={s.popiaText}>
          Your uploaded documents are analysed for security threats. Only file metadata and hash are stored. Files are purged after 30 days.
        </Text>
      </View>

      <TouchableOpacity style={s.cta} onPress={() => router.push('/(console)/dashboard')}>
        <MaterialIcons name="lock-open" size={16} color="#fff" />
        <Text style={s.ctaText}>Access the Dashboard</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: dark.bg.deep },
  container: { gap: 16, paddingBottom: 48, maxWidth: 1200, alignSelf: 'center', width: '100%' },
  pageTitle: { fontWeight: '800', color: dark.ink.primary },
  pageSub:   { fontSize: 14, color: dark.ink.muted, lineHeight: 20 },
  banner:    { width: '100%', borderRadius: 12, marginTop: 16, marginBottom: 8 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  card: {
    backgroundColor: dark.bg.panel, borderRadius: 12, padding: 20, gap: 10,
    borderTopWidth: 3, borderWidth: 1, borderColor: dark.ink.hairline,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  layerBadge: { borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
  layerText:  { color: '#fff', fontSize: 10, fontWeight: '700' },
  title:      { fontSize: 18, fontWeight: '800', color: dark.ink.primary },
  tagline:    { fontSize: 11, color: dark.ink.muted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  features:   { gap: 7 },
  featureRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  featureText: { flex: 1, fontSize: 13, color: dark.ink.muted, lineHeight: 18 },
  disclaimerBox: { backgroundColor: dark.bg.elev, borderRadius: 6, padding: 8 },
  disclaimerText: { fontSize: 10, color: dark.ink.muted, fontStyle: 'italic' },

  popia: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: dark.bg.panel, borderRadius: 8, padding: 12,
    borderWidth: 1, borderColor: dark.ink.hairline,
  },
  popiaText: { flex: 1, fontSize: 11, color: dark.ink.muted, lineHeight: 16 },
  cta: {
    backgroundColor: dark.brand.red, borderRadius: 8,
    paddingVertical: 14, alignItems: 'center',
    flexDirection: 'row', justifyContent: 'center', gap: 8,
  },
  ctaText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
