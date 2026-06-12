import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { dark } from '../lib/theme';
import ShieldMark from './ShieldMark';
import { useAuth } from '../hooks/useAuth';

export default function TopBar({ title }) {
  const { user, logout } = useAuth();

  return (
    <View style={s.bar}>
      <View style={s.left}>
        <ShieldMark size={32} />
        <View style={s.titleGroup}>
          {title ? (
            <Text style={s.title}>{title}</Text>
          ) : (
            <Text style={s.title}>
              <Text style={{ color: dark.ink.primary }}>Thaba</Text>
              <Text style={{ color: dark.brand.red }}>Shield</Text>
            </Text>
          )}
        </View>
      </View>
      <View style={s.right}>
        {user && (
          <>
            <View style={s.roleChip}>
              <Text style={s.roleText}>{user.role.toUpperCase()}</Text>
            </View>
            <Text style={s.email} numberOfLines={1}>{user.email}</Text>
          </>
        )}
        <TouchableOpacity onPress={logout} style={s.logoutBtn} accessibilityLabel="Logout">
          <MaterialIcons name="logout" size={20} color={dark.ink.muted} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: dark.bg.panel, paddingHorizontal: 16, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: dark.ink.hairline,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  titleGroup: {},
  title: { fontSize: 14, fontWeight: '800' },
  right: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  roleChip: {
    backgroundColor: `${dark.brand.blue}33`, borderRadius: 4,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  roleText: { color: dark.brand.blue, fontSize: 10, fontWeight: '700' },
  email: { color: dark.ink.muted, fontSize: 12, maxWidth: 140 },
  logoutBtn: { padding: 12, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
