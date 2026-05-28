import { Flight, Hotel } from './types';

export const flightsData: Flight[] = [
  // New York to London
  {
    id: 'F-NYC-LON-01',
    airline: 'British Airways',
    flightNumber: 'BA-178',
    departureCity: 'New York (JFK)',
    arrivalCity: 'London (LHR)',
    departureTime: '08:30 AM',
    arrivalTime: '08:45 PM',
    duration: '7h 15m',
    stops: 0,
    price: 650,
    segmentClass: 'Economy',
    corporateDiscount: false,
    co2Savings: '12% lower emission'
  },
  {
    id: 'F-NYC-LON-02',
    airline: 'Delta Air Lines',
    flightNumber: 'DL-003',
    departureCity: 'New York (JFK)',
    arrivalCity: 'London (LHR)',
    departureTime: '06:15 PM',
    arrivalTime: '06:30 AM',
    duration: '7h 15m',
    stops: 0,
    price: 1250,
    segmentClass: 'Business',
    corporateDiscount: true, // Special discount code applied
    co2Savings: 'Direct flight efficiency'
  },
  {
    id: 'F-NYC-LON-03',
    airline: 'Virgin Atlantic',
    flightNumber: 'VS-004',
    departureCity: 'New York (JFK)',
    arrivalCity: 'London (LHR)',
    departureTime: '09:00 PM',
    arrivalTime: '09:10 AM',
    duration: '7h 10m',
    stops: 0,
    price: 3400,
    segmentClass: 'First',
    corporateDiscount: false
  },

  // London to New York
  {
    id: 'F-LON-NYC-01',
    airline: 'British Airways',
    flightNumber: 'BA-179',
    departureCity: 'London (LHR)',
    arrivalCity: 'New York (JFK)',
    departureTime: '10:00 AM',
    arrivalTime: '01:15 PM',
    duration: '8h 15m',
    stops: 0,
    price: 750,
    segmentClass: 'Economy',
    corporateDiscount: false
  },
  {
    id: 'F-LON-NYC-02',
    airline: 'Delta Air Lines',
    flightNumber: 'DL-004',
    departureCity: 'London (LHR)',
    arrivalCity: 'New York (JFK)',
    departureTime: '02:00 PM',
    arrivalTime: '05:25 PM',
    duration: '8h 25m',
    stops: 0,
    price: 1100,
    segmentClass: 'Business',
    corporateDiscount: true,
    co2Savings: '10% lower emission'
  },

  // San Francisco to Tokyo
  {
    id: 'F-SFO-TYO-01',
    airline: 'All Nippon Airways',
    flightNumber: 'NH-007',
    departureCity: 'San Francisco (SFO)',
    arrivalCity: 'Tokyo (NRT)',
    departureTime: '11:30 AM',
    arrivalTime: '02:45 PM',
    duration: '11h 15m',
    stops: 0,
    price: 980,
    segmentClass: 'Economy',
    corporateDiscount: false,
    co2Savings: 'Modern Boeing 787'
  },
  {
    id: 'F-SFO-TYO-02',
    airline: 'United Airlines',
    flightNumber: 'UA-837',
    departureCity: 'San Francisco (SFO)',
    arrivalCity: 'Tokyo (NRT)',
    departureTime: '01:15 PM',
    arrivalTime: '04:20 PM',
    duration: '11h 05m',
    stops: 0,
    price: 1850,
    segmentClass: 'Business',
    corporateDiscount: true,
    co2Savings: '18% lower emission'
  },
  {
    id: 'F-SFO-TYO-03',
    airline: 'Japan Airlines',
    flightNumber: 'JL-001',
    departureCity: 'San Francisco (SFO)',
    arrivalCity: 'Tokyo (HND)',
    departureTime: '12:45 PM',
    arrivalTime: '03:55 PM',
    duration: '11h 10m',
    stops: 0,
    price: 4500,
    segmentClass: 'First',
    corporateDiscount: false
  },

  // New York to Tokyo
  {
    id: 'F-NYC-TYO-01',
    airline: 'Japan Airlines',
    flightNumber: 'JL-005',
    departureCity: 'New York (JFK)',
    arrivalCity: 'Tokyo (HND)',
    departureTime: '01:30 PM',
    arrivalTime: '04:45 PM',
    duration: '14h 15m',
    stops: 0,
    price: 1450,
    segmentClass: 'Economy',
    corporateDiscount: false
  },
  {
    id: 'F-NYC-TYO-02',
    airline: 'All Nippon Airways',
    flightNumber: 'NH-009',
    departureCity: 'New York (JFK)',
    arrivalCity: 'Tokyo (NRT)',
    departureTime: '10:15 AM',
    arrivalTime: '01:30 PM',
    duration: '14h 15m',
    stops: 0,
    price: 2600,
    segmentClass: 'Business',
    corporateDiscount: true,
    co2Savings: 'A350 fuel efficiency'
  },

  // Paris to New York
  {
    id: 'F-PAR-NYC-01',
    airline: 'Air France',
    flightNumber: 'AF-006',
    departureCity: 'Paris (CDG)',
    arrivalCity: 'New York (JFK)',
    departureTime: '02:00 PM',
    arrivalTime: '04:20 PM',
    duration: '8h 20m',
    stops: 0,
    price: 820,
    segmentClass: 'Economy',
    corporateDiscount: false,
    co2Savings: 'Eco Pilot Route'
  },
  {
    id: 'F-PAR-NYC-02',
    airline: 'Delta Air Lines',
    flightNumber: 'DL-265',
    departureCity: 'Paris (CDG)',
    arrivalCity: 'New York (JFK)',
    departureTime: '11:15 AM',
    arrivalTime: '01:50 PM',
    duration: '8h 35m',
    stops: 0,
    price: 1400,
    segmentClass: 'Business',
    corporateDiscount: true
  },

  // London to Singapore
  {
    id: 'F-LON-SIN-01',
    airline: 'Singapore Airlines',
    flightNumber: 'SQ-317',
    departureCity: 'London (LHR)',
    arrivalCity: 'Singapore (SIN)',
    departureTime: '11:25 AM',
    arrivalTime: '07:30 AM',
    duration: '13h 05m',
    stops: 0,
    price: 1100,
    segmentClass: 'Economy',
    corporateDiscount: false,
    co2Savings: '9% emissions drop'
  },
  {
    id: 'F-LON-SIN-02',
    airline: 'Singapore Airlines',
    flightNumber: 'SQ-321',
    departureCity: 'London (LHR)',
    arrivalCity: 'Singapore (SIN)',
    departureTime: '10:05 PM',
    arrivalTime: '06:00 PM',
    duration: '12h 55m',
    stops: 0,
    price: 2900,
    segmentClass: 'Business',
    corporateDiscount: true
  }
];

