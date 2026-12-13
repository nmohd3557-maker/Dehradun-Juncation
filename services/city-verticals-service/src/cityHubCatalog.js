const RENTAL_FLEET = [
  {
    id: 'rnt_activa6g',
    name: 'Honda Activa 6G',
    category: 'Scooty',
    hub: 'Clock Tower & Rajpur Road',
    nodeId: 'n_connaught',
    hourlyPrice: 65,
    dailyPrice: 449,
    deposit: 1000,
    mileage: '48 km/l • 2 Helmets Included',
    kycRequired: ['Original Driving Licence (2-Wheeler)', 'Aadhaar / College ID', 'Zero Damage Security Hold ₹1,000'],
    bestFor: 'City commute, Pacific Mall, Robber’s Cave & Campus runs',
    image: '/assets/hub/travel_bus.svg'
  },
  {
    id: 'rnt_jupiter125',
    name: 'TVS Jupiter 125 (Mussoorie Spec)',
    category: 'Scooty',
    hub: 'Dehradun ISBT & Railway Station',
    nodeId: 'n_station',
    hourlyPrice: 75,
    dailyPrice: 499,
    deposit: 1000,
    mileage: '45 km/l • Phone Mount + Boot Space',
    kycRequired: ['Driving Licence', 'Aadhaar / Passport', '1 Helmet Free (+₹50 extra helmet)'],
    bestFor: 'UPES Bidholi, Sahastradhara & light hill climbs',
    image: '/assets/hub/travel_bus.svg'
  },
  {
    id: 'rnt_classic350',
    name: 'Royal Enfield Classic 350',
    category: 'Cruiser Bike',
    hub: 'Jakhan, Rajpur Road',
    nodeId: 'n_mall',
    hourlyPrice: 160,
    dailyPrice: 1199,
    deposit: 2500,
    mileage: '35 km/l • Dual Disc ABS + Bungee Cords',
    kycRequired: ['Valid MCWG Driving Licence', 'Original Aadhaar / PAN', 'Helmet Compulsory'],
    bestFor: 'Mussoorie, Dhanaulti, Rishikesh & Chakrata mountain rides',
    image: '/assets/hub/travel_train.svg'
  },
  {
    id: 'rnt_himalayan',
    name: 'RE Himalayan 450 Adventure',
    category: 'Adventure Bike',
    hub: 'ISBT Bypass & Haridwar Rd',
    nodeId: 'n_civic',
    hourlyPrice: 240,
    dailyPrice: 1799,
    deposit: 4000,
    mileage: '450cc Liquid Cooled • Saddle Stay Ready',
    kycRequired: ['MCWG Licence (Min 1 yr)', 'Original ID + ₹4,000 Refundable Deposit', 'Riding Gloves Free'],
    bestFor: 'Chakrata, George Everest, Tehri & Char Dham highway touring',
    image: '/assets/hub/travel_heli.svg'
  },
  {
    id: 'rnt_ather_ev',
    name: 'Ather 450X Electric Scooter',
    category: 'EV Scooter',
    hub: 'IT Park Sahastradhara & Ballupur',
    nodeId: 'n_tech_hub',
    hourlyPrice: 70,
    dailyPrice: 479,
    deposit: 1000,
    mileage: '110 km True Range • Free Fast Charge @ Hub',
    kycRequired: ['Driving Licence / Learner + ID', 'College / Corporate Email', 'Zero Fuel Cost'],
    bestFor: 'Zero-emission campus & office daily rides in Dehradun',
    image: '/assets/hub/campus_uni.svg'
  }
];

