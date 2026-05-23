import { useState, useEffect, useCallback } from 'react';
import { devicesApi } from '../lib/api';
import { useAuthStore } from '../stores/authStore';

const POLL_MS = 15000;

export function useDevices() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const { accessToken }       = useAuthStore();

  const fetch = useCallback(async () => {
    try {
      const data = await devicesApi.list();
      setDevices(data);
      setError(null);
    } catch (e) {
      setError(e?.message || 'Failed to load devices');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!accessToken) return;
    fetch();
    const id = setInterval(fetch, POLL_MS);
    return () => clearInterval(id);
  }, [accessToken, fetch]);

  return { devices, loading, error, refresh: fetch };
}
