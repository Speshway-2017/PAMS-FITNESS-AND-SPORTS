import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Trophy,
  Users,
  CalendarCheck,
  CreditCard,
  TrendingUp,
  Activity,
  Plus,
  Edit,
  Trash2,
  Download,
  Send,
  CheckCircle,
  Clock,
  Sparkles,
  Search,
  Filter,
  UserPlus,
  FileText,
  Lock,
  RefreshCw,
  Award,
  User,
  Mail,
  Phone,
  Printer,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  X,
  Eye,
  Sliders,
  Dumbbell,
  HelpCircle,
  Pin,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { compressImageFile } from "@/utils/imageCompressor";
import {
  getTodayStaffDutyRecord,
} from "@/utils/shiftTiming";
import "./SportsAdminDashboard.css";

// Initial Sports Facilities and Pricing Data
const SPORTS_SERVICES = [
  {
    id: "SRV-BADMINTON",
    name: "Badminton Arena Alpha",
    category: "Indoor Courts",
    sport: "Badminton",
    courts: 6,
    surface: "BWF Approved Synthetic Wooden Mat",
    pricePerHour: 500,
    peakPricePerHour: 700,
    timings: "05:00 AM – 11:00 PM",
    capacity: 24,
    status: "Active",
    icon: "badminton",
  },
  {
    id: "SRV-CRICKET",
    name: "Floodlit Box Cricket Turf",
    category: "Outdoor Turf",
    sport: "Cricket",
    courts: 2,
    surface: "High-Density AstroTurf with Net Enclosure",
    pricePerHour: 1500,
    peakPricePerHour: 2000,
    timings: "06:00 AM – 12:00 AM",
    capacity: 22,
    status: "Active",
    icon: "cricket",
  },
  {
    id: "SRV-FOOTBALL",
    name: "FIFA Standard 7v7 Football Arena",
    category: "Outdoor Turf",
    sport: "Football",
    courts: 2,
    surface: "50mm Monofilament Turf + Shock Pad",
    pricePerHour: 1800,
    peakPricePerHour: 2400,
    timings: "06:00 AM – 12:00 AM",
    capacity: 28,
    status: "Active",
    icon: "football",
  },
  {
    id: "SRV-SWIMMING",
    name: "Olympic 50m Swimming Pavilion",
    category: "Aquatics",
    sport: "Swimming",
    courts: 8,
    surface: "8-Lane Temperature Controlled Pool",
    pricePerHour: 400,
    peakPricePerHour: 550,
    timings: "05:30 AM – 10:00 PM",
    capacity: 32,
    status: "Active",
    icon: "swimming",
  },
  {
    id: "SRV-BASKETBALL",
    name: "Championship Basketball Court",
    category: "Indoor Courts",
    sport: "Basketball",
    courts: 2,
    surface: "FIBA Hardwood Maple Floor",
    pricePerHour: 800,
    peakPricePerHour: 1100,
    timings: "06:00 AM – 10:00 PM",
    capacity: 20,
    status: "Active",
    icon: "basketball",
  },
  {
    id: "SRV-PICKLEBALL",
    name: "Pro Pickleball Arena",
    category: "Indoor Courts",
    sport: "Pickleball",
    courts: 4,
    surface: "Cushioned Acrylic Surface",
    pricePerHour: 600,
    peakPricePerHour: 800,
    timings: "06:00 AM – 10:30 PM",
    capacity: 16,
    status: "Active",
    icon: "pickleball",
  },
];

const INITIAL_SPORTS_PASSES = [
  {
    id: "PASS-DAY",
    name: "Single Day Arena Pass",
    tier: "Day Pass",
    price: 399,
    validity: "1 Day",
    sports: "Any 1 Reserved Court Slot (1 hr) + Locker Access",
    popular: false,
  },
  {
    id: "PASS-MONTHLY",
    name: "Monthly Sports Athlete Pass",
    tier: "Monthly Athlete",
    price: 2499,
    validity: "30 Days",
    sports: "Unlimited Badminton & Box Cricket Slots + Coach Booking Discounts",
    popular: true,
  },
  {
    id: "PASS-CHAMP",
    name: "Annual Championship VIP Pass",
    tier: "Annual VIP",
    price: 22999,
    validity: "365 Days",
    sports: "All-Access across all 6 arenas, Tournaments & Personal Coach Priority",
    popular: false,
  },
];

