/**
 * Live events from the hub: list + per-module severity summary.
 * Polls every 15s; `isLive` reflects whether the last poll succeeded.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { eventsApi } from '../lib/api';
import { useAuthStore } from '../stores/authStore';

const POLL_MS = 15000;

/**
 * Hub summary rows are [{ module, severity, count }]. Screens consume
 * { [module]: { total, critical, warning, normal, info } }.
 */
function shapeSummary(rows) {
  const out = {};
  for (const { module, severity, count } of rows || []) {
    if (!out[module]) out[module] = { total: 0 };
    out[module][severity] = (out[module][severity] || 0) + count;
    out[module].total += count;
  }
  return out;
}

export function useEvents({ module, limit = 50 } = {}) {
  const [events, setEvents]   = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [isLive, setIsLive]   = useState(false);
  const { accessToken }       = useAuthStore();
  const mounted = useRef(true);

  const refresh = useCallback(async () => {
    try {
      const [list, summaryRows] = await Promise.all([
        eventsApi.list({ module, limit }),
        eventsApi.summary(),
      ]);
      if (!mounted.current) return;
      setEvents(list);
      setSummary(shapeSummary(summaryRows));
      setError(null);
      setIsLive(true);
    } catch (e) {
      if (!mounted.current) return;
      setError(e?.response?.data?.detail || e?.message || 'Failed to load events');
      setIsLive(false);
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [module, limit]);

  useEffect(() => {
    mounted.current = true;
    if (!accessToken) return () => { mounted.current = false; };

    refresh();
    const id = setInterval(refresh, POLL_MS);
    return () => {
      mounted.current = false;
      clearInterval(id);
    };
  }, [accessToken, refresh]);

  return { events, summary, loading, error, isLive, refresh };
}
