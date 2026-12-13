const AMBULANCE_FLEET = [
  {
    id: 'amb_bls',
    name: 'Basic Life Support (BLS) Ambulance',
    badge: 'City 15–20 min ETA',
    price: 999,
    specs: 'Oxygen Cylinder, Stretcher, Trained EMT Attendant',
    coverage: 'Dehradun City (ISBT, Clock Tower, Rajpur Rd, Prem Nagar)'
  },
  {
    id: 'amb_icu',
    name: 'ICU & Ventilator Cardiac Ambulance',
    badge: 'Critical Care 24x7',
    price: 2499,
    specs: 'Cardiac Monitor, Defibrillator, Syringe Pump, ICU Technician',
    coverage: 'Inter-Hospital Transfers (Max, Synergy, Indiresh, Kailash, AIIMS)'
  },
  {
    id: 'amb_hill',
    name: 'Hill Evacuation Patient Cab / Ambulance',
    badge: 'Pahad Express',
    price: 3299,
    specs: 'Mussoorie / Tehri / Pauri / Rishikesh → Dehradun Hospitals',
    coverage: 'Mountain expert driver + foldable wheelchair + oxygen backup'
  },
  {
    id: 'amb_freezer',
    name: 'Dead Body Freezer Van (Dead Body Box)',
    badge: '24x7 Dignified Support',
    price: 2199,
    specs: 'Stainless Glass Freezer Cabinet (-4°C) + Helper',
    coverage: 'Dehradun City, Haridwar Kharkhari Ghat & Rishikesh Transit'
  }
];

const DOCTORS_DIRECTORY = [
  {
    id: 'doc_cardio_1',
    name: 'Dr. R. K. Rawat (MD, DM Cardiology)',
    specialty: 'Heart',
    hospital: 'Max Super Speciality Hospital',
    hospId: 'hosp_max',
    opdDays: 'Mon – Sat • 10:00 AM – 2:00 PM',
    fee: 900,
    exp: '19+ yrs Exp • Interventional Cardiologist'
  },
  {
    id: 'doc_ortho_1',
    name: 'Dr. Ankur Nautiyal (MS Ortho)',
    specialty: 'Ortho',
    hospital: 'Synergy Institute of Medical Sciences',
    hospId: 'hosp_synergy',
    opdDays: 'Mon – Sat • 9:30 AM – 1:30 PM',
    fee: 700,
    exp: '15+ yrs Exp • Knee & Hip Replacement'
  },
  {
    id: 'doc_eye_1',
    name: 'Dr. Gaurav Luthra (MS Ophthalmology)',
    specialty: 'Eye',
    hospital: 'Drishti Eye Institute, Astley Hall',
    hospId: 'hosp_drishti',
    opdDays: 'Mon – Sat • 9:30 AM – 5:30 PM',
    fee: 650,
    exp: '22+ yrs Exp • LASIK & Retina Specialist'
  },
  {
    id: 'doc_neuro_1',
    name: 'Dr. Vivek Kandwal (MCh Neurosurgery)',
    specialty: 'Neuro',
    hospital: 'Kailash Hospital, Jogiwala',
    hospId: 'hosp_kailash',
    opdDays: 'Mon – Fri • 11:00 AM – 3:00 PM',
    fee: 800,
    exp: '14+ yrs Exp • Spine & Stroke Care'
  },
  {
    id: 'doc_gyne_1',
    name: 'Dr. Meenakshi Joshi (MD Gynecologist)',
    specialty: 'Gyne',
    hospital: 'Shri Mahant Indiresh Hospital',
    hospId: 'hosp_indiresh',
    opdDays: 'Mon – Sat • 9:00 AM – 2:00 PM',
    fee: 500,
    exp: '17+ yrs Exp • Maternity & High-Risk Pregnancy'
  },
  {
    id: 'doc_ped_1',
    name: 'Dr. Siddharth Bisht (MD Pediatrics)',
    specialty: 'Pediatrics',
    hospital: 'CMI Hospital, Haridwar Rd',
    hospId: 'hosp_cmi',
    opdDays: 'Daily • 10:00 AM – 1:00 PM & 5:30–7:30 PM',
    fee: 550,
    exp: '12+ yrs Exp • Child Specialist & NICU'
  }
];