const VIKRAM_ROUTES = [
  {
    id: 'vik_1',
    routeNo: 'Route 1 • Blue Vikram',
    corridor: 'Clock Tower ↔ Rajpur Road ↔ Jakhan ↔ Mussoorie Diversion',
    fareRange: '₹15 – ₹30',
    frequency: 'Every 3–4 min (5:30 AM – 10:00 PM)',
    nodeId: 'n_mall',
    stops: ['Clock Tower (Ghanta Ghar)', 'Astley Hall', 'Dilaram Chowk', 'Rajpur Rd / Jakhan', 'Pacific Mall', 'Mussoorie Diversion (Kuthal Gate)'],
    tip: 'Best budget option for Pacific Mall, Max Hospital & Rajpur cafes.'
  },
  {
    id: 'vik_2',
    routeNo: 'Route 2 • Prem Nagar Express',
    corridor: 'Clock Tower ↔ Ballupur ↔ FRI ↔ Panditwari ↔ Prem Nagar',
    fareRange: '₹15 – ₹35',
    frequency: 'Every 4 min (6:00 AM – 9:30 PM)',
    nodeId: 'n_west_res',
    stops: ['Parade Ground', 'Bindal Bridge', 'Ballupur Chowk', 'FRI Gate', 'Vasant Vihar', 'Panditwari', 'Prem Nagar (Nanda Ki Chowki for UPES)'],
    tip: 'Drop at Nanda Ki Chowki for UPES shared Tata Magic / auto feeder.'
  },
  {
    id: 'vik_3',
    routeNo: 'Route 3 • ISBT & Clement Town',
    corridor: 'Railway Station ↔ Saharanpur Chowk ↔ Patel Nagar ↔ ISBT ↔ Clement Town',
    fareRange: '₹15 – ₹30',
    frequency: 'Every 3 min (24x7 peak corridors till 10:30 PM)',
    nodeId: 'n_station',
    stops: ['Dehradun Railway Station', 'Prince Chowk', 'Saharanpur Chowk', 'Patel Nagar', 'Transport Nagar / ISBT', 'Subhash Nagar', 'Graphic Era / Buddha Temple'],
    tip: 'Fastest ₹20–₹25 commute to ISBT, Graphic Era University & Mindrolling Monastery.'
  },
  {
    id: 'vik_5',
    routeNo: 'Route 5 • Sahastradhara Sulphur Springs',
    corridor: 'Parade Ground ↔ Survey Chowk ↔ IT Park ↔ Sahastradhara',
    fareRange: '₹20 – ₹40',
    frequency: 'Every 8 min (6:30 AM – 8:30 PM)',
    nodeId: 'n_tech_hub',
    stops: ['Parade Ground', 'Survey Chowk', 'Cross Road Mall', 'Nalapani', 'IT Park', 'Kulhan', 'Sahastradhara Springs'],
    tip: 'Saves ₹350+ vs private cab for students & IT Park commuters.'
  },
  {
    id: 'vik_8',
    routeNo: 'Route 8 • Doon Electric Smart City Bus',
    corridor: 'ISBT ↔ Railway Station ↔ Clock Tower ↔ Raipur Stadium / Jolly Grant Feeder',
    fareRange: '₹15 – ₹50 (AC E-Bus)',
    frequency: 'Every 12–15 min (6:00 AM – 9:30 PM)',
    nodeId: 'n_civic',
    stops: ['ISBT Dehradun', 'Railway Station', 'Clock Tower', 'Survey Chowk', 'Rispana Pul', 'Jogiwala', 'Doiwala / Airport Link'],
    tip: 'Air-conditioned low-floor EV buses; UPI QR accepted at conductor desk.'
  }
];

const STUDENT_PASSES = [
  {
    id: 'spass_upes_m',
    name: 'UPES / Prem Nagar Daily Carpool Pass',
    corridor: 'Clock Tower / Ballupur ↔ Bidholi Campus',
    duration: 'Monthly (24 Round Trips)',
    price: 1899,
    perks: 'Guaranteed morning 8:15 AM & evening 5:00 PM AC seat lock'
  },
  {
    id: 'spass_geu_m',
    name: 'Graphic Era / Clement Town Student Pass',
    corridor: 'ISBT / Station / Race Course ↔ Bell Road',
    duration: 'Monthly (24 Round Trips)',
    price: 1499,
    perks: 'Verified college commuter pool + Zero surge protection'
  },
  {
    id: 'spass_itpark_w',
    name: 'IT Park & DIT Sahastradhara Flex Pass',
    corridor: 'Parade Ground / Rajpur ↔ IT Park / DIT',
    duration: 'Weekly (12 Rides)',
    price: 599,
    perks: 'Priority matching + Free cancel up to 30 mins prior'
  }
];

