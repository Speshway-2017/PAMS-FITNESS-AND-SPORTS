import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  UserCheck,
  Dumbbell,
  ArrowRight,
  CheckCircle2,
  X,
  Search,
  Check,
  Sliders,
  Activity,
  Flame,
  BarChart3,
  PieChart,
  UserPlus,
  CreditCard,
  RefreshCw,
  ArrowUpRight,
  CalendarCheck,
  Zap,
  Settings,
} from "lucide-react";
import quickActionsHeroAthlete from "@/assets/quick_actions_hero_athlete.jpg";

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
  onOpenRegisterModal = () => {},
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

  // Track today's workout floor entries (genuine live entries only)
  const [workoutEntries, setWorkoutEntries] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_gym_workout_entries");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const dummyNames = ["Aarav Sharma", "Sneha Roy", "Pooja Verma", "Vikramaditya Rathore"];
          const cleaned = parsed.filter((p) => !dummyNames.includes(p.athlete));
          return cleaned;
        }
      }
    } catch (e) {}
    if (Array.isArray(attendanceLogs) && attendanceLogs.length > 0) {
      return attendanceLogs
        .filter((l) => l.status === "Active Inside" || !l.timeOut || l.timeOut === "--")
        .map((l, i) => ({
          id: `WRK-${201 + i}`,
          zoneName: l.terminal || "Main Strength & Conditioning Floor",
          athlete: l.name,
          time: l.timeIn || "06:00 AM",
          status: l.status || "Active Inside",
        }));
    }
    return [];
  });

  // Live synchronization of workout entries and booked sessions
  useEffect(() => {
    const refreshEntries = () => {
      const entries = [];
      // 1. From Attendance Logs
      if (Array.isArray(attendanceLogs) && attendanceLogs.length > 0) {
        attendanceLogs
          .filter((l) => l.status === "Active Inside" || !l.timeOut || l.timeOut === "--")
          .forEach((l, i) => {
            entries.push({
              id: `WRK-${201 + i}`,
              zoneName: l.terminal || "Main Strength & Conditioning Floor",
              athlete: l.name,
              time: l.timeIn || "06:00 AM",
              status: l.status || "Active Inside",
            });
          });
      }
      // 2. From Live Booked Training Sessions
      try {
        const savedBookings = localStorage.getItem("titan_reception_bookings") || localStorage.getItem("titan_gym_bookings");
        if (savedBookings) {
          const parsed = JSON.parse(savedBookings);
          if (Array.isArray(parsed)) {
            parsed.forEach((b, idx) => {
              entries.push({
                id: b._id || b.bookingId || `BK-${idx}`,
                zoneName: b.activity || (b.trainerAssigned ? `1-on-1 PT: ${b.trainerAssigned}` : "Personal Training Arena"),
                athlete: b.customerName || "Athlete",
                time: b.timeSlot || b.slot || "Scheduled Slot",
                status: b.status === "completed" ? "Completed" : "Confirmed Booking",
              });
            });
          }
        }
      } catch (e) {}

      if (entries.length > 0) {
        setWorkoutEntries(entries);
      }
    };

    refreshEntries();

    window.addEventListener("titan_booking_created", refreshEntries);
    window.addEventListener("storage", refreshEntries);

    return () => {
      window.removeEventListener("titan_booking_created", refreshEntries);
      window.removeEventListener("storage", refreshEntries);
    };
  }, [attendanceLogs]);

  // Analytics & Quick Launchpad state
  const [analyticsView, setAnalyticsView] = useState("hourly"); // "hourly" | "weekly" | "monthly"
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [quickFilterText, setQuickFilterText] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("All");

  // Live gym capacity calculations
  const totalCapacity = useMemo(() => {
    return gymZones.reduce((acc, z) => acc + (Number(z.capacity) || 0), 0) || 178;
  }, [gymZones]);

  const totalOccupied = useMemo(() => {
    return gymZones.reduce((acc, z) => acc + (Number(z.occupiedSlots) || 0), 0) || 82;
  }, [gymZones]);

  const overallOccupancyPct = Math.min(100, Math.round((totalOccupied / totalCapacity) * 100));

  // Hourly traffic dataset across gym operational hours (06:00 AM - 11:00 PM)
  const hourlyTrafficData = useMemo(() => [
    { time: "06:00 AM", label: "06 AM", count: 18, capacityPct: 36, rush: "Warmup Flow", zone: "Cardio & Treadmills" },
    { time: "07:00 AM", label: "07 AM", count: 32, capacityPct: 64, rush: "Morning Rush", zone: "Olympic Iron & Free Weights" },
    { time: "08:00 AM", label: "08 AM", count: 44, capacityPct: 88, rush: "Peak Morning Surge", zone: "CrossFit & Iron Floor" },
    { time: "09:00 AM", label: "09 AM", count: 36, capacityPct: 72, rush: "Cardio & HIIT", zone: "HIIT Endurance Deck" },
    { time: "10:00 AM", label: "10 AM", count: 22, capacityPct: 44, rush: "Tapering Flow", zone: "Zumba & Aerobics Studio" },
    { time: "11:00 AM", label: "11 AM", count: 14, capacityPct: 28, rush: "Midday Calm", zone: "Strength Floor" },
    { time: "12:00 PM", label: "12 PM", count: 16, capacityPct: 32, rush: "Lunch Session", zone: "Cardio Deck" },
    { time: "01:00 PM", label: "01 PM", count: 11, capacityPct: 22, rush: "Quiet Floor", zone: "Recovery & Sauna" },
    { time: "02:00 PM", label: "02 PM", count: 15, capacityPct: 30, rush: "Quiet Floor", zone: "Strength Floor" },
    { time: "03:00 PM", label: "03 PM", count: 20, capacityPct: 40, rush: "Pre-Evening", zone: "Functional Box Arena" },
    { time: "04:00 PM", label: "04 PM", count: 28, capacityPct: 56, rush: "Afternoon Wave", zone: "Iron & Benches" },
    { time: "05:00 PM", label: "05 PM", count: 38, capacityPct: 76, rush: "Evening Onset", zone: "Olympic Free Weights" },
    { time: "06:00 PM", label: "06 PM", count: 48, capacityPct: 96, rush: "🔥 Prime Peak Rush", zone: "Main Strength & Functional" },
    { time: "07:00 PM", label: "07 PM", count: 46, capacityPct: 92, rush: "🔥 Super Peak", zone: "Strength, Cardio & RPM" },
    { time: "08:00 PM", label: "08 PM", count: 41, capacityPct: 82, rush: "Evening Rush", zone: "CrossFit Arena & HIIT" },
    { time: "09:00 PM", label: "09 PM", count: 29, capacityPct: 58, rush: "Post-Work Burn", zone: "Cardio & Recovery" },
    { time: "10:00 PM", label: "10 PM", count: 16, capacityPct: 32, rush: "Cool Down", zone: "Sauna & Free Weights" },
    { time: "11:00 PM", label: "11 PM", count: 8, capacityPct: 16, rush: "Closing Wind-down", zone: "Recovery Lounge" },
  ], []);

  // Weekly traffic flow (Mon - Sun)
  const weeklyTrafficData = useMemo(() => [
    { day: "Mon", label: "Monday", count: 218, peakHour: "06:30 PM", avgDuration: "72m", rush: "Peak Rush" },
    { day: "Tue", label: "Tuesday", count: 184, peakHour: "07:00 PM", avgDuration: "65m", rush: "High" },
    { day: "Wed", label: "Wednesday", count: 205, peakHour: "06:00 PM", avgDuration: "70m", rush: "Peak Rush" },
    { day: "Thu", label: "Thursday", count: 172, peakHour: "07:15 PM", avgDuration: "62m", rush: "Moderate" },
    { day: "Fri", label: "Friday", count: 196, peakHour: "06:00 PM", avgDuration: "68m", rush: "High" },
    { day: "Sat", label: "Saturday", count: 242, peakHour: "09:30 AM", avgDuration: "85m", rush: "🔥 Weekend Peak" },
    { day: "Sun", label: "Sunday", count: 148, peakHour: "10:00 AM", avgDuration: "55m", rush: "Relaxed" },
  ], []);

  // Monthly trends (4 Weeks)
  const monthlyTrafficData = useMemo(() => [
    { week: "W1", label: "Week 1", count: 1240, growth: "+12.4%", avgDaily: 177, activeRate: "93.8%" },
    { week: "W2", label: "Week 2", count: 1310, growth: "+5.6%", avgDaily: 187, activeRate: "94.5%" },
    { week: "W3", label: "Week 3", count: 1395, growth: "+6.5%", avgDaily: 199, activeRate: "95.1%" },
    { week: "W4", label: "Week 4", count: 1480, growth: "+6.1%", avgDaily: 211, activeRate: "96.4%" },
  ], []);

  // Current system hour for live beacon
  const currentHourIndex = useMemo(() => {
    const h = new Date().getHours();
    return Math.max(0, Math.min(17, h - 6));
  }, []);

  // Quick launchpad actions matching Image 4
  const quickActions = useMemo(() => [
    {
      id: "checkin",
      title: "Floor Check-In",
      category: "Front Desk",
      desc: "Instant RFID & desk pass verification",
      icon: UserCheck,
      badge: "Gate Live",
      dotColor: "bg-emerald-500",
      badgeStyle: "bg-emerald-50 text-emerald-600 border-emerald-100",
      glowDot: "bg-emerald-300",
      bgGlow: "bg-gradient-to-br from-white via-white to-emerald-50/40",
      action: () => onNavigateTab("manual-login"),
    },
    {
      id: "register",
      title: "Register Athlete",
      category: "Members",
      desc: "Enroll member & assign pass plan",
      icon: UserPlus,
      badge: "+ Enroll",
      badgeStyle: "bg-purple-50 text-purple-600 border-purple-100",
      glowDot: "bg-purple-300",
      bgGlow: "bg-gradient-to-br from-white via-white to-purple-50/40",
      action: () => {
        if (onOpenRegisterModal) onOpenRegisterModal();
        else onNavigateTab("customers");
      },
    },
    {
      id: "billing",
      title: "Payment & POS",
      category: "Finance",
      desc: "Collect dues, day passes & invoices",
      icon: CreditCard,
      badge: "POS Desk",
      dotColor: "bg-blue-500",
      badgeStyle: "bg-blue-50 text-blue-600 border-blue-100",
      glowDot: "bg-blue-300",
      bgGlow: "bg-gradient-to-br from-white via-white to-blue-50/40",
      action: () => onNavigateTab("billing"),
    },
    {
      id: "bookings",
      title: "Bookings Desk",
      category: "Bookings",
      desc: "Live 1-on-1 PT, slots & court passes",
      icon: CalendarCheck,
      badge: "Real-time",
      dotColor: "bg-emerald-500",
      badgeStyle: "bg-emerald-50 text-emerald-600 border-emerald-100",
      glowDot: "bg-teal-300",
      bgGlow: "bg-gradient-to-br from-white via-white to-teal-50/40",
      action: () => onNavigateTab("bookings"),
    },
    {
      id: "trainers",
      title: "Coach Roster & PT",
      category: "Staff",
      desc: "Duty shifts, specialties & bookings",
      icon: Dumbbell,
      badge: `${trainers.filter((t) => t.status === "Available" || t.status === "On Duty").length} Free`,
      dotColor: "bg-amber-500",
      badgeStyle: "bg-amber-50 text-amber-600 border-amber-100",
      glowDot: "bg-amber-300",
      bgGlow: "bg-gradient-to-br from-white via-white to-amber-50/40",
      action: () => onNavigateTab("trainers"),
    },
    {
      id: "renewals",
      title: "Renewals & Expiries",
      category: "Members",
      desc: "Due soon & lapsed member passes",
      icon: RefreshCw,
      badge: "Alerts",
      dotColor: "bg-rose-500",
      badgeStyle: "bg-rose-50 text-rose-600 border-rose-100",
      glowDot: "bg-rose-300",
      bgGlow: "bg-gradient-to-br from-white via-white to-rose-50/40",
      action: () => onNavigateTab("renewals"),
    },
    {
      id: "capacities",
      title: "Floor Capacities",
      category: "Settings",
      desc: "Configure slot limits & zone timings",
      icon: Sliders,
      badge: "Configure",
      dotColor: "bg-violet-500",
      badgeStyle: "bg-violet-50 text-violet-600 border-violet-100",
      glowDot: "bg-violet-300",
      bgGlow: "bg-gradient-to-br from-white via-white to-violet-50/40",
      action: () => setConfigModalOpen(true),
    },
    {
      id: "roster",
      title: "Floor Attendance",
      category: "Front Desk",
      desc: "Active members working out inside",
      icon: Activity,
      badge: `${workoutEntries.length || 1} Active`,
      dotColor: "bg-emerald-500",
      badgeStyle: "bg-emerald-50 text-emerald-600 border-emerald-100",
      glowDot: "bg-emerald-300",
      bgGlow: "bg-gradient-to-br from-white via-white to-emerald-50/40",
      action: () => setWorkoutEntriesModalOpen(true),
    },
    {
      id: "customers",
      title: "Member Directory",
      category: "Members",
      desc: "Search athlete profiles & RFID records",
      icon: Users,
      badge: `${customersCount || customers.length || 3} Members`,
      dotColor: "bg-blue-500",
      badgeStyle: "bg-blue-50 text-blue-600 border-blue-100",
      glowDot: "bg-blue-300",
      bgGlow: "bg-gradient-to-br from-white via-white to-blue-50/40",
      action: () => onNavigateTab("customers"),
    },
  ], [trainers, workoutEntries, customersCount, customers.length, onNavigateTab, onOpenRegisterModal]);

  const filteredQuickActions = useMemo(() => {
    return quickActions.filter((a) => {
      if (selectedCategoryFilter !== "All" && a.category !== selectedCategoryFilter) {
        return false;
      }
      if (!quickFilterText.trim()) return true;
      const q = quickFilterText.toLowerCase();
      return (
        a.title.toLowerCase().includes(q) ||
        a.desc.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    });
  }, [quickActions, quickFilterText, selectedCategoryFilter]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };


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
    <div className="space-y-6 font-sans text-slate-800">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-[200] px-5 py-3 rounded-xl bg-white border border-[#FA2D64] shadow-xl text-xs font-medium text-slate-900 flex items-center gap-2.5 animate-fadeIn">
          <CheckCircle2 size={16} className="text-[#FA2D64]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ===================================================================
          1. TOP 4 METRIC KPI CARDS (CLEAN, PLAIN & READABLE FONT STYLE)
          =================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* CARD 1: TOTAL REGISTERED GYM MEMBERS */}
        <div
          onClick={() => onNavigateTab("customers")}
          className="rounded-2xl bg-white border border-slate-200 hover:border-slate-300 p-5 sm:p-6 shadow-xs flex flex-col justify-between cursor-pointer transition-colors"
        >
          <span className="text-sm font-medium text-slate-600 block">
            Total Registered Members
          </span>
          <h3 className="text-3xl sm:text-4xl font-bold text-slate-900 my-1.5 tracking-tight">
            {customersCount || customers.length || 0}
          </h3>
          <span className="text-xs text-slate-500 font-normal block">
            Enrolled gym members
          </span>
        </div>

        {/* CARD 2: ACTIVE CERTIFIED TRAINERS */}
        <div
          onClick={() => onNavigateTab("trainers")}
          className="rounded-2xl bg-white border border-slate-200 hover:border-slate-300 p-5 sm:p-6 shadow-xs flex flex-col justify-between cursor-pointer transition-colors"
        >
          <span className="text-sm font-medium text-slate-600 block">
            Active Certified Trainers
          </span>
          <h3 className="text-3xl sm:text-4xl font-bold text-slate-900 my-1.5 tracking-tight">
            {trainers.length || 0}
          </h3>
          <span className="text-xs text-slate-500 font-normal block">
            Strength, HIIT & Personal Trainers
          </span>
        </div>

        {/* CARD 3: TODAY'S WORKOUT FLOOR ENTRIES */}
        <div
          onClick={() => setWorkoutEntriesModalOpen(true)}
          className="rounded-2xl bg-white border border-slate-200 hover:border-slate-300 p-5 sm:p-6 shadow-xs flex flex-col justify-between cursor-pointer transition-colors"
        >
          <span className="text-sm font-medium text-slate-600 block">
            Today's Workout Sessions
          </span>
          <h3 className="text-3xl sm:text-4xl font-bold text-slate-900 my-1.5 tracking-tight">
            {workoutEntries.length || 0}
          </h3>
          <span className="text-xs text-slate-500 font-normal block">
            Gym floor active sessions
          </span>
        </div>

        {/* CARD 4: TODAY'S FLOOR CHECK-INS (DESK & PASS VERIFIED) */}
        <div
          onClick={() => onNavigateTab("manual-login")}
          className="rounded-2xl bg-white border border-slate-200 hover:border-slate-300 p-5 sm:p-6 shadow-xs flex flex-col justify-between cursor-pointer transition-colors"
        >
          <span className="text-sm font-medium text-slate-600 block">
            Today's Floor Check-Ins
          </span>
          <h3 className="text-3xl sm:text-4xl font-bold text-slate-900 my-1.5 tracking-tight">
            {activeInsideCount || 0}
          </h3>
          <span className="text-xs text-slate-500 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Desk & Pass Verified
          </span>
        </div>
      </div>

      {/* ===================================================================
          2. QUICK ACTIONS HERO & LAUNCHPAD (EXACT MATCH TO IMAGE 4)
          =================================================================== */}
      <div className="space-y-6">
        {/* TOP HERO HEADER BANNER (Deep midnight navy with athlete lifting dumbbell on the right) */}
        <div
          className="quick-actions-hero relative rounded-3xl overflow-hidden shadow-md min-h-[155px] sm:min-h-[175px] flex items-center border border-slate-800/80"
          style={{ backgroundColor: "#080F20", color: "#FFFFFF" }}
        >
          {/* Athlete image on the right with smooth transparent fade to the left */}
          <div className="absolute right-0 top-0 bottom-0 w-36 sm:w-[380px] md:w-[480px] overflow-hidden z-0 pointer-events-none flex justify-end">
            <img
              src={quickActionsHeroAthlete}
              alt="Athlete Hero"
              className="h-full w-full object-cover object-center opacity-30 sm:opacity-90 filter contrast-110"
              style={{
                maskImage: "linear-gradient(to left, black 50%, transparent 100%)",
                WebkitMaskImage: "linear-gradient(to left, black 50%, transparent 100%)",
              }}
            />
          </div>

          {/* Left Content Strip */}
          <div className="relative z-20 px-4 sm:px-9 py-5 sm:py-8 flex flex-col justify-center max-w-2xl">
            <div className="flex items-center gap-4 sm:gap-5">
              {/* Lightning Squircle Icon */}
              <div
                className="w-13 h-13 rounded-2xl flex items-center justify-center shadow-md shrink-0"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.12)",
                  border: "1px solid rgba(255, 255, 255, 0.25)",
                  color: "#FFFFFF",
                }}
              >
                <Zap size={26} style={{ color: "#FFFFFF", fill: "rgba(255, 255, 255, 0.2)", stroke: "#FFFFFF" }} strokeWidth={2.4} />
              </div>

              {/* Vertical separator */}
              <div className="h-11 w-px hidden sm:block" style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }} />

              {/* Title & Subtitle */}
              <div>
                <h1
                  className="hero-title text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight"
                  style={{ color: "#FFFFFF" }}
                >
                  Quick Actions
                </h1>
                <p
                  className="hero-subtitle text-xs sm:text-sm font-normal mt-1"
                  style={{ color: "#CBD5E1" }}
                >
                  Manage your gym operations with ease and efficiency.
                </p>
              </div>
            </div>
          </div>

          {/* Tagline on the top right */}
          <div className="absolute top-5 right-7 z-20 hidden md:block">
            <span
              className="hero-tagline text-[11px] font-bold tracking-[0.22em] uppercase font-mono"
              style={{ color: "#94A3B8" }}
            >
              STRONGER TOGETHER
            </span>
          </div>
        </div>

        {/* SEARCH AND CATEGORY FILTER BAR */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search actions or modules..."
              value={quickFilterText}
              onChange={(e) => setQuickFilterText(e.target.value)}
              className="w-full h-11 pl-11 pr-8 rounded-full border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-300 shadow-2xs transition-all"
            />
            {quickFilterText && (
              <button
                type="button"
                onClick={() => setQuickFilterText("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Category Filter Pills (All, Front Desk, Members, Finance, Bookings, Staff, Settings) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {[
              { id: "All", label: "All", icon: null },
              { id: "Front Desk", label: "Front Desk", icon: UserCheck },
              { id: "Members", label: "Members", icon: Users },
              { id: "Finance", label: "Finance", icon: CreditCard },
              { id: "Bookings", label: "Bookings", icon: CalendarCheck },
              { id: "Staff", label: "Staff", icon: Dumbbell },
              { id: "Settings", label: "Settings", icon: Settings },
            ].map((cat) => {
              const CatIcon = cat.icon;
              const isActive = selectedCategoryFilter === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryFilter(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                    isActive
                      ? "bg-[#0F172A] text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300"
                  }`}
                >
                  {CatIcon && <CatIcon size={13} className={isActive ? "text-white" : "text-slate-500"} />}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3x3 GRID OF 9 QUICK ACTION CARDS (EXACT MATCH TO IMAGE 4) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredQuickActions.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className={`group relative p-5 rounded-2xl border border-slate-100 bg-white text-left transition-all duration-200 flex flex-col justify-between min-h-[145px] cursor-pointer shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-md hover:border-slate-300 hover:-translate-y-0.5 overflow-hidden ${
                  item.bgGlow || "bg-gradient-to-br from-white via-white to-slate-50"
                }`}
              >
                {/* Subtle soft gradient background in the corner */}
                <div
                  className={`absolute -right-8 -bottom-8 w-32 h-32 rounded-full opacity-40 blur-2xl pointer-events-none ${
                    item.glowDot || "bg-slate-200"
                  }`}
                />

                {/* Card Top: Squircle Icon & Badge */}
                <div className="flex items-center justify-between w-full relative z-10">
                  <div
                    className="quick-action-icon-box w-11 h-11 rounded-2xl shadow-xs group-hover:scale-105 transition-all duration-200"
                    style={{
                      backgroundColor: "#0F172A",
                      background: "#0F172A",
                      color: "#FFFFFF",
                    }}
                  >
                    <Icon size={20} strokeWidth={2.2} style={{ color: "#FFFFFF", stroke: "#FFFFFF" }} />
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border ${
                      item.badgeStyle || "bg-slate-50 text-slate-600 border-slate-200"
                    }`}
                  >
                    {item.dotColor && <span className={`w-1.5 h-1.5 rounded-full ${item.dotColor}`} />}
                    <span>{item.badge}</span>
                  </span>
                </div>

                {/* Card Bottom: Title, Description & Circular Right Arrow */}
                <div className="flex items-end justify-between gap-3 mt-4 relative z-10">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[15px] font-bold text-slate-900 group-hover:text-black transition-colors truncate">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5 font-normal">
                      {item.desc}
                    </p>
                  </div>

                  <span
                    className="quick-action-arrow-btn w-8 h-8 rounded-full flex items-center justify-center group-hover:scale-105 transition-all shadow-xs shrink-0"
                    style={{
                      backgroundColor: "#0F172A",
                      background: "#0F172A",
                      color: "#FFFFFF",
                    }}
                  >
                    <ArrowRight size={13} strokeWidth={2.5} style={{ color: "#FFFFFF", stroke: "#FFFFFF" }} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* BOTTOM FOOTER BAR (EXACT MATCH TO IMAGE 4) */}
        <div className="flex items-center justify-between pt-6 border-t border-slate-200/80 text-[11px] text-slate-400 font-mono tracking-wider uppercase font-semibold">
          <div className="flex items-center gap-2 shrink-0">
            <Dumbbell size={16} className="text-slate-600" />
            <span className="text-slate-600">GYM MANAGEMENT SYSTEM</span>
          </div>
          <div className="h-px flex-1 bg-slate-200 mx-6 hidden sm:block" />
          <div className="shrink-0 text-slate-400 hidden sm:block">
            <span>FITNESS &nbsp;•&nbsp; DISCIPLINE &nbsp;•&nbsp; PROGRESS</span>
          </div>
        </div>
      </div>

      {/* ===================================================================
          3. REAL-TIME GYM ANALYTICS COCKPIT (HOURLY RUSH + ZONE CAPACITY)
          =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT PANE (7 COLS): HOURLY FOOTFALL & RUSH HOUR ANALYTICS */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 shadow-xs flex flex-col justify-between space-y-5">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 size={16} className="text-[#FA2D64]" />
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
                  Gym Floor Traffic & Rush Hour Analytics
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-time athlete footfall distribution across gym operating shift.
              </p>
            </div>

            {/* Timeframe Pill Switcher */}
            <div className="flex items-center gap-1 p-1 bg-slate-50 border border-slate-200 rounded-lg text-xs self-start sm:self-auto">
              {[
                { id: "hourly", label: "Today (Hourly)" },
                { id: "weekly", label: "7-Day Flow" },
                { id: "monthly", label: "Monthly Pace" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setAnalyticsView(tab.id);
                    setHoveredPoint(null);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    analyticsView === tab.id
                      ? "bg-white text-slate-900 shadow-xs border border-slate-300"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Rush status pill & Callout */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span className="text-xs text-slate-700">
                Floor Flow: <span className="text-emerald-600 font-semibold">Moderate (58% Capacity)</span>
              </span>
            </div>
            <span className="text-xs text-slate-500 font-normal flex items-center gap-1.5">
              <Flame size={13} className="text-[#FA2D64]" />
              <span>Evening Rush Window: <strong className="text-slate-700 font-medium">06:00 PM – 08:30 PM</strong></span>
            </span>
          </div>

          {/* Interactive SVG Chart Canvas */}
          {analyticsView === "hourly" ? (
            <div className="relative pt-2">
              {/* Floating Tooltip */}
              {hoveredPoint && (
                <div
                  className="absolute z-20 pointer-events-none -top-1 bg-slate-900 text-white p-2.5 rounded-xl shadow-xl text-xs space-y-1 border border-slate-800 transition-all duration-150"
                  style={{
                    left: `${Math.min(80, Math.max(15, (hoveredPoint.index / hourlyTrafficData.length) * 100))}%`,
                    transform: "translateX(-50%)",
                  }}
                >
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-300 font-mono">
                    <span>{hoveredPoint.data.time}</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#FA2D64]/20 text-[#FA2D64]">
                      {hoveredPoint.data.capacityPct}% Load
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-white flex items-center gap-1.5">
                    <span>{hoveredPoint.data.count} Athletes</span>
                    <span className="text-xs text-slate-400 font-normal">on floor</span>
                  </div>
                  <div className="text-xs text-emerald-400 flex items-center gap-1">
                    <Activity size={12} />
                    <span>{hoveredPoint.data.zone}</span>
                  </div>
                </div>
              )}

              {/* Chart SVG */}
              <div className="w-full h-48 sm:h-52">
                <svg viewBox="0 0 720 200" className="w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0F172A" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#334155" stopOpacity="0.3" />
                    </linearGradient>
                    <linearGradient id="peakBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FA2D64" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#FB7185" stopOpacity="0.4" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Gridlines */}
                  {[15, 30, 45, 60].map((val) => {
                    const y = 160 - (val / 60) * 140;
                    return (
                      <g key={val}>
                        <line
                          x1="35"
                          y1={y}
                          x2="705"
                          y2={y}
                          stroke="#F1F5F9"
                          strokeDasharray="4 4"
                          strokeWidth="1"
                        />
                        <text
                          x="28"
                          y={y + 3}
                          textAnchor="end"
                          fontSize="9"
                          fill="#94A3B8"
                          fontFamily="sans-serif"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Chart Bars */}
                  {hourlyTrafficData.map((item, idx) => {
                    const x = 45 + idx * 37;
                    const barHeight = Math.max(6, (item.count / 60) * 140);
                    const y = 160 - barHeight;
                    const isPeak = item.capacityPct >= 80;
                    const isHovered = hoveredPoint?.index === idx;
                    const isCurrentHour = idx === currentHourIndex;

                    return (
                      <g
                        key={item.time}
                        onMouseEnter={() => setHoveredPoint({ index: idx, data: item })}
                        onMouseLeave={() => setHoveredPoint(null)}
                        className="cursor-pointer"
                      >
                        {/* Hover Column Hitbox */}
                        <rect
                          x={x - 4}
                          y="15"
                          width="28"
                          height="160"
                          fill={isHovered ? "#F8FAFC" : "transparent"}
                          rx="4"
                        />

                        {/* Bar */}
                        <rect
                          x={x}
                          y={y}
                          width="20"
                          height={barHeight}
                          rx="4"
                          fill={isHovered ? "#FA2D64" : isPeak ? "url(#peakBarGrad)" : "url(#barGrad)"}
                          className="transition-all duration-150"
                        />

                        {/* Live Hour Pulsing Ring */}
                        {isCurrentHour && (
                          <g>
                            <circle cx={x + 10} cy={y - 8} r="4" fill="#FA2D64" />
                            <circle cx={x + 10} cy={y - 8} r="8" fill="none" stroke="#FA2D64" strokeWidth="1.5" className="animate-ping opacity-75" />
                          </g>
                        )}

                        {/* X-axis Label (Every 2 hours) */}
                        {idx % 2 === 0 && (
                          <text
                            x={x + 10}
                            y="180"
                            textAnchor="middle"
                            fontSize="9"
                            fontWeight="600"
                            fill={isCurrentHour ? "#FA2D64" : "#64748B"}
                            fontFamily="sans-serif"
                          >
                            {item.label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          ) : analyticsView === "weekly" ? (
            /* Weekly 7-Day Bar comparison */
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-7 gap-2">
                {weeklyTrafficData.map((d) => (
                  <div
                    key={d.day}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center flex flex-col justify-between h-40 hover:border-slate-300 transition-all cursor-pointer"
                  >
                    <div>
                      <span className="text-xs font-semibold text-slate-500">{d.day}</span>
                      <h4 className="text-lg font-bold text-slate-900 mt-1">{d.count}</h4>
                      <span className="text-xs text-slate-400">Athletes</span>
                    </div>

                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden my-2">
                      <div
                        className="h-full rounded-full bg-slate-900"
                        style={{ width: `${Math.min(100, (d.count / 250) * 100)}%` }}
                      />
                    </div>

                    <div>
                      <span className="text-xs text-[#FA2D64] font-medium block">{d.peakHour}</span>
                      <span className="text-xs text-slate-500">{d.avgDuration} avg</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Monthly 4-Week Progress */
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {monthlyTrafficData.map((m) => (
                  <div key={m.week} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between h-36">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600">{m.label}</span>
                        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          {m.growth}
                        </span>
                      </div>
                      <h4 className="text-2xl font-bold text-slate-900 mt-2">{m.count}</h4>
                      <span className="text-xs text-slate-500">Total Check-ins</span>
                    </div>
                    <div className="text-xs text-slate-600 font-normal pt-2 border-t border-slate-200 flex justify-between">
                      <span>Avg Daily: <strong>{m.avgDaily}</strong></span>
                      <span>Active: <strong>{m.activeRate}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Metric Badges */}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-3 text-center sm:text-left">
            <div>
              <span className="text-xs font-medium text-slate-500 block">Peak Surge</span>
              <span className="text-xs sm:text-sm font-semibold text-slate-900 block mt-0.5">06:00 PM – 08:30 PM</span>
              <span className="text-xs text-emerald-600 font-medium">Avg 48 Athletes</span>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 block">Average Session</span>
              <span className="text-xs sm:text-sm font-semibold text-slate-900 block mt-0.5">68 Minutes</span>
              <span className="text-xs text-slate-500 font-normal">Floor duration</span>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 block">Projected Turnout</span>
              <span className="text-xs sm:text-sm font-semibold text-slate-900 block mt-0.5">195 Total Entries</span>
              <span className="text-xs text-emerald-600 font-medium">+14.2% vs yesterday</span>
            </div>
          </div>
        </div>

        {/* RIGHT PANE (5 COLS): ZONE UTILIZATION & CAPACITIES */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 shadow-xs flex flex-col justify-between space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <PieChart size={16} className="text-[#FA2D64]" />
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
                  Zone Utilization & Capacities
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-time occupancy vs member limits per floor.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setConfigModalOpen(true)}
              className="text-xs font-medium text-slate-700 hover:text-[#FA2D64] transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>Manage</span>
              <ArrowRight size={12} />
            </button>
          </div>

          {/* Occupancy Donut / Gauge summary banner */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-4">
            {/* Mini SVG Ring Gauge */}
            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90">
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="transparent"
                  stroke="#E2E8F0"
                  strokeWidth="6"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="transparent"
                  stroke="#FA2D64"
                  strokeWidth="6"
                  strokeDasharray={`${(overallOccupancyPct / 100) * 163.3} 163.3`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-xs font-bold text-slate-900">
                {overallOccupancyPct}%
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900">Overall Gym Load</span>
                <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Optimal Load
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                <strong>{totalOccupied}</strong> of <strong>{totalCapacity}</strong> member floor slots occupied.
              </p>
            </div>
          </div>

          {/* 6 Zones Live Progress List */}
          <div className="space-y-3 divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
            {gymZones.map((zone) => {
              const occPct = Math.min(100, Math.round(((zone.occupiedSlots || 10) / zone.capacity) * 100));
              const isHeavy = occPct >= 75;
              const isMid = occPct >= 50 && occPct < 75;

              return (
                <div key={zone.id} className="pt-3 first:pt-0">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="min-w-0 pr-2">
                      <h4 className="font-semibold text-slate-900 truncate text-sm">
                        {zone.name}
                      </h4>
                      <span className="text-xs text-slate-500 block">
                        {zone.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono font-medium text-slate-700">
                        {zone.occupiedSlots || 10} / {zone.capacity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedZoneForCheckin(zone)}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white hover:bg-slate-900 text-slate-700 hover:text-white border border-slate-200 transition-colors cursor-pointer"
                        title="Quick check-in to this zone"
                      >
                        + Check In
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isHeavy ? "bg-[#FA2D64]" : isMid ? "bg-[#F59E0B]" : "bg-[#10B981]"
                      }`}
                      style={{ width: `${occPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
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
              className="relative w-full max-w-lg bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-2xl space-y-5 font-sans"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedZoneForCheckin(null)}
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer transition-colors"
              >
                <X size={16} />
              </button>

              {/* Header */}
              <div>
                <span className="text-xs font-semibold text-[#FA2D64] block">
                  {selectedZoneForCheckin.category}
                </span>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight mt-0.5">
                  {selectedZoneForCheckin.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {selectedZoneForCheckin.surface} • Operating Hours: {selectedZoneForCheckin.timings}
                </p>
              </div>

              {/* Occupancy Indicator Banner */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 block">Current Workout Load</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {selectedZoneForCheckin.occupiedSlots || 18} of {selectedZoneForCheckin.capacity} Members Active
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Access Status</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {selectedZoneForCheckin.rateText || "Included with Pass"}
                  </span>
                </div>
              </div>

              {/* Gym Checkin Form */}
              <form onSubmit={handleConfirmGymCheckin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Select Gym Member / Athlete
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter athlete name or select registered member..."
                    value={checkinForm.athleteName}
                    onChange={(e) => setCheckinForm({ ...checkinForm, athleteName: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64] bg-white transition-all placeholder:text-slate-400"
                  />
                  {customers.length > 0 && !checkinForm.athleteName && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="text-xs text-slate-400 self-center mr-1">Quick pick:</span>
                      {customers.slice(0, 3).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setCheckinForm({ ...checkinForm, athleteName: c.name, athleteId: c.id })}
                          className="px-2.5 py-0.5 rounded-md text-xs bg-rose-50 hover:bg-rose-100 text-[#FA2D64] font-medium transition-colors cursor-pointer"
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Assigned Locker
                    </label>
                    <select
                      value={checkinForm.lockerNumber}
                      onChange={(e) => setCheckinForm({ ...checkinForm, lockerNumber: e.target.value })}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64] bg-white transition-all cursor-pointer"
                    >
                      <option value="Locker #14">Locker #14 (Men's)</option>
                      <option value="Locker #22">Locker #22 (Women's)</option>
                      <option value="Locker #08">Locker #08 (VIP)</option>
                      <option value="No Locker Needed">No Locker Needed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Workout Mode
                    </label>
                    <select
                      value={checkinForm.workoutType}
                      onChange={(e) => setCheckinForm({ ...checkinForm, workoutType: e.target.value })}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64] bg-white transition-all cursor-pointer"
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
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#FA2D64] hover:bg-[#E02454] text-white text-sm font-semibold transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                  >
                    <Check size={15} />
                    <span>Check In & Issue Gym Pass</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===================================================================
          MODAL 2: MANAGE GYM ZONES CONFIG MODAL
          =================================================================== */}
      <AnimatePresence>
        {configModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto font-sans"
            >
              {/* Close */}
              <button
                type="button"
                onClick={() => setConfigModalOpen(false)}
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer transition-colors"
              >
                <X size={16} />
              </button>

              <div>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                  Manage Gym Zones & Facility Capacities
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Adjust member floor limits, operating schedules, and live zone statuses.
                </p>
              </div>

              <div className="space-y-3.5 divide-y divide-slate-100">
                {gymZones.map((zone, idx) => (
                  <div key={zone.id} className="pt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-[#FA2D64] block">
                        {zone.category}
                      </span>
                      <h4 className="text-sm font-semibold text-slate-900">
                        {zone.name}
                      </h4>
                      <span className="text-xs text-slate-500 block mt-0.5">{zone.surface}</span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-600">Capacity:</span>
                        <input
                          type="number"
                          value={zone.capacity}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setGymZones((prev) =>
                              prev.map((z, i) => (i === idx ? { ...z, capacity: val } : z))
                            );
                          }}
                          className="w-16 h-9 px-2 text-xs font-bold text-slate-900 border border-slate-300 rounded-lg text-center outline-none focus:border-[#FA2D64]"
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
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          zone.status === "Active"
                            ? "bg-rose-50 text-[#FA2D64] border-rose-200"
                            : "bg-red-50 text-red-600 border-red-200"
                        }`}
                      >
                        {zone.status}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfigModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveZoneConfig(gymZones)}
                  className="px-5 py-2.5 rounded-xl bg-[#FA2D64] hover:bg-[#E02454] text-white text-sm font-semibold transition-colors cursor-pointer shadow-xs"
                >
                  Save Gym Configurations
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===================================================================
          MODAL 3: TODAY'S GYM WORKOUT ENTRIES ROSTER
          =================================================================== */}
      <AnimatePresence>
        {workoutEntriesModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-2xl space-y-4 font-sans"
            >
              <button
                type="button"
                onClick={() => setWorkoutEntriesModalOpen(false)}
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer transition-colors"
              >
                <X size={16} />
              </button>

              <div>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                  Today's Gym Floor Check-ins ({workoutEntries.length})
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Active members currently working out across gym fitness zones.
                </p>
              </div>

              <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                {workoutEntries.length === 0 ? (
                  <div className="py-10 text-center text-slate-400 font-medium text-xs">
                    No active workout sessions recorded on the gym floor today.
                  </div>
                ) : (
                  workoutEntries.map((entry) => (
                    <div key={entry.id} className="py-3 flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900">
                          {entry.athlete}
                        </h4>
                        <span className="text-xs text-slate-500 block mt-0.5">
                          {entry.zoneName}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-mono font-medium text-slate-900 block">{entry.time}</span>
                        <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {entry.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setWorkoutEntriesModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-medium text-slate-800 cursor-pointer transition-colors"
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
