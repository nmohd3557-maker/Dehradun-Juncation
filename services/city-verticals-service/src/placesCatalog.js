// Comprehensive Dehradun First-Time Visitor Guide & Uttarakhand Directory
const MAX_RADIUS_KM = null;

const PLACE_CATEGORIES = [
  { id: 'all',           label: 'All Places',            icon: '✨' },
  { id: 'hill_stations', label: 'Hill Stations & Nature',icon: '🏔️' },
  { id: 'pilgrimage',    label: 'Pilgrimage & Temples',  icon: '🛕' },
  { id: 'colleges',      label: 'Colleges & Institutes', icon: '🎓' },
  { id: 'medical',       label: 'Medical & Hospitals',   icon: '🏥' },
  { id: 'city_tourism',  label: 'Famous Places & Transit',icon: '🛍️' }
];

const VISITOR_ESSENTIALS = {
  title: 'First-Time in Dehradun? Complete Survival & Transport Guide',
  subtitle: 'Everything a new visitor, student, patient, or tourist needs to know on Day 1 in Doon Valley.',
  arrivalHubs: [
    { name: 'Dehradun Junction (Railway Station)', icon: '🚆', tips: 'Exit via Main Gate 1 onto Station Road. Paltan Bazaar & Clock Tower are just 1.5 km (6–8 min). Prepaid taxi booth, Vikram stands, and Smart City Electric Buses operate right outside the station.' },
    { name: 'ISBT Dehradun (Shimla Bypass)', icon: '🚌', tips: '6 km south of city center. Use City Cab, Auto, or Electric Bus Route toward Clock Tower / Railway Station / Rajpur Road.' },
    { name: 'Jolly Grant Airport (DED)', icon: '✈️', tips: '25 km southeast in Doiwala (~40 min). Pre-book a Dehradun Junction Cab, shared BlaBla Carpool (₹110–₹150), or catch the AC Airport Shuttle Bus.' }
  ],
  transportGuide: [
    { mode: 'Vikram (Blue/Green Shared Auto)', fare: '₹15 – ₹35', notes: 'Dehradun’s lifeline! Fixed routes 1–8 connect Railway Station, Clock Tower, Rajpur Rd, Prem Nagar, ISBT & Rispana.' },
    { mode: 'Smart City Electric Bus', fare: '₹10 – ₹45', notes: 'Clean AC e-buses run on Rajpur Rd, ISBT–Clock Tower, Sahastradhara, FRI/Prem Nagar, and Jolly Grant Airport.' },
    { mode: 'Bike Moto / Auto (App)', fare: '₹25 – ₹120', notes: 'Fastest way to beat Rajpur Road & Clock Tower peak traffic (9–11 AM & 5–8 PM).' },
    { mode: 'Mini / Sedan / SUV Cab', fare: '₹60 – ₹1,800', notes: 'Best for families, luggage, hospital visits, hill trips (Mussoorie, Dhanaulti, Chakrata, Rishikesh, Haridwar) & intercity rides.' },
    { mode: 'BlaBla Carpool (Shared)', fare: '₹110 – ₹280 / seat', notes: 'Budget-friendly shared rides to Mussoorie, Haridwar, Rishikesh, Roorkee, Chakrata & Airport.' }
  ],
  helplines: [
    { label: 'Emergency Police / Fire', number: '112' },
    { label: 'Ambulance (108 Uttarakhand)', number: '108' },
    { label: 'Women Helpline', number: '1090' },
    { label: 'Uttarakhand Tourist Info', number: '1364' },
    { label: 'Railway Enquiry', number: '139' }
  ],
  localTips: [
    'Carry a light jacket even in summer if heading to Mussoorie, Dhanaulti, or Chakrata — hill temperatures drop 8–12°C.',
    'Rajpur Road & Clock Tower see heavy traffic between 5:30 PM – 8:30 PM; prefer Bike Moto or start hill trips before 8:00 AM.',
    'For FRI, IMA, RIMC, and UPES campuses, always carry a valid government photo ID (Aadhaar / Driving License).'
  ]
};

