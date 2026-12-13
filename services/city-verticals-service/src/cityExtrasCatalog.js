const PARCEL_OPTIONS = [
  {
    id: 'prc_bike',
    name: 'Bike Express Parcel (<= 5 kg)',
    badge: '35-45 min City',
    eta: 'Pickup in 8 min',
    price: 69,
    maxWeight: '5 kg (Envelope / Tiffin / Meds)',
    bestFor: 'College files, urgent medicines, house keys & Rajpur Rd/Clock Tower drops'
  },
  {
    id: 'prc_auto',
    name: 'Vikram / Auto Cargo (<= 35 kg)',
    badge: 'Same-Day Dehradun',
    eta: 'Pickup in 12 min',
    price: 179,
    maxWeight: '35 kg (Suitcase / Cartons / Inverter)',
    bestFor: 'ISBT luggage, PG boxes, Bidholi/Prem Nagar student parcel runs'
  },
  {
    id: 'prc_van_150',
    name: 'Hill Mini-Van Intercity Parcel (<= 250 kg)',
    badge: 'Intercity Express',
    eta: 'Scheduled 2 hr Window',
    price: 699,
    maxWeight: '250 kg (Commercial / Resort Supply)',
    bestFor: 'Dehradun <-> Mussoorie, Rishikesh, Haridwar & Roorkee verified door delivery'
  }
];

const ROAD_WEATHER_ALERTS = [
  {
    id: 'rw_mussoorie',
    corridor: 'Dehradun - Rajpur - Mussoorie (NH-707A)',
    weather: '14 C • Evening Mist & Light Drizzle',
    status: 'CAUTION',
    delayMin: '20-30 min (Weekend Mall Rd)',
    advisory: 'After 5 PM use low-beam fog lights near Galogi Dhar & Kincraig.'
  },
  {
    id: 'rw_rishikesh',
    corridor: 'Dehradun - Lachhiwala - Rishikesh / Haridwar',
    weather: '22 C • Clear Highway Visibility',
    status: 'CLEAR',
    delayMin: 'Normal (45-55 min)',
    advisory: 'Elephant crossing zone near Motichur/Lachhiwala — maintain 50 km/h speed.'
  },
  {
    id: 'rw_chakrata',
    corridor: 'Vikasnagar - Kalsi - Chakrata Hill Rd',
    weather: '11 C • Sharp Hairpin Bends',
    status: 'HILL SPEC',
    delayMin: '2.5 - 3 hrs Drive',
    advisory: 'Prefer experienced hill driver & daylight climb before 3 PM.'
  },
  {
    id: 'rw_chardham',
    corridor: 'Rishikesh - Devprayag - Rudraprayag (NH-7)',
    weather: '12 C • High-Altitude Wind Alerts',
    status: 'CHECK PASS',
    delayMin: 'Check Gate Closing @ 8 PM',
    advisory: 'Yatra gate closes at dusk; carry rain shell & biometric registration QR.'
  }
];

const EVENTS_CALENDAR = [
  {
    id: 'evt_jhanda',
    name: 'Shri Guru Ram Rai Jhanda Mela',
    location: 'Darbar Sahib, Jhanda Bazaar',
    schedule: 'Holi + 5 Days • Annual Morning Procession',
    impact: 'Heavy pedestrian crowd around Saharanpur Chowk & Clock Tower',
    tip: 'Walk 400m from Railway Station Gate 2 or use Vikram Route 3.'
  },
  {
    id: 'evt_ima',
    name: 'IMA Passing Out Parade (POP)',
    location: 'Chetwode Building, Prem Nagar (NH-72)',
    schedule: 'June & December (2nd Saturday, 6:00 AM - 12:30 PM)',
    impact: 'Ballupur-Prem Nagar Chakrata Rd diversions; passes checked at Panditwari',
    tip: 'Use GMS Road - Shimla Bypass for Sudhowala / UPES commuters.'
  },
  {
    id: 'evt_virasat',
    name: 'Virasat Arts & Heritage Festival',
    location: 'Dr. BR Ambedkar Stadium, Kaulagarh Rd',
    schedule: 'Oct - Nov • 15 Days Evening Folk & Crafts (4 PM - 10 PM)',
    impact: 'Evening parking jam near ONGC Chowk / Kaulagarh Rd',
    tip: 'Book Cab drop at ONGC Gate; free shuttle / walk inside.'
  },
  {
    id: 'evt_winterline',
    name: 'Mussoorie Winterline Carnival',
    location: 'Mall Road & Gandhi Chowk, Mussoorie',
    schedule: '25 - 30 December • Parades, Live Music & Food Stalls',
    impact: 'No private cars on Mall Rd 4 PM - 10 PM; park at King Craig Multi-Level',
    tip: 'Take Dehradun Junction Carpool + Electric Cart on Mall Rd.'
  }
];

