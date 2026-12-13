// Dehradun Junction Super-App Catalog:
// Top 10 Hospitals, Top 10 Colleges, 4 Connected Hubs, Stays/PGs, Bus/Train/Helicopter/Hotel Options

const HOSPITALS = [
  {
    id: 'hosp_max',
    name: 'Max Super Speciality Hospital',
    rating: '4.6',
    area: 'Mussoorie Road',
    distanceFromIsbt: 'ISBT se 12 km',
    distanceKm: 12,
    nodeId: 'n_hospital',
    specialties: ['Multi-Specialty', 'Heart', 'Ortho', '24x7 Emergency'],
    phone: '+91 135 719 3000',
    timings: '24x7 Emergency & ICU | OPD: Mon–Sat 9:00 AM – 5:00 PM',
    opdDetails: 'Cardiology, Neurology, Oncology, Orthopedics, Trauma & Joint Replacement',
    beds: '200+ Beds',
    mapsQuery: 'Max+Super+Speciality+Hospital+Malsi+Dehradun',
    nearbyStays: [
      { id: 'stay_max_1', name: 'Malsi Patient Comfort Inn', type: 'Guest House', price: 1100, dist: '300m from Max Gate', rating: 4.5 },
      { id: 'stay_max_2', name: 'Hotel Foothills Residency', type: 'Family Hotel', price: 1850, dist: '700m on Mussoorie Rd', rating: 4.4 }
    ]
  },
  {
    id: 'hosp_aiims',
    name: 'AIIMS Rishikesh',
    rating: '4.7',
    area: 'Virbhadra Road, Rishikesh',
    distanceFromIsbt: 'ISBT se 45 km',
    distanceKm: 45,
    nodeId: 'n_riverside',
    specialties: ['Multi-Specialty', 'Heart', 'Ortho', 'Eye', '24x7 Emergency'],
    phone: '+91 135 246 2927',
    timings: '24x7 Trauma & Emergency | OPD Reg: 8:00 AM – 11:30 AM',
    opdDetails: 'Apex Central Govt. Super-Speciality: Cardio, Neuro, Ophthalmology, Oncology, Pediatrics',
    beds: '960+ Beds',
    mapsQuery: 'AIIMS+Rishikesh+Uttarakhand',
    nearbyStays: [
      { id: 'stay_aiims_1', name: 'AIIMS Vishram Sadan / Guest Rooms', type: 'Budget Stay', price: 650, dist: '400m from OPD Gate', rating: 4.3 },
      { id: 'stay_aiims_2', name: 'Ganga Vatika Patient Stay', type: 'Family Room', price: 1250, dist: '900m on Virbhadra Rd', rating: 4.4 }
    ]
  },
  {
    id: 'hosp_synergy',
    name: 'Synergy Institute of Medical Sciences',
    rating: '4.5',
    area: 'Ballupur Chowk, GMS Road',
    distanceFromIsbt: 'ISBT se 6 km',
    distanceKm: 6,
    nodeId: 'n_convention',
    specialties: ['Multi-Specialty', 'Heart', 'Ortho', '24x7 Emergency'],
    phone: '+91 135 222 6000',
    timings: '24x7 Emergency & Cath Lab | OPD: 9:00 AM – 6:00 PM',
    opdDetails: 'Interventional Cardiology, Orthopedics, Nephrology, Critical Care ICU',
    beds: '175+ Beds',
    mapsQuery: 'Synergy+Hospital+Ballupur+Dehradun',
    nearbyStays: [
      { id: 'stay_syn_1', name: 'Ballupur Care Guest House', type: 'Guest House', price: 950, dist: '250m from Synergy', rating: 4.3 }
    ]
  },
  {
    id: 'hosp_indiresh',
    name: 'Shri Mahant Indiresh Hospital',
    rating: '4.4',
    area: 'Patel Nagar, Saharanpur Rd',
    distanceFromIsbt: 'ISBT se 4 km',
    distanceKm: 4,
    nodeId: 'n_bazaar',
    specialties: ['Multi-Specialty', 'Heart', 'Ortho', 'Eye', '24x7 Emergency'],
    phone: '+91 135 252 2100',
    timings: '24x7 Emergency | OPD: 8:30 AM – 4:00 PM',
    opdDetails: '1500-bed Teaching Hospital: General Surgery, Ortho, Eye, Gynecology, Pediatrics',
    beds: '1500+ Beds',
    mapsQuery: 'Shri+Mahant+Indiresh+Hospital+Patel+Nagar+Dehradun',
    nearbyStays: [
      { id: 'stay_smi_1', name: 'Patel Nagar Attendant Rooms', type: 'Budget Stay', price: 750, dist: '200m opposite Gate', rating: 4.2 }
    ]
  },
  {
    id: 'hosp_kailash',
    name: 'Kailash Hospital Dehradun',
    rating: '4.5',
    area: 'Jogiwala, Haridwar Road',
    distanceFromIsbt: 'ISBT se 8 km',
    distanceKm: 8,
    nodeId: 'n_lotus_bp',
    specialties: ['Multi-Specialty', 'Heart', 'Ortho', '24x7 Emergency'],
    phone: '+91 135 266 3000',
    timings: '24x7 Trauma & Ambulance | OPD: 9:00 AM – 6:00 PM',
    opdDetails: 'Cardiology, Neuro Surgery, Ortho Trauma, Gastroenterology',
    beds: '250+ Beds',
    mapsQuery: 'Kailash+Hospital+Jogiwala+Dehradun',
    nearbyStays: [
      { id: 'stay_kai_1', name: 'Haridwar Road Comfort Stay', type: 'Hotel', price: 1200, dist: '450m from Kailash', rating: 4.3 }
    ]
  },
  {
    id: 'hosp_himalayan',
    name: 'Himalayan Hospital (SRHU)',
    rating: '4.6',
    area: 'Jolly Grant, Doiwala',
    distanceFromIsbt: 'ISBT se 27 km',
    distanceKm: 27,
    nodeId: 'n_airport',
    specialties: ['Multi-Specialty', 'Heart', 'Ortho', 'Eye', '24x7 Emergency'],
    phone: '+91 135 247 1100',
    timings: '24x7 Emergency | OPD: Mon–Sat 8:30 AM – 4:00 PM',
    opdDetails: 'Cancer Research Institute, Cardiology, Ophthalmology, Nuclear Medicine',
    beds: '1200+ Beds',
    mapsQuery: 'Himalayan+Hospital+Jolly+Grant+Dehradun',
    nearbyStays: [
      { id: 'stay_him_1', name: 'SRHU Vishram Sadan', type: 'Hospital Stay', price: 600, dist: 'Inside Campus', rating: 4.5 }
    ]
  },
  {
    id: 'hosp_ge_hosp',
    name: 'Graphic Era Hospital',
    rating: '4.5',
    area: 'Dhoolkot, Chakrata Road',
    distanceFromIsbt: 'ISBT se 12 km',
    distanceKm: 12,
    nodeId: 'n_it_phase2',
    specialties: ['Multi-Specialty', 'Heart', 'Ortho', '24x7 Emergency'],
    phone: '+91 135 264 3421',
    timings: '24x7 Emergency | OPD: 9:00 AM – 4:00 PM',
    opdDetails: 'Modern Teaching Hospital: Surgery, ICU, Pediatrics, Orthopedics',
    beds: '1200+ Beds',
    mapsQuery: 'Graphic+Era+Hospital+Dhoolkot+Dehradun',
    nearbyStays: [
      { id: 'stay_geh_1', name: 'Prem Nagar Patient Lodge', type: 'Budget Room', price: 850, dist: '1.2 km on Chakrata Rd', rating: 4.2 }
    ]
  },
  {
    id: 'hosp_doon',
    name: 'Govt. Doon Medical College Hospital',
    rating: '4.2',
    area: 'Gandhi Road, Near Junction',
    distanceFromIsbt: 'ISBT se 5.5 km',
    distanceKm: 5.5,
    nodeId: 'n_station',
    specialties: ['Multi-Specialty', 'Ortho', 'Eye', '24x7 Emergency'],
    phone: '+91 135 265 9355',
    timings: '24x7 Civil Emergency | OPD: 8:00 AM – 2:00 PM',
    opdDetails: 'Govt. Subsidized Emergency, General Medicine, Ortho, Eye & Maternity',
    beds: '700+ Beds',
    mapsQuery: 'Doon+Medical+College+Hospital+Dehradun',
    nearbyStays: [
      { id: 'stay_doon_1', name: 'Station Road Dharamshala & Lodge', type: 'Budget Stay', price: 550, dist: '500m near Junction', rating: 4.1 }
    ]
  },
  {
    id: 'hosp_cmi',
    name: 'CMI (Combined Medical Institute)',
    rating: '4.4',
    area: 'Haridwar Road, Near Araghar',
    distanceFromIsbt: 'ISBT se 6.5 km',
    distanceKm: 6.5,
    nodeId: 'n_civic',
    specialties: ['Multi-Specialty', 'Heart', '24x7 Emergency'],
    phone: '+91 135 272 0238',
    timings: '24x7 Emergency | OPD: 9:00 AM – 7:00 PM',
    opdDetails: 'Internal Medicine, Cardiology, Gynecology, Urology & Diagnostics',
    beds: '150+ Beds',
    mapsQuery: 'CMI+Hospital+Haridwar+Road+Dehradun',
    nearbyStays: [
      { id: 'stay_cmi_1', name: 'Araghar Residency Rooms', type: 'Hotel', price: 1150, dist: '350m from CMI', rating: 4.3 }
    ]
  },
  {
    id: 'hosp_drishti',
    name: 'Drishti Eye Institute',
    rating: '4.8',
    area: 'Rajpur Road, Astley Hall',
    distanceFromIsbt: 'ISBT se 7.5 km',
    distanceKm: 7.5,
    nodeId: 'n_connaught',
    specialties: ['Eye'],
    phone: '+91 135 271 3999',
    timings: 'Mon–Sat: 9:00 AM – 6:30 PM',
    opdDetails: 'LASIK, Cataract Surgery, Retina, Glaucoma & Pediatric Eye Care',
    beds: 'Dedicated Eye Centre',
    mapsQuery: 'Drishti+Eye+Institute+Rajpur+Road+Dehradun',
    nearbyStays: [
      { id: 'stay_eye_1', name: 'Clock Tower Central Hotel', type: 'Family Hotel', price: 1450, dist: '400m at Astley Hall', rating: 4.5 }
    ]
  }
];