const DIAGNOSTIC_CATALOG = {
  tests: [
    { id: 'diag_cbc', name: 'CBC + ESR + Dengue/Typhoid Fever Panel', category: 'Home Sample', price: 499, turnaround: 'Report in 4 hrs' },
    { id: 'diag_full', name: 'Full Body Senior/Executive Health Check (72 Tests)', category: 'Home Sample', price: 1199, turnaround: 'Free Fasting Home Collection 6 AM' },
    { id: 'diag_thyroid', name: 'Thyroid (T3, T4, TSH) + HbA1c Diabetes', category: 'Home Sample', price: 599, turnaround: 'Digital WhatsApp Report in 6 hrs' },
    { id: 'diag_usg', name: 'Ultrasound Whole Abdomen / Color Doppler', category: 'Lab Visit', price: 950, turnaround: 'Doon Diagnostics / Ballupur Priority Slot' },
    { id: 'diag_ct', name: 'CT Scan Brain / Chest (High-Res Slice)', category: 'Radiology', price: 2800, turnaround: 'Same-Day Film + Digital Report' },
    { id: 'diag_mri', name: '1.5 Tesla MRI Spine / Knee / Brain', category: 'Radiology', price: 5200, turnaround: 'Discounted Slot vs Private Hospital MRPs' }
  ],
  labs: [
    { name: 'Chandan Diagnostics & MRI Centre', area: 'Ballupur Chowk / Chakrata Rd', timings: '7:00 AM – 9:00 PM', phone: '+91 135 275 1100' },
    { name: 'Dr. Lal PathLabs Dehradun Hub', area: 'Rajpur Road & Patel Nagar', timings: '6:30 AM – 8:00 PM', phone: '+91 135 271 8844' },
    { name: 'Doon MRI & CT Scan Centre', area: 'Near Doon Medical College, Race Course Rd', timings: '24x7 Emergency Scans', phone: '+91 135 265 4920' }
  ]
};

const PHARMACY_AND_GEAR = {
  stores: [
    { name: 'PM Jan Aushadhi Kendra (Doon Hospital Gate)', area: 'Patel Nagar / Parade Ground', hours: '8:00 AM – 9:00 PM', note: '50%–80% cheaper Govt. generic medicines', phone: '+91 135 265 9355' },
    { name: 'PM Jan Aushadhi Store (ISBT Bypass)', area: 'Shimla Bypass / ISBT Dehradun', hours: '8:30 AM – 9:30 PM', note: 'BP, Sugar, Cardiac & Chronic Generic Meds', phone: '+91 135 264 2108' },
    { name: 'Max 24x7 Trauma Chemist', area: 'Malsi, Mussoorie Road', hours: 'Open 24 Hours', note: 'Critical ICU injections & surgical stock', phone: '+91 135 719 3000' },
    { name: 'Apollo 24x7 Pharmacy Clock Tower', area: 'Astley Hall / Clock Tower', hours: 'Open 24 Hours', note: '30-min Express Delivery in City', phone: '+91 135 265 4411' }
  ],
  bookableGear: [
    { id: 'gear_med_dlv', name: '24x7 Medicine Express Pickup & Doorstep Drop', price: 149, desc: 'Rider picks prescription meds from Jan Aushadhi / 24x7 Chemist' },
    { id: 'gear_oxygen', name: 'Oxygen Concentrator (5L) / Cylinder 24-hr Rent', price: 650, desc: 'Sanitized respiratory kit delivered within 60 mins' },
    { id: 'gear_wheelchair', name: 'Folding Wheelchair / Walker Daily Rental', price: 350, desc: 'Delivered to Home, Guest House or Hospital Gate' }
  ]
};