const PROPERTY_LOCALITIES = [
  {
    id: 'loc_rajpur',
    locality: 'Rajpur Road & Jakhan',
    avg2BhkRent: 'Rs 18,000 - Rs 32,000',
    plotSqFt: 'Rs 7,500 - Rs 11,500 / sq.ft',
    waterPower: '9.2 / 10 (Smart City UG Cables)',
    bestFor: 'Families, Expats, Max Hospital Doctors & Cafes',
    note: 'Greenest belt; weekend evening traffic near Pacific Mall.'
  },
  {
    id: 'loc_sahastra',
    locality: 'Sahastradhara Rd & IT Park',
    avg2BhkRent: 'Rs 14,000 - Rs 24,000',
    plotSqFt: 'Rs 5,200 - Rs 8,200 / sq.ft',
    waterPower: '8.7 / 10',
    bestFor: 'Tech Professionals, Luxury Flats & Rental Yield (4.5%+)',
    note: 'Check MDDA RERA approval & approach road width (>= 30 ft).'
  },
  {
    id: 'loc_premnagar',
    locality: 'Prem Nagar, Bidholi & Kandoli',
    avg2BhkRent: 'Rs 9,500 - Rs 16,500',
    plotSqFt: 'Rs 3,800 - Rs 5,800 / sq.ft',
    waterPower: '8.1 / 10',
    bestFor: 'UPES, Graphic Era, Uttranchal Univ Students & PGs',
    note: 'Highest PG occupancy; fast student rental demand year-round.'
  },
  {
    id: 'loc_gms',
    locality: 'GMS Road, Balliwala & Vasant Vihar',
    avg2BhkRent: 'Rs 13,500 - Rs 22,000',
    plotSqFt: 'Rs 5,500 - Rs 8,000 / sq.ft',
    waterPower: '8.8 / 10',
    bestFor: 'Commercial Showrooms, Clinics & Central Family Homes',
    note: 'Zero hill climb, easy access to ISBT, FRI & Railway Station.'
  },
  {
    id: 'loc_clement',
    locality: 'Clement Town & Subhash Nagar',
    avg2BhkRent: 'Rs 10,000 - Rs 17,000',
    plotSqFt: 'Rs 4,000 - Rs 6,200 / sq.ft',
    waterPower: '8.3 / 10',
    bestFor: 'Graphic Era Students, Defence Families & Peaceful Living',
    note: 'Near Mindrolling Monastery & quick exit to ISBT / Delhi Highway.'
  }
];

const CITY_PARKING_TRAFFIC = [
  {
    id: 'prk_parade',
    spot: 'Parade Ground / Old Tehsil Parking',
    area: 'Clock Tower & Paltan Bazaar',
    fee: 'Rs 20 Bike / Rs 40 Car (2 hrs)',
    rule: 'Paltan Bazaar inside lane is No-Four-Wheeler zone 10 AM - 9 PM.',
    nodeId: 'n_connaught'
  },
  {
    id: 'prk_pacific',
    spot: 'Pacific Mall Basement + Jakhan EV Bay',
    area: 'Rajpur Road / Jakhan',
    fee: 'Rs 50 Flat (Weekdays) • EV Fast Charger',
    rule: 'Avoid kerbside parking outside Sai Mandir on Sunday evenings (towing zone).',
    nodeId: 'n_mall'
  },
  {
    id: 'prk_isbt',
    spot: 'ISBT Dehradun Multi-Bay & Station Drop Zone',
    area: 'Haridwar Bypass / Station Road',
    fee: 'Rs 30 First 2 hrs • Free 5-min Dropoff',
    rule: 'Keep airport/train ticket ready at Station portico barrier to avoid extra fee.',
    nodeId: 'n_station'
  },
  {
    id: 'prk_mussoorie',
    spot: 'Kincraig & Picture Palace Multi-Level Parking',
    area: 'Mussoorie Entry Gate',
    fee: 'Rs 100-150 Full Day • Barrier Entry Rs 50-100',
    rule: 'Mussoorie Mall Road closed for private cars 4:30 PM - 10:30 PM daily.',
    nodeId: 'n_mussoorie'
  }
];