export const hotelsData: Hotel[] = [
  // Hotels in London
  {
    id: 'H-LON-01',
    name: 'The Shard Tower Hotel',
    city: 'London',
    rating: 4.8,
    reviewCount: 312,
    pricePerNight: 280,
    image: 'https://images.unsplash.com/photo-1541976844346-f18aeac57b06?auto=format&fit=crop&w=800&q=80',
    description: 'A striking minimalist skyscraper hotel offering floor-to-ceiling city panoramas, high-speed corporate Wi-Fi, and convenient transit links.',
    amenities: ['High-speed Wi-Fi', 'Conference Center', 'Fitness Room', '24h Business Center'],
    corporateDiscount: true,
    distanceToBusinessDistrict: '0.2 miles from Financial District'
  },
  {
    id: 'H-LON-02',
    name: 'Covent Garden Corporate Suites',
    city: 'London',
    rating: 4.5,
    reviewCount: 184,
    pricePerNight: 160,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    description: 'Bespoke executive lodging right in central London. Walkable distance to major tech offices and creative hubs.',
    amenities: ['Free Breakfast', 'In-room Desk', 'Meeting Space', 'Gym Access'],
    corporateDiscount: false,
    distanceToBusinessDistrict: '1.1 miles from City Center'
  },

  // Hotels in New York
  {
    id: 'H-NYC-01',
    name: 'Park Avenue Executive Hotel',
    city: 'New York',
    rating: 4.7,
    reviewCount: 420,
    pricePerNight: 320,
    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80',
    description: 'Located in Midtown Manhattan, this premier business hotel features dedicated corporate workspace, upscale lounge, and state-of-the-art tech desks.',
    amenities: ['Jumbo Tech Desks', 'Executive Lounge', 'Fiber Wi-Fi', 'Dry Cleaning'],
    corporateDiscount: true,
    distanceToBusinessDistrict: '0.5 miles from Midtown Financial Hub'
  },
  {
    id: 'H-NYC-02',
    name: 'SOHO Tech Loft & Suites',
    city: 'New York',
    rating: 4.4,
    reviewCount: 209,
    pricePerNight: 210,
    image: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=800&q=80',
    description: 'Chic, modern loft accommodations perfect for startup founders, remote engineers, and creative digital workshops.',
    amenities: ['High-speed Wi-Fi', 'Coffee Lab', 'Co-working Desks', 'Pets allowed'],
    corporateDiscount: false,
    distanceToBusinessDistrict: '1.8 miles from Wall Street'
  },

  // Hotels in Tokyo
  {
    id: 'H-TYO-01',
    name: 'Shinjuku Corporate Plaza',
    city: 'Tokyo',
    rating: 4.6,
    reviewCount: 380,
    pricePerNight: 230,
    image: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
    description: 'Situated in the premium office node of Tokyo, featuring translation assistance services, sleek design, and an high-speed express subway access.',
    amenities: ['Subway Connection', 'Translation Services', 'Sleek Desks', 'Spas & Onsen'],
    corporateDiscount: true,
    distanceToBusinessDistrict: '0.1 miles from Shinjuku Ward Offices'
  },
  {
    id: 'H-TYO-02',
    name: 'Ginza Tech Micro-Suites',
    city: 'Tokyo',
    rating: 4.3,
    reviewCount: 155,
    pricePerNight: 140,
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
    description: 'Compact capsule-style executive chambers offering unmatched efficiency, central access, and automated touch-less setups.',
    amenities: ['Fiber Wi-Fi', 'Automated Check-in', 'Work Pods', 'Laundry Pods'],
    corporateDiscount: false,
    distanceToBusinessDistrict: '0.6 miles from Ginza Business Ward'
  },

  // Hotels in San Francisco
  {
    id: 'H-SFO-01',
    name: 'Silicon Valley Lodge - SFO',
    city: 'San Francisco',
    rating: 4.6,
    reviewCount: 228,
    pricePerNight: 295,
    image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=800&q=80',
    description: 'Premium lodging alongside the Salesforce Tower, optimized entirely for business consulting, with on-site corporate meeting boardrooms.',
    amenities: ['Corporate Boardrooms', 'Smart AV Setup', 'Valet Parking', 'Happy Hour Club'],
    corporateDiscount: true,
    distanceToBusinessDistrict: 'Within SOMA Business Block'
  },

  // Hotels in Paris
  {
    id: 'H-PAR-01',
    name: 'La Défense Executive Hotel',
    city: 'Paris',
    rating: 4.5,
    reviewCount: 172,
    pricePerNight: 190,
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80',
    description: 'Located in Paris major financial center (La Défense), tailored exclusively for business travelers and corporate events.',
    amenities: ['Meeting Lounges', 'High-speed Wi-Fi', 'Executive Breakfast', 'Metro Pass'],
    corporateDiscount: true,
    distanceToBusinessDistrict: 'Centered in La Défense hub'
  }
];

