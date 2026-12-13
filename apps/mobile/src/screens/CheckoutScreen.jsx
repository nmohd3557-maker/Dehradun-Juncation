import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '../api/client';
import { ensureMobileUserId } from '../api/session';

export function CheckoutScreen({ serviceType = 'bus', optionId = 'bus_1', quantity = 1, onBack }) {
  const [item, setItem] = useState(null);
  const [promoCode, setPromoCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [status, setStatus] = useState('Ready for 100% In-App Checkout');
  const [pnr, setPnr] = useState('');

  useEffect(() => {
    mobileApi('/api/bootstrap')
      .then((d) => {
        const list = d.travelCatalog?.[serviceType] || [];
        setItem(list.find((x) => x.id === optionId) || list[0] || null);
      })
      .catch(() => {});
  }, [serviceType, optionId]);

  const confirmBooking = async () => {
    try {
      setStatus('Creating Verified Payment Intent...');
      const userId = await ensureMobileUserId();
      const unitPrice = item?.price || 850;
      const estimatedTotal = Math.max(1, Math.round(unitPrice * quantity * 1.05));

      if (paymentMethod === 'upi' || paymentMethod === 'card') {
        const intentRes = await mobileApi('/api/payments/create-intent', {
          method: 'POST',
          body: { userId, amount: estimatedTotal, method: paymentMethod, purpose: `${serviceType}_mobile` }
        });
        await mobileApi('/api/payments/verify-client', {
          method: 'POST',
          body: { paymentIntentId: intentRes.intent.id }
        });
      }

      const bookingRes = await mobileApi('/api/travel/bookings', {
        method: 'POST',
        body: { userId, serviceType, optionId: item?.id || optionId, quantity, paymentMethod, promoCode }
      });

      setPnr(bookingRes.booking.pnr);
      setStatus(`Booking Pakki! PNR: ${bookingRes.booking.pnr} • OTP: ${bookingRes.booking.boardingCode} • ₹${bookingRes.booking.totalAmount}`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  };

  return (
    <View style={styles.box}>
      <Text style={styles.heading}>In-App Checkout ({serviceType.toUpperCase()})</Text>
      {item && <Text style={styles.title}>{item.operator} • {quantity} seat(s) • ₹{Math.round(item.price * quantity * 1.05)} incl. GST</Text>}
      <TextInput style={styles.input} value={promoCode} onChangeText={setPromoCode} placeholder="Promo Code (optional)" />
      <View style={styles.row}>
        {[['upi', 'UPI'], ['card', 'Card'], ['wallet', 'Wallet'], ['pay_at_hotel', 'Counter']].map(([m, lbl]) => (
          <TouchableOpacity key={m} style={[styles.chip, paymentMethod === m && styles.chipOn]} onPress={() => setPaymentMethod(m)}>
            <Text style={[styles.chipTxt, paymentMethod === m && styles.chipTxtOn]}>{lbl}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.meta}>{status}</Text>
      {pnr ? <Text style={styles.pnr}>Ticket Confirmed: {pnr}</Text> : null}
      <TouchableOpacity style={styles.btn} onPress={confirmBooking}>
        <Text style={styles.btnText}>Pay & Confirm Inside App →</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.back} onPress={onBack}>
        <Text style={styles.backText}>← Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: 20, gap: 12 },
  heading: { fontSize: 19, fontWeight: '800', color: '#0f172a' },
  title: { fontSize: 14, fontWeight: '700', color: '#0f172a' },
  input: { backgroundColor: '#fff', padding: 10, borderRadius: 9, borderWidth: 1, borderColor: '#cbd5e1' },
  row: { flexDirection: 'row', gap: 6 },
  chip: { flex: 1, padding: 8, borderRadius: 8, borderWidth: 1, borderColor: '#cbd5e1', alignItems: 'center' },
  chipOn: { backgroundColor: '#008cff', borderColor: '#008cff' },
  chipTxt: { fontSize: 12, fontWeight: '700' },
  chipTxtOn: { color: '#fff' },
  meta: { fontSize: 13, color: '#475569' },
  pnr: { fontSize: 16, fontWeight: '800', color: '#10b981' },
  btn: { backgroundColor: '#008cff', padding: 14, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700' },
  back: { padding: 10, alignItems: 'center' },
  backText: { color: '#008cff', fontWeight: '600' }
});