const CITY_GOVT_DIRECTORY = [
  {
    id: 'gov_rto',
    office: 'RTO Dehradun (UK-07)',
    area: 'Ballupur / Transport Nagar Counter',
    timings: 'Mon-Sat • 10:00 AM - 4:30 PM (2nd Sat Closed)',
    services: 'Driving Licence, Hill Endorsement Stamp, Commercial Taxi Permit & RC',
    nodeId: 'n_civic'
  },
  {
    id: 'gov_mdda',
    office: 'MDDA (Mussoorie Dehradun Dev. Authority)',
    area: 'Transport Nagar, Saharanpur Rd',
    timings: 'Mon-Fri • 10:00 AM - 5:00 PM',
    services: 'Building Map Sanction, RERA Registry Check & Land Use Verification',
    nodeId: 'n_civic'
  },
  {
    id: 'gov_nigam',
    office: 'Nagar Nigam Dehradun (Smart City Desk)',
    area: 'Near EC Road / Patel Nagar Gate',
    timings: 'Mon-Sat • 10:00 AM - 5:00 PM',
    services: 'House Tax, Trade/Shop Licence, Birth/Death Certificates & Streetlight Helpline',
    nodeId: 'n_connaught'
  },
  {
    id: 'gov_psk',
    office: 'Passport Seva Kendra (PSK)',
    area: 'Hathi Barkala, New Cantt Road',
    timings: 'Mon-Fri • 9:00 AM - 4:30 PM (Appointment Only)',
    services: 'Fresh/Renewal Passport & Police Clearance; Reach 30 min prior to slot',
    nodeId: 'n_mall'
  },
  {
    id: 'gov_yatra',
    office: 'Char Dham Biometric Registration Booth',
    area: 'Dehradun Station / ISBT / Rishikesh Transit Camp',
    timings: 'Daily • 6:00 AM - 8:00 PM (Season Apr-Nov)',
    services: 'Mandatory Yatra Photo Pass & Helicopter Boarding Verification Desk',
    nodeId: 'n_station'
  }
];

const DRIVER_CNG_PUMPS = [
  {
    id: 'cng_bypass',
    name: 'Haridwar Bypass IOCL CNG & EV',
    area: 'Near ISBT / Rispana Bridge',
    hours: '24x7 Open • Fast EV 60kW',
    queueTip: 'Shortest queue 1:00 PM - 4:00 PM & after 11:00 PM'
  },
  {
    id: 'cng_patelnagar',
    name: 'Patel Nagar / Niranjanpur Gas Station',
    area: 'Saharanpur Rd, near Subzi Mandi',
    hours: '5:30 AM - 11:30 PM',
    queueTip: 'Ideal before morning Railway Station / ISBT wave'
  },
  {
    id: 'cng_sahastra',
    name: 'Sahastradhara Crossing Green CNG',
    area: 'IT Park / Tapovan Rd',
    hours: '6:00 AM - 11:00 PM',
    queueTip: 'Best refill stop before taking Rajpur/Mussoorie hill rides'
  },
  {
    id: 'cng_doiwala',
    name: 'Doiwala Airport Highway EV & CNG',
    area: 'Lachhiwala - Jolly Grant Rd',
    hours: '24x7 Open',
    queueTip: 'Zero traffic bottleneck for Airport return captains'
  }
];

