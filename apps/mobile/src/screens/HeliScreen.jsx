import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '../api/client';

export function HeliScreen({ onProceedCheckout, onBack }) {
  const [helis, setHelis] = useState([]);
  const [selectedId, setSelectedId] = useState('heli_1');
  const [weight, setWeight] = useState('72');
  const [yatraId, setYatraId] = useState('UK-YATRA-2026-8812');
  const [err, setErr] = useState('');

  useEffect(() => {
    mobileApi('/api/bootstrap')
      .then((d) => {
        const list = d.travelCatalog?.helicopter || [];
        setHelis(list);
        if (list[0]) setSelectedId(list[0].id);
      })
      .catch(() => {});
  }, []);

  const submit = () => {
    if (!yatraId.trim().startsWith('UK-')) {
      setErr('Valid UK- Yatra Registration ID required by DGCA.');
      return;
    }
    setErr('');
    onProceedCheckout('helicopter', selectedId, 1);
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>← Back to Home</Text></TouchableOpacity>
      <Text style={styles.heading}>🚁 Char Dham Helicopter</Text>
      {helis.map((h) => (
        <TouchableOpacity key={h.id} style={[styles.card, h.id === selectedId && styles.active]} onPress={() => setSelectedId(h.id)}>
          <Text style={styles.title}>{h.operator} — ₹{h.price}</Text>
          <Text style={styles.meta}>{h.route} • {h.dep}</Text>
        </TouchableOpacity>
      ))}
      <View style={styles.card}>
        <Text style={styles.title}>⚖️ DGCA Passenger Manifest</Text>
        <TextInput style={styles.input} value={weight} onChangeText={setWeight} keyboardType="numeric" placeholder="Weight (kg)" />
        <TextInput style={styles.input} value={yatraId} onChangeText={setYatraId} placeholder="UK-YATRA-XXXX" />
        {err ? <Text style={styles.err}>{err}</Text> : null}
        <TouchableOpacity style={styles.btn} onPress={submit}>
          <Text style={styles.btnTxt}>Verify Manifest & Book →</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 10 },
  back: { color: '#008cff', fontWeight: '700' },
  heading: { fontSize: 20, fontWeight: '800' },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 12, gap: 6 },
  active: { borderWidth: 2, borderColor: '#008cff' },
  title: { fontWeight: '800', fontSize: 14 },
  meta: { color: '#475569', fontSize: 12 },
  input: { backgroundColor: '#f8fafc', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: '#cbd5e1' },
  err: { color: '#dc2626', fontWeight: '600', fontSize: 12 },
  btn: { backgroundColor: '#008cff', padding: 11, borderRadius: 9, alignItems: 'center' },
  btnTxt: { color: '#fff', fontWeight: '700' }
});
