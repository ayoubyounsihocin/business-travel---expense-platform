export interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  departureCity: string;
  arrivalCity: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  price: number;
  segmentClass: 'Economy' | 'Business' | 'First';
  corporateDiscount: boolean;
  co2Savings?: string; // e.g., "15% lower emission"
}

export interface Hotel {
  id: string;
  name: string;
  city: string;
  rating: number;
  reviewCount: number;
  pricePerNight: number;
  image: string;
  description: string;
  amenities: string[];
  corporateDiscount: boolean;
  distanceToBusinessDistrict: string;
}

export interface Booking {
  id: string;
  bookingType: 'flight' | 'hotel';
  bookingDate: string;
  travelDate: string;
  endDate?: string;
  cost: number;
  flightDetails?: Flight;
  hotelDetails?: Hotel;
  travelerName: string;
  travelerEmail: string;
  department: string;
  reason: string;
  billingCode: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  policyViolations: string[];
}

export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: string;
  suggestedAction?: {
    type: 'search_flight' | 'search_hotel' | 'view_itinerary' | 'none';
    searchParams?: Record<string, string | number>;
    label: string;
  };
}

export interface DepartmentSpend {
  department: string;
  spend: number;
  percentage: number;
}

export interface ExpenseSummary {
  totalSpend: number;
  corporateBudget: number;
  flightSpend: number;
  hotelSpend: number;
  pendingAmount: number;
  departmentBreakdown: DepartmentSpend[];
}