const CAMPUS_BUS_ROUTES = [
  {
    id: 'cbus_upes',
    college: 'UPES Bidholi & Kandoli',
    stops: 'ISBT → Ballupur → Prem Nagar → Sudhowala → Bidholi Gate',
    morningDep: '7:20 AM, 7:50 AM & 8:30 AM',
    eveningReturn: '4:15 PM, 5:15 PM & 6:10 PM',
    passHint: 'Rs 30 E-Bus / Rs 1,199 Monthly Student Pool Pass'
  },
  {
    id: 'cbus_geu',
    college: 'Graphic Era University & Hill Univ',
    stops: 'Clock Tower → Railway Station → Turner Rd → Clement Town → Bell Rd',
    morningDep: '7:30 AM, 8:10 AM & 8:45 AM',
    eveningReturn: '3:45 PM, 4:45 PM & 5:30 PM',
    passHint: 'Blue Vikram Route 3 + Smart City E-Bus every 12 min'
  },
  {
    id: 'cbus_dit',
    college: 'DIT University & IMS Unison',
    stops: 'Parade Ground → Dilaram → Jakhan → Pacific Mall → Makkawala',
    morningDep: '7:40 AM, 8:20 AM & 9:00 AM',
    eveningReturn: '4:00 PM, 5:00 PM & 5:50 PM',
    passHint: 'Vikram Route 1 till Diversion + Shared Auto Rs 15'
  },
  {
    id: 'cbus_uu',
    college: 'Uttaranchal University (Prem Nagar)',
    stops: 'Clock Tower → FRI → Panditwari → Prem Nagar → Arcadia Grant',
    morningDep: '7:25 AM, 8:05 AM & 8:50 AM',
    eveningReturn: '4:10 PM, 5:00 PM & 5:45 PM',
    passHint: 'Vikram Route 2 (Every 4 min • Rs 20-30)'
  }
];

const FOOD_VOUCHERS = [
  {
    id: 'fv_paltan',
    foodSpotId: 'food_paltan',
    name: 'Paltan Bazaar Bun Tikki & Katlambe Pass (2 Persons)',
    badge: 'Street Food Classic',
    price: 149,
    details: '2 Crispy Bun Tikki + 2 Kulhad Chai + 1 Katlambe Chole Plate'
  },
  {
    id: 'fv_kumar',
    foodSpotId: 'food_kumar',
    name: 'Kumar & Ellora Bal Mithai + Stick Jaws Gift Combo',
    badge: 'Souvenir Box',
    price: 299,
    details: '500g Almora Bal Mithai Box + Ellora Bakery Stick Jaws & Rusk Pack'
  },
  {
    id: 'fv_chetan',
    foodSpotId: 'food_chetan',
    name: 'Chetan Poori + Sweet Lassi Breakfast Voucher (2 Plates)',
    badge: 'Morning Heritage',
    price: 129,
    details: '2 Full Garhwali Aloo-Bedmi Poori Plates + 2 Kulhad Lassi'
  },
  {
    id: 'fv_orchard',
    foodSpotId: 'food_orchard',
    name: 'Rajpur Road Scenic Café Table & Thukpa Combo',
    badge: 'View Dining',
    price: 499,
    details: 'Priority Valley-View Table + Tibetan Thukpa + Wood-Fired Garlic Bread'
  }
];

const SENIOR_CARE_SERVICES = [
  {
    id: 'snr_wheelchair_cab',
    name: 'Wheelchair-Accessible Cab + Ramp Escort',
    badge: 'Senior Priority',
    price: 499,
    details: 'Flat-floor Innova with wheelchair space + trained escort for Max/Synergy/HIHT Dehradun'
  },
  {
    id: 'snr_hosp_companion',
    name: 'Hospital OPD Senior Companion (4 Hours)',
    badge: 'Vasant Vihar / Rajpur',
    price: 699,
    details: 'Doorstep pickup, OPD registration help, lab queue support & safe home drop'
  },
  {
    id: 'snr_home_nurse',
    name: 'Senior Vitals & BP/Sugar Home Visit',
    badge: '12-Hour Care Available',
    price: 399,
    details: 'Certified GNM nurse home checkup across Prem Nagar, Jakhan, Clement Town & Race Course'
  }
];

const PET_CARE_SERVICES = [
  {
    id: 'pet_taxi_ddn',
    name: 'Pet-Friendly Cab (Dehradun <-> Mussoorie / Vet)',
    badge: 'Clean Seat Cover + AC',
    price: 349,
    details: 'Zero pet-rejection hatchback/sedan with waterproof seat cover for dogs & cats'
  },
  {
    id: 'pet_vet_clinic',
    name: '24x7 Dehradun Pet Clinic & Vaccination Consult',
    badge: 'Jakhan & Ballupur Partner',
    price: 599,
    details: 'Priority veterinary checkup, anti-rabies / deworming & emergency first-aid'
  },
  {
    id: 'pet_boarding',
    name: 'Rajpur Foothills Crate-Free Pet Boarding (1 Day)',
    badge: 'AC Garden Kennel',
    price: 899,
    details: '2 walks, home-cooked meals & WhatsApp video updates while you visit Mussoorie/Haridwar'
  }
];

