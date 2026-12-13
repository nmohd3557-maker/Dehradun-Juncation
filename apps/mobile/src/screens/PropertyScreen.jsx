import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '../api/client';
import { ensureMobileUserId } from '../api/session';

export function PropertyScreen({ onBack }) {
  const [properties, setProperties] = useState([]);
  const [title, setTitle] = useState('');
  const [notice, setNotice] = useState('');

  const load = () => {
    mobileApi('/api/properties')
      .then((d) => setProperties(d.properties || []))
      .catch((e) => setNotice(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  const inquire = async (p) => {
    try {
      const userId = await ensureMobileUserId();
      await mobileApi(`/api/properties/${p.id}/inquire`, { method: 'POST', body: { userId, visitTime: '11:30' } });
      setNotice(`Site visit booked ✅ ${p.title}`);
    } catch (e) {
      setNotice(e.message);
    }
  };

  const postProp = async () => {
    if (!title.trim()) return;
    try {
      const userId = await ensureMobileUserId();
      await mobileApi('/api/properties', {
        method: 'POST',
        body: { userId, title, area: 'Rajpur Road', listingType: 'rent', propertyType: 'flat', price: 18000 }
      });
      setTitle('');
      setNotice('Property listing published ✅');
      load();
    } catch (e) {
      setNotice(e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>← Back to Home</Text></TouchableOpacity>
      <Text style={styles.heading}>🏢 Dehradun Property: Rent & Sale</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Post Flat / Plot / Shop title..." />
      <TouchableOpacity style={styles.btn} onPress={postProp}><Text style={styles.btnTxt}>➕ Publish Property →</Text></TouchableOpacity>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      {properties.map((p) => (
        <View key={p.id} style={styles.card}>
          <Text style={styles.title}>{p.title} ({p.priceLabel || `₹${p.price}`})</Text>
          <Text style={styles.meta}>{p.area} • {p.spec}</Text>
          <TouchableOpacity style={styles.btn} onPress={() => inquire(p)}>
            <Text style={styles.btnTxt}>Schedule Site Visit →</Text>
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
  input: { backgroundColor: '#fff', padding: 10, borderRadius: 9, borderWidth: 1, borderColor: '#cbd5e1' },
  notice: { color: '#0f766e', fontWeight: '700' },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 12, gap: 5 },
  title: { fontWeight: '800', fontSize: 14 },
  meta: { color: '#475569', fontSize: 12 },
  btn: { backgroundColor: '#008cff', padding: 10, borderRadius: 9, alignItems: 'center' },
  btnTxt: { color: '#fff', fontWeight: '700' }
});
