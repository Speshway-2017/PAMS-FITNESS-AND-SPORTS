import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  CalendarCheck,
  UserCheck,
  Dumbbell,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  X,
  Search,
  Check,
  Sparkles,
  Sliders,
  DollarSign,
  AlertCircle,
  Activity,
  Flame,
  Zap,
} from "lucide-react";

export const INITIAL_GYM_ZONES = [
  {
    id: "ZONE-STRENGTH",
    name: "Main Strength & Olympic Free Weights",
    category: "STRENGTH & IRON FLOOR",
    sport: "Gym",
    surface: "Eleiko Olympic Barbells, Hammer Strength Benches & Power Racks",
    pricePerHour: 500,
    peakPricePerHour: 700,
    timings: "05:00 AM – 11:30 PM",
    capacity: 45,
    status: "Active",
    occupiedSlots: 18,
    rateText: "Included with Pass",
  },
  {
    id: "ZONE-CARDIO",
    name: "Cardio & HIIT Endurance Deck",
    category: "CARDIO & FAT BURN",
    sport: "Cardio",
    surface: "Skillmills, Woodway Treadmills, Concept2 Rowers & StairMasters",
    pricePerHour: 400,
    peakPricePerHour: 550,
    timings: "05:00 AM – 11:30 PM",
    capacity: 35,
    status: "Active",
    occupiedSlots: 14,
    rateText: "Included with Pass",
  },
  {
    id: "ZONE-CROSSFIT",
    name: "CrossFit & Functional Box Arena",
    category: "FUNCTIONAL ARENA",
    sport: "Functional",
    surface: "Rogue Monster Rig, Kettlebells, Sled Sprint Track & Olympic Rings",
    pricePerHour: 600,
    peakPricePerHour: 800,
    timings: "06:00 AM – 10:30 PM",
    capacity: 28,
    status: "Active",
    occupiedSlots: 9,
    rateText: "Included with Pass",
  },
  {
    id: "ZONE-ZUMBA",
    name: "Zumba & Aerobics Dance Studio",
    category: "GROUP CLASS STUDIO",
    sport: "Dance & Aerobics",
    surface: "Sprung Hardwood Floor, JBL Line Arrays & Ambient Pulse Lighting",
    pricePerHour: 350,
    peakPricePerHour: 500,
    timings: "06:30 AM – 09:30 PM",
    capacity: 30,
    status: "Active",
    occupiedSlots: 22,
    rateText: "Included with Pass",
  },
  {
    id: "ZONE-SPINNING",
    name: "Spinning & RPM Cycling Studio",
    category: "CYCLING THEATRE",
    sport: "Cycling",
    surface: "Stages SC3 Power Bikes, Wattage Monitors & High-RPM Theatre",
    pricePerHour: 450,
    peakPricePerHour: 600,
    timings: "06:00 AM – 09:00 PM",
    capacity: 24,
    status: "Active",
    occupiedSlots: 16,
    rateText: "Included with Pass",
  },
  {
    id: "ZONE-RECOVERY",
    name: "Recovery & Cryo-Steam Lounge",
    category: "RECOVERY & WELLNESS",
    sport: "Recovery",
    surface: "Theragun Pro Stations, Infrared Sauna & Finnish Steam Chamber",
    pricePerHour: 300,
    peakPricePerHour: 450,
    timings: "07:00 AM – 10:00 PM",
    capacity: 16,
    status: "Active",
    occupiedSlots: 5,
    rateText: "Included with Pass",
  },
];