const BLOOD_BANK_HUB = {
  banks: [
    { name: 'IMA Blood Bank Uttarakhand', area: '192 Subhash Road, Behind Parade Ground', phone: '+91 135 271 5055', hours: '24x7 • Whole Blood, PRBC, Platelets (RDP/SDP)', nodeId: 'n_civic' },
    { name: 'Doon Civil Hospital Blood Centre', area: 'Doon Medical College Campus', phone: '+91 135 265 9355', hours: '24x7 • Govt. Component Separation Unit', nodeId: 'n_station' },
    { name: 'Shri Mahant Indiresh Blood Bank', area: 'Patel Nagar, Near Lal Pul', phone: '+91 135 252 2100', hours: '24x7 • Dengue SDP & Emergency Crossmatch', nodeId: 'n_station' },
    { name: 'AIIMS Rishikesh Blood Bank', area: 'Virbhadra Road, Rishikesh', phone: '+91 135 246 2927', hours: '24x7 • Apex Tertiary Trauma Stock', nodeId: 'n_airport' }
  ],
  componentsGuide: [
    { type: 'PRBC (Packed Red Cells)', use: 'Anemia, Trauma Blood Loss, Major Surgery' },
    { type: 'RDP / Single Donor Platelets (SDP)', use: 'Dengue Fever / Low Platelet Count (Doon monsoon peak)' },
    { type: 'FFP (Fresh Frozen Plasma)', use: 'Liver Care, Clotting Support & ICU Recovery' }
  ],
  donorRules: [
    'Age 18–65 yrs, Weight >= 45 kg, Hemoglobin >= 12.5 g/dL',
    'No alcohol in last 24 hrs; carry Blood Requisition Slip + Crossmatch tube from hospital',
    'For SDP (Platelets), donor screening takes 45 mins prior to apheresis'
  ]
};

const INSURANCE_SCHEMES = [
  {
    id: 'ins_ayushman',
    name: 'Atal Ayushman Uttarakhand (Golden Card / PMJAY)',
    coverage: 'Up to ₹5 Lakh/year Cashless Family Cover',
    hospitals: 'Doon Govt Hospital, Shri Mahant Indiresh, Kailash, Synergy, Max (Select packages), Himalayan Jolly Grant',
    checklist: ['Golden Card / Ayushman ID Printout', 'Aadhaar Card + Ration Card / Family ID', 'Govt Referral Slip (if required for private specialty packages)', 'Visit Ayushman Mitra Desk near Main Reception']
  },
  {
    id: 'ins_cghs',
    name: 'CGHS & ECHS (Army / Ex-Servicemen / Govt Staff)',
    coverage: 'Cashless IPD & Empaneled Investigations',
    hospitals: 'Max Dehradun, Synergy, Kailash, Indiresh, CMI, Drishti Eye, Velmed',
    checklist: ['Valid CGHS / ECHS Card (Beneficiary Photo ID)', 'Dispensary / Polyclinic Referral Form', '2 Copies of Aadhaar & Past Discharge Summary']
  },
  {
    id: 'ins_tpa',
    name: 'Private Health Insurance & Corporate TPA',
    coverage: 'Star Health, HDFC Ergo, ICICI Lombard, Niva Bupa, MediAssist',
    hospitals: 'All Private Dehradun Multi-Specialty Hospitals (TPA Desk 9 AM – 6 PM)',
    checklist: ['Policy Copy / E-Card', 'Patient Aadhaar & PAN Card of Proposer', 'Inform TPA Desk within 24 hrs of Emergency Admission']
  }
];

const ATTENDANT_CARE_CATALOG = {
  stays: [
    { id: 'care_stay_doon', name: 'Station Rd Patient Dharmashala', price: 450, area: '500m from Doon & Indiresh', perks: 'Clean Cot, RO Water, 24x7 Hot Water' },
    { id: 'care_stay_max', name: 'Malsi Attendant Homestay', price: 1100, area: '300m from Max Hospital', perks: 'Heater, Lift Access, Kitchen Corner' },
    { id: 'care_stay_synergy', name: 'Ballupur Recovery Rooms', price: 950, area: '250m from Synergy Hospital', perks: 'Wheelchair Friendly Ground Floor' }
  ],
  services: [
    { id: 'care_tiffin', name: 'Patient Satvik Khichdi / Daliya Tiffin (1 Day / 3 Meals)', price: 249, area: 'All Dehradun Hospitals', perks: 'Zero-spice low-oil fresh delivery to Ward / Guest House' },
    { id: 'care_nurse', name: 'Trained Home Nurse / Ward Attendant (12-Hr Shift)', price: 1199, area: 'Dehradun City Home & Hospital Bedside', perks: 'Vitals check, IV/feeding assistance & elderly mobility support' }
  ]
};

