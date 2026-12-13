import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '../api/client';
import { ensureMobileUserId, placeMobileCityOrder } from '../api/session';

export function CampusScreen({ onBack }) {
  const [tab, setTab] = useState('colleges');
  const [colleges, setColleges] = useState([]);
  const [pgs, setPgs] = useState([]);
  const [roommates, setRoommates] = useState([]);
  const [collegeName, setCollegeName] = useState('UPES Bidholi');
  const [notice, setNotice] = useState('');

  const load = () => {
    Promise.all([mobileApi('/api/bootstrap'), mobileApi('/api/cityhub/catalog')])
      .then(([b, c]) => {
        setColleges(b.colleges || []);
        setRoommates(b.studentRoommates || []);
        setPgs(c.studentHub?.PG_HOSTELS_LIST || []);
      })
      .catch((e) => setNotice(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  const lockPg = async (pg) => {
    try {
      const ord = await placeMobileCityOrder({ orderType: 'stu_pg_lock', optionId: pg.depositOptionId });
      setNotice(`PG Bed Locked ✅ ${ord.code} • ₹${ord.totalAmount}`);
    } catch (e) {
      setNotice(e.message);
    }
  };

  const postRoommate = async () => {
    try {
      const userId = await ensureMobileUserId();
      await mobileApi('/api/cityhub/roommates', { method: 'POST', body: { userId, college: collegeName, budgetMonthly: 7000 } });
      setNotice('Roommate listing posted ✅');
      load();
    } catch (e) {
      setNotice(e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>← Back to Home</Text></TouchableOpacity>
      <Text style={styles.heading}>🎓 Student & Admission Hub</Text>
      <View style={styles.tabs}>
        {[['colleges', 'Colleges'], ['pg', 'PG / Hostels'], ['roommates', 'Roommates']].map(([id, lbl]) => (
          <TouchableOpacity key={id} style={[styles.chip, tab === id && styles.chipOn]} onPress={() => setTab(id)}>
            <Text style={[styles.chipTxt, tab === id && styles.chipTxtOn]}>{lbl}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      {tab === 'colleges' && colleges.map((c) => (
        <View key={c.id} style={styles.card}>
          <Text style={styles.title}>{c.name}</Text>
          <Text style={styles.meta}>{c.distanceFromStation} • {c.popularCourses || c.streams?.join(', ')}</Text>
        </View>
      ))}

      {tab === 'pg' && pgs.map((pg) => (
        <View key={pg.id} style={styles.card}>
          <Text style={styles.title}>{pg.name} — ₹{pg.rentMonthly}/mo</Text>
          <Text style={styles.meta}>{pg.belt} • {pg.gender}</Text>
          <TouchableOpacity style={styles.btn} onPress={() => lockPg(pg)}>
            <Text style={styles.btnTxt}>Lock Bed (₹{pg.tokenAmount}) →</Text>
          </TouchableOpacity>
        </View>
      ))}

      {tab === 'roommates' && (
        <View style={styles.wrap}>
          <TextInput style={styles.input} value={collegeName} onChangeText={setCollegeName} placeholder="College / Belt" />
          <TouchableOpacity style={styles.btn} onPress={postRoommate}>
            <Text style={styles.btnTxt}>Post Roommate Requirement →</Text>
          </TouchableOpacity>
          {roommates.map((r) => (
            <View key={r.id} style={styles.card}>
              <Text style={styles.title}>{r.college} — ₹{r.budgetMonthly}/mo</Text>
              <Text style={styles.meta}>{r.userName} • {r.habits}</Text>
            </View>
          ))}
        </View>
      )}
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
  input: { backgroundColor: '#fff', padding: 10, borderRadius: 9, borderWidth: 1, borderColor: '#cbd5e1' },
  btn: { backgroundColor: '#008cff', padding: 10, borderRadius: 9, alignItems: 'center' },
  btnTxt: { color: '#fff', fontWeight: '700' }
});
