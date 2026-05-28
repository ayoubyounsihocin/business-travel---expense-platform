import React, { useState, useEffect } from 'react';
import { Plane, Building, BarChart3, Bot, UserCheck, RefreshCw, Luggage, Database, ArrowUpRight, HelpCircle } from 'lucide-react';

import { Flight, Hotel, Booking } from './types';
import BookingList from './components/BookingList';
import ManagerDashboard from './components/ManagerDashboard';
import MyBookingsHistory from './components/MyBookingsHistory';
import TravelAdvisor from './components/TravelAdvisor';
import { db } from './firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { flightsData, hotelsData, mockBookings } from './mockData';

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(() => {
    const saved = localStorage.getItem('portfolio_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return {
      uid: 'portfolio-demo-user',
      email: 'alex.mercer@corporate.com',
      name: 'Alex Mercer',
      department: 'Executive Operations',
      role: 'manager'
    };
  });
  const [currentRole, setCurrentRole] = useState<'traveler' | 'manager'>('traveler');
  
  // Traveler specific subtabs
  const [travelerTab, setTravelerTab] = useState<'browse' | 'vouchers' | 'consult'>('browse');

  // Reload profile state and save locally
  const reloadUserProfile = (updatedUser?: any) => {
    if (updatedUser) {
      const newUser = { ...currentUser, ...updatedUser };
      setCurrentUser(newUser);
      localStorage.setItem('portfolio_user', JSON.stringify(newUser));
    }
  };

  // Core Data States
  const [flights, setFlights] = useState<Flight[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('portfolio_bookings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return [];
  });
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // States controlled by filtering
  const [filterType, setFilterType] = useState<'flight' | 'hotel' | 'all'>('all');
  const [filterCity, setFilterCity] = useState<string>('');

  useEffect(() => {
    // Real-time synchronised ledger database listener from Firestore with client-side fallback
    let unsubscribeBookings = () => {};
    try {
      unsubscribeBookings = onSnapshot(collection(db, 'bookings'), (snapshot) => {
        const bookList: Booking[] = [];
        snapshot.forEach((doc) => {
          bookList.push(doc.data() as Booking);
        });
        if (bookList.length > 0) {
          bookList.sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime());
          setBookings(bookList);
          localStorage.setItem('portfolio_bookings', JSON.stringify(bookList));
        }
      }, (error) => {
        console.warn("Firestore snapshot failed, relying on localStorage ledger:", error);
        const saved = localStorage.getItem('portfolio_bookings');
        if (saved) {
          try {
            setBookings(JSON.parse(saved));
          } catch (e) {}
        } else {
          setBookings(mockBookings);
          localStorage.setItem('portfolio_bookings', JSON.stringify(mockBookings));
        }
      });
    } catch (e) {
      console.warn("Firestore subscription failed, relying on localStorage ledger:", e);
      const saved = localStorage.getItem('portfolio_bookings');
      if (saved) {
        try {
          setBookings(JSON.parse(saved));
        } catch (err) {}
      } else {
        setBookings(mockBookings);
        localStorage.setItem('portfolio_bookings', JSON.stringify(mockBookings));
      }
    }

    setLoading(false);

    return () => {
      unsubscribeBookings();
    };
  }, []);

  // Fetch initial collections with high-fidelity local static fallback
  const fetchInventories = async (showRefresher = false) => {
    if (showRefresher) setRefreshing(true);
    try {
      const invRes = await fetch('/api/inventory');
      if (invRes.ok) {
        const invData = await invRes.json();
        setFlights(invData.flights || []);
        setHotels(invData.hotels || []);
      } else {
        throw new Error("Invalid remote response");
      }
    } catch (error) {
      console.warn("Running in sandbox/offline or server is inactive. Loading premium static inventory catalogs:", error);
      setFlights(flightsData);
      setHotels(hotelsData);
    } finally {
      if (showRefresher) {
        setTimeout(() => setRefreshing(false), 400);
      } else {
        setRefreshing(false);
      }
    }
  };

  useEffect(() => {
    fetchInventories();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] text-[#1A1A1A] flex flex-col items-center justify-center gap-3 font-sans selection:bg-black selection:text-[#F8F7F4]">
        <RefreshCw size={28} className="animate-spin text-stone-500" />
        <p className="text-xs font-mono uppercase tracking-widest">Synchronizing corporate ledger journals...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1A1A1A] flex flex-col font-sans selection:bg-black selection:text-[#F8F7F4]">
      
      {/* Primary Header Segment */}
      <header className="bg-[#F8F7F4] border-b border-subtle sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-0 sm:h-20 flex flex-col md:flex-row gap-3 md:gap-0 md:items-center justify-between">
          
          {/* Brand Identity */}
          <div className="flex items-center gap-3 sm:gap-4 justify-between md:justify-start w-full md:w-auto">
            <span className="font-display text-xl sm:text-2xl font-bold tracking-tighter uppercase text-[#1A1A1A]">Garde Travel</span>
            <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.2em] text-stone-500 border border-subtle px-2 py-0.5 sm:px-2.5 sm:py-0.5 rounded-none">Corporate Hub</span>
          </div>

          {/* Portal Switch Controls & User status */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 justify-between md:justify-end w-full md:w-auto">
            
            {/* Quick Refresh Button */}
            <button
              onClick={() => fetchInventories(true)}
              disabled={refreshing}
              title="Refresh inventories"
              className="p-2 border border-subtle text-stone-500 hover:text-black hover:bg-stone-100 rounded-none transition cursor-pointer shrink-0 h-[38px] w-[38px] flex items-center justify-center bg-white"
            >
              <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
            </button>

            {/* Traveler / Manager toggle */}
            <div className="flex bg-stone-100 p-0.5 rounded-none border border-subtle flex-1 sm:flex-initial justify-center h-[38px] items-center">
              <button
                onClick={() => setCurrentRole('traveler')}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-2.5 sm:px-4 h-full text-[10px] sm:text-[11px] uppercase tracking-wider font-bold transition shrink-0 cursor-pointer rounded-none ${
                  currentRole === 'traveler'
                    ? 'bg-black text-[#F8F7F4]'
                    : 'text-stone-500 hover:text-black'
                }`}
              >
                <Database size={11} />
                <span>Traveler</span>
              </button>
              
              {/* Show Manager Option if role matches or as global option for demo profile */}
              <button
                onClick={() => setCurrentRole('manager')}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-2.5 sm:px-4 h-full text-[10px] sm:text-[11px] uppercase tracking-wider font-bold transition shrink-0 cursor-pointer rounded-none relative ${
                  currentRole === 'manager'
                    ? 'bg-black text-[#F8F7F4]'
                    : 'text-stone-500 hover:text-black'
                }`}
              >
                <BarChart3 size={11} />
                <span>Manager</span>
                {bookings.filter(b => b.status === 'Pending').length > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce absolute top-1 right-1"></span>
                )}
              </button>
            </div>

            {/* Integrated Member Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-2.5 px-3 bg-white border border-subtle h-[38px] rounded-none shadow-2xs">
                <div className="flex flex-col text-left justify-center">
                  <span className="text-[10px] font-bold text-[#1A1A1A] leading-tight flex items-center gap-1">
                    <UserCheck size={10} className="text-stone-500 shrink-0" />
                    <span className="truncate max-w-[85px] sm:max-w-[120px]">{currentUser.name}</span>
                  </span>
                  <span className="text-[8px] font-mono text-stone-400 tracking-wider leading-none uppercase mt-0.5 truncate max-w-[85px] sm:max-w-[120px]">
                    {currentUser.department}
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8">
        
        {currentRole === 'traveler' ? (
          /* Traveler Workspace */
          <div className="space-y-8">
            
            {/* Top corporate welcome banner */}
            <div className="bg-white border border-subtle p-5 sm:p-8 md:p-12 relative overflow-hidden flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="relative z-10 max-w-xl space-y-4">
                <div className="inline-block px-3 py-1 border border-subtle text-[10px] font-mono uppercase tracking-[0.2em] font-bold text-stone-500">
                  Secure Identity Session // Profile: {currentUser.name}
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-6.5xl font-display tracking-tight leading-[0.9] text-[#1A1A1A]">
                  The Future of <span className="italic">Business</span> Mobility
                </h2>
                <p className="text-stone-500 text-xs md:text-sm leading-relaxed font-light font-sans max-w-md">
                  Welcome back, <strong>{currentUser.name}</strong>. Search and book real flights or partner hotels, check policy guidelines, or inspect your vouchers ledger history.
                </p>
              </div>
              <div className="text-left shrink-0 border-l border-subtle pl-6 md:h-16 flex flex-col justify-end">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#1A1A1A]/40 font-bold mb-1">Fiscal Status</p>
                <p className="font-display italic text-2xl text-emerald-700 font-bold">Audit Compliant</p>
              </div>
            </div>

            {/* Traveler Center (Stretches to spans 12 for exquisite screen presence) */}
            <div className="space-y-6">
              
              {/* Tab switches for Browse Catalog vs History */}
              <div className="flex items-center justify-between border-b border-subtle pb-3">
                <div className="flex flex-wrap gap-4 sm:gap-8">
                  <button
                    onClick={() => setTravelerTab('browse')}
                    className={`pb-2 text-[11px] uppercase tracking-[0.2em] font-semibold transition relative cursor-pointer ${
                      travelerTab === 'browse' ? 'text-black border-b border-black font-bold' : 'text-stone-400 hover:text-[#1A1A1A]'
                    }`}
                  >
                    Browse Travel Catalog
                  </button>
                  <button
                    onClick={() => setTravelerTab('vouchers')}
                    className={`pb-2 text-[11px] uppercase tracking-[0.2em] font-semibold transition relative cursor-pointer flex items-center gap-1.5 ${
                      travelerTab === 'vouchers' ? 'text-black border-b border-black font-bold' : 'text-stone-400 hover:text-[#1A1A1A]'
                    }`}
                  >
                    <span>My Invoices & Vouchers</span>
                    {bookings.filter(b => b.travelerEmail === currentUser.email).length > 0 && (
                      <span className="bg-black text-white text-[9px] font-bold px-1.5 py-0.5 font-mono">
                        {bookings.filter(b => b.travelerEmail === currentUser.email).length}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => setTravelerTab('consult')}
                    className={`pb-2 text-[11px] uppercase tracking-[0.2em] font-semibold transition relative cursor-pointer flex items-center gap-1.5 ${
                      travelerTab === 'consult' ? 'text-black border-b border-black font-bold' : 'text-stone-400 hover:text-[#1A1A1A]'
                    }`}
                  >
                    <span>Consult AI & Sandbox Tools</span>
                    <span className="bg-emerald-100 text-stone-800 text-[8px] font-bold px-1.5 py-0.5 font-mono uppercase animate-pulse">
                      Live
                    </span>
                  </button>
                </div>

                {/* Clear local filters indicator query details */}
                {filterCity && (
                  <div className="bg-stone-100 border border-subtle rounded-none px-3 py-1 flex items-center gap-2 text-xs text-stone-800 animate-fade-in font-mono">
                    <span>SELECTION: <strong>{filterCity.toUpperCase()}</strong></span>
                    <button
                      onClick={() => setFilterCity('')}
                      className="hover:text-red-600 text-[10px] font-bold underline cursor-pointer"
                    >
                      RESET
                    </button>
                  </div>
                )}
              </div>

              {/* Tab Contents */}
              {travelerTab === 'browse' ? (
                <BookingList
                  flights={flights}
                  hotels={hotels}
                  onBookingSuccess={() => fetchInventories(true)}
                  filterType={filterType}
                  filterCity={filterCity}
                  setFilterType={setFilterType}
                  setFilterCity={setFilterCity}
                  currentUser={currentUser}
                  onAuthPrompt={() => {}}
                />
              ) : travelerTab === 'vouchers' ? (
                <MyBookingsHistory
                  bookings={bookings}
                  currentUser={currentUser}
                  onAuthPrompt={() => {}}
                />
              ) : (
                <TravelAdvisor currentUser={currentUser} onProfileUpdate={reloadUserProfile} />
              )}

            </div>

          </div>
        ) : (
          /* Manager Oversight Dashboard Screen */
          <div className="space-y-8 animate-fade-in">
            {/* Header metadata layout */}
            <div className="flex items-center justify-between border-b border-subtle pb-4">
              <div>
                <h2 className="text-3xl font-display font-medium text-[#1A1A1A] tracking-tight flex items-center gap-3 leading-none">
                  <span>Corporate Travel & Expense Review Office</span>
                  <span className="text-[10px] uppercase tracking-[0.15em] font-mono bg-stone-100 text-stone-700 border border-subtle px-2.5 py-0.5 rounded-none font-bold">● Manager Suite</span>
                </h2>
                <p className="text-xs text-stone-500 mt-2 font-sans font-light">Real-time budgetary oversight, policy validation dashboards, and reimbursement control systems.</p>
              </div>
            </div>

            {/* The Dashboard */}
            <ManagerDashboard
              bookings={bookings}
              onActionComplete={() => {}}
            />
          </div>
        )}

      </main>

      {/* Styled Footer */}
      <footer className="bg-white border-t border-subtle py-8 mt-12">
         <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between text-[10px] text-stone-400 font-mono gap-4 uppercase tracking-wider">
          <p>© 2026 Garde Travel Consulting. All rights reserved.</p>
          <div className="flex gap-4 animate-pulse">
            <span className="text-[9px] bg-stone-100 border border-subtle px-2 py-0.5 text-stone-500 font-bold">PORTFOLIO DEMO MODE</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
