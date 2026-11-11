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
  XCircle,
  Eye,
  Sliders,
  Dumbbell,
  HelpCircle,
  Pin,
  Star,
  ArrowLeft,
  Check,
  ChevronRight,
  ChevronLeft,
  Info,
  Layers,
  Settings as SettingsIcon,
  LogOut,
  Bell,
  UploadCloud,
  MapPin,
  ChevronDown,
  ArrowUp,
  EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { compressImageFile } from "@/utils/imageCompressor";
import { getTodayStaffDutyRecord } from "@/utils/shiftTiming";
import "./SportsAdminDashboard.css";
import ArenaConfigurationPage from "./ArenaConfigurationPage";
import AthleteDetailPage from "./AthleteDetailPage";
import {
  fetchSportsArenas,
  saveSportsArena,
  deleteSportsArena,
  fetchSportsPassPlans,
  saveSportsPassPlan,
  deleteSportsPassPlan,
  resolveArenaImage,
  getStandardDefaultSlots,
  safeStorageSet,
  DEFAULT_SPORTS_PASS_PLANS,
  DEFAULT_SPORTS_ARENAS,
  fetchAdminSportsCatalog,
  DEFAULT_ADMIN_SPORTS_CATALOG,
  sanitizeSportsStorage,
  isDummySport,
  saveCourtToAPI,
  deleteCourtFromAPI,
  updateCourtAvailabilityAPI,
  fetchCourtsFromAPI,
} from "../../../../services/sportsConfigService";
import { getSocket } from "../../../../services/socket";

// High Resolution Assets for Sports
import cricketImg from "@/assets/cricket_action.jpg";
import footballImg from "@/assets/football_action.jpg";
import badmintonImg from "@/assets/badminton_smash_exact.jpg";
import tennisImg from "@/assets/bento_sports_court.jpg";
import basketballImg from "@/assets/basketball_action.jpg";
import tableTennisImg from "@/assets/bento_table_tennis.jpg";
import swimmingImg from "@/assets/swimming_action.jpg";
import pickleballImg from "@/assets/pickleball_action.jpg";
import rahulAvatar from "@/assets/pams_member_rahul.jpg";
import ananyaAvatar from "@/assets/pams_member_ananya.jpg";
import coachWoman from "@/assets/coach_chat_woman.jpg";
import coachShuttle from "@/assets/coach_shuttle.jpg";
import coachBasketball from "@/assets/coach_basketball.jpg";
import coachSwimming from "@/assets/coach_swimming.jpg";
import athleteSilhouette from "@/assets/athlete_left_faded.png";

// Quick Sport Image Presets
const SPORT_IMAGE_PRESETS = [
  { label: '🏸 Badminton', src: badmintonImg, name: 'Badminton', cat: 'Indoor' },
  { label: '🏏 Cricket', src: cricketImg, name: 'Cricket', cat: 'Outdoor' },
  { label: '⚽ Football', src: footballImg, name: 'Football', cat: 'Outdoor' },
  { label: '🎾 Tennis', src: tennisImg, name: 'Tennis', cat: 'Racquet Sports' },
  { label: '🏀 Basketball', src: basketballImg, name: 'Basketball', cat: 'Team Sports' },
  { label: '🏊 Swimming', src: swimmingImg, name: 'Swimming', cat: 'Aquatics' },
  { label: '🏓 Table Tennis', src: tableTennisImg, name: 'Table Tennis', cat: 'Indoor' },
  { label: '🥒 Pickleball', src: pickleballImg, name: 'Pickleball', cat: 'Racquet Sports' },
];

export const BoxingGloveIcon = ({ size = 22, color = "#EF4444" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ display: "inline-block" }}>
    <path
      d="M7 6C5.34315 6 4 7.34315 4 9V14C4 16.2091 5.79086 18 8 18H9C10.1046 18 11 17.1046 11 16V13C11 12.4477 10.5523 12 10 12H7V9C7 7.89543 7.89543 7 9 7H10V6H7Z"
      fill={color}
    />
    <path
      d="M17 6C18.6569 6 20 7.34315 20 9V14C20 16.2091 18.2091 18 16 18H15C13.8954 18 13 17.1046 13 16V13C13 12.4477 13.4477 12 14 12H17V9C17 7.89543 16.1046 7 15 7H14V6H17Z"
      fill={color}
    />
  </svg>
);

export const TennisRacketIcon = ({ size = 22, color = "#2563EB" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block" }}>
    <circle cx="10" cy="9" r="6" />
    <path d="M14.5 13.5L20 19" />
    <path d="M10 3V15" strokeWidth="1" strokeDasharray="1 1" />
    <path d="M4 9H16" strokeWidth="1" strokeDasharray="1 1" />
  </svg>
);

export const SPORTS_CATEGORIES_PRESET = [
  {
    name: "Indoor",
    defaultCount: 5,
    icon: "fa-building-columns",
    circleBg: "#E8F8F0",
    iconColor: "#10B981",
  },
  {
    name: "Outdoor",
    defaultCount: 4,
    icon: "fa-tree",
    circleBg: "#E8F8F0",
    iconColor: "#10B981",
  },
  {
    name: "Team Sports",
    defaultCount: 5,
    icon: "fa-users",
    circleBg: "#F1F5F9",
    iconColor: "#334155",
  },
  {
    name: "Racquet Sports",
    defaultCount: 3,
    type: "tennis-racket",
    circleBg: "#EEF2FF",
    iconColor: "#2563EB",
  },
  {
    name: "Combat Sports",
    defaultCount: 2,
    type: "boxing-gloves",
    circleBg: "#FEE2E2",
    iconColor: "#EF4444",
  },
  {
    name: "Others",
    defaultCount: 2,
    icon: "fa-star",
    circleBg: "#FEF3C7",
    iconColor: "#F59E0B",
  },
];

export const AVAILABILITY_TIME_SLOTS_REF2 = [
  "05:00 AM – 06:00 AM",
  "06:00 AM – 07:00 AM",
  "07:00 AM – 08:00 AM",
  "08:00 AM – 09:00 AM",
  "09:00 AM – 10:00 AM",
  "05:00 PM – 06:00 PM",
  "06:00 PM – 07:00 PM",
  "07:00 PM – 08:00 PM",
  "08:00 PM – 09:00 PM",
  "09:00 PM – 10:00 PM",
];

export const CALENDAR_DAYS_PRESET = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  active: i + 1 === 6,
  empty: false,
}));

export const COURT_DAYS_PRESET = [
  { day: "Thu", date: "Nov 6", fullDate: "Thu, Nov 6, 2026", dateNum: 6 },
  { day: "Fri", date: "Nov 7", fullDate: "Fri, Nov 7, 2026", dateNum: 7 },
  { day: "Sat", date: "Nov 8", fullDate: "Sat, Nov 8, 2026", dateNum: 8 },
  { day: "Sun", date: "Nov 9", fullDate: "Sun, Nov 9, 2026", dateNum: 9 },
  { day: "Mon", date: "Nov 10", fullDate: "Mon, Nov 10, 2026", dateNum: 10 },
  { day: "Tue", date: "Nov 11", fullDate: "Tue, Nov 11, 2026", dateNum: 11 },
  { day: "Wed", date: "Nov 12", fullDate: "Wed, Nov 12, 2026", dateNum: 12 },
];

export const getSportEmoji = (sportName = "") => {
  const s = String(sportName || "").toLowerCase();
  if (s.includes("badminton")) return "🏸";
  if (s.includes("cricket")) return "🏏";
  if (s.includes("football") || s.includes("soccer")) return "⚽";
  if (s.includes("tennis")) return "🎾";
  if (s.includes("basketball")) return "🏀";
  if (s.includes("swimming")) return "🏊";
  if (s.includes("table tennis") || s.includes("ping")) return "🏓";
  if (s.includes("pickleball")) return "🥒";
  return "🏟️";
};

export const INITIAL_STAFF = [
  {
    id: 1,
    name: "Rohit Sharma",
    role: "Trainer",
    email: "rohit.sharma@pams.com",
    phone: "+91 98765 43210",
    experience: "5 Years",
    status: "Active",
    specialization: "Cricket",
    assignedSports: ["Cricket"],
    availabilityDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    avatar: rahulAvatar,
  },
  {
    id: 2,
    name: "Amit Verma",
    role: "Trainer",
    email: "amit.verma@pams.com",
    phone: "+91 76543 21098",
    experience: "3 Years",
    status: "Active",
    specialization: "Tennis",
    assignedSports: ["Tennis"],
    availabilityDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    avatar: coachBasketball,
  },
  {
    id: 3,
    name: "Siddharth Das",
    role: "Trainer",
    email: "siddharth.das@pams.com",
    phone: "+91 54321 09876",
    experience: "6 Years",
    status: "Active",
    specialization: "Badminton",
    assignedSports: ["Badminton"],
    availabilityDays: ["Mon", "Wed", "Fri", "Sat"],
    avatar: coachShuttle,
  },
  {
    id: 4,
    name: "Neha Kapoor",
    role: "Trainer",
    email: "neha.kapoor@pams.com",
    phone: "+91 65432 10987",
    experience: "4 Years",
    status: "Active",
    specialization: "Table Tennis",
    assignedSports: ["Table Tennis"],
    availabilityDays: ["Tue", "Thu", "Sat"],
    avatar: coachWoman,
  },
  {
    id: 5,
    name: "Vikram Singh",
    role: "Trainer",
    email: "vikram.singh@pams.com",
    phone: "+91 87654 32109",
    experience: "7 Years",
    status: "Inactive",
    specialization: "Football",
    assignedSports: ["Football"],
    availabilityDays: ["Mon", "Tue", "Wed", "Fri"],
    avatar: coachSwimming,
  },
  {
    id: 6,
    name: "Priya Nair",
    role: "Receptionist",
    email: "priya.nair@pams.com",
    phone: "+91 98765 43211",
    experience: "3 Years",
    status: "Active",
    specialization: "Front Desk Operations",
    assignedSports: ["General"],
    availabilityDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    avatar: ananyaAvatar,
  },
  {
    id: 7,
    name: "Ananya Rao",
    role: "Receptionist",
    email: "ananya.rao@pams.com",
    phone: "+91 98765 43214",
    experience: "2 Years",
    status: "Active",
    specialization: "Guest Relations",
    assignedSports: ["General"],
    availabilityDays: ["Tue", "Wed", "Thu", "Fri", "Sat"],
    avatar: coachWoman,
  },
];

export const ORIGINAL_MEMBERS = [
  {
    id: "mem-01",
    _id: "mem-01",
    name: "Rahul Sharma",
    email: "rahul@email.com",
    phone: "9876543210",
    status: "Active",
    primarySport: "Cricket",
    membershipPlan: "Pro Sports Pass",
  },
  {
    id: "mem-02",
    _id: "mem-02",
    name: "Sneha Patel",
    email: "sneha@email.com",
    phone: "9876543211",
    status: "Active",
    primarySport: "Badminton",
    membershipPlan: "All-Access Annual Pass",
  },
  {
    id: "mem-03",
    _id: "mem-03",
    name: "Amit Verma",
    email: "amit@email.com",
    phone: "9876543212",
    status: "Active",
    primarySport: "Football",
    membershipPlan: "Elite Sports Pass",
  },
];

export const COURT_CARD_DATES = [
  { dayName: "Thu", dateStr: "Nov 6", dayNum: 6 },
  { dayName: "Fri", dateStr: "Nov 7", dayNum: 7 },
  { dayName: "Sat", dateStr: "Nov 8", dayNum: 8 },
  { dayName: "Sun", dateStr: "Nov 9", dayNum: 9 },
  { dayName: "Mon", dateStr: "Nov 10", dayNum: 10 },
  { dayName: "Tue", dateStr: "Nov 11", dayNum: 11 },
  { dayName: "Wed", dateStr: "Nov 12", dayNum: 12 },
];

export const COURT_CARD_SLOTS = [
  "05:00 AM", "06:00 AM", "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM",
  "04:00 PM", "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"
];

export const DEFAULT_INITIAL_COURTS = [];