const DEHRADUN_PLACES = [
  // Top 10+ Dehradun City & Uttarakhand Places
  {
    id: 'pl_robbers_cave', category: 'hill_stations', name: "Robber's Cave (Guchhupani)",
    area: 'Anarwala, Garhi Cantt', nodeId: 'n_heritage', distanceFromDdnKm: 8, travelTimeLabel: '~25 min',
    badge: 'Must Visit', timings: '7:00 AM – 6:00 PM (Daily)', entryFee: '₹35 (approx.)',
    bestTime: 'Subah 8–11 baje',
    howToReach: '8 km from Dehradun Junction via Garhi Cantt & Anarwala Village.',
    transportOptions: [
      { mode: '🛺 Auto / Mini Cab', detail: 'Direct via Garhi Cantt Road', approxFare: '₹120 – ₹190' },
      { mode: '🏍️ Bike Moto', detail: 'Fastest from Clock Tower', approxFare: '₹60 – ₹85' },
      { mode: '🚌 Vikram + Walk', detail: 'Garhi Cantt Vikram + short E-rickshaw', approxFare: '₹30 – ₹50' }
    ],
    visitorTip: 'Wear sandals/shorts — you walk ankle-deep inside cool natural stream water.',
    highlights: ['Natural River Gorge', 'Cold Stream Walk', 'Waterfall Inside Cave'],
    description: 'Natural 600-meter limestone cave formation with an icy stream flowing right through narrow canyon walls.'
  },
  {
    id: 'pl_sahastradhara', category: 'hill_stations', name: 'Sahastradhara Sulphur Springs',
    area: 'Baldi River Valley, Dehradun', nodeId: 'n_riverside', distanceFromDdnKm: 14, travelTimeLabel: '~35 min',
    badge: 'City Nature', timings: '7:00 AM – 7:00 PM', entryFee: 'Free (Ropeway ₹250)',
    bestTime: 'Subah 8–11 baje',
    howToReach: '14 km northeast via Sahastradhara Road.',
    transportOptions: [
      { mode: '🚕 Mini / Auto', detail: 'Direct from Clock Tower / Junction', approxFare: '₹180 – ₹260' },
      { mode: '🏍️ Bike Moto', detail: 'Via IT Park Sahastradhara Rd', approxFare: '₹95 – ₹130' },
      { mode: '🚌 City Bus / Vikram', detail: 'Parade Ground / Clock Tower route', approxFare: '₹25 – ₹40' }
    ],
    visitorTip: 'Carry spare clothes if bathing in the medicinal sulphur springs.',
    highlights: ['Thousand-Fold Springs', 'Sulphur Water', 'Ropeway'],
    description: 'Famous cascading limestone waterfalls and therapeutic sulphur springs along the scenic Baldi river.'
  },
  {
    id: 'pl_fri', category: 'colleges', name: 'FRI (Forest Research Institute)',
    area: 'Kaulagarh Road, Dehradun', nodeId: 'n_botanical', distanceFromDdnKm: 6, travelTimeLabel: '~18 min',
    badge: 'Heritage Campus', timings: '9:00 AM – 5:30 PM (Tue–Sun)', entryFee: '₹40 (approx.)',
    bestTime: 'Subah 9–12 baje',
    howToReach: '6 km west of Dehradun Junction on Kaulagarh / Chakrata Road.',
    transportOptions: [
      { mode: '🛺 Auto / Mini Cab', detail: 'Direct to Brandis Gate (Photo ID check)', approxFare: '₹100 – ₹160' },
      { mode: '🚌 Vikram #2 / City Bus', detail: 'Prem Nagar / Ballupur route', approxFare: '₹20 – ₹30' }
    ],
    visitorTip: 'Carry original photo ID at gate.',
    highlights: ['Greco-Roman Architecture', '6 Forestry Museums', 'Botanical Gardens'],
    description: 'Iconic 1906 red-brick campus spread over 450 hectares — premier forestry university & sightseeing spot.'
  },
  {
    id: 'pl_tapkeshwar', category: 'pilgrimage', name: 'Tapkeshwar Mahadev Temple',
    area: 'Garhi Cantt, Dehradun', nodeId: 'n_heritage', distanceFromDdnKm: 6, travelTimeLabel: '~20 min',
    badge: 'Ancient Shiva Cave', timings: '4:00 AM – 10:00 PM', entryFee: 'Free Entry',
    bestTime: 'Subah 6–9 baje',
    howToReach: '6 km northwest from Dehradun Junction via Garhi Cantt.',
    transportOptions: [
      { mode: '🛺 Auto / Mini Cab', detail: 'Direct drop near temple stairs', approxFare: '₹95 – ₹150' },
      { mode: '🚌 Vikram / City Bus', detail: 'Garhi Cantt / Tapkeshwar route', approxFare: '₹20 – ₹30' }
    ],
    visitorTip: 'Arrive early on Mondays for quick darshan.',
    highlights: ['Natural Cave Shivalinga', 'Tons River Bank'],
    description: 'Revered riverside cave temple dedicated to Lord Shiva where natural water drips over the Shivalinga.'
  },
  {
    id: 'pl_buddha_temple', category: 'pilgrimage', name: 'Mindrolling Monastery (Buddha Temple)',
    area: 'Clement Town, Dehradun', nodeId: 'n_south_ext', distanceFromDdnKm: 9, travelTimeLabel: '~25 min',
    badge: 'Peace & Architecture', timings: '9:00 AM – 6:00 PM', entryFee: 'Free Entry',
    bestTime: 'Subah 10–12 ya Shaam 4–6 baje',
    howToReach: '9 km south near ISBT & Graphic Era in Clement Town.',
    transportOptions: [
      { mode: '🚕 Auto / Mini Cab', detail: '8 min from ISBT; 25 min from Junction', approxFare: '₹120 – ₹190' },
      { mode: '🚌 City Bus / Vikram', detail: 'Clement Town route + E-rickshaw', approxFare: '₹25 – ₹40' }
    ],
    visitorTip: 'Try Tibetan momos at cafes right outside the gate.',
    highlights: ['103-ft Buddha Statue', 'Great Stupa', 'Manicured Gardens'],
    description: 'One of India’s largest Buddhist centers featuring a towering Great Stupa and serene gardens.'
  },
  {
    id: 'pl_malsi_zoo', category: 'hill_stations', name: 'Dehradun Zoo (Malsi Deer Park)',
    area: 'Mussoorie Diversion Rd', nodeId: 'n_hospital', distanceFromDdnKm: 10, travelTimeLabel: '~25 min',
    badge: 'Family Park', timings: '10:00 AM – 5:00 PM (Closed Mon)', entryFee: '₹50 (approx.)',
    bestTime: 'Subah 10–1 baje',
    howToReach: '10 km north on Mussoorie Road near Max Hospital.',
    transportOptions: [
      { mode: '🚕 Cab / Auto', detail: 'Direct up Rajpur Rd toward Malsi', approxFare: '₹140 – ₹220' },
      { mode: '🚌 Rajpur Electric Bus', detail: 'From Clock Tower / Junction', approxFare: '₹20 – ₹30' }
    ],
    visitorTip: 'Closed every Monday.',
    highlights: ['Two-Horned Deer', 'Mini Aquarium', 'Kids Park'],
    description: 'Lush foothill zoological park on the way to Mussoorie — popular weekend outing for families.'
  },
  {
    id: 'pl_clock_tower', category: 'city_tourism', name: 'Clock Tower (Ghanta Ghar)',
    area: 'Rajpur Road Center', nodeId: 'n_connaught', distanceFromDdnKm: 1.5, travelTimeLabel: '~7 min',
    badge: 'Iconic Landmark', timings: 'Open 24 Hours', entryFee: 'Free Entry',
    bestTime: 'Shaam 5:30–9 baje',
    howToReach: '1.5 km north of Dehradun Junction via Gandhi Road.',
    transportOptions: [
      { mode: '🛺 E-Rickshaw / Auto / Bike', detail: '6 min from Railway Station', approxFare: '₹20 – ₹50' },
      { mode: '🚌 City Bus / Vikram', detail: 'All routes pass Clock Tower', approxFare: '₹10 – ₹20' }
    ],
    visitorTip: 'Zero-mile center connecting Paltan Bazaar & Rajpur Road.',
    highlights: ['Six-Faced Clock Tower', 'Heart of Dehradun'],
    description: 'Historic 6-faced landmark tower connecting Rajpur Road, Chakrata Road, and Paltan Bazaar.'
  },
  {
    id: 'pl_paltan_bazaar', category: 'city_tourism', name: 'Paltan Bazaar & Tibetan Market',
    area: 'Clock Tower to Railway Stn', nodeId: 'n_sector18', distanceFromDdnKm: 1.2, travelTimeLabel: '~6 min',
    badge: 'Shopping & Food', timings: '10:00 AM – 9:30 PM', entryFee: 'Free Entry',
    bestTime: 'Shaam 4:30–8:30 baje',
    howToReach: '1 km stretch between Clock Tower and Dehradun Junction.',
    transportOptions: [
      { mode: '🚶 Walk / E-Rickshaw', detail: '5 min from Railway Station', approxFare: '₹15 – ₹30' }
    ],
    visitorTip: 'Famous for Doon Basmati rice, Ellora’s Bakery & street food.',
    highlights: ['Basmati Rice & Woolens', 'Street Momos & Bun Tikki'],
    description: 'Dehradun’s bustling heritage shopping street famous for Doon Basmati rice and woolens.'
  },
  {
    id: 'pl_darbar_sahib', category: 'pilgrimage', name: 'Guru Ram Rai Darbar Sahib',
    area: 'Jhanda Bazar, Near Junction', nodeId: 'n_station', distanceFromDdnKm: 1.5, travelTimeLabel: '~8 min',
    badge: 'City Heritage', timings: '5:00 AM – 9:00 PM', entryFee: 'Free Entry',
    bestTime: 'Subah 7–11 baje',
    howToReach: '1.5 km from Dehradun Junction in Jhanda Mohalla.',
    transportOptions: [
      { mode: '🛺 E-Rickshaw / Auto', detail: '5–8 min from Gate 1', approxFare: '₹20 – ₹50' }
    ],
    visitorTip: 'Cover head inside Darbar.',
    highlights: ['1676 Heritage Shrine', 'Jhanda Mela', 'Sacred Sarovar'],
    description: 'Historic 1676 shrine that gave Dehradun its name, famed for frescoes and Jhanda Fair.'
  },
  {
    id: 'pl_pacific_mall', category: 'city_tourism', name: 'Pacific Mall Dehradun',
    area: 'Jakhan, Rajpur Road', nodeId: 'n_mall', distanceFromDdnKm: 7, travelTimeLabel: '~18 min',
    badge: 'Shopping & Cinema', timings: '11:00 AM – 10:30 PM', entryFee: 'Free Entry',
    bestTime: 'Dopahar & Shaam (1–9:30 PM)',
    howToReach: '7 km north along Rajpur Road in Jakhan.',
    transportOptions: [
      { mode: '🚕 Mini Cab / Auto', detail: '18 min up Rajpur Road', approxFare: '₹110 – ₹170' },
      { mode: '🚌 Electric Bus / Vikram #1', detail: 'Direct from Clock Tower', approxFare: '₹20 – ₹30' }
    ],
    visitorTip: 'Top mall for PVR movies, dining & cafes.',
    highlights: ['PVR Cinemas', 'Brand Outlets', 'Food Court'],
    description: 'Popular lifestyle mall on Rajpur Road for movies, shopping, and dining.'
  },
  {
    id: 'pl_lacchiwala', category: 'hill_stations', name: 'Lacchiwala Nature Park',
    area: 'Doiwala–Haridwar Rd', nodeId: 'n_airport', distanceFromDdnKm: 18, travelTimeLabel: '~35 min',
    badge: 'Picnic Spot', timings: '8:00 AM – 5:00 PM', entryFee: '₹40 (approx.)',
    bestTime: 'Subah 9–1 baje',
    howToReach: '18 km east on Haridwar Highway near Doiwala.',
    transportOptions: [
      { mode: '🚕 Cab / Auto', detail: 'Via Haridwar Highway', approxFare: '₹260 – ₹380' }
    ],
    visitorTip: 'Only 7 km from Jolly Grant Airport.',
    highlights: ['Water Pools', 'Sal Forest Trails'],
    description: 'Peaceful Sal-forest picnic reserve near Doiwala with river-water pools.'
  },
  {
    id: 'pl_prakasheshwar', category: 'pilgrimage', name: 'Prakasheshwar Mahadev Temple',
    area: 'Mussoorie Road, Kuthalgate', nodeId: 'n_north_metro', distanceFromDdnKm: 12, travelTimeLabel: '~28 min',
    badge: 'Crystal Shivalinga', timings: '6:00 AM – 8:00 PM', entryFee: 'Free (No-Donation Temple)',
    bestTime: 'Subah 7–11 baje',
    howToReach: '12 km up Mussoorie Road right before Kuthalgate.',
    transportOptions: [
      { mode: '🚕 Cab / Auto', detail: 'Along Mussoorie Highway', approxFare: '₹170 – ₹250' },
      { mode: '🚌 Mussoorie Bus', detail: 'Stops at Kuthalgate', approxFare: '₹30 – ₹45' }
    ],
    visitorTip: 'Enjoy complimentary hot chai served to devotees.',
    highlights: ['Crystal Lingam', 'Free Chai & Bhandara'],
    description: 'Famous roadside Shiva temple en route to Mussoorie known for its crystal Shivalinga.'
  },
  {
    id: 'pl_sai_darbar', category: 'pilgrimage', name: 'Sai Darbar Temple',
    area: 'Rajpur Road, Dehradun', nodeId: 'n_startup', distanceFromDdnKm: 8, travelTimeLabel: '~20 min',
    badge: 'Spiritual Landmark', timings: '6:00 AM – 9:00 PM', entryFee: 'Free Entry',
    bestTime: 'Thursday Shaam 7 baje',
    howToReach: '8 km straight up Rajpur Road past Jakhan.',
    transportOptions: [
      { mode: '🚕 Cab / Auto', detail: 'Straight along Rajpur Road', approxFare: '₹120 – ₹180' }
    ],
    visitorTip: '2 min ahead of Pacific Mall.',
    highlights: ['White Marble Temple', 'Rajpur Greenery'],
    description: 'Elegant white-marble Shirdi Sai Baba temple nestled along leafy Rajpur Road.'
  },
  {
    id: 'pl_mussoorie', category: 'hill_stations', name: 'Mussoorie Mall Road & Kempty Falls',
    area: 'Queen of Hills, Mussoorie', nodeId: 'n_north_metro', distanceFromDdnKm: 35, travelTimeLabel: '~1 hr 15 min',
    badge: 'Top Hill Station', timings: 'Open 24 Hours (Ropeway: 9 AM – 6 PM)', entryFee: 'Free (Ropeway ₹150)',
    bestTime: 'Subah 8–6 baje',
    howToReach: '35 km uphill via Rajpur Road & Diversion.',
    transportOptions: [
      { mode: '🚕 Cab (Sedan/SUV)', detail: 'From Dehradun Junction', approxFare: '₹750 – ₹1,100' },
      { mode: '🚘 BlaBla Carpool', detail: 'Shared seats from Junction', approxFare: '₹120 – ₹180 / seat' },
      { mode: '🚌 UTC Hill Bus', detail: 'Every 20–30 min outside Junction', approxFare: '₹75 – ₹95' }
    ],
    visitorTip: 'Mall Rd restricts private cars 4–10 PM.',
    highlights: ['Mall Road', 'Gun Hill', 'Kempty Falls'],
    description: 'Iconic Himalayan hill station perched at 2,005m offering panoramic Doon Valley views.'
  },
  {
    id: 'pl_dhanaulti', category: 'hill_stations', name: 'Dhanaulti Eco Park',
    area: 'Chamba–Mussoorie Rd, Tehri', nodeId: 'n_north_metro', distanceFromDdnKm: 60, travelTimeLabel: '~2 hrs',
    badge: 'Pine Forest', timings: '8:00 AM – 6:00 PM', entryFee: '₹30 (approx.)',
    bestTime: 'March–June & Dec–Feb',
    howToReach: '60 km via Mussoorie–Chamba Road.',
    transportOptions: [
      { mode: '🚕 Prime Cab / SUV', detail: 'Via Mussoorie Bypass', approxFare: '₹1,300 – ₹1,850' },
      { mode: '🚘 BlaBla Carpool', detail: 'Weekend shared rides', approxFare: '₹200 – ₹280 / seat' }
    ],
    visitorTip: 'Combine with Maa Surkanda Devi Temple.',
    highlights: ['Deodar Forests', 'Snow Views'],
    description: 'Serene alpine retreat surrounded by dense cedar and oak forests.'
  },
  {
    id: 'pl_chakrata', category: 'hill_stations', name: 'Chakrata & Tiger Falls',
    area: 'Jaunsar Bawar, Dehradun Dist.', nodeId: 'n_west_res', distanceFromDdnKm: 90, travelTimeLabel: '~3 hrs',
    badge: 'Offbeat Hills', timings: '6:00 AM – 6:00 PM', entryFee: 'Free Entry',
    bestTime: 'Subah 7 baje departure',
    howToReach: '90 km northwest via Vikas Nagar & Kalsi.',
    transportOptions: [
      { mode: '🚙 Prime SUV / Cab', detail: 'Via Kalsi & Sahiya', approxFare: '₹1,900 – ₹2,400' },
      { mode: '🚘 BlaBla Carpool', detail: 'Weekend shared SUVs', approxFare: '₹220 – ₹320 / seat' }
    ],
    visitorTip: 'Wear grippy shoes for Tiger Falls trail.',
    highlights: ['Tiger Falls', 'Chilmiri Neck', 'Deoban'],
    description: 'Pristine cantonment hill town inside Dehradun district known for dramatic waterfalls.'
  },
  {
    id: 'pl_haridwar', category: 'pilgrimage', name: 'Har Ki Pauri, Haridwar',
    area: 'Ganga Ghat, Haridwar', nodeId: 'n_lotus_bp', distanceFromDdnKm: 54, travelTimeLabel: '~1 hr 20 min',
    badge: 'Ganga Aarti', timings: 'Open 24 Hours (Aarti: 5:30–6:45 PM)', entryFee: 'Free Entry',
    bestTime: 'Shaam 4:30 PM (Ganga Aarti)',
    howToReach: '54 km southeast via NH-7 (Doiwala–Raiwala).',
    transportOptions: [
      { mode: '🚕 Cab / SUV', detail: '1 hr 15 min highway drive', approxFare: '₹950 – ₹1,400' },
      { mode: '🚘 BlaBla Carpool', detail: 'Hourly shared cars', approxFare: '₹130 – ₹180 / seat' },
      { mode: '🚆 Train / 🚌 Bus', detail: '15+ daily trains & buses', approxFare: '₹45 – ₹110' }
    ],
    visitorTip: 'Reach Brahma Kund 45 min before sunset.',
    highlights: ['Ganga Aarti', 'Mansa Devi Ropeway'],
    description: 'Holy Ganga ghat town famous for its evening Maha Aarti.'
  },
  {
    id: 'pl_rishikesh', category: 'pilgrimage', name: 'Rishikesh (Ram Jhula & Parmarth Niketan)',
    area: 'Tapovan & Swargashram', nodeId: 'n_riverside', distanceFromDdnKm: 45, travelTimeLabel: '~1 hr 10 min',
    badge: 'Yoga Capital', timings: 'Open All Day (Aarti: 5:30–6:30 PM)', entryFee: 'Free Entry',
    bestTime: 'Subah Rafting & Shaam Aarti',
    howToReach: '45 km via Doiwala & Ranipokhari.',
    transportOptions: [
      { mode: '🚕 Cab / SUV', detail: 'Direct to Tapovan / Ram Jhula', approxFare: '₹850 – ₹1,250' },
      { mode: '🚘 BlaBla Carpool', detail: 'Shared rides from ISBT & Airport', approxFare: '₹110 – ₹160 / seat' }
    ],
    visitorTip: 'Explore Ram Jhula & Parmarth Niketan on foot.',
    highlights: ['Parmarth Aarti', 'Ram Jhula', 'River Rafting'],
    description: 'World-renowned spiritual & yoga hub on the banks of the Ganga.'
  },
  {
    id: 'pl_isbt', category: 'city_tourism', name: 'ISBT Dehradun',
    area: 'Haridwar Bypass / Clement Town', nodeId: 'n_toll', distanceFromDdnKm: 6, travelTimeLabel: '~16 min',
    badge: 'Bus Terminal', timings: 'Open 24 Hours', entryFee: 'Free Entry',
    bestTime: '24x7 Bus Hub',
    howToReach: '6 km south of Dehradun Junction.',
    transportOptions: [
      { mode: '🚕 Cab / Auto / Bike', detail: '15 min from Railway Station', approxFare: '₹70 – ₹150' },
      { mode: '🚌 Electric Bus / Vikram', detail: 'ISBT–Clock Tower shuttle', approxFare: '₹15 – ₹30' }
    ],
    visitorTip: 'Main interstate bus hub.',
    highlights: ['Volvo & UTC Buses', '24x7 Hub'],
    description: 'Main interstate bus terminal connecting Dehradun with regional hubs.'
  },
  {
    id: 'pl_airport', category: 'city_tourism', name: 'Jolly Grant Airport (DED)',
    area: 'Doiwala, Dehradun', nodeId: 'n_airport', distanceFromDdnKm: 25, travelTimeLabel: '~42 min',
    badge: 'Airport', timings: 'Open 24 Hours', entryFee: 'Ticketed Passengers',
    bestTime: 'Arrive 90 min before flight',
    howToReach: '25 km southeast via Haridwar Highway.',
    transportOptions: [
      { mode: '🚕 Prime Sedan / EV Cab', detail: '40 min highway drive', approxFare: '₹480 – ₹680' },
      { mode: '🚘 BlaBla Carpool', detail: 'Shared seats to Clock Tower', approxFare: '₹110 – ₹150 / seat' },
      { mode: '🚌 AC Airport Shuttle', detail: 'ISBT / Station to Airport', approxFare: '₹100 – ₹150' }
    ],
    visitorTip: 'Keep 30 min buffer for evening highway traffic.',
    highlights: ['Domestic Terminal', 'Cab & Carpool Pickup'],
    description: 'Dehradun’s scenic foothill airport serving flights across India.'
  }
];

