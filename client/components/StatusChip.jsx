/**
 * StatusChip — always icon + text + colour. Never colour alone (WCAG AA).
 */
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { dark, statusColor, statusIcon } from '../lib/theme';

export default function StatusChip({ status, size = 'md' }) {
  const color = statusColor(status, dark);
  const icon  = statusIcon(status);
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : '—';
  const fontSize = size === 'sm' ? 10 : 12;
  const iconSize = size === 'sm' ? 12 : 14;
  const pad = size === 'sm' ? { paddingHorizontal: 6, paddingVertical: 2 } : { paddingHorizontal: 8, paddingVertical: 4 };

  return (
    <View style={[s.chip, pad, { borderColor: color, backgroundColor: `${color}22` }]}>
      <MaterialIcons name={icon} size={iconSize} color={color} />
      <Text style={[s.label, { color, fontSize }]}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: 12, borderWidth: 1,
  },
  label: { fontWeight: '600' },
});
