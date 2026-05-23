import { useState, useEffect, useRef, useCallback } from 'react';
import { eventsApi } from '../lib/api';
import { useAuthStore } from '../stores/authStore';

const POLL_MS = 8000;

export function useEvents({ module, limit = 50 } = {}) {
  const [events, setEvents]     = useState([]);
  const [summary, setSummary]   = useState({});
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const { accessToken }         = useAuthStore();
  const sseRef                  = useRef(null);
  const pollRef                 = useRef(null);

  const fetchAll = useCallback(async () => {
    try {
      const [evts, sum] = await Promise.all([
        eventsApi.list({ module, limit }),
        eventsApi.summary(),
      ]);
      setEvents(evts);
      setSummary(sum);
      setError(null);
    } catch (e) {
      setError(e?.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [module, limit]);

  function startSSE() {
    if (!accessToken) return;
    try {
      const url = `${process.env.EXPO_PUBLIC_HUB_URL || 'http://localhost:8000'}/api/events/stream?token=${accessToken}`;
      const es = new EventSource(url);
      es.onmessage = (e) => {
        try {
          const ev = JSON.parse(e.data);
          setEvents((prev) => {
            if (prev.find((p) => p.event_id === ev.event_id)) return prev;
            return [ev, ...prev].slice(0, limit);
          });
        } catch {}
      };
      es.onerror = () => {
        es.close();
        sseRef.current = null;
        // Fall back to polling already running
      };
      sseRef.current = es;
    } catch {
      // EventSource not available (e.g. native) — polling handles it
    }
  }

  useEffect(() => {
    if (!accessToken) return;
    fetchAll();
    startSSE();
    pollRef.current = setInterval(fetchAll, POLL_MS);
    return () => {
      sseRef.current?.close();
      clearInterval(pollRef.current);
    };
  }, [accessToken, fetchAll]);

  return { events, summary, loading, error, refresh: fetchAll };
}
