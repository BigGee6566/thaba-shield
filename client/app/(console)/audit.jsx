import { useState, useEffect } from 'react';
import { ScrollView, View, Text, StyleSheet, RefreshControl } from 'react-native';
import { dark } from '../../lib/theme';
import { useAuthStore } from '../../stores/authStore';
import { auditApi } from '../../lib/api';

function fmtTime(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch { return iso; }
}

const ACTION_COLORS = {
  login:           dark.brand.blue,
  upload_document: dark.status?.amber  || '#F2A100',
  popia_purge:     dark.status?.red    || '#D7263D',
};

export default function Audit() {
  const { user } = useAuthStore();
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  async function fetchLogs() {
    setLoading(true);
    try {
      const data = await auditApi.list({ limit: 100 });
      setLogs(data);
      setError(null);
    } catch (e) {
      setError(e?.message || 'Failed to load audit log');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchLogs(); }, []);

  // Role gate: render nothing (not 403-like) — tab is hidden for non-admins anyway
  if (user?.role !== 'admin') {
    return (
      <View style={s.center}>
        <Text style={s.noAccess}>Admin access required</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={s.scroll}
      contentContainerStyle={s.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchLogs} tintColor={dark.brand.blue} />}
    >
      <Text style={s.header}>Audit Log — {logs.length} entries</Text>
      {error && <Text style={s.error}>{error}</Text>}
      {logs.length === 0 && !loading && (
        <Text style={s.empty}>No audit entries yet</Text>
      )}
      {logs.map((log) => (
        <View key={log.log_id} style={s.row}>
          <View style={s.rowTop}>
            <View style={[s.actionChip, { borderColor: ACTION_COLORS[log.action] || dark.ink.hairline }]}>
              <Text style={[s.actionText, { color: ACTION_COLORS[log.action] || dark.ink.muted }]}>
                {log.action}
              </Text>
            </View>
            <Text style={s.time}>{fmtTime(log.timestamp)}</Text>
          </View>
          <View style={s.rowMeta}>
            <Text style={s.actor}>{log.actor_email || 'system'}</Text>
            {log.target_type && (
              <Text style={s.target}>{log.target_type}:{log.target_id?.slice(0, 8)}</Text>
            )}
            {log.ip_address && <Text style={s.ip}>{log.ip_address}</Text>}
            {log.status_code && (
              <Text style={[s.code, { color: log.status_code >= 400 ? (dark.status?.red || '#D7263D') : dark.ink.muted }]}>
                HTTP {log.status_code}
              </Text>
            )}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: dark.bg.deep },
  container: { padding: 12, gap: 0, paddingBottom: 32 },
  header: { fontSize: 12, color: dark.ink.muted, marginBottom: 10 },
  row: {
    backgroundColor: dark.bg.panel,
    padding: 10, gap: 6,
    borderBottomWidth: 1, borderBottomColor: dark.ink.hairline,
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actionChip: {
    borderWidth: 1, borderRadius: 3,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  actionText: { fontSize: 10, fontWeight: '700' },
  time: { fontSize: 10, color: dark.ink.muted, fontVariant: ['tabular-nums'] },
  rowMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  actor: { fontSize: 11, color: dark.ink.primary },
  target: { fontSize: 10, color: dark.ink.muted, fontVariant: ['tabular-nums'] },
  ip: { fontSize: 10, color: dark.ink.muted },
  code: { fontSize: 10, fontVariant: ['tabular-nums'] },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  noAccess: { color: dark.ink.muted, fontSize: 14 },
  error: { color: dark.status?.red || '#D7263D', fontSize: 12, marginBottom: 8 },
  empty: { color: dark.ink.muted, fontSize: 12, textAlign: 'center', marginTop: 40 },
});
