import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { dark } from '../lib/theme';
import StatusChip from './StatusChip';

function relativeTime(isoString) {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  return `${Math.floor(mins / 60)} hr ago`;
}

const MODULE_LABELS = {
  secure_univio: 'Document',
  api_anomaly:   'API',
  safecharge:    'SafeCharge',
};

export default function IncidentRow({ event, onPress }) {
  return (
    <TouchableOpacity style={s.row} onPress={onPress} activeOpacity={0.7}>
      <View style={s.left}>
        <Text style={s.time}>{relativeTime(event.timestamp)}</Text>
        <View style={s.module}>
          <Text style={s.moduleText}>{MODULE_LABELS[event.module] || event.module}</Text>
        </View>
      </View>
      <View style={s.mid}>
        <Text style={s.title} numberOfLines={2}>
          {event.title || event.detail || 'Unknown event'}
        </Text>
      </View>
      <StatusChip status={event.status} size="sm" />
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 10, paddingHorizontal: 12,
    borderBottomWidth: 1, borderBottomColor: dark.ink.hairline,
  },
  left: { gap: 4, width: 72 },
  time: { fontSize: 10, color: dark.ink.muted, fontVariant: ['tabular-nums'] },
  module: { backgroundColor: `${dark.brand.blue}22`, borderRadius: 3, paddingHorizontal: 4 },
  moduleText: { fontSize: 9, color: dark.brand.blue, fontWeight: '700' },
  mid: { flex: 1 },
  title: { fontSize: 12, color: dark.ink.primary, lineHeight: 16 },
});