const COLLEGES = [
  {
    id: 'col_upes',
    name: 'UPES (Bidholi & Kandoli Campus)',
    campus: 'Bidholi Campus',
    distanceFromStation: 'Railway Station se 16 km',
    distanceKm: 16,
    nodeId: 'n_west_res',
    streams: ['Engineering', 'Management', 'Law', 'Design'],
    popularCourses: 'B.Tech (CSE/Aerospace), MBA Energy, BBA-LLB, B.Des',
    visitTimings: 'Mon–Sat: 9:00 AM – 5:00 PM (Campus Tour with Photo ID)',
    admissionHelpdesk: '1800 102 8737 (Toll Free)',
    website: 'https://www.upes.ac.in',
    nearbyPGs: [
      { id: 'pg_upes_1', name: 'Bidholi Scholars Boys/Girls Hostel', type: 'Student Hostel', price: 9500, unit: '/month (Meals incl.)', rating: 4.5 },
      { id: 'pg_upes_2', name: 'Pondha Parent Visit Guest Room', type: 'Hourly / Daily Stay', price: 1100, unit: '/night', rating: 4.4 }
    ]
  },
  {
    id: 'col_geu',
    name: 'Graphic Era (Deemed University)',
    campus: 'Bell Road, Clement Town',
    distanceFromStation: 'Railway Station se 10 km',
    distanceKm: 10,
    nodeId: 'n_university',
    streams: ['Engineering', 'Management', 'Medical', 'Design'],
    popularCourses: 'B.Tech CSE/AI, BCA, MBA, B.Sc Biotech, Hotel Management',
    visitTimings: 'Mon–Sat: 8:30 AM – 5:30 PM',
    admissionHelpdesk: '+91 135 264 3421',
    website: 'https://www.geu.ac.in',
    nearbyPGs: [
      { id: 'pg_geu_1', name: 'Clement Town Student Nest PG', type: 'Student PG', price: 8500, unit: '/month', rating: 4.6 },
      { id: 'pg_geu_2', name: 'Subhash Nagar Parent Residency', type: 'Guest House', price: 950, unit: '/night', rating: 4.3 }
    ]
  },
  {
    id: 'col_dit',
    name: 'DIT University',
    campus: 'Makkawala, Mussoorie Rd',
    distanceFromStation: 'Railway Station se 12 km',
    distanceKm: 12,
    nodeId: 'n_north_metro',
    streams: ['Engineering', 'Management', 'Design'],
    popularCourses: 'B.Tech CSE, B.Arch Architecture, B.Des UX, MBA, B.Pharm',
    visitTimings: 'Mon–Sat: 9:00 AM – 5:00 PM',
    admissionHelpdesk: '1800 121 041000',
    website: 'https://www.dituniversity.edu.in',
    nearbyPGs: [
      { id: 'pg_dit_1', name: 'Mussoorie Rd Hillview PG', type: 'Student PG', price: 9000, unit: '/month', rating: 4.5 }
    ]
  },
  {
    id: 'col_fri',
    name: 'FRI (Forest Research Institute)',
    campus: 'Kaulagarh Road',
    distanceFromStation: 'Railway Station se 6 km',
    distanceKm: 6,
    nodeId: 'n_botanical',
    streams: ['Engineering', 'Management'],
    popularCourses: 'M.Sc Forestry, Wood Science & Tech, Environment Management, PhD',
    visitTimings: 'Tue–Sun: 9:00 AM – 5:30 PM (Govt ID Required)',
    admissionHelpdesk: '+91 135 275 1826',
    website: 'https://fri.icfre.gov.in',
    nearbyPGs: [
      { id: 'pg_fri_1', name: 'Kaulagarh Scholars Stay', type: 'Guest House', price: 1050, unit: '/night', rating: 4.5 }
    ]
  },
  {
    id: 'col_uttaranchal',
    name: 'Uttaranchal University',
    campus: 'Prem Nagar, NH-72',
    distanceFromStation: 'Railway Station se 11 km',
    distanceKm: 11,
    nodeId: 'n_it_phase2',
    streams: ['Engineering', 'Law', 'Management'],
    popularCourses: 'BA-LLB / BBA-LLB (Law College Dehradun), B.Tech, MBA, B.Pharm',
    visitTimings: 'Mon–Sat: 8:30 AM – 5:00 PM',
    admissionHelpdesk: '1800 212 4201',
    website: 'https://www.uudoon.in',
    nearbyPGs: [
      { id: 'pg_uu_1', name: 'Prem Nagar Campus View PG', type: 'Student PG', price: 7500, unit: '/month', rating: 4.4 }
    ]
  },
  {
    id: 'col_doon',
    name: 'Doon University',
    campus: 'Mothrowala, Kedarpur',
    distanceFromStation: 'Railway Station se 7 km',
    distanceKm: 7,
    nodeId: 'n_stadium',
    streams: ['Management', 'Design'],
    popularCourses: 'Foreign Languages (Japanese/Spanish/German), MBA, Environmental Sci, Media',
    visitTimings: 'Mon–Fri: 9:30 AM – 5:00 PM',
    admissionHelpdesk: '+91 135 253 3105',
    website: 'https://www.doonuniversity.ac.in',
    nearbyPGs: [
      { id: 'pg_doon_1', name: 'Mothrowala Student Rooms', type: 'PG / Room', price: 6500, unit: '/month', rating: 4.2 }
    ]
  },
  {
    id: 'col_sgrr',
    name: 'Shri Guru Ram Rai (SGRR) University',
    campus: 'Patel Nagar Campus',
    distanceFromStation: 'Railway Station se 2.5 km',
    distanceKm: 2.5,
    nodeId: 'n_bazaar',
    streams: ['Medical', 'Management', 'Engineering'],
    popularCourses: 'MBBS, MD/MS, B.Sc Nursing, BPT Physiotherapy, MBA, BCA',
    visitTimings: 'Mon–Sat: 9:00 AM – 4:30 PM',
    admissionHelpdesk: '1800 120 102 102',
    website: 'https://www.sgrru.ac.in',
    nearbyPGs: [
      { id: 'pg_sgrr_1', name: 'Patel Nagar Medicos Hostel', type: 'Student Hostel', price: 8000, unit: '/month', rating: 4.3 }
    ]
  },
  {
    id: 'col_gdmc',
    name: 'Govt. Doon Medical College (GDMC)',
    campus: 'Dehrakhas, Patel Nagar',
    distanceFromStation: 'Railway Station se 3 km',
    distanceKm: 3,
    nodeId: 'n_station',
    streams: ['Medical'],
    popularCourses: 'MBBS, MD/MS Clinical Specializations, Paramedical Diploma',
    visitTimings: 'Mon–Sat: 9:00 AM – 4:00 PM',
    admissionHelpdesk: '+91 135 272 6020',
    website: 'https://www.gdmcuk.com',
    nearbyPGs: [
      { id: 'pg_gdmc_1', name: 'Dehrakhas PG Residency', type: 'Student PG', price: 7800, unit: '/month', rating: 4.4 }
    ]
  },
  {
    id: 'col_ima',
    name: 'Indian Military Academy (IMA)',
    campus: 'Prem Nagar, Chakrata Rd',
    distanceFromStation: 'Railway Station se 8 km',
    distanceKm: 8,
    nodeId: 'n_it_phase2',
    streams: ['Engineering', 'Management'],
    popularCourses: 'Pre-Commission Army Officer Training (CDS / NDA / Technical Entry)',
    visitTimings: 'Restricted Defence Campus (Passing Out Parade: June & Dec)',
    admissionHelpdesk: 'joinindianarmy.nic.in',
    website: 'https://joinindianarmy.nic.in',
    nearbyPGs: [
      { id: 'pg_ima_1', name: 'IMA Gate Officers Family Guest Stay', type: 'Guest House', price: 1350, unit: '/night', rating: 4.7 }
    ]
  },
  {
    id: 'col_iit_roorkee',
    name: 'IIT Roorkee (Roorkee Campus)',
    campus: 'Roorkee Campus (72 km)',
    distanceFromStation: 'Railway Station se 72 km',
    distanceKm: 72,
    nodeId: 'n_bazaar',
    streams: ['Engineering', 'Management', 'Design'],
    popularCourses: 'B.Tech, B.Arch, M.Tech, MBA, PhD Research',
    visitTimings: 'Mon–Fri: 9:00 AM – 5:30 PM (Gate Pass Required)',
    admissionHelpdesk: '+91 1332 285 311',
    website: 'https://www.iitr.ac.in',
    nearbyPGs: [
      { id: 'pg_iitr_1', name: 'Roorkee Civil Lines Hotel', type: 'Hotel', price: 1400, unit: '/night', rating: 4.5 }
    ]
  }
];

