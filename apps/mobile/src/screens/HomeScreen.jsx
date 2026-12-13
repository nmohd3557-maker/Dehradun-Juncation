import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MOBILE_LOBS } from '../config/lobs';

export function HomeScreen({ onOpenLob, onOpenCheckout, onOpenPartner, onOpenAdmin }) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.badge}>📍 Dehradun, Uttarakhand</Text>
        <Text style={styles.title}>Dehradun mein aapka swagat hai!</Text>
        <Text style={styles.subtitle}>All services together • 100% In-App Booking</Text>
      </View>

      <View style={styles.grid}>
        {MOBILE_LOBS.map((lob) => (
          <TouchableOpacity key={lob.id} style={styles.card} onPress={() => onOpenLob(lob)}>
            <Text style={styles.icon}>{lob.icon}</Text>
            <Text style={styles.cardTitle}>{lob.title}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.cta} onPress={onOpenCheckout}>
        <Text style={styles.ctaText}>Direct In-App Booking & Checkout →</Text>
      </TouchableOpacity>

      <View style={styles.row}>
        <TouchableOpacity style={styles.opsCard} onPress={onOpenPartner}>
          <Text style={styles.opsTxt}>🚖 Driver / Partner Portal</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.opsCard} onPress={onOpenAdmin}>
          <Text style={styles.opsTxt}>⚙️ Admin Ops</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14 },
  hero: { backgroundColor: '#0b2239', borderRadius: 18, padding: 18 },
  badge: { color: '#38bdf8', fontSize: 12, fontWeight: '700', marginBottom: 6 },
  title: { color: '#ffffff', fontSize: 20, fontWeight: '800' },
  subtitle: { color: '#cbd5e1', fontSize: 13, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: { width: '31%', backgroundColor: '#ffffff', borderRadius: 14, padding: 12, alignItems: 'center', elevation: 2 },
  icon: { fontSize: 24, marginBottom: 4 },
  cardTitle: { fontSize: 12, fontWeight: '700', textAlign: 'center', color: '#0f172a' },
  cta: { backgroundColor: '#008cff', borderRadius: 14, padding: 14, alignItems: 'center' },
  ctaText: { color: '#ffffff', fontWeight: '800', fontSize: 14 },
  row: { flexDirection: 'row', gap: 10 },
  opsCard: { flex: 1, backgroundColor: '#fff', padding: 12, borderRadius: 12, alignItems: 'center' },
  opsTxt: { fontWeight: '700', fontSize: 12, color: '#0f172a' }
});
