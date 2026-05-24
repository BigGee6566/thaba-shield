import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { dark } from '../../lib/theme';

const TIMELINE = [
  { year: '2024', event: 'Team SentinelX formed at the University of Fort Hare' },
  { year: '2025', event: 'Research into EV charging station vulnerabilities in South Africa' },
  { year: '2025', event: 'First prototype of Isolation Forest-based API anomaly detection' },
  { year: '2026', event: 'ThabaShield MVP — three-layer unified cyber-resilience platform' },
];

export default function About() {
  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.container}>
      <View style={s.heroSection}>
        <Text style={s.heading}>Our Mission</Text>
        <Text style={s.body}>
          ThabaShield exists to demonstrate that effective cyber resilience does not require
          enterprise budgets. By unifying identity verification, behavioural intelligence, and
          physical-layer monitoring into a single coherent platform, we show that small teams
          can build systems that protect people at every layer of the digital and physical stack.
        </Text>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>The Problem We Solve</Text>
        <View style={s.bullets}>
          {[
            'Digital identity forgery bypasses onboarding checks at scale',
            'API abuse — brute-force, credential stuffing, scraping — evades signature detection',
            'EV charging infrastructure runs firmware with no real-time tamper detection',
            'Organisations manage these threats in silos with no unified view',
          ].map((b, i) => (
            <View key={i} style={s.bullet}>
              <MaterialIcons name="arrow-right" size={16} color={dark.brand.blue} />
              <Text style={s.bulletText}>{b}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Story Timeline</Text>
        {TIMELINE.map((t, i) => (
          <View key={i} style={s.timelineRow}>
            <View style={s.yearBadge}><Text style={s.yearText}>{t.year}</Text></View>
            <View style={s.timelineLine} />
            <Text style={s.timelineEvent}>{t.event}</Text>
          </View>
        ))}
      </View>

      <View style={s.honesty}>
        <MaterialIcons name="info-outline" size={16} color={dark.status.amber} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={s.honestyTitle}>Honesty Disclosure</Text>
          <Text style={s.honestyBody}>
            ThabaShield is a competition MVP. SafeCharge device data is simulated. The Isolation Forest
            is a statistical model, not a signature-based IDS. Document analysis detects integrity signals
            only — visual forgery detection is future work. All demo coordinates are seeded synthetic data.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: dark.bg.deep },
  container: { padding: 24, gap: 28, paddingBottom: 48 },
  heroSection: {
    backgroundColor: dark.bg.panel, borderRadius: 12, padding: 24, gap: 12,
    borderWidth: 1, borderColor: dark.ink.hairline,
  },
  heading: { fontSize: 24, fontWeight: '800', color: dark.ink.primary },
  body: { fontSize: 14, color: dark.ink.muted, lineHeight: 22 },
  section: { gap: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: dark.ink.primary },
  bullets: { gap: 10 },
  bullet: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  bulletText: { flex: 1, fontSize: 13, color: dark.ink.muted, lineHeight: 20 },
  timelineRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  yearBadge: {
    backgroundColor: dark.brand.blue, borderRadius: 4,
    paddingHorizontal: 8, paddingVertical: 3, minWidth: 44, alignItems: 'center',
  },
  yearText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  timelineLine: { width: 2, height: 36, backgroundColor: dark.ink.hairline },
  timelineEvent: { flex: 1, fontSize: 13, color: dark.ink.muted, lineHeight: 18 },
  honesty: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: dark.bg.elev, borderRadius: 10, padding: 16,
    borderWidth: 1, borderColor: `${dark.status.amber}33`,
  },
  honestyTitle: { fontSize: 13, fontWeight: '700', color: dark.status.amber },
  honestyBody: { fontSize: 12, color: dark.status.amber, lineHeight: 18, opacity: 0.85 },
});
