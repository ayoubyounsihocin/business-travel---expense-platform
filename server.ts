import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load Environment variables
dotenv.config();

// Standard data imports
import { flightsData, hotelsData, mockBookings } from "./src/mockData.js";
import { Flight, Hotel, Booking } from "./src/types.js";

const app = express();
const PORT = 3000;

// Enable JSON parser middleware
app.use(express.json());

// In-Memory state management for server persistence
let bookingsDB: Booking[] = [...mockBookings];

// Root level health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", bookingsCount: bookingsDB.length });
});

// GET general flight & hotel inventories
app.get("/api/inventory", (req, res) => {
  res.json({
    flights: flightsData,
    hotels: hotelsData,
  });
});

// GET current bookings
app.get("/api/bookings", (req, res) => {
  res.json(bookingsDB);
});

// POST creates a new booking
app.post("/api/bookings", (req, res) => {
  const {
    bookingType,
    itemId,
    travelerName,
    travelerEmail,
    department,
    reason,
    billingCode,
    travelDate,
    endDate,
    nights,
  } = req.body;

  if (!bookingType || !itemId || !travelerName || !travelerEmail || !department) {
    res.status(400).json({ error: "Missing required fields for booking initiation" });
    return;
  }

  let cost = 0;
  let flightDetails: Flight | undefined;
  let hotelDetails: Hotel | undefined;
  const policyViolations: string[] = [];

  if (bookingType === "flight") {
    const flight = flightsData.find((f) => f.id === itemId);
    if (!flight) {
      res.status(404).json({ error: "Flight inventory item not found" });
      return;
    }
    flightDetails = flight;
    cost = flight.price;

    // Check Flight Policies
    if (flight.segmentClass === "First") {
      policyViolations.push("Exceeds executive tier allotment: flight class selected is First Class.");
    }
    if (flight.price > 3000) {
      policyViolations.push("Price warning: Single-segment flight expense exceeds $3,000 corporate soft-cap.");
    }
  } else if (bookingType === "hotel") {
    const hotel = hotelsData.find((h) => h.id === itemId);
    if (!hotel) {
      res.status(404).json({ error: "Hotel inventory item not found" });
      return;
    }
    hotelDetails = hotel;
    const countNights = Number(nights) || 1;
    cost = hotel.pricePerNight * countNights;

    // Check Hotel Policies
    if (hotel.pricePerNight > 250) {
      policyViolations.push(`Daily night rate exceeds $250 standard limit ($${hotel.pricePerNight}/night requested).`);
    }
  } else {
    res.status(400).json({ error: "Invalid booking type specified" });
    return;
  }

  // Generate Booking ID
  const newBookingId = `BK-${Math.floor(10000 + Math.random() * 90000)}`;

  const newBooking: Booking = {
    id: newBookingId,
    bookingType,
    bookingDate: new Date().toISOString(),
    travelDate,
    endDate,
    cost,
    flightDetails,
    hotelDetails,
    travelerName,
    travelerEmail,
    department,
    reason: reason || "General business consulting trip",
    billingCode: billingCode || "CORP-GEN-2026",
    status: policyViolations.length > 0 ? "Pending" : "Approved", // Auto-approved if compliant, else pending
    policyViolations,
  };

  bookingsDB.unshift(newBooking);
  res.status(201).json(newBooking);
});

// POST approve a booking
app.post("/api/bookings/:id/approve", (req, res) => {
  const { id } = req.params;
  const booking = bookingsDB.find((b) => b.id === id);

  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  booking.status = "Approved";
  res.json({ success: true, booking });
});

// POST reject a booking
app.post("/api/bookings/:id/reject", (req, res) => {
  const { id } = req.params;
  const booking = bookingsDB.find((b) => b.id === id);

  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  booking.status = "Rejected";
  res.json({ success: true, booking });
});

