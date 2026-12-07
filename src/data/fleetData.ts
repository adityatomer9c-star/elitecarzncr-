export type PageRoute = 'home' | 'fleet' | 'rules' | 'contact';

export type VehicleCategory = 'Hatchback' | 'Compact SUV' | 'SUV & 4x4' | '7-Seater MPV';

export type TripMode = 'Self-Drive' | 'Outstation' | 'Airport' | 'Chauffeur';

export type DeliveryZoneId =
  | 'noida'
  | 'greater-noida'
  | 'ghaziabad'
  | 'gaur-city'
  | 'delhi-ncr';

export const BRAND_CONFIG = {
  brandName: 'Elite Carz',
  ownerName: 'Kunal Nagar',
  tagline: 'Drive Your Own Story',
  whatsappDigits: '918743007876',
  displayPhone: '+91 87430 07876',
  rawPhone: '8743007876',
  secondaryWhatsappDigits: '918744007500',
  secondaryDisplayPhone: '+91 87440 07500',
  secondaryRawPhone: '8744007500',
  email: 'Elitecarz29@gmail.com',
  serviceAreaLabel: 'Noida · Greater Noida · Ghaziabad · Gaur City · Delhi NCR',
  kmLimitPerDay: 250,
  extraKmRate: 12,
  fuelPolicy: 'Same to Same (As received)',
  depositRangeLabel: '₹5,000 – ₹10,000 (Refundable)',
};

export function triggerHaptic(pattern: number | number[] = 12): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(pattern);
  }
}

export function buildWhatsAppUrl(
  message: string,
  digits = BRAND_CONFIG.whatsappDigits
): string {
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export interface DeliveryZoneConfig {
  id: DeliveryZoneId;
  name: string;
  searchQuery: string;
  etaText: string;
  coverageNote: string;
}

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  category: VehicleCategory;
  rate1To4Days: number;
  rate5To10Days: number;
  rateMonthly: number;
  chauffeurRatePerDay: number;
  securityDeposit: number;
  extraKmRate: number;
  transmission: string;
  seats: number;
  fuelType: string;
  mileageAllowance: string;
  selfDriveAvailable: boolean;
  chauffeurAvailable: boolean;
  image: string;
  imageAlt: string;
  highlights: string[];
  featured?: boolean;
}

export interface RentalPlan {
  id: string;
  name: string;
  cadence: string;
  priceLabel: string;
  summary: string;
  perks: string[];
}

