import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '../api/client';
import { ensureMobileUserId } from '../api/session';

export function MyTripsScreen({ onBack }) {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [rides, setRides] = useState([]);
  const [notice, setNotice] = useState('');

  const load = () => {
    mobileApi('/api/bootstrap')
      .then((d) => {
        setUser(d.currentUser || null);
        const uid = d.currentUser?.id;
        setBookings((d.travelBookings || []).filter((b) => !uid || b.userId === uid));
        setOrders((d.cityOrders || []).filter((o) => !uid || o.userId === uid));
        setRides((d.rides || []).filter((r) => !uid || r.riderId === uid));
      })
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const topupWallet = async () => {
    try {
      const userId = await ensureMobileUserId();
      const intentRes = await mobileApi('/api/payments/create-intent', {
        method: 'POST',
        body: { userId, amount: 500, method: 'upi', purpose: 'wallet_topup' }
      });
      await mobileApi('/api/payments/verify-client', { method: 'POST', body: { paymentIntentId: intentRes.intent.id } });
      await mobileApi('/api/wallet/topup', { method: 'POST', body: { userId, amount: 500, source: 'Mobile UPI' } });
      setNotice('₹500 added to Wallet ✅');
      load();
    } catch (e) {
      setNotice(e.message);
    }
  };

  const cancelBooking = async (id) => {
    try {
      await mobileApi(`/api/travel/bookings/${id}/cancel`, { method: 'POST', body: {} });
      setNotice('Booking cancelled ✅');
      load();
    } catch (e) {
      setNotice(e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>← Back to Home</Text></TouchableOpacity>
      <Text style={styles.heading}>🎫 My Bookings & Wallet</Text>
      <View style={styles.walletCard}>
        <Text style={styles.title}>{user ? `${user.name} • Wallet: ₹${user.walletBalance}` : 'Dehradun Wallet'}</Text>
        <TouchableOpacity style={styles.btn} onPress={topupWallet}>
          <Text style={styles.btnTxt}>+ Top Up ₹500 via UPI</Text>
        </TouchableOpacity>
      </View>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      {bookings.slice(0, 10).map((b) => (
        <View key={b.id} style={styles.card}>
          <Text style={styles.title}>{b.title} ({b.pnr})</Text>
          <Text style={styles.meta}>₹{b.totalAmount} • {b.status} • OTP: {b.boardingCode}</Text>
          {b.status === 'confirmed' && (
            <TouchableOpacity style={styles.cancel} onPress={() => cancelBooking(b.id)}>
              <Text style={styles.cancelTxt}>Cancel & Refund</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      {orders.slice(0, 6).map((o) => (
        <View key={o.id} style={styles.card}>
          <Text style={styles.title}>{o.title} ({o.code})</Text>
          <Text style={styles.meta}>₹{o.totalAmount} • {o.status} • PIN: {o.verificationPin}</Text>
        </View>
      ))}

      {rides.slice(0, 6).map((r) => (
        <View key={r.id} style={styles.card}>
          <Text style={styles.title}>🚕 {r.pickup?.name} → {r.dropoff?.name}</Text>
          <Text style={styles.meta}>₹{r.finalFare} • {r.status} • OTP: {r.otp}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 10 },
  back: { color: '#008cff', fontWeight: '700' },
  heading: { fontSize: 20, fontWeight: '800' },
  walletCard: { backgroundColor: '#eff6ff', padding: 14, borderRadius: 12, gap: 8 },
  notice: { color: '#0f766e', fontWeight: '700' },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 12, gap: 4 },
  title: { fontWeight: '800', fontSize: 14 },
  meta: { color: '#475569', fontSize: 12 },
  btn: { backgroundColor: '#008cff', padding: 10, borderRadius: 9, alignItems: 'center' },
  btnTxt: { color: '#fff', fontWeight: '700' },
  cancel: { backgroundColor: '#fee2e2', padding: 8, borderRadius: 8, alignItems: 'center', marginTop: 4 },
  cancelTxt: { color: '#b91c1c', fontWeight: '700', fontSize: 12 }
});
