const HOURLY_STAYS_AND_LOCKERS = [
  { id: 'trv_hr_3', name: '3-Hr Fresh-Up AC Transit Pod (Near DDN Railway Stn)', badge: 'Short Layover', price: 449, details: 'Attached Bath, Towel, High-Speed WiFi & Luggage Stand (200m from Gate 1)' },
  { id: 'trv_hr_6', name: '6-Hr Day-Use Room near ISBT Dehradun', badge: 'Family Friendly', price: 699, details: 'Double Bed AC Room • Flexible 24x7 Check-in while waiting for Bus' },
  { id: 'trv_hr_9', name: '9-Hr Jolly Grant Airport Transit Suite', badge: 'Flight Layover', price: 999, details: 'Quiet AC Room 5 min from Airport Gate + Free Morning Tea' },
  { id: 'trv_cloak', name: '24-Hr Smart Bag & Helmet Cloakroom Locker', badge: 'Hands-Free Roam', price: 149, details: 'CCTV-guarded Locker @ Clock Tower / Railway Junction for 2 Suitcases' }
];

const OUTSTATION_TEMPO_CABS = [
  { id: 'trv_cab_8hr', name: '8 Hr / 80 km Dehradun Sightseeing AC Sedan', badge: 'Local Full Day', price: 1899, specs: 'Dzire / Amaze • Covers FRI, Robber’s Cave, Sahastradhara, Buddha Temple' },
  { id: 'trv_cab_innova', name: 'Toyota Innova Crysta Hill Spec (1 Day / 150 km)', badge: 'Family Comfort', price: 3299, specs: '6+1 Captain Seats • Mussoorie, Dhanaulti, Rishikesh or Haridwar' },
  { id: 'trv_cab_tempo12', name: '12-Seater Pushback AC Tempo Traveller (1 Day)', badge: 'Group Travel', price: 4999, specs: 'Luggage Carrier + Music System • Best for College/Corporate Outings' },
  { id: 'trv_cab_tempo17', name: '17-Seater Luxury Tempo Traveller (Yatra Spec)', badge: 'Char Dham Ready', price: 6499, specs: 'Hill Permit Included • Driver Allowance Extra beyond 250 km' }
];

const HOLIDAY_PACKAGES = [
  { id: 'trv_pkg_muss', name: '2N / 3D Mussoorie & Dhanaulti Scenic Combo', badge: 'Most Popular', price: 6999, includes: 'Hotel Stay + Breakfast + AC Sedan Transfers + Kempty & Lal Tibba Tour' },
  { id: 'trv_pkg_rishi', name: '1N / 2D Rishikesh Rafting & Riverside Camp Pack', badge: 'Adventure Deal', price: 3499, includes: '16km Ganga Rafting + Shivpuri Swiss Tent + Bonfire + 3 Meals + Cab Drop' },
  { id: 'trv_pkg_chak', name: '2N / 3D Chakrata Tiger Falls & Cedar Stay', badge: 'Hidden Gem', price: 4899, includes: 'Deodar Wooden Cabin + Guided Waterfall Trek + Pahadi Dinner + Pick/Drop' },
  { id: 'trv_pkg_dham', name: '4N / 5D Kedarnath–Badrinath Express Yatra Pack', badge: 'Pilgrim Special', price: 14500, includes: 'Innova Transfer + Guptkashi/Joshimath Stays + Registration Assistance' }
];

const ISBT_PLATFORM_BAYS = [
  { corridor: 'Delhi ISBT (Kashmere Gate) • Volvo / AC Janrath', bay: 'Platform Bays 1 – 3', timing: 'Every 20–30 mins (24x7) • 5.5–6.5 hrs' },
  { corridor: 'Chandigarh, Ambala & Shimla Buses', bay: 'Platform Bays 4 – 6', timing: '4:30 AM – 10:30 PM • Every 40 mins' },
  { corridor: 'Haldwani, Nainital & Kumaon Volvo/UTC', bay: 'Platform Bays 7 – 9', timing: 'Morning 6 AM, 8 AM & Night 9–10:30 PM' },
  { corridor: 'Haridwar, Rishikesh & Roorkee Shuttles', bay: 'Platform Bays 10 – 12', timing: 'Every 10 mins (5:00 AM – 11:00 PM)' },
  { corridor: 'Mussoorie, Tehri & Uttarkashi Hill Buses', bay: 'Hills Bay Gate (Beside Railway Stn / ISBT)', timing: '5:30 AM – 7:00 PM (Mussoorie every 30 min from Rly Stn)' }
];

