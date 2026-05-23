import { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export default function Contact() {
  const [name, setName]       = useState('');
  const [email, setEmail]     = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent]       = useState(false);
  const [error, setError]     = useState(null);

  function handleSend() {
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    const subject = encodeURIComponent(`ThabaShield enquiry from ${name}`);
    const body    = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    Linking.openURL(`mailto:sentinelx@ufh.ac.za?subject=${subject}&body=${body}`)
      .then(() => setSent(true))
      .catch(() => setError('Could not open mail client.'));
  }

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.container}>
      <Text style={s.pageTitle}>Contact Us</Text>
      <Text style={s.pageSub}>
        Reach out to Team SentinelX for collaboration, feedback, or demo access.
      </Text>

      {sent ? (
        <View style={s.successBox}>
          <MaterialIcons name="check-circle" size={32} color="#2FAE5A" />
          <Text style={s.successTitle}>Mail Client Opened</Text>
          <Text style={s.successSub}>Complete and send the message in your mail app.</Text>
        </View>
      ) : (
        <View style={s.form}>
          <View style={s.field}>
            <Text style={s.label}>Name</Text>
            <TextInput
              style={s.input} value={name} onChangeText={setName}
              placeholder="Your name" placeholderTextColor="#9AAAC0"
              autoComplete="name"
            />
          </View>
          <View style={s.field}>
            <Text style={s.label}>Email</Text>
            <TextInput
              style={s.input} value={email} onChangeText={setEmail}
              placeholder="your@email.com" placeholderTextColor="#9AAAC0"
              keyboardType="email-address" autoCapitalize="none" autoComplete="email"
            />
          </View>
          <View style={s.field}>
            <Text style={s.label}>Message</Text>
            <TextInput
              style={[s.input, s.textarea]} value={message} onChangeText={setMessage}
              placeholder="Your message…" placeholderTextColor="#9AAAC0"
              multiline numberOfLines={5} textAlignVertical="top"
            />
          </View>
          {error && (
            <View style={s.errorRow}>
              <MaterialIcons name="error" size={14} color="#D7263D" />
              <Text style={s.errorText}>{error}</Text>
            </View>
          )}
          <TouchableOpacity style={s.submitBtn} onPress={handleSend}>
            <Text style={s.submitText}>Send Message</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={s.info}>
        {[
          { icon: 'email', text: 'sentinelx@ufh.ac.za' },
          { icon: 'school', text: 'University of Fort Hare, Alice, Eastern Cape' },
          { icon: 'group', text: 'Team SentinelX — IFS313E 2026' },
        ].map((item) => (
          <View key={item.text} style={s.infoRow}>
            <MaterialIcons name={item.icon} size={16} color="#1E63D8" />
            <Text style={s.infoText}>{item.text}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#F8FAFB' },
  container: { padding: 20, gap: 20, paddingBottom: 48 },
  pageTitle: { fontSize: 24, fontWeight: '800', color: '#0A1428' },
  pageSub: { fontSize: 14, color: '#6B7A99', lineHeight: 20 },
  form: {
    backgroundColor: '#fff', borderRadius: 12, padding: 20, gap: 14,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  field: { gap: 6 },
  label: { fontSize: 12, fontWeight: '600', color: '#0A1428' },
  input: {
    borderWidth: 1, borderColor: '#E5EAF0', borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 13, color: '#0A1428', backgroundColor: '#FAFBFF',
  },
  textarea: { height: 100 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  errorText: { color: '#D7263D', fontSize: 12 },
  submitBtn: { backgroundColor: '#1E63D8', borderRadius: 8, paddingVertical: 13, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  successBox: { alignItems: 'center', gap: 10, padding: 32, backgroundColor: '#fff', borderRadius: 12 },
  successTitle: { fontSize: 18, fontWeight: '700', color: '#0A1428' },
  successSub: { fontSize: 13, color: '#6B7A99', textAlign: 'center' },
  info: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 12,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoText: { fontSize: 13, color: '#6B7A99' },
});
