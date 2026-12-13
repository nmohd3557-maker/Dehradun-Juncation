import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '../api/client';

export function HotelsScreen({ onProceedCheckout, onBack }) {
  const [hotels, setHotels] = useState([]);

  useEffect(() => {
    mobileApi('/api/bootstrap')
      .then((d) => setHotels(d.travelCatalog?.hotel || []))
      .catch(() => {});
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>← Back to Home</Text></TouchableOpacity>
      <Text style={styles.heading}>🏨 Dehradun Hotels & Stays</Text>
      {hotels.map((h) => (
        <View key={h.id} style={styles.card}>
          <Text style={styles.title}>{h.operator} — ₹{h.price}</Text>
          <Text style={styles.meta}>{h.route} • {h.dur} • Pay at Hotel ✓</Text>
          <TouchableOpacity style={styles.btn} onPress={() => onProceedCheckout('hotel', h.id, 1)}>
            <Text style={styles.btnTxt}>Book Stay In-App →</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 10 },
  back: { color: '#008cff', fontWeight: '700' },
  heading: { fontSize: 20, fontWeight: '800' },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 12, gap: 5 },
  title: { fontWeight: '800', fontSize: 14 },
  meta: { color: '#475569', fontSize: 12 },
  btn: { backgroundColor: '#008cff', padding: 10, borderRadius: 9, alignItems: 'center', marginTop: 4 },
  btnTxt: { color: '#fff', fontWeight: '700' }
});