export interface DriverReview {
  quote: string;
  author: string;
  area: string;
  vehicle: string;
  tripType: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

// Coordinates & formatted addresses are resolved live at runtime via Google Maps Places API
export const DELIVERY_ZONES: DeliveryZoneConfig[] = [
  {
    id: 'noida',
    name: 'Noida',
    searchQuery: 'Noida, Uttar Pradesh, India',
    etaText: '20–30 min delivery',
    coverageNote: 'Sector 18, Sector 62, Sector 137 & Noida Expressway',
  },
  {
    id: 'gaur-city',
    name: 'Gaur City',
    searchQuery: 'Gaur City, Greater Noida West, Uttar Pradesh, India',
    etaText: '15–25 min delivery',
    coverageNote: 'Gaur City 1 & 2, Gaur Chowk & Noida Extension',
  },
  {
    id: 'greater-noida',
    name: 'Greater Noida',
    searchQuery: 'Greater Noida, Uttar Pradesh, India',
    etaText: '25–35 min delivery',
    coverageNote: 'Pari Chowk, Alpha/Beta/Gamma Sectors & Yamuna Expressway',
  },
  {
    id: 'ghaziabad',
    name: 'Ghaziabad',
    searchQuery: 'Ghaziabad, Uttar Pradesh, India',
    etaText: '25–40 min delivery',
    coverageNote: 'Indirapuram, Vaishali, Raj Nagar Extension & Kaushambi',
  },
  {
    id: 'delhi-ncr',
    name: 'Delhi NCR & IGI Airport',
    searchQuery: 'Connaught Place, New Delhi, India',
    etaText: '35–50 min delivery',
    coverageNote: 'South Delhi, Central Delhi, Gurgaon & IGI T1/T3',
  },
];

export const FLEET_VEHICLES: Vehicle[] = [
  {
    id: 'toyota-innova',
    name: 'Toyota Innova',
    brand: 'Toyota',
    category: '7-Seater MPV',
    rate1To4Days: 4000,
    rate5To10Days: 3500,
    rateMonthly: 65000,
    chauffeurRatePerDay: 1000,
    securityDeposit: 10000,
    extraKmRate: 12,
    transmission: 'Automatic / Manual',
    seats: 7,
    fuelType: 'Diesel / Hybrid',
    mileageAllowance: '250 km / day',
    selfDriveAvailable: true,
    chauffeurAvailable: true,
    featured: true,
    image: '/src/assets/images/real_toyota_innova_crysta_1796649897014.jpg',
    imageAlt: 'Silver Toyota Innova Crysta 7-seater MPV in Noida, Delhi NCR',
    highlights: [
      'Plush captain seats for highway & IGI Airport routes',
      '250 km/day included · Extra ₹12/km · Same-to-Same fuel',
      'All-India permit & active FASTag pre-installed',
    ],
  },
  {
    id: 'mahindra-scorpio-n',
    name: 'Mahindra Scorpio / Scorpio-N',
    brand: 'Mahindra',
    category: 'SUV & 4x4',
    rate1To4Days: 4500,
    rate5To10Days: 4000,
    rateMonthly: 70000,
    chauffeurRatePerDay: 1100,
    securityDeposit: 10000,
    extraKmRate: 12,
    transmission: 'Automatic / Manual',
    seats: 7,
    fuelType: 'Diesel',
    mileageAllowance: '250 km / day',
    selfDriveAvailable: true,
    chauffeurAvailable: true,
    featured: true,
    image: '/src/assets/images/real_mahindra_scorpio_n_1796649897282.jpg',
    imageAlt: 'Napoli Black Mahindra Scorpio-N 7-seater SUV ready for rental',
    highlights: [
      'Commanding 7-seater SUV presence for VIP & hill trips',
      '250 km/day included · Extra ₹12/km · Same-to-Same fuel',
      'Sanitized cabin with dual-zone AC before every handover',
    ],
  },
  {
    id: 'maruti-ertiga',
    name: 'Maruti Suzuki Ertiga',
    brand: 'Maruti Suzuki',
    category: '7-Seater MPV',
    rate1To4Days: 3000,
    rate5To10Days: 2500,
    rateMonthly: 55000,
    chauffeurRatePerDay: 900,
    securityDeposit: 7000,
    extraKmRate: 12,
    transmission: 'Manual / Auto',
    seats: 7,
    fuelType: 'Petrol / CNG',
    mileageAllowance: '250 km / day',
    selfDriveAvailable: true,
    chauffeurAvailable: true,
    image: '/src/assets/images/real_maruti_ertiga_mpv_1796649898749.jpg',
    imageAlt: 'Magma grey Maruti Suzuki Ertiga 7-seater MPV in Delhi NCR',
    highlights: [
      'Value 7-seater family MPV with roof AC vents',
      '250 km/day included · Extra ₹12/km · Same-to-Same fuel',
      'Fast doorstep delivery in Noida, Gaur City & Ghaziabad',
    ],
  },
  {
    id: 'mahindra-thar',
    name: 'Mahindra Thar 4x4',
    brand: 'Mahindra',
    category: 'SUV & 4x4',
    rate1To4Days: 4500,
    rate5To10Days: 4000,
    rateMonthly: 70000,
    chauffeurRatePerDay: 1100,
    securityDeposit: 10000,
    extraKmRate: 12,
    transmission: 'Automatic / 4x4',
    seats: 4,
    fuelType: 'Diesel / Petrol',
    mileageAllowance: '250 km / day',
    selfDriveAvailable: true,
    chauffeurAvailable: true,
    featured: true,
    image: '/src/assets/images/real_mahindra_thar_4x4_1796649898603.jpg',
    imageAlt: 'Black Mahindra Thar 4x4 hard-top SUV ready for highway and hill drives',
    highlights: [
      'True 4x4 hard-top SUV for hills, Ladakh & weekend drives',
      '250 km/day included · Extra ₹12/km · Same-to-Same fuel',
      'Most booked adventure SUV across Delhi NCR',
    ],
  },
  {
    id: 'mahindra-xuv500',
    name: 'Mahindra XUV 500',
    brand: 'Mahindra',
    category: 'SUV & 4x4',
    rate1To4Days: 4500,
    rate5To10Days: 4000,
    rateMonthly: 70000,
    chauffeurRatePerDay: 1100,
    securityDeposit: 10000,
    extraKmRate: 12,
    transmission: 'Automatic / Manual',
    seats: 7,
    fuelType: 'Diesel',
    mileageAllowance: '250 km / day',
    selfDriveAvailable: true,
    chauffeurAvailable: true,
    image: '/src/assets/images/real_mahindra_xuv500_white_1796649898506.jpg',
    imageAlt: 'Pearl white Mahindra XUV 500 7-seater SUV outside corporate park',
    highlights: [
      'Powerful 7-seater touring SUV with sunroof & plush ride',
      '250 km/day included · Extra ₹12/km · Same-to-Same fuel',
      'Ready for Rajasthan, Uttarakhand & Punjab highway runs',
    ],
  },
  {
    id: 'hyundai-creta',
    name: 'Hyundai Creta',
    brand: 'Hyundai',
    category: 'Compact SUV',
    rate1To4Days: 2500,
    rate5To10Days: 2200,
    rateMonthly: 50000,
    chauffeurRatePerDay: 950,
    securityDeposit: 7000,
    extraKmRate: 12,
    transmission: 'Automatic / Manual',
    seats: 5,
    fuelType: 'Diesel / Petrol',
    mileageAllowance: '250 km / day',
    selfDriveAvailable: true,
    chauffeurAvailable: true,
    featured: true,
    image: '/src/assets/images/real_hyundai_creta_black_1796649900538.jpg',
    imageAlt: 'Phantom Black Hyundai Creta SUV on urban Delhi NCR road',
    highlights: [
      'Panoramic sunroof & ventilated cabin comfort',
      '250 km/day included · Extra ₹12/km · Same-to-Same fuel',
      'Best-selling NCR self-drive SUV for outstation & city',
    ],
  },
  {
    id: 'mahindra-xuv300',
    name: 'Mahindra XUV 300',
    brand: 'Mahindra',
    category: 'Compact SUV',
    rate1To4Days: 2500,
    rate5To10Days: 2200,
    rateMonthly: 45000,
    chauffeurRatePerDay: 900,
    securityDeposit: 6000,
    extraKmRate: 12,
    transmission: 'Manual / AMT',
    seats: 5,
    fuelType: 'Diesel / Petrol',
    mileageAllowance: '250 km / day',
    selfDriveAvailable: true,
    chauffeurAvailable: true,
    image: '/src/assets/images/car_mahindra_xuv300_1796649460566.jpg',
    imageAlt: 'Red Mahindra XUV 300 compact SUV parked in Delhi NCR',
    highlights: [
      '5-star safety rated compact SUV with punchy turbo engine',
      '250 km/day included · Extra ₹12/km · Same-to-Same fuel',
      'Available across Noida, Greater Noida & Ghaziabad',
    ],
  },
  {
    id: 'ford-ecosport',
    name: 'Ford EcoSport',
    brand: 'Ford',
    category: 'Compact SUV',
    rate1To4Days: 2500,
    rate5To10Days: 2200,
    rateMonthly: 45000,
    chauffeurRatePerDay: 900,
    securityDeposit: 6000,
    extraKmRate: 12,
    transmission: 'Manual / Auto',
    seats: 5,
    fuelType: 'Diesel / Petrol',
    mileageAllowance: '250 km / day',
    selfDriveAvailable: true,
    chauffeurAvailable: true,
    image: '/src/assets/images/real_ford_ecosport_blue_1796649917455.jpg',
    imageAlt: 'Lightning blue Ford EcoSport compact SUV on Delhi NCR avenue',
    highlights: [
      'Solid highway stability & high ground clearance',
      '250 km/day included · Extra ₹12/km · Same-to-Same fuel',
      'Ideal for weekend highway & corporate drives',
    ],
  },
  {
    id: 'maruti-brezza',
    name: 'Maruti Suzuki Brezza',
    brand: 'Maruti Suzuki',
    category: 'Compact SUV',
    rate1To4Days: 2500,
    rate5To10Days: 2200,
    rateMonthly: 45000,
    chauffeurRatePerDay: 900,
    securityDeposit: 6000,
    extraKmRate: 12,
    transmission: 'Manual / Auto',
    seats: 5,
    fuelType: 'Petrol',
    mileageAllowance: '250 km / day',
    selfDriveAvailable: true,
    chauffeurAvailable: true,
    featured: true,
    image: '/src/assets/images/real_maruti_brezza_white_1796649918531.jpg',
    imageAlt: 'Dual-tone pearl white Maruti Suzuki Brezza compact SUV in Noida',
    highlights: [
      'Refined compact SUV with cruise control & chilled AC',
      '250 km/day included · Extra ₹12/km · Same-to-Same fuel',
      'All-India permit & active FASTag ready',
    ],
  },
  {
    id: 'hyundai-venue',
    name: 'Hyundai Venue',
    brand: 'Hyundai',
    category: 'Compact SUV',
    rate1To4Days: 2500,
    rate5To10Days: 2200,
    rateMonthly: 45000,
    chauffeurRatePerDay: 900,
    securityDeposit: 6000,
    extraKmRate: 12,
    transmission: 'Manual / DCT',
    seats: 5,
    fuelType: 'Petrol / Diesel',
    mileageAllowance: '250 km / day',
    selfDriveAvailable: true,
    chauffeurAvailable: true,
    image: '/src/assets/images/real_hyundai_venue_blue_1796649918263.jpg',
    imageAlt: 'Denim blue Hyundai Venue compact SUV on Indian city street',
    highlights: [
      'Easy NCR city handling with Wireless CarPlay & Android Auto',
      '250 km/day included · Extra ₹12/km · Same-to-Same fuel',
      'Quick doorstep pickup across Gaur City & Noida',
    ],
  },
  {
    id: 'maruti-baleno',
    name: 'Maruti Suzuki Baleno',
    brand: 'Maruti Suzuki',
    category: 'Hatchback',
    rate1To4Days: 2000,
    rate5To10Days: 1800,
    rateMonthly: 40000,
    chauffeurRatePerDay: 850,
    securityDeposit: 5000,
    extraKmRate: 12,
    transmission: 'Manual / Auto',
    seats: 5,
    fuelType: 'Petrol',
    mileageAllowance: '250 km / day',
    selfDriveAvailable: true,
    chauffeurAvailable: true,
    image: '/src/assets/images/real_maruti_baleno_blue_1796649919143.jpg',
    imageAlt: 'Celestial blue Maruti Suzuki Baleno 5-door hatchback on expressway',
    highlights: [
      'Spacious premium hatchback with big boot & touchscreen',
      '250 km/day included · Extra ₹12/km · Same-to-Same fuel',
      'Lowest ₹5,000 refundable security deposit tier',
    ],
  },
  {
    id: 'toyota-glanza',
    name: 'Toyota Glanza',
    brand: 'Toyota',
    category: 'Hatchback',
    rate1To4Days: 2000,
    rate5To10Days: 1800,
    rateMonthly: 40000,
    chauffeurRatePerDay: 850,
    securityDeposit: 5000,
    extraKmRate: 12,
    transmission: 'AMT Automatic / Manual',
    seats: 5,
    fuelType: 'Petrol',
    mileageAllowance: '250 km / day',
    selfDriveAvailable: true,
    chauffeurAvailable: true,
    image: '/src/assets/images/real_toyota_glanza_white_1796649920575.jpg',
    imageAlt: 'Pearl white Toyota Glanza hatchback outside Noida Tech Park',
    highlights: [
      'Smooth automatic city drive with 360° camera',
      '250 km/day included · Extra ₹12/km · Same-to-Same fuel',
      'Lowest ₹5,000 refundable security deposit tier',
    ],
  },
  {
    id: 'maruti-swift',
    name: 'Maruti Suzuki Swift',
    brand: 'Maruti Suzuki',
    category: 'Hatchback',
    rate1To4Days: 2000,
    rate5To10Days: 1800,
    rateMonthly: 40000,
    chauffeurRatePerDay: 850,
    securityDeposit: 5000,
    extraKmRate: 12,
    transmission: 'Manual / AMT',
    seats: 5,
    fuelType: 'Petrol / CNG',
    mileageAllowance: '250 km / day',
    selfDriveAvailable: true,
    chauffeurAvailable: true,
    featured: true,
    image: '/src/assets/images/real_maruti_swift_red_1796649919417.jpg',
    imageAlt: 'Fire red Maruti Suzuki Swift hatchback ready for Noida & Delhi NCR drive',
    highlights: [
      'Nimble mileage king for daily Noida–Delhi NCR drives',
      '250 km/day included · Extra ₹12/km · Same-to-Same fuel',
      'Lowest ₹5,000 refundable security deposit tier',
    ],
  },
];

export const RENTAL_PLANS: RentalPlan[] = [
  {
    id: 'short-term-1-4',
    name: '1 to 4 Days Self-Drive',
    cadence: 'Short Trips & Weekends',
    priceLabel: 'Starts ₹2,000 / day',
    summary:
      'Well-maintained hatchbacks, compact SUVs, Thar, Scorpio & Innova ready with instant DL + Aadhaar verification.',
    perks: [
      'Daily Limit: 250 km/day (Extra KM: ₹12/km)',
      'Fuel Policy: Same to Same (As received)',
      'Refundable Deposit: ₹5,000 – ₹10,000 by car model',
    ],
  },
  {
    id: 'multi-day-5-10',
    name: '5 to 10 Days Saver',
    cadence: 'Outstation & Long Tours',
    priceLabel: 'Starts ₹1,800 / day',
    summary:
      'Automatic discounted per-day tariff for 5+ day bookings across Rajasthan, Himachal, Uttarakhand, or Delhi NCR.',
    perks: [
      'Save ₹200 to ₹500 per day vs standard tariff',
      '250 km/day pooled across trip · ₹12/km extra',
      '24/7 roadside assistance & All-India permit included',
    ],
  },
  {
    id: 'monthly-subscription',
    name: 'Monthly Car Plans',
    cadence: '30-Day Personal & Corporate',
    priceLabel: 'Starts ₹40,000 / month',
    summary:
      'Hassle-free monthly cars with zero EMI, zero insurance stress, and scheduled maintenance covered by Elite Carz.',
    perks: [
      'Swift / Baleno / Glanza at ₹40,000 · Creta at ₹50,000',
      'Scorpio / Thar / XUV 500 at ₹70,000 · Innova at ₹65,000',
      'Doorstep swap & fast handover across Delhi NCR',
    ],
  },
];

export const DRIVER_REVIEWS: DriverReview[] = [
  {
    quote:
      'Got my Scorpio delivered near Gaur City 2 within 25 minutes. Transparent ₹4,500 tariff, Same-to-Same fuel, and full security deposit refunded on UPI right at return.',
    author: 'Ankit Chaudhary',
    area: 'Gaur City, Greater Noida West',
    vehicle: 'Mahindra Scorpio',
    tripType: 'Weekend Outstation',
  },
  {
    quote:
      'Took an Innova and Ertiga from Noida Sector 62 on the 5-to-10 day saver plan. Both cars were spotless, FASTag worked everywhere, and booking on 8743007876 was instant.',
    author: 'Neha Agarwal',
    area: 'Noida & Ghaziabad',
    vehicle: 'Innova & Ertiga',
    tripType: 'Family Event Fleet',
  },
];

export const RENTAL_FAQS: FaqItem[] = [
  {
    question: 'What documents are required for Self-Drive booking?',
    answer:
      'You need a valid Original Indian Driving Licence (minimum 21 years old) and your Aadhaar Card or Passport for quick KYC verification at pickup or delivery.',
  },
  {
    question: 'How does the Refundable Security Deposit work?',
    answer:
      'Depending on the car model (₹5,000 for Swift/Baleno/Glanza, ₹6,000–₹7,000 for Brezza/Venue/EcoSport/XUV300/Creta/Ertiga, ₹10,000 for Innova/Scorpio/Thar/XUV500), the refundable deposit is collected at handover and returned instantly via UPI when the car is returned.',
  },
  {
    question: 'What is the daily KM limit and extra KM charge?',
    answer:
      'Every booking includes 250 km/day. For multi-day trips, kilometres are pooled (for example, 4 days = 1,000 km total). Beyond the included limit, extra distance is billed transparently at ₹12/km.',
  },
  {
    question: 'What is your Fuel & FASTag policy?',
    answer:
      'Fuel is strictly Same-to-Same: return the vehicle with the same fuel gauge level as received at pickup. All vehicles have active FASTag; highway tolls used during your trip are deducted from actual statement or settled at return.',
  },
  {
    question: 'Do you deliver cars directly to Noida, Gaur City & Ghaziabad?',
    answer:
      'Yes! We deliver across Noida, Greater Noida, Gaur City (1 & 2), Ghaziabad (Indirapuram, Vaishali, Raj Nagar Ext.), Delhi & IGI Airport—usually within 20 to 40 minutes, or free pickup from our hub.',
  },
];
