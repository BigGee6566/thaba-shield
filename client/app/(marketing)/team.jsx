import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { dark } from '../../lib/theme';

const TEAM = [
  {
    name: 'Asenathi',
    role: 'Security Architect',
    bio: 'Designed the three-layer threat model and the unified event schema. Leads penetration testing and BOLA hardening.',
    icon: 'security',
    color: dark.brand.blue,
  },
  {
    name: 'Ngwako',
    role: 'ML Engineer',
    bio: 'Built and tuned the Isolation Forest anomaly detection pipeline, including feature engineering and model retraining automation.',
    icon: 'psychology',
    color: '#6C3FC5',
  },
  {
    name: 'Titelo',
    role: 'Backend Engineer',
    bio: 'Implemented the FastAPI hub — auth, RBAC, POPIA-compliant document storage, and the event ingest pipeline.',
    icon: 'code',
    color: dark.status.green,
  },
  {
    name: 'Samukelisiwe',
    role: 'Frontend Engineer',
    bio: 'Built the Expo cross-platform dashboard and marketing site, including all UI components, the threat map, and the upload portal.',
    icon: 'phone-iphone',
    color: dark.status.amber,
  },
];

export default function Team() {
  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.container}>
      <Text style={s.pageTitle}>Team SentinelX</Text>
      <Text style={s.pageSub}>
        A four-person team from the University of Fort Hare, competing in the ITWeb Cybersecurity Challenge 2026.
      </Text>

      <View style={s.grid}>
        {TEAM.map((member) => (
          <View key={member.name} style={[s.card, { borderTopColor: member.color }]}>
            <View style={[s.avatar, { backgroundColor: `${member.color}22` }]}>
              <MaterialIcons name={member.icon} size={28} color={member.color} />
            </View>
            <Text style={s.name}>{member.name}</Text>
            <Text style={[s.role, { color: member.color }]}>{member.role}</Text>
            <Text style={s.bio}>{member.bio}</Text>
          </View>
        ))}
      </View>

      <View style={s.competition}>
        <MaterialIcons name="emoji-events" size={20} color={dark.status.amber} />
        <View style={s.competitionInfo}>
          <Text style={s.competitionTitle}>ITWeb Cybersecurity Challenge 2026</Text>
          <Text style={s.competitionSub}>70% security weighting · Tshwane University of Technology · Team SentinelX</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: dark.bg.deep },
  container: { padding: 20, gap: 20, paddingBottom: 48 },
  pageTitle: { fontSize: 24, fontWeight: '800', color: dark.ink.primary },
  pageSub: { fontSize: 14, color: dark.ink.muted, lineHeight: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  card: {
    backgroundColor: dark.bg.panel, borderRadius: 12, padding: 20, gap: 8,
    borderTopWidth: 3, borderWidth: 1, borderColor: dark.ink.hairline,
    minWidth: 260, flex: 1,
  },
  avatar: {
    width: 52, height: 52, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center',
  },
  name: { fontSize: 17, fontWeight: '800', color: dark.ink.primary },
  role: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  bio: { fontSize: 13, color: dark.ink.muted, lineHeight: 20 },
  competition: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: dark.bg.panel, borderRadius: 10, padding: 16,
    borderWidth: 1, borderColor: `${dark.status.amber}33`,
  },
  competitionInfo: { flex: 1 },
  competitionTitle: { fontSize: 14, fontWeight: '700', color: dark.ink.primary },
  competitionSub: { fontSize: 11, color: dark.ink.muted, marginTop: 2 },
});
