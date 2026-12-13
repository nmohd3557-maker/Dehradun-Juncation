const ADVENTURE_ACTIVITIES = [
  {
    id: 'adv_rafting_16',
    name: 'Rishikesh Ganga River Rafting (Shivpuri → NIM Beach 16 km)',
    location: 'Shivpuri / Tapovan, Rishikesh (45 km)',
    price: 650,
    duration: '2.5 Hours • Certified Guide + Life Jacket',
    highlights: '9 Grade-III Rapids (Roller Coaster, Golf Course) + Cliff Jump + Maggi Stop'
  },
  {
    id: 'adv_rafting_24',
    name: 'Marine Drive Grand Rafting (24 km Extreme Rapids)',
    location: 'Marine Drive → Rishikesh',
    price: 1050,
    duration: '3.5 Hours • Action Video Option',
    highlights: '13 Rapids including Three Blind Mice & Crossfire'
  },
  {
    id: 'adv_bungee',
    name: 'Himalayan Bungee Jumping / Giant Swing (83m Fixed Platform)',
    location: 'Mohan Chatti, Rishikesh Belt',
    price: 3700,
    duration: 'Safety Rig + Jump Certificate',
    highlights: 'India’s famous canyon bungee over Heval River valley'
  },
  {
    id: 'adv_zipline',
    name: 'George Everest Mountain Zipline & Skywalk Combo',
    location: 'Hathipaon / Mussoorie (38 km)',
    price: 1199,
    duration: '600m Valley Zip + Café Sunset Deck',
    highlights: 'High-altitude Doon & Snow-Peak panoramic zipline'
  }
];

const CAMPING_STAYS = [
  {
    id: 'camp_dhanaulti',
    name: 'Dhanaulti Cedar & Pine Eco Glamping Camp',
    location: 'Dhanaulti (60 km • 2,286m)',
    price: 1799,
    includes: 'Swiss Tent Stay + Bonfire + Evening Tea + Dinner & Breakfast',
    nodeId: 'n_mall'
  },
  {
    id: 'camp_chakrata',
    name: 'Chakrata Deodar Forest Wooden Cabin',
    location: 'Chakrata / Tiger Falls Belt (88 km)',
    price: 2199,
    includes: 'Private Cabin + Guided Waterfall Trek + Pahadi Dinner',
    nodeId: 'n_west_res'
  },
  {
    id: 'camp_rishikesh',
    name: 'Shivpuri Ganga Riverside Luxury Dome Camp',
    location: 'Shivpuri, Rishikesh (48 km)',
    price: 1599,
    includes: 'Attached Washroom Tent + Volleyball + Bonfire Music + Meals',
    nodeId: 'n_airport'
  },
  {
    id: 'camp_kanatal',
    name: 'Kanatal Apple Orchard Stargazing Dome',
    location: 'Kanatal / Tehri Link (78 km)',
    price: 2499,
    includes: 'Heated Bed + Valley Trek + Himalayan Sunrise View',
    nodeId: 'n_mall'
  }
];

const TREKS_AND_PERMITS = [
  {
    name: 'Nag Tibba Weekend Summit Trek (3,022m)',
    base: 'Pantwari Village (85 km via Mussoorie/Nainbagh)',
    difficulty: 'Easy–Moderate • 2 Days / 1 Night',
    permitNote: 'Uttarakhand Forest Dept Entry Fee (₹150 Indian / ₹600 Foreign at Pantwari Checkpost)'
  },
  {
    name: 'George Everest Heritage & Benog Wildlife Trek',
    base: 'Hathipaon, Mussoorie (38 km)',
    difficulty: 'Easy Walk (3.5 km ridge) • Half Day',
    permitNote: 'Benog Sanctuary Gate Permit ₹150 + Parking Pass; Plastic Bottle Deposit Checked'
  },
  {
    name: 'Deoban & Moila Top Forest Trek (Chakrata)',
    base: 'Chakrata Forest Checkpost (92 km)',
    difficulty: 'Easy–Moderate • Dense Deodar Trail',
    permitNote: 'Chakrata Forest Range Entry Permit (Aadhaar compulsory for non-locals at Kalsi/Checkpost)'
  },
  {
    name: 'Rajaji National Park Jungle Safari (Chilla / Motichur Gate)',
    base: '18 km towards Haridwar/Rishikesh Highway',
    difficulty: 'Jeep Safari (6 AM & 2 PM Slots)',
    permitNote: 'Forest Dept Safari Permit ₹1,500–₹2,200/Gypsy • Carry Original Photo ID'
  }
];