export default function ReceptionistOverviewDashboard({
  activeInsideCount = 2,
  customersCount = 3,
  onNavigateTab = () => {},
  attendanceLogs = [],
  trainers = [],
  customers = [],
  onCheckInAthlete = () => {},
}) {
  // Gym zones state with localStorage persistence (purging any legacy sports courts/turf)
  const [gymZones, setGymZones] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_reception_gym_zones");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          Array.isArray(parsed) &&
          parsed.length > 0 &&
          parsed[0].id?.startsWith("ZONE-") &&
          !parsed[0].category?.includes("COURT") &&
          !parsed[0].category?.includes("TURF")
        ) {
          return parsed;
        }
      }
    } catch (e) {}
    try {
      localStorage.setItem("titan_reception_gym_zones", JSON.stringify(INITIAL_GYM_ZONES));
    } catch (e) {}
    return INITIAL_GYM_ZONES;
  });

  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedZoneForCheckin, setSelectedZoneForCheckin] = useState(null);
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [workoutEntriesModalOpen, setWorkoutEntriesModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  // Quick checkin form state
  const [checkinForm, setCheckinForm] = useState({
    athleteName: "",
    athleteId: "",
    lockerNumber: "Locker #14",
    workoutType: "General Gym Workout",
    membershipPass: "PAMS All-Access Elite Pass",
    assignedTrainer: "None (Self Workout)",
  });

  // Track today's workout floor entries
  const [workoutEntries, setWorkoutEntries] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_gym_workout_entries");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      { id: "WRK-201", zoneName: "Main Strength & Olympic Free Weights", athlete: "Aarav Sharma", time: "06:15 AM", status: "Active Inside" },
      { id: "WRK-202", zoneName: "Cardio & HIIT Endurance Deck", athlete: "Sneha Roy", time: "07:00 AM", status: "Active Inside" },
      { id: "WRK-203", zoneName: "Zumba & Aerobics Dance Studio", athlete: "Pooja Verma", time: "08:30 AM", status: "Checked Out" },
    ];
  });

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const filteredZones = gymZones.filter((zone) => {
    if (selectedCategory === "ALL") return true;
    if (selectedCategory === "STRENGTH & IRON") return zone.category.includes("STRENGTH");
    if (selectedCategory === "CARDIO & HIIT") return zone.category.includes("CARDIO") || zone.category.includes("FUNCTIONAL");
    if (selectedCategory === "STUDIOS & RECOVERY") return zone.category.includes("STUDIO") || zone.category.includes("CYCLING") || zone.category.includes("RECOVERY");
    return true;
  });

  // Handle Gym Check-in
  const handleConfirmGymCheckin = (e) => {
    if (e) e.preventDefault();
    if (!selectedZoneForCheckin) return;

    const athleteName = checkinForm.athleteName.trim() || "Gym Member";
    const athleteId = checkinForm.athleteId.trim() || `CUST-${Math.floor(100 + Math.random() * 900)}`;

    const newEntry = {
      id: `WRK-${Date.now().toString().slice(-4)}`,
      zoneName: selectedZoneForCheckin.name,
      athlete: athleteName,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "Active Inside",
    };

    const updatedEntries = [newEntry, ...workoutEntries];
    setWorkoutEntries(updatedEntries);
    try {
      localStorage.setItem("titan_gym_workout_entries", JSON.stringify(updatedEntries));
    } catch (err) {}

    // Update zone occupied count
    setGymZones((prev) =>
      prev.map((z) => (z.id === selectedZoneForCheckin.id ? { ...z, occupiedSlots: z.occupiedSlots + 1 } : z))
    );

    // Call parent checkin callback
    if (onCheckInAthlete) {
      onCheckInAthlete({
        id: `LOG-${Math.floor(2000 + Math.random() * 8000)}`,
        name: athleteName,
        customerId: athleteId,
        plan: checkinForm.membershipPass,
        terminal: selectedZoneForCheckin.name,
        timeIn: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        status: "Active Inside",
      });
    }

    showToast(`✓ Member ${athleteName} checked into ${selectedZoneForCheckin.name}!`);
    setSelectedZoneForCheckin(null);
    setCheckinForm({
      athleteName: "",
      athleteId: "",
      lockerNumber: "Locker #14",
      workoutType: "General Gym Workout",
      membershipPass: "PAMS All-Access Elite Pass",
      assignedTrainer: "None (Self Workout)",
    });
  };

  // Save Gym Zone Config updates
  const handleSaveZoneConfig = (updatedList) => {
    setGymZones(updatedList);
    try {
      localStorage.setItem("titan_reception_gym_zones", JSON.stringify(updatedList));
    } catch (e) {}
    showToast("✓ Gym facility configurations saved successfully!");
    setConfigModalOpen(false);
  };

  return (
    <div
      className="space-y-6 animate-fadeIn text-[#1E293B]"
      style={{ fontFamily: "'BrandonTextWeb-Regular', 'Inter-Medium', 'Inter', sans-serif" }}
    >
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-[200] px-5 py-3 rounded-2xl bg-white border border-[#FA2D64] shadow-xl text-xs font-bold text-[#0F172A] flex items-center gap-2.5 animate-fadeIn">
          <CheckCircle2 size={16} className="text-[#FA2D64]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ===================================================================
          1. TOP 4 METRIC KPI CARDS (MINIMALIST CULT.FIT AESTHETICS - NO HOVER JUMPS)
          =================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* CARD 1: TOTAL REGISTERED GYM MEMBERS */}
        <div
          onClick={() => onNavigateTab("customers")}
          className="rounded-2xl bg-white border border-[#ECEEF2] p-6 shadow-xs flex flex-col justify-between cursor-pointer"
        >
          <span
            className="text-[11px] sm:text-xs font-bold text-[#64748B] uppercase tracking-wider block"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            TOTAL REGISTERED MEMBERS
          </span>
          <h3
            className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] my-2 tracking-tight"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            {customersCount || customers.length || 3}
          </h3>
          <span
            className="text-xs text-[#64748B] font-normal block"
            style={{ fontFamily: "'BrandonTextWeb-Regular', 'Inter', sans-serif" }}
          >
            Enrolled gym members
          </span>
        </div>

        {/* CARD 2: ACTIVE CERTIFIED TRAINERS */}
        <div
          onClick={() => onNavigateTab("trainers")}
          className="rounded-2xl bg-white border border-[#ECEEF2] p-6 shadow-xs flex flex-col justify-between cursor-pointer"
        >
          <span
            className="text-[11px] sm:text-xs font-bold text-[#64748B] uppercase tracking-wider block"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            ACTIVE CERTIFIED TRAINERS
          </span>
          <h3
            className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] my-2 tracking-tight"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            {trainers.length || 3}
          </h3>
          <span
            className="text-xs text-[#64748B] font-normal block"
            style={{ fontFamily: "'BrandonTextWeb-Regular', 'Inter', sans-serif" }}
          >
            Strength, HIIT & Personal Trainers
          </span>
        </div>

        {/* CARD 3: TODAY'S WORKOUT FLOOR ENTRIES */}
        <div
          onClick={() => setWorkoutEntriesModalOpen(true)}
          className="rounded-2xl bg-white border border-[#ECEEF2] p-6 shadow-xs flex flex-col justify-between cursor-pointer"
        >
          <span
            className="text-[11px] sm:text-xs font-bold text-[#64748B] uppercase tracking-wider block"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            TODAY'S WORKOUT SESSIONS
          </span>
          <h3
            className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] my-2 tracking-tight"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            {workoutEntries.length || 3}
          </h3>
          <span
            className="text-xs text-[#64748B] font-normal block"
            style={{ fontFamily: "'BrandonTextWeb-Regular', 'Inter', sans-serif" }}
          >
            88.5% Gym floor utilization
          </span>
        </div>

        {/* CARD 4: TODAY'S FLOOR CHECK-INS (DESK & PASS VERIFIED) */}
        <div
          onClick={() => onNavigateTab("manual-login")}
          className="rounded-2xl bg-white border border-[#ECEEF2] p-6 shadow-xs flex flex-col justify-between cursor-pointer"
        >
          <span
            className="text-[11px] sm:text-xs font-bold text-[#64748B] uppercase tracking-wider block"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            TODAY'S FLOOR CHECK-INS
          </span>
          <h3
            className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] my-2 tracking-tight"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            {activeInsideCount || 2}
          </h3>
          <span
            className="text-xs text-[#64748B] flex items-center gap-1.5"
            style={{ fontFamily: "'Inter-Medium', sans-serif" }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Desk & Pass Verified
          </span>
        </div>
      </div>

      {/* ===================================================================
          2. MAIN GYM FACILITIES CONTAINER (MINIMALIST CULT.FIT AESTHETICS)
          =================================================================== */}
      <div className="rounded-3xl bg-white border border-[#ECEEF2] p-6 sm:p-8 shadow-xs space-y-6">
        {/* Section Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
          <div>
            <h2
              className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight"
              style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
            >
              Live Workout Floors & Gym Facilities
            </h2>
            <p
              className="text-xs text-[#64748B] mt-1"
              style={{ fontFamily: "'BrandonTextWeb-Regular', 'Inter', sans-serif" }}
            >
              Real-time floor occupancy, workout zone allocations, and instant member check-in desk.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Quick Gym Zone Filters */}
            <div className="flex items-center gap-1.5 p-1 bg-[#F8FAFC] border border-[#ECEEF2] rounded-full text-xs">
              {[
                { id: "ALL", label: "All Gym Zones" },
                { id: "STRENGTH & IRON", label: "Strength & Iron" },
                { id: "CARDIO & HIIT", label: "Cardio & HIIT" },
                { id: "STUDIOS & RECOVERY", label: "Studios & Recovery" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                    selectedCategory === cat.id
                      ? "bg-white text-[#0F172A] shadow-xs border border-[#CBD5E1]"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                  style={{ fontFamily: "'BrandonTextWeb-Medium', 'Inter-Medium', sans-serif" }}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Manage Gym Zones Button in Minimalist Dark Theme */}
            <button
              type="button"
              onClick={() => setConfigModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-colors cursor-pointer"
              style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
            >
              <span>Manage Gym Zones</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* 6 Gym Facility Cards Grid (Clean Minimalist Aesthetics - No Hover Morphing) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredZones.map((zone) => (
            <div
              key={zone.id}
              onClick={() => setSelectedZoneForCheckin(zone)}
              className="rounded-2xl border border-[#ECEEF2] bg-white p-5 flex flex-col justify-between h-[180px] sm:h-[195px] relative cursor-pointer"
            >
              {/* Top Row: Category in Clean Slate + Active Badge */}
              <div className="flex items-center justify-between">
                <span
                  className="text-[11px] font-bold tracking-wider uppercase text-[#64748B]"
                  style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                >
                  {zone.category}
                </span>
                <span
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F0FDF4] text-[#166534] border border-[#DCFCE7]"
                  style={{ fontFamily: "'Inter-Medium', sans-serif" }}
                >
                  {zone.status}
                </span>
              </div>

              {/* Middle: Zone Title & Equipment Description */}
              <div className="my-auto py-1">
                <h3
                  className="text-base sm:text-lg font-bold text-[#0F172A] leading-snug"
                  style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                >
                  {zone.name}
                </h3>
                <p
                  className="text-xs text-[#64748B] mt-1 line-clamp-1"
                  style={{ fontFamily: "'BrandonTextWeb-Regular', 'Inter', sans-serif" }}
                >
                  {zone.surface}
                </p>
              </div>

              {/* Bottom Row: Capacity + Pricing/Access Badge */}
              <div className="pt-2 flex items-center justify-between border-t border-[#F1F5F9]">
                <span
                  className="text-xs text-[#475569]"
                  style={{ fontFamily: "'BrandonTextWeb-Regular', 'Inter', sans-serif" }}
                >
                  Capacity: <strong className="text-[#0F172A] font-bold">{zone.capacity} Members</strong>
                </span>
                <span
                  className="text-xs font-bold text-[#0F172A]"
                  style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                >
                  {zone.rateText || `₹${zone.pricePerHour}/day`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===================================================================
          MODAL 1: GYM CHECK-IN & ZONE ASSIGNMENT (GYM RECEPTION FUNCTIONALITY)
          =================================================================== */}
      <AnimatePresence>
        {selectedZoneForCheckin && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-lg bg-white rounded-3xl border border-[#ECEEF2] p-6 sm:p-7 shadow-2xl space-y-5"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedZoneForCheckin(null)}
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-[#F8FAFC] border border-[#ECEEF2] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] cursor-pointer transition-colors"
              >
                <X size={16} />
              </button>

              {/* Header */}
              <div>
                <span
                  className="text-[11px] font-bold text-[#FA2D64] uppercase tracking-wider block"
                  style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                >
                  {selectedZoneForCheckin.category}
                </span>
                <h3
                  className="text-xl font-bold text-[#0F172A] tracking-tight mt-0.5"
                  style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                >
                  {selectedZoneForCheckin.name}
                </h3>
                <p
                  className="text-xs text-[#64748B] mt-1"
                  style={{ fontFamily: "'BrandonTextWeb-Regular', 'Inter', sans-serif" }}
                >
                  {selectedZoneForCheckin.surface} • Operating Hours: {selectedZoneForCheckin.timings}
                </p>
              </div>

              {/* Occupancy Indicator Banner */}
              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#ECEEF2] flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-[#64748B] block">Current Workout Load</span>
                  <span
                    className="text-sm font-bold text-[#0F172A]"
                    style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                  >
                    {selectedZoneForCheckin.occupiedSlots || 18} of {selectedZoneForCheckin.capacity} Members Active
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-[#64748B] block">Access Status</span>
                  <span
                    className="text-sm font-bold text-[#0F172A]"
                    style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                  >
                    {selectedZoneForCheckin.rateText || "Included with Pass"}
                  </span>
                </div>
              </div>

              {/* Gym Checkin Form */}
              <form onSubmit={handleConfirmGymCheckin} className="space-y-4">
                <div>
                  <label
                    className="text-xs font-bold text-[#475569] block mb-1"
                    style={{ fontFamily: "'BrandonTextWeb-Medium', 'Inter-Medium', sans-serif" }}
                  >
                    Select Gym Member / Athlete
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter athlete name or select registered member..."
                    value={checkinForm.athleteName}
                    onChange={(e) => setCheckinForm({ ...checkinForm, athleteName: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-xl border border-[#ECEEF2] text-xs text-[#0F172A] outline-none focus:border-[#FA2D64] bg-white transition-all"
                  />
                  {customers.length > 0 && !checkinForm.athleteName && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="text-[11px] text-[#94A3B8] self-center mr-1">Quick pick:</span>
                      {customers.slice(0, 3).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setCheckinForm({ ...checkinForm, athleteName: c.name, athleteId: c.id })}
                          className="px-2.5 py-0.5 rounded-md text-[11px] bg-[#FFF0F5] hover:bg-[#FFE4EC] text-[#FA2D64] font-medium transition-colors cursor-pointer"
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      className="text-xs font-bold text-[#475569] block mb-1"
                      style={{ fontFamily: "'BrandonTextWeb-Medium', 'Inter-Medium', sans-serif" }}
                    >
                      Assigned Locker
                    </label>
                    <select
                      value={checkinForm.lockerNumber}
                      onChange={(e) => setCheckinForm({ ...checkinForm, lockerNumber: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl border border-[#ECEEF2] text-xs text-[#0F172A] outline-none focus:border-[#FA2D64] bg-white transition-all cursor-pointer"
                    >
                      <option value="Locker #14">Locker #14 (Men's)</option>
                      <option value="Locker #22">Locker #22 (Women's)</option>
                      <option value="Locker #08">Locker #08 (VIP)</option>
                      <option value="No Locker Needed">No Locker Needed</option>
                    </select>
                  </div>

                  <div>
                    <label
                      className="text-xs font-bold text-[#475569] block mb-1"
                      style={{ fontFamily: "'BrandonTextWeb-Medium', 'Inter-Medium', sans-serif" }}
                    >
                      Workout Mode
                    </label>
                    <select
                      value={checkinForm.workoutType}
                      onChange={(e) => setCheckinForm({ ...checkinForm, workoutType: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl border border-[#ECEEF2] text-xs text-[#0F172A] outline-none focus:border-[#FA2D64] bg-white transition-all cursor-pointer"
                    >
                      <option value="General Gym Workout">General Gym Workout</option>
                      <option value="1-on-1 PT Session">1-on-1 PT Session</option>
                      <option value="Group Class Attendee">Group Class Attendee</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedZoneForCheckin(null)}
                    className="px-4 py-2.5 rounded-xl border border-[#ECEEF2] text-xs font-bold text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                    style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                  >
                    <Check size={14} />
                    <span>Check In & Issue Gym Pass</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===================================================================
          MODAL 2: MANAGE GYM ZONES CONFIG MODAL (PINK PALETTE)
          =================================================================== */}
      <AnimatePresence>
        {configModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl border border-[#ECEEF2] p-6 sm:p-7 shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto"
            >
              {/* Close */}
              <button
                type="button"
                onClick={() => setConfigModalOpen(false)}
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-[#F8FAFC] border border-[#ECEEF2] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] cursor-pointer transition-colors"
              >
                <X size={16} />
              </button>

              <div>
                <h3
                  className="text-xl font-bold text-[#0F172A] tracking-tight"
                  style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                >
                  Manage Gym Zones & Facility Capacities
                </h3>
                <p
                  className="text-xs text-[#64748B] mt-1"
                  style={{ fontFamily: "'BrandonTextWeb-Regular', 'Inter', sans-serif" }}
                >
                  Adjust member floor limits, operating schedules, and live zone statuses.
                </p>
              </div>

              <div className="space-y-3.5 divide-y divide-[#F1F5F9]">
                {gymZones.map((zone, idx) => (
                  <div key={zone.id} className="pt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-[#FA2D64] uppercase tracking-wider block">
                        {zone.category}
                      </span>
                      <h4
                        className="text-sm font-bold text-[#0F172A]"
                        style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                      >
                        {zone.name}
                      </h4>
                      <span className="text-[11px] text-[#64748B] block mt-0.5">{zone.surface}</span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-[#64748B]">Capacity:</span>
                        <input
                          type="number"
                          value={zone.capacity}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setGymZones((prev) =>
                              prev.map((z, i) => (i === idx ? { ...z, capacity: val } : z))
                            );
                          }}
                          className="w-16 h-9 px-2 text-xs font-bold text-[#0F172A] border border-[#ECEEF2] rounded-lg text-center outline-none focus:border-[#FA2D64]"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setGymZones((prev) =>
                            prev.map((z, i) =>
                              i === idx ? { ...z, status: z.status === "Active" ? "Maintenance" : "Active" } : z
                            )
                          );
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          zone.status === "Active"
                            ? "bg-[#FFF0F5] text-[#FA2D64] border-[#FFE4EC]"
                            : "bg-[#FFF1F2] text-[#E11D48] border-[#FECDD3]"
                        }`}
                      >
                        {zone.status}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#ECEEF2] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfigModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#ECEEF2] text-xs font-bold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveZoneConfig(gymZones)}
                  className="px-6 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
                  style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                >
                  Save Gym Configurations
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===================================================================
          MODAL 3: TODAY'S GYM WORKOUT ENTRIES ROSTER (PINK THEME)
          =================================================================== */}
      <AnimatePresence>
        {workoutEntriesModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-xl bg-white rounded-3xl border border-[#ECEEF2] p-6 sm:p-7 shadow-2xl space-y-4"
            >
              <button
                type="button"
                onClick={() => setWorkoutEntriesModalOpen(false)}
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-[#F8FAFC] border border-[#ECEEF2] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] cursor-pointer transition-colors"
              >
                <X size={16} />
              </button>

              <div>
                <h3
                  className="text-xl font-bold text-[#0F172A] tracking-tight"
                  style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                >
                  Today's Gym Floor Check-ins ({workoutEntries.length})
                </h3>
                <p className="text-xs text-[#64748B] mt-1">
                  Active members currently working out across gym fitness zones.
                </p>
              </div>

              <div className="divide-y divide-[#F1F5F9] max-h-80 overflow-y-auto">
                {workoutEntries.map((entry) => (
                  <div key={entry.id} className="py-3 flex items-center justify-between">
                    <div>
                      <h4
                        className="text-xs font-bold text-[#0F172A]"
                        style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                      >
                        {entry.athlete}
                      </h4>
                      <span className="text-[11px] text-[#64748B] block mt-0.5">
                        {entry.zoneName}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-[#0F172A] font-mono block">{entry.time}</span>
                      <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F0FDF4] text-[#166534] border border-[#DCFCE7]">
                        {entry.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setWorkoutEntriesModalOpen(false)}
                  className="px-5 py-2 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-xs font-bold text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
