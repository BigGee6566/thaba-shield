import { ScrollView, View, Text, StyleSheet, RefreshControl, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { dark } from '../../lib/theme';
import { useEvents } from '../../hooks/useEvents';
import ModuleCard from '../../components/ModuleCard';
import IncidentRow from '../../components/IncidentRow';
import MapPanel from '../../components/MapPanel';
import SecurityHealth from '../../components/SecurityHealth';

export default function Dashboard() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { events, summary, loading, isLive, refresh } = useEvents({ limit: 20 });

  const isMobile  = width < 480;
  const isTablet  = width < 768;
  const isDesktop = width >= 1200;

  // Module cards: 3-col desktop, 2-col tablet, 1-col mobile
  const cardWidth = isMobile ? '100%' : isTablet ? '48%' : '31%';

  // Bottom section: map 60% + incidents 40% on desktop; stacked on tablet/mobile
  const bottomRow = !isTablet;

  function countFor(module, severity) {
    return summary[module]?.[severity] ?? summary[module]?.total ?? 0;
  }

  function lastStatusFor(module) {
    const ev = events.find((e) => e.module === module);
    return ev?.status || null;
  }

  const modules = [
    { key: 'secure_univio', title: 'Document Scanner', headerColor: dark.brand.blue,            route: '/(console)/secure-univio' },
    { key: 'api_anomaly',   title: 'API Anomaly',       headerColor: '#6C3FC5',                   route: '/(console)/api-anomaly'   },
    { key: 'safecharge',    title: 'SafeCharge',        headerColor: dark.status?.green||'#2FAE5A', route: '/(console)/safecharge'    },
  ];

  const totalEvents    = events.length;
  const criticalCount  = events.filter((e) => e.severity === 'critical').length;
  const warningCount   = events.filter((e) => e.severity === 'warning').length;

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
          <Text style={s.stripValue}>{warningCount}</Text>
          <Text style={s.stripLabel}>Warnings</Text>
        </View>
      </View>

      {/* Module cards — 3-col desktop, 2-col tablet, 1-col mobile */}
      <View style={s.cards}>
        {modules.map((m) => (
          <View key={m.key} style={{ width: cardWidth }}>
            <ModuleCard
              title={m.title}
              count={countFor(m.key, 'total')}
              lastStatus={lastStatusFor(m.key)}
              headerColor={m.headerColor}
              caption={`${countFor(m.key, 'critical')} critical`}
              onPress={() => router.push(m.route)}
            />
          </View>
        ))}
      </View>

      {/* Security health panel */}
      <SecurityHealth />

      {/* Map + incidents: side-by-side on desktop, stacked on tablet/mobile */}
      <View style={[s.bottomRow, { flexDirection: bottomRow ? 'row' : 'column' }]}>
        <View style={bottomRow ? s.mapCol : s.mapFull}>
          <MapPanel events={events} height={bottomRow ? 340 : 260} live={isLive} />
        </View>
        <View style={bottomRow ? s.incidentCol : s.incidentFull}>
          <View style={s.section}>
            <Text style={s.sectionTitle}>Recent Incidents</Text>
            {events.length === 0 && !loading && (
              <Text style={s.empty}>No incidents — system nominal</Text>
            )}
            {events.slice(0, 15).map((ev) => (
              <IncidentRow
                key={ev.event_id}
                event={ev}
                onPress={() => router.push('/(console)/secure-univio')}
              />
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll:     { flex: 1, backgroundColor: dark.bg.deep },
  container:  { padding: 12, gap: 16, paddingBottom: 32, width: '100%', maxWidth: 1080, alignSelf: 'center' },

  strip:      { flexDirection: 'row', backgroundColor: dark.bg.panel, borderRadius: 10, padding: 14, gap: 8, borderWidth: 1, borderColor: dark.ink.hairline },
  stripItem:  { flex: 1, alignItems: 'center', gap: 2 },
  stripValue: { fontSize: 26, fontWeight: '800', color: dark.ink.primary, fontVariant: ['tabular-nums'] },
  stripLabel: { fontSize: 10, color: dark.ink.muted, textTransform: 'uppercase' },
  divider:    { width: 1, backgroundColor: dark.ink.hairline },

  // Cards row: flexWrap lets cardWidth control columns
  cards: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },

  // Bottom section
  bottomRow:    { gap: 12 },
  mapCol:       { flex: 6 },          // ~60% on desktop
  incidentCol:  { flex: 4 },          // ~40% on desktop
  mapFull:      { width: '100%' },
  incidentFull: { width: '100%' },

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