const CHARDHAM_ITINERARY = [
  { day: 'Day 1 • Dehradun Arrival', route: 'Jolly Grant / Station → Barkot or Mussoorie Night Halt (130 km)', tip: 'Keep Uttarakhand Tourist Care QR E-Pass printed.' },
  { day: 'Day 2 • Yamunotri Dham', route: 'Barkot → Janki Chatti → 6 km Trek / Pony to Yamunotri Temple', tip: 'Warm thermal + raincoat essential after 2 PM.' },
  { day: 'Day 3–4 • Gangotri Dham', route: 'Uttarkashi → Harsil Valley → Gangotri Temple (240 km)', tip: 'Apple orchards of Harsil & Garam Kund stop.' },
  { day: 'Day 5–7 • Kedarnath (Sahastradhara Heli / Sonprayag)', route: 'Guptkashi / Phata / Sersi → Kedarnath Darshan (3,583m)', tip: 'Acclimatize slowly; keep Medical Fitness Certificate if age 50+.' },
  { day: 'Day 8–10 • Badrinath & Return via Rishikesh', route: 'Joshimath → Badrinath → Mana Village → Rudraprayag → Dehradun', tip: 'Return via Devprayag Sangam & Rishikesh Ganga Aarti.' }
];

const DEHRADUN_CIRCLE_RATES = [
  { colony: 'Rajpur Road & Jakhan / Hathibarkala', residentialRange: '₹7,200 – ₹13,500 / sq.ft', circleBenchmark: '₹38,000 – ₹55,000 / sq.yd', avgRent2Bhk: '₹18,000 – ₹32,000', tag: 'Prime Luxury & Cafes' },
  { colony: 'Vasant Vihar & Ballupur Chowk', residentialRange: '₹5,800 – ₹8,900 / sq.ft', circleBenchmark: '₹28,000 – ₹40,000 / sq.yd', avgRent2Bhk: '₹15,000 – ₹24,000', tag: 'Gated Family Living' },
  { colony: 'Sahastradhara Road & IT Park Belt', residentialRange: '₹4,400 – ₹6,800 / sq.ft', circleBenchmark: '₹20,000 – ₹32,000 / sq.yd', avgRent2Bhk: '₹12,500 – ₹21,000', tag: 'Fast Appreciation + High Rental' },
  { colony: 'GMS Road, Patel Nagar & ISBT Corridor', residentialRange: '₹4,600 – ₹7,200 / sq.ft', circleBenchmark: '₹24,000 – ₹35,000 / sq.yd', avgRent2Bhk: '₹13,000 – ₹20,000', tag: 'Commercial & Transit Hub' },
  { colony: 'Prem Nagar, Bidholi & Clement Town', residentialRange: '₹3,200 – ₹5,000 / sq.ft', circleBenchmark: '₹14,000 – ₹24,000 / sq.yd', avgRent2Bhk: '₹9,500 – ₹16,500', tag: 'Student Hostel & PG Yield' }
];

const STAMP_DUTY_RULES = {
  malePct: 5.0,
  femalePct: 3.75,
  jointPct: 4.38,
  regFeePct: 2.0,
  mddaTips: [
    'Verify MDDA Map Sanction & RERA UK Registration ID before paying land/flat token.',
    'Check Section 143 (Akrishi / Non-Agricultural) conversion on Dehradun rural/peri-urban plots.',
    'Women buyers get a 1.25% Uttarakhand Stamp Duty rebate (3.75% vs 5% for Men).'
  ]
};

module.exports = {
  ADVENTURE_ACTIVITIES,
  CAMPING_STAYS,
  TREKS_AND_PERMITS,
  CHARDHAM_ITINERARY,
  DEHRADUN_CIRCLE_RATES,
  STAMP_DUTY_RULES
};
