import { View, Text, StyleSheet, Platform } from 'react-native';
import { dark, severityColor } from '../lib/theme';

// Web: react-leaflet; Native: react-native-maps
// Lazy import to avoid breaking native build when leaflet is absent
let LeafletMap = null;
if (Platform.OS === 'web') {
  try {
    const { MapContainer, TileLayer, CircleMarker, Tooltip } = require('react-leaflet');
    LeafletMap = { MapContainer, TileLayer, CircleMarker, Tooltip };
  } catch {}
}

const DEFAULT_CENTER = [-26.2041, 28.0473]; // Johannesburg
const DEFAULT_ZOOM = 5;

function PinColor(severity) {
  switch (severity) {
    case 'critical': return dark.status?.red    || '#D7263D';
    case 'warning':  return dark.status?.amber  || '#F2A100';
    case 'normal':   return dark.status?.green  || '#2FAE5A';
    default:         return dark.brand.blue;
  }
}

function WebMap({ events }) {
  if (!LeafletMap) return null;
  const { MapContainer, TileLayer, CircleMarker, Tooltip } = LeafletMap;

  const pinned = events.filter((e) => e.location_lat != null && e.location_lng != null);

  return (
    <MapContainer
      center={DEFAULT_CENTER}
      zoom={DEFAULT_ZOOM}
      style={{ width: '100%', height: '100%' }}
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        opacity={0.4}
      />
      {pinned.map((e) => (
        <CircleMarker
          key={e.event_id}
          center={[e.location_lat, e.location_lng]}
          radius={8}
          pathOptions={{
            fillColor: PinColor(e.severity),
            fillOpacity: 0.85,
            color: '#fff',
            weight: 1,
          }}
        >
          <Tooltip>{e.title}</Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}

function NativeMap({ events }) {
  try {
    const MapView = require('react-native-maps').default;
    const { Marker, Callout } = require('react-native-maps');

    const pinned = events.filter((e) => e.location_lat != null && e.location_lng != null);

    return (
      <MapView
        style={{ flex: 1 }}
        initialRegion={{ latitude: -26.2041, longitude: 28.0473, latitudeDelta: 10, longitudeDelta: 10 }}
        mapType="satellite"
      >
        {pinned.map((e) => (
          <Marker
            key={e.event_id}
            coordinate={{ latitude: e.location_lat, longitude: e.location_lng }}
            pinColor={PinColor(e.severity)}
          >
            <Callout><Text>{e.title}</Text></Callout>
          </Marker>
        ))}
      </MapView>
    );
  } catch {
    return null;
  }
}

export default function MapPanel({ events = [], height = 260, live = false }) {
  const hasMap = Platform.OS === 'web' ? !!LeafletMap : true;

  return (
    <View style={[s.wrap, { height }]}>
      <View style={s.header}>
        <Text style={s.headerText}>Unified Threat Map</Text>
        <View style={s.headerRight}>
          <View style={[s.liveDot, { backgroundColor: live ? (dark.status?.green || '#2FAE5A') : dark.ink.muted }]} />
          <Text style={s.seeded}>{live ? 'LIVE' : 'OFFLINE'} · [SYNTHETIC DEMO TRAFFIC]</Text>
        </View>
      </View>
      <View style={s.mapArea}>
        {Platform.OS === 'web'
          ? <WebMap events={events} />
          : <NativeMap events={events} />}
        {!hasMap && (
          <View style={s.fallback}>
            <Text style={s.fallbackText}>Map unavailable</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    backgroundColor: dark.bg.panel,
    borderRadius: 10, overflow: 'hidden',
    borderWidth: 1, borderColor: dark.ink.hairline,
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 12, paddingVertical: 8,
    backgroundColor: dark.bg.elev,
  },
  headerText: { color: dark.ink.primary, fontSize: 12, fontWeight: '700' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  seeded: { color: dark.ink.muted, fontSize: 9 },
  mapArea: { flex: 1, backgroundColor: '#0d1e35' },
  fallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fallbackText: { color: dark.ink.muted, fontSize: 12 },
});
