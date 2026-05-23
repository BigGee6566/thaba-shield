import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { dark } from '../lib/theme';

export default function TabStrip({ tabs, active, onSelect }) {
  return (
    <ScrollView
      horizontal showsHorizontalScrollIndicator={false}
      style={s.strip} contentContainerStyle={s.content}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[s.tab, isActive && s.tabActive]}
            onPress={() => onSelect(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Text style={[s.label, isActive && { color: dark.brand.blue }]}>
              {tab.label}
            </Text>
            {isActive && <View style={s.underline} />}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  strip: { backgroundColor: dark.bg.panel, maxHeight: 44 },
  content: { flexDirection: 'row', paddingHorizontal: 8 },
  tab: { paddingHorizontal: 16, paddingVertical: 10, position: 'relative' },
  tabActive: {},
  label: { color: dark.ink.muted, fontSize: 13, fontWeight: '500' },
  underline: {
    position: 'absolute', bottom: 0, left: 16, right: 16,
    height: 2, backgroundColor: dark.brand.blue, borderRadius: 1,
  },
});