const PLACE_IMAGES = {
  pl_robbers_cave: '/assets/places/pl_robbers_cave.jpg',
  pl_sahastradhara: '/assets/places/pl_sahastradhara.jpg',
  pl_fri: '/assets/places/pl_fri.jpg',
  pl_tapkeshwar: '/assets/places/pl_tapkeshwar.jpg',
  pl_buddha_temple: '/assets/places/pl_buddha_temple.jpg',
  pl_malsi_zoo: '/assets/places/pl_malsi_zoo.jpg',
  pl_clock_tower: '/assets/places/pl_clock_tower.svg',
  pl_paltan_bazaar: '/assets/places/pl_paltan_bazaar.jpg',
  pl_darbar_sahib: '/assets/places/pl_darbar_sahib.jpg',
  pl_pacific_mall: '/assets/places/pl_pacific_mall.svg',
  pl_lacchiwala: '/assets/places/pl_lacchiwala.svg',
  pl_prakasheshwar: '/assets/places/pl_prakasheshwar.svg',
  pl_sai_darbar: '/assets/places/pl_sai_darbar.svg',
  pl_mussoorie: '/assets/places/pl_mussoorie.jpg',
  pl_dhanaulti: '/assets/places/pl_dhanaulti.svg',
  pl_chakrata: '/assets/places/pl_chakrata.jpg',
  pl_haridwar: '/assets/places/pl_haridwar.svg',
  pl_rishikesh: '/assets/places/pl_rishikesh.svg',
  pl_isbt: '/assets/places/pl_isbt.jpg',
  pl_airport: '/assets/places/pl_airport.jpg'
};

