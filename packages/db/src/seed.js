const { NODES, computeRoute } = require('../../../services/mobility-service/src/mapEngine');
const { calculateFare, estimateCarpoolMetrics } = require('../../../services/mobility-service/src/pricingEngine');
const { DEHRADUN_PROPERTIES } = require('../../../services/city-verticals-service/src/propertyCatalog');

function createSeedData() {
  const now = Date.now();
  const riderId = 'usr_rahul';
  const humanDriverId = 'drv_vikram';

  const pastRoute1 = computeRoute('n_connaught', 'n_airport');
  const pastFare1 = calculateFare('sedan', pastRoute1.distanceKm, { surgeMultiplier: 1 }, 'n_connaught', null, false);

  const pastRoute2 = computeRoute('n_west_res', 'n_tech_hub');
  const pastFare2 = calculateFare('auto', pastRoute2.distanceKm, { surgeMultiplier: 1 }, 'n_west_res', null, false);

  return {
    users: [
      {
        id: riderId, name: 'Rahul Sharma', phone: '9876543210', email: 'rahul.sharma@dehradunjunction.local',
        role: 'rider', rating: 4.92, totalRides: 14, walletBalance: 1500,
        emergencyContact: { name: 'Priya Sharma', phone: '9876543299' },
        savedPlaces: [
          { id: 'sp_station', label: 'Dehradun Junction', icon: '🚆', nodeId: 'n_station', name: NODES.n_station.name, area: NODES.n_station.area },
          { id: 'sp_home', label: 'Home', icon: '🏠', nodeId: 'n_west_res', name: NODES.n_west_res.name, area: NODES.n_west_res.area },
          { id: 'sp_work', label: 'Work', icon: '💼', nodeId: 'n_tech_hub', name: NODES.n_tech_hub.name, area: NODES.n_tech_hub.area },
          { id: 'sp_airport', label: 'Airport', icon: '✈️', nodeId: 'n_airport', name: NODES.n_airport.name, area: NODES.n_airport.area }
        ],
        savedWishlist: [
          { id: 'fav_seed_1', kind: 'place', itemId: 'p_mussoorie', title: 'Mussoorie (Queen of Hills)', subtitle: '35 km • 1.5 hr scenic drive', savedAt: new Date(now - 86400000).toISOString() },
          { id: 'fav_seed_2', kind: 'hospital', itemId: 'hosp_max', title: 'Max Super Speciality Hospital', subtitle: 'Mussoorie Road • 24x7 Emergency', savedAt: new Date(now - 43200000).toISOString() }
        ],
        medicalLocker: {
          bloodGroup: 'B+',
          allergies: 'Penicillin (Mild)',
          chronicConditions: 'None',
          ongoingMeds: 'Vitamin D3 Weekly',
          ayushmanId: 'UK-DDN-7741-9021',
          records: [
            { id: 'rec_seed_1', title: 'Annual CBC + Lipid Profile (Normal)', date: new Date(now - 86400000 * 10).toISOString().slice(0, 10), hospital: 'Max Lab Dehradun' }
          ]
        },
        gstProfile: {
          companyName: 'Shivalik Digital Solutions Pvt Ltd',
          gstin: '05AAACS1234F1Z5',
          billingEmail: 'accounts@dehradunjunction.local',
          billingAddress: 'IT Park Sahastradhara Road, Dehradun, Uttarakhand 248001'
        },
        createdAt: new Date(now - 86400000 * 15).toISOString()
      }
    ],
    drivers: [
      {
        id: humanDriverId, name: 'Vikram Singh', phone: '9876500001', vehicleType: 'sedan',
        vehicleModel: 'Maruti Dzire VXi', vehicleNumber: 'UK 07 TA 4821', vehicleColor: 'Pearl White',
        rating: 4.91, totalTrips: 428, online: true, status: 'idle',
        nodeId: 'n_connaught', x: NODES.n_connaught.x, y: NODES.n_connaught.y, heading: 0,
        earningsToday: 1420, totalEarnings: 184600, tripsToday: 6, acceptanceRate: 96,
        isBot: false, acceptAllCategories: true, currentRideId: null
      },
      { id: 'drv_bot_1', name: 'Ramesh Kumar', phone: '9811001001', vehicleType: 'auto', vehicleModel: 'Bajaj RE Compact', vehicleNumber: 'UK 07 RA 7742', vehicleColor: 'Yellow-Green', rating: 4.82, totalTrips: 1120, online: true, status: 'idle', nodeId: 'n_mall', x: NODES.n_mall.x, y: NODES.n_mall.y, heading: 0.4, earningsToday: 780, totalEarnings: 92400, tripsToday: 9, acceptanceRate: 94, isBot: true, currentRideId: null },
      { id: 'drv_bot_2', name: 'Aakash Verma', phone: '9811001002', vehicleType: 'bike', vehicleModel: 'Honda Shine 125', vehicleNumber: 'UK 07 SE 9015', vehicleColor: 'Matte Black', rating: 4.88, totalTrips: 645, online: true, status: 'idle', nodeId: 'n_tech_hub', x: NODES.n_tech_hub.x, y: NODES.n_tech_hub.y, heading: 1.2, earningsToday: 540, totalEarnings: 48200, tripsToday: 11, acceptanceRate: 98, isBot: true, currentRideId: null },
      { id: 'drv_bot_3', name: 'Suresh Yadav', phone: '9811001003', vehicleType: 'mini', vehicleModel: 'Hyundai Grand i10', vehicleNumber: 'UK 07 CA 3319', vehicleColor: 'Silver', rating: 4.79, totalTrips: 890, online: true, status: 'idle', nodeId: 'n_hospital', x: NODES.n_hospital.x, y: NODES.n_hospital.y, heading: -0.7, earningsToday: 1150, totalEarnings: 142000, tripsToday: 7, acceptanceRate: 92, isBot: true, currentRideId: null },
      { id: 'drv_bot_4', name: 'Imran Khan', phone: '9811001004', vehicleType: 'sedan', vehicleModel: 'Honda Amaze VX', vehicleNumber: 'UK 07 ZB 6520', vehicleColor: 'Metallic Grey', rating: 4.95, totalTrips: 1340, online: true, status: 'idle', nodeId: 'n_airport', x: NODES.n_airport.x, y: NODES.n_airport.y, heading: 0.2, earningsToday: 1860, totalEarnings: 245000, tripsToday: 5, acceptanceRate: 97, isBot: true, currentRideId: null },
      { id: 'drv_bot_5', name: 'Deepak Negi', phone: '9811001005', vehicleType: 'suv', vehicleModel: 'Toyota Innova Crysta', vehicleNumber: 'UK 07 YC 1108', vehicleColor: 'Super White', rating: 4.94, totalTrips: 760, online: true, status: 'idle', nodeId: 'n_station', x: NODES.n_station.x, y: NODES.n_station.y, heading: 2.1, earningsToday: 2450, totalEarnings: 318000, tripsToday: 5, acceptanceRate: 95, isBot: true, currentRideId: null },
      { id: 'drv_bot_6', name: 'Manoj Tiwari', phone: '9811001006', vehicleType: 'ev', vehicleModel: 'Tata Tigor EV', vehicleNumber: 'UK 07 EV 2048', vehicleColor: 'Teal Blue', rating: 4.96, totalTrips: 520, online: true, status: 'idle', nodeId: 'n_sector18', x: NODES.n_sector18.x, y: NODES.n_sector18.y, heading: -1.5, earningsToday: 1310, totalEarnings: 109000, tripsToday: 6, acceptanceRate: 99, isBot: true, currentRideId: null },
      { id: 'drv_bot_7', name: 'Harpreet Gill', phone: '9811001007', vehicleType: 'mini', vehicleModel: 'Maruti Swift VXi', vehicleNumber: 'UK 07 AB 5590', vehicleColor: 'Arctic White', rating: 4.84, totalTrips: 612, online: true, status: 'idle', nodeId: 'n_west_res', x: NODES.n_west_res.x, y: NODES.n_west_res.y, heading: 0.9, earningsToday: 920, totalEarnings: 112000, tripsToday: 6, acceptanceRate: 93, isBot: true, currentRideId: null },
      { id: 'drv_bot_8', name: 'Santosh Pal', phone: '9811001008', vehicleType: 'auto', vehicleModel: 'Piaggio Ape City', vehicleNumber: 'UK 07 RC 4109', vehicleColor: 'Yellow-Green', rating: 4.76, totalTrips: 1480, online: true, status: 'idle', nodeId: 'n_civic', x: NODES.n_civic.x, y: NODES.n_civic.y, heading: 3.1, earningsToday: 690, totalEarnings: 88000, tripsToday: 8, acceptanceRate: 91, isBot: true, currentRideId: null },
      { id: 'drv_bot_9', name: 'Nitin Joshi', phone: '9811001009', vehicleType: 'bike', vehicleModel: 'TVS Raider 125', vehicleNumber: 'UK 07 SK 8821', vehicleColor: 'Fiery Red', rating: 4.90, totalTrips: 430, online: true, status: 'idle', nodeId: 'n_lotus_bp', x: NODES.n_lotus_bp.x, y: NODES.n_lotus_bp.y, heading: -2.2, earningsToday: 490, totalEarnings: 39000, tripsToday: 10, acceptanceRate: 96, isBot: true, currentRideId: null },
      { id: 'drv_bot_10', name: 'Arvind Patel', phone: '9811001010', vehicleType: 'ev', vehicleModel: 'MG ZS EV', vehicleNumber: 'UK 07 EV 8899', vehicleColor: 'Glacier White', rating: 4.97, totalTrips: 310, online: true, status: 'idle', nodeId: 'n_startup', x: NODES.n_startup.x, y: NODES.n_startup.y, heading: 1.8, earningsToday: 1580, totalEarnings: 98000, tripsToday: 5, acceptanceRate: 99, isBot: true, currentRideId: null }
    ],
    rides: [
      {
        id: 'ride_demo_1', riderId, riderName: 'Rahul Sharma', driverId: 'drv_bot_4',
        driverSnapshot: { name: 'Imran Khan', phone: '9811001004', vehicleType: 'sedan', vehicleModel: 'Honda Amaze VX', vehicleNumber: 'UK 07 ZB 6520', vehicleColor: 'Metallic Grey', rating: 4.95 },
        vehicleType: 'sedan', pickup: pastRoute1.pickup, stop: null, dropoff: pastRoute1.dropoff, routePoints: pastRoute1.points,
        distanceKm: pastRoute1.distanceKm, durationMin: pastFare1.durationMin, fareBreakdown: pastFare1,
        promoCode: null, discount: 0, finalFare: pastFare1.finalFare, tip: 20, paymentMethod: 'wallet', paymentStatus: 'paid',
        status: 'completed', otp: '4829', scheduledFor: null, progress: 1, rating: 5, review: 'Super smooth airport drop and clean AC cab!',
        tags: ['Clean Car', 'On Time', 'Polite'], chat: [],
        createdAt: new Date(now - 86400000 * 2).toISOString(), startedAt: new Date(now - 86400000 * 2 + 240000).toISOString(), completedAt: new Date(now - 86400000 * 2 + 1680000).toISOString()
      },
      {
        id: 'ride_demo_2', riderId, riderName: 'Rahul Sharma', driverId: 'drv_bot_1',
        driverSnapshot: { name: 'Ramesh Kumar', phone: '9811001001', vehicleType: 'auto', vehicleModel: 'Bajaj RE Compact', vehicleNumber: 'UK 07 RA 7742', vehicleColor: 'Yellow-Green', rating: 4.82 },
        vehicleType: 'auto', pickup: pastRoute2.pickup, stop: null, dropoff: pastRoute2.dropoff, routePoints: pastRoute2.points,
        distanceKm: pastRoute2.distanceKm, durationMin: pastFare2.durationMin, fareBreakdown: pastFare2,
        promoCode: 'OLA20', discount: 20, finalFare: Math.max(25, pastFare2.finalFare - 20), tip: 0, paymentMethod: 'upi', paymentStatus: 'paid',
        status: 'completed', otp: '7314', scheduledFor: null, progress: 1, rating: 4, review: 'Quick office commute.',
        tags: ['On Time'], chat: [],
        createdAt: new Date(now - 86400000).toISOString(), startedAt: new Date(now - 86400000 + 180000).toISOString(), completedAt: new Date(now - 86400000 + 960000).toISOString()
      }
    ],
    transactions: [
      { id: 'txn_seed_1', userId: riderId, type: 'credit', amount: 2000, description: 'Wallet Top-up via UPI', rideId: null, timestamp: new Date(now - 86400000 * 5).toISOString() },
      { id: 'txn_seed_2', userId: riderId, type: 'debit', amount: pastFare1.finalFare + 20, description: 'Ride payment & tip (#ride_demo_1)', rideId: 'ride_demo_1', timestamp: new Date(now - 86400000 * 2 + 1680000).toISOString() }
    ],
    promos: [
      { code: 'FIRST50', type: 'percent', value: 50, maxDiscount: 100, minFare: 60, active: true, description: '50% OFF up to ₹100 on your ride' },
      { code: 'OLA20',   type: 'flat',    value: 20, maxDiscount: 20,  minFare: 50, active: true, description: 'Flat ₹20 OFF on any ride above ₹50' },
      { code: 'SAVE30',  type: 'percent', value: 30, maxDiscount: 75,  minFare: 80, active: true, description: '30% OFF up to ₹75 on city rides' },
      { code: 'EVGREEN', type: 'flat',    value: 35, maxDiscount: 35,  minFare: 60, active: true, description: 'Flat ₹35 OFF for eco-friendly rides' },
      { code: 'MEGA100', type: 'flat',    value: 100, maxDiscount: 100, minFare: 250, active: true, description: 'Flat ₹100 OFF on Airport & long rides' }
    ],
    sosAlerts: [],
    carpools: [
      (() => {
        const m = estimateCarpoolMetrics('Dehradun Junction', 'Roorkee / IIT Roorkee', ['Haridwar (Har Ki Pauri)']);
        return {
          id: 'cp_seed_1', driverId: 'usr_arjun', driverName: 'Arjun Rawat', driverPhone: '9897011223',
          driverRating: 4.94, driverTrips: 64, driverVerified: true,
          driverBio: 'Daily Dehradun–Haridwar–IIT Roorkee commuter. Smooth highway driving & chilled AC.',
          from: 'Dehradun Junction', to: 'Roorkee / IIT Roorkee', stopovers: ['Jolly Grant Airport', 'Haridwar (Har Ki Pauri)'],
          date: new Date(now + 86400000).toISOString().slice(0, 10), departureTime: '07:00',
          distanceKm: m.distanceKm, durationMin: m.durationMin, routePoints: m.routePoints, pickup: m.pickup, dropoff: m.dropoff,
          totalSeats: 4, availableSeats: 2, pricePerSeat: 180,
          vehicleModel: 'Hyundai Creta SX', vehicleNumber: 'UK 07 DX 4490', vehicleColor: 'Phantom Black',
          instantBook: true, ladiesOnly: false, maxTwoInBack: true,
          preferences: { ac: true, music: true, smoking: false, pets: false, luggage: 'Large' },
          notes: 'Pickup from Dehradun Junction Main Gate 1. On-time departure!',
          status: 'open', progress: 0,
          passengers: [
            { bookingId: 'cpb_seed_1', userId: 'usr_neha', name: 'Neha Bisht', seats: 1, status: 'confirmed', rating: 4.9 },
            { bookingId: 'cpb_seed_2', userId: 'usr_kabir', name: 'Kabir Mehta', seats: 1, status: 'confirmed', rating: 4.8 }
          ],
          chat: [{ id: 'cpmsg_1', senderId: 'usr_arjun', senderName: 'Arjun Rawat', text: 'Welcome aboard! Please reach Gate 1 by 6:50 AM.', timestamp: new Date(now - 3600000).toISOString() }],
          createdAt: new Date(now - 7200000).toISOString()
        };
      })(),
      (() => {
        const m = estimateCarpoolMetrics('Dehradun Junction', 'Mussoorie Mall Road', ['Pacific Mall']);
        return {
          id: 'cp_seed_2', driverId: 'usr_simran', driverName: 'Simran Kaur', driverPhone: '9897022334',
          driverRating: 4.97, driverTrips: 39, driverVerified: true,
          driverBio: 'Weekend drive up to Mussoorie! Love scenic stops & playlists.',
          from: 'Dehradun Junction', to: 'Mussoorie Mall Road', stopovers: ['Clock Tower (Ghanta Ghar)', 'Pacific Mall'],
          date: new Date(now).toISOString().slice(0, 10), departureTime: '10:00',
          distanceKm: m.distanceKm, durationMin: m.durationMin, routePoints: m.routePoints, pickup: m.pickup, dropoff: m.dropoff,
          totalSeats: 3, availableSeats: 3, pricePerSeat: 140,
          vehicleModel: 'Tata Nexon XZ+', vehicleNumber: 'UK 07 EV 7102', vehicleColor: 'Daytona Grey',
          instantBook: true, ladiesOnly: false, maxTwoInBack: true,
          preferences: { ac: true, music: true, smoking: false, pets: true, luggage: 'Medium' },
          notes: 'Can pick up from Clock Tower or Pacific Mall too.',
          status: 'open', progress: 0, passengers: [], chat: [], createdAt: new Date(now - 5400000).toISOString()
        };
      })(),
      (() => {
        const m = estimateCarpoolMetrics('ISBT Dehradun', 'Rishikesh Tapovan', ['Jolly Grant Airport']);
        return {
          id: 'cp_seed_3', driverId: 'usr_rohit', driverName: 'Rohit Negi', driverPhone: '9897033445',
          driverRating: 4.86, driverTrips: 92, driverVerified: true,
          driverBio: 'Daily Rishikesh & Airport route. Punctual and safe.',
          from: 'ISBT Dehradun', to: 'Rishikesh Tapovan', stopovers: ['Rispana Bridge', 'Jolly Grant Airport'],
          date: new Date(now).toISOString().slice(0, 10), departureTime: '15:30',
          distanceKm: m.distanceKm, durationMin: m.durationMin, routePoints: m.routePoints, pickup: m.pickup, dropoff: m.dropoff,
          totalSeats: 4, availableSeats: 3, pricePerSeat: 130,
          vehicleModel: 'Maruti Ertiga VXi', vehicleNumber: 'UK 07 TA 5091', vehicleColor: 'Pearl White',
          instantBook: false, ladiesOnly: false, maxTwoInBack: false,
          preferences: { ac: true, music: false, smoking: false, pets: false, luggage: 'Large' },
          notes: 'Approval required — please mention your exact drop point.',
          status: 'open', progress: 0,
          passengers: [{ bookingId: 'cpb_seed_3', userId: 'usr_aman', name: 'Aman Joshi', seats: 1, status: 'confirmed', rating: 4.85 }],
          chat: [], createdAt: new Date(now - 4200000).toISOString()
        };
      })(),
      (() => {
        const m = estimateCarpoolMetrics('Dehradun Junction', 'Chakrata & Tiger Falls', ['FRI (Forest Research Inst.)', 'Paonta Sahib Gurudwara']);
        return {
          id: 'cp_seed_4', driverId: 'usr_priya', driverName: 'Priya Thapa', driverPhone: '9897044556',
          driverRating: 4.98, driverTrips: 48, driverVerified: true,
          driverBio: 'Ladies-only comfort weekend carpool to Chakrata & Tiger Falls via Vikas Nagar.',
          from: 'Dehradun Junction', to: 'Chakrata & Tiger Falls', stopovers: ['FRI (Forest Research Inst.)', 'Vikas Nagar'],
          date: new Date(now + 86400000).toISOString().slice(0, 10), departureTime: '08:00',
          distanceKm: m.distanceKm, durationMin: m.durationMin, routePoints: m.routePoints, pickup: m.pickup, dropoff: m.dropoff,
          totalSeats: 3, availableSeats: 2, pricePerSeat: 220,
          vehicleModel: 'Honda City ZX', vehicleNumber: 'UK 07 CB 2288', vehicleColor: 'Radiant Red',
          instantBook: true, ladiesOnly: true, maxTwoInBack: true,
          preferences: { ac: true, music: true, smoking: false, pets: false, luggage: 'Medium' },
          notes: 'Ladies-only safe ride. Max 2 in back seat for comfort.',
          status: 'open', progress: 0,
          passengers: [{ bookingId: 'cpb_seed_4', userId: 'usr_meera', name: 'Meera Verma', seats: 1, status: 'confirmed', rating: 5.0 }],
          chat: [], createdAt: new Date(now - 3000000).toISOString()
        };
      })(),
      (() => {
        const m = estimateCarpoolMetrics('Jolly Grant Airport', 'Clock Tower (Ghanta Ghar)', ['Rispana Bridge']);
        return {
          id: 'cp_seed_5', driverId: 'usr_vikram', driverName: 'Vikram Singh', driverPhone: '9876500001',
          driverRating: 4.91, driverTrips: 120, driverVerified: true,
          driverBio: 'Airport express shared ride into Dehradun city center.',
          from: 'Jolly Grant Airport', to: 'Clock Tower (Ghanta Ghar)', stopovers: ['Rispana Bridge', 'Dehradun Junction'],
          date: new Date(now).toISOString().slice(0, 10), departureTime: '18:00',
          distanceKm: m.distanceKm, durationMin: m.durationMin, routePoints: m.routePoints, pickup: m.pickup, dropoff: m.dropoff,
          totalSeats: 3, availableSeats: 3, pricePerSeat: 110,
          vehicleModel: 'Maruti Dzire VXi', vehicleNumber: 'UK 07 TA 4821', vehicleColor: 'Pearl White',
          instantBook: true, ladiesOnly: false, maxTwoInBack: true,
          preferences: { ac: true, music: true, smoking: false, pets: false, luggage: 'Large' },
          notes: 'Flight landing around 5:45 PM, leaving airport parking at 6:00 PM.',
          status: 'open', progress: 0, passengers: [], chat: [], createdAt: new Date(now - 1800000).toISOString()
        };
      })()
    ],
    carpoolBookings: [],
    disputes: [],
    driverPayouts: [],
    carpoolRequests: [
      {
        id: 'cpr_seed_1',
        userId: 'usr_neha',
        userName: 'Neha Bisht',
        from: 'Dehradun Junction',
        to: 'Jolly Grant Airport',
        date: new Date(now + 86400000).toISOString().slice(0, 10),
        time: '06:30',
        seats: 1,
        maxPrice: 130,
        ladiesPreferred: true,
        note: 'Morning Delhi flight, cabin bag only.',
        status: 'open',
        createdAt: new Date(now - 3600000).toISOString()
      },
      {
        id: 'cpr_seed_2',
        userId: 'usr_kabir',
        userName: 'Kabir Mehta',
        from: 'ISBT Dehradun',
        to: 'Haridwar (Har Ki Pauri)',
        date: new Date(now + 86400000).toISOString().slice(0, 10),
        time: '16:00',
        seats: 2,
        maxPrice: 180,
        ladiesPreferred: false,
        note: 'Need 2 seats for evening Ganga Aarti.',
        status: 'open',
        createdAt: new Date(now - 1800000).toISOString()
      }
    ],
    travelBookings: [],
    properties: DEHRADUN_PROPERTIES.map(p => ({ ...p })),
    propertyInquiries: [],
    cityOrders: [],
    paymentIntents: [],
    otpChallenges: {},
    studentApplications: [],
    studentRoommates: [
      {
        id: 'rm_seed_1',
        userId: 'usr_aman',
        userName: 'Aman Joshi',
        college: 'UPES Bidholi',
        belt: 'Bidholi / UPES',
        genderPref: 'Boys',
        budgetMonthly: 6500,
        habits: 'Non-smoker • Coding & Early sleeper',
        note: '2BHK semi-furnished flat near Pondha / Bidholi Rd, 1 room vacant.',
        status: 'open',
        createdAt: new Date(now - 86400000).toISOString()
      },
      {
        id: 'rm_seed_2',
        userId: 'usr_meera',
        userName: 'Meera Verma',
        college: 'Graphic Era (GEU)',
        belt: 'Clement Town / GEU',
        genderPref: 'Girls',
        budgetMonthly: 7000,
        habits: 'Veg • Quiet Study Environment',
        note: 'Need 1 female flatmate for twin room 300m from Bell Road Gate.',
        status: 'open',
        createdAt: new Date(now - 54000000).toISOString()
      },
      {
        id: 'rm_seed_3',
        userId: riderId,
        userName: 'Rahul Sharma',
        college: 'DIT University',
        belt: 'DIT / Rajpur',
        genderPref: 'Boys',
        budgetMonthly: 7500,
        habits: 'Wi-Fi + Balcony • Scooty parking needed',
        note: 'Looking to share 2BHK near Jakhan / Mussoorie Diversion.',
        status: 'open',
        createdAt: new Date(now - 21600000).toISOString()
      }
    ],
    disputes: [
      {
        id: 'dsp_seed_1',
        userId: riderId,
        userName: 'Rahul Sharma',
        category: 'lost_item',
        rideId: 'ride_demo_1',
        title: 'Left Sunglasses in Back Seat (Airport Drop)',
        description: 'Black Wayfarer case near rear left door pocket during Oct/Dec airport drop.',
        status: 'open',
        createdAt: new Date(now - 7200000).toISOString()
      }
    ],
    driverPayouts: [],
    partnerListings: [
      {
        id: 'ptl_seed_hotel',
        ownerId: 'usr_rahul',
        ownerName: 'Doon Valley Hospitality',
        contactPhone: '9876543210',
        category: 'hotel',
        categorySubtype: 'Hospital Stay',
        businessName: 'Shivalik Care Residency (Max Hospital Partner)',
        area: 'Mussoorie Rd, Malsi',
        nodeId: 'n_hospital',
        price: 1299,
        hourlyPrice: null,
        tokenAmount: null,
        deposit: null,
        unitsAvailable: 6,
        timingsOrRule: '24x7 Check-in • Kitchen Access',
        gstOrRegNo: '05AABCS1429B1Z1',
        amenities: ['Wi-Fi', 'Hot Water', 'Patient Lift'],
        description: 'Verified partner guest stay 350m from Max Super Speciality Hospital.',
        status: 'approved',
        verified: true,
        available: true,
        createdAt: new Date(now - 86400000).toISOString(),
        updatedAt: new Date(now - 86400000).toISOString()
      },
      {
        id: 'ptl_seed_pg',
        ownerId: 'usr_rahul',
        ownerName: 'Bidholi Student Stays',
        contactPhone: '9876543210',
        category: 'pg',
        categorySubtype: 'Boys',
        businessName: 'Himalayan Scholars Boys PG (Verified Partner)',
        area: 'Bidholi / UPES',
        nodeId: 'n_it_phase2',
        price: 7800,
        hourlyPrice: null,
        tokenAmount: 1000,
        deposit: null,
        unitsAvailable: 8,
        timingsOrRule: '3 Meals + Wi-Fi + Laundry Included',
        gstOrRegNo: 'UK07-PG-2026',
        amenities: ['Wi-Fi', '3 Meals', 'Power Backup'],
        description: 'Walking distance to UPES Bidholi campus with biometric gate.',
        status: 'approved',
        verified: true,
        available: true,
        createdAt: new Date(now - 43200000).toISOString(),
        updatedAt: new Date(now - 43200000).toISOString()
      }
    ],
    priceAlerts: [
      { id: 'alt_seed_1', userId: riderId, alertType: 'cab_surge', routeLabel: 'Dehradun Junction → Jolly Grant Airport', targetPrice: 450, active: true, createdAt: new Date(now - 3600000).toISOString() }
    ],
    settings: {
      surgeMultiplier: 1.0,
      surgeZones: ['n_airport', 'n_station'],
      autoBotDriver: true,
      cityName: 'Dehradun Junction (Local)'
    }
  };
}

module.exports = { createSeedData };
