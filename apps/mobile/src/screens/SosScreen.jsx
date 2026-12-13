import React, { useState } from 'react';
import { Linking, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { mobileApi, setMobileToken } from '../api/client';

export function SosScreen({ onBack }) {
  const [issue, setIssue] = useState('');
  const [notice, setNotice] = useState('');

  const sendTicket = async () => {
    try {
      const sess = await mobileApi('/api/auth/demo-session', { method: 'POST', body: {} });
      if (sess.token) setMobileToken(sess.token);
      await mobileApi('/api/cityhub/disputes', {
        method: 'POST',
        body: { userId: sess.user.id, category: 'Mobile SOS / Support', description: issue || 'Urgent assistance requested' }
      });
      setIssue('');
      setNotice('Support Ticket Logged ✅ Dehradun Ops notified.');
    } catch (err) {
      setNotice(err.message);
    }
  };

  return (
    <View style={styles.wrap}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>← Back to Home</Text></TouchableOpacity>
      <Text style={styles.heading}>🆘 Dehradun 24x7 SOS & Help</Text>
      <TouchableOpacity style={styles.sosBtn} onPress={() => Linking.openURL('tel:108')}>
        <Text style={styles.sosTxt}>🚑 Call 108 Ambulance Now</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.sosBtn} onPress={() => Linking.openURL('tel:112')}>
        <Text style={styles.sosTxt}>🚓 Call 112 Police Emergency</Text>
      </TouchableOpacity>
      <TextInput style={styles.input} value={issue} onChangeText={setIssue} placeholder="Raise trip/booking help ticket..." />
      <TouchableOpacity style={styles.btn} onPress={sendTicket}><Text style={styles.sosTxt}>Submit Help Ticket</Text></TouchableOpacity>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 12 },
  back: { color: '#008cff', fontWeight: '700' },
  heading: { fontSize: 20, fontWeight: '800' },
  sosBtn: { backgroundColor: '#ef4444', padding: 14, borderRadius: 12, alignItems: 'center' },
  btn: { backgroundColor: '#008cff', padding: 14, borderRadius: 12, alignItems: 'center' },
  sosTxt: { color: '#fff', fontWeight: '800' },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#cbd5e1' },
  notice: { color: '#0f766e', fontWeight: '700' }
});