const CONNECTED_HUBS = [
  {
    id: 'hub_mussoorie', name: 'Mussoorie', imageUrl: '/assets/places/pl_mussoorie.jpg', subtitle: '35 km • 1.5 hr drive', btnLabel: 'Plan Mussoorie Trip', targetDrop: 'Mussoorie Mall Road', nodeId: 'n_north_metro',
    weatherTag: '🏔️ 14°C Cool', roundTripFare: 1650, foodNearby: 'Char Dukan Pancakes (Landour), Lovely Omelette & Kalsang Momos', checklist: ['🧥 Warm Jacket', '🚫 Cars Ban Mall Rd 4–10 PM'],
    distance: '35 km from Dehradun', travelTime: '1 hr 15 min – 1.5 hr', bestTime: 'March–June & Oct–Feb (Subah 8 AM depart)',
    timings: 'Open 24 Hours (Gun Hill Ropeway: 9 AM – 6 PM | Mall Rd car entry restricted 4–10 PM)',
    highlights: ['Mall Road', 'Kempty Falls', 'Gun Hill Point', 'Lal Tibba & Landour', 'Company Garden', 'Camel Back Road'],
    visitorTip: 'Evening 4 PM – 10 PM ke beech Mall Road par private cars band rehti hain; Picture Palace ya Library Chowk par park karein.',
    description: 'Queen of Hills — Dehradun se sirf 35 km door 2,005m height par thanda hill station, waterfalls aur colonial cafes ke liye famous.',
    transportOptions: [
      { mode: '🚘 BlaBla Car Share', detail: 'Daily shared cars from Dehradun Junction / Rajpur Rd', approxFare: '₹120 – ₹180 / seat' },
      { mode: '🚕 Local / Hill Cab', detail: 'Private Sedan/SUV direct drop & sightseeing', approxFare: '₹750 – ₹1,100' },
      { mode: '🚌 UTC Hill Bus', detail: 'Every 20–30 min from Dehradun Railway Station', approxFare: '₹75 – ₹95' }
    ]
  },
  {
    id: 'hub_rishikesh', name: 'Rishikesh', imageUrl: '/assets/places/pl_rishikesh.svg', subtitle: '45 km • Yoga & Rafting', btnLabel: 'Plan Rishikesh Trip', targetDrop: 'Rishikesh Tapovan', nodeId: 'n_riverside',
    weatherTag: '🌊 21°C Breeze', roundTripFare: 1650, foodNearby: 'Chotiwala Thali, Little Buddha Cafe & Tapovan German Bakery', checklist: ['🌅 Aarti 5:30 PM', '🛟 Rafting Closed Jul–Aug'],
    distance: '45 km from Dehradun', travelTime: '1 hr 10 min', bestTime: 'Sept–June (Evening Ganga Aarti: 5:30–7:00 PM)',
    timings: 'Temples & Ghats: 5 AM – 9 PM | River Rafting: 8 AM – 4 PM (Closed Jul–Aug Monsoon)',
    highlights: ['Laxman Jhula & Ram Jhula', 'Triveni Ghat Ganga Aarti', 'Tapovan Cafes', 'River Rafting (Shivpuri)', 'Parmarth Niketan', 'Beatles Ashram'],
    visitorTip: 'River Rafting aur Bungee Jumping ke liye Tapovan/Shivpuri subah 9 AM tak pahunchein; Parmarth Niketan Aarti 5:30 PM par shuru hoti hai.',
    description: 'World Yoga Capital — Ganga kinaare aarti, adventure river rafting, camping aur peaceful ashrams sirf 45 km door.',
    transportOptions: [
      { mode: '🚘 BlaBla Car Share', detail: 'Frequent shared cabs from ISBT / Junction / Airport', approxFare: '₹120 – ₹160 / seat' },
      { mode: '🚕 Private Cab', detail: 'Direct drop via Jolly Grant / Bhaniyawala', approxFare: '₹850 – ₹1,250' },
      { mode: '🚌 UTC AC / Express Bus', detail: 'From Dehradun ISBT every 30 min', approxFare: '₹90 – ₹120' }
    ]
  },
  {
    id: 'hub_haridwar', name: 'Haridwar', imageUrl: '/assets/places/pl_haridwar.svg', subtitle: '55 km • Ganga Aarti & Ghats', btnLabel: 'Plan Haridwar Trip', targetDrop: 'Haridwar (Har Ki Pauri)', nodeId: 'n_lotus_bp',
    weatherTag: '🪔 Aarti 5:30 PM', roundTripFare: 1750, foodNearby: 'Mohan Ji Puri Wale, Hoshiyarpuri Lassi & Mathura Sweets', checklist: ['🌅 Ghat 45m Early', '🚆 Vande Bharat 1h'],
    distance: '55 km from Dehradun', travelTime: '1 hr 20 min', bestTime: 'Evening Ganga Aarti (5:30 PM – 7:00 PM)',
    timings: 'Har Ki Pauri: Open 24x7 | Mansa Devi & Chandi Devi Ropeway: 7:00 AM – 7:00 PM',
    highlights: ['Har Ki Pauri Ganga Aarti', 'Mansa Devi Temple', 'Chandi Devi Ropeway', 'Daksh Mahadev Temple', 'Shantikunj', 'Bara Bazaar'],
    visitorTip: 'Ganga Aarti ke liye shaam 5:15 PM se pehle Har Ki Pauri ghat par jagah le lein; railway station ghat se sirf 1.5 km hai.',
    description: 'Sacred Gateway to Char Dham — Har Ki Pauri par bhavya sandhya Ganga Aarti aur ancient Shaktipeeth temples.',
    transportOptions: [
      { mode: '🚆 Train (DDN → HW)', detail: 'Vande Bharat / Jan Shatabdi / Express trains', approxFare: '₹85 – ₹380' },
      { mode: '🚘 BlaBla Car Share', detail: 'Shared highway rides via Lachhiwala', approxFare: '₹130 – ₹180 / seat' },
      { mode: '🚌 UTC Express / Volvo', detail: 'Dehradun ISBT se non-stop buses', approxFare: '₹110 – ₹140' }
    ]
  },
  {
    id: 'hub_chardham', name: 'Char Dham Yatra', imageUrl: '/assets/places/hub_chardham.jpg', subtitle: 'Kedarnath, Badrinath, Gangotri, Yamunotri', btnLabel: 'Yatra & Helicopter Info', targetDrop: 'Kedarnath / Char Dham', nodeId: 'n_airport', isCharDham: true,
    weatherTag: '❄️ 4°C Alpine Peaks', roundTripFare: 14500, foodNearby: 'Sahastradhara Heliport Lounge & Yatra Route Garhwali Thali', checklist: ['🪪 Yatra Registration', '🧥 Thermal Wear + Raincoat'],
    distance: 'Sahastradhara Heliport Base (Dehradun)', travelTime: 'Heli: 45 min | Road: 6–10 hrs', bestTime: 'May–June & Sept–Oct (Yatra Season)',
    timings: 'Heliport Check-in: 5:30 AM – 6:30 AM | Temple Darshan: 4:00 AM – 9:00 PM',
    highlights: ['Kedarnath Dham (11,755 ft)', 'Badrinath Dham', 'Gangotri Temple', 'Yamunotri Dham', 'Sahastradhara Heliport VIP Shuttle'],
    visitorTip: 'Char Dham Yatra ke liye Uttarakhand Tourism Registration mandatory hai. Helicopter tickets sirf verified Sahastradhara operators se book karein.',
    description: 'Dehradun (Sahastradhara Heliport & Railway Station) poore Uttarakhand ki Char Dham Yatra aur Helicopter services ka mukhya base hub hai.',
    transportOptions: [
      { mode: '🚁 Helicopter Charter', detail: 'Same-day Kedarnath / Do Dham from Sahastradhara', approxFare: '₹7,850 – ₹14,500' },
      { mode: '🚙 Private Yatra SUV', detail: 'Innova Crysta / Tempo Traveller road package', approxFare: '₹3,200 / day+' },
      { mode: '🚌 GMOU / UTC Yatra Bus', detail: 'Rishikesh & Haridwar transit departures', approxFare: '₹450 – ₹900' }
    ]
  }
];

