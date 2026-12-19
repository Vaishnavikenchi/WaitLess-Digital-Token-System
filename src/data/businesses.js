/*
 * Sample Businesses Data (Mock Dataset)
 *
 * Designed to mirror a future Firestore "businesses" collection.
 * Each object uses a stable string `id` so services and tokens can reference it
 * just like document IDs in a NoSQL database.
 */

export const BUSINESS_CATEGORIES = [
  'All',
  'Clinic',
  'Hospital',
  'Diagnostic Centre',
  'Salon',
  'Service Centre',
]

export const initialBusinesses = [
  {
    id: 'biz-1',
    name: 'Arogya Care Clinic',
    category: 'Clinic',
    shortDescription:
      'Family medicine, general check-ups and preventive consultations with organized digital queues.',
    description:
      'Arogya Care Clinic is a neighbourhood multi-doctor clinic focused on accessible primary care. Patients can reserve a digital token before leaving home and arrive close to their estimated consultation slot.',
    address: '24 MG Road, Shivajinagar, Pune, MH 411005',
    area: 'Shivajinagar',
    city: 'Pune',
    phone: '+91 20 4012 8890',
    email: 'frontdesk@arogyacare.demo',
    openingHours: 'Mon–Sat: 9:00 AM – 8:00 PM',
    weekendHours: 'Sun: 10:00 AM – 2:00 PM',
    acceptingTokens: true,
    isPopular: true,
    rating: 4.8,
    reviewCount: 214,
    accentTone: 'teal',
  },
  {
    id: 'biz-2',
    name: 'Precision Diagnostics Lab',
    category: 'Diagnostic Centre',
    shortDescription:
      'Fast blood tests, full-body health panels and digital radiology appointments without lobby crowding.',
    description:
      'Precision Diagnostics Lab handles routine blood collection, ECG, X-ray and preventive health packages. Separate counters keep sample collection and report consultations moving smoothly.',
    address: '108 FC Road, Deccan Gymkhana, Pune, MH 411004',
    area: 'Deccan Gymkhana',
    city: 'Pune',
    phone: '+91 20 2567 4410',
    email: 'care@precisiondiag.demo',
    openingHours: 'Mon–Sat: 7:00 AM – 7:00 PM',
    weekendHours: 'Sun: 7:30 AM – 1:00 PM',
    acceptingTokens: true,
    isPopular: true,
    rating: 4.7,
    reviewCount: 168,
    accentTone: 'blue',
  },
  {
    id: 'biz-3',
    name: 'Studio Trim & Groom',
    category: 'Salon',
    shortDescription:
      'Modern haircuts, styling and grooming services with fair turn-by-turn token scheduling.',
    description:
      'Studio Trim & Groom combines walk-in convenience with online token booking. Whether you drop in on your lunch break or book ahead online, everyone joins the same transparent queue.',
    address: 'Shop 12, Baner High Street, Baner, Pune, MH 411045',
    area: 'Baner',
    city: 'Pune',
    phone: '+91 20 6641 2905',
    email: 'hello@studiotrim.demo',
    openingHours: 'Tue–Sun: 10:00 AM – 9:00 PM',
    weekendHours: 'Mon: Closed',
    acceptingTokens: true,
    isPopular: true,
    rating: 4.6,
    reviewCount: 142,
    accentTone: 'navy',
  },
  {
    id: 'biz-4',
    name: 'CityMed Multispeciality Hospital',
    category: 'Hospital',
    shortDescription:
      'Outpatient departments for paediatrics, orthopaedics and ENT with structured OPD token flow.',
    description:
      'CityMed Multispeciality Hospital streamlines its busy outpatient wing with service-wise digital tokens. Visitors check estimated waits before heading to the consultation floor.',
    address: 'Plot 7, Nagar Road, Viman Nagar, Pune, MH 411014',
    area: 'Viman Nagar',
    city: 'Pune',
    phone: '+91 20 4890 1122',
    email: 'opd@citymed.demo',
    openingHours: 'Mon–Sat: 8:00 AM – 8:30 PM',
    weekendHours: 'Sun: OPD 9:00 AM – 1:00 PM',
    acceptingTokens: true,
    isPopular: true,
    rating: 4.5,
    reviewCount: 309,
    accentTone: 'teal',
  },
  {
    id: 'biz-5',
    name: 'QuickFix Device Service Centre',
    category: 'Service Centre',
    shortDescription:
      'Phone, laptop and tablet diagnostics, screen repairs and warranty drop-offs.',
    description:
      'QuickFix Device Service Centre provides authorized hardware diagnostics and repairs. Reserve a counter token online to avoid waiting behind walk-in drop-offs during peak evening hours.',
    address: '3rd Floor, Aundh IT Plaza, Aundh, Pune, MH 411007',
    area: 'Aundh',
    city: 'Pune',
    phone: '+91 20 2729 5500',
    email: 'support@quickfix.demo',
    openingHours: 'Mon–Sat: 10:00 AM – 7:30 PM',
    weekendHours: 'Sun: Closed',
    acceptingTokens: true,
    isPopular: false,
    rating: 4.4,
    reviewCount: 95,
    accentTone: 'blue',
  },
  {
    id: 'biz-6',
    name: 'SmileCraft Dental Studio',
    category: 'Clinic',
    shortDescription:
      'Gentle dental check-ups, cleanings and orthodontic follow-ups with predictable wait times.',
    description:
      'SmileCraft Dental Studio currently pauses new online tokens when the afternoon chair schedule is full. You can still browse services, operating hours and contact details.',
    address: '15 Lane 6, Koregaon Park, Pune, MH 411001',
    area: 'Koregaon Park',
    city: 'Pune',
    phone: '+91 20 2615 7340',
    email: 'desk@smilecraft.demo',
    openingHours: 'Mon–Sat: 10:00 AM – 7:00 PM',
    weekendHours: 'Sun: Closed',
    acceptingTokens: false,
    isPopular: false,
    rating: 4.9,
    reviewCount: 118,
    accentTone: 'navy',
  },
]
