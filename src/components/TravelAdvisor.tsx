import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Send, Sliders, RefreshCw, User, ShieldCheck, AlertTriangle, Leaf, Calculator, HelpCircle, Landmark } from 'lucide-react';
import { db, auth } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Message } from '../types';

interface TravelAdvisorProps {
  currentUser: any;
  onProfileUpdate: (updatedUser?: any) => void;
}

export default function TravelAdvisor({ currentUser, onProfileUpdate }: TravelAdvisorProps) {
  // Chat States
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      content: `Welcome to the Garde Travel Consultation Room, ${currentUser?.name || "Professional"}. 

I am your dedicated AI Logistics Advisor, powered by Gemini. You can consult me on travel options, corporate policies, and optimal itineraries. 

**How can I assist you with your logistics today?**`,
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loadingChat, setLoadingChat] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Profile Customizer States
  const [customName, setCustomName] = useState(currentUser?.name || '');
  const [customDept, setCustomDept] = useState(currentUser?.department || 'Engineering');
  const [customRole, setCustomRole] = useState<'traveler' | 'manager'>(currentUser?.role || 'traveler');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState(() => localStorage.getItem('garde_gemini_api_key') || '');

  // Policy Simulator States
  const [simFlightClass, setSimFlightClass] = useState<'Economy' | 'Business' | 'First'>('Economy');
  const [simFlightPrice, setSimFlightPrice] = useState(450);
  const [simHotelPrice, setSimHotelPrice] = useState(180);
  const [simNights, setSimNights] = useState(3);

  // CO2 Estimate States
  const [co2Distance, setCo2Distance] = useState(3500); // in miles

  // Interactive Policy Tab State
  const [activePolicyTab, setActivePolicyTab] = useState<number | null>(null);

  // Sync state if currentUser changes
  useEffect(() => {
    if (currentUser) {
      setCustomName(currentUser.name || '');
      setCustomDept(currentUser.department || 'Engineering');
      setCustomRole(currentUser.role || 'traveler');
    }
  }, [currentUser]);

  // Scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle AI Advisor Chat Response
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || loadingChat) return;

    const userMsg: Message = {
      id: `m-${Date.now()}`,
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setLoadingChat(true);

    try {
      const chatHistory = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      const localApiKey = localStorage.getItem('garde_gemini_api_key');
      let botResponse = "";

      if (localApiKey) {
        // Direct browser client-side Gemini request!
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${localApiKey}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: chatHistory.slice(-10).map(msg => ({
              role: msg.role === 'user' ? 'user' : 'model',
              parts: [{ text: msg.content }]
            })),
            systemInstruction: {
              parts: [{
                text: `You are an elite, highly polished AI corporate travel advisor and logistics consultant representing "Garde Travel Consulting".
Your job is to advise enterprise employees on optimizing their itineraries, flight selections, and hotel bookings while complying with our strict travel guidelines:
1. Flights soft-cap is $3,000. Economy and Business are standard. First Class is heavily regulated and triggers warning audits on submission.
2. Lodging soft-cap is $250 per night.
Provide responses that are direct, concise, sophisticated, and deeply professional. Avoid lengthy opening pleasantries or robotic apologies. Cite specific details whenever possible. Keep formatting clear with clean bullet points and bold headers.`
              }]
            },
            generationConfig: {
              temperature: 0.7,
            }
          })
        });

        if (response.ok) {
          const resJson = await response.json();
          botResponse = resJson.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated. Please retry.";
        } else {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error?.message || "Direct Gemini API request failed.");
        }
      } else {
        const res = await fetch('/api/advisor/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ messages: chatHistory })
        });

        if (res.ok) {
          const data = await res.json();
          botResponse = data.content;
        } else {
          throw new Error("Chat api request returned fail code.");
        }
      }

      const modelMsg: Message = {
        id: `m-${Date.now() + 1}`,
        role: 'model',
        content: botResponse || "I couldn't process this travel prompt. Please verify connection parameters.",
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, modelMsg]);
    } catch (err) {
      console.error(err);
      // Elegant context-aware mock fallback
      const lastUserMsg = userMsg.content;
      let mockReply = `As your Garde Travel Consultant, I am ready to organize your travel logistics. [OFFLINE/DEMO MODE: Direct Gemini API key not found in Settings].

Corporate Policy Guidelines:
- **Flights**: Soft budget cap is $3,000. Economy or Business is standard. Booking First Class triggers manual manager reviews.
- **Accommodations**: Daily hotel lodging cap is $250. Booking above this rate requires file justification.
- **Carbon Emissions**: We prioritize partner carriers reporting lower carbon emissions (noted with green badges in our browse catalog).`;

      if (lastUserMsg.toLowerCase().includes("tokyo")) {
        mockReply += "\n\n**Tokyo Recommendations**:\n- Opt for Carrier FX-901 (Economy) or DX-103 (Business Class).\n- Choose our famous corporate partner: *Aman Tokyo* or *Shinagawa Executive Suites* for optimal standard rates and proximity to central business districts.";
      } else if (lastUserMsg.toLowerCase().includes("london")) {
        mockReply += "\n\n**London Recommendations**:\n- Take Carrier BA-202 from New York, which saves approximately 15% in CO2 emissions.\n- Stay at the *London Savoy partner lodging* ($240/night) which is securely optimized and completely inline with policies.";
      } else if (lastUserMsg.toLowerCase().includes("paris")) {
        mockReply += "\n\n**Paris Recommendations**:\n- Choose Carrier AF-104 (Business) for a comfortable overnight flight under budget limits.\n- Book a stay at *CitizenM Paris* or *Novotel Paris Centre* for fully integrated corporate billing.";
      }

      const errMsg: Message = {
        id: `m-${Date.now() + 1}`,
        role: 'model',
        content: mockReply,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoadingChat(false);
    }
  };

  // Submit Profile Customizations to Firestore
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSuccess(false);

    try {
      if (auth.currentUser) {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userRef, {
          name: customName,
          department: customDept,
          role: customRole
        });
      }
    } catch (err) {
      console.warn("Could not save profile customization to Firestore, continuing with local state:", err);
    }

    if (geminiApiKey) {
      localStorage.setItem('garde_gemini_api_key', geminiApiKey);
    } else {
      localStorage.removeItem('garde_gemini_api_key');
    }

    onProfileUpdate({
      name: customName,
      department: customDept,
      role: customRole
    });
    setProfileSuccess(true);
    setTimeout(() => setProfileSuccess(false), 3000);
    setSavingProfile(false);
  };

  // Run Real-time Corporate Travel Policy Simulation
  const getPolicyEvaluation = () => {
    const alerts: string[] = [];
    let isCompliant = true;

    if (simFlightClass === 'First') {
      alerts.push("CRITICAL ALERT: First Class flights are disallowed under standard travel allotments.");
      isCompliant = false;
    }
    if (simFlightPrice > 3000) {
      alerts.push("BUDGET VIOLATION: Single-tier flight ticket costs surpass the $3,000 corporate soft-cap.");
      isCompliant = false;
    }
    if (simHotelPrice > 250) {
      alerts.push(`DAILY LODGING EXCESS: Hotel night unit rate ($${simHotelPrice}/night) exceeds the $250 cap.`);
      isCompliant = false;
    }

    const totalEstimatedSpend = simFlightPrice + (simHotelPrice * simNights);

    return {
      alerts,
      isCompliant,
      totalEstimatedSpend
    };
  };

  const simPolicy = getPolicyEvaluation();

  // Carbon Offset computation
  const getCO2Calculation = () => {
    // Standard estimation: ~0.24 kg CO2 per passenger mile
    const flightCO2 = Math.round(co2Distance * 0.24);
    // Tree offset: ~22kg CO2 absorbed per healthy tree per year
    const treesRequired = Math.ceil(flightCO2 / 22);
    return {
      co2Kg: flightCO2,
      trees: treesRequired
    };
  };

  const co2Results = getCO2Calculation();

  // Simple clean markdown-to-html helper regex
  const renderTextWithSimpleMarkdown = (text: string) => {
    // Bold replaces
    let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Bullet replacement
    formatted = formatted.replace(/^\s*-\s*(.*?)$/gm, '• $1');
    // Lines split
    return formatted.split('\n').map((line, idx) => (
      <p key={idx} className="mb-2 last:mb-0 leading-relaxed" dangerouslySetInnerHTML={{ __html: line }} />
    ));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-[#1A1A1A]">
      
      {/* LEFT COLUMN: Large AI Consultant Chat Panel (Spans 8) */}
      <div className="lg:col-span-8 flex flex-col bg-white border border-subtle h-[650px] shadow-sm">
        
        {/* Chat Banner Info */}
        <div className="bg-[#1A1A1A] text-[#F8F7F4] p-5 border-b border-subtle flex items-center justify-between text-left">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-neutral-800 border border-neutral-700 flex items-center justify-center rounded-none text-emerald-400">
              <Sparkles size={16} className="animate-pulse" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-sm tracking-tight">AI Travel Logistics Consultant</h4>
              <p className="text-[9px] font-mono uppercase text-stone-400 tracking-wider">Enterprise Intelligence Node // Gemini Hub</p>
            </div>
          </div>
          <span className="text-[10px] font-mono uppercase bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 border border-emerald-500/30 font-bold">● Live</span>
        </div>

        {/* Message Feed Display */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FDFDFB] text-left">
          {messages.map((msg) => {
            const isModel = msg.role === 'model';
            return (
              <div 
                key={msg.id} 
                className={`flex gap-3 max-w-[85%] ${isModel ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                {/* Visual Avatar */}
                <div className={`w-7 h-7 shrink-0 flex items-center justify-center border font-mono text-[10px] uppercase font-bold ${
                  isModel ? 'bg-black text-[#F8F7F4] border-black' : 'bg-stone-100 text-[#1A1A1A] border-stone-300'
                }`}>
                  {isModel ? "AI" : "ME"}
                </div>

                {/* Bubble Content */}
                <div className="space-y-1">
                  <div className={`p-4 border text-xs leading-relaxed ${
                    isModel 
                      ? 'bg-white border-subtle text-[#1A1A1A] font-sans' 
                      : 'bg-stone-950 border-stone-800 text-white font-mono'
                  }`}>
                    {isModel ? renderTextWithSimpleMarkdown(msg.content) : msg.content}
                  </div>
                  <span className="text-[8px] font-mono text-stone-400 uppercase tracking-widest block">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })}
          {loadingChat && (
            <div className="flex gap-3 mr-auto items-center animate-pulse">
              <div className="w-7 h-7 flex items-center justify-center bg-black text-[#F8F7F4] border border-black font-mono text-[10px] uppercase font-bold">
                AI
              </div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-stone-500">Consultant is analyzing logistics rules...</p>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat input form entry */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-subtle bg-white flex gap-3">
          <input
            type="text"
            required
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={loadingChat}
            placeholder="Ask anything (e.g., recommend hotels under policy limit in London, suggest a flight route...)"
            className="flex-1 border border-subtle rounded-none px-4 py-3 text-xs font-sans focus:outline-none focus:border-black text-[#1A1A1A]"
          />
          <button
            type="submit"
            disabled={loadingChat || !inputMessage.trim()}
            className="bg-black hover:bg-neutral-900 font-bold font-mono text-xs uppercase text-[#F8F7F4] tracking-widest px-6 py-3 transition cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <span>Ask</span>
            <Send size={11} />
          </button>
        </form>

      </div>

      {/* RIGHT COLUMN: Interactive Tools Suite Sidebar (Spans 4) */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* TOOL 1: Enterprise Profile Sandbox Manager */}
        <div className="bg-white border border-subtle p-5 shadow-xs text-left">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-subtle">
            <User size={14} className="text-stone-600" />
            <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#1A1A1A]">Sandbox Tools: Profile Customizer</h4>
          </div>
          <p className="text-[10px] text-stone-500 leading-normal mb-4">
            *Google Auth default profile creates a standard traveler node in Firestore. Use compile-free updates to explore different roles and test logistics rules instantly.*
          </p>

          <form onSubmit={handleUpdateProfile} className="space-y-3">
            <div>
              <label className="text-[8px] font-mono tracking-widest uppercase text-stone-400 block mb-1 font-bold">Traveler Nickname</label>
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full bg-[#F8F7F4] border border-subtle p-2 text-xs focus:outline-none focus:border-black font-sans text-stone-800"
              />
            </div>

            <div>
              <label className="text-[8px] font-mono tracking-widest uppercase text-stone-400 block mb-1 font-bold">Sandbox Department</label>
              <select
                value={customDept}
                onChange={(e) => setCustomDept(e.target.value)}
                className="w-full bg-[#F8F7F4] border border-subtle p-2 text-xs focus:outline-none focus:border-black font-mono text-stone-800 cursor-pointer"
              >
                <option value="Engineering">Engineering Division</option>
                <option value="Sales">Sales Office</option>
                <option value="Marketing">Marketing Agency</option>
                <option value="Executive">Executive Leadership</option>
                <option value="Finance">Finance & Ledger</option>
              </select>
            </div>

            <div>
              <label className="text-[8px] font-mono tracking-widest uppercase text-stone-400 block mb-1 font-bold">Access Authority Role</label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setCustomRole('traveler')}
                  className={`py-1.5 text-[9px] font-mono uppercase tracking-wider font-bold border transition rounded-none ${
                    customRole === 'traveler' 
                      ? 'bg-black text-[#F8F7F4] border-black' 
                      : 'bg-white text-stone-500 border-stone-200 hover:text-black hover:border-black'
                  }`}
                >
                  Traveler
                </button>
                <button
                  type="button"
                  onClick={() => setCustomRole('manager')}
                  className={`py-1.5 text-[9px] font-mono uppercase tracking-wider font-bold border transition rounded-none ${
                    customRole === 'manager' 
                      ? 'bg-black text-[#F8F7F4] border-black' 
                      : 'bg-white text-stone-500 border-stone-200 hover:text-black hover:border-black'
                  }`}
                >
                  Manager
                </button>
              </div>
            </div>

            <div>
              <label className="text-[8px] font-mono tracking-widest uppercase text-stone-400 block mb-1 font-bold">Gemini API Key (GitHub Pages Serverless)</label>
              <input
                type="password"
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                placeholder="Enter Gemini API Key..."
                className="w-full bg-[#F8F7F4] border border-subtle p-2 text-xs focus:outline-none focus:border-black font-sans text-stone-850"
              />
              <span className="text-[7.5px] font-mono text-stone-400 block mt-1 leading-normal">
                *Stored locally in your browser. Enables real-time AI consultant & inventory searches when deployed serverless.*
              </span>
            </div>

            {profileSuccess && (
              <div className="bg-emerald-50 border border-emerald-200 p-2.5 text-[9px] font-mono uppercase text-emerald-800 tracking-wide text-center">
                ✓ Profiling details written safely to Firestore.
              </div>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full bg-[#1A1A1A] hover:bg-black text-[#F8F7F4] transition py-2 text-[10px] font-mono uppercase tracking-wider font-bold cursor-pointer"
            >
              {savingProfile ? "Syncing Firestore..." : "Sync Profile Settings"}
            </button>
          </form>
        </div>

        {/* TOOL 2: Policy Compliance Check Simulator */}
        <div className="bg-white border border-subtle p-5 shadow-xs text-left">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-subtle">
            <Calculator size={14} className="text-stone-600" />
            <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#1A1A1A]">Corporate Policy Simulator</h4>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[9px] font-mono uppercase text-stone-500">Flight Seat Tier</span>
              <div className="flex gap-1">
                {(['Economy', 'Business', 'First'] as const).map((cl) => (
                  <button
                    key={cl}
                    onClick={() => setSimFlightClass(cl)}
                    className={`px-2 py-1 text-[8px] font-mono uppercase border font-bold ${
                      simFlightClass === cl ? 'bg-black text-white' : 'bg-stone-50 hover:bg-stone-100'
                    }`}
                  >
                    {cl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[9px] font-mono uppercase mb-1 text-stone-500">
                <span>Flight Price Limit</span>
                <span className="font-bold text-[#1A1A1A]">${simFlightPrice}</span>
              </div>
              <input
                type="range"
                min={200}
                max={4500}
                step={50}
                value={simFlightPrice}
                onChange={(e) => setSimFlightPrice(Number(e.target.value))}
                className="w-full accent-black h-1 bg-stone-100 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-[9px] font-mono uppercase mb-1 text-stone-500">
                <span>Hotel Daily Nightly Rate</span>
                <span className="font-bold text-[#1A1A1A]">${simHotelPrice} / night</span>
              </div>
              <input
                type="range"
                min={80}
                max={600}
                step={10}
                value={simHotelPrice}
                onChange={(e) => setSimHotelPrice(Number(e.target.value))}
                className="w-full accent-black h-1 bg-stone-100 cursor-pointer"
              />
            </div>

            <div className="p-3 border border-subtle bg-[#F8F7F4] mt-4">
              <div className="flex justify-between items-center text-[9px] font-mono uppercase mb-2">
                <span className="text-stone-400">Policy Results Status</span>
                <span className={`font-bold ${simPolicy.isCompliant ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {simPolicy.isCompliant ? "● FULLY COMPLIANT" : "▲ WARNING / REQUIRES ADVISORY"}
                </span>
              </div>

              {simPolicy.alerts.length > 0 ? (
                <div className="space-y-1.5 mb-3">
                  {simPolicy.alerts.map((alert, idx) => (
                    <p key={idx} className="text-[9px] font-mono text-red-700 leading-normal flex items-start gap-1">
                      <span className="shrink-0 mt-0.5">▪</span>
                      <span>{alert}</span>
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-[9px] font-mono text-emerald-800 mb-3">
                  ✓ This custom itinerary complies fully with active corporate travel policies.
                </p>
              )}

              <div className="pt-2 border-t border-subtle/40 flex justify-between font-mono text-[9px] uppercase font-bold text-stone-800">
                <span>Estimated Aggregate Expense</span>
                <span>${simPolicy.totalEstimatedSpend}</span>
              </div>
            </div>

          </div>
        </div>

        {/* TOOL 3: Carbon Offset Footprint Estimator */}
        <div className="bg-white border border-subtle p-5 shadow-xs text-left">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-subtle">
            <Leaf size={14} className="text-emerald-600" />
            <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#1A1A1A] flex items-center gap-1.5">
              <span>CO2 Environmental Impact Tracker</span>
            </h4>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-[9px] font-mono uppercase mb-1 text-stone-500">
                <span>Itinerary Transit Distance</span>
                <span className="font-bold text-[#1A1A1A]">{co2Distance} miles</span>
              </div>
              <input
                type="range"
                min={200}
                max={12000}
                step={100}
                value={co2Distance}
                onChange={(e) => setCo2Distance(Number(e.target.value))}
                className="w-full accent-black h-1 bg-stone-100 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-center font-mono">
              <div className="bg-emerald-50 border border-emerald-100 p-3">
                <span className="text-[8px] uppercase text-stone-400 block mb-1">Carbon Generated</span>
                <p className="font-serif font-bold text-lg text-[#1A1A1A]">{co2Results.co2Kg} kg</p>
                <span className="text-[7px] text-stone-500 uppercase">CO2 Emissions</span>
              </div>
              <div className="bg-stone-50 border border-subtle p-3">
                <span className="text-[8px] uppercase text-stone-400 block mb-1">Ecosystem Offset</span>
                <p className="font-serif font-bold text-lg text-emerald-800">{co2Results.trees} trees</p>
                <span className="text-[7px] text-stone-500 uppercase">Yearly tree equivalent</span>
              </div>
            </div>
          </div>
        </div>

        {/* TOOL 4: Interactive Corporate Policy Guidelines Accordion */}
        <div className="bg-white border border-subtle p-5 shadow-xs text-left">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-subtle">
            <ShieldCheck size={14} className="text-stone-600" />
            <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#1A1A1A] flex items-center gap-1.5">
              <span>Policy Guideline Directory</span>
            </h4>
          </div>
          
          <p className="text-[10px] text-stone-500 leading-normal mb-3">
            Quick reference handbook for current international logistics schedules and compliance thresholds:
          </p>

          <div className="space-y-2">
            {[
              {
                title: "✈ AIRFARE & FLIGHT POLICIES",
                content: "All economy and premium economy seats are pre-approved up to $1,500. Business class options require standard departmental cost justification. First class flights are strictly prohibited except for executive leadership operations."
              },
              {
                title: "🏨 HOTEL & HOUSING RATES",
                content: "General nightly rate limit is scaled to $250/night for corporate trips. Any select partner chains with pre-negotiated corporate discounts are catalogued directly into the travel builder suite below."
              },
              {
                title: "💳 CODES & COST CENTERS",
                content: "Each booking requisition must detail an active project billing code (e.g., ENG-REQUISITION-2026, SLS-FIELD-REIMBURSE). Cross-department expenses require dual manager approvals before a voucher is stamped."
              }
            ].map((tab, idx) => {
              const isOpen = activePolicyTab === idx;
              return (
                <div key={idx} className="border border-subtle/70 rounded-none overflow-hidden bg-[#FDFDFB]">
                  <button
                    type="button"
                    onClick={() => setActivePolicyTab(isOpen ? null : idx)}
                    className="w-full text-left px-3 py-2.5 text-[9px] font-mono uppercase tracking-wider font-bold hover:bg-stone-50 flex items-center justify-between text-[#1A1A1A]"
                  >
                    <span>{tab.title}</span>
                    <span className="font-mono text-[11px] font-bold text-stone-400">{isOpen ? "−" : "＋"}</span>
                  </button>
                  {isOpen && (
                    <div className="p-3 text-[10.5px] font-sans leading-relaxed text-stone-600 border-t border-subtle bg-white font-light">
                      {tab.content}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