const TRAVEL_CATALOG = {
  bus: [
    { id: 'bus_1', operator: 'UTC Himalayan Volvo AC', route: 'ISBT Dehradun → Mussoorie Library', dep: '07:30 AM', dur: '1h 30m', price: 95, seatsLeft: 14, type: 'AC Hill Bus' },
    { id: 'bus_2', operator: 'UTC Express AC', route: 'ISBT Dehradun → Haridwar → Rishikesh', dep: '08:15 AM', dur: '1h 20m', price: 110, seatsLeft: 18, type: 'AC Seater' },
    { id: 'bus_3', operator: 'Garhwal Hill Cruiser', route: 'Dehradun Junction → Chakrata', dep: '06:45 AM', dur: '3h 15m', price: 185, seatsLeft: 9, type: 'Hill Express' },
    { id: 'bus_4', operator: 'Smart City Electric Shuttle', route: 'Dehradun Junction ↔ Jolly Grant Airport', dep: 'Every 30m', dur: '45m', price: 120, seatsLeft: 22, type: 'Electric AC' }
  ],
  train: [
    { id: 'trn_1', operator: '22458 Vande Bharat Express', route: 'Dehradun Junction (DDN) → Haridwar → Roorkee', dep: '07:00 AM', dur: '1h 12m', price: 380, seatsLeft: 26, type: 'Chair Car (CC)' },
    { id: 'trn_2', operator: '12056 Jan Shatabdi Express', route: 'Dehradun Junction (DDN) → Haridwar → Roorkee', dep: '05:00 AM', dur: '1h 05m', price: 165, seatsLeft: 42, type: 'AC Chair / 2S' },
    { id: 'trn_3', operator: '14114 Subedarganj Link Exp', route: 'Dehradun Junction (DDN) → Haridwar Jn', dep: '01:25 PM', dur: '1h 25m', price: 95, seatsLeft: 35, type: 'Sleeper / 3A' },
    { id: 'trn_4', operator: '19020 Haridwar–Dehradun Exp', route: 'Haridwar Jn (HW) → Dehradun Junction (DDN)', dep: '05:40 PM', dur: '1h 30m', price: 85, seatsLeft: 30, type: 'General / SL' }
  ],
  helicopter: [
    { id: 'heli_1', operator: 'Pawan Hans / Himalayan Heli', route: 'Sahastradhara Heliport (Ddn) → Kedarnath Same-Day', dep: '06:30 AM', dur: '45m Flight', price: 7850, seatsLeft: 4, type: 'Char Dham Heli' },
    { id: 'heli_2', operator: 'Aryan Aviation Charter', route: 'Sahastradhara Heliport → Do Dham (Kedarnath + Badrinath)', dep: '06:00 AM', dur: '1 Day VIP', price: 14500, seatsLeft: 3, type: 'Do Dham VIP' },
    { id: 'heli_3', operator: 'Doon Valley Joyride', route: 'Sahastradhara → Mussoorie & George Everest Aerial Tour', dep: '10:30 AM', dur: '20m Ride', price: 3499, seatsLeft: 5, type: 'Scenic Joyride' }
  ],
  hotel: [
    { id: 'htl_1', operator: 'Hotel Doon Palace (Near Junction)', route: 'Station Road, 400m from Railway Station', dep: 'Check-in 12 PM', dur: '1 Night / Hourly', price: 1199, seatsLeft: 6, type: 'Budget Family' },
    { id: 'htl_2', operator: 'Malsi Care Residency (Near Max Hospital)', route: 'Mussoorie Rd, 300m from Max Hospital', dep: '24x7 Check-in', dur: 'Patient + Attendant', price: 1350, seatsLeft: 5, type: 'Hospital Stay' },
    { id: 'htl_3', operator: 'Bidholi Scholars PG & Rooms (Near UPES)', route: 'Bidholi Valley, Near UPES Gate', dep: 'Daily / Monthly', dur: 'Wi-Fi + Meals', price: 950, seatsLeft: 8, type: 'Student Stay' },
    { id: 'htl_4', operator: 'Savoy Foothills Cottage (Mussoorie Rd)', route: 'Mall Road / Rajpur Scenic View', dep: 'Check-in 1 PM', dur: 'Deluxe AC Room', price: 2499, seatsLeft: 4, type: 'Hill Boutique' }
  ]
};

module.exports = { HOSPITALS, COLLEGES, CONNECTED_HUBS, TRAVEL_CATALOG };
