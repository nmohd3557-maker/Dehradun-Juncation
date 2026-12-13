const PG_HOSTELS_LIST = [
  {
    id: 'pg_bidholi_boys',
    name: 'Shivalik Scholars Boys Hostel',
    belt: 'Bidholi / UPES',
    gender: 'Boys',
    rentMonthly: 7500,
    depositOptionId: 'pg_tok_shivalik',
    tokenAmount: 999,
    nodeId: 'n_west_res',
    amenities: ['3-Time Mess', '200 Mbps WiFi', 'UPES Morning Shuttle', 'Power Backup'],
    roomTypes: 'Double Sharing / Single AC'
  },
  {
    id: 'pg_kandoli_girls',
    name: 'Doon Blossom Girls Residency',
    belt: 'Bidholi / UPES',
    gender: 'Girls',
    rentMonthly: 8500,
    depositOptionId: 'pg_tok_blossom',
    tokenAmount: 999,
    nodeId: 'n_west_res',
    amenities: ['CCTV + Female Warden', 'Ghar-ka-Khana Mess', 'Washing Machine', 'Hot Water'],
    roomTypes: 'Single & Twin Deluxe'
  },
  {
    id: 'pg_geu_coed',
    name: 'Bell Road Student Nest & Flatmate Rooms',
    belt: 'Clement Town / GEU',
    gender: 'Co-Ed Wing',
    rentMonthly: 6500,
    depositOptionId: 'pg_tok_bell',
    tokenAmount: 799,
    nodeId: 'n_station',
    amenities: ['200m Walk to Graphic Era', 'RO Water', 'No Curfew Flats', 'Bike Parking'],
    roomTypes: '2BHK Flatmate / Twin PG'
  },
  {
    id: 'pg_prem_nagar',
    name: 'Nanda Ki Chowki Campus PG',
    belt: 'Prem Nagar',
    gender: 'Boys',
    rentMonthly: 5800,
    depositOptionId: 'pg_tok_prem',
    tokenAmount: 699,
    nodeId: 'n_west_res',
    amenities: ['Direct UPES Tata Magic Stop', 'Budget Tiffin', 'Study Table', 'WiFi'],
    roomTypes: 'Budget Double / Triple'
  },
  {
    id: 'pg_dit_rajpur',
    name: 'Mussoorie Foothills Girls & Studio PG',
    belt: 'DIT / Rajpur',
    gender: 'Girls',
    rentMonthly: 9800,
    depositOptionId: 'pg_tok_dit',
    tokenAmount: 1199,
    nodeId: 'n_mall',
    amenities: ['Mountain Balcony View', '24x7 Guard', 'Library Lounge', 'Laundry Included'],
    roomTypes: 'Studio Single & Twin'
  },
  {
    id: 'pg_karanpur',
    name: 'Karanpur Defence & UPSC Aspirant Hostel',
    belt: 'Karanpur Hub',
    gender: 'Boys',
    rentMonthly: 6200,
    depositOptionId: 'pg_tok_karanpur',
    tokenAmount: 699,
    nodeId: 'n_connaught',
    amenities: ['2-min Walk to Reading Libraries', 'Quiet Study Hours', 'Tiffin Optional'],
    roomTypes: 'Single Quiet Room / Twin'
  }
];