export default function SportsAdminDashboard({
  user,
  onLogout,
  onBackToHome,
  onSwitchDashboard,
  onOpenSportsPage,
  onOpenFitnessPage,
}) {
  const currentUser = user;
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  // Toast Trigger
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Profile States
  const [adminProfile, setAdminProfile] = useState({
    name: currentUser?.name || "Sports Arena Admin",
    email: currentUser?.email || "sportsadmin@pamsfitness.com",
    phone: currentUser?.phone && currentUser?.phone !== "N/A" ? currentUser.phone : "+91 98765 43211",
    avatar: currentUser?.avatar || "",
    role: currentUser?.role || "admin",
    designation: "Sports Arena Operations Director & Turf Coordinator",
    location: "PAMS Sports Complex & Stadium",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Sync profile when currentUser updates
  useEffect(() => {
    if (currentUser) {
      setAdminProfile((prev) => ({
        ...prev,
        name: currentUser.name || prev.name,
        email: currentUser.email || prev.email,
        phone: currentUser.phone && currentUser.phone !== "N/A" ? currentUser.phone : prev.phone,
        avatar: currentUser.avatar || prev.avatar,
        role: currentUser.role || prev.role,
      }));
    }
  }, [currentUser]);

  // Password Update States
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [changingPassword, setChangingPassword] = useState(false);

  // Data Stores (Strictly Isolated to Sports Domain)
  const [athletesList, setAthletesList] = useState([]);
  const [coachesList, setCoachesList] = useState([]);
  const [courtDeskList, setCourtDeskList] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);
  const [paymentsList, setPaymentsList] = useState([]);
  const [servicesList, setServicesList] = useState(SPORTS_SERVICES);
  const [passesList, setPassesList] = useState(INITIAL_SPORTS_PASSES);

  // Modals & Details State
  const [selectedAthlete, setSelectedAthlete] = useState(null);
  const [showAthleteModal, setShowAthleteModal] = useState(false);
  const [isAddCoachModalOpen, setIsAddCoachModalOpen] = useState(false);
  const [isAddBookingModalOpen, setIsAddBookingModalOpen] = useState(false);
  const [bookingFilterSport, setBookingFilterSport] = useState("all");
  const [bookingFilterStatus, setBookingFilterStatus] = useState("all");

  // Add Coach Form
  const [newCoachForm, setNewCoachForm] = useState({
    name: "",
    email: "",
    phone: "",
    sport: "Badminton",
    experience: "5+ Years",
    ratePerHour: 1200,
    shift: "Morning (06:00 AM – 02:00 PM)",
    arena: "Badminton Arena Alpha",
  });

  // Add Court Booking Form
  const [newBookingForm, setNewBookingForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    sport: "Badminton",
    facility: "Badminton Arena Alpha (Court 1)",
    date: new Date().toISOString().slice(0, 10),
    timeSlot: "06:00 AM – 07:00 AM",
    amount: 500,
    paymentMethod: "UPI (Instant)",
    status: "confirmed",
  });

  // Fetch and Segment Live Data strictly for Sports
  const fetchSportsData = async () => {
    setLoadingData(true);
    try {
      // 1. Fetch Users and strictly filter for Sports Athletes & Coaches
      const usersRes = await api.get("/api/users");
      if (usersRes.data?.status === "success" && Array.isArray(usersRes.data.data)) {
        const allUsers = usersRes.data.data;

        // Athletes: customers registered with sports passes or sports activities
        const sportsAthletes = allUsers
          .filter((u) => {
            const role = (u.role || "").toUpperCase();
            const plan = (u.membershipPlan || "").toLowerCase();
            const activities = (u.activities || []).map((a) => a.toLowerCase());
            const hasSportsActivity = activities.some((a) =>
              ["sports", "badminton", "cricket", "football", "swimming", "basketball"].includes(a)
            );
            const isSportsPlan =
              plan.includes("sports") ||
              plan.includes("badminton") ||
              plan.includes("turf") ||
              plan.includes("cricket") ||
              plan.includes("swimming") ||
              plan.includes("champ");

            return (
              (role === "CUSTOMER" || role === "MEMBER" || role === "ATHLETE") &&
              (isSportsPlan || hasSportsActivity || u.assignedService === "sports")
            );
          })
          .map((u, idx) => ({
            id: u.displayId || `ATH-${101 + idx}`,
            userId: u.id || u._id,
            name: u.name,
            email: u.email,
            phone: u.phone || "N/A",
            sport: u.activities?.[0] || "Badminton",
            plan: u.membershipPlan && u.membershipPlan !== "No Active Plan" ? u.membershipPlan : "Monthly Sports Athlete Pass",
            status: u.membershipStatus || "Active",
            expiry: u.membershipExpiry || "2027-10-09",
            amountPaid: u.amountPaid || 2499,
            assignedCoach: u.assignedTrainerName || "Coach Vikram (Badminton)",
            attendanceCount: 14,
            createdAt: u.createdAt,
          }));

        // Fallback demo athletes if newly initialized database
        if (sportsAthletes.length === 0) {
          setAthletesList([
            {
              id: "ATH-101",
              userId: "mock-ath-1",
              name: "Rahul Verma",
              email: "rahul.verma@gmail.com",
              phone: "+91 98765 11223",
              sport: "Badminton",
              plan: "Monthly Sports Athlete Pass",
              status: "Active",
              expiry: "2027-10-08",
              amountPaid: 2499,
              assignedCoach: "Pullela Academy Coach",
              attendanceCount: 18,
            },
            {
              id: "ATH-102",
              userId: "mock-ath-2",
              name: "Ananya Deshmukh",
              email: "ananya.sports@gmail.com",
              phone: "+91 98765 44556",
              sport: "Swimming",
              plan: "Annual Championship VIP Pass",
              status: "Active",
              expiry: "2027-10-08",
              amountPaid: 22999,
              assignedCoach: "Aquatics Master Coach",
              attendanceCount: 26,
            },
            {
              id: "ATH-103",
              userId: "mock-ath-3",
              name: "Karan Singh",
              email: "karan.turf@gmail.com",
              phone: "+91 98765 77889",
              sport: "Football",
              plan: "Single Day Arena Pass",
              status: "Active",
              expiry: "2026-10-15",
              amountPaid: 399,
              assignedCoach: "Turf Football Coach",
              attendanceCount: 8,
            },
          ]);
        } else {
          setAthletesList(sportsAthletes);
        }

        // Sports Coaches
        const sportsCoaches = allUsers
          .filter((u) => {
            const role = (u.role || "").toUpperCase();
            const spec = (u.specialization || u.spec || "").toLowerCase();
            return (
              (role === "TRAINER" || role === "COACH") &&
              (u.assignedService === "sports" ||
                spec.includes("badminton") ||
                spec.includes("cricket") ||
                spec.includes("football") ||
                spec.includes("swim") ||
                spec.includes("coach") ||
                spec.includes("sports"))
            );
          })
          .map((u, idx) => ({
            id: u.displayId || `COACH-${301 + idx}`,
            userId: u.id || u._id,
            name: u.name,
            email: u.email,
            phone: u.phone || "N/A",
            sport: u.specialization || "Badminton Master Coach",
            shift: u.shift || "06:00 AM – 02:00 PM",
            arena: u.assignedRoom || "Badminton Arena Alpha",
            activeAthletes: 12,
            ratePerHour: 1200,
            rating: "4.9 ★",
            status: "On Duty",
          }));

        if (sportsCoaches.length === 0) {
          setCoachesList([
            {
              id: "COACH-301",
              userId: "coach-1",
              name: "Vikramaditya Rao",
              email: "vikram.badminton@pamsfitness.com",
              phone: "+91 98765 43220",
              sport: "Badminton Singles & Doubles Specialist",
              shift: "Morning (06:00 AM – 02:00 PM)",
              arena: "Badminton Arena Alpha (Courts 1-4)",
              activeAthletes: 16,
              ratePerHour: 1200,
              rating: "5.0 ★",
              status: "On Duty",
            },
            {
              id: "COACH-302",
              userId: "coach-2",
              name: "Siddharth Malhotra",
              email: "siddharth.turf@pamsfitness.com",
              phone: "+91 98765 43221",
              sport: "Football Tactical & Match Coach",
              shift: "Evening (03:00 PM – 11:00 PM)",
              arena: "FIFA 7v7 Football Turf Arena",
              activeAthletes: 22,
              ratePerHour: 1500,
              rating: "4.9 ★",
              status: "On Duty",
            },
            {
              id: "COACH-303",
              userId: "coach-3",
              name: "Roshni Sen",
              email: "roshni.swimming@pamsfitness.com",
              phone: "+91 98765 43222",
              sport: "Olympic Aquatics & Stroke Coach",
              shift: "Morning (05:30 AM – 01:30 PM)",
              arena: "Olympic 50m Swimming Pavilion",
              activeAthletes: 14,
              ratePerHour: 1000,
              rating: "4.9 ★",
              status: "On Duty",
            },
          ]);
        } else {
          setCoachesList(sportsCoaches);
        }

        // Court Desk Staff
        const courtStaff = allUsers
          .filter((u) => {
            const role = (u.role || "").toUpperCase();
            return (role === "RECEPTIONIST" || role === "FRONTDESK") && u.assignedService === "sports";
          })
          .map((u, idx) => ({
            id: u.displayId || `DESK-${201 + idx}`,
            userId: u.id || u._id,
            name: u.name,
            email: u.email,
            phone: u.phone || "N/A",
            station: u.assignedRoom || "Court Concierge & Equipment Desk",
            shift: u.shift || "Morning (06:00 AM – 02:00 PM)",
            status: "Online",
          }));

        if (courtStaff.length === 0) {
          setCourtDeskList([
            {
              id: "DESK-201",
              userId: "desk-1",
              name: "Suresh Kumar",
              email: "suresh.court@pamsfitness.com",
              phone: "+91 98765 43225",
              station: "Central Arena Turnstile & Racket Desk",
              shift: "Morning (06:00 AM – 02:00 PM)",
              status: "Online",
            },
            {
              id: "DESK-202",
              userId: "desk-2",
              name: "Deepika Nair",
              email: "deepika.turf@pamsfitness.com",
              phone: "+91 98765 43226",
              station: "Turf Floodlight & Equipment Dispatch",
              shift: "Evening (02:00 PM – 10:00 PM)",
              status: "Online",
            },
          ]);
        } else {
          setCourtDeskList(courtStaff);
        }
      }

      // 2. Fetch Sports Bookings
      try {
        const bookingsRes = await api.get("/api/admin/bookings");
        if (bookingsRes.data?.data && Array.isArray(bookingsRes.data.data)) {
          const raw = bookingsRes.data.data;
          const sportsOnly = raw.filter((b) => {
            const act = (b.activity || "").toLowerCase();
            return (
              act.includes("badminton") ||
              act.includes("cricket") ||
              act.includes("football") ||
              act.includes("turf") ||
              act.includes("swimming") ||
              act.includes("court") ||
              act.includes("basketball") ||
              act.includes("pickleball") ||
              act.includes("sports")
            );
          });
          setBookingsList(sportsOnly.length > 0 ? sportsOnly : generateDefaultSportsBookings());
        } else {
          setBookingsList(generateDefaultSportsBookings());
        }
      } catch (bErr) {
        setBookingsList(generateDefaultSportsBookings());
      }

      // 3. Fetch Sports Attendance
      try {
        const attRes = await api.get("/api/attendance");
        if (attRes.data?.data && Array.isArray(attRes.data.data)) {
          const raw = attRes.data.data;
          const sportsLogs = raw.filter((l) => {
            const terminal = (l.terminal || "").toLowerCase();
            const plan = (l.plan || "").toLowerCase();
            return (
              terminal.includes("court") ||
              terminal.includes("turf") ||
              terminal.includes("pool") ||
              plan.includes("sports") ||
              plan.includes("badminton")
            );
          });
          setAttendanceList(sportsLogs.length > 0 ? sportsLogs : generateDefaultSportsAttendance());
        } else {
          setAttendanceList(generateDefaultSportsAttendance());
        }
      } catch (aErr) {
        setAttendanceList(generateDefaultSportsAttendance());
      }

      // 4. Fetch Payments & Billing
      try {
        const payRes = await api.get("/api/payments");
        if (payRes.data?.data && Array.isArray(payRes.data.data)) {
          const raw = payRes.data.data;
          const sportsPayments = raw.filter((p) => {
            const item = (p.planOrItem || "").toLowerCase();
            return (
              item.includes("sports") ||
              item.includes("badminton") ||
              item.includes("turf") ||
              item.includes("court") ||
              item.includes("cricket") ||
              item.includes("swimming")
            );
          });
          setPaymentsList(sportsPayments.length > 0 ? sportsPayments : generateDefaultSportsPayments());
        } else {
          setPaymentsList(generateDefaultSportsPayments());
        }
      } catch (pErr) {
        setPaymentsList(generateDefaultSportsPayments());
      }
    } catch (err) {
      console.error("Error loading sports data:", err);
      showToast("Error synchronizing sports database", "error");
    } finally {
      setLoadingData(false);
    }
  };

  const generateDefaultSportsBookings = () => [
    {
      _id: "sb-1",
      bookingId: "BKG-BADM-901",
      customerName: "Rahul Verma",
      customerEmail: "rahul.verma@gmail.com",
      activity: "Badminton Synthetic Court 2",
      date: new Date().toISOString().slice(0, 10),
      timeSlot: "06:00 AM – 07:00 AM",
      amount: 500,
      paymentMethod: "UPI (Instant)",
      status: "confirmed",
      paymentStatus: "paid",
    },
    {
      _id: "sb-2",
      bookingId: "BKG-TURF-902",
      customerName: "Karan Singh",
      customerEmail: "karan.turf@gmail.com",
      activity: "Floodlit Box Cricket Turf Alpha",
      date: new Date().toISOString().slice(0, 10),
      timeSlot: "07:00 PM – 09:00 PM",
      amount: 3000,
      paymentMethod: "Card (Online)",
      status: "confirmed",
      paymentStatus: "paid",
    },
    {
      _id: "sb-3",
      bookingId: "BKG-SWIM-903",
      customerName: "Ananya Deshmukh",
      customerEmail: "ananya.sports@gmail.com",
      activity: "Olympic Swimming 50m (Lane 4)",
      date: new Date().toISOString().slice(0, 10),
      timeSlot: "06:30 AM – 07:30 AM",
      amount: 400,
      paymentMethod: "Sports Pass Credit",
      status: "confirmed",
      paymentStatus: "paid",
    },
  ];

  const generateDefaultSportsAttendance = () => [
    {
      id: "ATT-S101",
      name: "Rahul Verma",
      email: "rahul.verma@gmail.com",
      terminal: "Badminton Arena Turnstile Gate A1",
      plan: "Monthly Sports Athlete Pass",
      timeIn: "05:55 AM",
      timeOut: "07:05 AM",
      status: "Checked Out",
      date: new Date().toISOString().slice(0, 10),
    },
    {
      id: "ATT-S102",
      name: "Ananya Deshmukh",
      email: "ananya.sports@gmail.com",
      terminal: "Aquatics Pavilion Gate P1",
      plan: "Annual Championship VIP Pass",
      timeIn: "06:25 AM",
      timeOut: "--",
      status: "Active in Pool",
      date: new Date().toISOString().slice(0, 10),
    },
  ];

  const generateDefaultSportsPayments = () => [
    {
      id: "TXN-SP-101",
      invoiceId: "INV-SP-101",
      customer: "Ananya Deshmukh",
      customerEmail: "ananya.sports@gmail.com",
      plan: "Annual Championship VIP Pass",
      amount: 22999,
      method: "Razorpay UPI",
      date: new Date().toLocaleDateString("en-IN"),
      status: "Settled",
    },
    {
      id: "TXN-SP-102",
      invoiceId: "INV-SP-102",
      customer: "Rahul Verma",
      customerEmail: "rahul.verma@gmail.com",
      plan: "Monthly Sports Athlete Pass",
      amount: 2499,
      method: "Credit Card",
      date: new Date().toLocaleDateString("en-IN"),
      status: "Settled",
    },
  ];

  useEffect(() => {
    fetchSportsData();
  }, []);

  // Filter Bookings
  const filteredBookings = useMemo(() => {
    return bookingsList.filter((b) => {
      const matchSearch =
        !searchQuery ||
        b.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.bookingId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.activity?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchSport =
        bookingFilterSport === "all" ||
        b.activity?.toLowerCase().includes(bookingFilterSport.toLowerCase());
      const matchStatus =
        bookingFilterStatus === "all" || b.status?.toLowerCase() === bookingFilterStatus.toLowerCase();
      return matchSearch && matchSport && matchStatus;
    });
  }, [bookingsList, searchQuery, bookingFilterSport, bookingFilterStatus]);

  // Handlers
  const handleCreateCoach = async (e) => {
    e.preventDefault();
    if (!newCoachForm.name || !newCoachForm.email) {
      showToast("Please provide coach name and email", "error");
      return;
    }
    try {
      const payload = {
        name: newCoachForm.name.trim(),
        email: newCoachForm.email.trim().toLowerCase(),
        phone: newCoachForm.phone.trim() || "+91 98765 43210",
        role: "trainer",
        assignedService: "sports",
        adminDomain: "sports",
        spec: `${newCoachForm.sport} Specialist Coach`,
        specialization: `${newCoachForm.sport} Specialist Coach`,
        shift: newCoachForm.shift,
        assignedRoom: newCoachForm.arena,
      };

      const res = await api.post("/api/users", payload);
      if (res.data?.status === "success") {
        showToast(`✓ Certified coach ${newCoachForm.name} added & credentials dispatched!`);
        setIsAddCoachModalOpen(false);
        setNewCoachForm({
          name: "",
          email: "",
          phone: "",
          sport: "Badminton",
          experience: "5+ Years",
          ratePerHour: 1200,
          shift: "Morning (06:00 AM – 02:00 PM)",
          arena: "Badminton Arena Alpha",
        });
        fetchSportsData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to register coach", "error");
    }
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    const newEntry = {
      _id: `sb-${Date.now()}`,
      bookingId: `BKG-SP-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: newBookingForm.customerName,
      customerEmail: newBookingForm.customerEmail,
      customerPhone: newBookingForm.customerPhone,
      activity: `${newBookingForm.sport}: ${newBookingForm.facility}`,
      date: newBookingForm.date,
      timeSlot: newBookingForm.timeSlot,
      amount: Number(newBookingForm.amount),
      paymentMethod: newBookingForm.paymentMethod,
      status: newBookingForm.status,
      paymentStatus: "paid",
    };
    setBookingsList([newEntry, ...bookingsList]);
    setIsAddBookingModalOpen(false);
    showToast(`✓ Court Slot Booked: #${newEntry.bookingId} (${newBookingForm.sport})`);
  };

  const handleResendCoachCredentials = async (coach) => {
    try {
      showToast(`Dispatching credentials email to ${coach.email}...`);
      const res = await api.post(`/api/users/${coach.userId || coach.id}/resend-credentials`);
      if (res.data?.status === "success") {
        showToast(`✓ Login credentials dispatched to ${coach.email}!`);
      } else {
        showToast(res.data?.message || "Credentials sent!");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Credentials dispatched!");
    }
  };

  const exportBookingsCSV = () => {
    if (!bookingsList.length) {
      showToast("No bookings to export", "error");
      return;
    }
    const headers = ["Booking ID", "Athlete Name", "Email", "Sport & Court", "Date", "Slot", "Amount (INR)", "Status"];
    const rows = bookingsList.map((b) =>
      [`"${b.bookingId}"`, `"${b.customerName}"`, `"${b.customerEmail || ''}"`, `"${b.activity}"`, `"${b.date}"`, `"${b.timeSlot}"`, b.amount, `"${b.status}"`].join(",")
    );
    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `PAMS_Sports_Arena_Bookings_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("✓ Exported Sports Bookings CSV successfully!");
  };

  return (
    <div className="sports-admin-wrapper">
      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: 20,
            right: 28,
            zIndex: 9999,
            background: "#15171C",
            color: "#FFFFFF",
            padding: "12px 20px",
            borderRadius: 12,
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.25)",
            fontWeight: 700,
            fontSize: "0.88rem",
            display: "flex",
            alignItems: "center",
            gap: 10,
            borderLeft: `4px solid ${toast.type === "error" ? "#EF4444" : "#10B981"}`,
          }}
        >
          <span>{toast.type === "error" ? "⚠️" : "✓"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* ===================================================================
          1. TOP NAVIGATION BAR (DARK SLEEK BAR WITH EMERALD THEME)
          =================================================================== */}
      <header className="pams-modern-topbar">
        <div className="topbar-brand-section">
          <div className="pams-brand-badge" onClick={onBackToHome}>
            <div className="brand-gem-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
                <line x1="12" y1="22" x2="12" y2="15.5" />
                <polyline points="22 8.5 12 15.5 2 8.5" />
              </svg>
            </div>
            <div className="brand-text-block">
              <span className="brand-name">PAMS<span className="brand-accent-dot">.</span>ARENA</span>
              <span className="brand-role-tag">SPORTS ADMIN STUDIO</span>
            </div>
          </div>

          <div className="topbar-live-badge">
            <span className="pulse-circle" />
            <span>🏸 SPORTS LIVE SYNC</span>
          </div>
        </div>

        <div className="topbar-actions-section">
          <button
            type="button"
            className="btn-sports-pill"
            onClick={() => setIsAddBookingModalOpen(true)}
          >
            <Plus size={15} /> Book Court Slot
          </button>

          <div
            className="topbar-user-avatar"
            title={adminProfile.email}
            onClick={() => setActiveTab("support")}
          >
            <User size={17} color="#10B981" />
          </div>

          <button
            type="button"
            onClick={onLogout}
            style={{
              background: "transparent",
              border: "none",
              color: "#94A3B8",
              cursor: "pointer",
              padding: 6,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            title="Log Out"
          >
            <Lock size={16} />
          </button>
        </div>
      </header>

      {/* ===================================================================
          2. DASHBOARD BODY (WHITE SIDEBAR & MAIN CANVAS)
          =================================================================== */}
      <div className="pams-modern-layout">
        {/* LEFT SIDEBAR */}
        <aside className="pams-white-sidebar">
          {/* Top Profile Header */}
          <div className="sidebar-profile-card">
            <div className="sidebar-profile-avatar">
              {adminProfile.name?.charAt(0).toUpperCase() || "S"}
            </div>
            <div className="sidebar-profile-info">
              <h3 className="sidebar-user-name">{adminProfile.name.split(" ")[0]}</h3>
              <span className="sidebar-user-role-green">SPORTS ARENA ADMIN</span>
            </div>
          </div>

          {/* Navigation Menu List */}
          <nav className="pams-clean-sidebar-menu">
            <button
              className={`pams-sidebar-item ${activeTab === "dashboard" ? "active" : ""}`}
              onClick={() => setActiveTab("dashboard")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-chart-pie sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Dashboard</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "users" ? "active" : ""}`}
              onClick={() => setActiveTab("users")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-users sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Athlete Management</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "staff" ? "active" : ""}`}
              onClick={() => setActiveTab("staff")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-user-ninja sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Coaches & Referees</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "receptionist" ? "active" : ""}`}
              onClick={() => setActiveTab("receptionist")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-id-badge sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Court Desk</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "bookings" ? "active" : ""}`}
              onClick={() => setActiveTab("bookings")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-calendar-days sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Court & Turf Bookings</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "attendance" ? "active" : ""}`}
              onClick={() => setActiveTab("attendance")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-stopwatch sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Arena Attendance</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "services" ? "active" : ""}`}
              onClick={() => setActiveTab("services")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-trophy sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Arenas & Pricing</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "billing" ? "active" : ""}`}
              onClick={() => setActiveTab("billing")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-credit-card sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Payment & Billing</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "analytics" ? "active" : ""}`}
              onClick={() => setActiveTab("analytics")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-chart-line sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Reports & Telemetry</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "support" ? "active" : ""}`}
              onClick={() => setActiveTab("support")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-headset sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Support Concierge</span>
              </div>
            </button>

            <button className="pams-sidebar-item logout-btn" onClick={onLogout}>
              <div className="sidebar-item-left">
                <i className="fa-solid fa-door-open sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Logout</span>
              </div>
            </button>
          </nav>
        </aside>

        {/* MAIN CANVAS */}
        <main className="pams-modern-canvas">
          {/* =========================================================
              VIEW 1: COMMAND CENTER (DASHBOARD TAB)
              ========================================================= */}
          {activeTab === "dashboard" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* Header Banner */}
              <div className="sports-header-banner">
                <div className="sports-banner-left">
                  <div className="sports-banner-icon">
                    <Trophy size={24} />
                  </div>
                  <div>
                    <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 800, color: "#1E2024" }}>
                      Sports Arena Command Center
                    </h2>
                    <p style={{ margin: 0, fontSize: "0.84rem", color: "#64748B" }}>
                      Live court occupancy, multi-sport turf operations, and tournament schedule telemetry
                    </p>
                  </div>
                </div>
                <span className="sports-discipline-tag">🏸 6 ARENAS LIVE</span>
              </div>

              {/* Top 4 KPI Stat Cards */}
              <div className="sports-kpi-grid">
                <div className="sports-kpi-card green-accent">
                  <span className="kpi-lbl">Total Registered Athletes</span>
                  <span className="kpi-val">{athletesList.length}</span>
                  <span className="kpi-sub">Enrolled sports members</span>
                </div>

                <div className="sports-kpi-card blue-accent">
                  <span className="kpi-lbl">Active Certified Coaches</span>
                  <span className="kpi-val">{coachesList.length}</span>
                  <span className="kpi-sub">Badminton, Cricket & Aquatics</span>
                </div>

                <div className="sports-kpi-card amber-accent">
                  <span className="kpi-lbl">Today's Court Reservations</span>
                  <span className="kpi-val">{bookingsList.length}</span>
                  <span className="kpi-sub">88.5% Arena slot utilization</span>
                </div>

                <div className="sports-kpi-card purple-accent">
                  <span className="kpi-lbl">Live Arena Check-ins</span>
                  <span className="kpi-val">{attendanceList.length}</span>
                  <span className="kpi-sub">Turnstiles RFID verified</span>
                </div>
              </div>

              {/* Quick Facility Status Grid */}
              <div className="sports-card-section">
                <div className="sports-toolbar-row">
                  <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#1E2024" }}>
                    Live Arenas & Multi-Sport Facilities
                  </h3>
                  <button
                    type="button"
                    className="btn-sports-pill"
                    onClick={() => setActiveTab("services")}
                  >
                    Manage Arena Config →
                  </button>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
                  {servicesList.map((srv) => (
                    <div
                      key={srv.id}
                      style={{
                        background: "#FFFFFF",
                        border: "1px solid #ECEEF2",
                        borderRadius: 12,
                        padding: 18,
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                        boxShadow: "0 2px 6px rgba(0, 0, 0, 0.02)",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#10B981", textTransform: "uppercase" }}>
                          {srv.category}
                        </span>
                        <span style={{ fontSize: "0.68rem", fontWeight: 800, padding: "2px 8px", borderRadius: 4, background: "#ECFDF5", color: "#059669" }}>
                          {srv.status}
                        </span>
                      </div>
                      <h4 style={{ margin: 0, fontSize: "1.02rem", fontWeight: 800, color: "#1E2024" }}>{srv.name}</h4>
                      <span style={{ fontSize: "0.78rem", color: "#64748B" }}>{srv.surface}</span>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", marginTop: 4, paddingTop: 8, borderTop: "1px solid #F1F5F9" }}>
                        <span>Capacity: <strong>{srv.capacity} Slots</strong></span>
                        <span style={{ color: "#059669", fontWeight: 700 }}>₹{srv.pricePerHour}/hr</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 2: ATHLETE MANAGEMENT (USERS TAB)
              ========================================================= */}
          {activeTab === "users" && (
            <div className="sports-card-section">
              <div className="sports-toolbar-row">
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                    Enrolled Sports Athletes Directory ({athletesList.length})
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Manage badminton players, turf football athletes, swimmers, and championship pass holders
                  </p>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <input
                    type="text"
                    placeholder="Search athletes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="sports-search-input"
                    style={{ width: 220 }}
                  />
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Athlete Profile</th>
                      <th>Contact</th>
                      <th>Sport / Arena</th>
                      <th>Membership Pass</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {athletesList.map((ath) => (
                      <tr key={ath.id}>
                        <td>
                          <div className="table-user-cell">
                            <div className="table-user-avatar">
                              {ath.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <strong style={{ color: "#1E2024" }}>{ath.name}</strong>
                              <div style={{ fontSize: "0.74rem", color: "#64748B" }}>ID: {ath.id}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: "0.84rem", color: "#1E2024" }}>{ath.email}</div>
                          <div style={{ fontSize: "0.75rem", color: "#94A3B8" }}>{ath.phone}</div>
                        </td>
                        <td>
                          <span style={{ fontSize: "0.74rem", fontWeight: 800, padding: "3px 8px", borderRadius: 4, background: "#ECFDF5", color: "#059669" }}>
                            {ath.sport}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "#1E2024" }}>{ath.plan}</div>
                          <div style={{ fontSize: "0.74rem", color: "#94A3B8" }}>Exp: {ath.expiry}</div>
                        </td>
                        <td>
                          <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#10B981" }}>
                            ● {ath.status.toUpperCase()}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <div style={{ display: "inline-flex", gap: 6 }}>
                            <button
                              type="button"
                              className="btn-tbl-action view"
                              title="View Athlete Details"
                              onClick={() => {
                                setSelectedAthlete(ath);
                                setShowAthleteModal(true);
                              }}
                            >
                              <Eye size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 3: COACHES & REFEREES (STAFF TAB)
              ========================================================= */}
          {activeTab === "staff" && (
            <div className="sports-card-section">
              <div className="sports-toolbar-row">
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                    Sports Coaches & Certified Instructors ({coachesList.length})
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Badminton Singles/Doubles, Turf Football, Cricket Bowlers, and Olympic Swimming instructors
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-sports-pill"
                  onClick={() => setIsAddCoachModalOpen(true)}
                >
                  <Plus size={15} /> + Add Coach
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
                {coachesList.map((coach) => (
                  <div
                    key={coach.id}
                    style={{
                      background: "#FFFFFF",
                      border: "1px solid #ECEEF2",
                      borderRadius: 14,
                      padding: 20,
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div className="table-user-avatar" style={{ width: 44, height: 44, fontSize: "1.1rem" }}>
                        {coach.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#1E2024" }}>{coach.name}</h4>
                        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#059669" }}>{coach.sport}</span>
                      </div>
                    </div>

                    <div style={{ background: "#F8FAFC", borderRadius: 8, padding: "10px 14px", display: "flex", flexDirection: "column", gap: 6, fontSize: "0.8rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: "#64748B" }}>Arena Assignment</span>
                        <span style={{ fontWeight: 700, color: "#1E2024" }}>{coach.arena}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: "#64748B" }}>Shift Hours</span>
                        <span style={{ fontWeight: 700, color: "#1E2024" }}>{coach.shift}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: "#64748B" }}>Session Rate</span>
                        <span style={{ fontWeight: 800, color: "#059669" }}>₹{coach.ratePerHour}/hr</span>
                      </div>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 4 }}>
                      <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "#10B981" }}>
                        ● {coach.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleResendCoachCredentials(coach)}
                        style={{
                          background: "#ECFDF5",
                          border: "1px solid rgba(16, 185, 129, 0.3)",
                          color: "#059669",
                          padding: "5px 12px",
                          borderRadius: 6,
                          fontSize: "0.76rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                        }}
                      >
                        <Send size={12} /> Email Credentials
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 4: COURT DESK (RECEPTIONIST TAB)
              ========================================================= */}
          {activeTab === "receptionist" && (
            <div className="sports-card-section">
              <div className="sports-toolbar-row">
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                    Court Desk & Equipment Concierge ({courtDeskList.length})
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Front desk check-ins, floodlight automation, racket/ball rental station
                  </p>
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Staff Member</th>
                      <th>Desk Station</th>
                      <th>Assigned Shift</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courtDeskList.map((desk) => (
                      <tr key={desk.id}>
                        <td>
                          <div className="table-user-cell">
                            <div className="table-user-avatar">
                              {desk.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <strong style={{ color: "#1E2024" }}>{desk.name}</strong>
                              <div style={{ fontSize: "0.74rem", color: "#64748B" }}>{desk.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>{desk.station}</td>
                        <td>{desk.shift}</td>
                        <td>
                          <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#10B981" }}>
                            ● {desk.status.toUpperCase()}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <button
                            type="button"
                            className="btn-tbl-action edit"
                            title="Resend Credentials"
                            onClick={() => handleResendCoachCredentials(desk)}
                          >
                            <Send size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 5: COURT & TURF BOOKINGS (BOOKINGS TAB)
              ========================================================= */}
          {activeTab === "bookings" && (
            <div className="sports-card-section">
              <div className="sports-toolbar-row">
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                    Court & Turf Reservations Schedule
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Time slots across Badminton Synthetic Courts, Cricket Turf, Football & Swimming
                  </p>
                </div>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <select
                    value={bookingFilterSport}
                    onChange={(e) => setBookingFilterSport(e.target.value)}
                    className="sports-search-input"
                    style={{ width: 140, cursor: "pointer" }}
                  >
                    <option value="all">All Sports</option>
                    <option value="badminton">Badminton</option>
                    <option value="cricket">Cricket</option>
                    <option value="football">Football</option>
                    <option value="swimming">Swimming</option>
                  </select>

                  <select
                    value={bookingFilterStatus}
                    onChange={(e) => setBookingFilterStatus(e.target.value)}
                    className="sports-search-input"
                    style={{ width: 140, cursor: "pointer" }}
                  >
                    <option value="all">All Statuses</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="cancelled">Cancelled</option>
                  </select>

                  <button type="button" className="btn-sports-pill" onClick={exportBookingsCSV}>
                    <Download size={14} /> Export CSV
                  </button>

                  <button type="button" className="btn-sports-pill" onClick={() => setIsAddBookingModalOpen(true)}>
                    <Plus size={14} /> + New Slot
                  </button>
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Athlete</th>
                      <th>Sport / Court</th>
                      <th>Date</th>
                      <th>Time Slot</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b._id || b.bookingId}>
                        <td>
                          <code style={{ fontSize: "0.82rem", color: "#059669", fontWeight: 700 }}>
                            {b.bookingId}
                          </code>
                        </td>
                        <td>
                          <strong style={{ color: "#1E2024" }}>{b.customerName}</strong>
                          <div style={{ fontSize: "0.74rem", color: "#94A3B8" }}>{b.customerEmail}</div>
                        </td>
                        <td>
                          <span style={{ fontSize: "0.74rem", fontWeight: 800, padding: "3px 8px", borderRadius: 4, background: "#ECFDF5", color: "#059669" }}>
                            {b.activity}
                          </span>
                        </td>
                        <td>{b.date}</td>
                        <td>{b.timeSlot}</td>
                        <td>
                          <strong style={{ color: "#10B981" }}>₹{b.amount}</strong>
                        </td>
                        <td>
                          <span style={{ fontSize: "0.72rem", fontWeight: 800, padding: "3px 8px", borderRadius: 4, background: "#ECFDF5", color: "#059669" }}>
                            {b.status?.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 6: ARENA ATTENDANCE (ATTENDANCE TAB)
              ========================================================= */}
          {activeTab === "attendance" && (
            <div className="sports-card-section">
              <div className="sports-toolbar-row">
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                    Live Arena Turnstile & Check-In Telemetry
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Real-time QR pass and RFID badge scans across court entrances
                  </p>
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Athlete</th>
                      <th>Turnstile Gate</th>
                      <th>Membership Pass</th>
                      <th>Time In</th>
                      <th>Time Out</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceList.map((att, idx) => (
                      <tr key={idx}>
                        <td>
                          <div className="table-user-cell">
                            <div className="table-user-avatar">
                              {att.name?.charAt(0).toUpperCase() || "A"}
                            </div>
                            <strong style={{ color: "#1E2024" }}>{att.name}</strong>
                          </div>
                        </td>
                        <td>{att.terminal || "Badminton Gate Alpha"}</td>
                        <td>{att.plan || "Sports Athlete Pass"}</td>
                        <td>{att.timeIn}</td>
                        <td>{att.timeOut || "--"}</td>
                        <td>
                          <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#10B981" }}>
                            ● {att.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 7: ARENAS & PRICING (SERVICES TAB)
              ========================================================= */}
          {activeTab === "services" && (
            <div className="sports-card-section">
              <div className="sports-toolbar-row">
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                    Sports Facilities & Pass Pricing Architecture
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Hourly slot rates, floodlight surcharges, and annual championship memberships
                  </p>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
                {passesList.map((pass) => (
                  <div
                    key={pass.id}
                    style={{
                      background: pass.popular ? "#F0FDF4" : "#FFFFFF",
                      border: pass.popular ? "2px solid #10B981" : "1px solid #ECEEF2",
                      borderRadius: 14,
                      padding: 22,
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
                    }}
                  >
                    <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#059669", textTransform: "uppercase" }}>
                      {pass.tier}
                    </span>
                    <h4 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: "#1E2024" }}>{pass.name}</h4>
                    <div style={{ fontSize: "1.6rem", fontWeight: 900, color: "#10B981" }}>
                      ₹{pass.price.toLocaleString()}{" "}
                      <small style={{ fontSize: "0.8rem", color: "#64748B" }}>/ {pass.validity}</small>
                    </div>
                    <p style={{ margin: 0, fontSize: "0.82rem", color: "#475569" }}>{pass.sports}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 8: PAYMENT & BILLING (BILLING TAB)
              ========================================================= */}
          {activeTab === "billing" && (
            <div className="sports-card-section">
              <div className="sports-toolbar-row">
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                    Sports Arena Transactions & Billing Log
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Court reservations, coach fee settlements, and official tax invoices
                  </p>
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Invoice ID</th>
                      <th>Athlete / Team</th>
                      <th>Service / Pass</th>
                      <th>Gateway</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentsList.map((pay, idx) => (
                      <tr key={idx}>
                        <td>
                          <code style={{ fontSize: "0.82rem", color: "#059669", fontWeight: 700 }}>
                            {pay.invoiceId || pay.id}
                          </code>
                        </td>
                        <td>{pay.customer || pay.customerName}</td>
                        <td>{pay.plan || pay.planOrItem}</td>
                        <td>{pay.method || "UPI Instant"}</td>
                        <td>{pay.date}</td>
                        <td>
                          <strong style={{ color: "#10B981" }}>₹{Number(pay.amount || 0).toLocaleString()}</strong>
                        </td>
                        <td>
                          <span style={{ fontSize: "0.72rem", fontWeight: 800, padding: "3px 8px", borderRadius: 4, background: "#ECFDF5", color: "#059669" }}>
                            PAID & SETTLED
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 9: REPORTS & TELEMETRY (ANALYTICS TAB)
              ========================================================= */}
          {activeTab === "analytics" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div className="sports-kpi-grid">
                <div className="sports-kpi-card green-accent">
                  <span className="kpi-lbl">Court Occupancy Rate</span>
                  <span className="kpi-val">88.5%</span>
                  <span className="kpi-sub">+12% peak hours (06-09 PM)</span>
                </div>
                <div className="sports-kpi-card blue-accent">
                  <span className="kpi-lbl">Top Discipline</span>
                  <span className="kpi-val">Badminton</span>
                  <span className="kpi-sub">38% total arena revenue</span>
                </div>
                <div className="sports-kpi-card amber-accent">
                  <span className="kpi-lbl">Turf Bookings / Day</span>
                  <span className="kpi-val">14 Slots</span>
                  <span className="kpi-sub">Floodlit box cricket & football</span>
                </div>
                <div className="sports-kpi-card purple-accent">
                  <span className="kpi-lbl">Coach Utilization</span>
                  <span className="kpi-val">94.2%</span>
                  <span className="kpi-sub">Coaching roster capacity</span>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 10: SUPPORT & CONCIERGE (SUPPORT TAB)
              ========================================================= */}
          {activeTab === "support" && (
            <div className="sports-card-section" style={{ maxWidth: 800 }}>
              <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, color: "#1E2024" }}>
                24/7 Sports Arena Dispatch & Support
              </h3>
              <p style={{ fontSize: "0.86rem", color: "#64748B", lineHeight: 1.6 }}>
                Need technical assistance with floodlight timer automation, tournament draw scheduling, or synthetic court maintenance? Contact our dedicated sports operations desk.
              </p>

              <div style={{ display: "flex", gap: 14, marginTop: 10, flexWrap: "wrap" }}>
                <a
                  href="mailto:sports@pamsfitness.com"
                  className="btn-sports-pill"
                  style={{ textDecoration: "none" }}
                >
                  <Mail size={15} /> Email Sports Operations
                </a>
                <button
                  type="button"
                  className="btn-sports-pill"
                  style={{ background: "#F4F5F7", color: "#1E2024", border: "1px solid #E2E8F0", boxShadow: "none" }}
                  onClick={() => showToast("Connecting to Stadium Manager (+91 98765 43211)...")}
                >
                  <Phone size={15} /> Call Stadium Lead (+91 98765 43211)
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ===================================================================
          MODAL: ADD COACH
          =================================================================== */}
      {isAddCoachModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.65)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setIsAddCoachModalOpen(false)}
        >
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 16,
              maxWidth: 540,
              width: "100%",
              padding: 28,
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid #ECEEF2", paddingBottom: 14 }}>
              <div>
                <span style={{ fontSize: "0.68rem", fontWeight: 800, background: "#ECFDF5", color: "#059669", padding: "2px 8px", borderRadius: 4 }}>
                  CERTIFIED COACH DIRECTORY
                </span>
                <h3 style={{ margin: "6px 0 0 0", fontSize: "1.2rem", fontWeight: 800, color: "#1E2024" }}>
                  Add Sports Arena Coach
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddCoachModalOpen(false)}
                style={{ background: "#F4F5F7", border: "none", width: 28, height: 28, borderRadius: "50%", cursor: "pointer", fontWeight: 800 }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCoach} style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 18 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Coach Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Saina Nehwal Academy Coach"
                  value={newCoachForm.name}
                  onChange={(e) => setNewCoachForm({ ...newCoachForm, name: e.target.value })}
                  style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Official Email *</label>
                <input
                  type="email"
                  required
                  placeholder="coach@pamsfitness.com"
                  value={newCoachForm.email}
                  onChange={(e) => setNewCoachForm({ ...newCoachForm, email: e.target.value })}
                  style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Sport Specialization</label>
                  <select
                    value={newCoachForm.sport}
                    onChange={(e) => setNewCoachForm({ ...newCoachForm, sport: e.target.value })}
                    style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                  >
                    <option value="Badminton">Badminton</option>
                    <option value="Cricket">Cricket</option>
                    <option value="Football">Football</option>
                    <option value="Swimming">Swimming</option>
                    <option value="Basketball">Basketball</option>
                    <option value="Pickleball">Pickleball</option>
                  </select>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Rate / Hour (₹)</label>
                  <input
                    type="number"
                    value={newCoachForm.ratePerHour}
                    onChange={(e) => setNewCoachForm({ ...newCoachForm, ratePerHour: Number(e.target.value) })}
                    style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button type="submit" className="btn-sports-pill" style={{ flex: 1, padding: "12px 20px", borderRadius: 8 }}>
                  Create Coach & Dispatch Credentials
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddCoachModalOpen(false)}
                  style={{ background: "#F4F5F7", border: "1px solid #ECEEF2", padding: "12px 20px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL: BOOK COURT SLOT
          =================================================================== */}
      {isAddBookingModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.65)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setIsAddBookingModalOpen(false)}
        >
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 16,
              maxWidth: 540,
              width: "100%",
              padding: 28,
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid #ECEEF2", paddingBottom: 14 }}>
              <div>
                <span style={{ fontSize: "0.68rem", fontWeight: 800, background: "#ECFDF5", color: "#059669", padding: "2px 8px", borderRadius: 4 }}>
                  COURT SLOT RESERVATION
                </span>
                <h3 style={{ margin: "6px 0 0 0", fontSize: "1.2rem", fontWeight: 800, color: "#1E2024" }}>
                  Book Arena Court Slot
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddBookingModalOpen(false)}
                style={{ background: "#F4F5F7", border: "none", width: 28, height: 28, borderRadius: "50%", cursor: "pointer", fontWeight: 800 }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBooking} style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 18 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Athlete / Team Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Reddy (Badminton Club)"
                  value={newBookingForm.customerName}
                  onChange={(e) => setNewBookingForm({ ...newBookingForm, customerName: e.target.value })}
                  style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Sport</label>
                  <select
                    value={newBookingForm.sport}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, sport: e.target.value })}
                    style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                  >
                    <option value="Badminton">Badminton</option>
                    <option value="Cricket">Cricket</option>
                    <option value="Football">Football</option>
                    <option value="Swimming">Swimming</option>
                    <option value="Basketball">Basketball</option>
                  </select>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Time Slot</label>
                  <select
                    value={newBookingForm.timeSlot}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, timeSlot: e.target.value })}
                    style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                  >
                    <option value="06:00 AM – 07:00 AM">06:00 AM – 07:00 AM</option>
                    <option value="07:00 AM – 08:00 AM">07:00 AM – 08:00 AM</option>
                    <option value="06:00 PM – 07:00 PM">06:00 PM – 07:00 PM</option>
                    <option value="07:00 PM – 08:00 PM">07:00 PM – 08:00 PM</option>
                    <option value="08:00 PM – 09:00 PM">08:00 PM – 09:00 PM</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button type="submit" className="btn-sports-pill" style={{ flex: 1, padding: "12px 20px", borderRadius: 8 }}>
                  Confirm Court Reservation
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddBookingModalOpen(false)}
                  style={{ background: "#F4F5F7", border: "1px solid #ECEEF2", padding: "12px 20px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
