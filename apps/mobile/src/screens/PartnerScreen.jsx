import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '../api/client';
import { ensureMobileUserId } from '../api/session';

export function PartnerScreen({ onBack }) {
  const [drivers, setDrivers] = useState([]);
  const [rides, setRides] = useState([]);
  const [notice, setNotice] = useState('');

  const load = () => {
    mobileApi('/api/bootstrap')
      .then((d) => {
        setDrivers(d.drivers || []);
        setRides((d.rides || []).filter((r) => ['searching', 'accepted', 'arrived', 'in_progress'].includes(r.status)));
      })
      .catch((e) => setNotice(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleOnline = async (drv) => {
    try {
      await ensureMobileUserId();
      await mobileApi(`/api/drivers/${drv.id}`, { method: 'PATCH', body: { online: !drv.online } });
      setNotice(`${drv.name}: ${!drv.online ? 'ONLINE 🟢' : 'OFFLINE ⚫'}`);
      load();
    } catch (e) {
      setNotice(e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>← Back to Home</Text></TouchableOpacity>
      <Text style={styles.heading}>🚖 Partner & Driver Fleet</Text>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      {drivers.map((drv) => (
        <View key={drv.id} style={styles.card}>
          <Text style={styles.title}>{drv.name} ({drv.online ? 'ONLINE 🟢' : 'OFFLINE ⚫'})</Text>
          <Text style={styles.meta}>{drv.vehicleModel} • {drv.vehicleNumber} • ₹{drv.earnings || 0}</Text>
          <TouchableOpacity style={styles.btn} onPress={() => toggleOnline(drv)}>
            <Text style={styles.btnTxt}>{drv.online ? 'Go Offline' : 'Go Online'}</Text>
          </TouchableOpacity>
        </View>
      ))}

      <Text style={styles.sub}>Active Queue ({rides.length})</Text>
      {rides.map((r) => (
        <View key={r.id} style={styles.card}>
          <Text style={styles.title}>{r.pickup?.name} → {r.dropoff?.name}</Text>
          <Text style={styles.meta}>{r.status.toUpperCase()} • ₹{r.finalFare}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 10 },
  back: { color: '#008cff', fontWeight: '700' },
  heading: { fontSize: 20, fontWeight: '800' },
  sub: { fontSize: 16, fontWeight: '800', marginTop: 6 },
  notice: { color: '#0f766e', fontWeight: '700' },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 12, gap: 5 },
  title: { fontWeight: '800', fontSize: 14 },
  meta: { color: '#475569', fontSize: 12 },
  btn: { backgroundColor: '#008cff', padding: 10, borderRadius: 9, alignItems: 'center' },
  btnTxt: { color: '#fff', fontWeight: '700' }
});
