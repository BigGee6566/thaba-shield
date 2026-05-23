import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { dark } from '../lib/theme';
import StatusChip from './StatusChip';

export default function ModuleCard({ title, count, lastStatus, caption, headerColor, onPress }) {
  return (
    <TouchableOpacity style={s.card} onPress={onPress} activeOpacity={0.85}>
      <View style={[s.header, { backgroundColor: headerColor || dark.brand.blue }]}>
        <Text style={s.headerText}>{title}</Text>
      </View>
      <View style={s.body}>
        <Text style={s.count}>{count ?? '—'}</Text>
        {lastStatus && <StatusChip status={lastStatus} size="sm" />}
        {caption && <Text style={s.caption}>{caption}</Text>}
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: dark.bg.panel, borderRadius: 10,
    overflow: 'hidden', flex: 1, minWidth: 140,
    borderWidth: 1, borderColor: dark.ink.hairline,
  },
  header: { paddingHorizontal: 12, paddingVertical: 8 },
  headerText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  body: { padding: 12, gap: 8 },
  count: { fontSize: 32, fontWeight: '800', color: dark.ink.primary, fontVariant: ['tabular-nums'] },
  caption: { fontSize: 10, color: dark.ink.muted, lineHeight: 14 },
});