const STUDENT_ADDONS = [
  {
    id: 'tiffin_prem_veg',
    name: 'Doon Ghar-Ka-Khana Veg Tiffin',
    area: 'Prem Nagar & Ballupur (UPES / FRI Belt)',
    type: '2 Meals Daily (Lunch + Dinner) • Monthly',
    price: 2999,
    highlights: '4 Phulkas, Dal, Seasonal Sabzi, Rice, Salad • Weekend Special Thali'
  },
  {
    id: 'tiffin_geu_combo',
    name: 'Clement Town Student Mess & Laundry Combo',
    area: 'Bell Road & Subhash Nagar (Graphic Era Belt)',
    type: 'Lunch + Dinner + 40 Clothes/mo Laundry',
    price: 3699,
    highlights: 'Doorstep hostel tiffin box + Steam-ironed weekly laundry pickup'
  },
  {
    id: 'tiffin_rajpur_fit',
    name: 'High-Protein Hostel Meal Plan',
    area: 'DIT / Mussoorie Rd / Jakhan',
    type: 'Paneer / Egg / Chicken Option • Monthly',
    price: 3999,
    highlights: 'Macro-balanced meals for hostel & PG residents'
  }
];

const MEDICAL_EXTRA = {
  opdAndLabOptions: [
    {
      id: 'med_opd_slot',
      name: 'Priority Hospital OPD Desk Slot',
      type: 'Same-Day Registration Assistance',
      price: 199,
      details: 'Skip morning token queue at Max, Synergy, Shri Mahant Indiresh or Kailash'
    },
    {
      id: 'med_lab_home',
      name: 'Home Blood Sample & Full Body Checkup',
      type: 'Home Collection in 60 Mins (Dehradun City)',
      price: 799,
      details: 'CBC, Thyroid, Lipid, Liver, Kidney + Digital report on WhatsApp/Bookings'
    },
    {
      id: 'med_oxy_kit',
      name: '24x7 Oxygen Cylinder / Wheelchair On-Demand',
      type: 'Emergency Home Delivery (24 hrs rental)',
      price: 650,
      details: 'Sanitized portable oxygen / folding wheelchair delivered across Dehradun'
    }
  ],
  pharmaciesAndBloodBanks: [
    { name: 'Max 24x7 Pharmacy & Trauma Desk', area: 'Malsi, Mussoorie Rd', phone: '+91 135 719 3000', hours: 'Open 24 Hours' },
    { name: 'IMA Blood Bank Uttarakhand', area: '192 Subhash Road, Behind Parade Ground', phone: '+91 135 271 5055', hours: '24x7 Component & Whole Blood' },
    { name: 'Doon Civil Hospital Blood Bank & Generic Store', area: 'Patel Nagar / Parade Ground', phone: '+91 135 265 9355', hours: '24x7 Jan Aushadhi & Blood Bank' },
    { name: 'Apollo 24x7 Medicos Clock Tower', area: 'Chakrata Rd, Near Clock Tower', phone: '+91 135 265 4411', hours: 'Open 24 Hours • Home Delivery' }
  ]
};

const SHIFTING_FLEET = [
  {
    id: 'shf_ace',
    name: 'Tata Ace (Chota Hathi) + 1 Helper',
    capacity: 'Up to 750 kg • Best for Hostel Room / 1RK',
    price: 799,
    coverage: 'Dehradun City (up to 15 km)',
    includes: '2 hrs loading/unloading window + Covered tarpaulin'
  },
  {
    id: 'shf_eeco',
    name: 'Maruti Eeco Cargo Van',
    capacity: 'Up to 450 kg • Boxes, Mattress, Desk & Books',
    price: 549,
    coverage: 'UPES / Graphic Era / Rajpur / ISBT Hostel Shifts',
    includes: 'Quick PG-to-PG luggage shift in 45 mins'
  },
  {
    id: 'shf_1bhk',
    name: 'Full 1BHK / 2BHK Packers & Movers Combo',
    capacity: '14ft Closed Container + 3 Trained Packers',
    price: 2999,
    coverage: 'Dehradun, Mussoorie, Rishikesh & Haridwar',
    includes: 'Bubble wrap, carton boxes, furniture dismantle & re-assemble'
  }
];