const BEDS_AND_PACKAGES = {
  hospitalRates: [
    { hospId: 'hosp_doon', name: 'Doon Govt. Medical College', generalWard: 'Free / ₹250', privateRoom: '₹1,200/day', icuPerDay: '₹2,500/day', icuStatus: 'Available (6 Beds)' },
    { hospId: 'hosp_indiresh', name: 'Shri Mahant Indiresh', generalWard: '₹900/day', privateRoom: '₹2,800/day', icuPerDay: '₹6,500/day', icuStatus: 'Available (9 Beds)' },
    { hospId: 'hosp_cmi', name: 'CMI Hospital (Haridwar Rd)', generalWard: '₹1,400/day', privateRoom: '₹3,600/day', icuPerDay: '₹8,500/day', icuStatus: 'Limited (2 Beds)' },
    { hospId: 'hosp_kailash', name: 'Kailash Hospital (Jogiwala)', generalWard: '₹1,600/day', privateRoom: '₹4,200/day', icuPerDay: '₹10,500/day', icuStatus: 'Available (5 Beds)' },
    { hospId: 'hosp_synergy', name: 'Synergy Institute (Ballupur)', generalWard: '₹1,800/day', privateRoom: '₹4,800/day', icuPerDay: '₹12,000/day', icuStatus: 'Available (4 Beds)' },
    { hospId: 'hosp_max', name: 'Max Super Speciality (Malsi)', generalWard: '₹2,600/day', privateRoom: '₹6,800/day', icuPerDay: '₹16,500/day', icuStatus: 'Available (8 Beds)' }
  ],
  surgeryPackages: [
    { procedure: 'Cataract Phaco Surgery (Per Eye)', range: '₹18,000 – ₹45,000', ayushman: 'Yes (Select Panels)', bestAt: 'Drishti Eye / Indiresh / Doon' },
    { procedure: 'Normal / C-Section Maternity Delivery', range: '₹22,000 – ₹65,000', ayushman: 'Yes (Govt & Indiresh)', bestAt: 'Indiresh / CMI / Doon Hospital' },
    { procedure: 'Laparoscopic Gallbladder / Appendix', range: '₹35,000 – ₹78,000', ayushman: 'Yes', bestAt: 'Kailash / CMI / Synergy' },
    { procedure: 'Coronary Angiography / Stent Angioplasty', range: '₹1,05,000 – ₹1,85,000', ayushman: 'Yes (Golden Card Cover)', bestAt: 'Max / Synergy / Indiresh' },
    { procedure: 'Total Knee Replacement (TKR)', range: '₹1,30,000 – ₹2,15,000', ayushman: 'Yes (Empaneled Tiers)', bestAt: 'Synergy / Max / Kailash' }
  ]
};

