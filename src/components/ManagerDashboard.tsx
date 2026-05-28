import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, CheckCircle, XCircle, Landmark, AlertCircle, FileText, BadgePercent, Coins, PieChart, Sparkles, TrendingUp, RefreshCw, Calendar } from 'lucide-react';
import { Booking } from '../types';

interface ManagerDashboardProps {
  bookings: Booking[];
  onActionComplete: () => void;
}

export default function ManagerDashboard({ bookings, onActionComplete }: ManagerDashboardProps) {
  const [loadingActionId, setLoadingActionId] = useState<string | null>(null);
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('All');

  // Hardcoded Q2 Total corporate travel budget
  const corporateBudget = 150000;

  // Compute live statistics based on server state changes
  const activeBookings = bookings.filter(b => b.status !== 'Rejected');
  
  const totalSpend = activeBookings.reduce((sum, b) => sum + b.cost, 0);
  const pendingAmount = bookings.filter(b => b.status === 'Pending').reduce((sum, b) => sum + b.cost, 0);
  const approvedSpend = bookings.filter(b => b.status === 'Approved').reduce((sum, b) => sum + b.cost, 0);

  const budgetUsagePercent = Math.min(Math.round((totalSpend / corporateBudget) * 100), 100);

  // Divide spend category logic
  const flightsSpend = activeBookings.filter(b => b.bookingType === 'flight').reduce((sum, b) => sum + b.cost, 0);
  const hotelsSpend = activeBookings.filter(b => b.bookingType === 'hotel').reduce((sum, b) => sum + b.cost, 0);
  
  const flightSharePercent = totalSpend > 0 ? Math.round((flightsSpend / totalSpend) * 100) : 50;
  const hotelSharePercent = totalSpend > 0 ? Math.round((hotelsSpend / totalSpend) * 100) : 50;

  // Department-wise spend calculations
  const departments = ['Engineering', 'Sales', 'Marketing', 'Executive', 'Finance'];
  const departmentBreakdown = departments.map(dept => {
    const deptSpend = activeBookings
      .filter(b => b.department.toLowerCase() === dept.toLowerCase())
      .reduce((sum, b) => sum + b.cost, 0);
    
    return {
      name: dept,
      spend: deptSpend,
      percent: totalSpend > 0 ? Math.round((deptSpend / totalSpend) * 100) : 0
    };
  });

  // Handle action approvals or rejections in real-time in Firestore
  const handleApprove = async (id: string) => {
    setLoadingActionId(id);
    try {
      const { doc, updateDoc } = await import('firebase/firestore');
      const { db } = await import('../firebase');
      const docRef = doc(db, 'bookings', id);
      await updateDoc(docRef, { status: 'Approved' });
      onActionComplete();
    } catch (err) {
      console.warn("Firestore approval failed, fallback to local storage:", err);
      const booked = localStorage.getItem('portfolio_bookings');
      if (booked) {
        try {
          const parsed = JSON.parse(booked);
          const idx = parsed.findIndex((b: any) => b.id === id);
          if (idx !== -1) {
            parsed[idx].status = 'Approved';
            localStorage.setItem('portfolio_bookings', JSON.stringify(parsed));
            window.dispatchEvent(new CustomEvent('portfolio-bookings-changed'));
          }
        } catch (e) {
          console.error("Local storage update failure:", e);
        }
      }
      onActionComplete();
    } finally {
      setLoadingActionId(null);
    }
  };

  const handleReject = async (id: string) => {
    setLoadingActionId(id);
    try {
      const { doc, updateDoc } = await import('firebase/firestore');
      const { db } = await import('../firebase');
      const docRef = doc(db, 'bookings', id);
      await updateDoc(docRef, { status: 'Rejected' });
      onActionComplete();
    } catch (err) {
      console.warn("Firestore rejection failed, fallback to local storage:", err);
      const booked = localStorage.getItem('portfolio_bookings');
      if (booked) {
        try {
          const parsed = JSON.parse(booked);
          const idx = parsed.findIndex((b: any) => b.id === id);
          if (idx !== -1) {
            parsed[idx].status = 'Rejected';
            localStorage.setItem('portfolio_bookings', JSON.stringify(parsed));
            window.dispatchEvent(new CustomEvent('portfolio-bookings-changed'));
          }
        } catch (e) {
          console.error("Local storage update failure:", e);
        }
      }
      onActionComplete();
    } finally {
      setLoadingActionId(null);
    }
  };

  // Filter ledger list
  const filteredBookingsList = bookings.filter(b => {
    if (selectedDeptFilter === 'All') return true;
    return b.department.toLowerCase() === selectedDeptFilter.toLowerCase();
  });

  return (
    <div id="manager-realtime-dashboard" className="space-y-6">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Corporate Travel Spend */}
        <div className="bg-white border border-subtle rounded-none p-5 shadow-2xs relative overflow-hidden flex flex-col justify-between text-left">
          <div>
            <span className="text-[9px] font-mono font-bold uppercase text-stone-400 tracking-widest">Total Active Spend</span>
            <p className="font-serif font-bold text-3xl text-[#1A1A1A] mt-1.5">${totalSpend.toLocaleString()}</p>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[9px] text-stone-500 font-mono uppercase tracking-wider">
            <TrendingUp size={11} />
            <span>Real-time Sync Active</span>
          </div>
          <div className="absolute right-4 top-5 p-1 bg-[#F8F7F4] border border-subtle rounded-none text-stone-500">
            <Coins size={14} />
          </div>
        </div>

        {/* Corporate Q2 Allotted Budget */}
        <div className="bg-white border border-subtle rounded-none p-5 shadow-2xs flex flex-col justify-between text-left">
          <div>
            <span className="text-[9px] font-mono font-bold uppercase text-stone-400 tracking-widest block">Corporate Q2 Budget</span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <p className="font-serif font-bold text-3xl text-[#1A1A1A]">${corporateBudget.toLocaleString()}</p>
              <span className="text-[9px] text-stone-400 font-mono uppercase tracking-wider">Limit</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-[9px] text-stone-500 font-mono mb-1.5 uppercase tracking-wider">
              <span>Used: {budgetUsagePercent}%</span>
              <span>Available: ${Math.max(0, corporateBudget - totalSpend).toLocaleString()}</span>
            </div>
            <div className="w-full h-1 bg-stone-100 rounded-none overflow-hidden">
              <div
                className="h-full bg-black rounded-none transition-all duration-500"
                style={{ width: `${budgetUsagePercent}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Pending Ledger Audits */}
        <div className="bg-white border border-subtle rounded-none p-5 shadow-2xs relative overflow-hidden flex flex-col justify-between text-left font-sans">
          <div>
            <span className="text-[9px] font-mono font-bold uppercase text-stone-400 tracking-widest">Pending Ledger Audits</span>
            <p className="font-serif font-bold text-3xl text-[#1A1A1A] mt-1.5">
              {bookings.filter(b => b.status === 'Pending').length} <span className="text-xs text-stone-400 font-mono font-medium lowercase">unresolved</span>
            </p>
          </div>
          <p className="text-[10px] text-stone-500 mt-4 font-mono uppercase tracking-wider">
            Pending sum: <strong className="text-black">${pendingAmount.toLocaleString()}</strong>
          </p>
          <div className="absolute right-4 top-5 p-1 bg-[#F8F7F4] border border-subtle rounded-none text-stone-500">
            <ShieldAlert size={14} />
          </div>
        </div>

        {/* Company Compliance Health */}
        <div className="bg-white border border-subtle rounded-none p-5 shadow-2xs relative overflow-hidden flex flex-col justify-between text-left">
          <div>
            <span className="text-[9px] font-mono font-bold uppercase text-stone-400 tracking-widest">Travel Compliance Health</span>
            <p className="font-serif font-bold text-3xl text-stone-900 mt-1.5">
              {bookings.length > 0 ? Math.round(((bookings.filter(b => b.policyViolations.length === 0).length) / bookings.length) * 100) : 100}%
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1 bg-[#F8F7F4] border border-subtle text-stone-700 px-2.5 py-1 rounded-none text-[9px] font-mono uppercase tracking-widest w-fit">
            <Sparkles size={10} />
            <span>90% Target Reached</span>
          </div>
          <div className="absolute right-4 top-5 p-1 bg-[#F8F7F4] border border-subtle rounded-none text-stone-500">
            <ShieldCheck size={14} />
          </div>
        </div>
      </div>

      {/* Analytical Bento Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
        
        {/* Cost Division Category Share */}
        <div className="bg-white border border-subtle rounded-none p-6 shadow-2xs lg:col-span-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-subtle">
              <h3 className="font-mono font-bold text-[10px] text-[#1A1A1A] tracking-widest uppercase">Lodging vs Flight share</h3>
              <PieChart size={13} className="text-stone-400" />
            </div>

            <div className="space-y-4">
              {/* Flights segment */}
              <div>
                <div className="flex justify-between text-xs mb-1.5 font-sans">
                  <span className="text-stone-600 font-light italic">Flights spend allocation</span>
                  <span className="font-mono font-bold text-stone-800">${flightsSpend.toLocaleString()} ({flightSharePercent}%)</span>
                </div>
                <div className="w-full h-1.5 bg-stone-100 rounded-none overflow-hidden">
                  <div className="h-full bg-[#1A1A1A] rounded-none" style={{ width: `${flightSharePercent}%` }}></div>
                </div>
              </div>

              {/* Hotels segment */}
              <div>
                <div className="flex justify-between text-xs mb-1.5 font-sans">
                  <span className="text-stone-600 font-light italic">Partner hotels allocation</span>
                  <span className="font-mono font-bold text-stone-800">${hotelsSpend.toLocaleString()} ({hotelSharePercent}%)</span>
                </div>
                <div className="w-full h-1.5 bg-stone-100 rounded-none overflow-hidden">
                  <div className="h-full bg-stone-400 rounded-none" style={{ width: `${hotelSharePercent}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-subtle text-[9px] text-stone-400 font-mono uppercase tracking-wider mt-5 leading-normal">
            Category percentages exclude bookings currently rejected or in review state.
          </div>
        </div>

        {/* Dynamic Department Spend bars */}
        <div className="bg-white border border-subtle rounded-none p-6 shadow-2xs lg:col-span-8">
          <h3 className="font-mono font-bold text-[10px] text-[#1A1A1A] tracking-widest uppercase mb-4 pb-2 border-b border-subtle">Requisition Spend by Department</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {departmentBreakdown.map((dept, idx) => (
              <div key={idx} className="bg-[#F8F7F4] border border-subtle p-4 rounded-none flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-serif font-bold text-[#1A1A1A]">{dept.name} Division</span>
                    <span className="text-[10px] font-mono text-stone-500 bg-white border border-subtle px-1.5 uppercase">{dept.percent}% Share</span>
                  </div>
                  <p className="font-mono font-bold text-lg text-black">${dept.spend.toLocaleString()}</p>
                </div>
                
                <div className="w-full h-1 bg-stone-200 rounded-none overflow-hidden mt-3">
                  <div className="h-full bg-[#1A1A1A] rounded-none z-10" style={{ width: `${dept.percent}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Real-time Ledger */}
      <div className="bg-white border border-subtle rounded-none p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-3 border-b border-subtle text-left">
          <div>
            <h3 className="font-serif font-bold text-base text-[#1A1A1A] leading-snug">Corporate Travel Ledger</h3>
            <p className="text-[11px] text-stone-500 font-sans mt-0.5">Live booking feeds and automated policy alignment controls.</p>
          </div>

          {/* Department Ledger Filter */}
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-[#1A1A1A] font-bold font-mono uppercase tracking-widest">Division:</span>
            <div className="flex bg-white border border-subtle divide-x divide-stone-200">
              {['All', 'Engineering', 'Sales', 'Marketing', 'Executive'].map(dept => (
                <button
                  key={dept}
                  onClick={() => setSelectedDeptFilter(dept)}
                  className={`px-3 py-1 text-[10px] font-mono uppercase tracking-widest transition cursor-pointer font-medium ${
                    selectedDeptFilter === dept ? 'bg-[#1A1A1A] text-[#F8F7F4]' : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Ledger list */}
        {filteredBookingsList.length === 0 ? (
          <div className="text-center py-12 bg-white border border-dashed border-subtle text-stone-400 text-xs font-mono uppercase tracking-wider rounded-none">
            No booked records meet specified filter settings.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookingsList.map((booking) => {
              const hasViolations = booking.policyViolations && booking.policyViolations.length > 0;
              const isPending = booking.status === 'Pending';
              
              return (
                <div
                  key={booking.id}
                  className={`border rounded-none p-5 transition-all duration-205 animate-fade-in ${
                    booking.status === 'Approved' ? 'border-subtle bg-stone-50/40' :
                    booking.status === 'Rejected' ? 'border-subtle bg-stone-100 opacity-75' :
                    'border-subtle bg-white'
                  }`}
                >
                  {/* Row 1: Metas */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-subtle/40 overflow-hidden text-left">
                    <div className="flex items-center gap-2.5">
                      <span className="bg-[#F8F7F4] text-[#1A1A1A] text-[9px] font-mono font-bold px-2 py-0.5 border border-subtle rounded-none">
                        {booking.id}
                      </span>
                      <div className="flex items-center gap-1.5 text-xs text-stone-600">
                        <span className="font-bold text-[#1A1A1A] font-serif">{booking.travelerName}</span>
                        <span>•</span>
                        <span className="font-mono text-stone-400 text-[9px]">{booking.travelerEmail}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[9px] uppercase font-mono font-bold px-2 py-0.5 border rounded-none tracking-widest ${
                        booking.status === 'Approved' ? 'bg-[#F8F7F4] text-black border-subtle' :
                        booking.status === 'Rejected' ? 'bg-stone-200 text-stone-600 border-stone-300' :
                        'bg-amber-50 text-amber-800 border-amber-200 animate-pulse'
                      }`}>
                        {booking.status}
                      </span>
                      <span className="text-[9px] text-stone-400 font-mono uppercase tracking-wider">
                        Issued: {new Date(booking.bookingDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>

                  {/* Row 2: Content details */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-4">
                    <div className="md:col-span-8 space-y-2 text-left">
                      <p className="text-xs font-serif font-bold text-[#1A1A1A]">
                        Requested Category: {booking.bookingType === 'flight' ? 'Flight' : 'Hotel Booking'}{' '}
                        <span className="text-stone-600 font-sans italic font-normal">
                          ({booking.bookingType === 'flight'
                            ? `${booking.flightDetails?.airline} (${booking.flightDetails?.flightNumber}) — ${booking.flightDetails?.departureCity} to ${booking.flightDetails?.arrivalCity}`
                            : `${booking.hotelDetails?.name} in ${booking.hotelDetails?.city}`})
                        </span>
                      </p>

                      <div className="text-xs text-[#1A1A1A] bg-[#F8F7F4] p-4 rounded-none border border-subtle leading-relaxed font-sans">
                        <p className="text-[11px]"><strong className="font-bold text-[#1A1A1A] font-serif">Travel Objective:</strong> {booking.reason}</p>
                        <div className="flex flex-wrap gap-4 mt-3 pt-2.5 border-t border-stone-250/20 text-[9px] font-mono text-stone-400 uppercase tracking-widest font-bold">
                          <span className="text-stone-600 font-extrabold">DEPT: {booking.department}</span>
                          <span>BILLING: {booking.billingCode}</span>
                          <span>DATE: {booking.travelDate}</span>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-4 flex flex-col justify-between items-end gap-3 text-right">
                      {/* Price indicator */}
                      <div>
                        <p className="text-[9px] text-stone-400 font-mono uppercase tracking-widest font-bold">Requisition Cost</p>
                        <p className="font-serif font-bold text-2xl text-black mt-0.5">${booking.cost}</p>
                      </div>

                      {/* Approval panel */}
                      {isPending && (
                        <div className="flex items-center gap-2">
                          <button
                            disabled={loadingActionId === booking.id}
                            onClick={() => handleReject(booking.id)}
                            className="px-3 py-1.5 border border-subtle text-stone-600 hover:bg-stone-50 rounded-none text-[9px] font-mono uppercase tracking-widest font-bold cursor-pointer"
                          >
                            Reject
                          </button>
                          <button
                            disabled={loadingActionId === booking.id}
                            onClick={() => handleApprove(booking.id)}
                            className="bg-[#1A1A1A] hover:bg-black text-[#F8F7F4] px-4 py-1.5 rounded-none text-[9px] font-mono uppercase tracking-widest font-bold cursor-pointer flex items-center gap-1 border border-transparent"
                          >
                            <CheckCircle size={10} />
                            <span>Approve</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Row 3: Violations Alert if exists */}
                  {hasViolations && (
                    <div className="mt-4 p-4 bg-stone-50 border border-subtle rounded-none flex gap-2.5 text-xs text-[#1A1A1A]">
                      <AlertCircle size={14} className="shrink-0 text-stone-600 mt-0.5" />
                      <div className="text-left">
                        <p className="font-bold font-serif text-[11px] uppercase tracking-wider text-black">Proofreader's Warning Checklist:</p>
                        <ul className="list-disc pl-4 mt-1.5 space-y-0.5 font-mono text-[10px] text-[#1A1A1A]/90">
                          {booking.policyViolations.map((violation, idx) => (
                            <li key={idx} className="leading-relaxed">{violation}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