const COLLEGE_FEES_AND_CUTOFFS = [
  {
    colId: 'col_upes',
    name: 'UPES Dehradun (Bidholi & Kandoli)',
    courses: 'B.Tech CSE, MBA, BBA-LLB, B.Des',
    annualFee: '₹3.2L – ₹4.6L / yr',
    exams: 'UPESEAT / JEE Main / CUET / CLAT',
    ukQuota: '20% Tuition Fee Concession for Uttarakhand Bonafide (Merit Tiers)'
  },
  {
    colId: 'col_geu',
    name: 'Graphic Era (Deemed & Hill University)',
    courses: 'B.Tech, BCA, MBA, B.Com, HM',
    annualFee: '₹1.6L – ₹3.1L / yr',
    exams: 'JEE Main / Board Merit / CUET',
    ukQuota: 'Up to 25% Uttarakhand Domicile Scholarship on Hill Campus'
  },
  {
    colId: 'col_dit',
    name: 'DIT University (Mussoorie Rd)',
    courses: 'B.Tech, B.Arch, Pharmacy, Design',
    annualFee: '₹1.9L – ₹2.9L / yr',
    exams: 'JEE Main / NATA / UKSEE / 12th Merit',
    ukQuota: '26% Uttarakhand State Resident Fee Rebate'
  },
  {
    colId: 'col_doon_uni',
    name: 'Doon University (State Govt.)',
    courses: 'Languages, B.Sc, MBA, Economics, Media',
    annualFee: '₹28,000 – ₹65,000 / yr',
    exams: 'Doon Univ Entrance / CUET UG & PG',
    ukQuota: 'Subsidized State Govt. Seats & SC/ST/OBC Fee Waiver'
  },
  {
    colId: 'col_hims',
    name: 'Himalayan Institute of Medical Sciences / Doon Medical',
    courses: 'MBBS, Nursing, Allied Health',
    annualFee: '₹1.45L (Doon Govt.) / ₹18L+ (Pvt MBBS)',
    exams: 'NEET-UG / HNBUMU State Counselling',
    ukQuota: '85% State Quota in Doon Govt. Medical College (UK Domicile)'
  }
];

const COACHING_AND_LIBRARIES = {
  hubs: [
    { name: 'Karanpur Road Defence & Govt. Exam Belt', focus: 'NDA, CDS, AFCAT, UKPSC, SSC & NEET/JEE Coaching', area: 'Karanpur Bazaar / Survey Chowk', nodeId: 'n_connaught' },
    { name: 'EC Road & Ballupur STEM Coaching Hub', focus: 'Allen / Aakash / PW / Gate / Law CLAT Prep', area: 'Rajpur Rd & Ballupur Chowk', nodeId: 'n_mall' }
  ],
  libraries: [
    { id: 'lib_doon_silent', name: 'Karanpur 24x7 Silent AC Reading Library (Monthly Desk)', price: 950, area: 'Near DAV College, Karanpur', perks: 'Reserved Power Socket + 200 Mbps WiFi + Tea Corner' },
    { id: 'lib_ballupur_study', name: 'Scholars Lamp Study Lounge (Monthly Reserved Seat)', price: 1150, area: 'Ballupur Chowk, Chakrata Rd', perks: 'Ergonomic Chair + Locker + Peaceful Night Hours' },
    { id: 'lib_geu_lib', name: 'Clement Town Focus Library Pass (30 Days)', price: 799, area: 'Bell Road, Clement Town', perks: 'Morning 6 AM – Midnight • Newspaper & Magazine Rack' }
  ]
};

const CAMPUS_BAZAAR_ITEMS = [
  { id: 'baz_books_btech', name: 'B.Tech 1st/2nd Year Used Books + Engineering Drafter Set', type: 'Buy / Swap', price: 699, belt: 'Bidholi / Clement Town' },
  { id: 'baz_laptop_rent', name: 'Student Coding Laptop i5 / 16GB RAM (1 Month Rent)', type: 'Monthly Rent', price: 1299, belt: 'All Dehradun Campuses' },
  { id: 'baz_med_kit', name: 'MBBS / B.Sc Lab Coat + Dissection & Stethoscope Starter Kit', type: 'Buy Bundle', price: 549, belt: 'Patel Nagar / Jolly Grant' },
  { id: 'baz_desk_combo', name: 'Study Table + Cushioned Chair + Mattress Bundle (Semester Rent)', type: 'Semester Rent', price: 899, belt: 'Prem Nagar / Karanpur / Rajpur' },
  { id: 'baz_cycle_rent', name: 'Gearless Campus Bicycle + Lock (1 Month Rent)', type: 'Monthly Rent', price: 499, belt: 'FRI / Prem Nagar / Clement Town' }
];

