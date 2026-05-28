import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, AlertCircle, FileText, Download, Ticket, Building, User, Mail, Calendar, Sparkles, HelpCircle } from 'lucide-react';
import { Booking } from '../types';

interface MyBookingsHistoryProps {
  bookings: Booking[];
  currentUser: any;
  onAuthPrompt: () => void;
}

export default function MyBookingsHistory({ bookings, currentUser, onAuthPrompt }: MyBookingsHistoryProps) {
  const [selectedReceipt, setSelectedReceipt] = useState<Booking | null>(null);

  const isGuest = currentUser?.isGuest || !currentUser?.email;
  const myEmail = currentUser?.email || 'guest@example.com';
  const myBookingsList = isGuest 
    ? bookings.slice(0, 3) // show some sample entries to demonstrate the professional ledger view
    : bookings.filter(b => b.travelerEmail.toLowerCase() === myEmail.toLowerCase());

  // Automatically select the first booking when list is populated
  React.useEffect(() => {
    if (myBookingsList.length > 0 && !selectedReceipt) {
      setSelectedReceipt(myBookingsList[0]);
    }
  }, [myBookingsList]);

  const triggerMockDownload = (bookingId: string) => {
    alert(`Generating official PDF Expense Voucher for requisition ${bookingId}. The invoice document has been exported to your corporate profile.`);
  };

  return (
    <div id="bookings-history-space" className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-[#1A1A1A]">
      
      {/* Left List */}
      <div className="lg:col-span-7 space-y-6">
        {isGuest && (
          <div className="bg-amber-50/70 border border-amber-200/60 p-5 rounded-none text-left animate-fade-in space-y-3">
            <div className="flex items-center gap-2 text-amber-800">
              <AlertCircle size={14} className="shrink-0" />
              <span className="text-[10px] font-mono uppercase tracking-widest font-black">Corporate Guest Session Mode</span>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed font-sans font-light">
              You are currently consulting Garde Travel under sandbox credentials. Create an employee account or log in via Google to save historical bookings, sync compliance profiles and export real PDF invoice vouchers.
            </p>
            <button
              onClick={onAuthPrompt}
              className="bg-amber-900 hover:bg-black text-[#F8F7F4] text-[9px] font-mono font-bold tracking-widest uppercase px-4 py-2 transition cursor-pointer"
            >
              Sign In or Register Now
            </button>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-medium text-xs text-stone-400 uppercase tracking-widest">
              {isGuest ? "Representative System Examples" : "My Corporate Filings"} ({myBookingsList.length})
            </h3>
            <p className="text-[10px] text-stone-500 font-mono mt-1">
              {isGuest ? "Mode: Unregistered Guest Session" : `Active Account: ${currentUser?.name} • ${myEmail}`}
            </p>
          </div>
        </div>

        {myBookingsList.length === 0 ? (
          <div className="bg-white border border-subtle p-10 rounded-none text-center text-stone-400 text-xs font-mono uppercase tracking-wider">
            You do not have any bookings queued on your account yet. Let's find some corporate inventory!
          </div>
        ) : (
          <div className="space-y-3">
            {myBookingsList.map((booking) => {
              const isSelected = selectedReceipt?.id === booking.id;
              return (
                <div
                  key={booking.id}
                  onClick={() => setSelectedReceipt(booking)}
                  className={`p-5 rounded-none border text-left cursor-pointer transition-all duration-300 shadow-xs ${
                    isSelected
                      ? 'bg-[#1A1A1A] border-black text-[#F8F7F4] translate-x-1'
                      : 'bg-white border-subtle text-[#1A1A1A] hover:border-black'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[9px] font-mono uppercase font-bold px-2 py-0.5 border ${
                      isSelected ? 'bg-stone-800 text-stone-200 border-stone-700' : 'bg-[#F8F7F4] text-stone-600 border-subtle'
                    }`}>
                      {booking.id}
                    </span>
                    <span className={`text-[10px] uppercase font-bold font-mono tracking-widest ${
                      booking.status === 'Approved' ? 'text-emerald-500' :
                      booking.status === 'Rejected' ? 'text-red-500' :
                      'text-amber-500'
                    }`}>
                      ● {booking.status}
                    </span>
                  </div>

                  <p className={`text-sm font-bold font-serif leading-tight truncate ${isSelected ? 'text-[#F8F7F4]' : 'text-[#1A1A1A]'}`}>
                    {booking.bookingType === 'flight' 
                      ? `Flight to ${booking.flightDetails?.arrivalCity.split('(')[0]}`
                      : `Hotel: ${booking.hotelDetails?.name}`
                    }
                  </p>

                  <div className="flex items-center justify-between mt-5 pt-3 border-t border-stone-200/20">
                    <span className={`text-[10px] font-mono uppercase tracking-widest ${isSelected ? 'text-stone-400' : 'text-stone-400'}`}>
                      Travel: {booking.travelDate}
                    </span>
                    <span className={`text-base font-bold font-serif ${isSelected ? 'text-[#F8F7F4]' : 'text-[#1A1A1A]'}`}>
                      ${booking.cost}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Detailed Receipt Frame */}
      <div className="lg:col-span-5">
        <h3 className="font-display font-medium text-xs text-stone-400 uppercase tracking-widest mb-4">Requisition Voucher</h3>
        
        {selectedReceipt ? (
          <div className="bg-white border border-subtle rounded-none p-6 shadow-sm relative overflow-hidden animate-fade-in text-[#1A1A1A]">
            {/* Stamp */}
            <div className={`absolute right-6 top-6 rotate-12 border border-black px-2.5 py-0.5 text-[10px] uppercase font-black font-mono tracking-widest shadow-2xs ${
              selectedReceipt.status === 'Approved' ? 'text-emerald-600 border-emerald-600 bg-white' :
              selectedReceipt.status === 'Rejected' ? 'text-red-600 border-red-600 bg-white' :
              'text-amber-500 border-amber-500 bg-white'
            }`}>
              {selectedReceipt.status}
            </div>

            {/* Receipt logo */}
            <div className="flex items-center gap-1.5 mb-6">
              <div className="p-1 px-2.5 bg-[#1A1A1A] text-[#F8F7F4] rounded-none font-mono font-bold text-[10px] uppercase tracking-wider">
                BIZVOUCH
              </div>
              <span className="text-[8px] font-mono uppercase text-stone-400 tracking-widest font-black">Business travel voucher</span>
            </div>

            <div className="border-t border-b border-dashed border-stone-300 py-4 my-4 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-400 font-mono uppercase tracking-wider text-[10px]">Requisition ID</span>
                <span className="font-bold text-[#1A1A1A] font-mono">{selectedReceipt.id}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-400 font-mono uppercase tracking-wider text-[10px]">Ledger Category</span>
                <span className="font-bold text-[#1A1A1A] font-mono uppercase tracking-widest">{selectedReceipt.bookingType}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-400 font-mono uppercase tracking-wider text-[10px]">Traveler Name</span>
                <span className="font-bold text-[#1A1A1A] font-serif">{selectedReceipt.travelerName}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-400 font-mono uppercase tracking-wider text-[10px]">Billing Division</span>
                <span className="font-bold text-[#1A1A1A] font-mono uppercase">{selectedReceipt.department}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-400 font-mono uppercase tracking-wider text-[10px]">Billing project</span>
                <span className="font-bold text-[#1A1A1A] font-mono">{selectedReceipt.billingCode}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-400 font-mono uppercase tracking-wider text-[10px]">Target Travel Date</span>
                <span className="font-bold text-[#1A1A1A] font-mono">{selectedReceipt.travelDate}</span>
              </div>
            </div>

            {/* Breakdown */}
            <div className="space-y-2 mb-6 text-left">
              <h4 className="text-[9px] font-bold text-stone-400 uppercase tracking-widest font-mono">Itinerary Detail:</h4>
              <p className="text-xs leading-relaxed text-[#1A1A1A]/90 font-sans italic">
                {selectedReceipt.bookingType === 'flight' ? (
                  <>
                    ✈ Flight {selectedReceipt.flightDetails?.airline} ({selectedReceipt.flightDetails?.flightNumber}) departing on{' '}
                    <strong>{selectedReceipt.flightDetails?.departureTime}</strong> ({selectedReceipt.flightDetails?.departureCity} ➔{' '}
                    {selectedReceipt.flightDetails?.arrivalCity}). Cabin allocation:{' '}
                    <strong>{selectedReceipt.flightDetails?.segmentClass}</strong>.
                  </>
                ) : (
                  <>
                    🏨 Lodging booking at <strong>{selectedReceipt.hotelDetails?.name}</strong> in {selectedReceipt.hotelDetails?.city}. Located:{' '}
                    <strong>{selectedReceipt.hotelDetails?.distanceToBusinessDistrict}</strong>. Standard corporate amenities included.
                  </>
                )}
              </p>
            </div>

            {/* Total */}
            <div className="bg-[#F8F7F4] rounded-none p-4 flex items-center justify-between border border-subtle mb-6 text-left">
              <div>
                <span className="text-[9px] text-stone-400 font-mono uppercase tracking-widest font-bold">Cost Impact</span>
                <p className="text-[10px] text-stone-500 mt-0.5">Approved corporate fares</p>
              </div>
              <p className="font-serif font-bold text-2xl text-black">${selectedReceipt.cost}</p>
            </div>

            {/* Simulated barcode */}
            <div className="pt-2 flex flex-col items-center">
              <div className="w-full h-8 flex gap-[2px] overflow-hidden bg-white justify-between opacity-95 mb-2.5">
                {Array.from({ length: 32 }).map((_, i) => {
                  const widths = [1, 2, 3, 4];
                  const w = widths[(i * 3 + 7) % widths.length];
                  return <div key={i} className="bg-[#1A1A1A] h-full" style={{ width: `${w}px` }}></div>;
                })}
              </div>
              <span className="text-[8px] text-stone-400 font-mono tracking-widest uppercase leading-none">{selectedReceipt.id}-CORP-REVIEW-{selectedReceipt.travelDate}</span>
            </div>

            {/* Download Trigger */}
            <button
              onClick={() => triggerMockDownload(selectedReceipt.id)}
              className="w-full mt-6 bg-[#1A1A1A] hover:bg-black text-[#F8F7F4] py-3 rounded-none text-[10px] font-mono uppercase tracking-widest font-bold cursor-pointer transition flex items-center justify-center gap-1.5 border border-transparent hover:border-black"
            >
              <Download size={12} />
              <span>Download PDF Voucher</span>
            </button>
          </div>
        ) : (
          <div className="bg-white border border-subtle text-[#1A1A1A]/40 text-center py-12 rounded-none text-xs font-mono uppercase tracking-wider">
            Select a filing card to view receipt & invoices.
          </div>
        )}
      </div>

    </div>
  );
}