const STATION_AIRPORT_GUIDE = {
  railway: [
    'Dehradun Railway Station (DDN) has 4 Platforms; Main Exit Gate 1 opens directly to Taxi, Vikram & Mussoorie Bus Stand.',
    'Wait-room & Retiring Room on PF 1 Mezzanine; Pre-paid Auto Counter outside Main Porch.',
    'For UPES/FRI/ISBT: cross the main road outside Gate 1 to catch shared Blue Vikram (₹20–₹30).'
  ],
  airport: [
    'Jolly Grant Airport (DED) is 26 km (~45 min) from Clock Tower and 20 km (~30 min) from Rishikesh.',
    'Report 90 mins before domestic flight; 20 mins free pickup drop zone outside Arrival Terminal.',
    'Use Fixed-Fare Airport Express Cab (₹699 City / ₹549 Rishikesh) to avoid late-night surge.'
  ]
};

const HELI_AND_WEATHER_POLICY = [
  { title: 'Char Dham Helicopter 5 kg Baggage Rule', desc: 'Max 5 kg soft duffle bag per passenger allowed (strictly no hard-shell trolley suitcases on mountain choppers).' },
  { title: 'Bad Weather / Fog 100% Heli Refund', desc: 'If Kedarnath/Sahastradhara sortie cancels due to mountain weather/DGCA hold, 100% ticket value refunds to Wallet/UPI in 24 hrs.' },
  { title: 'Free Reschedule for Landslide / Road Closure', desc: 'Outstation Cabs, Holiday Combos & Camps offer zero-penalty date reschedule during IMD Uttarakhand Red/Orange Alerts.' },
  { title: 'Hotels & Hourly Transit Free Cancel Window', desc: 'Full instant refund on Wallet cancellations done at least 4 hours prior to check-in slot.' }
];

const WORKATION_AND_PET_STAYS = [
  { id: 'trv_wrk_rajpur', name: 'Old Rajpur Pine Studio (7-Day Workation)', badge: '300 Mbps Fiber + UPS', price: 7999, details: 'Mountain balcony, Ergonomic study desk, Power backup & Kitchenette (Jakhan / Rajpur)' },
  { id: 'trv_wrk_landour', name: 'Landour / Mussoorie Pet-Friendly Heritage Cottage', badge: '🐾 Pet Friendly', price: 3499, details: 'Fenced lawn for pets, Room heater included, 1.5 hr drive from Dehradun Junction' },
  { id: 'trv_wrk_tapovan', name: 'Tapovan Ganga View Co-Work Pod (7 Days)', badge: 'Remote Nomad Pick', price: 5999, details: 'Dual ISP Fiber, River Café breakfast & Yoga deck access in Rishikesh' }
];

const TRAIN_SEAT_AND_QUOTA_GUIDE = {
  classes: [
    { code: 'EC / Executive', info: 'Vande Bharat & Shatabdi Express • Revolving wide seats + Hot Meal • DDN ↔ New Delhi (4h 45m)' },
    { code: 'CC / AC Chair Car', info: 'Budget AC daytime travel (Shatabdi, Jan Shatabdi) • Best booked 5+ days early on weekends' },
    { code: '3AC / 2AC Night', info: 'Mussoorie Express / Nanda Devi AC • Arrives early morning at Dehradun PF 1–2' }
  ],
  quotasAndTatkal: [
    'Tatkal Booking Window: Opens 10:00 AM daily for AC classes (EC/CC/3A/2A) and 11:00 AM for Non-AC Sleeper.',
    'Senior Citizen (45+ Women / 60+ Men): Auto-preference for Lower Berth under SS Quota on overnight trains.',
    'Station Tips: Dehradun (DDN) terminal has shorter coach lines at Gate 1; book Cab 10 min before arrival.'
  ]
};

