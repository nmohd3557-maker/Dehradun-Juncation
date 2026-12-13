import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '../api/client';
import { ensureMobileUserId } from '../api/session';

export function CabsScreen({ onBack }) {
  const [landmarks, setLandmarks] = useState([]);
  const [pickup, setPickup] = useState('n_station');
  const [dropoff, setDropoff] = useState('n_airport');
  const [estimates, setEstimates] = useState([]);
  const [carpools, setCarpools] = useState([]);
  const [activeRide, setActiveRide] = useState(null);
  const [status, setStatus] = useState('Dehradun Local, Hill & Intercity Cabs & Car Share');

  const loadData = () => {
    mobileApi('/api/bootstrap')
      .then((d) => {
        setLandmarks(d.map?.landmarks || []);
        setCarpools((d.carpools || []).filter((c) => c.status !== 'cancelled'));
      })
      .catch((e) => setStatus(e.message));
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    mobileApi('/api/estimate', { method: 'POST', body: { pickup, dropoff } })
      .then((res) => setEstimates(res.estimates || []))
      .catch((err) => setStatus(err.message));
  }, [pickup, dropoff]);

  const cycleNode = (current, setter) => {
    if (!landmarks.length) return;
    const idx = landmarks.findIndex((l) => l.id === current);
    const next = landmarks[(idx + 1) % landmarks.length];
    setter(next.id);
  };

  const bookRide = async (vehicleType) => {
    try {
      setStatus('Booking cab inside app...');
      const riderId = await ensureMobileUserId();
      const res = await mobileApi('/api/rides', {
        method: 'POST',
        body: { riderId, pickup, dropoff, vehicleType, paymentMethod: 'upi' }
      });
      setActiveRide(res.ride);
      setStatus(`Booked ✅ Ride ${res.ride.id} • Driver Start OTP: ${res.ride.otp}`);
    } catch (err) {
      setStatus(err.message);
    }
  };

  const cancelRide = async () => {
    if (!activeRide) return;
    try {
      await mobileApi(`/api/rides/${activeRide.id}/cancel`, { method: 'POST', body: { reason: 'Cancelled on mobile' } });
      setStatus(`Ride ${activeRide.id} cancelled.`);
      setActiveRide(null);
    } catch (err) {
      setStatus(err.message);
    }
  };

  const bookCarpool = async (pool) => {
    try {
      const passengerId = await ensureMobileUserId();
      await mobileApi(`/api/carpools/${pool.id}/book`, {
        method: 'POST',
        body: { passengerId, seats: 1, pickupSpot: pool.from, dropSpot: pool.to }
      });
      setStatus(`Carpool seat confirmed: ${pool.from} → ${pool.to}`);
      loadData();
    } catch (err) {
      setStatus(err.message);
    }
  };

  const pickupLabel = landmarks.find((l) => l.id === pickup)?.name || pickup;
  const dropLabel = landmarks.find((l) => l.id === dropoff)?.name || dropoff;

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>← Back to Home</Text></TouchableOpacity>
      <Text style={styles.heading}>🚕 Local Cabs & BlaBla Carpool</Text>
      <Text style={styles.status}>{status}</Text>

      <View style={styles.routeBox}>
        <TouchableOpacity style={styles.routeBtn} onPress={() => cycleNode(pickup, setPickup)}>
          <Text style={styles.routeLabel}>Pickup (tap to change): {pickupLabel}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.routeBtn} onPress={() => cycleNode(dropoff, setDropoff)}>
          <Text style={styles.routeLabel}>Drop (tap to change): {dropLabel}</Text>
        </TouchableOpacity>
      </View>

      {activeRide && (
        <View style={styles.activeCard}>
          <Text style={styles.cardTitle}>Live Ride: {activeRide.id} ({activeRide.status.toUpperCase()})</Text>
          <Text style={styles.meta}>Start OTP: {activeRide.otp} • Fare: ₹{activeRide.finalFare}</Text>
          <TouchableOpacity style={styles.cancelBtn} onPress={cancelRide}>
            <Text style={styles.btnTxt}>Cancel Active Ride</Text>
          </TouchableOpacity>
        </View>
      )}

      {estimates.map((est) => (
        <View key={est.vehicleType} style={styles.card}>
          <Text style={styles.cardTitle}>{est.icon} {est.name} — ₹{est.finalFare}</Text>
          <Text style={styles.meta}>{est.durationMin} min • {est.distanceKm} km</Text>
          <TouchableOpacity style={styles.btn} onPress={() => bookRide(est.vehicleType)}>
            <Text style={styles.btnTxt}>Book {est.name} →</Text>
          </TouchableOpacity>
        </View>
      ))}

      <Text style={styles.subHeading}>🚗 BlaBlaCar Carpools ({carpools.length})</Text>
      {carpools.slice(0, 6).map((pool) => (
        <View key={pool.id} style={styles.card}>
          <Text style={styles.cardTitle}>{pool.from} → {pool.to} (₹{pool.pricePerSeat})</Text>
          <Text style={styles.meta}>{pool.driverName} • {pool.vehicleModel} • {pool.availableSeats} seats left</Text>
          <TouchableOpacity style={styles.btn} disabled={pool.availableSeats < 1} onPress={() => bookCarpool(pool)}>
            <Text style={styles.btnTxt}>{pool.availableSeats > 0 ? 'Book 1 Seat →' : 'Full'}</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 10 },
  back: { color: '#008cff', fontWeight: '700' },
  heading: { fontSize: 20, fontWeight: '800', color: '#0f172a' },
  subHeading: { fontSize: 16, fontWeight: '800', color: '#0f172a', marginTop: 8 },
  status: { fontWeight: '700', color: '#0f766e', fontSize: 13 },
  routeBox: { gap: 6 },
  routeBtn: { backgroundColor: '#e2e8f0', padding: 10, borderRadius: 10 },
  routeLabel: { fontWeight: '700', color: '#0f172a', fontSize: 12 },
  activeCard: { backgroundColor: '#ecfdf5', padding: 14, borderRadius: 14, gap: 6, borderWidth: 1, borderColor: '#10b981' },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 14, gap: 6 },
  cardTitle: { fontWeight: '800', fontSize: 14, color: '#0f172a' },
  meta: { color: '#475569', fontSize: 12 },
  btn: { backgroundColor: '#008cff', padding: 10, borderRadius: 9, alignItems: 'center' },
  cancelBtn: { backgroundColor: '#ef4444', padding: 10, borderRadius: 9, alignItems: 'center' },
  btnTxt: { color: '#fff', fontWeight: '700' }
});
