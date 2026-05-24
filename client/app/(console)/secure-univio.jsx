import { ScrollView, View, Text, StyleSheet, RefreshControl } from 'react-native';
import { dark, severityColor } from '../../lib/theme';
import { useEvents } from '../../hooks/useEvents';
import { useDocuments } from '../../hooks/useDocuments';
import DonutChart from '../../components/DonutChart';
import IncidentRow from '../../components/IncidentRow';
import UploadPortal from '../../components/UploadPortal';

const RISK_COLORS = {
  verified:   dark.status?.green  || '#2FAE5A',
  suspicious: dark.status?.amber  || '#F2A100',
  rejected:   dark.status?.red    || '#D7263D',
};

export default function SecureUnivio() {
  const { events, loading: evLoading, refresh: refreshEvents } = useEvents({ module: 'secure_univio', limit: 30 });
  const { documents, uploading, error, upload, refresh: refreshDocs } = useDocuments();

  async function refreshAll() {
    await Promise.all([refreshEvents(), refreshDocs()]);
  }

  // Build donut data from document risk labels
  const counts = { verified: 0, suspicious: 0, rejected: 0 };
  for (const d of documents) {
    if (counts[d.risk_label] !== undefined) counts[d.risk_label]++;
  }

  const donutData = ['verified', 'suspicious', 'rejected'].map((k) => ({
    key: k, value: counts[k], color: RISK_COLORS[k],
  }));

  return (
    <ScrollView
      style={s.scroll}
      contentContainerStyle={s.container}
      refreshControl={<RefreshControl refreshing={evLoading} onRefresh={refreshAll} tintColor={dark.brand.blue} />}
    >
      <Text style={s.disclaimer}>
        Integrity &amp; provenance signals only — visual forgery detection is future work
      </Text>

      {/* Upload portal */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Upload Document</Text>
        <UploadPortal onUpload={upload} />
        {error && <Text style={s.errorText}>{error}</Text>}
      </View>

      {/* Risk breakdown donut */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Document Risk Breakdown</Text>
        <View style={s.chartRow}>
          <DonutChart
            data={donutData}
            size={130}
            strokeWidth={18}
            centerLabel={documents.length}
            centerSub="docs"
          />
          <View style={s.legend}>
            {['verified', 'suspicious', 'rejected'].map((k) => (
              <View key={k} style={s.legendRow}>
                <View style={[s.dot, { backgroundColor: RISK_COLORS[k] }]} />
                <Text style={s.legendLabel}>{k.charAt(0).toUpperCase() + k.slice(1)}</Text>
                <Text style={s.legendCount}>{counts[k]}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Incident feed */}
      <View style={s.section}>
        <Text style={s.cardTitle}>Recent Events</Text>
        {events.length === 0 && !evLoading && (
          <Text style={s.empty}>No Document Scanner events yet</Text>
        )}
        {events.map((ev) => (
          <IncidentRow key={ev.event_id} event={ev} />
        ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: dark.bg.deep },
  container: { padding: 12, gap: 14, paddingBottom: 32 },
  disclaimer: {
    fontSize: 10, color: dark.ink.muted, fontStyle: 'italic',
    backgroundColor: dark.bg.panel, borderRadius: 6,
    padding: 8, lineHeight: 14,
  },
  card: {
    backgroundColor: dark.bg.panel, borderRadius: 10,
    padding: 14, gap: 12,
    borderWidth: 1, borderColor: dark.ink.hairline,
  },
  section: {
    backgroundColor: dark.bg.panel, borderRadius: 10,
    overflow: 'hidden', borderWidth: 1, borderColor: dark.ink.hairline,
  },
  cardTitle: {
    fontSize: 12, fontWeight: '700', color: dark.ink.primary,
    paddingHorizontal: 14, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: dark.ink.hairline,
  },
  chartRow: { flexDirection: 'row', alignItems: 'center', gap: 20, paddingHorizontal: 4 },
  legend: { gap: 8 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: 12, color: dark.ink.muted, width: 72 },
  legendCount: { fontSize: 12, color: dark.ink.primary, fontVariant: ['tabular-nums'] },
  empty: { color: dark.ink.muted, fontSize: 12, padding: 16, textAlign: 'center' },
  errorText: { color: dark.status?.red || '#D7263D', fontSize: 11 },
});