const FOOD_AND_BAZAARS = [
  {
    id: 'food_paltan',
    name: 'Paltan Bazaar & Clock Tower Food Trail',
    category: 'Market & Street Food',
    area: 'Clock Tower to Railway Station',
    nodeId: 'n_connaught',
    timings: '10:30 AM – 9:30 PM (Closed Sundays for some wholesale)',
    avgCost: '₹150 – ₹450 for two',
    mustTry: 'Gandhi Park Bun Tikki, KC Soup Bar Mutton/Veg Momos, Dehradun Basmati Rice & Stick Jowar',
    transport: 'Walking distance from Clock Tower; Vikram Routes 1, 2, 3 drop right at Gate.',
    image: '/assets/places/paltan_bazaar.jpg'
  },
  {
    id: 'food_kumar',
    name: 'Kumar Sweet Shop & Anandam (Bal Mithai)',
    category: 'Sweets & Bakery',
    area: 'Astley Hall, Rajpur Road',
    nodeId: 'n_connaught',
    timings: '8:00 AM – 10:00 PM',
    avgCost: '₹200 – ₹500',
    mustTry: 'Uttarakhand Famous Bal Mithai, Singauri, Ellora Stick Jowar & Rusk Gift Boxes',
    transport: '5 min Vikram/Auto from Clock Tower.',
    image: '/assets/places/clock_tower.jpg'
  },
  {
    id: 'food_chetan',
    name: 'Chetan Poori Walla & Tibetan Market',
    category: 'Heritage Breakfast & Shopping',
    area: 'Hanuman Chowk & Parade Ground',
    nodeId: 'n_civic',
    timings: 'Poori: 8 AM – 2 PM | Tibetan Market: 10 AM – 8:30 PM',
    avgCost: '₹120 – ₹300',
    mustTry: 'Garhwali Aloo Poori, Lassi, Tibetan Winter Woolens & Steamed Laphing',
    transport: 'Take E-Rickshaw / Auto from Clock Tower (₹20).',
    image: '/assets/places/darbar_sahib.jpg'
  },
  {
    id: 'food_orchard',
    name: 'Orchard & Rajpur Road Hilltop Cafes',
    category: 'Scenic Cafes & Fine Dining',
    area: 'Kuthal Gate / Jakhan / Old Rajpur',
    nodeId: 'n_mall',
    timings: '11:00 AM – 11:00 PM',
    avgCost: '₹700 – ₹1,400 for two',
    mustTry: 'Tibetan Thukpa, Wood-fired Pizza with Doon Valley night lights view',
    transport: 'Route 1 Vikram till Rajpur/Kuthal Gate or Instant Cab.',
    image: '/assets/places/pacific_mall.jpg'
  }
];

const LIVE_UTTARAKHAND_ALERTS = {
  updatedLabel: 'Live Uttarakhand Mobility & Yatra Feed',
  airportFlights: [
    { code: '6E 2134 (IndiGo)', origin: 'Delhi (DEL)', eta: '10:35 AM', status: 'On Time', terminal: 'Jolly Grant (DED)' },
    { code: 'AI 467 (Air India)', origin: 'Mumbai (BOM)', eta: '12:50 PM', status: 'On Time', terminal: 'Jolly Grant (DED)' },
    { code: 'UK 617 (Vistara/AI)', origin: 'Bengaluru (BLR)', eta: '03:15 PM', status: 'Arriving Early', terminal: 'Jolly Grant (DED)' }
  ],
  airportExpressFares: [
    { id: 'air_exp_city', name: 'Airport Express AC Sedan → Dehradun City / Clock Tower', route: 'DED Airport → Clock Tower / Rajpur Rd', price: 699, type: 'Fixed Fare • No Wait Surge', dep: '24x7 Flight-Synced Pickup' },
    { id: 'air_exp_rishi', name: 'Airport Express AC Cab → Rishikesh / AIIMS', route: 'DED Airport → Tapovan / AIIMS Rishikesh', price: 549, type: '20 km • 30 min Drive', dep: '24x7 Instant Pickup' },
    { id: 'air_exp_muss', name: 'Airport Direct Innova / SUV → Mussoorie', route: 'DED Airport → Library / Mall Road', price: 1899, type: 'Mountain Hill Expert Driver', dep: 'On Arrival' }
  ],
  trains: [
    { number: '12017', name: 'Dehradun Shatabdi Express', route: 'New Delhi → DDN', arrival: '12:50 PM', status: 'Running On Time' },
    { number: '22457', name: 'Anand Vihar – DDN Vande Bharat', route: 'ANVT → Haridwar → DDN', arrival: '10:35 PM', status: 'On Time' },
    { number: '12091', name: 'Naini Doon Jan Shatabdi', route: 'Kathgodam → Haldwani → DDN', arrival: '11:45 PM', status: 'Expected On Time' }
  ],
  trafficAndYatra: [
    {
      title: 'Mussoorie Highway & King Craig Parking',
      status: 'Moderate Flow • 15 min bottleneck at Kolhukhet on Weekends',
      advice: 'Leave before 8:30 AM or take Shuttle from King Craig Multi-Level Parking.',
      level: 'warn'
    },
    {
      title: 'Char Dham Yatra Registration & E-Pass',
      status: 'Mandatory Online Registration (registrationandtouristcare.uk.gov.in)',
      advice: 'Keep Aadhaar, Medical Fitness (50+ yrs) & Heli-ticket PNR ready at Sonprayag/Guptkashi.',
      level: 'info'
    },
    {
      title: 'Rishikesh & Haridwar NH-7 / NH-334',
      status: 'Smooth • Peak Evening Congestion near Har Ki Pauri (5:30 PM – 7:30 PM)',
      advice: 'Ganga Aarti ke liye shaam 5 baje se pehle pahunchein; Chandi Ghat parking use karein.',
      level: 'ok'
    }
  ]
};

