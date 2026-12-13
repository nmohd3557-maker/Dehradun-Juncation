import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '../api/client';
import { placeMobileCityOrder } from '../api/session';

export function HolidaysScreen({ onBack }) {
  const [places, setPlaces] = useState([]);
  const [adventures, setAdventures] = useState([]);
  const [prompt, setPrompt] = useState('Mussoorie 1 day trip');
  const [aiPlan, setAiPlan] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    Promise.all([mobileApi('/api/bootstrap'), mobileApi('/api/cityhub/catalog')])
      .then(([b, c]) => {
        setPlaces(b.places || []);
        setAdventures(c.exploreExtra?.adventures || []);
      })
      .catch((e) => setNotice(e.message));
  }, []);

  const planTrip = async () => {
    try {
      const res = await mobileApi('/api/cityhub/ai-planner', { method: 'POST', body: { prompt } });
      setAiPlan(res.plan);
    } catch (e) {
      setNotice(e.message);
    }
  };

  const bookAdventure = async (adv) => {
    try {
      const ord = await placeMobileCityOrder({ orderType: 'adventure', optionId: adv.id });
      setNotice(`Adventure Booked ✅ ${ord.code} • ₹${ord.totalAmount}`);
    } catch (e) {
      setNotice(e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>← Back to Home</Text></TouchableOpacity>
      <Text style={styles.heading}>🏔️ Dehradun & Uttarakhand Explore</Text>
      <TextInput style={styles.input} value={prompt} onChangeText={setPrompt} placeholder="Ask AI Trip Planner..." />
      <TouchableOpacity style={styles.btn} onPress={planTrip}><Text style={styles.btnTxt}>🤖 Generate AI Trip Plan →</Text></TouchableOpacity>
      {aiPlan ? <Text style={styles.plan}>{aiPlan.title || JSON.stringify(aiPlan).slice(0, 140)}</Text> : null}
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      {places.slice(0, 8).map((p) => (
        <View key={p.id} style={styles.card}>
          <Text style={styles.title}>{p.name}</Text>
          <Text style={styles.meta}>{p.area} • {p.bestTime || p.timings}</Text>
        </View>
      ))}

      {adventures.slice(0, 4).map((a) => (
        <View key={a.id} style={styles.card}>
          <Text style={styles.title}>🛶 {a.name} — ₹{a.price}</Text>
          <Text style={styles.meta}>{a.location} • {a.duration}</Text>
          <TouchableOpacity style={styles.btn} onPress={() => bookAdventure(a)}>
            <Text style={styles.btnTxt}>Book Adventure →</Text>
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
  btn: { backgroundColor: '#008cff', padding: 10, borderRadius: 9, alignItems: 'center' },
  btnTxt: { color: '#fff', fontWeight: '700' },
  plan: { backgroundColor: '#eff6ff', padding: 10, borderRadius: 9, fontSize: 12, fontWeight: '600' },
  notice: { color: '#0f766e', fontWeight: '700' },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 12, gap: 4 },
  title: { fontWeight: '800', fontSize: 14 },
  meta: { color: '#475569', fontSize: 12 }
});
