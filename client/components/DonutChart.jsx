import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { dark } from '../lib/theme';

const GAP = 3;

export default function DonutChart({ data, size = 120, strokeWidth = 16, centerLabel, centerSub }) {
  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;

  const total = data.reduce((s, d) => s + (d.value || 0), 0);

  const segments = [];
  let offset = -circumference / 4; // start at 12 o'clock

  for (const seg of data) {
    if (!seg.value) continue;
    const fraction = seg.value / total;
    const dash = Math.max(0, fraction * circumference - GAP);
    segments.push({ ...seg, dash, gap: circumference - dash, offset });
    offset += fraction * circumference;
  }

  return (
    <View style={[s.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <G>
          {/* track */}
          <Circle
            cx={cx} cy={cy} r={r}
            fill="none"
            stroke={dark.ink.hairline || '#1f3254'}
            strokeWidth={strokeWidth}
          />
          {segments.map((seg, i) => (
            <Circle
              key={i}
              cx={cx} cy={cy} r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${seg.dash} ${seg.gap}`}
              strokeDashoffset={-seg.offset}
              strokeLinecap="butt"
            />
          ))}
        </G>
      </Svg>
      <View style={[s.center, { width: size, height: size }]}>
        {centerLabel !== undefined && (
          <Text style={s.centerLabel}>{centerLabel}</Text>
        )}
        {centerSub !== undefined && (
          <Text style={s.centerSub}>{centerSub}</Text>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  center: {
    position: 'absolute', top: 0, left: 0,
    alignItems: 'center', justifyContent: 'center',
  },
  centerLabel: {
    fontSize: 22, fontWeight: '800', color: dark.ink.primary,
    fontVariant: ['tabular-nums'],
  },
  centerSub: { fontSize: 10, color: dark.ink.muted, marginTop: 2 },
});