const PLACE_EXTRAS = {
  pl_robbers_cave: {
    moods: ['waterfalls', 'nature'], closedDay: null, weatherTag: '🌊 Cool Stream (19°C)',
    checklist: ['🩴 Waterproof Sandals', '👕 Extra Pair of Clothes'],
    foodNearby: 'Maggi Points & Hot Chai stalls right at Guchhupani entrance',
    vikramRoute: 'Vikram #1 / #6 to Garhi Cantt + ₹20 E-Rickshaw', roundTripFare: 420,
    nearbyIds: ['pl_tapkeshwar', 'pl_malsi_zoo', 'pl_pacific_mall']
  },
  pl_sahastradhara: {
    moods: ['waterfalls', 'nature'], closedDay: null, weatherTag: '💧 Refreshing Mist (20°C)',
    checklist: ['🩴 Grip Footwear', '👕 Towel / Spare Clothes'],
    foodNearby: 'River-view Pakoras, Garhwali Thali & Rope-way Cafe',
    vikramRoute: 'Clock Tower / Parade Ground City Bus or Vikram → Sahastradhara (₹30)', roundTripFare: 520,
    nearbyIds: ['pl_robbers_cave', 'pl_sai_darbar', 'pl_pacific_mall']
  },
  pl_fri: {
    moods: ['heritage', 'nature'], closedDay: 'Monday (Museums)', weatherTag: '🌳 Shady Greens (21°C)',
    checklist: ['🪪 Govt Photo ID Mandatory', '👟 Walking Shoes'],
    foodNearby: 'FRI Gate Cafes, Ballupur Bakery & Rajpur Road Bistros',
    vikramRoute: 'Vikram #2 / Electric Bus toward Prem Nagar / IMA (₹20)', roundTripFare: 340,
    nearbyIds: ['pl_tapkeshwar', 'pl_clock_tower', 'pl_buddha_temple']
  },
  pl_tapkeshwar: {
    moods: ['spiritual', 'waterfalls'], closedDay: null, weatherTag: '🛕 Cool Cave Shrine',
    checklist: ['🧦 Easy Slip-on Footwear', '🕯️ Morning Darshan Best'],
    foodNearby: 'Prasad, Hot Jalebi & Cantt Bazaar Tea Stalls',
    vikramRoute: 'Vikram #6 Garhi Cantt → Tapkeshwar Gate (₹20)', roundTripFare: 340,
    nearbyIds: ['pl_robbers_cave', 'pl_fri', 'pl_clock_tower']
  },
  pl_buddha_temple: {
    moods: ['spiritual', 'heritage'], closedDay: null, weatherTag: '🕊️ Calm Courtyard (22°C)',
    checklist: ['📸 Photography Outside Only', '🧦 Remove Shoes at Stupa'],
    foodNearby: 'Authentic Tibetan Momos, Thukpa & Laphing outside Gate 1',
    vikramRoute: 'ISBT / Clement Town Electric Bus + E-Rickshaw (₹25)', roundTripFare: 390,
    nearbyIds: ['pl_isbt', 'pl_paltan_bazaar', 'pl_clock_tower']
  },
  pl_malsi_zoo: {
    moods: ['nature', 'family'], closedDay: 'Monday', weatherTag: '🦌 Shady Foothills (20°C)',
    checklist: ['🚫 Closed Every Monday', '💧 Carry Water Bottle'],
    foodNearby: 'Rajpur Road Cafes & Malsi Foothill Dhaba',
    vikramRoute: 'Clock Tower → Rajpur Electric Bus (Malsi Stop ₹25)', roundTripFare: 450,
    nearbyIds: ['pl_prakasheshwar', 'pl_pacific_mall', 'pl_sai_darbar']
  },
  pl_clock_tower: {
    moods: ['shopping', 'heritage'], closedDay: null, weatherTag: '🌆 City Hub (22°C)',
    checklist: ['🚶 Evening Walk Best', '🛍️ Cash + UPI Ready'],
    foodNearby: 'Ellora’s Melting Moments (Stick Jaw), Gaylord Ice Cream & Kwik Bite',
    vikramRoute: 'All Vikram Routes #1–#8 & Electric Buses pass Ghanta Ghar (₹15)', roundTripFare: 180,
    nearbyIds: ['pl_paltan_bazaar', 'pl_darbar_sahib', 'pl_pacific_mall']
  },
  pl_paltan_bazaar: {
    moods: ['shopping', 'food'], closedDay: 'Sunday (Partial Wholesale)', weatherTag: '🛍️ Bustling Bazaar',
    checklist: ['👟 Pedestrian Shopping Market', '🛍️ Try Stick Jaw & Basmati'],
    foodNearby: 'Chetan Poori Walla, Anandam Sweets, Doon Bun Tikki & Kashmiri Kahwa',
    vikramRoute: '5 min E-Rickshaw or walk from Dehradun Junction Gate 1 (₹15)', roundTripFare: 160,
    nearbyIds: ['pl_clock_tower', 'pl_darbar_sahib', 'pl_pacific_mall']
  },
  pl_darbar_sahib: {
    moods: ['spiritual', 'heritage'], closedDay: null, weatherTag: '🕌 Serene Sarovar',
    checklist: ['🧣 Cover Head Inside Darbar', '🧦 Shoe Stand Outside'],
    foodNearby: 'Langar Prasad & Jhanda Bazaar Famous Lassi / Chole Kulche',
    vikramRoute: 'E-Rickshaw from Dehradun Junction Gate 1 (₹20, 5 min)', roundTripFare: 180,
    nearbyIds: ['pl_paltan_bazaar', 'pl_clock_tower', 'pl_buddha_temple']
  },
  pl_pacific_mall: {
    moods: ['shopping', 'food'], closedDay: null, weatherTag: '🎬 Indoor AC Comfort',
    checklist: ['🎬 PVR Multiplex Inside', '🅿️ Underground Valet Parking'],
    foodNearby: 'Food Court, Punjabi Grill, Starbucks & Jakhan Cafes',
    vikramRoute: 'Vikram #1 / Rajpur Electric Bus from Clock Tower (₹20)', roundTripFare: 340,
    nearbyIds: ['pl_sai_darbar', 'pl_malsi_zoo', 'pl_clock_tower']
  },
  pl_lacchiwala: {
    moods: ['nature', 'waterfalls'], closedDay: null, weatherTag: '🌿 Forest Breeze (21°C)',
    checklist: ['👕 Extra Clothes for Pool', '🪪 ID for Park Entry'],
    foodNearby: 'Doiwala Highway Dhabas & Nature Park Canteen',
    vikramRoute: 'ISBT / Rispana Bus toward Doiwala / Haridwar Rd (₹35)', roundTripFare: 680,
    nearbyIds: ['pl_airport', 'pl_rishikesh', 'pl_haridwar']
  },
  pl_prakasheshwar: {
    moods: ['spiritual', 'hills'], closedDay: null, weatherTag: '⛰️ Misty Hills (17°C)',
    checklist: ['☕ Free Prasad Chai Inside', '🧥 Light Shawl Morning'],
    foodNearby: 'Complimentary Temple Chai + Kuthalgate Mountain Maggi',
    vikramRoute: 'Mussoorie UTC Bus from Railway Station — Kuthalgate Stop (₹35)', roundTripFare: 520,
    nearbyIds: ['pl_malsi_zoo', 'pl_mussoorie', 'pl_sai_darbar']
  },
  pl_sai_darbar: {
    moods: ['spiritual'], closedDay: null, weatherTag: '🌸 Peaceful Rajpur (21°C)',
    checklist: ['🙏 Thursday Aarti 7 PM', '🧦 Shoe Stand Available'],
    foodNearby: 'Ama Cafe & Rajpur Heritage Cafes (300m uphill)',
    vikramRoute: 'Vikram #1 / Rajpur Rd Electric Bus to Sai Mandir Stop (₹20)', roundTripFare: 360,
    nearbyIds: ['pl_pacific_mall', 'pl_malsi_zoo', 'pl_prakasheshwar']
  },
  pl_mussoorie: {
    moods: ['hills', 'waterfalls'], closedDay: null, weatherTag: '🏔️ 14°C Cool — Carry Jacket',
    checklist: ['🧥 Warm Jacket Evenings', '🚫 Mall Rd Cars Closed 4–10 PM'],
    foodNearby: 'Char Dukan Pancakes (Landour), Lovely Omelette & Kalsang Momos',
    vikramRoute: 'UTC Bus every 20 min from Dehradun Station (₹85) or BlaBla ₹140', roundTripFare: 1650,
    nearbyIds: ['pl_dhanaulti', 'pl_prakasheshwar', 'pl_malsi_zoo']
  },
  pl_dhanaulti: {
    moods: ['hills', 'nature'], closedDay: null, weatherTag: '🌲 11°C Crisp Alpine',
    checklist: ['🧥 Heavy Fleece / Jacket', '🥾 Forest Trail Shoes'],
    foodNearby: 'Aloo Paratha, Hot Kahwa & Garhwali Pahadi Thali at Eco Park',
    vikramRoute: 'Mussoorie → Chamba Bus / Shared Cab or Direct Sedan', roundTripFare: 2350,
    nearbyIds: ['pl_mussoorie', 'pl_prakasheshwar', 'pl_sahastradhara']
  },
  pl_chakrata: {
    moods: ['hills', 'waterfalls'], closedDay: null, weatherTag: '💦 15°C Mist & Falls',
    checklist: ['🥾 Non-Slip Hiking Shoes', '🪪 Photo ID (Cantt Road)'],
    foodNearby: 'Chakrata Bazaar Pahadi Rajma Chawal & Waterfall Maggi',
    vikramRoute: 'Morning Bus to Vikas Nagar + Shared Jeep / SUV to Chakrata', roundTripFare: 2850,
    nearbyIds: ['pl_fri', 'pl_robbers_cave', 'pl_mussoorie']
  },
  pl_haridwar: {
    moods: ['spiritual', 'aarti'], closedDay: null, weatherTag: '🪔 Evening Aarti 5:30 PM',
    checklist: ['🌅 Reach Ghat 45m Early', '🚆 Vande Bharat / Express 1h'],
    foodNearby: 'Mathura Walo Ki Poori, Mohan Ji Puri Wale & Hoshiyarpuri Lassi',
    vikramRoute: 'DDN–Haridwar Train (₹85) or Non-stop ISBT Bus (₹110)', roundTripFare: 1750,
    nearbyIds: ['pl_rishikesh', 'pl_lacchiwala', 'pl_airport']
  },
  pl_rishikesh: {
    moods: ['spiritual', 'aarti', 'waterfalls'], closedDay: null, weatherTag: '🌊 River Breeze (21°C)',
    checklist: ['🧘 Rafting Closed Jul–Aug', '🌅 Parmarth Aarti 5:30 PM'],
    foodNearby: 'Chotiwala Thali, Beatles Cafe (Tapovan) & Little Buddha Cafe',
    vikramRoute: 'ISBT AC Bus (₹95) or Airport–Rishikesh BlaBla Carpool (₹130)', roundTripFare: 1650,
    nearbyIds: ['pl_haridwar', 'pl_lacchiwala', 'pl_airport']
  },
  pl_isbt: {
    moods: ['transit'], closedDay: null, weatherTag: '🚌 24x7 Transit Hub',
    checklist: ['🚌 UTC Volvo & Hill Buses', '⚡ EV Shuttle Available'],
    foodNearby: 'ISBT Food Court & Clement Town Cafes',
    vikramRoute: 'ISBT–Clock Tower Electric Bus / Vikram #3 every 5 min (₹15)', roundTripFare: 220,
    nearbyIds: ['pl_buddha_temple', 'pl_paltan_bazaar', 'pl_clock_tower']
  },
  pl_airport: {
    moods: ['transit'], closedDay: null, weatherTag: '✈️ Foothill Runway (21°C)',
    checklist: ['⏱️ Keep 30m Highway Buffer', '🚘 BlaBla Shared ₹110–150'],
    foodNearby: 'Terminal Lounges & Bhaniyawala Highway Eateries',
    vikramRoute: 'Smart City Airport AC Shuttle Bus every 30 min (₹120)', roundTripFare: 950,
    nearbyIds: ['pl_lacchiwala', 'pl_rishikesh', 'pl_haridwar']
  }
};

