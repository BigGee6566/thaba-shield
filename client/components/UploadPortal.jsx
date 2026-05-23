import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { dark } from '../lib/theme';

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

function formatBytes(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(1)} MB`;
}

export default function UploadPortal({ onUpload }) {
  const [dragging, setDragging] = useState(false);
  const [error, setError]       = useState(null);
  const [busy, setBusy]         = useState(false);
  const [lastFile, setLastFile] = useState(null);

  async function handleFile(file) {
    setError(null);
    if (file.size > MAX_BYTES) {
      setError(`File too large (${formatBytes(file.size)}). Maximum is 10 MB.`);
      return;
    }
    setLastFile({ name: file.name, size: file.size });
    setBusy(true);
    try {
      await onUpload?.(file);
    } catch (e) {
      setError(e?.message || 'Upload failed.');
    } finally {
      setBusy(false);
    }
  }

  // ── Web: drag-and-drop + click-to-browse ─────────────────────────────────
  if (Platform.OS === 'web') {
    function onDrop(e) {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFile(file);
    }

    return (
      <View style={s.outer}>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          style={{
            border: `2px dashed ${dragging ? dark.brand.blue : (dark.ink.hairline || '#1f3254')}`,
            borderRadius: 10,
            padding: 32,
            textAlign: 'center',
            backgroundColor: dragging ? `${dark.brand.blue}11` : dark.bg.elev,
            cursor: 'pointer',
            transition: 'border-color 0.15s, background-color 0.15s',
          }}
          onClick={() => document.getElementById('ts_file_input')?.click()}
        >
          <input
            id="ts_file_input"
            type="file"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = '';
            }}
          />
          {busy ? (
            <ActivityIndicator color={dark.brand.blue} />
          ) : (
            <>
              <MaterialIcons name="cloud-upload" size={36} color={dark.brand.blue} />
              <Text style={s.dropText}>
                {dragging ? 'Drop file here' : 'Drag & drop or click to select'}
              </Text>
              <Text style={s.limitText}>Max 10 MB — documents are hashed and analysed for security threats. Raw files are not stored.</Text>
            </>
          )}
        </div>
        {lastFile && !busy && !error && (
          <View style={s.successRow}>
            <MaterialIcons name="check-circle" size={14} color={dark.status?.green || '#2FAE5A'} />
            <Text style={s.successText}>{lastFile.name} ({formatBytes(lastFile.size)})</Text>
          </View>
        )}
        {error && (
          <View style={s.errorRow}>
            <MaterialIcons name="error" size={14} color={dark.status?.red || '#D7263D'} />
            <Text style={s.errorText}>{error}</Text>
          </View>
        )}
      </View>
    );
  }

  // ── Native: expo-document-picker ─────────────────────────────────────────
  async function pickNative() {
    try {
      const { getDocumentAsync } = await import('expo-document-picker');
      const result = await getDocumentAsync({ copyToCacheDirectory: true });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];

      if (asset.size > MAX_BYTES) {
        setError(`File too large (${formatBytes(asset.size)}). Maximum is 10 MB.`);
        return;
      }

      setLastFile({ name: asset.name, size: asset.size });
      setError(null);
      setBusy(true);
      try {
        // Build a File-like object the upload hook can consume
        const response = await fetch(asset.uri);
        const blob = await response.blob();
        const file = new File([blob], asset.name, { type: asset.mimeType || 'application/octet-stream' });
        await onUpload?.(file);
      } catch (e) {
        setError(e?.message || 'Upload failed.');
      } finally {
        setBusy(false);
      }
    } catch {
      setError('Could not open document picker.');
    }
  }

  return (
    <View style={s.outer}>
      <TouchableOpacity style={[s.nativeBtn, dragging && s.nativeBtnActive]} onPress={pickNative} disabled={busy}>
        {busy ? (
          <ActivityIndicator color={dark.brand.blue} />
        ) : (
          <>
            <MaterialIcons name="cloud-upload" size={32} color={dark.brand.blue} />
            <Text style={s.dropText}>Tap to select a document</Text>
            <Text style={s.limitText}>Max 10 MB — only metadata and hash are stored</Text>
          </>
        )}
      </TouchableOpacity>
      {lastFile && !busy && !error && (
        <View style={s.successRow}>
          <MaterialIcons name="check-circle" size={14} color={dark.status?.green || '#2FAE5A'} />
          <Text style={s.successText}>{lastFile.name} ({formatBytes(lastFile.size)})</Text>
        </View>
      )}
      {error && (
        <View style={s.errorRow}>
          <MaterialIcons name="error" size={14} color={dark.status?.red || '#D7263D'} />
          <Text style={s.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  outer: { gap: 8 },
  nativeBtn: {
    borderWidth: 2, borderStyle: 'dashed', borderColor: dark.ink.hairline || '#1f3254',
    borderRadius: 10, padding: 28,
    alignItems: 'center', gap: 8,
    backgroundColor: dark.bg.elev,
  },
  nativeBtnActive: { borderColor: dark.brand.blue, backgroundColor: `${dark.brand.blue}11` },
  dropText: { color: dark.ink.primary, fontSize: 13, fontWeight: '600' },
  limitText: { color: dark.ink.muted, fontSize: 10, textAlign: 'center', lineHeight: 14 },
  successRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  successText: { color: dark.status?.green || '#2FAE5A', fontSize: 11 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  errorText: { color: dark.status?.red || '#D7263D', fontSize: 11 },
});