const CORPORATE_PASSES = [
  {
    id: 'corp_itpark_shuttle',
    name: 'IT Park / Sahastradhara Office Commute Pass (20 Rides)',
    badge: 'IT Park & ONGC',
    price: 1799,
    details: 'Priority 8:30 AM & 6:30 PM AC Sedan/Pool seats + monthly GST invoice auto-export'
  },
  {
    id: 'corp_team_wallet',
    name: 'Dehradun Business Team Mobility Pack (₹5,000 Credit)',
    badge: '5% Flat B2B Rebate',
    price: 4750,
    details: 'Central B2B travel & airport transfer credit pack with 100% GST Input Tax Claim'
  }
];

const HELP_FAQS = [
  {
    id: 'faq_refund',
    q: 'Wallet cancel aur refund kitni der mein milta hai?',
    a: 'Travel Hub, City Orders aur BlaBla Carpool (2+ hrs pehle cancel) ka 100% refund turant aapke Dehradun Junction Wallet mein credit ho jaata hai.'
  },
  {
    id: 'faq_night',
    q: 'Night Surge aur Hill Surcharge kab lagta hai?',
    a: 'Raat 11:00 PM se subah 5:00 AM tak +15% Night safety allowance lagta hai. Mussoorie / Chakrata hill climbs par AC slope allowance calculate hota hai.'
  },
  {
    id: 'faq_otp',
    q: 'Cab aur Carpool ka 4-digit PIN / OTP kaise kaam karta hai?',
    a: 'Captain pickup par aane ke baad hi 4-digit OTP share karein. Carpool mein captain seat approve karne ke baad Boarding Pass par OTP dikhta hai.'
  },
  {
    id: 'faq_stamp',
    q: 'Uttarakhand mein Women Property Buyers ko kitni Stamp Duty chhoot hai?',
    a: 'Uttarakhand registry rules ke mutabik women buyers ko 3.75% (men 5% ki jagah) — yani 1.25% Stamp Duty rebate milta hai (Check Circle Rates tool).'
  },
  {
    id: 'faq_heli',
    q: 'Kedarnath Helicopter aur Char Dham Yatra mein kya zaroori hai?',
    a: 'Govt Uttarakhand Biometric Yatra Pass (Rishikesh/Haridwar/Station booth) aur original Aadhaar compulsory hai. 7 kg baggage limit hoti hai.'
  }
];

const ALTITUDE_FIRSTAID_GUIDE = [
  {
    id: 'ams_yatra',
    title: 'Kedarnath / Badrinath Altitude (AMS) Alert',
    badge: '3,583m Elevation • SpO2 Check',
    steps: 'Climb slowly, drink 3-4L warm water daily, carry Diamox (only after doctor consult) & pulse oximeter. Neeche utarne ki zarurat agar tezz sir dard ya chakkar aaye.'
  },
  {
    id: 'ams_hillsick',
    title: 'Mussoorie / Chakrata Curve Motion Sickness',
    badge: '35-90 km Hairpin Bends',
    steps: 'Front seat choose karein, halki window hawa rakhein, heavy fried breakfast avoid karein aur lemon/ginger candies saath rakhein.'
  },
  {
    id: 'ams_cold',
    title: 'Night Cold & Rain Hypothermia Precaution',
    badge: 'Oct-Feb 2°C to 8°C',
    steps: 'Thermal layer + waterproof windcheater pehnein; wet shoes/socks turant badlein aur ORS/glucose packets bag mein rakhein.'
  },
  {
    id: 'ams_emergency',
    title: 'Immediate Mountain Oxygen & Ambulance Action',
    badge: 'Dial 108 / 112 Uttarakhand',
    steps: 'Breathlessness ya SpO2 < 85% hone par turant najdeeki PHC / Helicopter Medical Desk ya 108 Parbat Ambulance par call karein.'
  }
];

module.exports = {
  PARCEL_OPTIONS,
  ROAD_WEATHER_ALERTS,
  EVENTS_CALENDAR,
  PROPERTY_LOCALITIES,
  CITY_PARKING_TRAFFIC,
  CITY_GOVT_DIRECTORY,
  DRIVER_CNG_PUMPS,
  CAMPUS_BUS_ROUTES,
  FOOD_VOUCHERS,
  SENIOR_CARE_SERVICES,
  PET_CARE_SERVICES,
  CORPORATE_PASSES,
  HELP_FAQS,
  ALTITUDE_FIRSTAID_GUIDE
};