const EXPLORE_ITINERARIES = [
  {
    id: 'iti_half_day',
    title: 'Half-Day Doon Heritage Tour',
    duration: '3–4 Hours',
    badge: '⚡ Quick City Tour',
    corridor: 'West Cantt & Central Loop',
    stops: ['Clock Tower', 'Paltan Bazaar', 'FRI Campus', 'Tapkeshwar Cave'],
    pickupNodeId: 'n_station',
    dropoffNodeId: 'n_heritage',
    cabPackageFare: 499,
    budgetTransitFare: '₹80 (Vikram/E-Bus)',
    highlights: 'Architecture + Heritage Temple + Famous Dehradun Bakery & Street Food'
  },
  {
    id: 'iti_waterfalls',
    title: 'Full-Day Waterfalls & Springs',
    duration: '6–7 Hours',
    badge: '🌧️ Nature & Waterfalls',
    corridor: 'Malsi – Sahastradhara Circuit',
    stops: ["Robber's Cave (Guchhupani)", 'Malsi Deer Park', 'Pacific Mall Lunch', 'Sahastradhara Springs'],
    pickupNodeId: 'n_heritage',
    dropoffNodeId: 'n_riverside',
    cabPackageFare: 899,
    budgetTransitFare: '₹120 (Bus/Vikram)',
    highlights: 'Canyon Stream Walk + Sulphur Springs + Ropeway Views'
  },
  {
    id: 'iti_hills',
    title: 'Mussoorie + Dhanaulti Hill Escape',
    duration: '1–2 Days (Weekend)',
    badge: '🏔️ Queen of Hills',
    corridor: 'Rajpur – Mussoorie – Chamba Rd',
    stops: ['Prakasheshwar Temple', 'Mussoorie Mall Rd', 'Landour Char Dukan', 'Dhanaulti Eco Park'],
    pickupNodeId: 'n_north_metro',
    dropoffNodeId: 'n_north_metro',
    cabPackageFare: 2150,
    budgetTransitFare: '₹260/seat (BlaBla + Bus)',
    highlights: 'Snow Peaks, Misty Deodar Forest, Gun Hill Sunset & Kempty'
  },
  {
    id: 'iti_ganga',
    title: 'Sacred Ganga Aarti: Rishikesh + Haridwar',
    duration: '1 Full Day',
    badge: '🛕 Spiritual Circuit',
    corridor: 'Doiwala – Rishikesh – Haridwar',
    stops: ['Rishikesh Tapovan & Ram Jhula', 'Parmarth / Triveni Ghat', 'Har Ki Pauri Evening Maha Aarti'],
    pickupNodeId: 'n_riverside',
    dropoffNodeId: 'n_lotus_bp',
    cabPackageFare: 1799,
    budgetTransitFare: '₹220 (Train + Carpool)',
    highlights: 'Morning River Rafting / Yoga + Evening Ganga Maha Aarti'
  }
];

for (const place of DEHRADUN_PLACES) {
  place.imageUrl = PLACE_IMAGES[place.id] || '/assets/places/pl_mussoorie.jpg';
  const extra = PLACE_EXTRAS[place.id] || {};
  place.moods = extra.moods || ['nature'];
  place.closedDay = extra.closedDay || null;
  place.weatherTag = extra.weatherTag || '🌤️ Pleasant Doon';
  place.checklist = extra.checklist || [];
  place.foodNearby = extra.foodNearby || 'Local Dehradun cafes & bakeries nearby';
  place.vikramRoute = extra.vikramRoute || 'Auto / City Bus from Clock Tower';
  place.roundTripFare = extra.roundTripFare || Math.max(300, Math.round(place.distanceFromDdnKm * 32));
  place.nearbyIds = extra.nearbyIds || [];
}

module.exports = { MAX_RADIUS_KM, PLACE_CATEGORIES, VISITOR_ESSENTIALS, DEHRADUN_PLACES, EXPLORE_ITINERARIES };
