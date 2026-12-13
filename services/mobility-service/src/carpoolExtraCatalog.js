const CARPOOL_CORRIDORS = [
  {
    id: 'cor_muss',
    route: 'Dehradun ↔ Mussoorie Mall Road',
    distance: '35 km • ~1h 15m',
    avgFare: '₹120 – ₹160',
    boardingHubs: 'Clock Tower, Pacific Mall Jakhan, Kuthal Gate, Picture Palace / Library',
    from: 'Dehradun Junction',
    to: 'Mussoorie Mall Road'
  },
  {
    id: 'cor_hw_rk',
    route: 'Dehradun ↔ Haridwar / IIT Roorkee',
    distance: '54–72 km • ~1h 25m',
    avgFare: '₹150 – ₹210',
    boardingHubs: 'ISBT Dehradun, Rispana Pul, Har Ki Pauri, Roorkee Civil Lines',
    from: 'Dehradun Junction',
    to: 'Roorkee / IIT Roorkee'
  },
  {
    id: 'cor_rishi',
    route: 'Dehradun ↔ Rishikesh / AIIMS / Tapovan',
    distance: '45 km • ~1h 05m',
    avgFare: '₹120 – ₹170',
    boardingHubs: 'Railway Station Gate 1, Lacchiwala, AIIMS Gate, Tapovan Chowk',
    from: 'Dehradun Junction',
    to: 'Rishikesh Tapovan'
  },
  {
    id: 'cor_air',
    route: 'Dehradun ↔ Jolly Grant Airport (DED)',
    distance: '26 km • ~45m',
    avgFare: '₹95 – ₹130',
    boardingHubs: 'Clock Tower, Rispana Bridge, Doiwala, DED Arrival Zone',
    from: 'Jolly Grant Airport',
    to: 'Clock Tower (Ghanta Ghar)'
  },
  {
    id: 'cor_chak',
    route: 'Dehradun ↔ Chakrata / Tiger Falls',
    distance: '88 km • ~2h 45m',
    avgFare: '₹200 – ₹260',
    boardingHubs: 'FRI Main Gate, Prem Nagar, Vikas Nagar, Kalsi Bridge',
    from: 'Dehradun Junction',
    to: 'Chakrata & Tiger Falls'
  }
];

const RECURRING_POOLS = [
  { id: 'rec_itpark', title: 'Clock Tower → IT Park Sahastradhara', schedule: 'Mon–Fri • 9:00 AM & 6:15 PM', seats: '2–3 Regular Seats', fare: '₹45/trip', tags: ['AC Sedan', 'IT Commuters'] },
  { id: 'rec_upes', title: 'Ballupur Chowk → UPES Bidholi Campus', schedule: 'Mon–Sat • 8:15 AM & 5:00 PM', seats: '3 Student Seats', fare: '₹55/trip', tags: ['Verified Student ID', 'Petrol Split'] },
  { id: 'rec_geu', title: 'ISBT / Patel Nagar → Graphic Era Bell Rd', schedule: 'Mon–Sat • 8:30 AM & 4:30 PM', seats: '2–3 Seats', fare: '₹40/trip', tags: ['Instant Match', 'Zero Surge'] },
  { id: 'rec_dit', title: 'Parade Ground → DIT / Mussoorie Rd', schedule: 'Mon–Fri • 8:45 AM & 5:15 PM', seats: '3 Seats', fare: '₹50/trip', tags: ['AC SUV', 'Fixed Stop'] }
];

const CARPOOL_RULES = [
  { title: '🪑 Max 2 Passengers in Back Seat', desc: 'BlaBlaCar-style Dehradun comfort norm: host seats maximum 2 adults in rear row for mountain curves & highways.' },
  { title: '🧳 Baggage Size Classification', desc: 'Small = Backpack only | Medium = 1 Cabin Bag + Backpack | Large = 1 Full Check-in Trolley in boot.' },
  { title: '⏱️ 15-Minute Pickup Grace Window', desc: 'Reach pickup gate 10 mins early. Drivers wait up to 15 mins; share live ETA via built-in Trip Chat.' },
  { title: '💳 Instant Wallet Cancel & Refund', desc: 'Cancel >= 2 hours before departure for 100% seat refund back to Dehradun Junction Wallet.' }
];

module.exports = {
  CARPOOL_CORRIDORS,
  RECURRING_POOLS,
  CARPOOL_RULES
};