const GROUP_CHARTER_FLEET = [
  { id: 'trv_grp_mini27', name: '27-Seater AC Pushback Mini Coach (1 Day)', badge: 'College / Office Tour', price: 8500, specs: 'Microphone, Luggage Bay & Experienced Hill Driver (Haridwar/Rishikesh/Mussoorie)' },
  { id: 'trv_grp_volvo45', name: '45-Seater Luxury Volvo / BharatBenz Charter', badge: 'Wedding Barat / Large Group', price: 14999, specs: 'Air Suspension, Recliner Seats & USB Charging • All-Uttarakhand Permit Ready' },
  { id: 'trv_grp_wedding5', name: '5-Sedan Wedding Guest Shuttle Convoy (12 Hrs)', badge: 'Shaadi VIP Fleet', price: 9999, specs: '5 Matching White Sedans for Hotel ↔ Banquet / Airport Guest Transfers in Dehradun' }
];

const HIGHWAY_TOLLS_AND_DHABAS = {
  fastagSummary: 'Dehradun → Delhi via Mohand Elevated Expressway & Meerut NE-3: Total ~₹485 one-way FASTag',
  checkpoints: [
    { stop: 'Daat Kali / Mohand Elevated Corridor (Doon Exit)', info: 'Signal-free wildlife elevated bridge • Beware of winter fog Nov–Feb (11 PM – 7 AM)' },
    { stop: 'Lacchiwala Toll Plaza (Rishikesh/Airport Rd)', info: 'Approx ₹110 Car/Jeep • FASTag Lane 1 & 2 fastest for cabs' },
    { stop: 'Chhutmalpur & Roorkee Bypass (NH-344 / NH-334)', info: 'Top Stopovers: Midway Resort Roorkee & Cheetal Grand Khatauli (Clean Washrooms + EV Chargers)' }
  ]
};

const STAY_FILTERS_CATALOG = [
  { tag: 'Couple Local-ID Friendly', desc: 'Astley Hall, Ballupur & Rajpur Rd Boutique Hotels accept Dehradun/Haridwar Local Govt. ID smoothly (18+ Valid Aadhaar/DL).' },
  { tag: 'Winter Room Heater & 24x7 Geyser', desc: 'Essential from Nov to March in Mussoorie & Jakhan — confirm Oil-Heater inclusion before check-in.' },
  { tag: 'Family 4–6 Bed Connecting Suites', desc: 'Available near Clock Tower, Sahastradhara Rd & Haridwar Bypass for Yatra & Admission families.' }
];

const TRAVELLER_REWARD_PASSES = [
  { id: 'trv_pass_silver', name: 'Doon Frequent Traveller Silver Pass (90 Days)', badge: '5% Instant Cashback', price: 299, perks: 'Zero Convenience Fee on Bus/Train/Hotel + 5% Wallet Back up to ₹1,500' },
  { id: 'trv_pass_gold', name: 'Uttarakhand Family Gold Club (180 Days)', badge: 'VIP Priority + 8% Back', price: 699, perks: 'Priority Airport Express Pickup + Free Early Check-in Request + 8% Travel Rewards' }
];

module.exports = {
  HOURLY_STAYS_AND_LOCKERS,
  OUTSTATION_TEMPO_CABS,
  HOLIDAY_PACKAGES,
  ISBT_PLATFORM_BAYS,
  STATION_AIRPORT_GUIDE,
  HELI_AND_WEATHER_POLICY,
  WORKATION_AND_PET_STAYS,
  TRAIN_SEAT_AND_QUOTA_GUIDE,
  GROUP_CHARTER_FLEET,
  HIGHWAY_TOLLS_AND_DHABAS,
  STAY_FILTERS_CATALOG,
  TRAVELLER_REWARD_PASSES
};
