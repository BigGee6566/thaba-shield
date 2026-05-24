import { ScrollView, View, Text, StyleSheet, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { dark } from '../../lib/theme';
import { useEvents } from '../../hooks/useEvents';
import ModuleCard from '../../components/ModuleCard';
import IncidentRow from '../../components/IncidentRow';
import MapPanel from '../../components/MapPanel';
import SecurityHealth from '../../components/SecurityHealth';

export default function Dashboard() {
  const router = useRouter();
  const { events, summary, loading, refresh } = useEvents({ limit: 20 });

  function countFor(module, severity) {
    return summary[module]?.[severity] ?? summary[module]?.total ?? 0;
  }

  function lastStatusFor(module) {
    const ev = events.find((e) => e.module === module);
    return ev?.status || null;
  }

  const modules = [
    {
      key: 'secure_univio',
      title: 'Document Scanner',
      headerColor: dark.brand.blue,
      route: '/(console)/secure-univio',
    },
    {
      key: 'api_anomaly',
      title: 'API Anomaly',
      headerColor: '#6C3FC5',
      route: '/(console)/api-anomaly',
    },
    {
      key: 'safecharge',
      title: 'SafeCharge',
      headerColor: dark.status?.green || '#2FAE5A',
      route: '/(console)/safecharge',
    },
  ];

  const totalEvents = events.length;
  const criticalCount = events.filter((e) => e.severity === 'critical').length;

  return (
    <ScrollView
      style={s.scroll}
      contentContainerStyle={s.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={dark.brand.blue} />}
    >
      {/* Overview strip */}
      <View style={s.strip}>
        <View style={s.stripItem}>
          <Text style={s.stripValue}>{totalEvents}</Text>
          <Text style={s.stripLabel}>Total Events</Text>
        </View>
        <View style={s.divider} />
        <View style={s.stripItem}>
          <Text style={[s.stripValue, criticalCount > 0 && { color: dark.status?.red || '#D7263D' }]}>
            {criticalCount}
          </Text>
          <Text style={s.stripLabel}>Critical</Text>
        </View>
        <View style={s.divider} />
        <View style={s.stripItem}>
          <Text style={s.stripValue}>{events.filter((e) => e.severity === 'warning').length}</Text>
          <Text style={s.stripLabel}>Warnings</Text>
        </View>
      </View>

      {/* Module cards */}
      <View style={s.cards}>
        {modules.map((m) => (
          <ModuleCard
            key={m.key}
            title={m.title}
            count={countFor(m.key, 'total')}
            lastStatus={lastStatusFor(m.key)}
            headerColor={m.headerColor}
            caption={`${countFor(m.key, 'critical')} critical`}
            onPress={() => router.push(m.route)}
          />
        ))}
      </View>

      {/* Security health panel — makes security controls visible to judges */}
      <SecurityHealth />

      {/* Threat map */}
      <MapPanel events={events} height={260} />

      {/* Unified incident feed */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Recent Incidents</Text>
        {events.length === 0 && !loading && (
          <Text style={s.empty}>No incidents — system nominal</Text>
        )}
        {events.slice(0, 15).map((ev) => (
          <IncidentRow
            key={ev.event_id}
            event={ev}
            onPress={() => router.push(`/(console)/secure-univio`)}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: dark.bg.deep },
  container: { padding: 12, gap: 16, paddingBottom: 32 },
  strip: {
    flexDirection: 'row', backgroundColor: dark.bg.panel,
    borderRadius: 10, padding: 14, gap: 8,
    borderWidth: 1, borderColor: dark.ink.hairline,
  },
  stripItem: { flex: 1, alignItems: 'center', gap: 2 },
  stripValue: { fontSize: 26, fontWeight: '800', color: dark.ink.primary, fontVariant: ['tabular-nums'] },
  stripLabel: { fontSize: 10, color: dark.ink.muted, textTransform: 'uppercase' },
  divider: { width: 1, backgroundColor: dark.ink.hairline },
  cards: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  section: {
    backgroundColor: dark.bg.panel, borderRadius: 10,
    overflow: 'hidden', borderWidth: 1, borderColor: dark.ink.hairline,
  },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', color: dark.ink.primary,
    paddingHorizontal: 12, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: dark.ink.hairline,
  },
  empty: { color: dark.ink.muted, fontSize: 12, padding: 16, textAlign: 'center' },
});
