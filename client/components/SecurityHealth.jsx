import { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { dark } from '../lib/theme';
import { auditApi, eventsApi } from '../lib/api';
import axios from 'axios';

const HUB = process.env.EXPO_PUBLIC_HUB_URL || 'http://localhost:8000';

// Individual metric tile
function Metric({ icon, label, value, valueColor, sub }) {
  return (
    <View style={s.metric}>
      <MaterialIcons name={icon} size={16} color={valueColor || dark.ink.muted} />
      <Text style={[s.metricValue, valueColor && { color: valueColor }]}>{value ?? '—'}</Text>
      <Text style={s.metricLabel}>{label}</Text>
      {sub ? <Text style={s.metricSub}>{sub}</Text> : null}
    </View>
  );
}

export default function SecurityHealth() {
  const [health, setHealth]     = useState(null);
  const [failedLogins, setFailed] = useState(null);
  const [auditTotal, setAuditTotal] = useState(null);
  const [modelTrained, setModelTrained] = useState(null);
  const [threatCount, setThreatCount]   = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        // /health — blocklist size + model status (no auth required)
        const h = await axios.get(`${HUB}/health`);
        if (!cancelled) {
          setHealth(h.data);
          setModelTrained(h.data.ml_model_trained);
        }
      } catch {}

      try {
        // Audit log — count login_failed entries (last 200 entries max)
        const audit = await auditApi.list({ limit: 200 });
        if (!cancelled) {
          setAuditTotal(audit.length);
          const failed = audit.filter(
            (a) => a.action === 'login_failed' && isWithin24h(a.timestamp)
          ).length;
          setFailed(failed);
        }
      } catch {}

      try {
        // Events summary rows: [{ module, severity, count }] — count critical/warning
        const summary = await eventsApi.summary();
        if (!cancelled) {
          const threats = (summary || [])
            .filter((row) => row.severity === 'critical' || row.severity === 'warning')
            .reduce((acc, row) => acc + row.count, 0);
          setThreatCount(threats);
        }
      } catch {}
    }

    load();
    const id = setInterval(load, 30000);
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  function isWithin24h(iso) {
    return Date.now() - new Date(iso).getTime() < 86400000;
  }

  const blocklist = health?.jti_blocklist_size ?? null;

  return (
    <View style={s.wrap}>
      <View style={s.header}>
        <MaterialIcons name="security" size={14} color={dark.brand.red} />
        <Text style={s.headerText}>Security Health</Text>
        <View style={s.owasp}>
          <Text style={s.owaspText}>OWASP API 2023 · Mobile 2024 · Top 10:2025</Text>
        </View>
      </View>

      <View style={s.grid}>
        <Metric
          icon="block"
          label="Failed Logins (24h)"
          value={failedLogins ?? '—'}
          valueColor={failedLogins > 0 ? dark.status.amber : dark.status.green}
          sub="API2 Broken Auth"
        />
        <View style={s.vDivider} />
        <Metric
          icon="gpp-bad"
          label="Threats Blocked"
          value={threatCount ?? '—'}
          valueColor={threatCount > 0 ? dark.status.red : dark.status.green}
          sub="L1 · L2 · L3"
        />
        <View style={s.vDivider} />
        <Metric
          icon="token"
          label="Revoked Tokens"
          value={blocklist ?? '—'}
          valueColor={dark.ink.primary}
          sub="JTI blocklist"
        />
        <View style={s.vDivider} />
        <Metric
          icon="list-alt"
          label="Audit Entries"
          value={auditTotal ?? '—'}
          valueColor={dark.ink.primary}
          sub="A09 Logging"
        />
        <View style={s.vDivider} />
        <Metric
          icon="psychology"
          label="ML Model"
          value={modelTrained === null ? '—' : modelTrained ? 'Trained' : 'Untrained'}
          valueColor={modelTrained ? dark.status.green : dark.status.amber}
          sub="Isolation Forest"
        />
      </View>

      <View style={s.footer}>
        <MaterialIcons name="lock" size={10} color={dark.ink.muted} />
        <Text style={s.footerText}>
          Argon2id · HS256 JWT · 15-min tokens · BOLA 404s · POPIA 30-day TTL · Audit append-only
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    backgroundColor: dark.bg.panel, borderRadius: 10,
    borderWidth: 1, borderColor: dark.ink.hairline,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: dark.ink.hairline,
    backgroundColor: dark.bg.elev,
  },
  headerText: { fontSize: 12, fontWeight: '700', color: dark.ink.primary, flex: 1 },
  owasp: {
    backgroundColor: `${dark.brand.red}22`, borderRadius: 3,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  owaspText: { fontSize: 8, color: dark.brand.red, fontWeight: '600' },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 8, paddingVertical: 12, gap: 0,
  },
  metric: {
    flex: 1, minWidth: 80, alignItems: 'center', gap: 3,
    paddingVertical: 4, paddingHorizontal: 6,
  },
  metricValue: {
    fontSize: 20, fontWeight: '800', color: dark.ink.primary,
    fontVariant: ['tabular-nums'],
  },
  metricLabel: { fontSize: 9, color: dark.ink.muted, textTransform: 'uppercase', textAlign: 'center' },
  metricSub: { fontSize: 8, color: `${dark.ink.muted}99`, textAlign: 'center' },
  vDivider: { width: 1, backgroundColor: dark.ink.hairline, marginVertical: 4 },
  footer: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 14, paddingVertical: 8,
    borderTopWidth: 1, borderTopColor: dark.ink.hairline,
    backgroundColor: dark.bg.elev,
  },
  footerText: { fontSize: 9, color: dark.ink.muted, flex: 1, lineHeight: 13 },
});
