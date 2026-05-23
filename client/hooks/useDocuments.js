import { useState, useEffect, useCallback } from 'react';
import { documentsApi } from '../lib/api';
import { useAuthStore } from '../stores/authStore';

export function useDocuments() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError]         = useState(null);
  const { accessToken }           = useAuthStore();

  const fetchDocs = useCallback(async () => {
    try {
      const data = await documentsApi.list();
      setDocuments(data);
      setError(null);
    } catch (e) {
      setError(e?.message || 'Failed to load documents');
    } finally {
      setLoading(false);
    }
  }, []);

  async function upload(file) {
    setUploading(true);
    setError(null);
    try {
      const result = await documentsApi.upload(file);
      await fetchDocs(); // refresh list after upload
      return result;
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || 'Upload failed';
      setError(msg);
      throw new Error(msg);
    } finally {
      setUploading(false);
    }
  }

  async function remove(docId) {
    try {
      await documentsApi.delete(docId);
      setDocuments((prev) => prev.filter((d) => d.doc_id !== docId));
    } catch (e) {
      setError(e?.message || 'Delete failed');
    }
  }

  useEffect(() => {
    if (!accessToken) return;
    fetchDocs();
  }, [accessToken, fetchDocs]);

  return { documents, loading, uploading, error, upload, remove, refresh: fetchDocs };
}