export const mockBookings: any[] = [
  {
    id: 'BK-10023',
    bookingType: 'flight',
    bookingDate: '2026-05-18T10:15:00Z',
    travelDate: '2026-06-12',
    cost: 1250,
    flightDetails: flightsData[1], // JFK -> LHR Business
    travelerName: 'Alex Mercer',
    travelerEmail: 'alex.mercer@corporate.com',
    department: 'Engineering',
    reason: 'On-site technical integration and team review',
    billingCode: 'ENG-UK-2026',
    status: 'Approved',
    policyViolations: []
  },
  {
    id: 'BK-10024',
    bookingType: 'hotel',
    bookingDate: '2026-05-18T11:24:00Z',
    travelDate: '2026-06-12',
    endDate: '2026-06-16',
    cost: 1120, // 4 nights at $280
    hotelDetails: hotelsData[0], // The Shard Tower Hotel London
    travelerName: 'Alex Mercer',
    travelerEmail: 'alex.mercer@corporate.com',
    department: 'Engineering',
    reason: 'On-site technical integration and team review',
    billingCode: 'ENG-UK-2026',
    status: 'Pending',
    policyViolations: []
  },
  {
    id: 'BK-10025',
    bookingType: 'flight',
    bookingDate: '2026-05-20T08:45:00Z',
    travelDate: '2026-06-20',
    cost: 3400,
    flightDetails: flightsData[2], // VS-004 First Class
    travelerName: 'Sarah Jenkins',
    travelerEmail: 'sjenkins@corporate.com',
    department: 'Sales',
    reason: 'Enterprise Client Closing - Fortune 50',
    billingCode: 'SLS-MNA-09',
    status: 'Pending',
    policyViolations: ['Exceeds standard business flight flight allotment class (First Class selected)']
  },
  {
    id: 'BK-10026',
    bookingType: 'hotel',
    bookingDate: '2026-05-22T14:10:00Z',
    travelDate: '2026-06-25',
    endDate: '2026-06-28',
    cost: 960, // 3 nights at $320
    hotelDetails: hotelsData[2], // Park Avenue Hotel NYC
    travelerName: 'David Chen',
    travelerEmail: 'dchen@corporate.com',
    department: 'Marketing',
    reason: 'Annual Corporate Keynote presentation',
    billingCode: 'MKTG-NY-26',
    status: 'Approved',
    policyViolations: []
  },
  {
    id: 'BK-10027',
    bookingType: 'flight',
    bookingDate: '2026-05-24T16:30:00Z',
    travelDate: '2026-07-01',
    cost: 4500, // First Class SFO -> HND
    flightDetails: flightsData[7],
    travelerName: 'Melissa Vance',
    travelerEmail: 'mvance@corporate.com',
    department: 'Executive',
    reason: 'Venture Capital Board & Strategy Meeting',
    billingCode: 'EXEC-PROJ-01',
    status: 'Pending',
    policyViolations: ['Exceeds standard business flight flight allotment class (First Class selected)', 'Spend amount exceeds $3000 cap threshold']
  }
];