const SYMPTOM_TRIAGE = [
  {
    id: 'sym_dengue',
    symptom: 'Tez Bukhar + Platelets Kam / Body Ache (Dengue/Viral)',
    urgency: 'Same-Day Blood Check',
    doctorType: 'Internal Medicine / Physician',
    recommendedTests: 'CBC + Dengue NS1 + Liver Panel',
    hospitalHint: 'Shri Mahant Indiresh / Doon Hospital / CMI',
    ctaScreen: 'med_diagnostics'
  },
  {
    id: 'sym_chest',
    symptom: 'Seene mein Dard, Ghabrahat ya High BP',
    urgency: 'CRITICAL — Call 108 / Cardiac ER',
    doctorType: 'Cardiologist (Heart Specialist)',
    recommendedTests: 'ECG, Troponin-I & 2D Echo',
    hospitalHint: 'Max Super Speciality / Synergy / Kailash Cardiac ER',
    ctaScreen: 'med_ambulance'
  },
  {
    id: 'sym_ortho',
    symptom: 'Ghutne, Kamar ya Haddi Chot / Fracture Pain',
    urgency: 'Ortho OPD / Physio Evaluation',
    doctorType: 'Orthopedic Surgeon / Physiotherapist',
    recommendedTests: 'Digital X-Ray or 1.5T MRI Spine/Knee',
    hospitalHint: 'Synergy Institute / Kailash / Max Ortho',
    ctaScreen: 'med_physio_rehab'
  },
  {
    id: 'sym_eye',
    symptom: 'Aankh Dhundhli, Motiyabind ya Laali',
    urgency: 'Ophthalmology OPD',
    doctorType: 'Eye Specialist (Ophthalmologist)',
    recommendedTests: 'Slit-Lamp Eye Screening & Refraction',
    hospitalHint: 'Drishti Eye Institute (Astley Hall) / Indiresh',
    ctaScreen: 'med_doctors'
  },
  {
    id: 'sym_child',
    symptom: 'Bacche ko Bukhar, Khansi ya Vaccination',
    urgency: 'Pediatric Checkup',
    doctorType: 'Pediatrician (Child Specialist)',
    recommendedTests: 'Pediatric Growth & Immunization Review',
    hospitalHint: 'CMI Hospital / Indiresh / Doon Child Wing',
    ctaScreen: 'med_maternity_vax'
  },
  {
    id: 'sym_mind',
    symptom: 'Neend na Aana, Anxiety, Stress ya Nasha Mukti Support',
    urgency: 'Confidential Counselling',
    doctorType: 'Psychiatrist / Counsellor (Tele-MANAS 14416)',
    recommendedTests: 'Vitamin B12 / D3 / Thyroid Screen + Therapy',
    hospitalHint: 'Doon Psychiatry / AIIMS / Tele-MANAS 24x7 Helpline',
    ctaScreen: 'med_specialty_clinics'
  }
];

const PHYSIO_AND_REHAB = [
  { id: 'phy_home', name: 'Home Physiotherapy Visit (45-min Certified Physio)', badge: 'Back / Knee / Frozen Shoulder', price: 599, area: 'Dehradun City Doorstep' },
  { id: 'phy_week', name: 'Post-Surgery / Stroke 5-Session Rehab Pack', badge: 'Save ₹495', price: 2499, area: 'At Home across Rajpur, Ballupur, Patel Nagar, ISBT' },
  { id: 'phy_bed', name: 'Semi-Fowler Hospital Bed + Side Rails (7 Days Rent)', badge: 'Sanitized Home ICU', price: 899, area: 'Delivered & Installed at Home' },
  { id: 'phy_mattress', name: 'Anti-Bedsore Bubble Air Mattress + Nebulizer Kit (7 Days)', badge: 'Bedridden Patient Care', price: 499, area: 'Dehradun City 2-Hr Drop' }
];

const AYURVEDA_CENTRES = [
  {
    id: 'ayur_uau',
    name: 'Uttarakhand Ayurved University Hospital (Harrawala)',
    type: 'Govt. Panchakarma & Kaya Chikitsa',
    area: 'Haridwar Road, Harrawala',
    timings: 'Mon–Sat • 8:00 AM – 2:00 PM',
    nodeId: 'n_civic',
    specialties: 'Arthritis, Sciatica, Skin Care, Shirodhara & Detox'
  },
  {
    id: 'ayur_patanjali',
    name: 'Patanjali Yoggram & Wellness Link',
    type: 'Naturopathy & Integrative Ayurveda',
    area: 'Haridwar Rd Belt (Doon–Haridwar Corridor)',
    timings: 'Daily OPD • 7:00 AM – 6:00 PM',
    nodeId: 'n_airport',
    specialties: 'Chronic Diabetes, Spine Yoga, Diet Therapy & Panchakarma'
  },
  {
    id: 'ayur_doon_panch',
    name: 'Doon Himalayan Panchakarma & Abhyanga Clinic',
    type: 'Private Wellness & Pain Relief',
    area: 'Old Rajpur Road, Jakhan',
    timings: 'Daily • 9:00 AM – 7:00 PM',
    nodeId: 'n_mall',
    specialties: 'Abhyanga Massage, Kati Basti (Lower Back), Nasya & Stress Detox',
    bookableOptionId: 'ayur_panchakarma',
    price: 1499
  }
];

