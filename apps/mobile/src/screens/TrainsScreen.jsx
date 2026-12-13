import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '../api/client';

const HALTS = [
  'Dehradun Junction (DDN) — Origin',
  'Haridwar Junction (HW) — 55 min',
  'Roorkee (RK) — 1h 32m',
  'NDLS / ANVT Express Corridor'
];

export function TrainsScreen({ onProceedCheckout, onBack }) {
  const [trains, setTrains] = useState([]);

  useEffect(() => {
    mobileApi('/api/bootstrap')
      .then((d) => setTrains(d.travelCatalog?.train || []))
      .catch(() => {});
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>← Back to Home</Text></TouchableOpacity>
      <Text style={styles.heading}>🚆 Dehradun & Haridwar Trains</Text>
      <View style={styles.alert}>
        <Text style={styles.alertTxt}>⏰ IRCTC Tatkal: 10:00 AM (AC) • 11:00 AM (SL)</Text>
      </View>
      {trains.map((t) => (
        <View key={t.id} style={styles.card}>
          <Text style={styles.title}>{t.operator} — ₹{t.price}</Text>
          <Text style={styles.meta}>{t.route} • {t.dep} ({t.dur}) • {t.type}</Text>
          <TouchableOpacity style={styles.btn} onPress={() => onProceedCheckout('train', t.id, 1)}>
            <Text style={styles.btnTxt}>Book Ticket In-App →</Text>
          </TouchableOpacity>
        </View>
      ))}
      <View style={styles.card}>
        <Text style={styles.title}>📍 Live Route Halts</Text>
        {HALTS.map((h) => <Text key={h} style={styles.meta}>• {h}</Text>)}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 10 },
  back: { color: '#008cff', fontWeight: '700' },
  heading: { fontSize: 20, fontWeight: '800' },
  alert: { backgroundColor: '#fef3c7', padding: 10, borderRadius: 10 },
  alertTxt: { fontWeight: '700', color: '#92400e', fontSize: 12 },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 12, gap: 5 },
  title: { fontWeight: '800', fontSize: 14 },
  meta: { color: '#475569', fontSize: 12 },
  btn: { backgroundColor: '#008cff', padding: 10, borderRadius: 9, alignItems: 'center', marginTop: 4 },
  btnTxt: { color: '#fff', fontWeight: '700' }
});
