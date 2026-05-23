import { ScrollView, View, Text, StyleSheet, RefreshControl } from 'react-native';
import { dark } from '../../lib/theme';
import { useDevices } from '../../hooks/useDevices';
import { useEvents } from '../../hooks/useEvents';
import StatusCard from '../../components/StatusCard';
import DonutChart from '../../components/DonutChart';
import IncidentRow from '../../components/IncidentRow';

const RISK_COLORS = {
  safe:       dark.status?.green  || '#2FAE5A',
  vulnerable: dark.status?.amber  || '#F2A100',
  unsafe:     dark.status?.red    || '#D7263D',
};

export default function SafeCharge() {
  const { devices, loading: devLoading, refresh: refreshDev } = useDevices();
  const { events, loading: evLoading, refresh: refreshEv }    = useEvents({ module: 'safecharge', limit: 30 });

  async function refreshAll() { await Promise.all([refreshDev(), refreshEv()]); }

  const loading = devLoading || evLoading;

  const safeCount       = devices.filter((d) => d.risk_status === 'safe').length;
  const vulnerableCount = devices.filter((d) => d.risk_status === 'vulnerable').length;
  const unsafeCount     = devices.filter((d) => d.risk_status === 'unsafe').length;

  const donutData = [
    { key: 'safe',       value: safeCount,       color: RISK_COLORS.safe },
    { key: 'vulnerable', value: vulnerableCount,  color: RISK_COLORS.vulnerable },
    { key: 'unsafe',     value: unsafeCount,      color: RISK_COLORS.unsafe },
  ];

  return (
    <ScrollView
      style={s.scroll}
      contentContainerStyle={s.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refreshAll} tintColor={dark.brand.blue} />}
    >
      <Text style={s.disclaimer}>[SIMULATED DEVICE] — SafeCharge emulator data only</Text>

      {/* Status cards */}
      <View style={s.cardRow}>
        <StatusCard label="Total Devices" value={devices.length} />
        <StatusCard label="Safe"       value={safeCount}       status="safe" />
        <StatusCard label="Vulnerable" value={vulnerableCount} status="vulnerable" />
        <StatusCard label="Unsafe"     value={unsafeCount}     status="unsafe" />
      </View>

      {/* Device health donut */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Device Health</Text>
        <View style={s.chartRow}>
          <DonutChart
            data={donutData.filter((d) => d.value > 0)}
            size={120}
            strokeWidth={16}
            centerLabel={devices.length}
            centerSub="devices"
          />
          <View style={s.legend}>
            {donutData.map((d) => (
              <View key={d.key} style={s.legendRow}>
                <View style={[s.dot, { backgroundColor: d.color }]} />
                <Text style={s.legendLabel}>{d.key.charAt(0).toUpperCase() + d.key.slice(1)}</Text>
                <Text style={s.legendCount}>{d.value}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Device list */}
      {devices.length > 0 && (
        <View style={s.card}>
          <Text style={s.cardTitle}>Registered Devices</Text>
          {devices.map((dev) => (
            <View key={dev.device_id} style={s.devRow}>
              <View style={[s.devDot, { backgroundColor: RISK_COLORS[dev.risk_status] || dark.ink.muted }]} />
              <View style={s.devInfo}>
                <Text style={s.devName}>{dev.device_name}</Text>
                <Text style={s.devMeta}>FW: {dev.firmware_version || 'N/A'}</Text>
              </View>
              <Text style={[s.devStatus, { color: RISK_COLORS[dev.risk_status] || dark.ink.muted }]}>
                {dev.risk_status?.toUpperCase()}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Incident feed */}
      <View style={s.section}>
        <Text style={s.cardTitle}>Recent SafeCharge Events</Text>
        {events.length === 0 && !evLoading && (
          <Text style={s.empty}>No SafeCharge events yet</Text>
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
    backgroundColor: dark.bg.panel, borderRadius: 6, padding: 8,
  },
  cardRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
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
  chartRow: { flexDirection: 'row', alignItems: 'center', gap: 20, padding: 14 },
  legend: { gap: 8 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: 12, color: dark.ink.muted, width: 72 },
  legendCount: { fontSize: 12, color: dark.ink.primary, fontVariant: ['tabular-nums'] },
  devRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: dark.ink.hairline,
  },
  devDot: { width: 8, height: 8, borderRadius: 4 },
  devInfo: { flex: 1 },
  devName: { fontSize: 12, color: dark.ink.primary, fontWeight: '600' },
  devMeta: { fontSize: 10, color: dark.ink.muted },
  devStatus: { fontSize: 10, fontWeight: '700' },
  empty: { color: dark.ink.muted, fontSize: 12, padding: 16, textAlign: 'center' },
});
