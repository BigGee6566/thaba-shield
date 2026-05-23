import { useMemo } from 'react';
import { ScrollView, View, Text, StyleSheet, RefreshControl, useWindowDimensions } from 'react-native';
import { dark } from '../../lib/theme';
import { useEvents } from '../../hooks/useEvents';
import AreaTrafficChart from '../../components/AreaTrafficChart';
import SeverityPie from '../../components/SeverityPie';
import IncidentRow from '../../components/IncidentRow';

export default function ApiAnomaly() {
  const { width } = useWindowDimensions();
  const { events, summary, loading, refresh } = useEvents({ module: 'api_anomaly', limit: 60 });

  // Build chart time series: bucket by minute, last 30 buckets
  const chartData = useMemo(() => {
    if (events.length === 0) return [];
    const buckets = {};
    for (const ev of events) {
      const d   = new Date(ev.timestamp);
      const key = new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()).getTime();
      buckets[key] = (buckets[key] || 0) + 1;
    }
    return Object.entries(buckets)
      .sort(([a], [b]) => Number(a) - Number(b))
      .slice(-30)
      .map(([x, y]) => ({ x: Number(x), y }));
  }, [events]);

  const hasThreat = events.some((e) => e.status === 'threat');
  const severityCounts = summary?.api_anomaly || {};

  return (
    <ScrollView
      style={s.scroll}
      contentContainerStyle={s.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={dark.brand.blue} />}
    >
      <Text style={s.disclaimer}>
        Statistical anomaly detection — not a signature IDS
      </Text>

      {/* Traffic chart */}
      <View style={s.card}>
        <Text style={s.cardTitle}>API Traffic (last 30 min)</Text>
        <AreaTrafficChart
          data={chartData}
          width={width - 48}
          height={180}
          threatLabel={hasThreat ? 'Threat Detected!' : undefined}
        />
      </View>

      {/* Severity breakdown */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Severity Breakdown</Text>
        <SeverityPie counts={severityCounts} />
      </View>

      {/* Incident feed */}
      <View style={s.section}>
        <Text style={s.cardTitle}>Recent API Events</Text>
        {events.length === 0 && !loading && (
          <Text style={s.empty}>No API anomaly events yet</Text>
        )}
        {events.slice(0, 20).map((ev) => (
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
    overflow: 'hidden', borderWidth: 1, borderColor: dark.ink.hairline,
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
  empty: { color: dark.ink.muted, fontSize: 12, padding: 16, textAlign: 'center' },
});