// POST AI-Powered Travel Inventory Search (Real Things API)
app.post("/api/inventory/search", async (req, res) => {
  const { type, departureCity, arrivalCity, travelDate, hotelCity } = req.body;
  const isFlight = type === "flight";
  const searchCity = (isFlight ? arrivalCity : hotelCity) || "";

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || !searchCity) {
    // Standard mock data with fallback filtering
    let filteredFlights = [...flightsData];
    let filteredHotels = [...hotelsData];

    if (isFlight && departureCity && arrivalCity) {
      filteredFlights = flightsData.filter(f => 
        f.departureCity.toLowerCase().includes(departureCity.toLowerCase()) && 
        f.arrivalCity.toLowerCase().includes(arrivalCity.toLowerCase())
      );
      if (filteredFlights.length === 0) {
        filteredFlights = flightsData;
      }
    } else if (!isFlight && hotelCity) {
      filteredHotels = hotelsData.filter(h => 
        h.city.toLowerCase().includes(hotelCity.toLowerCase())
      );
      if (filteredHotels.length === 0) {
        filteredHotels = hotelsData;
      }
    }

    res.json({
      flights: isFlight ? filteredFlights : [],
      hotels: !isFlight ? filteredHotels : []
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "GardeTravel/1.0",
        },
      },
    });
    
    let prompt = "";
    let systemInstruction = "";

    if (isFlight) {
      systemInstruction = `You are a live travel booking API. Generate a list of 4 to 5 REAL list of commercial flights that fly in real life from ${departureCity} to ${arrivalCity} around date ${travelDate || "any date"}.
You must respond with a strict list of objects in JSON format complying with this exact Typescript structure:
interface Flight {
  id: string; // unique code starting with FX-
  airline: string; // e.g., Air France, Lufthansa, Delta Air Lines, British Airways, etc.
  flightNumber: string; // e.g., AF-123, BA-452
  departureCity: string; // e.g., ${departureCity}
  arrivalCity: string; // e.g., ${arrivalCity}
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

      prompt = `Generate real active flights from ${departureCity} to ${arrivalCity}. Include different cabin classes (Economy, Business, First). Ensure valid JSON.`;
    } else {
      systemInstruction = `You are a live hotel Booking API. Generate a list of 4 to 5 REAL list of famous popular high-rated active hotels that physically exist and operate in ${hotelCity}.
You must respond with a strict list of objects in JSON format complying with this exact Typescript structure:
interface Hotel {
  id: string; // unique code starting with HX-
  name: string; // Real hotel name, e.g., CitizenM Paris, Novotel Paris, etc.
  city: string; // e.g., ${hotelCity}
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

      prompt = `Generate real high-quality business hotels in ${hotelCity}. Ensure valid JSON.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        systemInstruction,
        temperature: 0.5,
        responseMimeType: "application/json",
      }
    });

    const rawRes = response.text || "[]";
    const parsedData = JSON.parse(rawRes.trim());

    if (isFlight) {
      res.json({
        flights: Array.isArray(parsedData) ? parsedData : [],
        hotels: []
      });
    } else {
      res.json({
        hotels: Array.isArray(parsedData) ? parsedData : [],
        flights: []
      });
    }

  } catch (error) {
    console.error("Gemini Search integration error:", error);
    // Silent fallback to standard offline catalog filtration
    const searchCityLower = searchCity.toLowerCase();
    res.json({
      flights: isFlight ? flightsData.filter(f => f.arrivalCity.toLowerCase().includes(searchCityLower)) : [],
      hotels: !isFlight ? hotelsData.filter(h => h.city.toLowerCase().includes(searchCityLower)) : []
    });
  }
});

// POST AI Consultant Chat Advisory
app.post("/api/advisor/chat", async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: "Invalid parameters. Expected messages array." });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    // Elegant fallback advisor response
    const lastUserMsg = messages[messages.length - 1]?.content || "";
    let mockReply = "As your Garde Travel Consultant, I am ready to organize your travel logistics. [DEVELOPMENT MODE: Please configure GEMINI_API_KEY in Settings to enable real-time generative advising].\n\nCorporate Policy Guidelines:\n- **Flights**: Soft budget cap is $3,000. Economy or Business is standard. Booking First Class triggers manual manager reviews.\n- **Accommodations**: Daily hotel lodging cap is $250. Booking above this rate requires file justification.\n- **Carbon Emissions**: We prioritize partner carriers reporting lower carbon emissions (noted with green badges in our browse catalog).";

    if (lastUserMsg.toLowerCase().includes("tokyo")) {
      mockReply += "\n\n**Tokyo Recommendations**:\n- Opt for Carrier FX-901 (Economy) or DX-103 (Business Class).\n- Choose our famous corporate partner: *Aman Tokyo* or *Shinagawa Executive Suites* for optimal standard rates and proximity to central business districts.";
    } else if (lastUserMsg.toLowerCase().includes("london")) {
      mockReply += "\n\n**London Recommendations**:\n- Take Carrier BA-202 from New York, which saves approximately 15% in CO2 emissions.\n- Stay at the *London Savoy partner lodging* ($240/night) which is securely optimized and completely inline with policies.";
    }

    res.json({ content: mockReply });
    return;
  }

  try {
    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "GardeTravel/1.0",
        },
      },
    });

    const systemInstruction = `You are an elite, highly polished AI corporate travel advisor and logistics consultant representing "Garde Travel Consulting".
Your job is to advise enterprise employees on optimizing their itineraries, flight selections, and hotel bookings while complying with our strict travel guidelines:
1. Flights soft-cap is $3,000. Economy and Business are standard. First Class is heavily regulated and triggers warning audits on submission.
2. Lodging soft-cap is $250 per night.
Provide responses that are direct, concise, sophisticated, and deeply professional. Avoid lengthy opening pleasantries or robotic apologies. Cite specific details whenever possible. Keep formatting clear with clean bullet points and bold headers.`;

    // Map to API structures
    const contents = messages.slice(-10).map(msg => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ content: response.text || "No response generated. Please retry." });
  } catch (error) {
    console.error("AI Consultant chat endpoint error:", error);
    res.status(500).json({ error: "Failed to communicate with the advising intelligence." });
  }
});

// Configure Vite as middleware in Development mode, serve static files in Production mode
async function boot() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server successfully initialized in port ${PORT}`);
  });
}

boot();
