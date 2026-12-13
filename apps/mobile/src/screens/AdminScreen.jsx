import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { mobileApi, setMobileToken } from '../api/client';

export function AdminScreen({ onBack }) {
  const [passcode, setPasscode] = useState('DDN-ADMIN-2026');
  const [isAdmin, setIsAdmin] = useState(false);
  const [surge, setSurge] = useState(1.0);
  const [promoCode, setPromoCode] = useState('');
  const [notice, setNotice] = useState('');

  const loginAdmin = async () => {
    try {
      const res = await mobileApi('/api/auth/admin-login', { method: 'POST', body: { passcode } });
      if (res.token) setMobileToken(res.token);
      setIsAdmin(true);
      setNotice('Admin unlocked ✅');
    } catch (e) {
      setNotice(e.message);
    }
  };

  const setSurgeRate = async (val) => {
    try {
      const res = await mobileApi('/api/admin/settings', { method: 'PATCH', body: { surgeMultiplier: val } });
      setSurge(res.settings.surgeMultiplier);
      setNotice(`Surge set to ${res.settings.surgeMultiplier}x ✅`);
    } catch (e) {
      setNotice(e.message);
    }
  };

  const createPromo = async () => {
    if (!promoCode.trim()) return;
    try {
      const res = await mobileApi('/api/admin/promos', {
        method: 'POST',
        body: { code: promoCode, type: 'flat', value: 50, minFare: 100 }
      });
      setPromoCode('');
      setNotice(`Promo ${res.promo.code} created ✅`);
    } catch (e) {
      setNotice(e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>← Back to Home</Text></TouchableOpacity>
      <Text style={styles.heading}>⚙️ Admin Ops Console</Text>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      {!isAdmin ? (
        <View style={styles.card}>
          <TextInput style={styles.input} value={passcode} onChangeText={setPasscode} secureTextEntry placeholder="Admin Passcode" />
          <TouchableOpacity style={styles.btn} onPress={loginAdmin}><Text style={styles.btnTxt}>Unlock Admin →</Text></TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.card}>
            <Text style={styles.title}>⚡ Surge Control ({surge}x)</Text>
            <View style={styles.row}>
              {[1.0, 1.2, 1.5, 2.0].map((v) => (
                <TouchableOpacity key={v} style={styles.chip} onPress={() => setSurgeRate(v)}>
                  <Text style={styles.chipTxt}>{v}x</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.card}>
            <Text style={styles.title}>🏷️ Create ₹50 Flat Promo</Text>
            <TextInput style={styles.input} value={promoCode} onChangeText={setPromoCode} placeholder="DOON50OFF" />
            <TouchableOpacity style={styles.btn} onPress={createPromo}><Text style={styles.btnTxt}>Create Promo</Text></TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 10 },
  back: { color: '#008cff', fontWeight: '700' },
  heading: { fontSize: 20, fontWeight: '800' },
  notice: { color: '#0f766e', fontWeight: '700' },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 12, gap: 8 },
  title: { fontWeight: '800', fontSize: 14 },
  input: { backgroundColor: '#f8fafc', padding: 10, borderRadius: 9, borderWidth: 1, borderColor: '#cbd5e1' },
  btn: { backgroundColor: '#008cff', padding: 10, borderRadius: 9, alignItems: 'center' },
  btnTxt: { color: '#fff', fontWeight: '700' },
  row: { flexDirection: 'row', gap: 8 },
  chip: { padding: 8, borderRadius: 8, backgroundColor: '#e2e8f0' },
  chipTxt: { fontWeight: '700' }
});