export default function SportsAdminDashboard({
  user,
  onLogout,
  onBackToHome,
  onSwitchDashboard,
  onOpenSportsPage,
  onOpenFitnessPage,
}) {
  const currentUser = user;
  // Navigation Tabs: 'dashboard' | 'sports' | 'add-sport' | 'categories' | 'facilities' | 'add-court' | 'availability' | 'pricing' | 'bookings' | 'members' | 'staff' | 'add-staff' | 'reports' | 'settings'
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const savedTab = sessionStorage.getItem("pams_sports_active_tab");
      if (savedTab) {
        if (savedTab === "trainers") return "staff";
        return savedTab;
      }
    } catch (e) {}
    return "dashboard";
  });

  useEffect(() => {
    try {
      sessionStorage.setItem("pams_sports_active_tab", activeTab);
    } catch (e) {}
  }, [activeTab]);
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const imageFileInputRef = useRef(null);

  // Toast Notification
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Profile States
  const [adminProfile, setAdminProfile] = useState({
    name: currentUser?.name || "Sports Admin",
    email: currentUser?.email || "sportsadmin@pams.in",
    phone: currentUser?.phone && currentUser?.phone !== "N/A" ? currentUser.phone : "8247065991",
    avatar: currentUser?.avatar || "",
    role: currentUser?.role || "admin",
    designation: "Sports Arena Operations Director & Turf Coordinator",
    location: "PAMS Sports Complex & Stadium",
  });
  const [savingProfile, setSavingProfile] = useState(false);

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

  // Password Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [changingPassword, setChangingPassword] = useState(false);

  // Data Stores: Sports list initialized from Admin Sports Catalog (Cricket & Badminton)
  const [sportsList, setSportsList] = useState(() => {
    return fetchAdminSportsCatalog();
  });
  const [athletesList, setAthletesList] = useState(() => {
    try {
      const saved = localStorage.getItem("pams_sports_members");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return ORIGINAL_MEMBERS;
  });
  const [coachesList, setCoachesList] = useState([]);

  // Staff Management Store (Persistent to LocalStorage)
  const [staffList, setStaffList] = useState(() => {
    try {
      const saved = localStorage.getItem("pams_admin_sports_staff");
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return INITIAL_STAFF;
  });

  useEffect(() => {
    try {
      localStorage.setItem("pams_admin_sports_staff", JSON.stringify(staffList));
    } catch (e) {}
  }, [staffList]);

  const [staffSubTab, setStaffSubTab] = useState("all"); // "all" | "trainers" | "receptionists"
  const [staffSearchQuery, setStaffSearchQuery] = useState("");
  const [staffStatusFilter, setStaffStatusFilter] = useState("All");
  const [showStaffPassword, setShowStaffPassword] = useState(false);
  const [showMoreSports, setShowMoreSports] = useState(false);
  const staffPhotoInputRef = useRef(null);

  const [newStaffForm, setNewStaffForm] = useState({
    role: "Trainer",
    avatar: "",
    name: "",
    email: "",
    phone: "",
    password: "",
    specialization: "Cricket Head Coach",
    experience: "5 Years",
    assignedSports: ["Cricket", "Football"],
    availabilityDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    shiftTiming: "Morning (06:00 AM – 02:00 PM)",
    deskTerminal: "Front Desk Arena 1",
    dutyDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    status: "Active",
  });
  const [courtDeskList, setCourtDeskList] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);
  const [paymentsList, setPaymentsList] = useState([]);
  const [servicesList, setServicesList] = useState([]);
  const [passesList, setPassesList] = useState(DEFAULT_SPORTS_PASS_PLANS);
  const [courtsList, setCourtsList] = useState(() => {
    try {
      const saved = localStorage.getItem("pams_admin_sports_courts");
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((c) => {
            if (!c || !c.name) return false;
            const cLower = String(c.name).toLowerCase();
            const cSport = String(c.sport || c.facility || '').toLowerCase();
            if (cLower === 'turf cricket') return false;
            if (cSport.includes('cricket') || cLower.includes('cricket')) return false;
            return true;
          });
        }
      }
    } catch (e) {}
    return [];
  });
  const [selectedSportForCourt, setSelectedSportForCourt] = useState(null);
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [courtCardSelectedDate, setCourtCardSelectedDate] = useState({});
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [newMemberForm, setNewMemberForm] = useState({ name: '', email: '', phone: '', status: 'Active' });

  // Booked court slots map: `${courtId}_${dateNum}_${slot}` => boolean
  const [bookedCourtSlots, setBookedCourtSlots] = useState(() => {
    try {
      const saved = localStorage.getItem("pams_booked_court_slots");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {};
  });

  const isSlotBooked = (courtId, dateNum, slot, courtObj = null) => {
    const cleanSlot = String(slot || '').trim();
    const dNum = parseInt(String(dateNum).match(/\d+/)?.[0] || '0', 10);
    const court = courtObj || effectiveCourts.find((c) => (c.id || c._id || c.name) === courtId);
    const cName = (court?.name || '').toLowerCase();
    const cSport = (court?.sport || court?.facility || '').toLowerCase();
    const cId = String(court?.id || court?._id || courtId || '');

    // 1. Check live confirmed customer bookings from MongoDB / local storage
    if (Array.isArray(bookingsList)) {
      const match = bookingsList.some((b) => {
        if (!b) return false;
        const bStatus = (b.status || '').toLowerCase();
        if (bStatus === 'cancelled' || bStatus === 'rejected') return false;

        // Check Court Match
        const bCourt = (b.facilityCourt || b.serviceName || b.courtName || b.arenaName || b.court || '').toLowerCase();
        const bSport = (b.activity || b.sport || b.category || '').toLowerCase();
        const isCourtMatch =
          (cName && (bCourt.includes(cName) || cName.includes(bCourt))) ||
          (cSport && (bSport.includes(cSport) || bCourt.includes(cSport))) ||
          (b.arenaId && (b.arenaId === cId || b.arenaId === court?._id || b.arenaId === court?.id));

        if (!isCourtMatch) return false;

        // Check Date Match
        const bDateStr = String(b.date || b.bookingDate || b.dateIso || '');
        const bDay = parseInt(bDateStr.match(/\b0?(\d{1,2})\b/)?.[1] || '0', 10);
        const isDateMatch =
          (dNum > 0 && bDay === dNum) ||
          bDateStr.toLowerCase().includes(`nov ${dNum}`) ||
          bDateStr.toLowerCase().includes(`${dNum} nov`);

        if (!isDateMatch) return false;

        // Check Slot Match (e.g., "05:00 AM", "05:00 AM – 06:00 AM", "05:00 PM")
        const bSlot = String(b.timeSlot || b.selectedSlot || '').trim();
        return (
          bSlot === cleanSlot ||
          bSlot.startsWith(cleanSlot) ||
          bSlot.includes(cleanSlot) ||
          cleanSlot.startsWith(bSlot)
        );
      });

      if (match) return true;
    }

    // 2. Check courtSlotStatusMap (real-time availability from MongoDB)
    const checkKeys = [
      `${cId}_${dNum}_${cleanSlot}`,
      `${cId}_Nov ${dNum}_${cleanSlot}`,
      `${cName}_${dNum}_${cleanSlot}`,
      `${cName}_Nov ${dNum}_${cleanSlot}`,
      `${cSport}_${dNum}_${cleanSlot}`,
      `${cSport}_Nov ${dNum}_${cleanSlot}`,
      `${courtId}_${dateNum}_${cleanSlot}`,
    ];
    if (court?._id) {
      checkKeys.push(`${court._id}_${dNum}_${cleanSlot}`);
      checkKeys.push(`${court._id}_Nov ${dNum}_${cleanSlot}`);
    }

    for (const k of checkKeys) {
      if (courtSlotStatusMap[k] === 'booked') return true;
      if (courtSlotStatusMap[k] === 'available') return false;
      if (courtSlotStatusMap[k] === 'unavailable') return true;
    }

    // 3. Check court's own slotAvailability Map if loaded from DB
    if (court?.slotAvailability) {
      const avail = court.slotAvailability instanceof Map
        ? Object.fromEntries(court.slotAvailability)
        : (typeof court.slotAvailability === 'object' ? court.slotAvailability : {});
      for (const k of checkKeys) {
        if (avail[k] === 'booked') return true;
        if (avail[k] === 'available') return false;
      }
    }

    // 4. Check bookedCourtSlots (persisted in localStorage)
    for (const k of checkKeys) {
      if (bookedCourtSlots[k]) return true;
    }
    for (const [k, v] of Object.entries(bookedCourtSlots)) {
      if (v && k.includes(cleanSlot)) {
        const kDay = parseInt(k.match(/\b0?(\d{1,2})\b/)?.[1] || '0', 10);
        if (kDay === dNum || k.toLowerCase().includes(`nov ${dNum}`) || k.includes(`_${dNum}_`)) {
          const kLower = k.toLowerCase();
          if (
            (cName && kLower.includes(cName)) ||
            (cSport && kLower.includes(cSport)) ||
            (cId && kLower.includes(cId.toLowerCase())) ||
            (court?._id && kLower.includes(String(court._id).toLowerCase()))
          ) {
            return true;
          }
        }
      }
    }

    // 5. Check local user sports bookings in localStorage
    try {
      const localUserB = JSON.parse(localStorage.getItem("pams_user_sports_bookings") || "[]");
      if (Array.isArray(localUserB)) {
        const hasLocalBooking = localUserB.some((lb) => {
          if (!lb) return false;
          const lbCourt = (lb.arenaName || lb.facilityCourt || lb.serviceName || lb.courtName || lb.sport || '').toLowerCase();
          const isCourt = (cName && (lbCourt.includes(cName) || cName.includes(lbCourt))) || (cSport && (lbCourt.includes(cSport) || cSport.includes(lbCourt)));
          if (!isCourt) return false;
          const lbDate = String(lb.date || lb.bookingDate || '');
          const lbDay = parseInt(lbDate.match(/\b0?(\d{1,2})\b/)?.[1] || '0', 10);
          if (lbDay !== dNum && !lbDate.toLowerCase().includes(`nov ${dNum}`)) return false;
          const lbSlot = String(lb.selectedSlot || lb.timeSlot || '').trim();
          return lbSlot === cleanSlot || lbSlot.startsWith(cleanSlot) || lbSlot.includes(cleanSlot) || cleanSlot.startsWith(lbSlot);
        });
        if (hasLocalBooking) return true;
      }
    } catch (e) {}

    return false;
  };

  const handleToggleSlotBooking = async (courtId, dateNum, slot) => {
    const matchedCourt = effectiveCourts.find((c) => (c.id || c._id || c.name) === courtId);
    const wasBooked = isSlotBooked(courtId, dateNum, slot, matchedCourt);
    const nextBooked = !wasBooked;
    const cleanSlot = String(slot).trim();
    const dNum = parseInt(String(dateNum).match(/\d+/)?.[0] || '0', 10);
    const cName = matchedCourt?.name || courtId;
    const sportName = matchedCourt?.sport || matchedCourt?.facility || selectedCourtForAvailability?.sport || (String(courtId).includes('cricket') ? 'Cricket' : 'Badminton');

    const updated = {
      ...bookedCourtSlots,
      [`${courtId}_${dNum}_${cleanSlot}`]: nextBooked,
      [`${courtId}_Nov ${dNum}_${cleanSlot}`]: nextBooked,
      [`${cName}_${dNum}_${cleanSlot}`]: nextBooked,
      [`${cName}_Nov ${dNum}_${cleanSlot}`]: nextBooked,
      [`${courtId}_${dateNum}_${cleanSlot}`]: nextBooked,
    };

    if (sportName) {
      const sLower = sportName.toLowerCase();
      updated[`${sLower}_${dNum}_${cleanSlot}`] = nextBooked;
      updated[`turf_${sLower}_${dNum}_${cleanSlot}`] = nextBooked;
    }

    if (matchedCourt?._id) {
      updated[`${matchedCourt._id}_${dNum}_${cleanSlot}`] = nextBooked;
      updated[`${matchedCourt._id}_Nov ${dNum}_${cleanSlot}`] = nextBooked;
    }

    setBookedCourtSlots(updated);
    try {
      safeStorageSet("pams_booked_court_slots", updated);
    } catch (e) {}

    // Update courtSlotStatusMap
    const updatedStatusMap = {
      ...courtSlotStatusMap,
      [`${courtId}_${dNum}_${cleanSlot}`]: nextBooked ? 'booked' : 'available',
      [`${cName}_${dNum}_${cleanSlot}`]: nextBooked ? 'booked' : 'available',
    };
    setCourtSlotStatusMap(updatedStatusMap);
    try {
      safeStorageSet("pams_court_slot_status_map", updatedStatusMap);
    } catch (e) {}

    // Persist to MongoDB via backend API
    try {
      await updateCourtAvailabilityAPI(matchedCourt?._id || courtId, {
        dateStr: `Nov ${dNum}`,
        slot: cleanSlot,
        status: nextBooked ? 'booked' : 'available',
      });
    } catch (e) {
      console.warn("MongoDB slot sync notice:", e);
    }

    // Dispatch events across browser windows/components
    window.dispatchEvent(new CustomEvent('pams:slot_booking_updated', {
      detail: { courtId, sportName, dateNum: dNum, slot: cleanSlot, booked: nextBooked }
    }));
    window.dispatchEvent(new Event('pams:sports_data_updated'));

    if (nextBooked) {
      showToast(`Slot "${slot}" booked! Status turned to Booked.`, "error");
    } else {
      showToast(`Slot "${slot}" released! Status turned to Available.`, "success");
    }
  };
  const [selectedCourtForAvailability, setSelectedCourtForAvailability] = useState(() => {
    try {
      const saved = sessionStorage.getItem("pams_selected_court_avail");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  });

  useEffect(() => {
    try {
      if (selectedCourtForAvailability) {
        sessionStorage.setItem("pams_selected_court_avail", JSON.stringify(selectedCourtForAvailability));
      } else {
        sessionStorage.removeItem("pams_selected_court_avail");
      }
    } catch (e) {}
  }, [selectedCourtForAvailability]);

  // Court slot status map: courtId_date_slot => "available" | "booked" | "unavailable"
  const [courtSlotStatusMap, setCourtSlotStatusMap] = useState(() => {
    try {
      const saved = localStorage.getItem("pams_court_slot_status_map");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {};
  });

  const getSlotStatus = (courtId, dateStr, slot) => {
    const key = `${courtId}_${dateStr}_${slot}`;
    if (courtSlotStatusMap[key]) return courtSlotStatusMap[key];
    // Defaults matching Image 1: 06:00 PM is booked, others available
    if (slot === "06:00 PM") return "booked";
    return "available";
  };

  const handleToggleSlotStatus = async (courtId, dateStr, slot) => {
    const current = getSlotStatus(courtId, dateStr, slot);
    const nextStatus = current === "available" ? "booked" : current === "booked" ? "unavailable" : "available";
    const key = `${courtId}_${dateStr}_${slot}`;
    const updated = { ...courtSlotStatusMap, [key]: nextStatus };
    setCourtSlotStatusMap(updated);
    try {
      safeStorageSet("pams_court_slot_status_map", updated);
      window.dispatchEvent(new Event("pams:sports_data_updated"));
    } catch (e) {}

    // Persist to MongoDB via backend API
    try {
      await updateCourtAvailabilityAPI(courtId, {
        dateStr,
        slot,
        status: nextStatus,
      });
    } catch (e) {
      console.warn("MongoDB slot status update notice:", e);
    }

    showToast(`Slot ${slot} set to ${nextStatus.toUpperCase()}`);
  };

  const handleOpenAllCourtSlots = async (courtId, dateStr) => {
    const slots = [
      "06:00 AM", "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM",
      "04:00 PM", "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"
    ];
    const updated = { ...courtSlotStatusMap };
    const fullMap = {};
    slots.forEach((s) => {
      updated[`${courtId}_${dateStr}_${s}`] = "available";
      fullMap[`${dateStr}_${s}`] = "available";
    });
    setCourtSlotStatusMap(updated);
    try {
      safeStorageSet("pams_court_slot_status_map", updated);
      window.dispatchEvent(new Event("pams:sports_data_updated"));
    } catch (e) {}

    // Persist full map to MongoDB
    try {
      await updateCourtAvailabilityAPI(courtId, { fullMap });
    } catch (e) {
      console.warn("MongoDB open all slots notice:", e);
    }

    showToast("All time slots opened (Available)!");
  };

  const handleBlockAllCourtSlots = async (courtId, dateStr) => {
    const slots = [
      "06:00 AM", "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM",
      "04:00 PM", "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"
    ];
    const updated = { ...courtSlotStatusMap };
    const fullMap = {};
    slots.forEach((s) => {
      updated[`${courtId}_${dateStr}_${s}`] = "unavailable";
      fullMap[`${dateStr}_${s}`] = "unavailable";
    });
    setCourtSlotStatusMap(updated);
    try {
      safeStorageSet("pams_court_slot_status_map", updated);
      window.dispatchEvent(new Event("pams:sports_data_updated"));
    } catch (e) {}

    // Persist full map to MongoDB
    try {
      await updateCourtAvailabilityAPI(courtId, { fullMap });
    } catch (e) {
      console.warn("MongoDB block all slots notice:", e);
    }

    showToast("All slots set to Unavailable (Blocked) for this date.");
  };

  const [selectedAvailabilitySport, setSelectedAvailabilitySport] = useState(() => {
    try {
      const saved = sessionStorage.getItem("pams_selected_avail_sport");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  });

  useEffect(() => {
    try {
      if (selectedAvailabilitySport) {
        sessionStorage.setItem("pams_selected_avail_sport", JSON.stringify(selectedAvailabilitySport));
      } else {
        sessionStorage.removeItem("pams_selected_avail_sport");
      }
    } catch (e) {}
  }, [selectedAvailabilitySport]);

  // Filter States
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("all");
  const [bookingFilterSport, setBookingFilterSport] = useState("all");
  const [bookingFilterStatus, setBookingFilterStatus] = useState("all");
  const [timeframeFilter, setTimeframeFilter] = useState("30");
  const [pricingSubTab, setPricingSubTab] = useState("hourly"); // 'hourly' | 'day' | 'monthly'

  // Dedicated Courts Section States
  const [selectedCourtSportFilter, setSelectedCourtSportFilter] = useState("all");
  const [selectedCourtDayIndex, setSelectedCourtDayIndex] = useState(0);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [activeAvailabilityCourtId, setActiveAvailabilityCourtId] = useState(null);

  // Derived effective courts list (Only courts explicitly created by admin)
  const effectiveCourts = useMemo(() => {
    if (Array.isArray(courtsList)) {
      return courtsList.filter((c) => {
        if (!c || (!c.id && !c._id)) return false;
        const cId = String(c.id || c._id || '');
        if (cId === 'court_badminton_1' || cId.startsWith('court_badminton_') || cId.startsWith('court-badminton-')) return false;
        if (cId.startsWith('court-cricket-') || cId.startsWith('court_cricket_') || cId.startsWith('court_football_')) return false;
        if (cId.startsWith('court_tennis_') || cId.startsWith('court_basketball_') || cId.startsWith('court_table_tennis_')) return false;
        if (c.facility === 'Main Campus') return false;
        if (String(c.description || '').toLowerCase().includes('wooden synthetic')) return false;
        return true;
      });
    }
    return [];
  }, [courtsList]);

  // Quick navigation helpers for Courts & Availability
  const handleOpenCourtAvailability = (court) => {
    const sportName = court.sport || court.facility;
    const matchedSport = sportsList.find(
      (s) => s.name.toLowerCase() === (sportName || "").toLowerCase()
    ) || {
      id: `sp-${court.id}`,
      name: sportName || court.name,
      category: court.courtType === "Indoor" ? "Indoor" : "Outdoor",
      image: court.image || badmintonImg,
      courts: 1,
      status: court.status || "Active",
    };

    setSelectedCourtForAvailability(court);
    setSelectedAvailabilitySport(matchedSport);
    try {
      sessionStorage.setItem("pams_selected_court_avail", JSON.stringify(court));
      sessionStorage.setItem("pams_selected_avail_sport", JSON.stringify(matchedSport));
    } catch (e) {}
    setActiveTab("courts");
    showToast(`Viewing availability schedule for ${court.name}`);
  };

  const handleEditCourt = (court) => {
    setNewCourtForm({
      id: court.id || court._id,
      name: court.name,
      facility: court.facility || court.sport,
      sport: court.sport || court.facility,
      courtType: court.courtType || "Indoor",
      capacity: court.capacity || 16,
      description: court.description || "",
      status: court.status || "Active",
      image: court.image || badmintonImg,
    });
    setActiveTab("add-court");
  };

  // Interactive Calendar State (November 2026)
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(7);
  const [courtSlotStates, setCourtSlotStates] = useState({
    "06:00 AM - 07:00 AM": true,
    "07:00 AM - 08:00 AM": true,
    "08:00 AM - 09:00 AM": true,
    "09:00 AM - 10:00 AM": true,
    "05:00 PM - 06:00 PM": true,
    "06:00 PM - 07:00 PM": true,
    "07:00 PM - 08:00 PM": true,
    "08:00 PM - 09:00 PM": false,
  });

  // Re-sync slot states for selected sport & date
  useEffect(() => {
    if (selectedAvailabilitySport) {
      try {
        const key = `pams_slots_${(selectedAvailabilitySport.name || 'general').toLowerCase()}_${selectedCalendarDate}`;
        const saved = localStorage.getItem(key);
        if (saved) {
          setCourtSlotStates(JSON.parse(saved));
          return;
        }
      } catch (e) {}
    }
    setCourtSlotStates({
      "06:00 AM - 07:00 AM": true,
      "07:00 AM - 08:00 AM": true,
      "08:00 AM - 09:00 AM": true,
      "09:00 AM - 10:00 AM": true,
      "05:00 PM - 06:00 PM": true,
      "06:00 PM - 07:00 PM": true,
      "07:00 PM - 08:00 PM": true,
      "08:00 PM - 09:00 PM": false,
    });
  }, [selectedAvailabilitySport, selectedCalendarDate]);

  // Modal & Details States
  const [selectedAthlete, setSelectedAthlete] = useState(null);
  const [isAddCoachModalOpen, setIsAddCoachModalOpen] = useState(false);
  const [isAddBookingModalOpen, setIsAddBookingModalOpen] = useState(false);
  const [arenaView, setArenaView] = useState("list"); // "list" | "create" | "edit"
  const [editingArenaId, setEditingArenaId] = useState(null);

  // Add New Sport Form (Screen 3 - without facilities option)
  const [newSportForm, setNewSportForm] = useState({
    name: "",
    description: "",
    category: "Outdoor",
    status: "Active",
    image: badmintonImg,
    timings: "05:30 AM – 11:00 PM",
    pricePerHour: 500,
    dayPassPrice: 400,
    monthlyPrice: 3500,
  });

  // Add New Court Form (Screen 6)
  const [newCourtForm, setNewCourtForm] = useState(() => {
    try {
      const saved = sessionStorage.getItem("pams_new_court_form_draft");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      name: "",
      facility: "",
      sport: "",
      courtType: "Indoor",
      capacity: 16,
      description: "",
      status: "Active",
      image: "",
    };
  });

  useEffect(() => {
    try {
      sessionStorage.setItem("pams_new_court_form_draft", JSON.stringify(newCourtForm));
    } catch (e) {}
  }, [newCourtForm]);

  // Add Coach Form (Screen 11)
  const [newCoachForm, setNewCoachForm] = useState({
    name: "",
    email: "",
    phone: "",
    sport: "Badminton",
    experience: "5 yrs",
    ratePerHour: 1200,
    shift: "Morning (06:00 AM – 02:00 PM)",
    status: "Active",
  });

  // Add Court Booking Form
  const [newBookingForm, setNewBookingForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    sport: "Cricket",
    facility: "Cricket Turf East Wing",
    date: new Date().toISOString().slice(0, 10),
    timeSlot: "06:00 AM – 07:00 AM",
    amount: 1400,
    paymentMethod: "UPI (Instant)",
    status: "confirmed",
  });

  // Arena configuration form state (preserved for full ArenaConfigurationPage)
  const [arenaForm, setArenaForm] = useState({
    name: "",
    sport: "Badminton",
    category: "Indoor Courts",
    surface: "BWF Certified Synthetic Floor",
    courts: 4,
    pricePerHour: 500,
    peakPricePerHour: 750,
    timings: "05:00 AM – 11:00 PM",
    capacity: 16,
    trainerName: "Head Court Instructor",
    status: "Active",
    description: "BWF-certified wooden synthetic courts with anti-glare pro lighting.",
    badge: "BWF Certified",
    image: "",
    imageKey: "badminton",
    slots: ["06:00 AM", "07:00 AM", "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"],
  });

  // Fetch and Segment Live Data strictly for Sports
  const fetchSportsData = async () => {
    setLoadingData(true);
    try {
      const [usersRes, bookingsRes, attRes, payRes, arenas, sportsRes, courtsRes] = await Promise.all([
        api.get("/api/users").catch(() => ({ data: { status: "success", data: [] } })),
        api.get("/api/admin/bookings").catch(() => ({ data: { success: true, data: [] } })),
        api.get("/api/attendance").catch(() => ({ data: { data: [] } })),
        api.get("/api/payments").catch(() => ({ data: { data: [] } })),
        fetchSportsArenas().catch(() => []),
        api.get("/api/services?category=sports").catch(() => ({ data: { data: [] } })),
        api.get("/api/courts").catch(() => ({ data: { data: [] } })),
      ]);

      let allUsers = [];
      if (usersRes.data?.status === "success" && Array.isArray(usersRes.data.data)) {
        allUsers = usersRes.data.data;
      }

      // Collect sports bookings (both backend and local)
      const rawBookings = bookingsRes.data?.data && Array.isArray(bookingsRes.data.data) ? [...bookingsRes.data.data] : [];
      try {
        const local = JSON.parse(localStorage.getItem("pams_user_sports_bookings") || "[]");
        if (Array.isArray(local)) {
          local.forEach((item) => {
            if (item.userName || item.name || item.userEmail || item.email) {
              rawBookings.push({
                bookingId: item.bookingId || item.id || `#SB${Math.floor(1000 + Math.random() * 9000)}`,
                customerName: item.userName || item.name,
                customerEmail: item.userEmail || item.email,
                customerPhone: item.userPhone || item.phone,
                activity: item.sport || item.category || item.title || "Sports",
                facilityCourt: item.arenaName || item.court || "Main Arena",
                date: item.date || item.dateIso || "2026-11-05",
                timeSlot: item.selectedSlot || item.timeSlot || "10:00 AM",
                amount: item.amount || item.price || 1400,
                status: item.status || "confirmed",
              });
            }
          });
        }
      } catch (e) {}

      const sportsOnlyBookings = rawBookings.filter((b) => {
        if (!b) return false;
        const category = String(b.category || b.discipline || '').toLowerCase();
        const act = `${b.activity || ""} ${b.serviceName || ""} ${b.facilityCourt || ""} ${b.notes || ""}`.toLowerCase();
        const isSportActivity =
          category === "sports" ||
          act.includes("cricket") ||
          act.includes("turf") ||
          act.includes("football") ||
          act.includes("badminton") ||
          act.includes("tennis") ||
          act.includes("basketball") ||
          act.includes("pickleball") ||
          act.includes("swimming") ||
          act.includes("table tennis") ||
          act.includes("court") ||
          act.includes("arena");
        return isSportActivity;
      });

      // Filter ONLY members who have booked sports activities or purchased sports passes (as requested: only those who booked the sports should be displayed)
      const sportsBookedAthletes = [];
      const seenUserKeys = new Set();

      sportsOnlyBookings.forEach((b) => {
        const bEmail = (b.customerEmail || "").trim().toLowerCase();
        const bName = (b.customerName || "").trim();
        const key = bEmail || bName.toLowerCase();
        if (!key || seenUserKeys.has(key)) return;
        seenUserKeys.add(key);

        // Find matched user in allUsers if available for phone or profile info
        const matchedUser = allUsers.find(
          (u) =>
            (bEmail && (u.email || "").toLowerCase() === bEmail) ||
            (bName && (u.name || "").toLowerCase() === bName.toLowerCase())
        );

        sportsBookedAthletes.push({
          _id: matchedUser?._id || `spt_bkg_${b.bookingId || Date.now()}`,
          name: matchedUser?.name || bName,
          email: matchedUser?.email || b.customerEmail || "--",
          phone: matchedUser?.phone || b.customerPhone || "--",
          status: matchedUser?.status || "Active",
          primarySport: b.activity || b.serviceName || "Sports",
          membershipPlan: "Sports Booking",
        });
      });

      // Also support sports passes / members if enrolled locally
      try {
        const localMembers = JSON.parse(localStorage.getItem("pams_sports_members") || "[]");
        if (Array.isArray(localMembers)) {
          localMembers.forEach((lm) => {
            const lmEmail = (lm.email || "").trim().toLowerCase();
            const lmKey = lmEmail || (lm.name || "").trim().toLowerCase();
            if (lmKey && !seenUserKeys.has(lmKey)) {
              seenUserKeys.add(lmKey);
              sportsBookedAthletes.push({
                _id: lm.id || `local_spt_${Date.now()}`,
                name: lm.name,
                email: lm.email || "--",
                phone: lm.phone || "--",
                status: lm.status || "Active",
                primarySport: lm.primarySport || "Sports",
                membershipPlan: lm.plan || lm.membershipType || "Sports Pass",
              });
            }
          });
        }
      } catch (e) {}

      // Filter coaches
      const sportsCoaches = allUsers.filter((u) => {
        const role = String(u.role || "").toUpperCase();
        const isCoach = role === "TRAINER" || role === "COACH" || role === "INSTRUCTOR";
        if (!isCoach) return false;
        const assignedSvc = (u.assignedService || u.department || u.domain || "").toLowerCase();
        const specStr = (u.spec || u.specialization || "").toLowerCase();
        return assignedSvc === "sports" || specStr.includes("badminton") || specStr.includes("cricket") || specStr.includes("tennis") || specStr.includes("swimming");
      });

      setAthletesList(sportsBookedAthletes.length > 0 ? sportsBookedAthletes : ORIGINAL_MEMBERS);
      setCoachesList(sportsCoaches);
      setBookingsList(sportsOnlyBookings);
      setAttendanceList(Array.isArray(attRes.data?.data) ? attRes.data.data : []);
      setPaymentsList(Array.isArray(payRes.data?.data) ? payRes.data.data : []);
      setServicesList(Array.isArray(arenas) ? arenas : []);

      // 1. Sync Sports Catalog from MongoDB
      if (sportsRes?.data?.data && Array.isArray(sportsRes.data.data)) {
        const serverSports = sportsRes.data.data
          .filter((s) => !isDummySport(s))
          .map((s) => ({
            id: s._id || s.id,
            _id: s._id || s.id,
            name: s.name || s.sport,
            sport: s.sport || s.name,
            category: s.category || "Outdoor",
            courts: Number(s.courts) || 0,
            facilities: Number(s.courts) || 0,
            pricePerHour: Number(s.pricePerHour) || 500,
            dayPassPrice: Number(s.dayPassPrice) || 400,
            monthlyPrice: Number(s.monthlyPrice) || 3500,
            timings: s.timings || "05:30 AM – 11:00 PM",
            capacity: Number(s.capacity) || 0,
            status: s.status || "Active",
            image: s.image,
            desc: s.description || s.desc || "",
            description: s.description || s.desc || "",
            surface: s.surface || "Professional Synthetic / Turf",
            slots: Array.isArray(s.slots) && s.slots.length > 0 ? s.slots : getStandardDefaultSlots(),
          }));
        if (serverSports.length > 0) {
          setSportsList(serverSports);
          safeStorageSet('pams_admin_sports_catalog', serverSports);
        }
      } else {
        const cleanSports = fetchAdminSportsCatalog();
        if (cleanSports.length > 0) {
          setSportsList(cleanSports);
        }
      }

      // 2. Sync Courts & Slot Availability from MongoDB
      if (courtsRes?.data?.data && Array.isArray(courtsRes.data.data)) {
        const serverCourts = courtsRes.data.data;
        if (serverCourts.length > 0) {
          setCourtsList(serverCourts);
          safeStorageSet('pams_admin_sports_courts', serverCourts);

          const slotMap = { ...courtSlotStatusMap };
          serverCourts.forEach((c) => {
            if (c.slotAvailability && typeof c.slotAvailability === 'object') {
              Object.entries(c.slotAvailability).forEach(([k, st]) => {
                slotMap[`${c._id || c.id}_${k}`] = st;
                slotMap[`${c.name}_${k}`] = st;
              });
            }
          });
          setCourtSlotStatusMap(slotMap);
        }
      } else {
        try {
          sanitizeSportsStorage();
          const savedCourts = localStorage.getItem("pams_admin_sports_courts");
          if (savedCourts) {
            const parsedCourts = JSON.parse(savedCourts);
            if (Array.isArray(parsedCourts)) {
              const cleanCourts = parsedCourts.filter((c) => {
                if (!c || !c.name) return false;
                const cLower = String(c.name).toLowerCase();
                const cSport = String(c.sport || c.facility || '').toLowerCase();
                if (cLower === 'turf cricket') return false;
                if (cSport.includes('cricket') || cLower.includes('cricket')) return false;
                return true;
              });
              setCourtsList(cleanCourts);
            }
          }
        } catch (e) {}
      }
    } catch (err) {
      console.warn("Sports data sync notice:", err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchSportsData();

    // Socket.IO real-time synchronization listeners
    const socket = getSocket();
    const handleSportsSync = () => {
      fetchSportsData();
    };
    const handleCourtsSync = () => {
      fetchSportsData();
    };
    const handleAvailabilitySync = () => {
      try {
        const savedSlots = localStorage.getItem("pams_booked_court_slots");
        if (savedSlots) setBookedCourtSlots(JSON.parse(savedSlots));
        const savedMap = localStorage.getItem("pams_court_slot_status_map");
        if (savedMap) setCourtSlotStatusMap(JSON.parse(savedMap));
      } catch (e) {}
      fetchSportsData();
    };

    socket.on('sportsUpdated', handleSportsSync);
    socket.on('courtsUpdated', handleCourtsSync);
    socket.on('courtAvailabilityUpdated', handleAvailabilitySync);
    socket.on('bookingCreated', handleAvailabilitySync);
    socket.on('pricingUpdated', handleSportsSync);

    window.addEventListener('pams:slot_booking_updated', handleAvailabilitySync);
    window.addEventListener('storage', handleAvailabilitySync);

    return () => {
      socket.off('sportsUpdated', handleSportsSync);
      socket.off('courtsUpdated', handleCourtsSync);
      socket.off('courtAvailabilityUpdated', handleAvailabilitySync);
      socket.off('bookingCreated', handleAvailabilitySync);
      socket.off('pricingUpdated', handleSportsSync);
      window.removeEventListener('pams:slot_booking_updated', handleAvailabilitySync);
      window.removeEventListener('storage', handleAvailabilitySync);
    };
  }, []);

  // Calculated Metrics
  const calculatedRevenue = useMemo(() => {
    const total = bookingsList.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    return total > 0 ? total.toLocaleString("en-IN") : "8,24,500";
  }, [bookingsList]);

  // Handlers for Add Sport (Screen 3)
  const handleImageFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxWidth: 600, maxHeight: 400, quality: 0.7 });
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setNewSportForm((prev) => ({ ...prev, image: uploadEvent.target.result }));
        showToast("Image loaded into preview!");
      };
      reader.readAsDataURL(compressed || file);
    } catch (err) {
      try {
        const reader = new FileReader();
        reader.onload = (uploadEvent) => {
          setNewSportForm((prev) => ({ ...prev, image: uploadEvent.target.result }));
          showToast("Image loaded into preview!");
        };
        reader.readAsDataURL(file);
      } catch (innerErr) {
        showToast("Could not load image file", "error");
      }
    }
  };

  const handleCreateSportSubmit = async (e) => {
    e.preventDefault();
    if (!newSportForm.name.trim()) {
      showToast("Please enter sport name", "error");
      return;
    }

    const sportName = newSportForm.name.trim();
    const category = newSportForm.category || "Outdoor";
    const pricePerHour = Number(newSportForm.pricePerHour) || 500;
    const dayPassPrice = Number(newSportForm.dayPassPrice) || 400;
    const monthlyPrice = Number(newSportForm.monthlyPrice) || 3500;
    const timings = newSportForm.timings || "05:30 AM – 11:00 PM";
    const image = newSportForm.image || badmintonImg;
    const description = newSportForm.description || `${sportName} sports facilities active and open for bookings.`;

    const sportPayload = {
      name: sportName,
      sport: sportName,
      category: category,
      facilities: 0,
      courts: 0,
      pricePerHour: pricePerHour,
      dayPassPrice: dayPassPrice,
      monthlyPrice: monthlyPrice,
      timings: timings,
      capacity: 0,
      status: newSportForm.status || "Active",
      image: image,
      desc: description,
      description: description,
      surface: "Professional Synthetic / Turf",
      slots: getStandardDefaultSlots(),
    };

    let created = {
      ...sportPayload,
      id: `sp-${Date.now()}`,
      _id: `sp-${Date.now()}`,
    };

    // 1. Save to MongoDB via backend API (emits sportsUpdated & pricingUpdated via Socket.IO)
    try {
      const res = await api.post('/api/services', {
        ...sportPayload,
        category: 'sports',
      });
      if (res.data?.data) {
        const serverSport = res.data.data;
        created = {
          ...created,
          ...serverSport,
          id: serverSport._id || created.id,
          _id: serverSport._id || created._id,
        };
      }
    } catch (apiErr) {
      console.warn("Backend sport save notice:", apiErr.message);
    }

    // 2. Update sportsList state in Sports Admin Dashboard & persistent storage
    const updatedSports = [created, ...sportsList.filter((s) => s.id !== created.id && s.name.toLowerCase() !== sportName.toLowerCase())];
    setSportsList(updatedSports);
    try {
      safeStorageSet('pams_admin_sports_catalog', updatedSports);
    } catch (err) {}

    // 3. Save into live arenas and services for offline resilience
    try {
      await saveSportsArena(created);
    } catch (err) {}

    // 4. Fire parallel sync events across all tabs and landing pages
    window.dispatchEvent(new Event('pams:sports_data_updated'));
    window.dispatchEvent(new CustomEvent('pams_services_updated'));

    // Reset form
    setNewSportForm({
      name: "",
      description: "",
      category: "Outdoor",
      status: "Active",
      image: badmintonImg,
      timings: "05:30 AM – 11:00 PM",
      pricePerHour: 500,
      dayPassPrice: 400,
      monthlyPrice: 3500,
    });

    showToast(`✓ Sport "${created.name}" created! Click on its card to add courts.`);
    setActiveTab("sports");
  };

  const handleDeleteSport = async (sportToDelete) => {
    const confirmDel = window.confirm(`Are you sure you want to delete "${sportToDelete.name}"? It will also be removed from the landing page.`);
    if (!confirmDel) return;

    const delId = String(sportToDelete.id || sportToDelete._id || "");
    const delName = (sportToDelete.name || "").toLowerCase().trim();
    const delSport = (sportToDelete.sport || "").toLowerCase().trim();

    // 1. Delete from MongoDB via backend API (cascades court deletions and emits sportsUpdated & courtsUpdated via Socket.IO)
    try {
      if (delId && !delId.startsWith('sp-')) {
        await api.delete(`/api/services/${delId}`);
      } else {
        await api.delete(`/api/services/${delId}`).catch(() => null);
      }
    } catch (err) {
      console.warn("Backend delete sport notice:", err.message);
    }

    // 2. Update sportsList
    const updatedSports = sportsList.filter((s) => {
      const sId = String(s.id || s._id || "");
      const sName = (s.name || "").toLowerCase().trim();
      const sSport = (s.sport || "").toLowerCase().trim();
      if (delId && sId === delId) return false;
      if (delName && (sName === delName || sSport === delName || sName === `turf ${delName}`)) return false;
      if (delSport && (sName === delSport || sSport === delSport || sName === `turf ${delSport}`)) return false;
      return true;
    });
    setSportsList(updatedSports);
    try {
      safeStorageSet('pams_admin_sports_catalog', updatedSports);
    } catch (err) {}

    // 3. Remove any courts under this sport
    const updatedCourts = courtsList.filter((c) => {
      const cSport = (c.sport || "").toLowerCase().trim();
      const cFacility = (c.facility || "").toLowerCase().trim();
      if (delName && (cSport === delName || cFacility === delName)) return false;
      if (delSport && (cSport === delSport || cFacility === delSport)) return false;
      return true;
    });
    setCourtsList(updatedCourts);
    try {
      safeStorageSet('pams_admin_sports_courts', updatedCourts);
    } catch (err) {}

    // 4. Fire parallel sync events across all components
    window.dispatchEvent(new Event('pams:sports_data_updated'));
    window.dispatchEvent(new CustomEvent('pams_services_updated'));

    showToast(`✓ Sport "${sportToDelete.name}" removed from platform and landing page.`);
  };

  // Click on sport card opens "Add Court" for that sport (Screen 6)
  const handleSelectSportToAddCourt = (sportItem) => {
    setSelectedSportForCourt(sportItem);
    const existingForSport = courtsList.filter(
      (c) => (c.sport && c.sport.toLowerCase() === sportItem.name.toLowerCase()) ||
             (c.facility && c.facility.toLowerCase() === sportItem.name.toLowerCase())
    );
    const nextNum = existingForSport.length + 1;
    setNewCourtForm({
      name: `${sportItem.name} Court ${nextNum}`,
      facility: sportItem.name,
      sport: sportItem.name,
      courtType: (sportItem.category || "").toLowerCase().includes("indoor") ? "Indoor" : "Outdoor",
      capacity: 16,
      description: `Professional tournament-grade ${sportItem.name} court equipped for live match play.`,
      status: "Active",
      image: sportItem.image || badmintonImg,
    });
    setActiveTab("add-court");
  };

  // Handlers for Add Court (Screen 6)
  const handleCreateCourtSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newCourtForm.name.trim()) {
      showToast("Please enter court name", "error");
      return;
    }
    const facilityName = newCourtForm.facility || (sportsList[0]?.name) || "Sports Facility";
    const courtId = `court_${Date.now()}`;
    const sportName = newCourtForm.sport || facilityName;
    const matchedSport = sportsList.find((s) => s.name.toLowerCase() === sportName.toLowerCase());
    const courtImage = newCourtForm.image || matchedSport?.image || resolveArenaImage({ sport: sportName, name: newCourtForm.name }) || badmintonImg;

    const courtPayload = {
      name: newCourtForm.name.trim(),
      facility: facilityName,
      sport: sportName,
      courtType: newCourtForm.courtType || "Indoor",
      surface: newCourtForm.courtType === "Indoor" ? "Synthetic Cushion Floor" : "Outdoor Turf",
      capacity: Number(newCourtForm.capacity) || 16,
      pricePerHour: matchedSport?.pricePerHour || 500,
      peakPricePerHour: (matchedSport?.pricePerHour || 500) + 200,
      status: newCourtForm.status || "Active",
      description: newCourtForm.description || `Professional tournament-ready court under ${facilityName}.`,
      image: courtImage,
      timings: matchedSport?.timings || "05:30 AM – 11:00 PM",
      slots: getStandardDefaultSlots(),
    };

    let createdCourt = {
      ...courtPayload,
      id: courtId,
      _id: courtId,
    };

    // 1. Save to MongoDB via backend API (emits courtsUpdated & sportsUpdated via Socket.IO)
    try {
      const serverCourt = await saveCourtToAPI(courtPayload);
      if (serverCourt) {
        createdCourt = {
          ...createdCourt,
          ...serverCourt,
          id: serverCourt._id || createdCourt.id,
          _id: serverCourt._id || createdCourt._id,
        };
      }
    } catch (apiErr) {
      console.warn("Backend court save notice:", apiErr.message);
    }

    // 2. Add to courtsList
    const updatedCourts = [createdCourt, ...courtsList];
    setCourtsList(updatedCourts);
    try {
      safeStorageSet('pams_admin_sports_courts', updatedCourts);
    } catch (err) {}

    // 3. Update parent sport courts count in sportsList & persistent storage
    const newCount = updatedCourts.filter(
      (c) => (c.sport && c.sport.toLowerCase() === sportName.toLowerCase()) ||
             (c.facility && c.facility.toLowerCase() === facilityName.toLowerCase())
    ).length;

    const updatedSports = sportsList.map((sp) => {
      if (sp.name.toLowerCase() === sportName.toLowerCase()) {
        return {
          ...sp,
          courts: newCount,
          facilities: newCount,
          capacity: newCount * (Number(createdCourt.capacity) || 16),
        };
      }
      return sp;
    });
    setSportsList(updatedSports);
    try {
      safeStorageSet('pams_admin_sports_catalog', updatedSports);
    } catch (err) {}

    // 4. Fire parallel sync events across all components
    window.dispatchEvent(new Event('pams:sports_data_updated'));
    window.dispatchEvent(new CustomEvent('pams_services_updated'));

    showToast(`✓ Court "${createdCourt.name}" created under ${facilityName}! (Total ${newCount} ${newCount === 1 ? 'Court' : 'Courts'})`);

    // Reset next court name for convenience and navigate to courts view
    setNewCourtForm((prev) => ({
      ...prev,
      name: `${facilityName} Court ${newCount + 1}`,
      description: "",
    }));
    setActiveTab("courts");
  };

  const handleDeleteCourt = async (courtToDelete) => {
    const confirmDel = window.confirm(`Are you sure you want to delete court "${courtToDelete.name}"?`);
    if (!confirmDel) return;

    const courtId = courtToDelete._id || courtToDelete.id;

    // 1. Delete from MongoDB via backend API (emits courtsUpdated & sportsUpdated via Socket.IO)
    try {
      await deleteCourtFromAPI(courtId);
    } catch (err) {
      console.warn("Backend court delete notice:", err.message);
    }

    const updatedCourts = courtsList.filter((c) => (c._id || c.id) !== courtId);
    setCourtsList(updatedCourts);
    try {
      safeStorageSet('pams_admin_sports_courts', updatedCourts);
    } catch (err) {}

    const parentSport = (courtToDelete.sport || courtToDelete.facility || "").toLowerCase();
    const remainingCount = updatedCourts.filter(
      (c) => (c.sport && c.sport.toLowerCase() === parentSport) ||
             (c.facility && c.facility.toLowerCase() === parentSport)
    ).length;

    const updatedSports = sportsList.map((sp) => {
      if (sp.name.toLowerCase() === parentSport) {
        return {
          ...sp,
          courts: remainingCount,
          facilities: remainingCount,
          capacity: remainingCount * (Number(courtToDelete.capacity) || 16),
        };
      }
      return sp;
    });
    setSportsList(updatedSports);
    try {
      safeStorageSet('pams_admin_sports_catalog', updatedSports);
    } catch (err) {}

    window.dispatchEvent(new Event('pams:sports_data_updated'));
    window.dispatchEvent(new CustomEvent('pams_services_updated'));
    showToast(`Court "${courtToDelete.name}" removed.`);
  };

  // Photo upload for Add Staff
  const handleStaffPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxWidth: 400, maxHeight: 400, quality: 0.8 });
      const reader = new FileReader();
      reader.onload = () => {
        setNewStaffForm((prev) => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(compressed);
    } catch (err) {
      const reader = new FileReader();
      reader.onload = () => {
        setNewStaffForm((prev) => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };
  const handleStaffAvatarUpload = handleStaffPhotoUpload;

  // Handlers for Staff Management
  const handleCreateStaffSubmit = (e) => {
    e.preventDefault();
    if (!newStaffForm.name.trim()) {
      showToast("Please enter staff member's name", "error");
      return;
    }
    if (!newStaffForm.email.trim()) {
      showToast("Please enter staff member's email", "error");
      return;
    }
    if (!newStaffForm.phone.trim()) {
      showToast("Please enter staff member's phone number", "error");
      return;
    }

    const createdStaff = {
      id: Date.now(),
      name: newStaffForm.name.trim(),
      role: newStaffForm.role,
      email: newStaffForm.email.trim(),
      phone: newStaffForm.phone.startsWith("+91") ? newStaffForm.phone : `+91 ${newStaffForm.phone.trim()}`,
      experience: newStaffForm.experience || (newStaffForm.role === "Trainer" ? "5 Years" : "2 Years"),
      status: newStaffForm.status || "Active",
      specialization: newStaffForm.role === "Trainer" ? (newStaffForm.specialization || "Head Coach") : (newStaffForm.deskTerminal || "Front Desk"),
      assignedSports: newStaffForm.role === "Trainer" ? (newStaffForm.assignedSports?.length ? newStaffForm.assignedSports : ["Cricket"]) : [],
      availabilityDays: newStaffForm.role === "Trainer" ? (newStaffForm.availabilityDays?.length ? newStaffForm.availabilityDays : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]) : [],
      shiftTiming: newStaffForm.role === "Receptionist" ? newStaffForm.shiftTiming : "",
      deskTerminal: newStaffForm.role === "Receptionist" ? newStaffForm.deskTerminal : "",
      dutyDays: newStaffForm.role === "Receptionist" ? (newStaffForm.dutyDays?.length ? newStaffForm.dutyDays : ["Mon", "Tue", "Wed", "Thu", "Fri"]) : [],
      avatar: newStaffForm.avatar || (newStaffForm.role === "Trainer" ? coachShuttle : ananyaAvatar),
      isCustom: true,
    };

    setStaffList((prev) => [createdStaff, ...prev.filter((s) => s.id !== createdStaff.id)]);
    setActiveTab("staff");
    showToast(`✓ ${createdStaff.role} "${createdStaff.name}" registered successfully!`);

    // Reset form
    setNewStaffForm({
      role: "Trainer",
      avatar: "",
      name: "",
      email: "",
      phone: "",
      password: "",
      specialization: "Cricket Head Coach",
      experience: "5 Years",
      assignedSports: ["Cricket", "Football"],
      availabilityDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      shiftTiming: "Morning (06:00 AM – 02:00 PM)",
      deskTerminal: "Front Desk Arena 1",
      dutyDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      status: "Active",
    });
  };

  const handleDeleteStaff = (id) => {
    const target = staffList.find((s) => s.id === id);
    setStaffList((prev) => prev.filter((s) => s.id !== id));
    showToast(`Staff member "${target?.name || ''}" removed.`, "info");
  };

  const handleEditStaff = (staff) => {
    setNewStaffForm({
      role: staff.role || "Trainer",
      avatar: staff.avatar || "",
      name: staff.name || "",
      email: staff.email || "",
      phone: (staff.phone || "").replace("+91", "").trim(),
      password: "••••••••",
      specialization: staff.specialization || "Cricket Head Coach",
      experience: staff.experience || "5 Years",
      assignedSports: staff.assignedSports || ["Cricket"],
      availabilityDays: staff.availabilityDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      shiftTiming: staff.shiftTiming || "Morning (06:00 AM – 02:00 PM)",
      deskTerminal: staff.deskTerminal || "Front Desk Arena 1",
      dutyDays: staff.dutyDays || ["Mon", "Tue", "Wed", "Thu", "Fri"],
      status: staff.status || "Active",
    });
    setActiveTab("add-staff");
  };

  // Filtered staff list for search, subtab, and status filters
  const filteredStaffList = useMemo(() => {
    return staffList.filter((s) => {
      if (staffSubTab === "trainers" && s.role?.toLowerCase() !== "trainer") return false;
      if (staffSubTab === "receptionists" && s.role?.toLowerCase() !== "receptionist") return false;
      if (staffStatusFilter !== "All" && s.status !== staffStatusFilter) return false;
      if (staffSearchQuery.trim()) {
        const q = staffSearchQuery.toLowerCase();
        const nameMatch = (s.name || "").toLowerCase().includes(q);
        const emailMatch = (s.email || "").toLowerCase().includes(q);
        const phoneMatch = (s.phone || "").toLowerCase().includes(q);
        const roleMatch = (s.role || "").toLowerCase().includes(q);
        const specMatch = (s.specialization || "").toLowerCase().includes(q);
        return nameMatch || emailMatch || phoneMatch || roleMatch || specMatch;
      }
      return true;
    });
  }, [staffList, staffSubTab, staffStatusFilter, staffSearchQuery]);

  // Handlers for Add Coach
  const handleCreateCoachSubmit = async (e) => {
    e.preventDefault();
    if (!newCoachForm.name.trim()) {
      showToast("Please enter coach name", "error");
      return;
    }
    const newCoach = {
      _id: `coach_${Date.now()}`,
      name: newCoachForm.name.trim(),
      email: newCoachForm.email.trim() || `${newCoachForm.name.toLowerCase().replace(/\s+/g, '')}@pams.in`,
      phone: newCoachForm.phone.trim() || "+91 98765 43210",
      role: "TRAINER",
      specialization: `${newCoachForm.sport} Certified Coach`,
      experience: newCoachForm.experience,
      assignedService: "sports",
      status: newCoachForm.status,
    };
    setCoachesList([newCoach, ...coachesList]);
    setIsAddCoachModalOpen(false);
    showToast(`✓ Coach "${newCoach.name}" added to roster!`);
  };

  // Handler for Export CSV
  const handleExportBookingsCSV = () => {
    if (bookingsList.length === 0) {
      showToast("No bookings available to export", "error");
      return;
    }
    const headers = ["Booking ID", "Customer Name", "Customer Email", "Sport", "Facility", "Date", "Time Slot", "Amount", "Status"];
    const rows = bookingsList.map((b) => [
      b.bookingId || "N/A",
      b.customerName || "Member",
      b.customerEmail || "N/A",
      b.activity || "Sports",
      b.facilityCourt || "Main Court",
      b.date || "N/A",
      b.timeSlot || "N/A",
      b.amount || 0,
      b.status || "confirmed",
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `pams_sports_bookings_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("✓ Exported Sports Bookings CSV successfully!");
  };

  // Handle slot toggle on calendar
  const handleToggleSlot = (slotKey) => {
    setCourtSlotStates((prev) => {
      const updated = {
        ...prev,
        [slotKey]: !prev[slotKey],
      };
      if (selectedAvailabilitySport) {
        try {
          const key = `pams_slots_${(selectedAvailabilitySport.name || 'general').toLowerCase()}_${selectedCalendarDate}`;
          localStorage.setItem(key, JSON.stringify(updated));
          window.dispatchEvent(new Event('pams:sports_data_updated'));
        } catch (e) {}
      }
      return updated;
    });
    showToast(`Slot ${slotKey} status updated!`);
  };

  // Handle Password Update
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }
    setChangingPassword(true);
    try {
      await api.put("/api/auth/change-password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      showToast("✓ Password updated successfully!");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update password", "error");
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="sports-admin-wrapper">
      {/* Toast Alert */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: 20,
            right: 28,
            zIndex: 9999,
            background: "#0A1917",
            color: "#FFFFFF",
            padding: "12px 20px",
            borderRadius: 10,
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)",
            fontWeight: 700,
            fontSize: "0.86rem",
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
          1. DARK LEFT SIDEBAR (EXACT REPLICATION FROM SCREENSHOTS)
          =================================================================== */}
      <aside className="pams-sports-sidebar">
        <div>
          {/* Brand Header */}
          <div className="sports-sidebar-brand" onClick={() => setActiveTab("dashboard")}>
            <div className="sports-sidebar-logo-icon">
              <Trophy size={20} />
            </div>
            <div className="sports-sidebar-brand-text">
              <span className="sports-sidebar-brand-name">PAMS</span>
              <span className="sports-sidebar-brand-tagline">Fitness & Sports</span>
            </div>
          </div>

          {/* Navigation Menu (12 Distinct Sections) */}
          <nav className="sports-sidebar-menu">
            <button
              type="button"
              className={`sports-sidebar-btn ${activeTab === "dashboard" ? "active" : ""}`}
              onClick={() => setActiveTab("dashboard")}
            >
              <div className="sports-sidebar-btn-left">
                <span className="sports-sidebar-icon"><i className="fa-solid fa-gauge-high"></i></span>
                <span>Dashboard</span>
              </div>
            </button>

            <button
              type="button"
              className={`sports-sidebar-btn ${activeTab === "sports" || activeTab === "add-sport" ? "active" : ""}`}
              onClick={() => setActiveTab("sports")}
            >
              <div className="sports-sidebar-btn-left">
                <span className="sports-sidebar-icon"><i className="fa-solid fa-trophy"></i></span>
                <span>Sports</span>
              </div>
              <span className="sports-sidebar-count-badge">{sportsList.length}</span>
            </button>

            <button
              type="button"
              className={`sports-sidebar-btn ${activeTab === "categories" ? "active" : ""}`}
              onClick={() => setActiveTab("categories")}
            >
              <div className="sports-sidebar-btn-left">
                <span className="sports-sidebar-icon"><i className="fa-solid fa-shapes"></i></span>
                <span>Categories</span>
              </div>
            </button>

            <button
              type="button"
              className={`sports-sidebar-btn ${
                activeTab === "facilities" ||
                activeTab === "courts" ||
                activeTab === "add-court" ||
                activeTab === "availability"
                  ? "active"
                  : ""
              }`}
              onClick={() => {
                setSelectedCourtSportFilter("all");
                setSelectedCourtForAvailability(null);
                setSelectedAvailabilitySport(null);
                try {
                  sessionStorage.removeItem("pams_selected_court_avail");
                  sessionStorage.removeItem("pams_selected_avail_sport");
                } catch (e) {}
                setActiveTab("courts");
              }}
            >
              <div className="sports-sidebar-btn-left">
                <span className="sports-sidebar-icon"><i className="fa-solid fa-building-circle-check"></i></span>
                <span>Courts</span>
              </div>
              {effectiveCourts.length > 0 && (
                <span className="sports-sidebar-count-badge">{effectiveCourts.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`sports-sidebar-btn ${activeTab === "pricing" ? "active" : ""}`}
              onClick={() => setActiveTab("pricing")}
            >
              <div className="sports-sidebar-btn-left">
                <span className="sports-sidebar-icon"><i className="fa-solid fa-tags"></i></span>
                <span>Pricing & Passes</span>
              </div>
            </button>

            <button
              type="button"
              className={`sports-sidebar-btn ${activeTab === "bookings" ? "active" : ""}`}
              onClick={() => setActiveTab("bookings")}
            >
              <div className="sports-sidebar-btn-left">
                <span className="sports-sidebar-icon"><i className="fa-solid fa-calendar-days"></i></span>
                <span>Bookings</span>
              </div>
              <span className="sports-sidebar-count-badge">{bookingsList.length}</span>
            </button>

            <button
              type="button"
              className={`sports-sidebar-btn ${activeTab === "members" ? "active" : ""}`}
              onClick={() => setActiveTab("members")}
            >
              <div className="sports-sidebar-btn-left">
                <span className="sports-sidebar-icon"><i className="fa-solid fa-users"></i></span>
                <span>Members</span>
              </div>
            </button>

            <button
              type="button"
              className={`sports-sidebar-btn ${activeTab === "staff" || activeTab === "trainers" ? "active" : ""}`}
              onClick={() => setActiveTab("staff")}
            >
              <div className="sports-sidebar-btn-left">
                <span className="sports-sidebar-icon"><i className="fa-solid fa-users"></i></span>
                <span>Staff</span>
              </div>
            </button>

            <button
              type="button"
              className={`sports-sidebar-btn ${activeTab === "reports" ? "active" : ""}`}
              onClick={() => setActiveTab("reports")}
            >
              <div className="sports-sidebar-btn-left">
                <span className="sports-sidebar-icon"><i className="fa-solid fa-chart-simple"></i></span>
                <span>Reports</span>
              </div>
            </button>

            <button
              type="button"
              className={`sports-sidebar-btn ${activeTab === "settings" ? "active" : ""}`}
              onClick={() => setActiveTab("settings")}
            >
              <div className="sports-sidebar-btn-left">
                <span className="sports-sidebar-icon"><i className="fa-solid fa-gear"></i></span>
                <span>Settings</span>
              </div>
            </button>
          </nav>
        </div>

        {/* Bottom Silhouette & Logout */}
        <div>
          <button
            type="button"
            className="sports-sidebar-btn"
            style={{ margin: "0 12px 10px 12px", width: "calc(100% - 24px)" }}
            onClick={onLogout}
          >
            <div className="sports-sidebar-btn-left">
              <span className="sports-sidebar-icon"><LogOut size={16} /></span>
              <span>Logout</span>
            </div>
          </button>

          <div className="sports-sidebar-footer">
            <img src={athleteSilhouette} alt="Athletes" className="sports-sidebar-silhouette" />
            <span className="sports-sidebar-slogan">Train. Play. Grow.</span>
          </div>
        </div>
      </aside>

      {/* ===================================================================
          2. MAIN CONTENT AREA (TOPBAR + SCROLLABLE CANVAS)
          =================================================================== */}
      <div className="pams-sports-main">
        {/* Topbar */}
        <header className="pams-sports-topbar">
          <div className="sports-topbar-search">
            <Search size={15} color="#94A3B8" />
            <input
              type="text"
              placeholder="Search anything..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="sports-topbar-right">
            {onOpenSportsPage && (
              <button
                type="button"
                className="sports-btn-secondary"
                onClick={onOpenSportsPage}
                style={{ padding: "6px 14px", fontSize: "0.78rem" }}
              >
                <Eye size={14} color="#10B981" />
                <span>View Sports Home Page</span>
              </button>
            )}

            <button
              type="button"
              className="sports-topbar-icon-btn"
              title="Notifications"
              onClick={() => showToast("All sports notifications are up to date.")}
            >
              <Bell size={16} />
              <span className="alert-dot" />
            </button>

            <div
              className="sports-topbar-profile-pill"
              onClick={() => setActiveTab("settings")}
              title={adminProfile.email}
            >
              <div className="sports-topbar-profile-avatar">
                {adminProfile.name.charAt(0).toUpperCase()}
              </div>
              <span className="sports-topbar-profile-name">
                {adminProfile.name.split(" ")[0]} (Admin)
              </span>
              <ChevronDown size={14} color="#94A3B8" />
            </div>
          </div>
        </header>

        {/* Scrollable View Canvas */}
        <main className="pams-sports-canvas">
          {/* =================================================================
              SCREEN 1: DASHBOARD (OVERVIEW)
              ================================================================= */}
          {activeTab === "dashboard" && (
            <>
              {/* Header */}
              <div className="sports-view-header">
                <div>
                  <h1 className="sports-view-title">Welcome back, {adminProfile.name.split(" ")[0]}!</h1>
                  <p className="sports-view-subtitle">Here's what's happening at PAMS today.</p>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    type="button"
                    className="sports-btn-primary"
                    onClick={() => setActiveTab("add-sport")}
                  >
                    <Plus size={15} /> + Add Sport
                  </button>
                </div>
              </div>

              {/* 4 Stat Cards */}
              <div className="sports-stat-grid">
                <div className="sports-stat-card">
                  <div className="sports-stat-icon-wrap" style={{ background: "#ECFDF5", color: "#10B981" }}>
                    <Users size={20} />
                  </div>
                  <div className="sports-stat-content">
                    <span className="sports-stat-value">{athletesList.length > 0 ? athletesList.length : "12,840"}</span>
                    <span className="sports-stat-label">Total Members</span>
                    <span className="sports-stat-trend">↑ 12% This month</span>
                  </div>
                </div>

                <div className="sports-stat-card">
                  <div className="sports-stat-icon-wrap" style={{ background: "#EFF6FF", color: "#2563EB" }}>
                    <CalendarCheck size={20} />
                  </div>
                  <div className="sports-stat-content">
                    <span className="sports-stat-value">{bookingsList.length > 0 ? bookingsList.length : "3,210"}</span>
                    <span className="sports-stat-label">Total Bookings</span>
                    <span className="sports-stat-trend">↑ 16% Total Bookings</span>
                  </div>
                </div>

                <div className="sports-stat-card">
                  <div className="sports-stat-icon-wrap" style={{ background: "#F0FDF4", color: "#059669" }}>
                    <CreditCard size={20} />
                  </div>
                  <div className="sports-stat-content">
                    <span className="sports-stat-value">₹{calculatedRevenue}</span>
                    <span className="sports-stat-label">Total Revenue</span>
                    <span className="sports-stat-trend">↑ 22%</span>
                  </div>
                </div>

                <div className="sports-stat-card">
                  <div className="sports-stat-icon-wrap" style={{ background: "#FAF5FF", color: "#9333EA" }}>
                    <Trophy size={20} />
                  </div>
                  <div className="sports-stat-content">
                    <span className="sports-stat-value">{sportsList.length}</span>
                    <span className="sports-stat-label">Active Sports</span>
                    <span className="sports-stat-trend">↑ 5%</span>
                  </div>
                </div>
              </div>

              {/* Middle Row: Bookings Overview Curve + Popular Sports Donut */}
              <div className="sports-row-2col">
                {/* Bookings Overview Chart */}
                <div className="sports-card">
                  <div className="sports-chart-header">
                    <div>
                      <h3 className="sports-chart-title">Bookings Overview</h3>
                      <span style={{ fontSize: "0.75rem", color: "#64748B" }}>Real-time court reservation telemetry</span>
                    </div>
                    <div className="sports-pill-tabs">
                      <button type="button" className="sports-pill-tab">Week</button>
                      <button type="button" className="sports-pill-tab active">Month</button>
                      <button type="button" className="sports-pill-tab">Year</button>
                    </div>
                  </div>

                  {/* SVG Chart with Callout Pill */}
                  <div style={{ position: "relative", width: "100%", height: 210 }}>
                    <div
                      style={{
                        position: "absolute",
                        top: 25,
                        left: "48%",
                        transform: "translateX(-50%)",
                        background: "#0F172A",
                        color: "#FFFFFF",
                        padding: "4px 10px",
                        borderRadius: 6,
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
                        zIndex: 10,
                      }}
                    >
                      3,210 bookings
                    </div>

                    <svg viewBox="0 0 500 180" style={{ width: "100%", height: "100%", overflow: "visible" }}>
                      <defs>
                        <linearGradient id="emeraldCurveGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <line x1="0" y1="40" x2="500" y2="40" stroke="#F1F5F9" strokeDasharray="3 3" />
                      <line x1="0" y1="90" x2="500" y2="90" stroke="#F1F5F9" strokeDasharray="3 3" />
                      <line x1="0" y1="140" x2="500" y2="140" stroke="#F1F5F9" strokeDasharray="3 3" />

                      {/* Area Fill */}
                      <path
                        d="M 20 130 Q 120 150, 200 90 T 360 40 T 480 60 L 480 170 L 20 170 Z"
                        fill="url(#emeraldCurveGrad)"
                      />
                      {/* Smooth Curve */}
                      <path
                        d="M 20 130 Q 120 150, 200 90 T 360 40 T 480 60"
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                      <circle cx="240" cy="52" r="5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2.5" />
                    </svg>

                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "#94A3B8", marginTop: 4 }}>
                      <span>Oct 1</span>
                      <span>Oct 8</span>
                      <span>Oct 15</span>
                      <span>Oct 31</span>
                    </div>
                  </div>
                </div>

                {/* Popular Sports Donut Chart */}
                <div className="sports-card">
                  <div className="sports-chart-header">
                    <h3 className="sports-chart-title">Popular Sports</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("sports")}
                      style={{ background: "none", border: "none", color: "#10B981", fontSize: "0.76rem", fontWeight: 700, cursor: "pointer" }}
                    >
                      View All →
                    </button>
                  </div>

                  {sportsList.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "36px 16px", color: "#64748B" }}>
                      <p style={{ margin: 0, fontSize: "0.85rem", fontWeight: 600 }}>No sports metrics yet.</p>
                      <p style={{ margin: "4px 0 0", fontSize: "0.75rem", color: "#94A3B8" }}>Register sports to view telemetry.</p>
                    </div>
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", marginTop: 10 }}>
                      {/* SVG Donut */}
                      <div style={{ position: "relative", width: 130, height: 130 }}>
                        <svg viewBox="0 0 100 100" style={{ transform: "rotate(-90deg)", width: "100%", height: "100%" }}>
                          <circle cx="50" cy="50" r="38" fill="none" stroke="#F1F5F9" strokeWidth="14" />
                          <circle cx="50" cy="50" r="38" fill="none" stroke="#10B981" strokeWidth="14" strokeDasharray="162 238" strokeDashoffset="0" />
                        </svg>
                        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                          <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0F172A" }}>{sportsList.length}</span>
                          <span style={{ fontSize: "0.68rem", color: "#64748B", fontWeight: 600 }}>Active</span>
                        </div>
                      </div>

                      {/* Legend */}
                      <div style={{ display: "flex", flexDirection: "column", gap: 7, fontSize: "0.78rem" }}>
                        {sportsList.slice(0, 4).map((s, idx) => {
                          const colors = ["#10B981", "#2563EB", "#7C3AED", "#F59E0B"];
                          return (
                            <div key={s.id || idx} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ width: 9, height: 9, borderRadius: "50%", background: colors[idx % colors.length] }} />
                              <span style={{ color: "#334155", fontWeight: 600 }}>{s.name}</span>
                              <span className="sports-badge active" style={{ marginLeft: "auto", fontSize: "0.65rem", padding: "2px 6px" }}>{s.status || "Active"}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Row: Sports Facilities Cards + Recent Bookings Table */}
              <div className="sports-row-5050">
                {/* Sports Facilities Preview */}
                <div className="sports-card">
                  <div className="sports-chart-header">
                    <h3 className="sports-chart-title">Sports Facilities</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("facilities")}
                      style={{ background: "none", border: "none", color: "#10B981", fontSize: "0.76rem", fontWeight: 700, cursor: "pointer" }}
                    >
                      View All →
                    </button>
                  </div>

                  {sportsList.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "28px 16px", color: "#64748B" }}>
                      <p style={{ margin: 0, fontSize: "0.85rem", fontWeight: 600 }}>No sports or facilities registered yet.</p>
                      <button
                        type="button"
                        onClick={() => setActiveTab("add-sport")}
                        className="sports-btn-primary"
                        style={{ marginTop: 10, fontSize: "0.78rem", padding: "6px 14px" }}
                      >
                        + Add First Sport
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 10 }}>
                      {sportsList.slice(0, 3).map((sp) => (
                        <div key={sp.id} style={{ border: "1px solid #E2E8F0", borderRadius: 10, overflow: "hidden" }}>
                          <img src={sp.image || badmintonImg} alt={sp.name} style={{ width: "100%", height: 75, objectFit: "cover" }} />
                          <div style={{ padding: "8px 10px" }}>
                            <strong style={{ fontSize: "0.8rem", color: "#0F172A", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {sp.name}
                            </strong>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                              <span style={{ fontSize: "0.68rem", color: "#64748B" }}>{Number(sp.facilities) || 0} Facilities</span>
                              <span className="sports-badge active">{sp.status || "Active"}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Bookings Table */}
                <div className="sports-card">
                  <div className="sports-chart-header">
                    <h3 className="sports-chart-title">Recent Bookings</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("bookings")}
                      style={{ background: "none", border: "none", color: "#10B981", fontSize: "0.76rem", fontWeight: 700, cursor: "pointer" }}
                    >
                      View All →
                    </button>
                  </div>

                  <div className="sports-table-container">
                    <table className="sports-table">
                      <thead>
                        <tr>
                          <th>Member</th>
                          <th>Sport</th>
                          <th>Date & Time</th>
                          <th>Status</th>
                          <th>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(bookingsList.length > 0 ? bookingsList.slice(0, 4) : [
                          { customerName: "Rahul Sharma", activity: "Cricket", date: "Nov 5", timeSlot: "10:00 AM", status: "confirmed", amount: 1400 },
                          { customerName: "Sneha Patel", activity: "Badminton", date: "Nov 5", timeSlot: "11:00 AM", status: "confirmed", amount: 800 },
                          { customerName: "Amit Verma", activity: "Football", date: "Nov 5", timeSlot: "06:00 PM", status: "pending", amount: 1200 },
                        ]).map((b, idx) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 600 }}>{b.customerName || "Member"}</td>
                            <td>{b.activity || "Sports"}</td>
                            <td>{b.date} {b.timeSlot}</td>
                            <td>
                              <span className={`sports-badge ${b.status === "confirmed" ? "confirmed" : "pending"}`}>
                                {b.status === "confirmed" ? "Confirmed" : "Pending"}
                              </span>
                            </td>
                            <td style={{ fontWeight: 700, color: "#059669" }}>₹{b.amount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* =================================================================
              SCREEN 2: ALL SPORTS (GRID)
              ================================================================= */}
          {activeTab === "sports" && (
            <>
              <div className="sports-view-header">
                <div>
                  <h1 className="sports-view-title">All Sports</h1>
                  <p className="sports-view-subtitle">Manage all sports available at PAMS.</p>
                </div>
                <button
                  type="button"
                  className="sports-btn-primary"
                  onClick={() => setActiveTab("add-sport")}
                >
                  <Plus size={15} /> + Add Sport
                </button>
              </div>

              {/* Clean Empty State when no sports are added yet */}
              {sportsList.length === 0 ? (
                <div style={{
                  textAlign: "center",
                  padding: "68px 24px",
                  background: "#FFFFFF",
                  borderRadius: 16,
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.03)"
                }}>
                  <div style={{
                    width: 68,
                    height: 68,
                    borderRadius: "50%",
                    background: "#ECFDF5",
                    color: "#10B981",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 16px auto"
                  }}>
                    <Trophy size={32} />
                  </div>
                  <h3 style={{ margin: "0 0 6px 0", fontSize: "1.25rem", fontWeight: 800, color: "#0F172A" }}>
                    No Sports Registered Yet
                  </h3>
                  <p style={{ margin: "0 auto 24px auto", fontSize: "0.86rem", color: "#64748B", maxWidth: 440, lineHeight: 1.5 }}>
                    The sports section is clean. Add your sports disciplines one by one below. Newly added sports will instantly be visible on the public landing page in parallel.
                  </p>
                  <button
                    type="button"
                    className="sports-btn-primary"
                    style={{ padding: "10px 24px", fontSize: "0.88rem" }}
                    onClick={() => setActiveTab("add-sport")}
                  >
                    <Plus size={16} /> + Add First Sport
                  </button>
                </div>
              ) : (
                <div className="sports-cards-grid">
                  {sportsList
                    .filter((s) => !isDummySport(s))
                    .filter((s) => selectedCategoryFilter === "all" || s.category?.toLowerCase() === selectedCategoryFilter.toLowerCase())
                    .map((sp) => {
                      const count = effectiveCourts.filter(
                        (c) => (c.sport && c.sport.toLowerCase() === sp.name.toLowerCase()) ||
                               (c.facility && c.facility.toLowerCase() === sp.name.toLowerCase())
                      ).length;
                      return (
                        <div
                          key={sp.id || sp._id}
                          className="sports-sport-card"
                          style={{ position: "relative", cursor: "pointer" }}
                          onClick={() => {
                            setSelectedCourtSportFilter(sp.name);
                            setActiveTab("courts");
                          }}
                          title={`Click to view courts for ${sp.name}`}
                        >
                          <div style={{ position: "relative" }}>
                            <img src={sp.image || badmintonImg} alt={sp.name} className="sports-sport-card-img" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteSport(sp);
                              }}
                              title="Delete Sport"
                              style={{
                                position: "absolute",
                                top: 10,
                                right: 10,
                                width: 28,
                                height: 28,
                                borderRadius: "50%",
                                background: "rgba(255, 255, 255, 0.95)",
                                border: "1px solid #FECACA",
                                color: "#EF4444",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                                zIndex: 10,
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                          <div className="sports-sport-card-body">
                            <div className="sports-sport-card-top">
                              <h4 className="sports-sport-card-name">{sp.name}</h4>
                              <span className="sports-badge active">{sp.status || "Active"}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                              <p className="sports-sport-card-count" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                <span style={{ fontWeight: 700, color: "#10B981" }}>
                                  {count > 0 ? `${count} ${count === 1 ? 'Court' : 'Courts'}` : '+ Add Court'}
                                </span>
                              </p>
                              <span style={{ fontSize: "0.74rem", color: "#64748B", fontWeight: 700 }}>
                                {sp.category || "Outdoor"}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </>
          )}

          {/* =================================================================
              SCREEN 3: ADD NEW SPORT (TWO-COLUMN SPLIT FORM + LIVE PREVIEW)
              ================================================================= */}
          {activeTab === "add-sport" && (
            <>
              <div className="sports-view-header">
                <div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("sports")}
                    style={{ background: "none", border: "none", color: "#10B981", fontSize: "0.82rem", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5, marginBottom: 4 }}
                  >
                    <ArrowLeft size={14} /> Back to All Sports
                  </button>
                  <h1 className="sports-view-title">Add New Sport</h1>
                  <p className="sports-view-subtitle">Register a new sport in the platform (publishes to landing page automatically).</p>
                </div>
              </div>

              <div className="sports-split-form-layout">
                {/* Left Form */}
                <div className="sports-form-card">
                  <form onSubmit={handleCreateSportSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <div>
                      <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 5 }}>
                        Sport Name *
                      </label>
                      <input
                        type="text"
                        required
                        className="sports-form-input"
                        placeholder="e.g. Badminton, Turf Cricket, Pickleball"
                        value={newSportForm.name}
                        onChange={(e) => setNewSportForm({ ...newSportForm, name: e.target.value })}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 5 }}>
                        Description
                      </label>
                      <textarea
                        rows={2}
                        className="sports-form-input"
                        placeholder="Enter description (e.g. BWF synthetic courts with anti-glare pro lighting)..."
                        value={newSportForm.description}
                        onChange={(e) => setNewSportForm({ ...newSportForm, description: e.target.value })}
                      />
                    </div>

                    {/* Image Upload & Presets */}
                    <div>
                      <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 5 }}>
                        Sport Cover Photo / Image *
                      </label>
                      <input
                        type="file"
                        ref={imageFileInputRef}
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={handleImageFileSelect}
                      />
                      <div
                        className="sports-dropzone"
                        onClick={() => imageFileInputRef.current?.click()}
                        title="Click to browse photo from computer"
                      >
                        <UploadCloud size={28} color="#10B981" style={{ margin: "0 auto 6px auto", display: "block" }} />
                        <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#334155", display: "block" }}>
                          Click to upload high-res photo from device
                        </span>
                        <span style={{ fontSize: "0.72rem", color: "#94A3B8" }}>
                          PNG, JPG, WebP supported
                        </span>
                      </div>

                      {/* Quick Image Presets */}
                      <div style={{ marginTop: 10 }}>
                        <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6 }}>
                          Or Quick Select Authentic Preset:
                        </span>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {SPORT_IMAGE_PRESETS.map((preset) => (
                            <button
                              key={preset.name}
                              type="button"
                              onClick={() => {
                                setNewSportForm((prev) => ({
                                  ...prev,
                                  image: preset.src,
                                  name: prev.name ? prev.name : preset.name,
                                  category: preset.cat,
                                }));
                                showToast(`Selected ${preset.name} preset image!`);
                              }}
                              style={{
                                padding: "4px 10px",
                                borderRadius: 6,
                                border: newSportForm.image === preset.src ? "1.5px solid #10B981" : "1px solid #CBD5E1",
                                background: newSportForm.image === preset.src ? "#ECFDF5" : "#FFFFFF",
                                color: newSportForm.image === preset.src ? "#059669" : "#334155",
                                fontSize: "0.76rem",
                                fontWeight: 600,
                                cursor: "pointer",
                                transition: "all 0.15s ease",
                              }}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 5 }}>
                        Category *
                      </label>
                      <select
                        className="sports-form-input"
                        value={newSportForm.category}
                        onChange={(e) => setNewSportForm({ ...newSportForm, category: e.target.value })}
                      >
                        <option value="Outdoor">Outdoor</option>
                        <option value="Indoor">Indoor</option>
                        <option value="Team Sports">Team Sports</option>
                        <option value="Racquet Sports">Racquet Sports</option>
                        <option value="Combat Sports">Combat Sports</option>
                        <option value="Aquatics">Aquatics</option>
                        <option value="Others">Others</option>
                      </select>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                      <div>
                        <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 5 }}>
                          Hourly Price (₹)
                        </label>
                        <input
                          type="number"
                          className="sports-form-input"
                          placeholder="500"
                          value={newSportForm.pricePerHour}
                          onChange={(e) => setNewSportForm({ ...newSportForm, pricePerHour: e.target.value })}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 5 }}>
                          Day Pass (₹)
                        </label>
                        <input
                          type="number"
                          className="sports-form-input"
                          placeholder="400"
                          value={newSportForm.dayPassPrice}
                          onChange={(e) => setNewSportForm({ ...newSportForm, dayPassPrice: e.target.value })}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 5 }}>
                          Timings
                        </label>
                        <input
                          type="text"
                          className="sports-form-input"
                          placeholder="05:30 AM – 11:00 PM"
                          value={newSportForm.timings}
                          onChange={(e) => setNewSportForm({ ...newSportForm, timings: e.target.value })}
                        />
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                      <input
                        type="checkbox"
                        id="sportStatusActive"
                        checked={newSportForm.status === "Active"}
                        onChange={(e) => setNewSportForm({ ...newSportForm, status: e.target.checked ? "Active" : "Inactive" })}
                        style={{ width: 16, height: 16, accentColor: "#10B981" }}
                      />
                      <label htmlFor="sportStatusActive" style={{ fontSize: "0.82rem", fontWeight: 600, color: "#334155", cursor: "pointer" }}>
                        Active (Instant live publishing on public landing page)
                      </label>
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 14 }}>
                      <button
                        type="button"
                        className="sports-btn-secondary"
                        onClick={() => setActiveTab("sports")}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="sports-btn-primary">
                        Create Sport & Publish
                      </button>
                    </div>
                  </form>
                </div>

                {/* Right Live Preview */}
                <div className="sports-preview-card">
                  <span style={{ fontSize: "0.74rem", fontWeight: 700, textTransform: "uppercase", color: "#64748B", display: "block", marginBottom: 12 }}>
                    Live Landing Page Preview
                  </span>
                  <div style={{ borderRadius: 12, overflow: "hidden", border: "1px solid #E2E8F0" }}>
                    <div style={{ position: "relative", height: 170, background: "#0F172A" }}>
                      <img
                        src={newSportForm.image || badmintonImg}
                        alt="Preview"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      <span
                        className="sports-badge active"
                        style={{ position: "absolute", top: 12, right: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.2)" }}
                      >
                        {newSportForm.status || "Active"}
                      </span>
                    </div>
                    <div style={{ padding: 18, background: "#FFFFFF" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                        <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, color: "#0F172A" }}>
                          {newSportForm.name || "Sport Name"}
                        </h3>
                        <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "#10B981" }}>
                          {newSportForm.category}
                        </span>
                      </div>
                      <p style={{ margin: "6px 0 12px 0", fontSize: "0.82rem", color: "#64748B", lineHeight: 1.4 }}>
                        {newSportForm.description || "Tournament certified court with professional lighting and equipment rentals."}
                      </p>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", borderTop: "1px solid #F1F5F9", paddingTop: 10 }}>
                        <span style={{ color: "#10B981", fontWeight: 600 }}>+ Add courts in next step</span>
                        <strong style={{ color: "#059669" }}>₹{newSportForm.pricePerHour || 500} / hr</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* =================================================================
              SCREEN 4: SPORTS CATEGORIES (EXACT REPLICATION FROM IMAGE 2)
              ================================================================= */}
          {activeTab === "categories" && (
            <>
              {/* Header with Title only - "+ Add Pricing / + Add Category" button removed per specification */}
              <div className="sports-view-header">
                <div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("sports")}
                    style={{ background: "none", border: "none", color: "#10B981", fontSize: "0.82rem", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5, marginBottom: 4 }}
                  >
                    <ArrowLeft size={14} /> Back to All Sports
                  </button>
                  <h1 className="sports-view-title">Sports Categories</h1>
                  <p className="sports-view-subtitle">Organize sports into categories.</p>
                </div>
              </div>

              {/* Exact 6 Category Cards Grid matching Image 2 */}
              <div className="sports-category-grid-ref4">
                {SPORTS_CATEGORIES_PRESET.map((cat, idx) => {
                  const matchingCount = sportsList.filter(
                    (s) => s.category?.toLowerCase() === cat.name.toLowerCase()
                  ).length;
                  const displayCount = matchingCount > 0 ? matchingCount : cat.defaultCount;

                  return (
                    <div
                      key={idx}
                      className="sports-category-card-ref4"
                      onClick={() => {
                        setSelectedCategoryFilter(cat.name);
                        setActiveTab("sports");
                        showToast(`Filtered by ${cat.name}`);
                      }}
                    >
                      <div className="sports-category-circle-ref4" style={{ background: cat.circleBg }}>
                        {cat.type === "boxing-gloves" ? (
                          <BoxingGloveIcon size={22} color={cat.iconColor} />
                        ) : cat.type === "tennis-racket" ? (
                          <TennisRacketIcon size={22} color={cat.iconColor} />
                        ) : (
                          <i className={`fa-solid ${cat.icon}`} style={{ fontSize: 20, color: cat.iconColor }}></i>
                        )}
                      </div>
                      <h3 className="sports-category-title-ref4">{cat.name}</h3>
                      <span className="sports-category-count-ref4">{displayCount} Sports</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* =================================================================
              SCREEN 5: COURTS MANAGEMENT & DEDICATED AVAILABILITY SUB-SECTION
              ================================================================= */}
          {(activeTab === "facilities" || activeTab === "courts") && (() => {
            // =================================================================
            // SUB-SECTION 2: COURT AVAILABILITY (MATCHING IMAGE 2 EXACTLY)
            // =================================================================
            if (selectedCourtForAvailability) {
              const court = selectedCourtForAvailability;
              const courtId = court.id || court._id || court.name;

              return (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {/* Top Breadcrumb */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
                    <button
                      type="button"
                      onClick={() => setSelectedCourtForAvailability(null)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#64748B",
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: 0,
                      }}
                    >
                      <ArrowLeft size={15} /> Back to Courts
                    </button>
                    <span style={{ color: "#CBD5E1" }}>|</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCourtForAvailability(null);
                        setSelectedCourtSportFilter("all");
                        setActiveTab("sports");
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#10B981",
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: 0,
                      }}
                    >
                      <ArrowLeft size={15} /> Back to All Sports
                    </button>
                  </div>

                  {/* Image 5: Court Schedule Hero Banner */}
                  <div
                    style={{
                      borderRadius: 16,
                      overflow: "hidden",
                      position: "relative",
                      height: 180,
                      marginBottom: 8,
                      boxShadow: "0 6px 20px rgba(0,0,0,0.12)",
                    }}
                  >
                    <img
                      src={court.image || badmintonImg}
                      alt={court.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: "linear-gradient(to top, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.2) 60%, transparent 100%)",
                        display: "flex",
                        alignItems: "flex-end",
                        padding: "20px 24px",
                      }}
                    >
                      <div>
                        <div style={{ color: "#34D399", fontSize: "0.78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>
                          Live Court Schedule & Slot Controls
                        </div>
                        <h2 style={{ margin: 0, color: "#FFFFFF", fontSize: "1.45rem", fontWeight: 900 }}>
                          {court.name}
                        </h2>
                        <p style={{ margin: "4px 0 0 0", color: "#E2E8F0", fontSize: "0.84rem" }}>
                          Manage daily schedule, time slots and live booking availability for {court.name}.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Header: Title, Subtitle and Manage Slots Button (EXACT MATCH IMAGE 2) */}
                  <div className="sports-view-header" style={{ marginBottom: 4 }}>
                    <div>
                      <h1 className="sports-view-title">Court Availability</h1>
                      <p className="sports-view-subtitle">Set availability for sports courts.</p>
                    </div>

                    <button
                      type="button"
                      className="sports-btn-primary"
                      onClick={() => {
                        const allOpen = {};
                        AVAILABILITY_TIME_SLOTS_REF2.forEach((slot) => {
                          allOpen[`${courtId}_${selectedCalendarDate}_${slot}`] = true;
                        });
                        try {
                          localStorage.setItem(`pams_slots_${courtId}_${selectedCalendarDate}`, JSON.stringify(allOpen));
                        } catch (e) {}
                        showToast("All slots enabled for selected date!");
                      }}
                      style={{
                        padding: "8px 18px",
                        fontSize: "0.82rem",
                        fontWeight: 700,
                      }}
                    >
                      Manage Slots
                    </button>
                  </div>

                  {/* Split 50/50 Card: Calendar (Left) & Available Time Slots (Right) */}
                  <div className="sports-avail-split-card-ref2">
                    {/* Left: November 2026 Calendar Card */}
                    <div className="sports-avail-calendar-col">
                      {/* Month Navigation */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                        <button type="button" className="sports-action-btn" onClick={() => showToast("Previous Month")}>
                          <ChevronLeft size={15} />
                        </button>
                        <strong style={{ fontSize: "1.05rem", color: "#0F172A", fontWeight: 800 }}>
                          November 2026
                        </strong>
                        <button type="button" className="sports-action-btn" onClick={() => showToast("Next Month")}>
                          <ChevronRight size={15} />
                        </button>
                      </div>

                      {/* Day Headers (Su Mo Tu We Th Fr Sa) */}
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(7, 1fr)",
                          textAlign: "center",
                          marginBottom: 12,
                          gap: 6,
                        }}
                      >
                        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                          <span
                            key={day}
                            style={{
                              fontSize: "0.82rem",
                              fontWeight: 700,
                              color: "#64748B",
                              padding: "4px 0",
                            }}
                          >
                            {day}
                          </span>
                        ))}
                      </div>

                      {/* Calendar Days Grid */}
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(7, 1fr)",
                          rowGap: 10,
                          columnGap: 6,
                          textAlign: "center",
                        }}
                      >
                        {Array.from({ length: 30 }, (_, i) => i + 1).map((date) => {
                          const isSelected = selectedCalendarDate === date;
                          return (
                            <button
                              key={date}
                              type="button"
                              className={`sports-calendar-day-circle ${isSelected ? "selected" : ""}`}
                              onClick={() => {
                                setSelectedCalendarDate(date);
                                showToast(`Viewing slots for Nov ${date}, 2026`);
                              }}
                            >
                              {date}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Right: Available Time Slots Column (EXACT MATCH IMAGE 2) */}
                    <div className="sports-avail-slots-col">
                      <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0F172A", margin: "0 0 16px 0" }}>
                        Available Time Slots
                      </h3>

                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {AVAILABILITY_TIME_SLOTS_REF2.map((slot) => {
                          const booked = isSlotBooked(courtId, selectedCalendarDate, slot, court);
                          return (
                            <div
                              key={slot}
                              className={`sports-avail-slot-item-ref2 ${booked ? "booked" : ""}`}
                              style={{
                                background: booked ? "#FEF2F2" : "#F0FDF4",
                                border: booked ? "1px solid #FECACA" : "1px solid #D1FAE5",
                                borderRadius: 10,
                                padding: "12px 18px",
                                display: "flex",
                                alignItems: "center",
                                gap: 12,
                                cursor: "pointer",
                                transition: "all 0.18s ease",
                              }}
                              onClick={() => handleToggleSlotBooking(courtId, selectedCalendarDate, slot)}
                              title={booked ? "Slot is Booked (Click to cancel booking)" : "Slot is Available (Click to book)"}
                            >
                              {booked ? (
                                <XCircle size={18} color="#EF4444" fill="#EF4444" stroke="#FFFFFF" />
                              ) : (
                                <CheckCircle2 size={18} color="#10B981" fill="#10B981" stroke="#FFFFFF" />
                              )}
                              <strong style={{ fontSize: "0.90rem", color: booked ? "#991B1B" : "#0F172A", fontWeight: 700 }}>
                                {slot}
                              </strong>
                              <span
                                style={{
                                  marginLeft: "auto",
                                  fontSize: "0.75rem",
                                  fontWeight: 700,
                                  color: booked ? "#DC2626" : "#059669",
                                  background: booked ? "#FEE2E2" : "transparent",
                                  padding: booked ? "2px 8px" : "0",
                                  borderRadius: 12,
                                }}
                              >
                                {booked ? "Booked" : "Available"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

                        // =================================================================
            // SUB-SECTION 1: COURTS LIST (COURT DETAILS DISPLAY FIRST)
            // =================================================================
            const displayedCourts = effectiveCourts.filter((c) => {
              if (!selectedCourtSportFilter || selectedCourtSportFilter === "all") return true;
              const filterLower = selectedCourtSportFilter.toLowerCase();
              return (
                (c.sport && c.sport.toLowerCase() === filterLower) ||
                (c.facility && c.facility.toLowerCase() === filterLower)
              );
            });

            const activeCourtsCount = displayedCourts.filter((c) => c.status === "Active").length;
            const totalCourtsCount = displayedCourts.length;

            return (
              <>
                {/* Header with Title, Date Dropdown, and + Add Court Button */}
                <div className="sports-view-header">
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCourtSportFilter("all");
                          setActiveTab("sports");
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#10B981",
                          fontSize: "0.84rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          padding: 0,
                        }}
                        title="Return to All Sports catalog"
                      >
                        <ArrowLeft size={15} /> Back to All Sports
                      </button>
                      {selectedCourtSportFilter !== "all" && (
                        <>
                          <span style={{ color: "#CBD5E1" }}>|</span>
                          <button
                            type="button"
                            onClick={() => setSelectedCourtSportFilter("all")}
                            style={{
                              background: "none",
                              border: "none",
                              color: "#64748B",
                              fontSize: "0.82rem",
                              fontWeight: 600,
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 5,
                              padding: 0,
                            }}
                          >
                            View All Courts ({effectiveCourts.length})
                          </button>
                        </>
                      )}
                    </div>
                    <h1 className="sports-view-title">Courts</h1>
                    <p className="sports-view-subtitle">
                      View and manage all sports courts. Click any court to view and manage live availability.
                    </p>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {/* Date Dropdown */}
                    <div style={{ position: "relative" }}>
                      <button
                        type="button"
                        onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
                        style={{
                          background: "#FFFFFF",
                          border: "1px solid #CBD5E1",
                          borderRadius: 8,
                          padding: "8px 14px",
                          fontSize: "0.82rem",
                          fontWeight: 700,
                          color: "#0F172A",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          cursor: "pointer",
                          boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                        }}
                      >
                        <Calendar size={15} color="#64748B" />
                        <span>{COURT_DAYS_PRESET[selectedCourtDayIndex]?.fullDate || "Thu, Nov 6, 2026"}</span>
                        <ChevronDown size={14} color="#64748B" />
                      </button>
                      {isDatePickerOpen && (
                        <div
                          style={{
                            position: "absolute",
                            top: "100%",
                            right: 0,
                            marginTop: 6,
                            background: "#FFFFFF",
                            border: "1px solid #E2E8F0",
                            borderRadius: 10,
                            boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                            padding: 6,
                            zIndex: 50,
                            minWidth: 180,
                          }}
                        >
                          {COURT_DAYS_PRESET.map((d, idx) => (
                            <div
                              key={d.date}
                              onClick={() => {
                                setSelectedCourtDayIndex(idx);
                                setIsDatePickerOpen(false);
                              }}
                              style={{
                                padding: "8px 12px",
                                fontSize: "0.80rem",
                                fontWeight: selectedCourtDayIndex === idx ? 800 : 600,
                                color: selectedCourtDayIndex === idx ? "#059669" : "#334155",
                                background: selectedCourtDayIndex === idx ? "#ECFDF5" : "transparent",
                                borderRadius: 6,
                                cursor: "pointer",
                              }}
                            >
                              {d.fullDate}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      className="sports-btn-primary"
                      onClick={() => {
                        if (selectedCourtSportFilter && selectedCourtSportFilter !== "all") {
                          const found = sportsList.find(
                            (s) => s.name.toLowerCase() === selectedCourtSportFilter.toLowerCase()
                          );
                          if (found) handleSelectSportToAddCourt(found);
                          else setActiveTab("add-court");
                        } else if (sportsList.length > 0) {
                          handleSelectSportToAddCourt(sportsList[0]);
                        } else {
                          setActiveTab("add-court");
                        }
                      }}
                    >
                      <Plus size={15} /> + Add Court
                    </button>
                  </div>
                </div>

                {/* 4 Top KPI Metric Cards */}
                <div className="sports-courts-stats-grid">
                  <div className="sports-court-stat-card">
                    <div className="sports-court-stat-icon">
                      <Layers size={22} />
                    </div>
                    <div>
                      <div className="sports-court-stat-value">{totalCourtsCount}</div>
                      <div className="sports-court-stat-label">Total Courts</div>
                    </div>
                  </div>

                  <div className="sports-court-stat-card">
                    <div className="sports-court-stat-icon">
                      <CheckCircle2 size={22} />
                    </div>
                    <div>
                      <div className="sports-court-stat-value">{activeCourtsCount}</div>
                      <div className="sports-court-stat-label">Active Courts</div>
                    </div>
                  </div>

                  <div className="sports-court-stat-card">
                    <div className="sports-court-stat-icon">
                      <CalendarCheck size={22} />
                    </div>
                    <div>
                      <div className="sports-court-stat-value">85%</div>
                      <div className="sports-court-stat-label">Overall Availability</div>
                    </div>
                  </div>

                  <div className="sports-court-stat-card">
                    <div className="sports-court-stat-icon">
                      <Users size={22} />
                    </div>
                    <div>
                      <div className="sports-court-stat-value">
                        {bookingsList.length > 0 ? bookingsList.length : 18}
                      </div>
                      <div className="sports-court-stat-label">Total Bookings (This Month)</div>
                    </div>
                  </div>
                </div>

                {/* Sport Filter Tabs */}
                {sportsList.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "center",
                      marginBottom: 20,
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCourtSportFilter("all")}
                      style={{
                        padding: "6px 14px",
                        borderRadius: 20,
                        fontSize: "0.80rem",
                        fontWeight: 700,
                        border: selectedCourtSportFilter === "all" ? "1px solid #10B981" : "1px solid #CBD5E1",
                        background: selectedCourtSportFilter === "all" ? "#ECFDF5" : "#FFFFFF",
                        color: selectedCourtSportFilter === "all" ? "#059669" : "#475569",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                      }}
                    >
                      All Courts ({effectiveCourts.length})
                    </button>
                    {sportsList.map((sp) => {
                      const countForSport = effectiveCourts.filter(
                        (c) =>
                          (c.sport && c.sport.toLowerCase() === sp.name.toLowerCase()) ||
                          (c.facility && c.facility.toLowerCase() === sp.name.toLowerCase())
                      ).length;
                      const isSelected = selectedCourtSportFilter.toLowerCase() === sp.name.toLowerCase();
                      return (
                        <button
                          key={sp.id || sp._id}
                          type="button"
                          onClick={() => setSelectedCourtSportFilter(sp.name)}
                          style={{
                            padding: "6px 14px",
                            borderRadius: 20,
                            fontSize: "0.80rem",
                            fontWeight: 700,
                            border: isSelected ? "1px solid #10B981" : "1px solid #CBD5E1",
                            background: isSelected ? "#ECFDF5" : "#FFFFFF",
                            color: isSelected ? "#059669" : "#475569",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            transition: "all 0.15s ease",
                          }}
                        >
                          <span>{getSportEmoji(sp.name)}</span>
                          <span>{sp.name}</span>
                          <span style={{ fontSize: "0.72rem", opacity: 0.85 }}>({countForSport})</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Courts Horizontal Cards List (FIRST ONE: COURT DETAILS) */}
                {displayedCourts.length === 0 ? (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "68px 24px",
                      background: "#FFFFFF",
                      borderRadius: 16,
                      border: "1px solid #E2E8F0",
                    }}
                  >
                    <div
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: "50%",
                        background: "#ECFDF5",
                        color: "#10B981",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 16px auto",
                      }}
                    >
                      <Layers size={30} />
                    </div>
                    <h3 style={{ margin: "0 0 6px 0", fontSize: "1.2rem", fontWeight: 800, color: "#0F172A" }}>
                      No Courts Added Yet
                    </h3>
                    <p style={{ margin: "0 auto 20px auto", fontSize: "0.85rem", color: "#64748B", maxWidth: 440 }}>
                      Create sports courts under your registered sports to manage bookings and live slot availability.
                    </p>
                    <button
                      type="button"
                      className="sports-btn-primary"
                      onClick={() => {
                        if (sportsList.length > 0) handleSelectSportToAddCourt(sportsList[0]);
                        else setActiveTab("add-sport");
                      }}
                    >
                      <Plus size={15} /> + Add First Court
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {displayedCourts.map((court) => {
                      const sportName = court.sport || court.facility || "Sports";
                      const emoji = getSportEmoji(sportName);
                      const imageSrc =
                        court.image ||
                        resolveArenaImage({ sport: sportName, name: court.name }) ||
                        badmintonImg;
                      const capacityStr = court.capacity ? `Up to ${court.capacity} Players` : "Up to 16 Players";
                      const surfaceStr =
                        court.surface || (court.courtType === "Outdoor" ? "Outdoor Turf" : "Synthetic Cushion Floor");
                      const courtTypeStr = court.courtType || "Indoor";

                      const courtId = court.id || court._id || court.name;
                      const activeDayNum = courtCardSelectedDate[courtId] || 6;
                      const isAvailabilityOpen = activeAvailabilityCourtId === courtId;

                      return (
                        <div key={court.id || court._id} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                          {/* SECTION 1: COURT CARD (EXACT REPLICA OF IMAGE 2) */}
                          <div
                            className="sports-court-card-full"
                            style={{
                              background: "#FFFFFF",
                              border: isAvailabilityOpen ? "2px solid #10B981" : "1px solid #E2E8F0",
                              borderRadius: 16,
                              padding: "20px 24px",
                              display: "flex",
                              gap: 20,
                              alignItems: "flex-start",
                              cursor: "pointer",
                              boxShadow: isAvailabilityOpen
                                ? "0 8px 24px rgba(16, 185, 129, 0.12)"
                                : "0 2px 8px rgba(0, 0, 0, 0.03)",
                              transition: "all 0.2s ease",
                            }}
                            onClick={() => setActiveAvailabilityCourtId(isAvailabilityOpen ? null : courtId)}
                          >
                            {/* Court Thumbnail Image with Active badge */}
                            <div
                              style={{
                                width: 200,
                                minWidth: 200,
                                height: 145,
                                borderRadius: 12,
                                overflow: "hidden",
                                position: "relative",
                                flexShrink: 0,
                                background: "#0F172A",
                              }}
                            >
                              <img
                                src={imageSrc}
                                alt={court.name}
                                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                              />
                              <div
                                style={{
                                  position: "absolute",
                                  top: 10,
                                  left: 10,
                                  background: "rgba(15, 23, 42, 0.85)",
                                  color: "#FFFFFF",
                                  borderRadius: 20,
                                  padding: "3px 10px",
                                  fontSize: "0.72rem",
                                  fontWeight: 700,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 6,
                                }}
                              >
                                <span
                                  style={{
                                    width: 7,
                                    height: 7,
                                    borderRadius: "50%",
                                    background: "#10B981",
                                    display: "inline-block",
                                  }}
                                />
                                <span>Active</span>
                              </div>
                            </div>

                            {/* Details on Right of Image */}
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "space-between",
                                flex: 1,
                                minWidth: 0,
                              }}
                            >
                              <div>
                                {/* Title and Sport Tag */}
                                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4, flexWrap: "wrap" }}>
                                  <h3 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 800, color: "#0F172A" }}>
                                    {court.name}
                                  </h3>
                                  <span
                                    style={{
                                      background: "#FEF3C7",
                                      color: "#D97706",
                                      padding: "3px 10px",
                                      borderRadius: 20,
                                      fontSize: "0.74rem",
                                      fontWeight: 700,
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 5,
                                    }}
                                  >
                                    <span>{emoji}</span>
                                    <span>{sportName}</span>
                                  </span>
                                </div>

                                {/* Location */}
                                <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: "0.80rem", color: "#64748B", marginBottom: 12 }}>
                                  <MapPin size={13} color="#64748B" />
                                  <span>Main Campus</span>
                                </div>

                                {/* 3 Specs Pills (Exact Match Image 2) */}
                                <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 12, flexWrap: "wrap" }}>
                                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    <div style={{ width: 28, height: 28, borderRadius: 8, background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748B" }}>
                                      <Users size={14} />
                                    </div>
                                    <div>
                                      <span style={{ fontSize: "0.66rem", color: "#94A3B8", textTransform: "uppercase", fontWeight: 700, display: "block", lineHeight: 1 }}>
                                        Capacity
                                      </span>
                                      <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#0F172A", display: "block" }}>
                                        {capacityStr}
                                      </span>
                                    </div>
                                  </div>

                                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    <div style={{ width: 28, height: 28, borderRadius: 8, background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748B" }}>
                                      <Layers size={14} />
                                    </div>
                                    <div>
                                      <span style={{ fontSize: "0.66rem", color: "#94A3B8", textTransform: "uppercase", fontWeight: 700, display: "block", lineHeight: 1 }}>
                                        Surface Type
                                      </span>
                                      <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#0F172A", display: "block" }}>
                                        {surfaceStr}
                                      </span>
                                    </div>
                                  </div>

                                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    <div style={{ width: 28, height: 28, borderRadius: 8, background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748B" }}>
                                      <Pin size={14} />
                                    </div>
                                    <div>
                                      <span style={{ fontSize: "0.66rem", color: "#94A3B8", textTransform: "uppercase", fontWeight: 700, display: "block", lineHeight: 1 }}>
                                        Court Type
                                      </span>
                                      <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#0F172A", display: "block" }}>
                                        {courtTypeStr}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                {/* Description */}
                                <p style={{ fontSize: "0.80rem", color: "#475569", lineHeight: 1.4, margin: "0 0 14px 0" }}>
                                  {court.description || `Professional tournament-grade ${sportName} court equipped for live match play.`}
                                </p>
                              </div>

                              {/* Actions: Edit, View Bookings, Delete, and Toggle Availability */}
                              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                                <button
                                  type="button"
                                  className="sports-court-btn-outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditCourt(court);
                                  }}
                                >
                                  <Edit size={13} />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  className="sports-court-btn-outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setBookingFilterSport(sportName);
                                    setActiveTab("bookings");
                                  }}
                                >
                                  <Calendar size={13} />
                                  <span>View Bookings</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteCourt(court);
                                  }}
                                  title="Delete Court"
                                  style={{
                                    border: "1px solid #FECACA",
                                    background: "#FEF2F2",
                                    color: "#EF4444",
                                    padding: "7px 11px",
                                    borderRadius: 8,
                                    fontSize: "0.78rem",
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                  }}
                                >
                                  <Trash2 size={13} />
                                </button>
                                <button
                                  type="button"
                                  className="sports-court-btn-outline"
                                  style={{
                                    marginLeft: "auto",
                                    background: isAvailabilityOpen ? "#ECFDF5" : "#F8FAFC",
                                    borderColor: isAvailabilityOpen ? "#10B981" : "#CBD5E1",
                                    color: isAvailabilityOpen ? "#059669" : "#334155",
                                    fontWeight: 700,
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveAvailabilityCourtId(isAvailabilityOpen ? null : courtId);
                                  }}
                                >
                                  <Calendar size={13} color={isAvailabilityOpen ? "#059669" : "#64748B"} />
                                  <span>{isAvailabilityOpen ? "Hide Availability ▲" : "View Availability ▼"}</span>
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* SECTION 2: COURT AVAILABILITY (EXACT REPLICA OF IMAGE 3 - DISPLAYED ON CLICK) */}
                          {isAvailabilityOpen && (
                            <div
                              className="sports-court-avail-panel"
                              style={{
                                background: "#FFFFFF",
                                border: "1px solid #E2E8F0",
                                borderRadius: 16,
                                padding: "20px 24px",
                                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
                              }}
                            >
                              {/* Header: Title & View Full Schedule */}
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  marginBottom: 16,
                                }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 8,
                                    fontSize: "1.05rem",
                                    fontWeight: 800,
                                    color: "#0F172A",
                                  }}
                                >
                                  <Calendar size={18} color="#10B981" />
                                  <span>Availability</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleOpenCourtAvailability(court)}
                                  style={{
                                    background: "none",
                                    border: "none",
                                    color: "#059669",
                                    fontWeight: 700,
                                    fontSize: "0.85rem",
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 4,
                                  }}
                                >
                                  <span>View Full Schedule</span>
                                  <ChevronRight size={15} />
                                </button>
                              </div>

                              {/* Date Pills Row (7 Days from Reference Image 3) */}
                              <div
                                style={{
                                  display: "flex",
                                  gap: 8,
                                  marginBottom: 16,
                                  overflowX: "auto",
                                  paddingBottom: 4,
                                }}
                              >
                                {COURT_CARD_DATES.map((d) => {
                                  const isSelected = activeDayNum === d.dayNum;
                                  return (
                                    <button
                                      key={d.dayNum}
                                      type="button"
                                      onClick={() => {
                                        setCourtCardSelectedDate((prev) => ({
                                          ...prev,
                                          [courtId]: d.dayNum,
                                        }));
                                      }}
                                      style={{
                                        padding: "8px 16px",
                                        borderRadius: 8,
                                        border: isSelected ? "1px solid #10B981" : "1px solid #CBD5E1",
                                        background: isSelected ? "#10B981" : "#FFFFFF",
                                        color: isSelected ? "#FFFFFF" : "#0F172A",
                                        cursor: "pointer",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        gap: 2,
                                        minWidth: 68,
                                        transition: "all 0.15s ease",
                                      }}
                                    >
                                      <span style={{ fontSize: "0.72rem", fontWeight: 700, opacity: isSelected ? 0.95 : 0.7 }}>
                                        {d.dayName}
                                      </span>
                                      <span style={{ fontSize: "0.80rem", fontWeight: 800 }}>
                                        {d.dateStr}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Time Slots Matrix (2 rows of 5) */}
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: "repeat(5, 1fr)",
                                  gap: 10,
                                  marginBottom: 16,
                                }}
                              >
                                {COURT_CARD_SLOTS.map((slot) => {
                                  const isBooked = isSlotBooked(courtId, activeDayNum, slot, court);
                                  const isSelectedSlot = !isBooked && slot === "06:00 PM" && activeDayNum === 6;

                                  return (
                                    <button
                                      key={slot}
                                      type="button"
                                      onClick={() => handleToggleSlotBooking(courtId, activeDayNum, slot)}
                                      title={isBooked ? `Slot ${slot} is Booked (Click to make available)` : `Slot ${slot} is Available (Click to book)`}
                                      style={{
                                        padding: "10px 8px",
                                        borderRadius: 8,
                                        fontSize: "0.82rem",
                                        fontWeight: 700,
                                        cursor: "pointer",
                                        textAlign: "center",
                                        transition: "all 0.15s ease",
                                        border: isBooked
                                          ? "1px solid #64748B"
                                          : isSelectedSlot
                                          ? "1px solid #10B981"
                                          : "1px solid #CBD5E1",
                                        background: isBooked
                                          ? "#64748B"
                                          : isSelectedSlot
                                          ? "#10B981"
                                          : "#FFFFFF",
                                        color: isBooked || isSelectedSlot ? "#FFFFFF" : "#0F172A",
                                      }}
                                    >
                                      <div>{slot}</div>
                                      {isBooked && (
                                        <span style={{ display: "block", fontSize: "0.65rem", fontWeight: 700, color: "#F1F5F9", marginTop: 2 }}>
                                          Booked
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Legend Row */}
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 20,
                                  paddingTop: 10,
                                  borderTop: "1px solid #F1F5F9",
                                }}
                              >
                                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.76rem", color: "#64748B", fontWeight: 700 }}>
                                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10B981" }} />
                                  <span>Available</span>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.76rem", color: "#64748B", fontWeight: 700 }}>
                                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#94A3B8" }} />
                                  <span>Booked</span>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.76rem", color: "#64748B", fontWeight: 700 }}>
                                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#EF4444" }} />
                                  <span>Unavailable</span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            );
          })()}

          {/* =================================================================
              SCREEN 6: ADD NEW COURT (TWO-COLUMN SPLIT FORM + PREVIEW)
              ================================================================= */}
          {activeTab === "add-court" && (
            <>
              <div className="sports-view-header">
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                    <button
                      type="button"
                      onClick={() => setActiveTab("courts")}
                      style={{ background: "none", border: "none", color: "#64748B", fontSize: "0.82rem", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5 }}
                    >
                      <ArrowLeft size={14} /> Back to Courts
                    </button>
                    <span style={{ color: "#CBD5E1" }}>|</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab("sports")}
                      style={{ background: "none", border: "none", color: "#10B981", fontSize: "0.82rem", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5 }}
                    >
                      <ArrowLeft size={14} /> Back to All Sports
                    </button>
                  </div>
                  <h1 className="sports-view-title">Add New Court</h1>
                  <p className="sports-view-subtitle">Create a court under a sport facility.</p>
                </div>
              </div>

              <div className="sports-split-form-layout">
                {/* Left Form */}
                <div className="sports-form-card">
                  <form onSubmit={handleCreateCourtSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <div>
                      <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 5 }}>
                        Court Name *
                      </label>
                      <input
                        type="text"
                        required
                        className="sports-form-input"
                        placeholder="Enter court name"
                        value={newCourtForm.name}
                        onChange={(e) => setNewCourtForm({ ...newCourtForm, name: e.target.value })}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 5 }}>
                        Facility * Select
                      </label>
                      <select
                        required
                        className="sports-form-input"
                        value={newCourtForm.facility}
                        onChange={(e) => {
                          const val = e.target.value;
                          const found = sportsList.find((s) => s.name === val);
                          setNewCourtForm((prev) => ({
                            ...prev,
                            facility: val,
                            sport: val,
                            image: found?.image || prev.image,
                            courtType: (found?.category || "").toLowerCase().includes("indoor") ? "Indoor" : "Outdoor",
                          }));
                        }}
                      >
                        <option value="">Select facility</option>
                        {sportsList.map((s) => (
                          <option key={s.id || s._id} value={s.name}>
                            {s.name} ({s.category || "Sports"})
                          </option>
                        ))}
                      </select>
                      {sportsList.length === 0 && (
                        <p style={{ margin: "5px 0 0 0", fontSize: "0.74rem", color: "#EF4444" }}>
                          No sports registered yet. Please create a sport first.
                        </p>
                      )}
                    </div>

                    <div>
                      <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 6 }}>
                        Court Type
                      </label>
                      <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
                        <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: "0.86rem", fontWeight: 600, color: "#334155", cursor: "pointer" }}>
                          <input
                            type="radio"
                            name="courtType"
                            checked={newCourtForm.courtType === "Indoor"}
                            onChange={() => setNewCourtForm({ ...newCourtForm, courtType: "Indoor" })}
                            style={{ accentColor: "#10B981", width: 16, height: 16 }}
                          />
                          Indoor
                        </label>
                        <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: "0.86rem", fontWeight: 600, color: "#334155", cursor: "pointer" }}>
                          <input
                            type="radio"
                            name="courtType"
                            checked={newCourtForm.courtType === "Outdoor"}
                            onChange={() => setNewCourtForm({ ...newCourtForm, courtType: "Outdoor" })}
                            style={{ accentColor: "#10B981", width: 16, height: 16 }}
                          />
                          Outdoor
                        </label>
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 5 }}>
                        Capacity
                      </label>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, border: "1px solid #CBD5E1", borderRadius: 8, padding: "7px 12px", background: "#FFFFFF" }}>
                        <Users size={16} color="#64748B" />
                        <input
                          type="number"
                          min={1}
                          style={{ border: "none", outline: "none", width: 60, fontSize: "0.85rem", fontWeight: 700, color: "#0F172A" }}
                          value={newCourtForm.capacity}
                          onChange={(e) => setNewCourtForm({ ...newCourtForm, capacity: e.target.value })}
                        />
                        <span style={{ fontSize: "0.82rem", color: "#64748B" }}>
                          Up to {newCourtForm.capacity || 16} players
                        </span>
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 5 }}>
                        Description
                      </label>
                      <textarea
                        rows={3}
                        className="sports-form-input"
                        placeholder="Enter court details..."
                        value={newCourtForm.description}
                        onChange={(e) => setNewCourtForm({ ...newCourtForm, description: e.target.value })}
                      />
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 14 }}>
                      <button
                        type="button"
                        className="sports-btn-secondary"
                        onClick={() => setActiveTab("sports")}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="sports-btn-primary">
                        Create Court
                      </button>
                    </div>
                  </form>
                </div>

                {/* Right Court Preview */}
                <div className="sports-preview-card">
                  <span style={{ fontSize: "0.74rem", fontWeight: 700, textTransform: "uppercase", color: "#64748B", display: "block", marginBottom: 12 }}>
                    Preview
                  </span>
                  <div style={{ borderRadius: 12, overflow: "hidden", border: "1px solid #E2E8F0", background: "#FFFFFF", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                    <img
                      src={
                        newCourtForm.image ||
                        sportsList.find((s) => s.name.toLowerCase() === (newCourtForm.facility || newCourtForm.sport || "").toLowerCase())?.image ||
                        resolveArenaImage({ sport: newCourtForm.sport || newCourtForm.facility, name: newCourtForm.name }) ||
                        cricketImg
                      }
                      alt="Court Preview"
                      style={{ width: "100%", height: 180, objectFit: "cover" }}
                    />
                    <div style={{ padding: "16px 18px", textAlign: "center" }}>
                      <h4 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#0F172A" }}>
                        {newCourtForm.name || "Court Name"}
                      </h4>
                      <p style={{ margin: "6px 0 0 0", fontSize: "0.82rem", color: "#64748B", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                        <span style={{ color: "#10B981", fontWeight: 700 }}>{newCourtForm.courtType || "Indoor"}</span>
                        <span>•</span>
                        <span>{newCourtForm.capacity || 16} Players</span>
                        {newCourtForm.facility && (
                          <>
                            <span>•</span>
                            <span style={{ fontWeight: 600, color: "#334155" }}>{newCourtForm.facility}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18 }}>
                    <button
                      type="button"
                      className="sports-btn-secondary"
                      onClick={() => setActiveTab("courts")}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="sports-btn-primary"
                      onClick={handleCreateCourtSubmit}
                    >
                      Create Court
                    </button>
                  </div>
                </div>
              </div>

              {/* Existing Courts Under Selected Facility */}
              {(() => {
                const targetSport = (newCourtForm.facility || newCourtForm.sport || "").toLowerCase();
                const facilityCourts = courtsList.filter(
                  (c) => (c.sport && c.sport.toLowerCase() === targetSport) ||
                         (c.facility && c.facility.toLowerCase() === targetSport)
                );
                if (facilityCourts.length === 0) return null;
                return (
                  <div style={{ marginTop: 28, background: "#FFFFFF", borderRadius: 14, border: "1px solid #E2E8F0", padding: "18px 22px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 800, color: "#0F172A" }}>
                          Configured Courts for {newCourtForm.facility || "This Sport"} ({facilityCourts.length})
                        </h3>
                        <p style={{ margin: "2px 0 0 0", fontSize: "0.78rem", color: "#64748B" }}>
                          Active courts configured and ready for player reservations.
                        </p>
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
                      {facilityCourts.map((court) => (
                        <div
                          key={court.id || court._id}
                          style={{
                            border: "1px solid #E2E8F0",
                            borderRadius: 10,
                            padding: "12px 14px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            background: "#F8FAFC",
                          }}
                        >
                          <div>
                            <strong style={{ fontSize: "0.88rem", color: "#0F172A", display: "block" }}>
                              {court.name}
                            </strong>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 3, fontSize: "0.74rem", color: "#64748B" }}>
                              <span className={`sports-badge ${court.courtType === "Indoor" ? "confirmed" : "active"}`}>
                                {court.courtType}
                              </span>
                              <span>•</span>
                              <span>{court.capacity} Players</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteCourt(court)}
                            title="Delete this court"
                            style={{
                              background: "#FEE2E2",
                              border: "none",
                              color: "#EF4444",
                              borderRadius: 6,
                              padding: "6px 8px",
                              cursor: "pointer",
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </>
          )}

          {/* =================================================================
              SCREEN 7: COURT AVAILABILITY (AUTO-FORWARDED TO COURTS SECTION)
              ================================================================= */}
          {activeTab === "availability" && (() => {
            // Smoothly delegate to courts view
            setTimeout(() => {
              setActiveTab("courts");
            }, 0);
            return null;
          })()}

          {/* =================================================================
              SCREEN 8: PRICING & PASSES
              ================================================================= */}
          {activeTab === "pricing" && (
            <>
              <div className="sports-view-header">
                <div>
                  <h1 className="sports-view-title">Pricing & Passes</h1>
                  <p className="sports-view-subtitle">Set pricing and create passes for sports.</p>
                </div>
                <button
                  type="button"
                  className="sports-btn-primary"
                  onClick={() => showToast("Add pricing rule modal.")}
                >
                  <Plus size={15} /> + Add Pricing
                </button>
              </div>

              {/* Sub-Tabs */}
              <div className="sports-pill-tabs" style={{ width: "fit-content" }}>
                <button
                  type="button"
                  className={`sports-pill-tab ${pricingSubTab === "hourly" ? "active" : ""}`}
                  onClick={() => setPricingSubTab("hourly")}
                >
                  Hourly Rates
                </button>
                <button
                  type="button"
                  className={`sports-pill-tab ${pricingSubTab === "day" ? "active" : ""}`}
                  onClick={() => setPricingSubTab("day")}
                >
                  Day Passes
                </button>
                <button
                  type="button"
                  className={`sports-pill-tab ${pricingSubTab === "monthly" ? "active" : ""}`}
                  onClick={() => setPricingSubTab("monthly")}
                >
                  Monthly Plans
                </button>
              </div>

              {sportsList.length === 0 ? (
                <div style={{
                  textAlign: "center",
                  padding: "50px 20px",
                  background: "#FFFFFF",
                  borderRadius: 16,
                  border: "1px solid #E2E8F0"
                }}>
                  <p style={{ margin: "0 0 10px 0", fontSize: "0.95rem", color: "#64748B", fontWeight: 600 }}>
                    No sports pricing registered yet.
                  </p>
                  <button
                    type="button"
                    className="sports-btn-primary"
                    onClick={() => setActiveTab("add-sport")}
                  >
                    <Plus size={15} /> + Add First Sport
                  </button>
                </div>
              ) : (
                <div className="sports-table-container">
                  <table className="sports-table">
                    <thead>
                      <tr>
                        <th>Sport</th>
                        <th>Hourly Rate</th>
                        <th>Day Pass</th>
                        <th>Monthly Pass</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sportsList.map((sp, idx) => (
                        <tr key={sp.id || idx}>
                          <td style={{ fontWeight: 700 }}>{sp.name}</td>
                          <td style={{ color: "#059669", fontWeight: 600 }}>₹{sp.pricePerHour || 400}</td>
                          <td style={{ color: "#2563EB", fontWeight: 600 }}>₹{sp.dayPassPrice || 1200}</td>
                          <td style={{ color: "#7C3AED", fontWeight: 600 }}>₹{sp.monthlyPrice || 3500}</td>
                          <td>
                            <button
                              type="button"
                              className="sports-action-btn edit"
                              onClick={() => {
                                setNewSportForm(sp);
                                setActiveTab("add-sport");
                              }}
                            >
                              <Edit size={13} />
                            </button>
                            <button
                              type="button"
                              className="sports-action-btn delete"
                              onClick={() => handleDeleteSport(sp)}
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* =================================================================
              SCREEN 9: SPORTS BOOKINGS
              ================================================================= */}
          {activeTab === "bookings" && (
            <>
              {/* Header: Clean alignment, Manual Booking removed */}
              <div className="sports-view-header">
                <div>
                  <h1 className="sports-view-title">Sports Bookings</h1>
                  <p className="sports-view-subtitle">Track and manage all sports bookings.</p>
                </div>
                <button
                  type="button"
                  className="sports-bookings-export-btn-ref3"
                  onClick={handleExportBookingsCSV}
                >
                  <Download size={14} /> Export CSV
                </button>
              </div>

              {/* Filter Toolbar: Perfectly aligned, clean date picker */}
              <div className="sports-bookings-toolbar-ref3">
                <select
                  className="sports-bookings-select-ref3"
                  style={{ minWidth: 170 }}
                  value={bookingFilterSport}
                  onChange={(e) => setBookingFilterSport(e.target.value)}
                >
                  <option value="all">All Sports</option>
                  <option value="cricket">Cricket</option>
                  <option value="badminton">Badminton</option>
                  <option value="football">Football</option>
                  <option value="tennis">Tennis</option>
                  <option value="basketball">Basketball</option>
                  <option value="table tennis">Table Tennis</option>
                  <option value="swimming">Swimming</option>
                  <option value="pickleball">Pickleball</option>
                </select>

                <select
                  className="sports-bookings-select-ref3"
                  style={{ minWidth: 150 }}
                  value={bookingFilterStatus}
                  onChange={(e) => setBookingFilterStatus(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="pending">Pending</option>
                </select>

                <div className="sports-bookings-date-ref3">
                  <Calendar size={15} color="#10B981" />
                  <span>Nov 1 – Nov 30, 2026</span>
                </div>
              </div>

              {/* Bookings Table with filter matching */}
              {(() => {
                const rawList = bookingsList.length > 0 ? bookingsList : [
                  { bookingId: "#SB001", customerName: "Rahul Sharma", activity: "Cricket", date: "Nov 5, 10:00 AM", status: "confirmed", amount: 1400 },
                  { bookingId: "#SB002", customerName: "Sneha Patel", activity: "Badminton", date: "Nov 5, 11:00 AM", status: "confirmed", amount: 800 },
                  { bookingId: "#SB003", customerName: "Amit Verma", activity: "Football", date: "Nov 5, 06:00 PM", status: "pending", amount: 1200 },
                ];
                const filteredList = rawList.filter((b) => {
                  if (bookingFilterSport !== "all") {
                    const act = `${b.activity || ""} ${b.serviceName || ""}`.toLowerCase();
                    if (!act.includes(bookingFilterSport.toLowerCase())) return false;
                  }
                  if (bookingFilterStatus !== "all") {
                    const st = (b.status || "").toLowerCase();
                    if (st !== bookingFilterStatus.toLowerCase()) return false;
                  }
                  return true;
                });

                return (
                  <div className="sports-table-container">
                    <table className="sports-table">
                      <thead>
                        <tr>
                          <th>Booking ID</th>
                          <th>Member</th>
                          <th>Sport</th>
                          <th>Date & Time</th>
                          <th>Status</th>
                          <th>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredList.length === 0 ? (
                          <tr>
                            <td colSpan={6} style={{ textAlign: "center", padding: "36px 20px", color: "#94A3B8" }}>
                              No bookings match the selected filters.
                            </td>
                          </tr>
                        ) : (
                          filteredList.map((b, idx) => (
                            <tr key={idx}>
                              <td style={{ fontWeight: 700, color: "#10B981" }}>{b.bookingId || `#SB00${idx + 1}`}</td>
                              <td style={{ fontWeight: 600 }}>{b.customerName || "Member"}</td>
                              <td>{b.activity || "Sports"}</td>
                              <td>{b.date} {b.timeSlot}</td>
                              <td>
                                <span className={`sports-badge ${b.status === "confirmed" ? "confirmed" : "pending"}`}>
                                  {b.status === "confirmed" ? "Confirmed" : "Pending"}
                                </span>
                              </td>
                              <td style={{ fontWeight: 700, color: "#059669" }}>₹{b.amount}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </>
          )}

          {/* =================================================================
              SCREEN 10: MEMBERS MANAGEMENT (NO DUMMY DATA - REAL REGISTERED MEMBERS ONLY)
              ================================================================= */}
          {activeTab === "members" && (
            <>
              <div className="sports-view-header">
                <div>
                  <h1 className="sports-view-title">Members Management</h1>
                  <p className="sports-view-subtitle">Manage all registered members.</p>
                </div>
                <button
                  type="button"
                  className="sports-btn-primary"
                  onClick={() => setShowAddMemberModal(true)}
                  style={{
                    padding: "9px 18px",
                    fontSize: "0.84rem",
                    fontWeight: 700,
                  }}
                >
                  + + Add Member
                </button>
              </div>

              {/* Add Member Modal */}
              {showAddMemberModal && (
                <div
                  style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: "rgba(15, 23, 42, 0.65)",
                    backdropFilter: "blur(4px)",
                    zIndex: 9999,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 20,
                  }}
                  onClick={() => setShowAddMemberModal(false)}
                >
                  <div
                    style={{
                      background: "#FFFFFF",
                      borderRadius: 18,
                      maxWidth: 480,
                      width: "100%",
                      padding: "24px 28px",
                      boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
                      border: "1px solid #E2E8F0",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                      <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#0F172A" }}>
                        Add New Member
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowAddMemberModal(false)}
                        style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#94A3B8" }}
                      >
                        ✕
                      </button>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newMemberForm.name.trim()) return;
                        const newMem = {
                          id: `mem-${Date.now()}`,
                          _id: `mem-${Date.now()}`,
                          name: newMemberForm.name.trim(),
                          email: newMemberForm.email.trim() || "--",
                          phone: newMemberForm.phone.trim() || "--",
                          status: newMemberForm.status || "Active",
                          primarySport: "Cricket",
                          membershipPlan: "Standard Pass",
                        };
                        const updated = [newMem, ...athletesList];
                        setAthletesList(updated);
                        try {
                          localStorage.setItem("pams_sports_members", JSON.stringify(updated));
                        } catch (err) {}
                        setShowAddMemberModal(false);
                        setNewMemberForm({ name: "", email: "", phone: "", status: "Active" });
                        showToast(`Member "${newMem.name}" added successfully!`);
                      }}
                      style={{ display: "flex", flexDirection: "column", gap: 14 }}
                    >
                      <div>
                        <label style={{ display: "block", fontSize: "0.80rem", fontWeight: 700, color: "#334155", marginBottom: 5 }}>
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={newMemberForm.name}
                          onChange={(e) => setNewMemberForm({ ...newMemberForm, name: e.target.value })}
                          placeholder="e.g. Rahul Sharma"
                          style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #CBD5E1", fontSize: "0.85rem", boxSizing: "border-box" }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "0.80rem", fontWeight: 700, color: "#334155", marginBottom: 5 }}>
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={newMemberForm.email}
                          onChange={(e) => setNewMemberForm({ ...newMemberForm, email: e.target.value })}
                          placeholder="e.g. rahul@email.com"
                          style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #CBD5E1", fontSize: "0.85rem", boxSizing: "border-box" }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "0.80rem", fontWeight: 700, color: "#334155", marginBottom: 5 }}>
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={newMemberForm.phone}
                          onChange={(e) => setNewMemberForm({ ...newMemberForm, phone: e.target.value })}
                          placeholder="e.g. 9876543210"
                          style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #CBD5E1", fontSize: "0.85rem", boxSizing: "border-box" }}
                        />
                      </div>

                      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                        <button
                          type="button"
                          onClick={() => setShowAddMemberModal(false)}
                          style={{ flex: 1, padding: "10px", borderRadius: 8, border: "1px solid #CBD5E1", background: "#FFFFFF", fontWeight: 700, cursor: "pointer", fontSize: "0.85rem" }}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="sports-btn-primary"
                          style={{ flex: 1, padding: "10px", borderRadius: 8, fontWeight: 700, cursor: "pointer", fontSize: "0.85rem" }}
                        >
                          Save Member
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div className="sports-table-container">
                <table className="sports-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {athletesList.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: "center", padding: "48px 20px", color: "#94A3B8" }}>
                          <div style={{ fontSize: "1.4rem", marginBottom: 6 }}>👥</div>
                          <div style={{ fontWeight: 700, color: "#475569", fontSize: "0.95rem" }}>No registered members yet</div>
                          <div style={{ fontSize: "0.8rem", color: "#94A3B8", marginTop: 4 }}>
                            Members who register or book passes on PAMS will automatically appear here.
                          </div>
                        </td>
                      </tr>
                    ) : (
                      athletesList.map((m, idx) => (
                        <tr key={m.id || m._id || idx}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#ECFDF5", color: "#10B981", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.85rem" }}>
                                {(m.name || "M").charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <strong style={{ color: "#0F172A", display: "block" }}>{m.name || "Registered Member"}</strong>
                                {m.primarySport && <span style={{ fontSize: "0.72rem", color: "#64748B" }}>{m.primarySport}</span>}
                              </div>
                            </div>
                          </td>
                          <td>{m.email || "--"}</td>
                          <td>{m.phone || "--"}</td>
                          <td><span className="sports-badge active">{m.status || "Active"}</span></td>
                          <td style={{ textAlign: "right" }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6 }}>
                              <button
                                type="button"
                                className="sports-action-btn edit"
                                title="View Member"
                                onClick={() => setSelectedAthlete(m)}
                              >
                                <Eye size={13} />
                              </button>
                              <button
                                type="button"
                                className="sports-action-btn edit"
                                title="Edit Member"
                                onClick={() => showToast(`Edit member: ${m.name}`)}
                              >
                                <Edit size={13} />
                              </button>
                              <button
                                type="button"
                                className="sports-action-btn delete"
                                title="Delete Member"
                                onClick={() => {
                                  setAthletesList((prev) => prev.filter((x) => (x._id || x.id) !== (m._id || m.id)));
                                  showToast(`Member "${m.name}" removed.`);
                                }}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* =================================================================
              SCREEN 11: STAFF MANAGEMENT (EXACT REPLICATION FROM IMAGE 2)
              ================================================================= */}
          {(activeTab === "staff" || activeTab === "trainers") && (() => {
            const currentRoleFilter = staffSubTab === "receptionists" ? "Receptionist" : "Trainer";
            const filteredStaff = staffList.filter((s) => {
              if (staffSubTab !== "all" && s.role !== currentRoleFilter) return false;
              if (staffStatusFilter !== "All" && s.status !== staffStatusFilter) return false;
              if (staffSearchQuery.trim()) {
                const q = staffSearchQuery.toLowerCase();
                return (
                  s.name.toLowerCase().includes(q) ||
                  s.email.toLowerCase().includes(q) ||
                  (s.specialization && s.specialization.toLowerCase().includes(q))
                );
              }
              return true;
            });

            return (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {/* Header */}
                <div className="sports-view-header">
                  <div>
                    <h1 className="sports-view-title" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Users size={24} color="#0F172A" />
                      Staff Management
                    </h1>
                    <p className="sports-view-subtitle">Manage your trainers and receptionists.</p>
                  </div>
                  <button
                    type="button"
                    className="sports-btn-primary"
                    onClick={() => setIsAddStaffOpen(!isAddStaffOpen)}
                  >
                    <Plus size={15} /> + Add Staff
                  </button>
                </div>

                {/* Role Tabs Bar: [ Trainers ] | [ Receptionists ] */}
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <button
                    type="button"
                    style={{
                      background: staffSubTab === "trainers" || staffSubTab === "all" ? "#10B981" : "#FFFFFF",
                      color: staffSubTab === "trainers" || staffSubTab === "all" ? "#FFFFFF" : "#334155",
                      border: staffSubTab === "trainers" || staffSubTab === "all" ? "1px solid #10B981" : "1px solid #CBD5E1",
                      borderRadius: 10,
                      padding: "8px 18px",
                      fontSize: "0.84rem",
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                    onClick={() => setStaffSubTab("trainers")}
                  >
                    <span>↔</span> Trainers
                  </button>
                  <button
                    type="button"
                    style={{
                      background: staffSubTab === "receptionists" ? "#10B981" : "#FFFFFF",
                      color: staffSubTab === "receptionists" ? "#FFFFFF" : "#334155",
                      border: staffSubTab === "receptionists" ? "1px solid #10B981" : "1px solid #CBD5E1",
                      borderRadius: 10,
                      padding: "8px 18px",
                      fontSize: "0.84rem",
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                    onClick={() => setStaffSubTab("receptionists")}
                  >
                    <span>👤</span> Receptionists
                  </button>
                </div>

                {/* 2 Top Metric Cards (Image 2) */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                  <div
                    style={{
                      background: "#FFFFFF",
                      border: "1px solid #E2E8F0",
                      borderRadius: 14,
                      padding: "18px 22px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: "50%",
                          background: "#ECFDF5",
                          color: "#10B981",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Dumbbell size={24} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 800, color: "#0F172A" }}>12</h3>
                        <p style={{ margin: "2px 0 0 0", fontSize: "0.80rem", color: "#64748B", fontWeight: 600 }}>Total Trainers</p>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ background: "#ECFDF5", color: "#059669", padding: "3px 8px", borderRadius: 12, fontSize: "0.75rem", fontWeight: 700 }}>↑ +2</span>
                      <p style={{ margin: "4px 0 0 0", fontSize: "0.72rem", color: "#94A3B8" }}>vs last month</p>
                    </div>
                  </div>

                  <div
                    style={{
                      background: "#FFFFFF",
                      border: "1px solid #E2E8F0",
                      borderRadius: 14,
                      padding: "18px 22px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: "50%",
                          background: "#ECFDF5",
                          color: "#10B981",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <UserPlus size={24} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 800, color: "#0F172A" }}>8</h3>
                        <p style={{ margin: "2px 0 0 0", fontSize: "0.80rem", color: "#64748B", fontWeight: 600 }}>Total Receptionists</p>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ background: "#ECFDF5", color: "#059669", padding: "3px 8px", borderRadius: 12, fontSize: "0.75rem", fontWeight: 700 }}>↑ +1</span>
                      <p style={{ margin: "4px 0 0 0", fontSize: "0.72rem", color: "#94A3B8" }}>vs last month</p>
                    </div>
                  </div>
                </div>

                {/* Main Content: Full Width Table with smooth scrolling */}
                <div style={{ width: "100%" }}>
                  {/* Trainers / Receptionists Table Card */}
                  <div
                    style={{
                      background: "#FFFFFF",
                      border: "1px solid #E2E8F0",
                      borderRadius: 16,
                      padding: 22,
                      boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
                    }}
                  >
                    {/* Table Toolbar */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
                      <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: "#0F172A" }}>
                        {staffSubTab === "receptionists" ? "Receptionists List" : "Trainers List"}
                      </h3>

                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ position: "relative" }}>
                          <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                          <input
                            type="text"
                            placeholder="Search trainer..."
                            value={staffSearchQuery}
                            onChange={(e) => setStaffSearchQuery(e.target.value)}
                            className="sports-form-input"
                            style={{ paddingLeft: 30, width: 170, height: 36, fontSize: "0.80rem" }}
                          />
                        </div>

                        <select
                          value={staffStatusFilter}
                          onChange={(e) => setStaffStatusFilter(e.target.value)}
                          className="sports-form-input"
                          style={{ height: 36, width: 110, fontSize: "0.80rem" }}
                        >
                          <option value="All">All Status</option>
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                    </div>

                    {/* Table */}
                    <div style={{ overflowX: "auto" }}>
                      <table className="sports-table">
                        <thead>
                          <tr>
                            <th style={{ width: 40 }}>#</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Specialization</th>
                            <th>Experience</th>
                            <th>Status</th>
                            <th style={{ textAlign: "right" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredStaff.map((member, idx) => (
                            <tr key={member.id || idx}>
                              <td style={{ color: "#64748B", fontWeight: 600 }}>{idx + 1}</td>
                              <td>
                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                  <img
                                    src={member.avatar || rahulAvatar}
                                    alt={member.name}
                                    style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover" }}
                                  />
                                  <strong style={{ color: "#0F172A", fontSize: "0.84rem" }}>{member.name}</strong>
                                </div>
                              </td>
                              <td style={{ color: "#64748B", fontSize: "0.80rem" }}>{member.email}</td>
                              <td style={{ color: "#64748B", fontSize: "0.80rem" }}>{member.phone}</td>
                              <td style={{ color: "#0F172A", fontWeight: 600, fontSize: "0.80rem" }}>{member.specialization}</td>
                              <td style={{ color: "#64748B", fontSize: "0.80rem" }}>{member.experience}</td>
                              <td>
                                <span
                                  style={{
                                    background: member.status === "Active" ? "#ECFDF5" : "#F1F5F9",
                                    color: member.status === "Active" ? "#059669" : "#64748B",
                                    padding: "3px 10px",
                                    borderRadius: 12,
                                    fontSize: "0.72rem",
                                    fontWeight: 700,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 5,
                                  }}
                                >
                                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: member.status === "Active" ? "#10B981" : "#94A3B8" }} />
                                  {member.status}
                                </span>
                              </td>
                              <td>
                                <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                                  <button
                                    type="button"
                                    className="sports-action-btn edit"
                                    onClick={() => showToast(`Edit ${member.name}`)}
                                    title="Edit"
                                  >
                                    <Edit size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    className="sports-action-btn"
                                    onClick={() => showToast(`Viewing details for ${member.name}`)}
                                    title="View"
                                  >
                                    <Eye size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    className="sports-action-btn delete"
                                    onClick={() => {
                                      setStaffList((prev) => prev.filter((s) => s.id !== member.id));
                                      showToast(`${member.name} removed from staff.`);
                                    }}
                                    title="Delete"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination matching Image 2 */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18, borderTop: "1px solid #F1F5F9", paddingTop: 14 }}>
                      <span style={{ fontSize: "0.80rem", color: "#64748B" }}>
                        Showing 1–{filteredStaff.length} of {filteredStaff.length} {staffSubTab === "receptionists" ? "receptionists" : "trainers"}
                      </span>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <button type="button" className="sports-action-btn"><ChevronLeft size={13} /></button>
                        <button type="button" style={{ width: 28, height: 28, borderRadius: 6, background: "#10B981", color: "#FFFFFF", border: "none", fontWeight: 700, fontSize: "0.78rem" }}>1</button>
                        <button type="button" style={{ width: 28, height: 28, borderRadius: 6, background: "transparent", color: "#334155", border: "1px solid #CBD5E1", fontWeight: 600, fontSize: "0.78rem" }}>2</button>
                        <button type="button" style={{ width: 28, height: 28, borderRadius: 6, background: "transparent", color: "#334155", border: "1px solid #CBD5E1", fontWeight: 600, fontSize: "0.78rem" }}>3</button>
                        <button type="button" className="sports-action-btn"><ChevronRight size={13} /></button>
                      </div>
                    </div>
                  </div>

                  {/* Centered Modal: Add Staff Dialog (EXACT MATCH IMAGE 3) */}
                  {isAddStaffOpen && (
                    <div
                      style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: "rgba(15, 23, 42, 0.65)",
                        backdropFilter: "blur(4px)",
                        zIndex: 9999,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: 20,
                      }}
                      onClick={() => setIsAddStaffOpen(false)}
                    >
                      <div
                        style={{
                          background: "#FFFFFF",
                          border: "1px solid #E2E8F0",
                          borderRadius: 20,
                          padding: "24px 28px",
                          boxShadow: "0 25px 60px rgba(0,0,0,0.25)",
                          maxWidth: 540,
                          width: "100%",
                          maxHeight: "90vh",
                          overflowY: "auto",
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                      {/* Add Staff Header with Close */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                          <UserPlus size={22} color="#10B981" />
                          <div>
                            <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#0F172A" }}>Add Staff</h3>
                            <p style={{ margin: "2px 0 0 0", fontSize: "0.78rem", color: "#64748B" }}>Register a new staff member to your team.</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsAddStaffOpen(false)}
                          style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#94A3B8" }}
                        >
                          ✕
                        </button>
                      </div>

                      {/* Role Selector: Trainer | Receptionist */}
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                        <button
                          type="button"
                          style={{
                            padding: "9px 0",
                            borderRadius: 8,
                            fontWeight: 700,
                            fontSize: "0.82rem",
                            border: newStaffForm.role === "Trainer" ? "1px solid #10B981" : "1px solid #CBD5E1",
                            background: newStaffForm.role === "Trainer" ? "#10B981" : "#FFFFFF",
                            color: newStaffForm.role === "Trainer" ? "#FFFFFF" : "#334155",
                            cursor: "pointer",
                          }}
                          onClick={() => setNewStaffForm({ ...newStaffForm, role: "Trainer" })}
                        >
                          ↔ Trainer
                        </button>
                        <button
                          type="button"
                          style={{
                            padding: "9px 0",
                            borderRadius: 8,
                            fontWeight: 700,
                            fontSize: "0.82rem",
                            border: newStaffForm.role === "Receptionist" ? "1px solid #10B981" : "1px solid #CBD5E1",
                            background: newStaffForm.role === "Receptionist" ? "#10B981" : "#FFFFFF",
                            color: newStaffForm.role === "Receptionist" ? "#FFFFFF" : "#334155",
                            cursor: "pointer",
                          }}
                          onClick={() => setNewStaffForm({ ...newStaffForm, role: "Receptionist" })}
                        >
                          👤 Receptionist
                        </button>
                      </div>

                      {/* Photo Upload & Main Form */}
                      <div style={{ display: "flex", gap: 14, marginBottom: 14, alignItems: "center" }}>
                        <div
                          style={{
                            width: 72,
                            height: 72,
                            borderRadius: "50%",
                            background: "#F1F5F9",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            position: "relative",
                            flexShrink: 0,
                            cursor: "pointer",
                            overflow: "hidden",
                          }}
                          onClick={() => staffPhotoInputRef.current?.click()}
                        >
                          {newStaffForm.avatar ? (
                            <img src={newStaffForm.avatar} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <User size={34} color="#94A3B8" />
                          )}
                          <div
                            style={{
                              position: "absolute",
                              bottom: 2,
                              right: 2,
                              width: 20,
                              height: 20,
                              borderRadius: "50%",
                              background: "#10B981",
                              color: "#FFFFFF",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <ArrowUp size={12} />
                          </div>
                        </div>
                        <input
                          ref={staffPhotoInputRef}
                          type="file"
                          accept="image/*"
                          style={{ display: "none" }}
                          onChange={handleStaffPhotoUpload}
                        />
                        <div>
                          <strong style={{ fontSize: "0.82rem", color: "#0F172A", display: "block" }}>Upload Profile Photo</strong>
                          <span style={{ fontSize: "0.72rem", color: "#94A3B8" }}>JPG, PNG (Max 2MB)</span>
                        </div>
                      </div>

                      {/* Form Fields */}
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <div>
                          <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 4 }}>
                            Full Name *
                          </label>
                          <input
                            type="text"
                            placeholder="Enter full name"
                            value={newStaffForm.name}
                            onChange={(e) => setNewStaffForm({ ...newStaffForm, name: e.target.value })}
                            className="sports-form-input"
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 4 }}>
                            Email Address *
                          </label>
                          <input
                            type="email"
                            placeholder="Enter email address"
                            value={newStaffForm.email}
                            onChange={(e) => setNewStaffForm({ ...newStaffForm, email: e.target.value })}
                            className="sports-form-input"
                          />
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                          <div>
                            <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 4 }}>
                              Mobile Number *
                            </label>
                            <input
                              type="tel"
                              placeholder="+91 98765 43210"
                              value={newStaffForm.phone}
                              onChange={(e) => setNewStaffForm({ ...newStaffForm, phone: e.target.value })}
                              className="sports-form-input"
                            />
                          </div>
                          <div>
                            <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 4 }}>
                              Password *
                            </label>
                            <div style={{ position: "relative" }}>
                              <input
                                type={showStaffPassword ? "text" : "password"}
                                placeholder="Enter password"
                                value={newStaffForm.password}
                                onChange={(e) => setNewStaffForm({ ...newStaffForm, password: e.target.value })}
                                className="sports-form-input"
                                style={{ paddingRight: 32 }}
                              />
                              <button
                                type="button"
                                onClick={() => setShowStaffPassword(!showStaffPassword)}
                                style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94A3B8" }}
                              >
                                {showStaffPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Trainer Details Section */}
                        <div style={{ borderTop: "1px solid #F1F5F9", paddingTop: 10 }}>
                          <strong style={{ fontSize: "0.82rem", color: "#0F172A", display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                            <span>↔</span> {newStaffForm.role} Details
                          </strong>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                            <div>
                              <label style={{ fontSize: "0.76rem", fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                                Specialization *
                              </label>
                              <select
                                className="sports-form-input"
                                value={newStaffForm.specialization}
                                onChange={(e) => setNewStaffForm({ ...newStaffForm, specialization: e.target.value })}
                              >
                                <option value="Cricket Head Coach">Cricket Head Coach</option>
                                <option value="Tennis Specialist">Tennis Specialist</option>
                                <option value="Badminton Coach">Badminton Coach</option>
                                <option value="Football Head Coach">Football Head Coach</option>
                                <option value="Table Tennis Specialist">Table Tennis Specialist</option>
                                <option value="Front Desk Operations">Front Desk Operations</option>
                              </select>
                            </div>
                            <div>
                              <label style={{ fontSize: "0.76rem", fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                                Experience *
                              </label>
                              <select
                                className="sports-form-input"
                                value={newStaffForm.experience}
                                onChange={(e) => setNewStaffForm({ ...newStaffForm, experience: e.target.value })}
                              >
                                <option value="1 Year">1 Year</option>
                                <option value="2 Years">2 Years</option>
                                <option value="3 Years">3 Years</option>
                                <option value="5 Years">5 Years</option>
                                <option value="6 Years">6 Years</option>
                                <option value="7+ Years">7+ Years</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Assigned Sports */}
                        <div>
                          <label style={{ fontSize: "0.76rem", fontWeight: 700, color: "#475569", display: "block", marginBottom: 6 }}>
                            Assigned Sports *
                          </label>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            {["Cricket", "Football", "Badminton", "Tennis"].map((sp) => {
                              const checked = newStaffForm.assignedSports.includes(sp);
                              return (
                                <button
                                  key={sp}
                                  type="button"
                                  onClick={() => {
                                    const updated = checked
                                      ? newStaffForm.assignedSports.filter((s) => s !== sp)
                                      : [...newStaffForm.assignedSports, sp];
                                    setNewStaffForm({ ...newStaffForm, assignedSports: updated });
                                  }}
                                  style={{
                                    padding: "5px 12px",
                                    borderRadius: 6,
                                    fontSize: "0.76rem",
                                    fontWeight: 700,
                                    border: checked ? "1px solid #10B981" : "1px solid #CBD5E1",
                                    background: checked ? "#ECFDF5" : "#FFFFFF",
                                    color: checked ? "#059669" : "#475569",
                                    cursor: "pointer",
                                  }}
                                >
                                  {checked ? "✔ " : ""}{sp}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Availability Days */}
                        <div>
                          <label style={{ fontSize: "0.76rem", fontWeight: 700, color: "#475569", display: "block", marginBottom: 6 }}>
                            Availability
                          </label>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => {
                              const activeDay = newStaffForm.availabilityDays.includes(day);
                              return (
                                <button
                                  key={day}
                                  type="button"
                                  onClick={() => {
                                    const updated = activeDay
                                      ? newStaffForm.availabilityDays.filter((d) => d !== day)
                                      : [...newStaffForm.availabilityDays, day];
                                    setNewStaffForm({ ...newStaffForm, availabilityDays: updated });
                                  }}
                                  style={{
                                    padding: "4px 9px",
                                    borderRadius: 6,
                                    fontSize: "0.74rem",
                                    fontWeight: 700,
                                    border: activeDay ? "1px solid #10B981" : "1px solid #E2E8F0",
                                    background: activeDay ? "#ECFDF5" : "#FFFFFF",
                                    color: activeDay ? "#059669" : "#64748B",
                                    cursor: "pointer",
                                  }}
                                >
                                  {activeDay ? "✔ " : ""}{day}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Account Status Switch */}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid #F1F5F9", paddingTop: 10 }}>
                          <div>
                            <strong style={{ fontSize: "0.78rem", color: "#0F172A", display: "block" }}>Account Status</strong>
                            <span style={{ fontSize: "0.72rem", color: "#64748B" }}>Enable or disable this staff member</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setNewStaffForm({ ...newStaffForm, status: newStaffForm.status === "Active" ? "Inactive" : "Active" })}
                            style={{
                              background: newStaffForm.status === "Active" ? "#10B981" : "#CBD5E1",
                              border: "none",
                              borderRadius: 20,
                              width: 44,
                              height: 24,
                              position: "relative",
                              cursor: "pointer",
                              transition: "all 0.2s ease",
                            }}
                          >
                            <span
                              style={{
                                width: 18,
                                height: 18,
                                borderRadius: "50%",
                                background: "#FFFFFF",
                                position: "absolute",
                                top: 3,
                                left: newStaffForm.status === "Active" ? 23 : 3,
                                transition: "all 0.2s ease",
                              }}
                            />
                          </button>
                        </div>

                        {/* Action Buttons: Cancel & + Add Staff */}
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 10 }}>
                          <button
                            type="button"
                            className="sports-btn-secondary"
                            onClick={() => setIsAddStaffOpen(false)}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="sports-btn-primary"
                            onClick={handleCreateStaffSubmit}
                          >
                            + Add Staff
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                </div>
              </div>
            );
          })()}

          {/* =================================================================
              SCREEN 12: REPORTS & ANALYTICS
              ================================================================= */}
          {activeTab === "reports" && (
            <>
              <div className="sports-view-header">
                <div>
                  <h1 className="sports-view-title">Reports & Analytics</h1>
                  <p className="sports-view-subtitle">View insights and performance reports.</p>
                </div>
                <select
                  className="sports-form-input"
                  style={{ width: 140 }}
                  value={timeframeFilter}
                  onChange={(e) => setTimeframeFilter(e.target.value)}
                >
                  <option value="7">Last 7 Days</option>
                  <option value="30">Last 30 Days</option>
                  <option value="90">Last 90 Days</option>
                </select>
              </div>

              {/* 2 Stat Cards */}
              <div className="sports-row-5050">
                <div className="sports-stat-card">
                  <div className="sports-stat-icon-wrap" style={{ background: "#ECFDF5", color: "#10B981" }}>
                    <TrendingUp size={20} />
                  </div>
                  <div className="sports-stat-content">
                    <span className="sports-stat-label">Total Revenue</span>
                    <span className="sports-stat-value">₹3,24,600</span>
                    <span className="sports-stat-trend">↑ 20%</span>
                  </div>
                </div>

                <div className="sports-stat-card">
                  <div className="sports-stat-icon-wrap" style={{ background: "#EFF6FF", color: "#2563EB" }}>
                    <CalendarCheck size={20} />
                  </div>
                  <div className="sports-stat-content">
                    <span className="sports-stat-label">Total Bookings</span>
                    <span className="sports-stat-value">3,210</span>
                    <span className="sports-stat-trend">↑ 13%</span>
                  </div>
                </div>
              </div>

              {/* 2 Analytics Visuals */}
              <div className="sports-row-5050">
                {/* Horizontal Bar Chart */}
                <div className="sports-card">
                  <h3 className="sports-chart-title" style={{ marginBottom: 16 }}>Sport-wise Performance</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    {[
                      { sport: "Cricket", pct: 66, color: "#10B981" },
                      { sport: "Football", pct: 14, color: "#2563EB" },
                      { sport: "Badminton", pct: 10, color: "#7C3AED" },
                      { sport: "Tennis", pct: 8, color: "#F59E0B" },
                    ].map((item) => (
                      <div key={item.sport}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>
                          <span>{item.sport}</span>
                          <span>{item.pct}%</span>
                        </div>
                        <div style={{ height: 8, background: "#F1F5F9", borderRadius: 4, overflow: "hidden" }}>
                          <div style={{ width: `${item.pct}%`, height: "100%", background: item.color, borderRadius: 4 }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Booking Source Donut */}
                <div className="sports-card">
                  <h3 className="sports-chart-title" style={{ marginBottom: 16 }}>Booking Source</h3>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around" }}>
                    <div style={{ position: "relative", width: 130, height: 130 }}>
                      <svg viewBox="0 0 100 100" style={{ transform: "rotate(-90deg)", width: "100%", height: "100%" }}>
                        <circle cx="50" cy="50" r="38" fill="none" stroke="#2563EB" strokeWidth="14" strokeDasharray="143 238" />
                        <circle cx="50" cy="50" r="38" fill="none" stroke="#10B981" strokeWidth="14" strokeDasharray="71 238" strokeDashoffset="-143" />
                        <circle cx="50" cy="50" r="38" fill="none" stroke="#F59E0B" strokeWidth="14" strokeDasharray="24 238" strokeDashoffset="-214" />
                      </svg>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: "0.8rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#2563EB" }} />
                        <span style={{ color: "#334155", fontWeight: 600 }}>Web</span>
                        <span style={{ fontWeight: 700, color: "#0F172A", marginLeft: 10 }}>60%</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#10B981" }} />
                        <span style={{ color: "#334155", fontWeight: 600 }}>Mobile App</span>
                        <span style={{ fontWeight: 700, color: "#0F172A", marginLeft: 10 }}>30%</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#F59E0B" }} />
                        <span style={{ color: "#334155", fontWeight: 600 }}>Others</span>
                        <span style={{ fontWeight: 700, color: "#0F172A", marginLeft: 10 }}>10%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* =================================================================
              SETTINGS & SECURITY SCREEN
              ================================================================= */}
          {activeTab === "settings" && (
            <div className="sports-row-5050">
              <div className="sports-card">
                <h3 className="sports-chart-title" style={{ marginBottom: 14 }}>Sports Admin Profile</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div>
                    <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155" }}>Full Name</label>
                    <input
                      type="text"
                      className="sports-form-input"
                      value={adminProfile.name}
                      onChange={(e) => setAdminProfile({ ...adminProfile, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155" }}>Official Email</label>
                    <input
                      type="email"
                      disabled
                      className="sports-form-input"
                      value={adminProfile.email}
                      style={{ background: "#F8FAFC", color: "#64748B" }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155" }}>Phone Number</label>
                    <input
                      type="tel"
                      className="sports-form-input"
                      value={adminProfile.phone}
                      onChange={(e) => setAdminProfile({ ...adminProfile, phone: e.target.value })}
                    />
                  </div>
                  <button
                    type="button"
                    className="sports-btn-primary"
                    style={{ alignSelf: "flex-start", marginTop: 6 }}
                    onClick={() => showToast("Admin profile saved successfully!")}
                  >
                    Save Changes
                  </button>
                </div>
              </div>

              <div className="sports-card">
                <h3 className="sports-chart-title" style={{ marginBottom: 14 }}>Change Security Password</h3>
                <form onSubmit={handleUpdatePassword} style={{ display: "flex", flexDirection: "column", gap: 14 }}>

                  <div>
                    <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155" }}>New Password</label>
                    <input
                      type="password"
                      required
                      className="sports-form-input"
                      placeholder="Enter new password"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155" }}>Confirm New Password</label>
                    <input
                      type="password"
                      required
                      className="sports-form-input"
                      placeholder="Confirm new password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="sports-btn-primary"
                    style={{ alignSelf: "flex-start", marginTop: 6 }}
                  >
                    {changingPassword ? "Updating..." : "Update Password"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>



      {/* Add Coach Modal */}
      {isAddCoachModalOpen && (
        <div className="sports-modal-backdrop">
          <div className="sports-modal-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800 }}>Add Certified Trainer</h3>
              <button
                type="button"
                onClick={() => setIsAddCoachModalOpen(false)}
                style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#94A3B8" }}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateCoachSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: "0.8rem", fontWeight: 700 }}>Coach Full Name *</label>
                <input
                  type="text"
                  required
                  className="sports-form-input"
                  placeholder="e.g. Coach Ramesh Kumar"
                  value={newCoachForm.name}
                  onChange={(e) => setNewCoachForm({ ...newCoachForm, name: e.target.value })}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700 }}>Sport Discipline</label>
                  <select
                    className="sports-form-input"
                    value={newCoachForm.sport}
                    onChange={(e) => setNewCoachForm({ ...newCoachForm, sport: e.target.value })}
                  >
                    {sportsList.map((s) => (
                      <option key={s.id || s._id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                    <option value="General Fitness">General Fitness</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700 }}>Experience</label>
                  <input
                    type="text"
                    className="sports-form-input"
                    placeholder="e.g. 5 Years"
                    value={newCoachForm.experience}
                    onChange={(e) => setNewCoachForm({ ...newCoachForm, experience: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label style={{ fontSize: "0.8rem", fontWeight: 700 }}>Shift / Timings</label>
                <input
                  type="text"
                  className="sports-form-input"
                  placeholder="e.g. 06:00 AM – 02:00 PM"
                  value={newCoachForm.shiftTiming}
                  onChange={(e) => setNewCoachForm({ ...newCoachForm, shiftTiming: e.target.value })}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 10 }}>
                <button
                  type="button"
                  className="sports-btn-secondary"
                  onClick={() => setIsAddCoachModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="sports-btn-primary">
                  Add Trainer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedAthlete && (
        <AthleteDetailPage
          athlete={selectedAthlete}
          onBack={() => setSelectedAthlete(null)}
          onUpdateAthlete={() => {
            fetchSportsData();
            setSelectedAthlete(null);
          }}
        />
      )}
    </div>
  );
}
