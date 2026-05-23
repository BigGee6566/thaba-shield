import { View, Text, StyleSheet } from 'react-native';
import { VictoryChart, VictoryArea, VictoryAxis, VictoryTheme } from 'victory-native';
import { dark } from '../lib/theme';

// data: [{ x: Date|string, y: number, threat?: boolean }]
export default function AreaTrafficChart({ data = [], width = 320, height = 180, threatLabel }) {
  const hasData = data.length > 0;

  return (
    <View style={s.wrap}>
      {threatLabel && (
        <View style={s.threatBadge}>
          <Text style={s.threatText}>{threatLabel}</Text>
        </View>
      )}
      {hasData ? (
        <VictoryChart
          width={width}
          height={height}
          theme={VictoryTheme.material}
          padding={{ top: 10, bottom: 30, left: 36, right: 12 }}
        >
          <VictoryAxis
            style={{
              axis: { stroke: dark.ink.hairline || '#1f3254' },
              tickLabels: { fontSize: 8, fill: dark.ink.muted, angle: -30 },
              grid: { stroke: 'transparent' },
            }}
            tickFormat={(t) => {
              const d = new Date(t);
              return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
            }}
            tickCount={6}
          />
          <VictoryAxis
            dependentAxis
            style={{
              axis: { stroke: dark.ink.hairline || '#1f3254' },
              tickLabels: { fontSize: 8, fill: dark.ink.muted },
              grid: { stroke: `${dark.ink.hairline || '#1f3254'}44`, strokeDasharray: '2,4' },
            }}
          />
          <VictoryArea
            data={data}
            style={{
              data: {
                fill: `${dark.brand.blue}33`,
                stroke: dark.brand.blue,
                strokeWidth: 2,
              },
            }}
            interpolation="monotoneX"
          />
        </VictoryChart>
      ) : (
        <View style={[s.empty, { width, height }]}>
          <Text style={s.emptyText}>No traffic data yet</Text>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'relative' },
  empty: { alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: dark.ink.muted, fontSize: 12 },
  threatBadge: {
    position: 'absolute', top: 8, right: 12, zIndex: 2,
    backgroundColor: `${dark.status?.red || '#D7263D'}22`,
    borderWidth: 1, borderColor: dark.status?.red || '#D7263D',
    borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3,
  },
  threatText: { color: dark.status?.red || '#D7263D', fontSize: 10, fontWeight: '700' },
});
