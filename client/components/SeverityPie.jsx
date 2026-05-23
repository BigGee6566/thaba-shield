import { View, Text, StyleSheet } from 'react-native';
import DonutChart from './DonutChart';
import { dark } from '../lib/theme';

// C4-corrected palette: distinguishable without colour vision
const SEVERITY_COLORS = {
  info:     '#4A90D9', // blue
  normal:   dark.status?.green  || '#2FAE5A',
  warning:  dark.status?.amber  || '#F2A100',
  critical: dark.status?.red    || '#D7263D',
};

const LABELS = { info: 'Info', normal: 'Normal', warning: 'Warning', critical: 'Critical' };

export default function SeverityPie({ counts = {}, size = 130 }) {
  const data = ['info', 'normal', 'warning', 'critical']
    .map((key) => ({ key, value: counts[key] || 0, color: SEVERITY_COLORS[key] }))
    .filter((d) => d.value > 0);

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <View style={s.wrap}>
      <DonutChart
        data={data}
        size={size}
        strokeWidth={18}
        centerLabel={total}
        centerSub="events"
      />
      <View style={s.legend}>
        {['info', 'normal', 'warning', 'critical'].map((key) => (
          <View key={key} style={s.legendRow}>
            <View style={[s.dot, { backgroundColor: SEVERITY_COLORS[key] }]} />
            <Text style={s.legendText}>{LABELS[key]}</Text>
            <Text style={s.legendCount}>{counts[key] || 0}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  legend: { gap: 6 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, color: dark.ink.muted, width: 56 },
  legendCount: { fontSize: 11, color: dark.ink.primary, fontVariant: ['tabular-nums'] },
});
