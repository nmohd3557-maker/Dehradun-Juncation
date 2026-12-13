import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { mobileApi, setMobileToken } from '../api/client';

export function LoginScreen({ onLoggedIn, onBack }) {
  const [phone, setPhone] = useState('9876543210');
  const [otp, setOtp] = useState('');
  const [status, setStatus] = useState('');

  const sendOtp = async () => {
    try {
      const res = await mobileApi('/api/auth/request-otp', { method: 'POST', body: { phone } });
      if (res.demoOtp) setOtp(res.demoOtp);
      setStatus(res.demoOtp ? `Demo OTP: ${res.demoOtp}` : 'OTP sent via SMS');
    } catch (err) {
      setStatus(err.message);
    }
  };

  const verifyOtp = async () => {
    try {
      const res = await mobileApi('/api/auth/verify-otp', { method: 'POST', body: { phone, otp } });
      if (res.token) setMobileToken(res.token);
      onLoggedIn(res.user);
    } catch (err) {
      setStatus(err.message);
    }
  };

  const quickDemo = async () => {
    try {
      const res = await mobileApi('/api/auth/demo-session', { method: 'POST', body: {} });
      if (res.token) setMobileToken(res.token);
      onLoggedIn(res.user);
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>🔐 Dehradun Junction Login</Text>
      <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="10-digit Mobile" maxLength={10} />
      <TouchableOpacity style={styles.btn} onPress={sendOtp}><Text style={styles.btnTxt}>Send OTP</Text></TouchableOpacity>
      <TextInput style={styles.input} value={otp} onChangeText={setOtp} keyboardType="number-pad" placeholder="4-digit OTP" maxLength={4} />
      <TouchableOpacity style={styles.btn} onPress={verifyOtp}><Text style={styles.btnTxt}>Verify & Login</Text></TouchableOpacity>
      <TouchableOpacity style={styles.alt} onPress={quickDemo}><Text style={styles.altTxt}>⚡ Quick Demo User</Text></TouchableOpacity>
      {status ? <Text style={styles.status}>{status}</Text> : null}
      <TouchableOpacity onPress={onBack}><Text style={styles.altTxt}>← Back</Text></TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, gap: 12 },
  title: { fontSize: 20, fontWeight: '800', color: '#0f172a' },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#cbd5e1' },
  btn: { backgroundColor: '#008cff', padding: 13, borderRadius: 10, alignItems: 'center' },
  btnTxt: { color: '#fff', fontWeight: '700' },
  alt: { backgroundColor: '#e2e8f0', padding: 12, borderRadius: 10, alignItems: 'center' },
  altTxt: { color: '#0f172a', fontWeight: '700', textAlign: 'center' },
  status: { color: '#0f766e', fontWeight: '600' }
});