const MATERNITY_AND_VAX = {
  trimesterChecklist: [
    '1st Trimester (0–12 wks): Blood Group, Thyroid, Sugar + NT Scan at 11–13 wks',
    '2nd Trimester (13–27 wks): Level-II Anomaly Scan (18–20 wks) + TT/Tdap Vaccine',
    '3rd Trimester (28–40 wks): Growth Scan + Ayushman / Cashless Hospital Registration'
  ],
  vaccinationSchedule: [
    { age: 'At Birth', vaccines: 'BCG, OPV-0, Hepatitis B (Birth Dose)' },
    { age: '6, 10 & 14 Weeks', vaccines: 'Pentavalent (DPT+HepB+Hib), OPV, Rotavirus, PCV' },
    { age: '9 Months', vaccines: 'MR-1 (Measles-Rubella), JE-1, Vitamin A' },
    { age: '16–24 Months', vaccines: 'DPT Booster-1, OPV Booster, MR-2, Typhoid Conjugate' }
  ],
  bookableServices: [
    { id: 'vax_home_child', name: 'Pediatrician-Approved Child Vaccination Home Visit', price: 799, desc: 'Cold-chain certified nurse + digital vaccine card update' },
    { id: 'vax_adult_flu', name: 'Senior Citizen / Adult Flu + Pneumonia Vaccine Slot', price: 1199, desc: 'Recommended before Dehradun winter season (Oct–Feb)' }
  ]
};

const SPECIALTY_CLINICS = {
  dialysis: [
    { name: 'Doon Medical College Free Ayushman Dialysis Unit', area: 'Patel Nagar / Parade Ground', info: 'Free for Atal Ayushman / BPL Card holders • Prior slot' },
    { name: 'Shri Mahant Indiresh Nephrology & Dialysis', area: 'Lal Pul, Patel Nagar', info: '24x7 Emergency & Regular Hemodialysis Shifts' }
  ],
  dentalAndMental: [
    { name: 'Tele-MANAS Uttarakhand (Govt. 24x7 Mental Health)', area: 'Toll-Free 14416 / 1800-891-4416', phone: '14416', info: 'Free confidential Hindi/English counselling for stress, anxiety & youth support' },
    { name: 'Doon Smile & Implant Dental Studio', area: 'Astley Hall, Rajpur Rd', phone: '+91 135 271 2240', info: 'RCT, Wisdom Tooth & Braces • Mon–Sat 10 AM – 8 PM' },
    { name: 'Uttarakhand Nasha Mukti & De-Addiction Helpline', area: 'Clement Town / Rajpur Rd', phone: '14446', info: 'Rehab counselling & family support helpline' }
  ],
  bookableSlots: [
    { id: 'spec_dialysis', name: 'Priority Hemodialysis Chair Slot (Single Session)', price: 1250, desc: 'Partner Dehradun Dialysis Centre • Includes basic consumables' },
    { id: 'spec_dental_check', name: 'Complete Dental Scaling + Digital X-Ray Checkup', price: 499, desc: 'Astley Hall / Ballupur Partner Dental Clinic' },
    { id: 'spec_mind_session', name: 'Confidential 45-min Clinical Psychologist Video/In-Person', price: 699, desc: 'Dehradun Senior Counsellor • Zero stigma private booking' }
  ]
};

module.exports = {
  AMBULANCE_FLEET,
  DOCTORS_DIRECTORY,
  DIAGNOSTIC_CATALOG,
  PHARMACY_AND_GEAR,
  BLOOD_BANK_HUB,
  INSURANCE_SCHEMES,
  ATTENDANT_CARE_CATALOG,
  BEDS_AND_PACKAGES,
  SYMPTOM_TRIAGE,
  PHYSIO_AND_REHAB,
  AYURVEDA_CENTRES,
  MATERNITY_AND_VAX,
  SPECIALTY_CLINICS
};
