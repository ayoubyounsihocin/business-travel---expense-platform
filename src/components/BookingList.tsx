import React, { useState, useEffect } from 'react';
import { Search, Plane, Building, BadgePercent, ShieldAlert, CheckCircle2, SlidersHorizontal, ArrowRight, User, Mail, Calendar, Coins, Landmark, Sparkles, Building2 } from 'lucide-react';
import { Flight, Hotel } from '../types';
import { auth, db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';

interface BookingListProps {
  flights: Flight[];
  hotels: Hotel[];
  onBookingSuccess: () => void;
  filterType: 'flight' | 'hotel' | 'all';
  filterCity: string;
  setFilterType: (val: 'flight' | 'hotel' | 'all') => void;
  setFilterCity: (val: string) => void;
  currentUser: any;
  onAuthPrompt?: () => void;
}

export default function BookingList({
  flights: initialFlights,
  hotels: initialHotels,
  onBookingSuccess,
  filterType,
  filterCity,
  setFilterType,
  setFilterCity,
  currentUser,
  onAuthPrompt
}: BookingListProps) {
  // Shown listings (initialized to curated catalogs)
  const [activeFlights, setActiveFlights] = useState<Flight[]>(initialFlights);
  const [activeHotels, setActiveHotels] = useState<Hotel[]>(initialHotels);
  
  // Search inputs
  const [depCityVal, setDepCityVal] = useState('New York');
  const [arrCityVal, setArrCityVal] = useState('Paris');
  const [hotelCityVal, setHotelCityVal] = useState('Paris');
  const [loadingSearch, setLoadingSearch] = useState(false);

  // Sync initial lists if props change
  useEffect(() => {
    setActiveFlights(initialFlights);
  }, [initialFlights]);

  useEffect(() => {
    setActiveHotels(initialHotels);
  }, [initialHotels]);

  // Search filter options
  const [classFilter, setClassFilter] = useState<'All' | 'Economy' | 'Business' | 'First'>('All');
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  
  // Selection
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  
  // Modal booking form parameters (synced to authenticated user)
  const [travelerName, setTravelerName] = useState(currentUser?.name || '');
  const [travelerEmail, setTravelerEmail] = useState(currentUser?.email || '');
  const [department, setDepartment] = useState(currentUser?.department || 'Engineering');
  const [reason, setReason] = useState('On-site corporate consultation & technical sprint');
  const [billingCode, setBillingCode] = useState('ENG-REQUISITION-2026');
  const [travelDate, setTravelDate] = useState('2026-06-15');
  const [nights, setNights] = useState(3);
  
  const [submitting, setSubmitting] = useState(false);
  const [bookingResponse, setBookingResponse] = useState<any | null>(null);

  // Sync with current user profile when it is loaded or edited
  useEffect(() => {
    if (currentUser) {
      setTravelerName(currentUser.name || '');
      setTravelerEmail(currentUser.email || '');
      setDepartment(currentUser.department || 'Engineering');
    }
  }, [currentUser]);

  // Trigger search on live Node.js / Gemini API endpoints
  const handleLiveAPISearch = async () => {
    setLoadingSearch(true);
    try {
      const payload: any = { type: filterType === 'all' ? 'flight' : filterType };
      if (payload.type === 'flight') {
        payload.departureCity = depCityVal;
        payload.arrivalCity = arrCityVal;
      } else {
        payload.hotelCity = hotelCityVal;
      }

      const localApiKey = localStorage.getItem('garde_gemini_api_key');
      let data: any = null;

      if (localApiKey) {
        // Direct browser client-side Gemini search!
        const isFlight = payload.type === 'flight';
        let systemInstruction = "";
        let promptText = "";

        if (isFlight) {
          systemInstruction = `You are a live travel booking API. Generate a list of 4 to 5 REAL list of commercial flights that fly in real life from ${depCityVal} to ${arrCityVal}.
You must respond with a strict list of objects in JSON format complying with this exact Typescript structure:
interface Flight {
  id: string; // unique code starting with FX-
  airline: string; // e.g., Air France, Lufthansa, Delta Air Lines, British Airways, etc.
  flightNumber: string; // e.g., AF-123, BA-452
  departureCity: string; // e.g., ${depCityVal}
  arrivalCity: string; // e.g., ${arrCityVal}
  departureTime: string; // e.g., 02:45 PM
  arrivalTime: string; // e.g., 08:30 PM
  duration: string; // e.g., "7h 45m"
  stops: number; // e.g., 0
  price: number; // Price in USD, e.g., 400 to 1600 depending on segmentClass. Ensure First Class is > 3000
  segmentClass: 'Economy' | 'Business' | 'First';
  corporateDiscount: boolean; // true or false
  co2Savings?: string; // e.g., "12% lower emission" (optional)
}
Return ONLY valid raw JSON array containing these flights. Absolutely no markdown backticks, no markdown blocks, no text explanation.`;
          promptText = `Generate real active flights from ${depCityVal} to ${arrCityVal}. Include different cabin classes (Economy, Business, First). Ensure valid JSON.`;
        } else {
          systemInstruction = `You are a live hotel Booking API. Generate a list of 4 to 5 REAL list of famous popular high-rated active hotels that physically exist and operate in ${hotelCityVal}.
You must respond with a strict list of objects in JSON format complying with this exact Typescript structure:
interface Hotel {
  id: string; // unique code starting with HX-
  name: string; // Real hotel name, e.g., CitizenM Paris, Novotel Paris, etc.
  city: string; // e.g., ${hotelCityVal}
  rating: number; // 1-5 rating, e.g., 4.7
  reviewCount: number; // e.g., 240
  pricePerNight: number; // Price per night in USD, e.g., 120 to 450
  image: string; // a valid high-quality Unsplash image link related to hotels or architecture
  description: string; // summary of corporate features
  amenities: string[]; // array of strings (e.g., ["High-speed Wi-Fi", "Business Center", "Fitness Center"])
  corporateDiscount: boolean; // true or false
  distanceToBusinessDistrict: string; // e.g., "0.4 miles from Center"
}
Return ONLY valid raw JSON array containing these hotels. Absolutely no markdown backticks, no markdown blocks, no text explanation.`;
          promptText = `Generate real high-quality business hotels in ${hotelCityVal}. Ensure valid JSON.`;
        }

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${localApiKey}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            systemInstruction: { parts: [{ text: systemInstruction }] },
            generationConfig: {
              temperature: 0.5,
              responseMimeType: "application/json"
            }
          })
        });

        if (response.ok) {
          const resJson = await response.json();
          const rawText = resJson.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
          const parsed = JSON.parse(rawText.trim());
          if (isFlight) {
            data = { flights: Array.isArray(parsed) ? parsed : [] };
          } else {
            data = { hotels: Array.isArray(parsed) ? parsed : [] };
          }
        } else {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error?.message || "Direct Gemini search failed.");
        }
      } else {
        const res = await fetch('/api/inventory/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          data = await res.json();
        } else {
          throw new Error("Live search returned fail code.");
        }
      }

      if (data) {
        if (payload.type === 'flight') {
          setActiveFlights(data.flights || []);
        } else {
          setActiveHotels(data.hotels || []);
        }
      }
    } catch (err) {
      console.warn("Live lookup query failed, falling back to static filtering:", err);
      // Fallback search mechanism matching backend filtering behavior
      const isFlight = (filterType === 'all' ? 'flight' : filterType) === 'flight';
      if (isFlight) {
        const searchCity = arrCityVal.toLowerCase();
        let filtered = initialFlights.filter(f => 
          f.departureCity.toLowerCase().includes(depCityVal.toLowerCase()) && 
          f.arrivalCity.toLowerCase().includes(arrCityVal.toLowerCase())
        );
        if (filtered.length === 0) {
          filtered = initialFlights.filter(f => f.arrivalCity.toLowerCase().includes(searchCity));
        }
        if (filtered.length === 0) {
          filtered = initialFlights;
        }
        setActiveFlights(filtered);
      } else {
        const searchCity = hotelCityVal.toLowerCase();
        let filtered = initialHotels.filter(h => 
          h.city.toLowerCase().includes(searchCity)
        );
        if (filtered.length === 0) {
          filtered = initialHotels;
        }
        setActiveHotels(filtered);
      }
    } finally {
      setLoadingSearch(false);
    }
  };

  // Filter computations
  const filteredFlights = activeFlights.filter(f => {
    const matchClass = classFilter === 'All' ? true : f.segmentClass === classFilter;
    const matchPrice = f.price <= maxPrice;
    return matchClass && matchPrice;
  });

  const filteredHotels = activeHotels.filter(h => {
    const matchPrice = h.pricePerNight * nights <= maxPrice;
    return matchPrice;
  });

  // Write finalized bookings directly to Firestore matching strict secure rules
  const handleBookFlight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFlight) return;
    setSubmitting(true);

    try {
      const newId = `BK-${Math.floor(10000 + Math.random() * 90000)}`;
      const policyViolations: string[] = [];
      if (selectedFlight.segmentClass === 'First') {
        policyViolations.push("Exceeds standard business flight flight allotment class (First Class selected)");
      }
      if (selectedFlight.price > 3000) {
        policyViolations.push("Spend amount exceeds $3000 cap threshold");
      }

      const bookingRecord = {
        id: newId,
        userId: auth.currentUser?.uid || 'anonymous',
        bookingType: 'flight',
        bookingDate: new Date().toISOString(),
        travelDate,
        endDate: '',
        cost: selectedFlight.price,
        travelerName,
        travelerEmail,
        department,
        reason,
        billingCode,
        status: policyViolations.length > 0 ? 'Pending' : 'Approved',
        policyViolations,
        flightDetails: selectedFlight,
        hotelDetails: null
      };

      // Set directly in Firestore, with automatic fallback context for static environments
      try {
        await setDoc(doc(db, 'bookings', newId), bookingRecord);
      } catch (err) {
        console.warn("Firestore collection is unavailable. Recording reservation locally:", err);
        const booked = localStorage.getItem('portfolio_bookings') || '[]';
        try {
          const parsed = JSON.parse(booked);
          parsed.unshift(bookingRecord);
          localStorage.setItem('portfolio_bookings', JSON.stringify(parsed));
          window.dispatchEvent(new CustomEvent('portfolio-bookings-changed'));
        } catch (e) {
          console.error("Local caching failure:", e);
        }
      }

      setBookingResponse(bookingRecord);
      onBookingSuccess();
    } catch (err: any) {
      console.error(err);
      alert(`Reservation failed to record: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHotel) return;
    setSubmitting(true);

    try {
      const newId = `BK-${Math.floor(10000 + Math.random() * 90000)}`;
      const policyViolations: string[] = [];
      if (selectedHotel.pricePerNight > 250) {
        policyViolations.push(`Daily night rate exceeds $250 standard limit ($${selectedHotel.pricePerNight}/night requested).`);
      }

      const endDay = new Date(new Date(travelDate).getTime() + nights * 24 * 60 * 60 * 1000)
        .toISOString().split('T')[0];

      const bookingRecord = {
        id: newId,
        userId: auth.currentUser?.uid || 'anonymous',
        bookingType: 'hotel',
        bookingDate: new Date().toISOString(),
        travelDate,
        endDate: endDay,
        cost: selectedHotel.pricePerNight * nights,
        travelerName,
        travelerEmail,
        department,
        reason,
        billingCode,
        status: policyViolations.length > 0 ? 'Pending' : 'Approved',
        policyViolations,
        flightDetails: null,
        hotelDetails: selectedHotel
      };

      // Set directly in Firestore, with automatic fallback context for static environments
      try {
        await setDoc(doc(db, 'bookings', newId), bookingRecord);
      } catch (err) {
        console.warn("Firestore collection is unavailable. Recording reservation locally:", err);
        const booked = localStorage.getItem('portfolio_bookings') || '[]';
        try {
          const parsed = JSON.parse(booked);
          parsed.unshift(bookingRecord);
          localStorage.setItem('portfolio_bookings', JSON.stringify(parsed));
          window.dispatchEvent(new CustomEvent('portfolio-bookings-changed'));
        } catch (e) {
          console.error("Local caching failure:", e);
        }
      }

      setBookingResponse(bookingRecord);
      onBookingSuccess();
    } catch (err: any) {
      console.error(err);
      alert(`Reservation failed to record: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const closeModals = () => {
    setSelectedFlight(null);
    setSelectedHotel(null);
    setBookingResponse(null);
  };

  return (
    <div id="booking-portal-list" className="space-y-6">
      
      {/* Dynamic Search Control Strip with Live API query capabilities */}
      <div className="bg-white rounded-none border border-subtle p-5 md:p-6 shadow-xs text-left">
        <div className="space-y-5">
          
          {/* Main search selector inputs & Search Button - Organized Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            
            {/* Category selection */}
            <div className="md:col-span-3 flex flex-col gap-1.5 w-full">
              <label className="text-[9px] uppercase tracking-wider font-mono text-stone-400 font-bold">Category</label>
              <div className="flex bg-stone-100 p-1 rounded-none border border-subtle h-[38px] items-center w-full">
                <button
                  type="button"
                  onClick={() => setFilterType('flight')}
                  className={`flex-1 flex items-center justify-center gap-1.5 h-full rounded-none text-[10px] uppercase tracking-wider font-bold transition cursor-pointer ${
                    filterType === 'flight' || filterType === 'all' ? 'bg-black text-[#F8F7F4] shadow-xs' : 'text-stone-500 hover:text-black'
                  }`}
                >
                  <Plane size={11} />
                  <span>Flights</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('hotel')}
                  className={`flex-1 flex items-center justify-center gap-1.5 h-full rounded-none text-[10px] uppercase tracking-wider font-bold transition cursor-pointer ${
                    filterType === 'hotel' ? 'bg-black text-[#F8F7F4] shadow-xs' : 'text-stone-500 hover:text-black'
                  }`}
                >
                  <Building size={11} />
                  <span>Hotels</span>
                </button>
              </div>
            </div>

            {/* Main inputs */}
            <div className="md:col-span-6 flex flex-col gap-1.5 w-full">
              <label className="text-[9px] uppercase tracking-wider font-mono text-stone-400 font-bold">
                {filterType === 'hotel' ? 'Target Destination' : 'Transit Route'}
              </label>
              
              {filterType === 'hotel' ? (
                <div className="w-full">
                  <input
                    type="text"
                    value={hotelCityVal}
                    onChange={(e) => setHotelCityVal(e.target.value)}
                    placeholder="ENTER HOTEL CITY (e.g. London, Paris...)"
                    className="bg-[#F8F7F4] border border-subtle px-3.5 h-[38px] text-xs focus:outline-none focus:border-black font-mono uppercase w-full"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-9 gap-2 items-center w-full">
                  <input
                    type="text"
                    value={depCityVal}
                    onChange={(e) => setDepCityVal(e.target.value)}
                    placeholder="FROM (JFK, SFO, Paris...)"
                    className="sm:col-span-4 bg-[#F8F7F4] border border-subtle px-3.5 h-[38px] text-xs focus:outline-none focus:border-black font-mono uppercase w-full"
                  />
                  <div className="sm:col-span-1 text-stone-400 text-center text-xs font-mono font-bold hidden sm:block">→</div>
                  <input
                    type="text"
                    value={arrCityVal}
                    onChange={(e) => setArrCityVal(e.target.value)}
                    placeholder="TO (LHR, CDG, Tokyo...)"
                    className="sm:col-span-4 bg-[#F8F7F4] border border-subtle px-3.5 h-[38px] text-xs focus:outline-none focus:border-black font-mono uppercase w-full"
                  />
                </div>
              )}
            </div>

            {/* Search Trigger */}
            <div className="md:col-span-3 flex flex-col gap-1.5 w-full">
              <label className="text-[9px] uppercase tracking-wider font-mono text-stone-400 font-bold md:block hidden">&nbsp;</label>
              <button
                onClick={handleLiveAPISearch}
                disabled={loadingSearch}
                className="bg-black text-[#F8F7F4] hover:bg-neutral-800 transition h-[38px] w-full px-5 text-xs font-mono uppercase font-bold text-center cursor-pointer flex items-center justify-center border border-black shrink-0"
              >
                {loadingSearch ? "Searching Live..." : "Search Live Inventory"}
              </button>
            </div>

          </div>

          {/* Refined Filters Row - Flexible Wrap Layout */}
          <div className="pt-4 border-t border-subtle flex flex-col sm:flex-row flex-wrap gap-4 items-start sm:items-center justify-between w-full">
            
            {/* Filter selectors grouping */}
            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center w-full sm:w-auto">
              {(filterType === 'flight' || filterType === 'all') && (
                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] uppercase tracking-wider font-mono text-stone-400 font-bold shrink-0">Class:</span>
                  <select
                    value={classFilter}
                    onChange={(e: any) => setClassFilter(e.target.value)}
                    className="bg-white border border-subtle rounded-none h-[38px] px-3 text-xs text-stone-700 font-mono focus:outline-none focus:border-black cursor-pointer bg-white flex-1 sm:flex-none min-w-[140px]"
                  >
                    <option value="All">All Cabin Classes</option>
                    <option value="Economy">Economy</option>
                    <option value="Business">Business</option>
                    <option value="First">First Class</option>
                  </select>
                </div>
              )}

              {filterType === 'hotel' && (
                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] uppercase tracking-wider font-mono text-stone-400 font-bold shrink-0">Stay:</span>
                  <select
                    value={nights}
                    onChange={(e) => setNights(Number(e.target.value))}
                    className="bg-white border border-subtle rounded-none h-[38px] px-3 text-xs text-stone-700 font-mono focus:outline-none focus:border-black cursor-pointer bg-white flex-1 sm:flex-none min-w-[120px]"
                  >
                    <option value={1}>1 Night</option>
                    <option value={2}>2 Nights</option>
                    <option value={3}>3 Nights</option>
                    <option value={5}>5 Nights</option>
                    <option value={7}>7 Nights</option>
                  </select>
                </div>
              )}
            </div>

            {/* Slider control grouping */}
            <div className="flex items-center gap-3 w-full sm:w-auto self-stretch sm:self-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-stone-100">
              <span className="text-[10px] uppercase tracking-wider font-mono text-stone-400 font-bold shrink-0">Max Budget:</span>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold text-[#1A1A1A] w-12 text-right">${maxPrice}</span>
                <input
                  type="range"
                  min={300}
                  max={5000}
                  step={100}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-24 min-w-[100px] md:w-36 accent-black h-1 bg-stone-200 rounded-none cursor-pointer"
                />
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Main Results grid */}
      {(filterType === 'flight' || filterType === 'all') && (
        <div className="space-y-4 text-left">
          <h3 className="font-display font-medium text-xs text-stone-400 uppercase tracking-widest">
            Corporate Flight Allotments ({filteredFlights.length})
          </h3>
          {filteredFlights.length === 0 ? (
            <div className="bg-white border border-subtle text-center py-10 rounded-none text-stone-400 text-xs font-mono uppercase tracking-wider">
              No flight routes match the criteria. Connect a dynamic search city to load choices.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFlights.map((flight) => {
                const isPremiumClassWarning = flight.segmentClass === 'First';
                return (
                  <div
                    key={flight.id}
                    className="bg-white border border-subtle rounded-none p-6 hover:border-black transition-all duration-300 flex flex-col justify-between relative group animate-fade-in shadow-xs"
                  >
                    <div>
                      {/* Top meta row */}
                      <div className="flex items-center justify-between mb-5">
                        <span className="text-[10px] font-mono tracking-widest text-[#1A1A1A] uppercase font-bold">{flight.flightNumber}</span>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[9px] uppercase tracking-widest font-mono font-bold px-2.5 py-0.5 rounded-none border ${
                            flight.segmentClass === 'First' ? 'bg-stone-105 text-white bg-neutral-900 border-stone-800' :
                            flight.segmentClass === 'Business' ? 'bg-stone-50 text-[#1A1A1A] border-stone-300' :
                            'bg-white text-stone-500 border-stone-200'
                          }`}>
                            {flight.segmentClass}
                          </span>
                          {flight.corporateDiscount && (
                            <span className="border border-stone-300 bg-stone-50 text-[#1A1A1A] text-[9px] font-bold px-2 py-0.5 rounded-none flex items-center gap-0.5 uppercase tracking-wider font-mono">
                              <BadgePercent size={9} />
                              -15%
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Itinerary details */}
                      <div className="flex items-center justify-between gap-3 mb-5">
                        <div className="text-left">
                          <p className="font-serif font-bold text-xl text-[#1A1A1A] tracking-tight">{flight.departureCity.split(' ')[0]}</p>
                          <p className="text-[10px] text-stone-500 font-mono mt-0.5">{flight.departureTime}</p>
                        </div>
                        <div className="flex-1 flex flex-col items-center">
                          <span className="text-[9px] text-stone-400 font-mono uppercase tracking-wider italic">{flight.duration}</span>
                          <div className="w-full h-px bg-stone-200 relative my-2">
                            <div className="absolute w-1 h-1 bg-[#1A1A1A] top-1/2 -translate-y-1/2 left-0 rounded-none"></div>
                            <div className="absolute w-1 h-1 bg-[#1A1A1A] top-1/2 -translate-y-1/2 right-0 rounded-none"></div>
                            <Plane size={10} className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 text-stone-400" />
                          </div>
                          <span className="text-[9px] text-stone-400 font-mono tracking-widest uppercase">{flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop`}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-serif font-bold text-xl text-[#1A1A1A] tracking-tight">{flight.arrivalCity.split(' ')[0]}</p>
                          <p className="text-[10px] text-stone-500 font-mono mt-0.5">{flight.arrivalTime}</p>
                        </div>
                      </div>

                      <p className="text-[11px] text-stone-500 font-sans mt-2">Carrier: <strong className="font-semibold text-stone-800 font-serif">{flight.airline}</strong></p>
                    </div>

                    <div className="mt-6 pt-5 border-t border-subtle flex items-center justify-between">
                      <div>
                        <p className="text-[9px] text-stone-400 font-mono uppercase tracking-widest">Requisition Fare</p>
                        <p className="font-serif font-bold text-xl text-[#1A1A1A]">${flight.price}</p>
                      </div>

                      <button
                        onClick={() => setSelectedFlight(flight)}
                        className="bg-[#1A1A1A] hover:bg-black text-[#F8F7F4] font-bold font-mono text-[10px] uppercase tracking-widest px-4 py-2.5 rounded-none transition cursor-pointer border border-transparent hover:border-black"
                      >
                        Request Quote
                      </button>
                    </div>

                    {/* Policy indicator tags */}
                    {isPremiumClassWarning && (
                      <div className="absolute -top-1.5 -right-1.5 flex items-center bg-stone-900 border border-stone-700 text-stone-300 p-1 rounded-none shadow-xs" title="Policy Rule Warning: First Class choice triggers budget review.">
                        <ShieldAlert size={11} />
                      </div>
                    )}
                    {flight.co2Savings && (
                      <div className="mt-3 flex items-center gap-1.5 text-stone-600 font-mono text-[9px] uppercase tracking-wider bg-stone-50 border border-subtle w-full px-2.5 py-1 rounded-none">
                        <Sparkles size={10} strokeWidth={2.5} />
                        <span>{flight.co2Savings}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {filterType === 'hotel' && (
        <div className="mt-8 text-left">
          <h3 className="font-display font-medium text-xs text-stone-400 uppercase tracking-widest mb-4">
            Corporate Hotel Partners ({nights} Nights stay context)
          </h3>
          {filteredHotels.length === 0 ? (
            <div className="bg-white border border-subtle text-center py-10 rounded-none text-stone-400 text-xs font-mono uppercase tracking-wider">
              No hotels located matching query criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
              {filteredHotels.map((hotel) => {
                const overStandardPriceLimit = hotel.pricePerNight > 250;
                return (
                  <div
                    key={hotel.id}
                    className="bg-white border border-subtle rounded-none overflow-hidden hover:border-black transition-all duration-300 flex flex-col relative shadow-xs"
                  >
                    {/* Image frame */}
                    <div className="h-44 w-full relative bg-[#F8F7F4]">
                      <img
                        referrerPolicy="no-referrer"
                        src={hotel.image}
                        alt={hotel.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                        <span className="bg-white text-[#1A1A1A] border border-subtle text-[9px] font-mono px-2 py-0.5 rounded-none uppercase font-bold tracking-wider">
                          ★ {hotel.rating} ({hotel.reviewCount} reviews)
                        </span>
                      </div>
                      
                      <div className="absolute top-3 right-3">
                        {hotel.corporateDiscount && (
                          <span className="bg-[#1A1A1A] text-[#F8F7F4]/90 border border-stone-800 text-[9px] font-mono font-bold px-2 py-0.5 rounded-none uppercase tracking-widest">
                            Corp Offer
                          </span>
                        )}
                      </div>

                      {/* Overlay city strip */}
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 to-transparent p-4 text-white">
                        <p className="text-[9px] font-mono tracking-widest text-stone-300 uppercase">{hotel.city}</p>
                        <h4 className="font-serif font-bold text-sm leading-tight text-white mt-0.5">{hotel.name}</h4>
                      </div>
                    </div>

                    {/* Metadata body */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs text-stone-500 italic mb-3 leading-relaxed line-clamp-2">{hotel.description}</p>
                        <p className="text-[9px] font-mono font-bold text-stone-400 uppercase tracking-wider flex items-center gap-1 mb-4">
                          <Building2 size={11} />
                          {hotel.distanceToBusinessDistrict}
                        </p>

                        {/* Amenities pills */}
                        <div className="flex flex-wrap gap-1 mb-5">
                          {hotel.amenities.map((amenity, idx) => (
                            <span key={idx} className="bg-[#F8F7F4] border border-subtle px-2 py-0.5 rounded-none text-[8px] font-mono uppercase tracking-wider text-stone-600 font-bold">
                              {amenity}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Footer booking triggers */}
                      <div className="pt-4 border-t border-subtle flex items-center justify-between">
                        <div>
                          <p className="text-[9px] text-stone-400 font-mono">${hotel.pricePerNight} / night</p>
                          <p className="font-serif font-bold text-lg text-[#1A1A1A]">Total: ${hotel.pricePerNight * nights}</p>
                        </div>

                        <button
                          onClick={() => setSelectedHotel(hotel)}
                          className="bg-[#1A1A1A] hover:bg-black text-[#F8F7F4] font-bold font-mono text-[10px] uppercase tracking-widest px-4 py-2.5 rounded-none transition cursor-pointer border border-transparent hover:border-black"
                        >
                          Book Stay
                        </button>
                      </div>
                    </div>

                    {/* Policy warning indicator */}
                    {overStandardPriceLimit && (
                      <div className="absolute -top-1.5 -right-1.5 flex items-center bg-stone-900 border border-stone-700 text-stone-300 p-1 rounded-none shadow-xs" title="Policy Alert: night rate exceeds $250 limit (Requires rationale).">
                        <ShieldAlert size={11} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Booking Requisition Modal Form - Flights */}
      {selectedFlight && (
        <div className="fixed inset-0 bg-[#1A1A1A]/30 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white rounded-none w-full max-w-xl max-h-[95vh] sm:max-h-[90vh] flex flex-col shadow-xl overflow-hidden border border-subtle animate-fade-in text-left">
            <div className="bg-[#1A1A1A] text-[#F8F7F4] px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between border-b border-subtle shrink-0">
              <div>
                <h3 className="font-serif font-bold text-sm sm:text-base leading-snug">Secure Flight Allotment Request</h3>
                <p className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-stone-400 mt-1">Requisition: {selectedFlight.flightNumber} ({selectedFlight.airline})</p>
              </div>
              <button onClick={closeModals} className="text-stone-400 hover:text-white font-mono text-xs uppercase tracking-widest cursor-pointer p-1">[Close]</button>
            </div>

            <div className="overflow-y-auto flex-1">
              {bookingResponse ? (
              <div className="p-8 text-center space-y-5 bg-white">
                <div className="w-12 h-12 bg-stone-100 border border-subtle rounded-none flex items-center justify-center mx-auto text-[#1A1A1A]">
                  <CheckCircle2 size={24} />
                </div>
                <h4 className="font-serif font-bold text-lg text-[#1A1A1A]">Corporate Booking Requisition Filed</h4>
                <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed">
                  Your corporate review request for flight <strong className="text-[#1A1A1A] font-bold">{bookingResponse.flightDetails?.airline} {bookingResponse.flightDetails?.flightNumber}</strong> has been logged to the company ledger.
                </p>

                <div className="bg-[#F8F7F4] p-5 rounded-none border border-subtle text-left max-w-md mx-auto text-[10px] font-mono uppercase tracking-wider grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-stone-400 block mb-0.5 font-bold">Invoice Requisition ID</span>
                    <p className="font-bold text-[#1A1A1A]">{bookingResponse.id}</p>
                  </div>
                  <div>
                    <span className="text-stone-400 block mb-0.5 font-bold">Segment Price</span>
                    <p className="font-bold text-[#1A1A1A]">${bookingResponse.cost}</p>
                  </div>
                  <div>
                    <span className="text-stone-400 block mb-0.5 font-bold">Approval Route Status</span>
                    <p className="font-bold text-emerald-800">
                      ● {bookingResponse.status}
                    </p>
                  </div>
                  <div>
                    <span className="text-stone-400 block mb-0.5 font-bold">Traveler Profile</span>
                    <p className="font-bold text-[#1A1A1A] truncate">{bookingResponse.travelerName}</p>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={closeModals}
                    className="bg-black hover:bg-neutral-900 border border-transparent text-[#F8F7F4] px-6 py-3 rounded-none text-[11px] font-mono uppercase tracking-widest cursor-pointer font-bold"
                  >
                    Done & Return
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookFlight} className="p-6 space-y-4">
                <div className="bg-stone-50 border border-subtle p-4 rounded-none flex gap-3 text-xs leading-relaxed text-[#1A1A1A]">
                  <Sparkles size={14} className="shrink-0 text-stone-600 mt-0.5" />
                  <div>
                    <strong className="font-bold block font-serif text-sm">Corporate Budget Advisory</strong>
                    <p className="text-[11px] text-[#1A1A1A]/80 mt-1">
                      This flight costs <strong className="font-mono text-black">${selectedFlight.price}</strong>. {selectedFlight.segmentClass === 'First' ? '🚨 Booking in First Class triggers automated manager policy warning logs.' : '✓ Within standard corporate limits and rules.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-stone-400 block uppercase tracking-widest font-bold">Business Traveler Full Name</label>
                    <div className="relative">
                      <User size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type="text"
                        required
                        value={travelerName}
                        onChange={(e) => setTravelerName(e.target.value)}
                        className="w-full bg-[#F8F7F4] border border-subtle rounded-none pl-9 pr-3 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-black font-sans"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-stone-400 block uppercase tracking-widest font-bold">Corporate Email Address</label>
                    <div className="relative">
                      <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type="email"
                        required
                        value={travelerEmail}
                        onChange={(e) => setTravelerEmail(e.target.value)}
                        className="w-full bg-[#F8F7F4] border border-subtle rounded-none pl-9 pr-3 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-black font-sans"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-stone-400 block uppercase tracking-widest font-bold">Division / Department</label>
                    <div className="relative">
                      <Landmark size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full bg-[#F8F7F4] border border-subtle rounded-none pl-9 pr-3 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-black font-mono cursor-pointer"
                      >
                        <option value="Engineering">Engineering</option>
                        <option value="Sales">Sales & Accounts</option>
                        <option value="Marketing">Marketing</option>
                        <option value="Executive">Executive Leadership</option>
                        <option value="Finance">Finance & Operations</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-stone-400 block uppercase tracking-widest font-bold">Project Billing Code</label>
                    <div className="relative">
                      <Coins size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type="text"
                        required
                        value={billingCode}
                        onChange={(e) => setBillingCode(e.target.value)}
                        className="w-full bg-[#F8F7F4] border border-subtle rounded-none pl-9 pr-3 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-black font-sans"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[9px] font-mono text-stone-400 block uppercase tracking-widest font-bold">Departure Date</label>
                    <div className="relative">
                      <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type="date"
                        required
                        value={travelDate}
                        onChange={(e) => setTravelDate(e.target.value)}
                        className="w-full bg-[#F8F7F4] border border-subtle rounded-none pl-9 pr-3 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-black font-sans"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[9px] font-mono text-stone-400 block uppercase tracking-widest font-bold">Corporate Consulting Business Reason</label>
                    <textarea
                      required
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={2}
                      placeholder="e.g. Audit regional stake holding structures to ensure safe migrations."
                      className="w-full bg-[#F8F7F4] border border-subtle rounded-none p-3 text-xs text-[#1A1A1A] focus:outline-none focus:border-black font-sans leading-relaxed"
                    />
                  </div>
                </div>

                {currentUser?.isGuest && (
                  <div className="bg-amber-50 text-amber-950 p-4 text-[11px] font-sans leading-relaxed border border-amber-300 space-y-1 animate-fade-in my-3">
                    <span className="font-bold flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-amber-800">⚠️ Active Guest Checkout Sandbox Notice</span>
                    <span>Because you are in Guest Mode, this booking will be logged, but to access manager approvals and dynamic vouchers persistently, please sign in.</span>
                    {onAuthPrompt && (
                      <button
                        type="button"
                        onClick={onAuthPrompt}
                        className="text-amber-900 border-b border-dashed border-amber-900 font-bold hover:text-black hover:border-black cursor-pointer bg-transparent p-0 block pt-1 text-[10px] uppercase font-mono tracking-wider text-left"
                      >
                        Sign in / Register now
                      </button>
                    )}
                  </div>
                )}

                <div className="pt-4 border-t border-subtle flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeModals}
                    className="px-4 py-2 hover:bg-stone-50 text-stone-600 rounded-none text-[10px] font-mono uppercase tracking-widest cursor-pointer border border-subtle"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-black hover:bg-neutral-900 border border-transparent text-[#F8F7F4] px-6 py-2.5 rounded-none text-[10px] font-bold font-mono uppercase tracking-widest cursor-pointer flex items-center gap-1"
                  >
                    {submitting ? 'Booking...' : (
                      <>
                        <span>Validate and Save Book</span>
                        <ArrowRight size={11} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
            </div>
          </div>
        </div>
      )}

      {/* Booking Requisition Modal Form - Hotels */}
      {selectedHotel && (
        <div className="fixed inset-0 bg-[#1A1A1A]/30 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white rounded-none w-full max-w-xl max-h-[95vh] sm:max-h-[90vh] flex flex-col shadow-xl overflow-hidden border border-subtle animate-fade-in text-left">
            <div className="bg-[#1A1A1A] text-[#F8F7F4] px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between border-b border-subtle shrink-0">
              <div>
                <h3 className="font-serif font-bold text-sm sm:text-base leading-snug">Secure Bed & Lodging Requisition</h3>
                <p className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-stone-400 mt-1">Partner Stay: {selectedHotel.name} (${selectedHotel.pricePerNight} / night)</p>
              </div>
              <button onClick={closeModals} className="text-stone-400 hover:text-white font-mono text-xs uppercase tracking-widest cursor-pointer p-1">[Close]</button>
            </div>

            <div className="overflow-y-auto flex-1">
              {bookingResponse ? (
              <div className="p-8 text-center space-y-5 bg-white">
                <div className="w-12 h-12 bg-stone-105 border border-subtle rounded-none flex items-center justify-center mx-auto text-[#1A1A1A]">
                  <CheckCircle2 size={24} />
                </div>
                <h4 className="font-serif font-bold text-lg text-[#1A1A1A]">Partner Lodging Requisition Filed</h4>
                <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed">
                  Your corporate allocation for <strong className="text-[#1A1A1A] font-bold">{bookingResponse.hotelDetails?.name}</strong> has been logged inside our auditing system.
                </p>

                <div className="bg-[#F8F7F4] p-5 rounded-none border border-subtle text-left max-w-md mx-auto text-[10px] font-mono uppercase tracking-wider grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-stone-400 block mb-0.5 font-bold">Invoice Requisition ID</span>
                    <p className="font-bold text-[#1A1A1A]">{bookingResponse.id}</p>
                  </div>
                  <div>
                    <span className="text-stone-400 block mb-0.5 font-bold">Est. Nights Stay</span>
                    <p className="font-bold text-[#1A1A1A]">{nights} night(s)</p>
                  </div>
                  <div>
                    <span className="text-stone-400 block mb-0.5 font-bold">Total Budget Impact</span>
                    <p className="font-bold text-[#1A1A1A]">${bookingResponse.cost}</p>
                  </div>
                  <div>
                    <span className="text-stone-400 block mb-0.5 font-bold">Compliance Status</span>
                    <p className="font-bold text-emerald-800">
                      ● {bookingResponse.status}
                    </p>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={closeModals}
                    className="bg-black hover:bg-neutral-900 border border-transparent text-[#F8F7F4] px-6 py-3 rounded-none text-[11px] font-mono uppercase tracking-widest cursor-pointer font-bold"
                  >
                    Done & Return
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookHotel} className="p-6 space-y-4">
                <div className="bg-stone-50 border border-subtle p-4 rounded-none flex gap-3 text-xs leading-relaxed text-[#1A1A1A]">
                  <Sparkles size={14} className="shrink-0 text-stone-600 mt-0.5" />
                  <div>
                    <strong className="font-bold block font-serif text-sm">Hotel Policy Auditing</strong>
                    <p className="text-[11px] text-[#1A1A1A]/80 mt-1">
                      Booking <strong className="text-black font-semibold">{nights} nights</strong> at this partner property impacts the budget with <strong className="font-mono text-black">${selectedHotel.pricePerNight * nights}</strong>. {selectedHotel.pricePerNight > 250 ? `⚠️ Exceeds the standard night budget allocation threshold ($250). Requires corporate justification.` : `✓ Rate compliant ($${selectedHotel.pricePerNight}/night).`}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-stone-400 block uppercase tracking-widest font-bold">Business Traveler Full Name</label>
                    <div className="relative">
                      <User size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type="text"
                        required
                        value={travelerName}
                        onChange={(e) => setTravelerName(e.target.value)}
                        className="w-full bg-[#F8F7F4] border border-subtle rounded-none pl-9 pr-3 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-black font-sans"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-stone-400 block uppercase tracking-widest font-bold">Corporate Email Address</label>
                    <div className="relative">
                      <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type="email"
                        required
                        value={travelerEmail}
                        onChange={(e) => setTravelerEmail(e.target.value)}
                        className="w-full bg-[#F8F7F4] border border-subtle rounded-none pl-9 pr-3 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-black font-sans"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-stone-400 block uppercase tracking-widest font-bold">Division / Department</label>
                    <div className="relative">
                      <Landmark size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full bg-[#F8F7F4] border border-subtle rounded-none pl-9 pr-3 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-black font-mono cursor-pointer"
                      >
                        <option value="Engineering">Engineering</option>
                        <option value="Sales">Sales & Accounts</option>
                        <option value="Marketing">Marketing</option>
                        <option value="Executive">Executive Leadership</option>
                        <option value="Finance">Finance & Operations</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-stone-400 block uppercase tracking-widest font-bold">Project Billing Code</label>
                    <div className="relative">
                      <Coins size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type="text"
                        required
                        value={billingCode}
                        onChange={(e) => setBillingCode(e.target.value)}
                        className="w-full bg-[#F8F7F4] border border-subtle rounded-none pl-9 pr-3 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-black font-sans"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-stone-400 block uppercase tracking-widest font-bold">Estimated Arrival Date</label>
                    <div className="relative">
                      <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type="date"
                        required
                        value={travelDate}
                        onChange={(e) => setTravelDate(e.target.value)}
                        className="w-full bg-[#F8F7F4] border border-subtle rounded-none pl-9 pr-3 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-black font-sans"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-stone-400 block uppercase tracking-widest font-bold">Duration of Stay (Nights)</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={30}
                      value={nights}
                      onChange={(e) => setNights(Number(e.target.value))}
                      className="w-full bg-[#F8F7F4] border border-subtle rounded-none px-4 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-black font-mono"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[9px] font-mono text-stone-400 block uppercase tracking-widest font-bold">Strategic Objective / Business Purpose</label>
                    <textarea
                      required
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={2}
                      placeholder="e.g. Conduct intensive cloud optimization sync sessions with vendor experts."
                      className="w-full bg-[#F8F7F4] border border-subtle rounded-none p-3 text-xs text-[#1A1A1A] focus:outline-none focus:border-black font-sans leading-relaxed"
                    />
                  </div>
                </div>

                {currentUser?.isGuest && (
                  <div className="bg-amber-50 text-amber-950 p-4 text-[11px] font-sans leading-relaxed border border-amber-300 space-y-1 animate-fade-in my-3">
                    <span className="font-bold flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-amber-800">⚠️ Active Guest Checkout Sandbox Notice</span>
                    <span>Because you are in Guest Mode, this booking will be logged, but to access manager approvals and dynamic vouchers persistently, please sign in.</span>
                    {onAuthPrompt && (
                      <button
                        type="button"
                        onClick={onAuthPrompt}
                        className="text-amber-900 border-b border-dashed border-amber-900 font-bold hover:text-black hover:border-black cursor-pointer bg-transparent p-0 block pt-1 text-[10px] uppercase font-mono tracking-wider text-left"
                      >
                        Sign in / Register now
                      </button>
                    )}
                  </div>
                )}

                <div className="pt-4 border-t border-subtle flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeModals}
                    className="px-4 py-2 hover:bg-stone-50 text-stone-600 rounded-none text-[10px] font-mono uppercase tracking-widest cursor-pointer border border-subtle"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-black hover:bg-neutral-900 border border-transparent text-[#F8F7F4] px-6 py-2.5 rounded-none text-[10px] font-bold font-mono uppercase tracking-widest cursor-pointer flex items-center gap-1"
                  >
                    {submitting ? 'Booking...' : (
                      <>
                        <span>Validate and Request Stay</span>
                        <ArrowRight size={11} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