function planTripFromPrompt(rawPrompt = '') {
  const q = String(rawPrompt || '').toLowerCase();
  const peopleMatch = q.match(/(\d+)\s*(log|logo|people|person|pax|friends|dost)/);
  const people = peopleMatch ? Math.max(1, Math.min(12, Number(peopleMatch[1]))) : 2;
  const isBudget = /budget|sasta|cheap|kam|student|sharing|vikram/.test(q);
  const isMedical = /hospital|ilaj|max|indiresh|doctor|opd|patient|ambulance/.test(q);
  const isStudent = /upes|graphic|college|admission|pg|hostel|tiffin/.test(q);
  const isRishikesh = /rishikesh|rafting|ganga|yoga|tapovan|aiims/.test(q);
  const isHaridwar = /haridwar|aarti|ghat|har ki pauri/.test(q);
  const isKedarnath = /kedarnath|badrinath|char dham|heli|helicopter/.test(q);
  const isAirport = /airport|flight|jolly grant|station|train|shatabdi/.test(q);

  if (isKedarnath) {
    return {
      title: `Char Dham / Kedarnath Smart Plan (${people} Travellers)`,
      summary: 'Dehradun Sahastradhara Helipad ya Guptkashi base se smooth mountain travel plan.',
      estimatedTotal: people * 6800,
      recommendedMode: 'Helicopter + Innova Valley Transfer',
      steps: [
        { time: 'Day 1 • 06:00 AM', action: 'Sahastradhara Helipad / Guptkashi departure (Char Dham Registration mandatory)', screen: 'travel' },
        { time: 'Day 1 • Stay', action: 'Pre-booked Guptkashi / Sonprayag Dharamshala or Hotel', screen: 'travel' },
        { time: 'Check First', action: 'Live Char Dham Yatra permit & weather status verify karein', screen: 'live_alerts' }
      ]
    };
  }

  if (isMedical) {
    return {
      title: 'Patient Care & Hospital Visit Plan (Dehradun)',
      summary: 'Priority OPD slot + Hospital ke paas quiet Guest House + AC Cab route.',
      estimatedTotal: 1850,
      recommendedMode: 'Sedan / Ambulance Priority + Nearby Stay',
      steps: [
        { time: 'Morning', action: 'Top 10 Hospitals mein OPD timings & Priority Desk check karein', screen: 'medical' },
        { time: 'Stay', action: 'Hospital se 500m radius mein budget attendant room book karein', screen: 'medical' },
        { time: 'Pickup', action: 'ISBT / Railway Station se direct zero-wait Cab lein', screen: 'rider' }
      ]
    };
  }

  if (isStudent) {
    return {
      title: 'Student Admission, PG & Commute Starter',
      summary: 'Campus visit, nearby verified PG + Tiffin aur monthly carpool pass.',
      estimatedTotal: 4999,
      recommendedMode: isBudget ? 'Vikram + Shared PG + Monthly Pass' : 'Scooty Rent / Student Carpool',
      steps: [
        { time: 'Campus Tour', action: 'UPES / Graphic Era / DIT campus details & helpdesk dekhein', screen: 'student' },
        { time: 'Commute', action: 'Activa Scooty Rent ya Monthly Student Carpool Pass chunein', screen: 'rentals' },
        { time: 'Stay & Food', action: 'Monthly Ghar-Ka-Khana Tiffin + Hostel Laundry plan select karein', screen: 'tiffin_pass' }
      ]
    };
  }

  if (isRishikesh || isHaridwar) {
    const dest = isRishikesh ? 'Rishikesh (Tapovan & Laxman Jhula)' : 'Haridwar (Har Ki Pauri)';
    return {
      title: `${dest} Day Trip Plan (${people} Log • ${isBudget ? 'Budget' : 'Comfort'})`,
      summary: `Dehradun se 45–55 km express drive: morning rafting/ghats, café lunch aur evening Ganga Aarti.`,
      estimatedTotal: isBudget ? people * 750 : people * 1650,
      recommendedMode: people >= 4 ? 'AC Sedan / Car Share' : (isBudget ? 'BlaBla Car Share / Scooty' : 'AC Cab'),
      steps: [
        { time: '07:30 AM', action: `Dehradun Junction se ${dest} ke liye ${isBudget ? 'Car Share / Royal Enfield' : 'AC Cab'} pakdein`, screen: isBudget ? 'rentals' : 'travel' },
        { time: '10:30 AM', action: isRishikesh ? 'Shivpuri River Rafting & Beatles Ashram explore karein' : 'Mansa Devi Ropeway & Har Ki Pauri darshan', screen: 'explore' },
        { time: '05:45 PM', action: 'Evening Ganga Aarti (5:30 PM se pehle ghat pahunchein) + return to Dehradun', screen: 'live_alerts' }
      ]
    };
  }

  if (isAirport) {
    return {
      title: `Jolly Grant Airport / Railway Express Plan (${people} Log)`,
      summary: 'Flight/Train timing check karke fixed-fare AC pickup book karein.',
      estimatedTotal: 699,
      recommendedMode: 'Fixed-Fare Airport Express Cab',
      steps: [
        { time: 'Track', action: 'Live DED Flight & DDN Shatabdi arrival timings dekhein', screen: 'live_alerts' },
        { time: 'Fixed Pickup', action: '₹699 City Express Cab / ₹549 Rishikesh Cab book karein', screen: 'live_alerts' },
        { time: 'Stay & Food', action: 'Paltan Bazaar / Rajpur Road food stops check karein', screen: 'food' }
      ]
    };
  }

  // Default: Mussoorie + Dehradun Scenic Plan
  const perHead = isBudget ? 850 : 1950;
  return {
    title: `Mussoorie & Dehradun Complete Trip (${people} Log • ${isBudget ? 'Budget' : 'Standard'})`,
    summary: `Morning Robber's Cave ya scenic drive to Mall Road, Kempty Falls, Lal Tibba sunset aur Paltan Bazaar dinner.`,
    estimatedTotal: people * perHead,
    recommendedMode: people >= 4 ? 'SUV / Sedan Cab Split Fare' : (isBudget ? 'Car Share + Scooty Rent' : 'Full-Day AC Cab'),
    steps: [
      { time: '08:00 AM', action: 'Morning departure (weekend traffic se bachne ke liye 8:30 AM se pehle niklein)', screen: 'live_alerts' },
      { time: '09:30 AM – 04:00 PM', action: 'Company Garden, Kempty Falls, Mall Road & Camel’s Back Road walk', screen: 'explore' },
      { time: '06:30 PM', action: 'Return via Rajpur Road cafes / Kumar Bal Mithai & Gandhi Park Bun Tikki', screen: 'food' }
    ]
  };
}

module.exports = {
  RENTAL_FLEET,
  VIKRAM_ROUTES,
  STUDENT_PASSES,
  STUDENT_ADDONS,
  MEDICAL_EXTRA,
  SHIFTING_FLEET,
  FOOD_AND_BAZAARS,
  LIVE_UTTARAKHAND_ALERTS,
  planTripFromPrompt
};
