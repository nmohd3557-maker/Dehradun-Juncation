import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { HomeScreen } from './src/screens/HomeScreen';
import { CabsScreen } from './src/screens/CabsScreen';
import { BusesScreen } from './src/screens/BusesScreen';
import { TrainsScreen } from './src/screens/TrainsScreen';
import { HeliScreen } from './src/screens/HeliScreen';
import { HotelsScreen } from './src/screens/HotelsScreen';
import { MedicalScreen } from './src/screens/MedicalScreen';
import { CampusScreen } from './src/screens/CampusScreen';
import { HolidaysScreen } from './src/screens/HolidaysScreen';
import { PropertyScreen } from './src/screens/PropertyScreen';
import { PartnerScreen } from './src/screens/PartnerScreen';
import { AdminScreen } from './src/screens/AdminScreen';
import { CheckoutScreen } from './src/screens/CheckoutScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { MyTripsScreen } from './src/screens/MyTripsScreen';
import { SosScreen } from './src/screens/SosScreen';

export default function App() {
  const [route, setRoute] = useState({ name: 'home', serviceType: 'bus', optionId: 'bus_1', quantity: 1 });
  const [user, setUser] = useState(null);

  const goHome = () => setRoute({ name: 'home', serviceType: 'bus', optionId: 'bus_1', quantity: 1 });
  const goCheckout = (serviceType = 'bus', optionId = 'bus_1', quantity = 1) =>
    setRoute({ name: 'checkout', serviceType, optionId, quantity });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Text style={styles.brand}>⚡ Dehradun Junction</Text>
        <TouchableOpacity onPress={() => setRoute({ ...route, name: 'login' })}>
          <Text style={styles.authBtn}>{user ? `👤 ${user.name}` : '🔐 Login'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        {route.name === 'home' && (
          <HomeScreen
            onOpenLob={(lob) => setRoute({ ...route, name: lob.id })}
            onOpenCheckout={() => goCheckout('bus', 'bus_1', 1)}
            onOpenPartner={() => setRoute({ ...route, name: 'partner' })}
            onOpenAdmin={() => setRoute({ ...route, name: 'admin' })}
          />
        )}
        {route.name === 'login' && (
          <LoginScreen onLoggedIn={(u) => { setUser(u); goHome(); }} onBack={goHome} />
        )}
        {route.name === 'cabs' && <CabsScreen onBack={goHome} />}
        {route.name === 'buses' && <BusesScreen onProceedCheckout={goCheckout} onBack={goHome} />}
        {route.name === 'trains' && <TrainsScreen onProceedCheckout={goCheckout} onBack={goHome} />}
        {route.name === 'heli' && <HeliScreen onProceedCheckout={goCheckout} onBack={goHome} />}
        {route.name === 'hotels' && <HotelsScreen onProceedCheckout={goCheckout} onBack={goHome} />}
        {route.name === 'medical' && <MedicalScreen onBack={goHome} />}
        {route.name === 'campus' && <CampusScreen onBack={goHome} />}
        {route.name === 'holidays' && <HolidaysScreen onBack={goHome} />}
        {route.name === 'property' && <PropertyScreen onBack={goHome} />}
        {route.name === 'partner' && <PartnerScreen onBack={goHome} />}
        {route.name === 'admin' && <AdminScreen onBack={goHome} />}
        {route.name === 'checkout' && (
          <CheckoutScreen
            serviceType={route.serviceType}
            optionId={route.optionId}
            quantity={route.quantity}
            onBack={goHome}
          />
        )}
        {route.name === 'trips' && <MyTripsScreen onBack={goHome} />}
        {route.name === 'sos' && <SosScreen onBack={goHome} />}
      </View>

      <View style={styles.dock}>
        <TouchableOpacity onPress={goHome}><Text style={styles.dockText}>🏠 Home</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setRoute({ ...route, name: 'trips' })}><Text style={styles.dockText}>🎫 Bookings</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => goCheckout('bus', 'bus_1', 1)}><Text style={styles.dockText}>🧭 Book</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setRoute({ ...route, name: 'sos' })}><Text style={styles.dockText}>🆘 SOS</Text></TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f4f7fb' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#e2e8f0' },
  brand: { fontWeight: '800', fontSize: 16, color: '#0f172a' },
  authBtn: { fontWeight: '700', color: '#008cff', fontSize: 13 },
  body: { flex: 1 },
  dock: { flexDirection: 'row', justifyContent: 'space-around', padding: 12, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#e2e8f0' },
  dockText: { fontWeight: '700', color: '#0f172a', fontSize: 12 }
});
