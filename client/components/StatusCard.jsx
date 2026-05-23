import { View, Text, StyleSheet } from 'react-native';
import { dark, statusColor } from '../lib/theme';
import StatusChip from './StatusChip';

export default function StatusCard({ label, value, unit, status }) {
  return (
    <View style={s.card}>
      <Text style={s.label}>{label}</Text>
      <View style={s.row}>
        <Text style={s.value}>{value ?? '—'}</Text>
        {unit && <Text style={s.unit}>{unit}</Text>}
      </View>
      {status && <StatusChip status={status} size="sm" />}
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: dark.bg.elev, borderRadius: 8, padding: 12,
    gap: 6, minWidth: 100,
  },
  label: { fontSize: 11, color: dark.ink.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  value: { fontSize: 28, fontWeight: '800', color: dark.ink.primary, fontVariant: ['tabular-nums'] },
  unit: { fontSize: 12, color: dark.ink.muted },
});
