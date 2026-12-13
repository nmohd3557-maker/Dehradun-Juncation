const DEHRADUN_RADIUS_KM = null;

const LOB_REGISTRY = [
  { id: 'cabs', label: 'Cabs & Share', hindi: 'कैब / शेयर', icon: '🚕', route: '/cabs', service: 'mobility-service' },
  { id: 'buses', label: 'Buses', hindi: 'बसें', icon: '🚌', route: '/buses', service: 'travel-supply-service' },
  { id: 'trains', label: 'Trains', hindi: 'ट्रेन', icon: '🚆', route: '/trains', service: 'travel-supply-service' },
  { id: 'heli', label: 'Char Dham Heli', hindi: 'हेलीकॉप्टर', icon: '🚁', route: '/heli', service: 'travel-supply-service' },
  { id: 'hotels', label: 'Hotels & Stays', hindi: 'होटल', icon: '🏨', route: '/hotels', service: 'travel-supply-service' },
  { id: 'holidays', label: 'Explore Hub', hindi: 'घूमने की जगह', icon: '🏔️', route: '/holidays', service: 'city-verticals-service' },
  { id: 'medical', label: 'Medical Care', hindi: 'मेडिकल', icon: '🏥', route: '/medical', service: 'city-verticals-service' },
  { id: 'campus', label: 'Student Hub', hindi: 'कॉलेज / PG', icon: '🎓', route: '/campus', service: 'city-verticals-service' },
  { id: 'property', label: 'Property', hindi: 'प्रॉपर्टी', icon: '🏢', route: '/property', service: 'city-verticals-service' }
];

const MICROSERVICES = [
  { name: 'api-gateway', role: 'BFF Router, Rate Limiter, Auth Middleware, SSE Hub & Static Server' },
  { name: 'auth-wallet-service', role: 'Users, OTP/HMAC Auth, Wallet Ledger & Promos' },
  { name: 'mobility-service', role: 'Local Cabs, Driver Fleet, Dijkstra MapEngine, Pricing & BlaBla Carpool' },
  { name: 'travel-supply-service', role: 'Volvo Bus SeatMap, Train Halts, DGCA Heli Manifest & Hotels' },
  { name: 'city-verticals-service', role: 'Medical, Student/Campus, Dehradun Explore & Real Estate' },
  { name: 'booking-payment-service', role: 'Checkout, Idempotent Payment Intents, Refunds & Admin Ops' }
];

module.exports = { DEHRADUN_RADIUS_KM, LOB_REGISTRY, MICROSERVICES };
