import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '../api/client';
import { placeMobileCityOrder } from '../api/session';

export function MedicalScreen({ onBack }) {
  const [tab, setTab] = useState('hospitals');
  const [hospitals, setHospitals] = useState([]);
  const [medCare, setMedCare] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    Promise.all([mobileApi('/api/bootstrap'), mobileApi('/api/cityhub/catalog')])
      .then(([b, c]) => {
        setHospitals(b.hospitals || []);
        setMedCare(c.medicalCare || null);
      })
      .catch((e) => setNotice(e.message));
  }, []);

  const book = async (orderType, optionId, label) => {
    try {
      setNotice(`Confirming ${label}...`);
      const ord = await placeMobileCityOrder({ orderType, optionId });
      setNotice(`Booked ✅ ${ord.title} • Code: ${ord.code} • ₹${ord.totalAmount}`);
    } catch (e) {
      setNotice(e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>← Back to Home</Text></TouchableOpacity>
      <Text style={styles.heading}>🏥 Medical & Patient Care</Text>
      <View style={styles.tabs}>
        {[['hospitals', 'Hospitals'], ['opd', 'OPD Doctors'], ['ambulance', 'Ambulance']].map(([id, lbl]) => (
          <TouchableOpacity key={id} style={[styles.chip, tab === id && styles.chipOn]} onPress={() => setTab(id)}>
            <Text style={[styles.chipTxt, tab === id && styles.chipTxtOn]}>{lbl}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      {tab === 'hospitals' && hospitals.map((h) => (
        <View key={h.id} style={styles.card}>
          <Text style={styles.title}>{h.name}</Text>
          <Text style={styles.meta}>{h.area} • {h.distanceFromISBT || 'Dehradun'}</Text>
        </View>
      ))}

      {tab === 'opd' && (medCare?.DOCTORS_DIRECTORY || []).map((doc) => (
        <View key={doc.id} style={styles.card}>
          <Text style={styles.title}>{doc.name} — ₹{doc.fee}</Text>
          <Text style={styles.meta}>{doc.specialty} • {doc.hospital}</Text>
          <TouchableOpacity style={styles.btn} onPress={() => book('doctor_opd', doc.id, doc.name)}>
            <Text style={styles.btnTxt}>Book OPD Slot →</Text>
          </TouchableOpacity>
        </View>
      ))}

      {tab === 'ambulance' && (medCare?.AMBULANCE_FLEET || []).map((amb) => (
        <View key={amb.id} style={styles.card}>
          <Text style={styles.title}>{amb.name} — ₹{amb.price}</Text>
          <Text style={styles.meta}>{amb.coverage}</Text>
          <TouchableOpacity style={styles.sosBtn} onPress={() => book('ambulance', amb.id, amb.name)}>
            <Text style={styles.btnTxt}>Dispatch Ambulance →</Text>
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
  tabs: { flexDirection: 'row', gap: 8 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 99, borderWidth: 1, borderColor: '#cbd5e1' },
  chipOn: { backgroundColor: '#008cff', borderColor: '#008cff' },
  chipTxt: { fontSize: 12, fontWeight: '700' },
  chipTxtOn: { color: '#fff' },
  notice: { color: '#0f766e', fontWeight: '700' },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 12, gap: 5 },
  title: { fontWeight: '800', fontSize: 14 },
  meta: { color: '#475569', fontSize: 12 },
  btn: { backgroundColor: '#008cff', padding: 10, borderRadius: 9, alignItems: 'center' },
  sosBtn: { backgroundColor: '#ef4444', padding: 10, borderRadius: 9, alignItems: 'center' },
  btnTxt: { color: '#fff', fontWeight: '700' }
});