const SCHOLARSHIPS_AND_LOANS = [
  {
    name: 'PM-Vidyalaxmi & SBI Scholar Education Loan',
    benefit: 'Collateral-free up to ₹7.5 Lakh (Low Interest + Moratorium till Job)',
    applyWhere: 'pmvidyalaxmi.co.in • Carry Bonafide Letter & Fee Structure from College Registrar'
  },
  {
    name: 'Uttarakhand State Merit & SC/ST/OBC Scholarship (NSP)',
    benefit: '₹15,000 – ₹60,000/year Direct Bank Transfer (DBT)',
    applyWhere: 'scholarships.gov.in (NSP) • Requires UK Domicile, Income Certificate & Aadhaar Seeded Bank'
  },
  {
    name: 'UTC / Smart E-Bus & Railway Student Concession',
    benefit: '50% Discount on Daily Local City Bus & Home-Town Sleeper Rail Tickets',
    applyWhere: 'ISBT UTC Student Counter / Dehradun Railway Station Concession Window with Bonafide Slip'
  }
];

const STUDENT_INTERNSHIPS = [
  {
    id: 'int_itpark_dev',
    title: 'Full-Stack Web / React Intern (IT Park)',
    company: 'Doon Valley TechLabs, IT Park Sahastradhara',
    stipend: '₹10,000 – ₹15,000 / mo',
    mode: 'Hybrid (4 hrs/day after college)'
  },
  {
    id: 'int_cafe_host',
    title: 'Weekend Cafe Host & Social Media Creator',
    company: 'Old Rajpur & Mussoorie Road Cafes Collective',
    stipend: '₹800/day + Meals',
    mode: 'Fri – Sun Weekend Flex'
  },
  {
    id: 'int_edtech_mentor',
    title: 'Campus Ambassador & JEE/CUET Doubt Mentor',
    company: 'Karanpur Career Academy',
    stipend: '₹7,500 / mo + Incentives',
    mode: 'Part-Time Evening (4 PM – 7 PM)'
  }
];

const FRESHER_SURVIVAL_GUIDE = {
  stationToCampus: [
    { target: 'UPES Bidholi / Kandoli', how: 'Railway Station / Clock Tower → Blue Vikram Route 2 till Nanda Ki Chowki (₹25) → Shared Tata Magic to Bidholi (₹25).' },
    { target: 'Graphic Era (Clement Town)', how: 'Station / ISBT → Blue Vikram Route 3 direct to Bell Road / Graphic Era Gate (₹20–₹25).' },
    { target: 'DIT / Rajpur Road', how: 'Clock Tower → Vikram Route 1 towards Kuthal Gate / Mussoorie Diversion (₹25–₹30).' },
    { target: 'Uttarakhand Open / Doon Univ', how: 'Rispana Pul / ISBT shared auto to Mothrowala / Kedarpur Road (₹20–₹30).' }
  ],
  checklist: [
    'Local SIM & Bank Account: Carry Original Aadhaar + College Allotment Letter (2-hr activation at Clock Tower / Prem Nagar).',
    'Anti-Ragging 24x7 National Helpline: 1800-180-5522 (Zero-tolerance UGC compliant).',
    'Dehradun Police Emergency & Women Safety: 112 / 1090 (Gaura Shakti App).',
    'Carry Light Rainwear (July–Sept) & Heavy Thermal Jacket (Nov–Feb mornings drop to 4°C).'
  ]
};

module.exports = {
  PG_HOSTELS_LIST,
  COLLEGE_FEES_AND_CUTOFFS,
  COACHING_AND_LIBRARIES,
  CAMPUS_BAZAAR_ITEMS,
  SCHOLARSHIPS_AND_LOANS,
  STUDENT_INTERNSHIPS,
  FRESHER_SURVIVAL_GUIDE
};
