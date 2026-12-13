import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '../api/client';

const SEATS = ['1A', '1B', '1C', '1D', '2A', '2B', '2C', '2D', '3A', '3B', '3C', '3D', '4A', '4B', '4C', '4D'];
const OCCUPIED = new Set(['1C', '2D', '3B', '4A']);
const LADIES = new Set(['2A', '2B']);

export function BusesScreen({ onProceedCheckout, onBack }) {
  const [buses, setBuses] = useState([]);
  const [selectedId, setSelectedId] = useState('bus_1');
  const [picked, setPicked] = useState(['1A']);

  useEffect(() => {
    mobileApi('/api/bootstrap')
      .then((d) => {
        const list = d.travelCatalog?.bus || [];
        setBuses(list);
        if (list[0]) setSelectedId(list[0].id);
      })
      .catch(() => {});
  }, []);

  const selectedBus = buses.find((b) => b.id === selectedId) || buses[0];

  const toggleSeat = (seat) => {
    if (OCCUPIED.has(seat)) return;
    setPicked((prev) => (prev.includes(seat) ? (prev.length > 1 ? prev.filter((s) => s !== seat) : prev) : [...prev.slice(0, 5), seat]));
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>← Back to Home</Text></TouchableOpacity>
      <Text style={styles.heading}>🚌 Volvo AC & UTC Buses</Text>

      {buses.map((b) => (
        <TouchableOpacity key={b.id} style={[styles.card, b.id === selectedId && styles.active]} onPress={() => setSelectedId(b.id)}>
          <Text style={styles.title}>{b.operator} — ₹{b.price}</Text>
          <Text style={styles.meta}>{b.route} • {b.dep} • {b.type}</Text>
        </TouchableOpacity>
      ))}

      {selectedBus && (
        <View style={styles.card}>
          <Text style={styles.title}>🪑 2×2 Visual SeatMap (Selected: {picked.join(', ')})</Text>
          <View style={styles.seatGrid}>
            {SEATS.map((seat) => {
              const occ = OCCUPIED.has(seat);
              const isPick = picked.includes(seat);
              const isLady = LADIES.has(seat);
              return (
                <TouchableOpacity
                  key={seat}
                  disabled={occ}
                  onPress={() => toggleSeat(seat)}
                  style={[styles.seat, occ && styles.occ, isLady && styles.lady, isPick && styles.picked]}
                >
                  <Text style={[styles.seatTxt, isPick && styles.pickedTxt]}>{seat}{isLady ? '♀' : ''}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <TouchableOpacity style={styles.btn} onPress={() => onProceedCheckout('bus', selectedBus.id, picked.length)}>
            <Text style={styles.btnTxt}>Book {picked.length} Seat(s) • ₹{selectedBus.price * picked.length} →</Text>
          </TouchableOpacity>
        </View>
      )}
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
  seatGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  seat: { width: '22%', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#cbd5e1', alignItems: 'center' },
  occ: { opacity: 0.35, backgroundColor: '#e2e8f0' },
  lady: { borderColor: '#ec4899' },
  picked: { backgroundColor: '#008cff', borderColor: '#008cff' },
  seatTxt: { fontWeight: '700', fontSize: 12 },
  pickedTxt: { color: '#fff' },
  btn: { backgroundColor: '#008cff', padding: 12, borderRadius: 10, alignItems: 'center', marginTop: 6 },
  btnTxt: { color: '#fff', fontWeight: '800' }
});
