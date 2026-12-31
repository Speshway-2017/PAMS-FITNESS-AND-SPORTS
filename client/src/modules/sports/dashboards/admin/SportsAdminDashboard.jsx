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
  ArrowLeftRight,
  UserCheck,
  EyeOff,
  AlertCircle,
  ArrowDown,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { compressImageFile } from "@/utils/imageCompressor";
import { getTodayStaffDutyRecord } from "@/utils/shiftTiming";
import pamsLogoImg from "@/assets/pams_logo.png";
import "./SportsAdminDashboard.css";
import ArenaConfigurationPage from "./ArenaConfigurationPage";
import AthleteDetailPage from "./AthleteDetailPage";
import WorkflowNotificationBell from "@/components/workflow/WorkflowNotificationBell";
import AdminBookingRequestsPanel from "@/components/workflow/AdminBookingRequestsPanel";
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
  ORIGINAL_ADMIN_BOOKINGS,
  saveCourtToAPI,
  deleteCourtFromAPI,
  updateCourtAvailabilityAPI,
  fetchCourtsFromAPI,
  ORIGINAL_SPORTS_TRAINERS,
  isDummyStaff,
  isSportsTrainer,
  isGymTrainer,
  fetchSportsTrainers,
  isCourtMatching,
  ORIGINAL_PREETHI_RECEPTIONIST,
  compareBookingsNewestFirst,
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
    icon: "fa-building-columns",
    circleBg: "#E8F8F0",
    iconColor: "#10B981",
  },
  {
    name: "Outdoor",
    icon: "fa-tree",
    circleBg: "#E8F8F0",
    iconColor: "#10B981",
  },
  {
    name: "Team Sports",
    icon: "fa-users",
    circleBg: "#F1F5F9",
    iconColor: "#334155",
  },
  {
    name: "Racquet Sports",
    type: "tennis-racket",
    circleBg: "#EEF2FF",
    iconColor: "#2563EB",
  },
  {
    name: "Combat Sports",
    type: "boxing-gloves",
    circleBg: "#FEE2E2",
    iconColor: "#EF4444",
  },
  {
    name: "Others",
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
  "10:00 AM – 11:00 AM",
  "11:00 AM – 12:00 PM",
  "12:00 PM – 01:00 PM",
  "01:00 PM – 02:00 PM",
  "02:00 PM – 03:00 PM",
  "04:00 PM – 05:00 PM",
  "05:00 PM – 06:00 PM",
  "06:00 PM – 07:00 PM",
  "07:00 PM – 08:00 PM",
  "08:00 PM – 09:00 PM",
  "09:00 PM – 10:00 PM",
];

export const COURT_PREVIEW_SLOTS_IMAGE1 = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
];

export const getCourtDisplayName = (court) => {
  if (!court) return "Court 1";
  const cName = String(court.name || "Court 1").trim();
  const sName = String(court.sport || court.facility || "").trim();
  if (!sName) return cName;
  const prefixRegex = new RegExp(`^${sName}\\s*`, 'i');
  if (prefixRegex.test(cName)) {
    const stripped = cName.replace(prefixRegex, '').replace(/^[-–—]\s*/, '').trim();
    if (stripped) {
      return `${stripped} – ${sName}`;
    }
  }
  const inlineRegex = new RegExp(`\\s*${sName}\\s*`, 'i');
  if (inlineRegex.test(cName)) {
    const stripped = cName.replace(inlineRegex, ' ').replace(/\s+/, ' ').replace(/^[-–—]\s*|[-–—]\s*$/, '').trim();
    if (stripped) {
      return `${stripped} – ${sName}`;
    }
  }
  if (!cName.toLowerCase().includes(sName.toLowerCase())) {
    return `${cName} – ${sName}`;
  }
  return cName;
};

const TODAY_REF = new Date();
const CURRENT_MONTH_SHORT = TODAY_REF.toLocaleDateString("en-US", { month: "short" });
const CURRENT_MONTH_YEAR_LABEL = TODAY_REF.toLocaleDateString("en-US", { month: "long", year: "numeric" });
const DAYS_IN_CURRENT_MONTH = new Date(TODAY_REF.getFullYear(), TODAY_REF.getMonth() + 1, 0).getDate();

export const CALENDAR_DAYS_PRESET = Array.from({ length: DAYS_IN_CURRENT_MONTH }, (_, i) => ({
  day: i + 1,
  active: i + 1 === TODAY_REF.getDate(),
  empty: false,
}));

export const COURT_DAYS_PRESET = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(TODAY_REF);
  d.setDate(TODAY_REF.getDate() + i);
  const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
  const monthShort = d.toLocaleDateString("en-US", { month: "short" });
  const dateNum = d.getDate();
  const year = d.getFullYear();
  const isoDate = `${year}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(dateNum).padStart(2, "0")}`;
  return {
    day: weekday,
    date: `${monthShort} ${dateNum}`,
    fullDate: `${weekday}, ${monthShort} ${dateNum}, ${year}`,
    dateNum,
    monthShort,
    year,
    isoDate,
  };
});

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

export const INITIAL_STAFF = [ORIGINAL_PREETHI_RECEPTIONIST];

export const ORIGINAL_MEMBERS = [
  {
    id: "ath-nani",
    _id: "ath-nani",
    name: "nani",
    email: "nani@gmail.com",
    phone: "995191675",
    status: "Active",
    primarySport: "Badminton",
    membershipPlan: "Badminton Court Booking",
  },
];

export const COURT_CARD_DATES = COURT_DAYS_PRESET.map((d) => ({
  dayName: d.day,
  dateStr: d.date,
  dayNum: d.dateNum,
}));

export const COURT_CARD_SLOTS = [
  "05:00 AM", "06:00 AM", "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM",
  "04:00 PM", "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"
];

// Normalizes any time representation to standard 12-hour start time "hh:mm AM/PM"
// e.g. "08:00 AM – 09:00 AM" -> "08:00 AM", "8:00 AM - 9:00 AM" -> "08:00 AM", "08:00 AM" -> "08:00 AM"
export const normalizeSlotTime = (slotStr) => {
  if (!slotStr) return "";
  const s = String(slotStr).trim();
  const match = s.match(/(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)?/i);
  if (!match) return s.toLowerCase().trim();
  let hour = parseInt(match[1], 10);
  const minute = match[2];
  let meridiem = (match[3] || '').toUpperCase();
  if (!meridiem) {
    if (hour >= 12) meridiem = 'PM';
    else if (hour < 5) meridiem = 'PM';
    else meridiem = 'AM';
  }
  const hourStr = String(hour).padStart(2, '0');
  return `${hourStr}:${minute} ${meridiem}`;
};

// Generates canonical 1-hour range representation with en-dash: e.g. "08:00 AM" -> "08:00 AM – 09:00 AM"
export const getSlotRangeStr = (normalizedStart) => {
  if (!normalizedStart) return "";
  const match = normalizedStart.match(/(\d{2}):(\d{2})\s*(AM|PM)/);
  if (!match) return normalizedStart;
  let h = parseInt(match[1], 10);
  const m = match[2];
  let ampm = match[3];
  let nextH = h + 1;
  let nextAmpm = ampm;
  if (nextH === 12) {
    nextAmpm = ampm === 'AM' ? 'PM' : 'AM';
  } else if (nextH === 13) {
    nextH = 1;
  }
  const nextHStr = String(nextH).padStart(2, '0');
  return `${normalizedStart} – ${nextHStr}:${m} ${nextAmpm}`;
};

// Returns all string variations of a slot so any query key matches immediately across views
export const getSlotVariants = (slotStr) => {
  if (!slotStr) return [];
  const raw = String(slotStr).trim();
  const normStart = normalizeSlotTime(raw);
  const normRangeEnDash = getSlotRangeStr(normStart);
  const normRangeHyphen = normRangeEnDash.replace('–', '-');
  const shortStart = normStart.replace(/^0/, '');
  const shortRangeEnDash = normRangeEnDash.replace(/^0/, '').replace(/– 0/, '– ');
  const shortRangeHyphen = normRangeHyphen.replace(/^0/, '').replace(/- 0/, '- ');

  return Array.from(new Set([
    raw,
    normStart,
    normRangeEnDash,
    normRangeHyphen,
    shortStart,
    shortRangeEnDash,
    shortRangeHyphen,
  ])).filter(Boolean);
};

// Helper: Parse any 12h or 24h time to minutes from midnight
export const parseTimeToMinutes = (timeStr) => {
  if (!timeStr) return null;
  const m = String(timeStr).trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)?/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const ampm = (m[3] || '').toUpperCase();
  if (ampm === 'PM' && h < 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return h * 60 + min;
};

// Helper: Parse slot or range into start/end minutes
export const parseSlotRangeMinutes = (rangeStr) => {
  if (!rangeStr) return null;
  const parts = String(rangeStr).split(/[–\-]|to/i).map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const startMin = parseTimeToMinutes(parts[0]);
    let endMin = parseTimeToMinutes(parts[1]);
    if (startMin !== null && endMin !== null) {
      if (endMin <= startMin) endMin += 24 * 60;
      return { startMin, endMin };
    }
  }
  const single = parseTimeToMinutes(rangeStr);
  if (single !== null) {
    return { startMin: single, endMin: single + 60 };
  }
  return null;
};

// Checks if two slot strings represent overlapping time slots (e.g. 08:00 AM overlaps 08:00 AM – 10:00 AM)
export const areSlotsMatching = (slotA, slotB) => {
  if (!slotA || !slotB) return false;
  const strA = String(slotA).trim();
  const strB = String(slotB).trim();
  if (strA === strB) return true;

  const rA = parseSlotRangeMinutes(strA);
  const rB = parseSlotRangeMinutes(strB);
  if (rA && rB) {
    return Math.max(rA.startMin, rB.startMin) < Math.min(rA.endMin, rB.endMin);
  }

  const normA = normalizeSlotTime(strA);
  const normB = normalizeSlotTime(strB);
  if (normA && normB && normA === normB) return true;
  return strA.toLowerCase() === strB.toLowerCase();
};

export const extractDayNumber = (d) => {
  if (!d) return null;
  if (typeof d === 'number') return d;
  const s = String(d).trim();
  const isoMatch = s.match(/^\d{4}-\d{2}-(\d{2})/);
  if (isoMatch) return parseInt(isoMatch[1], 10);
  const dayMatch =
    s.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i) ||
    s.match(/(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})/i);
  if (dayMatch) return parseInt(dayMatch[1], 10);
  try {
    const dt = new Date(s);
    if (!isNaN(dt.getTime())) return dt.getDate();
  } catch (e) {}
  const anyNum = s.match(/\b0?(\d{1,2})\b/);
  return anyNum ? parseInt(anyNum[1], 10) : null;
};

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
  const [sidebarOpen, setSidebarOpen] = useState(true);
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
        if (Array.isArray(parsed) && parsed.length > 0) {
          const clean = parsed.filter((m) => {
            if (!m || !m.name) return false;
            const id = String(m.id || m._id || '').toLowerCase();
            const email = String(m.email || '').toLowerCase();
            const name = String(m.name || '').toLowerCase();
            if (
              id === 'spt-mbr-101' ||
              id === 'mem-01' ||
              id === 'mem-02' ||
              id === 'mem-03' ||
              email === 'nanik@gmail.com' ||
              email === 'rahul@email.com' ||
              email === 'sneha@email.com' ||
              email === 'amit@email.com' ||
              name === 'rahul sharma' ||
              name === 'sneha patel' ||
              name === 'amit verma'
            ) {
              return false;
            }
            return true;
          });
          if (clean.length > 0) return clean;
        }
      }
    } catch (e) {}
    return ORIGINAL_MEMBERS;
  });
  const [coachesList, setCoachesList] = useState([]);

  // Staff Management Store (Persistent to LocalStorage, 0 dummy data, 0 gym trainers)
  const [staffList, setStaffList] = useState(() => {
    try {
      const saved = localStorage.getItem("pams_admin_sports_staff");
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const cleaned = parsed.filter((s) => {
            if (!s || !s.name) return false;
            const emailLower = (s.email || '').toLowerCase().trim();
            const nameLower = (s.name || '').toLowerCase().trim();
            if (emailLower === 'rahul@gmail.com' || (nameLower === 'rahul' && String(s.phone || '').includes('9828273828'))) return false;
            if (isGymTrainer(s) || isDummyStaff(s)) return false;
            const r = String(s.role || '').toLowerCase();
            if (r === 'trainer' || r === 'coach' || r === 'instructor') {
              return isSportsTrainer(s);
            }
            return true;
          });
          // Ensure authentic receptionist Preethi is present in staff roster
          const hasPreethi = cleaned.some(
            (s) => (s.email || '').toLowerCase().trim() === 'preethi@gmail.com'
          );
          if (!hasPreethi) {
            cleaned.unshift(ORIGINAL_PREETHI_RECEPTIONIST);
          }
          if (cleaned.length > 0) return cleaned;
        }
      }
    } catch (e) {}
    return [
      ORIGINAL_PREETHI_RECEPTIONIST,
      {
        id: 'TRN-SONU-01',
        _id: 'TRN-SONU-01',
        name: 'sonu',
        email: 'sonu@gmail.com',
        phone: '+91 8982372932',
        role: 'Trainer',
        specialization: 'Swimming',
        experience: '1 Year',
        sport: 'Swimming',
        assignedSports: ['Swimming'],
        shiftTiming: '06:00 AM – 02:00 PM',
        availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        status: 'Active',
        avatar: ananyaAvatar,
        isCustom: true,
      },
      {
        id: 'TRN-RAVI-02',
        _id: 'TRN-RAVI-02',
        name: 'ravi',
        email: 'ravi@gmail.com',
        phone: '+91 8382749282',
        role: 'Trainer',
        specialization: 'Badminton',
        experience: '2 Years',
        sport: 'Badminton',
        assignedSports: ['Badminton'],
        shiftTiming: '06:00 AM – 02:00 PM',
        availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        status: 'Active',
        avatar: ananyaAvatar,
        isCustom: true,
      },
    ];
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
    specialization: "",
    experience: "",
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

  // Clean legacy sport-wide keys to prevent slot bleeding across different courts
  const cleanLegacySportKeys = (map) => {
    if (!map || typeof map !== 'object') return {};
    const sanitized = {};
    const sportNames = ['badminton', 'cricket', 'football', 'tennis', 'basketball', 'volleyball'];
    for (const [k, v] of Object.entries(map)) {
      const kLower = k.toLowerCase();
      const isSportOnlyKey = sportNames.some(
        (sp) => kLower.startsWith(`${sp}_`) || kLower.startsWith(`turf_${sp}_`)
      ) && !kLower.includes('court') && !kLower.match(/[0-9a-f]{24}/);
      if (!isSportOnlyKey) {
        sanitized[k] = v;
      }
    }
    return sanitized;
  };

  // Booked court slots map: `${courtId}_${dateNum}_${slot}` => boolean
  const [bookedCourtSlots, setBookedCourtSlots] = useState(() => {
    try {
      const saved = localStorage.getItem("pams_booked_court_slots");
      if (saved) {
        const parsed = JSON.parse(saved);
        const cleaned = cleanLegacySportKeys(parsed);
        if (Object.keys(cleaned).length !== Object.keys(parsed).length) {
          localStorage.setItem("pams_booked_court_slots", JSON.stringify(cleaned));
        }
        return cleaned;
      }
    } catch (e) {}
    return {};
  });

  const isSlotBooked = (courtId, dateNum, slot, courtObj = null) => {
    const cleanSlot = String(slot || '').trim();
    const dNum = parseInt(String(dateNum).match(/\d+/)?.[0] || '0', 10);
    const activeDayObj = COURT_DAYS_PRESET.find((d) => d.dateNum === dNum) || COURT_DAYS_PRESET[selectedCourtDayIndex] || COURT_DAYS_PRESET[0];
    const activeMonth = (activeDayObj?.monthShort || CURRENT_MONTH_SHORT).toLowerCase();
    const activeIso = activeDayObj?.isoDate || '';
    const court = courtObj || effectiveCourts.find((c) => (c.id || c._id || c.name) === courtId);
    const cName = (court?.name || '').toLowerCase().trim();
    const cId = String(court?.id || court?._id || courtId || '');
    const variants = getSlotVariants(cleanSlot);

    // 1. Check live confirmed customer bookings from MongoDB / local storage
    if (Array.isArray(bookingsList)) {
      const match = bookingsList.some((b) => {
        if (!b) return false;
        const bStatus = (b.status || '').toLowerCase();
        if (bStatus === 'cancelled' || bStatus === 'rejected' || bStatus === 'expired') return false;

        // Check Court Match (Strict sport and court isolation via isCourtMatching)
        const targetCourtObj = court || { id: courtId, name: cName, sport: selectedAvailabilitySport };
        const isCourtMatch = isCourtMatching(b, targetCourtObj);

        if (!isCourtMatch) return false;

        // Check Date Match (Accurately handles ISO, formatted dates, month + day numbers)
        const bDateStr = String(b.date || b.bookingDate || b.dateIso || '');
        const bDateLower = bDateStr.toLowerCase();
        const bDay = extractDayNumber(bDateStr);
        const monthTokens = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
        const mentionedMonth = monthTokens.find((m) => new RegExp(`\\b${m}`, 'i').test(bDateLower));
        const isoMatch = bDateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
        let isDateMatch = false;
        if (activeIso && bDateStr.startsWith(activeIso)) {
          isDateMatch = true;
        } else if (isoMatch) {
          const bMonth = monthTokens[parseInt(isoMatch[2], 10) - 1];
          isDateMatch = dNum > 0 && parseInt(isoMatch[3], 10) === dNum && bMonth === activeMonth;
        } else if (mentionedMonth) {
          isDateMatch = dNum > 0 && bDay === dNum && mentionedMonth === activeMonth;
        } else {
          isDateMatch = dNum > 0 && bDay === dNum;
        }

        if (!isDateMatch) return false;

        // Check Slot Match with accurate interval overlap (e.g. 08:00 AM matches 08:00 AM – 10:00 AM, 09:00 AM matches 08:00 AM – 10:00 AM)
        const bSlot = String(b.timeSlot || b.selectedSlot || b.startTime || '').trim();
        return areSlotsMatching(bSlot, cleanSlot);
      });

      if (match) return true;
    }

    // 2. Check courtSlotStatusMap (real-time availability from MongoDB for this specific court)
    const activeMonthCap = activeDayObj?.monthShort || CURRENT_MONTH_SHORT;
    const checkKeys = [];
    for (const v of variants) {
      checkKeys.push(
        `${cId}_${dNum}_${v}`,
        `${cId}_${activeMonthCap} ${dNum}_${v}`,
        ...(activeIso ? [`${cId}_${activeIso}_${v}`, `${cName}_${activeIso}_${v}`] : []),
        `${cName}_${dNum}_${v}`,
        `${cName}_${activeMonthCap} ${dNum}_${v}`,
        `${courtId}_${dateNum}_${v}`,
        `${courtId}_${dNum}_${v}`
      );
      if (court?._id) {
        checkKeys.push(
          `${court._id}_${dNum}_${v}`,
          `${court._id}_${activeMonthCap} ${dNum}_${v}`,
          ...(activeIso ? [`${court._id}_${activeIso}_${v}`] : [])
        );
      }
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
      if (!v) continue;
      const kDay = parseInt(k.match(/\b0?(\d{1,2})\b/)?.[1] || '0', 10);
      if (kDay === dNum || k.toLowerCase().includes(`nov ${dNum}`) || k.includes(`_${dNum}_`)) {
        const kLower = k.toLowerCase();
        // STRICT COURT MATCH ONLY: Never match generic sport name
        const isCourtMatch =
          (cId && kLower.includes(cId.toLowerCase())) ||
          (court?._id && kLower.includes(String(court._id).toLowerCase())) ||
          (cName && kLower.startsWith(`${cName}_`));

        if (isCourtMatch) {
          if (areSlotsMatching(k, cleanSlot)) {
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
          if (!lb || (lb.status || '').toLowerCase() === 'cancelled' || (lb.status || '').toLowerCase() === 'expired') return false;
          // Strictly enforce sport and court isolation via isCourtMatching
          const targetCourtObj = court || { id: courtId, name: cName, sport: selectedAvailabilitySport };
          if (!isCourtMatching(lb, targetCourtObj)) return false;
          const lbDate = String(lb.date || lb.bookingDate || lb.dateIso || '');
          const lbDay = extractDayNumber(lbDate);
          if (lbDay !== dNum && !(activeIso && lbDate.startsWith(activeIso))) return false;
          const lbSlot = String(lb.selectedSlot || lb.timeSlot || lb.startTime || '').trim();
          return areSlotsMatching(lbSlot, cleanSlot);
        });
        if (hasLocalBooking) return true;
      }
    } catch (e) {}

    return false;
  };

  const handleToggleSlotBooking = async (courtId, dateNum, slot) => {
    const matchedCourt = selectedAvailabilityCourtObj || effectiveCourts.find((c) => {
      const target = String(courtId);
      return (
        (c.id && String(c.id) === target) ||
        (c._id && String(c._id) === target) ||
        (c.name && String(c.name).toLowerCase() === target.toLowerCase()) ||
        (c.id && target.includes(String(c.id))) ||
        (c._id && target.includes(String(c._id)))
      );
    });
    const wasBooked = isSlotBooked(courtId, dateNum, slot, matchedCourt);
    const nextBooked = !wasBooked;
    const cleanSlot = String(slot).trim();
    const dNum = parseInt(String(dateNum).match(/\d+/)?.[0] || '0', 10);
    const activeDayObj = COURT_DAYS_PRESET.find((d) => d.dateNum === dNum) || COURT_DAYS_PRESET[selectedCourtDayIndex] || COURT_DAYS_PRESET[0];
    const activeMonthCap = activeDayObj?.monthShort || CURRENT_MONTH_SHORT;
    const cName = matchedCourt?.name || courtId;
    const sportName = matchedCourt?.sport || matchedCourt?.facility || selectedCourtForAvailability?.sport || 'Badminton';
    const variants = getSlotVariants(cleanSlot);

    const updated = { ...bookedCourtSlots };
    const updatedStatusMap = { ...courtSlotStatusMap };

    for (const v of variants) {
      updated[`${courtId}_${dNum}_${v}`] = nextBooked;
      updated[`${courtId}_${activeMonthCap} ${dNum}_${v}`] = nextBooked;
      updated[`${cName}_${dNum}_${v}`] = nextBooked;
      updated[`${cName}_${activeMonthCap} ${dNum}_${v}`] = nextBooked;
      updated[`${courtId}_${dateNum}_${v}`] = nextBooked;
      if (matchedCourt?._id) {
        updated[`${matchedCourt._id}_${dNum}_${v}`] = nextBooked;
        updated[`${matchedCourt._id}_${activeMonthCap} ${dNum}_${v}`] = nextBooked;
      }

      updatedStatusMap[`${courtId}_${dNum}_${v}`] = nextBooked ? 'booked' : 'available';
      updatedStatusMap[`${cName}_${dNum}_${v}`] = nextBooked ? 'booked' : 'available';
      if (matchedCourt?._id) {
        updatedStatusMap[`${matchedCourt._id}_${dNum}_${v}`] = nextBooked ? 'booked' : 'available';
      }
    }

    // Clean up any sport-wide keys
    const sLower = sportName.toLowerCase();
    for (const v of variants) {
      delete updated[`${sLower}_${dNum}_${v}`];
      delete updated[`turf_${sLower}_${dNum}_${v}`];
    }

    setBookedCourtSlots(updated);
    try {
      safeStorageSet("pams_booked_court_slots", updated);
    } catch (e) {}

    setCourtSlotStatusMap(updatedStatusMap);
    try {
      safeStorageSet("pams_court_slot_status_map", updatedStatusMap);
    } catch (e) {}

    // Persist to MongoDB via backend API
    try {
      await updateCourtAvailabilityAPI(matchedCourt?._id || courtId, {
        dateStr: `${activeMonthCap} ${dNum}`,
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
  const [bookingFilterCourt, setBookingFilterCourt] = useState("all");
  const [bookingFilterDate, setBookingFilterDate] = useState("all");
  const [bookingFilterStatus, setBookingFilterStatus] = useState("all");
  const [bookingFilterPayment, setBookingFilterPayment] = useState("all");
  const [bookingSearchQuery, setBookingSearchQuery] = useState("");
  const [selectedBookingForModal, setSelectedBookingForModal] = useState(null);
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [isCancellingBooking, setIsCancellingBooking] = useState(false);
  const [timeframeFilter, setTimeframeFilter] = useState("30");
  const [pricingSubTab, setPricingSubTab] = useState("hourly"); // 'hourly' | 'monthly'

  // Dedicated Courts Section States
  const [selectedCourtSportFilter, setSelectedCourtSportFilter] = useState("all");
  const [selectedCourtDayIndex, setSelectedCourtDayIndex] = useState(0);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [activeAvailabilityCourtId, setActiveAvailabilityCourtId] = useState(null);
  const [selectedAvailabilityCourtObj, setSelectedAvailabilityCourtObj] = useState(null);

  const handleToggleCourtAvailabilitySection = (court) => {
    if (!court) {
      setActiveAvailabilityCourtId(null);
      setSelectedAvailabilityCourtObj(null);
      return;
    }
    const targetId = String(court.id || court._id || court.name || '').trim();
    const targetName = String(court.name || '').trim().toLowerCase();

    setActiveAvailabilityCourtId(targetId || targetName);
    setSelectedAvailabilityCourtObj(court);
  };

  // Auto-scroll the canvas container to the dedicated availability section whenever a court is selected
  useEffect(() => {
    if (activeAvailabilityCourtId || selectedAvailabilityCourtObj) {
      const scrollToAvailability = () => {
        const el = document.getElementById("admin-court-availability-section");
        const canvas = document.querySelector(".pams-sports-canvas") || document.querySelector("main");
        if (el && canvas) {
          const elRect = el.getBoundingClientRect();
          const canvasRect = canvas.getBoundingClientRect();
          const scrollTarget = canvas.scrollTop + (elRect.top - canvasRect.top) - 16;
          canvas.scrollTo({ top: Math.max(0, scrollTarget), behavior: "smooth" });
        }
        if (el) {
          try {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          } catch (e) {}
        }
      };

      const t1 = setTimeout(scrollToAvailability, 40);
      const t2 = setTimeout(scrollToAvailability, 150);
      const t3 = setTimeout(scrollToAvailability, 300);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    }
  }, [activeAvailabilityCourtId, selectedAvailabilityCourtObj]);

  // Derived effective courts list (Courts explicitly created by admin or authentic defaults matching reference)
  const effectiveCourts = useMemo(() => {
    let filtered = [];
    if (Array.isArray(courtsList)) {
      filtered = courtsList.filter((c) => {
        if (!c || (!c.id && !c._id)) return false;
        const cId = String(c.id || c._id || '');
        if (cId === 'court_badminton_1' || cId.startsWith('court_badminton_') || cId.startsWith('court-badminton-')) return false;
        if (cId.startsWith('court-cricket-') || cId.startsWith('court_cricket_') || cId.startsWith('court_football_')) return false;
        if (cId.startsWith('court_tennis_') || cId.startsWith('court_basketball_') || cId.startsWith('court_table_tennis_')) return false;
        if (c.isDummy) return false;
        if (String(c.description || '').toLowerCase().includes('wooden synthetic') && !c._id) return false;
        return true;
      });
    }
    if (filtered.length > 0) return filtered;

    // Authentic default preview courts matching reference image (Court 1 - Cricket & Court 2 - Badminton)
    return [
      {
        id: "court_preview_cricket_1",
        _id: "court_preview_cricket_1",
        name: "Court 1",
        sport: "Cricket",
        facility: "Cricket",
        courtType: "Outdoor",
        surface: "Outdoor Turf",
        capacity: 16,
        pricePerHour: 500,
        status: "Active",
        description: "Professional tournament-grade cricket ground with floodlights and turf pitch.",
        image: cricketImg,
        slots: COURT_PREVIEW_SLOTS_IMAGE1,
      },
      {
        id: "court_preview_badminton_2",
        _id: "court_preview_badminton_2",
        name: "Court 2",
        sport: "Badminton",
        facility: "Badminton",
        courtType: "Indoor",
        surface: "Synthetic Cushion Floor",
        capacity: 4,
        pricePerHour: 500,
        status: "Active",
        description: "Professional tournament-grade indoor badminton arena with synthetic cushion flooring.",
        image: badmintonImg,
        slots: COURT_PREVIEW_SLOTS_IMAGE1,
      },
    ];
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

    const cId = court.id || court._id || court.name;
    const activeDay = courtCardSelectedDate[cId] || 8;
    setSelectedCalendarDate(activeDay);

    setSelectedCourtForAvailability(court);
    setSelectedAvailabilitySport(matchedSport);
    try {
      sessionStorage.setItem("pams_selected_court_avail", JSON.stringify(court));
      sessionStorage.setItem("pams_selected_avail_sport", JSON.stringify(matchedSport));
    } catch (e) {}
    setActiveTab("courts");
    showToast(`Viewing availability schedule for ${court.name} (Nov ${activeDay}, 2026)`);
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

  // Interactive Calendar State (Current Month)
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(() => new Date().getDate());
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

  // Fetch and Segment Live Data strictly for Sports (non-blocking for fast bookings & courts)
  const fetchSportsData = async () => {
    setLoadingData(true);
    try {
      // Trigger single sports catalog fetch asynchronously so multi-MB base64 payloads never delay bookings/courts sync
      const sportsPromise = api.get("/api/services?category=sports").catch(() => ({ data: { data: [] } }));

      const [usersRes, bookingsRes, attRes, payRes, courtsRes] = await Promise.all([
        api.get("/api/users").catch(() => ({ data: { status: "success", data: [] } })),
        api.get("/api/bookings/admin").catch(() => api.get("/api/admin/bookings?category=sports")).catch(() => ({ data: { success: true, data: [] } })),
        api.get("/api/attendance").catch(() => ({ data: { data: [] } })),
        api.get("/api/payments").catch(() => ({ data: { data: [] } })),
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
            if (item.userName || item.name || item.userEmail || item.email || item.customerName || item.customerEmail) {
              rawBookings.push({
                bookingId: item.bookingId || item.id || `#SB${Math.floor(1000 + Math.random() * 9000)}`,
                customerName: item.customerName || item.userName || item.name || 'nani',
                customerEmail: item.customerEmail || item.userEmail || item.email || 'nani@gmail.com',
                customerPhone: item.customerPhone || item.userPhone || item.phone || '995191675',
                activity: item.sport || item.activity || item.category || item.title || "Badminton",
                facilityCourt: item.court || item.courtName || item.facilityCourt || item.arenaName || "Badminton Court 1",
                date: item.date || item.dateIso || "Sun, 8 Nov 2026",
                dateIso: item.dateIso || "2026-11-08",
                timeSlot: item.timeSlot || item.selectedSlot || "08:00 AM – 10:00 AM",
                amount: item.amount || item.price || 900,
                status: item.status || "confirmed",
                paymentStatus: item.paymentStatus || "Paid",
                createdAt: item.createdAt || "12 Nov, 02:31 pm",
              });
            }
          });
        }
      } catch (e) {}

      let sportsOnlyBookings = rawBookings.filter((b) => {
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

      // Guarantee original admin bookings (matches screenshot Image 2)
      const existingBIds = new Set(sportsOnlyBookings.map((b) => b.bookingId || b.id));
      ORIGINAL_ADMIN_BOOKINGS.forEach((ob) => {
        if (!existingBIds.has(ob.bookingId)) {
          sportsOnlyBookings.push({
            bookingId: ob.bookingId,
            customerName: ob.customerName,
            customerEmail: ob.customerEmail,
            customerPhone: ob.customerPhone,
            activity: ob.sport,
            facilityCourt: ob.court,
            date: ob.date,
            dateIso: ob.dateIso,
            timeSlot: ob.timeSlot,
            amount: ob.amount,
            status: ob.status.toLowerCase(),
            paymentStatus: ob.paymentStatus,
            createdAt: ob.createdAt,
          });
        }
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
            if (!lm || !lm.name) return;
            const id = String(lm.id || lm._id || '').toLowerCase();
            const email = String(lm.email || '').toLowerCase();
            const name = String(lm.name || '').toLowerCase();
            if (
              id === 'spt-mbr-101' ||
              id === 'mem-01' ||
              id === 'mem-02' ||
              id === 'mem-03' ||
              email === 'nanik@gmail.com' ||
              email === 'rahul@email.com' ||
              email === 'sneha@email.com' ||
              email === 'amit@email.com' ||
              name === 'rahul sharma' ||
              name === 'sneha patel' ||
              name === 'amit verma'
            ) {
              return;
            }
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

      // Filter coaches (Strictly authentic sports coaches, 0 gym trainers, 0 dummy data)
      const sportsCoaches = allUsers.filter((u) => {
        const role = String(u.role || "").toUpperCase();
        const isCoach = role === "TRAINER" || role === "COACH" || role === "INSTRUCTOR";
        if (!isCoach) return false;
        if (isDummyStaff(u) || isGymTrainer(u)) return false;
        return isSportsTrainer(u);
      });

      setAthletesList(sportsBookedAthletes.length > 0 ? sportsBookedAthletes : ORIGINAL_MEMBERS);
      setCoachesList(sportsCoaches);
      setBookingsList(sportsOnlyBookings.sort(compareBookingsNewestFirst));
      setAttendanceList(Array.isArray(attRes.data?.data) ? attRes.data.data : []);
      setPaymentsList(Array.isArray(payRes.data?.data) ? payRes.data.data : []);

      // Sync registered staff (receptionists & trainers) from MongoDB to staffList
      const serverStaff = allUsers
        .filter((u) => {
          const r = String(u.role || "").toUpperCase();
          if (r !== "RECEPTIONIST" && r !== "TRAINER") return false;
          if (isDummyStaff(u) || isGymTrainer(u)) return false;
          if (r === "TRAINER" && !isSportsTrainer(u)) return false;
          return true;
        })
        .map((u) => {
          const r = String(u.role || "").toUpperCase();
          return {
            id: u.id || u._id,
            name: u.name,
            role: r === "RECEPTIONIST" ? "Receptionist" : "Trainer",
            email: u.email,
            phone: u.phone || "--",
            experience: u.experience || "7+ Years Experience",
            status: u.status === "suspended" ? "Inactive" : "Active",
            specialization: u.spec || u.specialization || (r === "RECEPTIONIST" ? "-" : "BWF Level 2 Certified Badminton Coach"),
            assignedSports: Array.isArray(u.activities) && u.activities.length ? u.activities : ["Badminton"],
            availabilityDays: Array.isArray(u.workingDays) && u.workingDays.length ? u.workingDays : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
            shiftTiming: u.shift || (r === "RECEPTIONIST" ? "Morning (06:00 AM – 02:00 PM)" : "06:00 AM – 02:00 PM"),
            deskTerminal: u.assignedRoom || (r === "RECEPTIONIST" ? "Front Desk" : "Badminton Arena 01"),
            avatar: u.avatar || (r === "RECEPTIONIST" ? ananyaAvatar : coachShuttle),
            isCustom: true,
          };
        });

      if (serverStaff.length > 0) {
        setStaffList((prev) => {
          const existingEmails = new Set(prev.map((s) => (s.email || "").toLowerCase()));
          const newEntries = serverStaff.filter((s) => !existingEmails.has((s.email || "").toLowerCase()));
          const merged = [...newEntries, ...prev].filter((s) => {
            if (!s || !s.name) return false;
            const emailLower = (s.email || '').toLowerCase().trim();
            const nameLower = (s.name || '').toLowerCase().trim();
            if (emailLower === 'preethi@gmail.com' || nameLower.startsWith('preethi')) return true;
            if (emailLower === 'rahul@gmail.com' || (nameLower === 'rahul' && String(s.phone || '').includes('9828273828'))) return false;
            if (isGymTrainer(s) || isDummyStaff(s)) return false;
            if (s.role === "Trainer" && !isSportsTrainer(s)) return false;
            return true;
          });
          if (!merged.some((s) => (s.email || '').toLowerCase().trim() === 'preethi@gmail.com')) {
            merged.unshift(ORIGINAL_PREETHI_RECEPTIONIST);
          }
          return merged;
        });
      } else {
        setStaffList((prev) => {
          if (!prev.some((s) => (s.email || '').toLowerCase().trim() === 'preethi@gmail.com')) {
            return [ORIGINAL_PREETHI_RECEPTIONIST, ...prev];
          }
          return prev;
        });
      }

      // 2. Sync Courts & Slot Availability immediately (before waiting on multi-MB sports catalog)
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
                if (cLower === 'turf cricket' || String(c.id || c._id || '') === 'default_cricket_court') return false;
                return true;
              });
              setCourtsList(cleanCourts);
            }
          }
        } catch (e) {}
      }

      // 1. Sync Sports Catalog & Arenas from single non-blocking response
      const sportsRes = await sportsPromise;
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
          setServicesList(serverSports);
          safeStorageSet('pams_admin_sports_catalog', serverSports);
        }
      } else {
        const cleanSports = fetchAdminSportsCatalog();
        if (cleanSports.length > 0) {
          setSportsList(cleanSports);
          setServicesList(cleanSports);
        }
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

    const sockSyncEvents = [
      'sportsUpdated',
      'courtsUpdated',
      'pricingUpdated',
      'paymentStatusUpdated',
      'trainer:created', 'trainerCreated',
      'trainer:updated', 'trainerUpdated',
      'trainer:deleted', 'trainerDeleted',
      'trainer:assigned', 'trainer:statusChanged',
      'staff:created', 'staffCreated',
      'staff:updated', 'staff:deleted',
      'userCreated', 'user:created',
      'userUpdated', 'user:updated',
      'userDeleted', 'user:deleted',
      'attendance:created', 'attendance:updated',
      'enquiry:created', 'enquiry:updated',
      'membership:updated',
    ];
    const sockAvailEvents = [
      'courtAvailabilityUpdated',
      'bookingCreated',
      'booking:created',
      'booking:new',
      'bookingConfirmed',
      'booking:updated',
      'booking:statusUpdated',
      'bookingCancelled',
      'booking:cancelled',
    ];
    sockSyncEvents.forEach((evt) => socket.on(evt, handleSportsSync));
    sockAvailEvents.forEach((evt) => socket.on(evt, handleAvailabilitySync));

    const winAvailEvents = [
      'pams:slot_booking_updated',
      'pams:realtime_booking_confirmed',
      'pams:realtime_booking_cancelled',
      'pams:workflow_booking_updated',
      'pams:realtime_trainer_updated',
      'pams:realtime_user_updated',
      'pams:realtime_attendance_updated',
      'pams:realtime_reconnect_sync',
      'storage',
    ];
    winAvailEvents.forEach((evt) => window.addEventListener(evt, handleAvailabilitySync));

    return () => {
      sockSyncEvents.forEach((evt) => socket.off(evt, handleSportsSync));
      sockAvailEvents.forEach((evt) => socket.off(evt, handleAvailabilitySync));
      winAvailEvents.forEach((evt) => window.removeEventListener(evt, handleAvailabilitySync));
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
  const handleCreateStaffSubmit = async (e) => {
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

    const assignedRole = (newStaffForm.role || "").toUpperCase() === "RECEPTIONIST" ? "RECEPTIONIST" : "TRAINER";
    const assignedPassword = newStaffForm.password?.trim() || "Admin@123";

    const resolvedSpec = newStaffForm.role === "Trainer"
      ? (newStaffForm.specialization?.trim() || (newStaffForm.assignedSports?.[0] ? `${newStaffForm.assignedSports[0]} Certified Coach` : "Sports Certified Coach"))
      : "-";

    const createdStaff = {
      id: Date.now(),
      name: newStaffForm.name.trim(),
      role: newStaffForm.role,
      email: newStaffForm.email.trim(),
      phone: newStaffForm.phone.startsWith("+91") ? newStaffForm.phone : `+91 ${newStaffForm.phone.trim()}`,
      experience: newStaffForm.role === "Trainer" ? (newStaffForm.experience || "1 Year") : "-",
      status: newStaffForm.status || "Active",
      specialization: resolvedSpec,
      assignedSports: newStaffForm.role === "Trainer" ? (newStaffForm.assignedSports?.length ? newStaffForm.assignedSports : ["Badminton"]) : [],
      availabilityDays: newStaffForm.role === "Trainer" ? (newStaffForm.availabilityDays?.length ? newStaffForm.availabilityDays : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]) : [],
      shiftTiming: newStaffForm.role === "Receptionist" ? (newStaffForm.shiftTiming || "Morning (06:00 AM – 02:00 PM)") : "06:00 AM – 02:00 PM",
      deskTerminal: newStaffForm.role === "Receptionist" ? (newStaffForm.deskTerminal || "Front Desk") : "Sports Arena 01",
      dutyDays: newStaffForm.role === "Receptionist" ? (newStaffForm.dutyDays?.length ? newStaffForm.dutyDays : ["Mon", "Tue", "Wed", "Thu", "Fri"]) : [],
      avatar: newStaffForm.avatar || (newStaffForm.role === "Trainer" ? coachShuttle : ananyaAvatar),
      isCustom: true,
    };

    setStaffList((prev) => [createdStaff, ...prev.filter((s) => s.id !== createdStaff.id && s.email?.toLowerCase() !== createdStaff.email.toLowerCase())]);
    setActiveTab("staff");
    showToast(`✓ ${createdStaff.role} "${createdStaff.name}" registered successfully!`);

    // Synchronize to MongoDB backend so the staff member can authenticate & log in immediately
    try {
      await api.post("/api/users", {
        name: createdStaff.name,
        email: createdStaff.email,
        phone: createdStaff.phone,
        role: assignedRole,
        password: assignedPassword,
        adminDomain: "sports",
        assignedService: "sports",
        shift: createdStaff.shiftTiming,
        specialization: createdStaff.specialization,
        assignedRoom: createdStaff.deskTerminal,
      });
    } catch (apiErr) {
      console.warn("Backend user sync notice:", apiErr.message);
    }

    if (assignedRole === "TRAINER") {
      try {
        await api.post("/api/admin/trainers", {
          name: createdStaff.name,
          email: createdStaff.email,
          phone: createdStaff.phone,
          specialization: createdStaff.specialization,
          assignedSports: createdStaff.assignedSports,
          sport: createdStaff.assignedSports?.[0] || "Sports",
          experience: createdStaff.experience,
          discipline: "sports",
          assignedService: "sports",
          adminDomain: "sports",
          status: createdStaff.status === "Active" ? "available" : "unavailable",
          hourlyRate: 999,
        });
      } catch (trErr) {
        console.warn("Trainer API sync notice:", trErr.message);
      }
      try {
        const storedStaff = JSON.parse(localStorage.getItem("pams_admin_sports_staff") || "[]");
        const filteredStaff = storedStaff.filter((s) => s.email?.toLowerCase() !== createdStaff.email.toLowerCase());
        localStorage.setItem("pams_admin_sports_staff", JSON.stringify([createdStaff, ...filteredStaff]));
        localStorage.setItem("pams_sports_staff", JSON.stringify([createdStaff, ...filteredStaff]));
      } catch (err) {}
      window.dispatchEvent(new Event("pams:sports_data_updated"));
      window.dispatchEvent(new CustomEvent("pams:realtime_trainer_updated", {
        detail: { trainer: createdStaff, event: "trainer:created" },
      }));
    }

    // Reset form
    setNewStaffForm({
      role: "Trainer",
      avatar: "",
      name: "",
      email: "",
      phone: "",
      password: "",
      specialization: "",
      experience: "",
      assignedSports: [],
      availabilityDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      shiftTiming: "Morning (06:00 AM – 02:00 PM)",
      deskTerminal: "Front Desk Arena 1",
      dutyDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      status: "Active",
    });
  };

  const handleDeleteStaff = async (id) => {
    const target = staffList.find((s) => s.id === id || s._id === id);
    const targetName = target?.name || '';
    const targetEmail = target?.email || '';

    setStaffList((prev) => prev.filter((s) => s.id !== id && s._id !== id));
    showToast(`Staff member "${targetName}" removed from staff.`, "info");

    const cleanFromStorage = (key) => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const updated = parsed.filter((s) => {
              if (!s) return false;
              if (s.id === id || s._id === id) return false;
              if (targetEmail && (s.email || '').toLowerCase() === targetEmail.toLowerCase()) return false;
              if (targetName && (s.name || '').toLowerCase() === targetName.toLowerCase()) return false;
              return true;
            });
            localStorage.setItem(key, JSON.stringify(updated));
          }
        }
      } catch (e) {}
    };

    cleanFromStorage("pams_admin_sports_staff");
    cleanFromStorage("pams_sports_staff");
    cleanFromStorage("pams_sports_trainers");
    cleanFromStorage("pams_sports_admin_users");

    window.dispatchEvent(new Event("pams:sports_data_updated"));
    window.dispatchEvent(new CustomEvent("pams:realtime_trainer_updated", {
      detail: { event: "trainer:deleted", trainerId: id, name: targetName, email: targetEmail },
    }));

    try {
      const socket = getSocket();
      if (socket && socket.connected) {
        socket.emit("trainer:deleted", { trainerId: id, name: targetName, email: targetEmail });
        socket.emit("staff:deleted", { staffId: id, name: targetName, email: targetEmail });
      }
    } catch (e) {}

    try {
      const deleteId = target?._id || target?.id || id;
      await api.delete(`/api/admin/trainers/${deleteId}`).catch(() => {});
      await api.delete(`/api/users/${deleteId}`).catch(() => {});
    } catch (e) {}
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

  // Filtered staff list for search, subtab, and status filters (0 gym trainers, 0 dummy data)
  const filteredStaffList = useMemo(() => {
    return staffList.filter((s) => {
      if (isDummyStaff(s) || isGymTrainer(s)) return false;
      if (s.role === "Trainer" && !isSportsTrainer(s)) return false;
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
    const coachName = newCoachForm.name.trim();
    const coachSport = newCoachForm.sport || "Badminton";
    const coachEmail = newCoachForm.email.trim() || `${coachName.toLowerCase().replace(/\s+/g, '')}@pams.in`;
    const coachPhone = newCoachForm.phone.trim() || "+91 98765 43210";
    const coachSpec = `${coachSport} Certified Coach`;
    const coachExp = newCoachForm.experience || "5+ Years Experience";
    const coachStatus = newCoachForm.status || "Active";
    const tempId = `coach_${Date.now()}`;

    let newCoach = {
      _id: tempId,
      id: tempId,
      name: coachName,
      email: coachEmail,
      phone: coachPhone,
      role: "TRAINER",
      specialization: coachSpec,
      sport: coachSport,
      assignedSports: [coachSport],
      experience: coachExp,
      assignedService: "sports",
      adminDomain: "sports",
      status: coachStatus,
      isActive: coachStatus === "Active",
      shiftTiming: "06:00 AM – 02:00 PM",
      deskTerminal: `${coachSport} Arena 01`,
      rating: "5.0",
      reviews: "120+",
      hourlyRate: 999,
      isCustom: true,
    };

    try {
      const res = await api.post("/api/admin/trainers", {
        name: coachName,
        email: coachEmail,
        phone: coachPhone,
        specialization: coachSpec,
        sport: coachSport,
        assignedSports: [coachSport],
        experience: coachExp,
        discipline: "sports",
        assignedService: "sports",
        adminDomain: "sports",
        status: coachStatus === "Active" ? "available" : "unavailable",
        hourlyRate: 999,
      });
      if (res.data?.data) {
        newCoach = {
          ...newCoach,
          ...res.data.data,
          _id: res.data.data._id || newCoach._id,
          id: res.data.data.id || res.data.data._id || newCoach.id,
        };
      }
    } catch (apiErr) {
      console.warn("Backend trainer create notice:", apiErr.message);
      try {
        await api.post("/api/users", {
          name: coachName,
          email: coachEmail,
          phone: coachPhone,
          role: "TRAINER",
          password: "Password@123",
          adminDomain: "sports",
          assignedService: "sports",
          specialization: coachSpec,
          sport: coachSport,
        });
      } catch (uErr) {}
    }

    const updatedCoaches = [newCoach, ...coachesList.filter((c) => c.name.toLowerCase() !== coachName.toLowerCase() && c.email.toLowerCase() !== coachEmail.toLowerCase())];
    setCoachesList(updatedCoaches);

    setStaffList((prev) => [
      {
        id: newCoach.id || newCoach._id,
        name: newCoach.name,
        role: "Trainer",
        email: newCoach.email,
        phone: newCoach.phone,
        experience: newCoach.experience,
        status: newCoach.status,
        specialization: newCoach.specialization,
        assignedSports: [coachSport],
        availabilityDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        shiftTiming: "06:00 AM – 02:00 PM",
        deskTerminal: `${coachSport} Arena 01`,
        avatar: coachShuttle,
        isCustom: true,
      },
      ...prev.filter((s) => s.email?.toLowerCase() !== coachEmail.toLowerCase()),
    ]);

    try {
      const storedStaff = JSON.parse(localStorage.getItem("pams_admin_sports_staff") || "[]");
      const filteredStaff = storedStaff.filter((s) => s.name?.toLowerCase() !== coachName.toLowerCase() && s.email?.toLowerCase() !== coachEmail.toLowerCase());
      localStorage.setItem("pams_admin_sports_staff", JSON.stringify([newCoach, ...filteredStaff]));
      localStorage.setItem("pams_sports_staff", JSON.stringify([newCoach, ...filteredStaff]));
    } catch (err) {}

    window.dispatchEvent(new Event("pams:sports_data_updated"));
    window.dispatchEvent(new CustomEvent("pams:realtime_trainer_updated", {
      detail: { trainer: newCoach, event: "trainer:created" },
    }));

    setIsAddCoachModalOpen(false);
    showToast(`✓ Coach "${newCoach.name}" added and synchronized!`);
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

  // Handler to cancel a sports booking (releases court slot across system)
  const handleConfirmCancelBooking = async () => {
    if (!bookingToCancel) return;
    setIsCancellingBooking(true);
    try {
      const bId = bookingToCancel.bookingId || bookingToCancel._id || bookingToCancel.id;
      await api.patch(`/api/bookings/${bId}/cancel`);

      setBookingsList((prev) =>
        prev.map((b) =>
          (b.bookingId === bId || b._id === bId)
            ? { ...b, status: 'cancelled', paymentStatus: 'refunded' }
            : b
        )
      );

      const courtName = bookingToCancel.courtName || bookingToCancel.facilityCourt;
      const cleanSlot = bookingToCancel.startTime || bookingToCancel.timeSlot;
      const bDate = bookingToCancel.date;
      const targetCourtId = bookingToCancel.courtId || '';
      try {
        const saved = JSON.parse(localStorage.getItem('pams_booked_court_slots') || '{}');
        delete saved[`${courtName}_${bDate}_${cleanSlot}`];
        delete saved[`${targetCourtId}_${bDate}_${cleanSlot}`];
        localStorage.setItem('pams_booked_court_slots', JSON.stringify(saved));
      } catch (e) {}

      window.dispatchEvent(new Event('pams:slot_booking_updated'));
      showToast(`✓ Booking ${bId} cancelled and court slot released.`);
      setBookingToCancel(null);
      setSelectedBookingForModal(null);
    } catch (err) {
      console.error('Error cancelling booking:', err);
      showToast(err.response?.data?.message || 'Failed to cancel booking', 'error');
    } finally {
      setIsCancellingBooking(false);
    }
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
    if ((passwordForm.newPassword || "").trim().length < 6) {
      showToast("Password must be at least 6 characters long", "error");
      return;
    }
    setChangingPassword(true);
    try {
      const email = (adminProfile.email || currentUser?.email || "sportsadmin@pams.in").toLowerCase().trim();
      const payload = {
        currentPassword: passwordForm.currentPassword || "",
        newPassword: passwordForm.newPassword.trim(),
        email: email,
        userId: currentUser?.id || currentUser?._id,
        role: "admin",
      };

      const res = await api.post("/api/auth/change-password", payload);
      if (res.data?.token) {
        localStorage.setItem("pams_auth_token", res.data.token);
        sessionStorage.setItem("pams_auth_token", res.data.token);
      }
      showToast("✓ Password updated and saved in database successfully!");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      console.warn("Change password post failed, attempting fallback:", err);
      try {
        const email = (adminProfile.email || currentUser?.email || "sportsadmin@pams.in").toLowerCase().trim();
        await api.put("/api/auth/change-password", {
          currentPassword: passwordForm.currentPassword || "",
          newPassword: passwordForm.newPassword.trim(),
          email: email,
        });
        showToast("✓ Password updated and saved in database successfully!");
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } catch (fallbackErr) {
        showToast(fallbackErr.response?.data?.message || err.response?.data?.message || "Failed to update password", "error");
      }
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
      {sidebarOpen && (
      <aside className="pams-sports-sidebar">
        <div>
          {/* Brand Header */}
          <div className="sports-sidebar-brand" style={{ justifyContent: "space-between" }} onClick={() => setActiveTab("dashboard")}>
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <div
                className="sports-sidebar-logo-icon"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: "#FFFFFF",
                  padding: "3px 4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.25)",
                }}
              >
                <img
                  src={pamsLogoImg}
                  alt="PAMS Fitness & Sports"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    mixBlendMode: "multiply",
                    display: "block",
                  }}
                />
              </div>
              <div className="sports-sidebar-brand-text">
                <span className="sports-sidebar-brand-name">PAMS</span>
                <span className="sports-sidebar-brand-tagline" style={{ color: "#10B981", fontSize: "0.66rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>Fitness & Sports</span>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSidebarOpen(false);
              }}
              title="Hide Sidebar"
              aria-label="Hide Sidebar"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 8,
                width: 32,
                height: 32,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#CBD5E1",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <Menu size={17} />
            </button>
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
                <span className="sports-sidebar-icon"><i className="fa-solid fa-calendar-check"></i></span>
                <span>Court Availability</span>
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
              className={`sports-sidebar-btn ${activeTab === "booking-requests" ? "active" : ""}`}
              onClick={() => setActiveTab("booking-requests")}
            >
              <div className="sports-sidebar-btn-left">
                <span className="sports-sidebar-icon"><i className="fa-solid fa-user-check"></i></span>
                <span>Booking Requests</span>
              </div>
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
              className={`sports-sidebar-btn ${activeTab === "staff" || activeTab === "trainers" || activeTab === "add-staff" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("staff");
                setIsAddStaffOpen(false);
              }}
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
            className="sports-sidebar-btn sports-sidebar-logout-btn"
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
      )}

      {/* ===================================================================
          2. MAIN CONTENT AREA (TOPBAR + SCROLLABLE CANVAS)
          =================================================================== */}
      <div className="pams-sports-main">
        {/* Topbar */}
        <header className="pams-sports-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                title="Open Sidebar"
                aria-label="Open Sidebar"
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  borderRadius: 10,
                  width: 38,
                  height: 38,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#0F172A",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <Menu size={18} />
              </button>
            )}
            <div className="sports-topbar-search">
              <Search size={15} color="#94A3B8" />
              <input
                type="text"
                placeholder="Search anything..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="sports-topbar-right">
            <WorkflowNotificationBell
              accentColor="#10B981"
              compact
              onNotificationSelect={() => setActiveTab("booking-requests")}
            />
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
                    <Plus size={15} /> Add Sport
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
                  <Plus size={15} /> Add Sport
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
                    <Plus size={16} /> Add First Sport
                  </button>
                </div>
              ) : (
                <div className="sports-cards-grid">
                  {sportsList
                    .filter((s) => !isDummySport(s))
                    .filter((s) => {
                      if (selectedCategoryFilter === "all") return true;
                      const cLow = (s.category || "").toLowerCase().trim();
                      const targetLow = selectedCategoryFilter.toLowerCase().trim();
                      const sName = (s.name || s.sport || "").toLowerCase().trim();
                      if (cLow === targetLow) return true;
                      if (targetLow === "indoor") return cLow.includes("indoor") || sName.includes("badminton") || sName.includes("table tennis") || sName.includes("squash");
                      if (targetLow === "outdoor") return cLow.includes("outdoor") || sName.includes("cricket") || sName.includes("football");
                      if (targetLow === "racquet sports") return cLow.includes("racquet") || sName.includes("badminton") || sName.includes("tennis") || sName.includes("pickleball") || sName.includes("squash");
                      if (targetLow === "team sports") return cLow.includes("team") || sName.includes("cricket") || sName.includes("football") || sName.includes("basketball") || sName.includes("volleyball");
                      if (targetLow === "combat sports") return cLow.includes("combat") || sName.includes("boxing") || sName.includes("karate") || sName.includes("judo") || sName.includes("mma");
                      if (targetLow === "others") return cLow === "others";
                      return false;
                    })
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
                          Monthly Pass (₹)
                        </label>
                        <input
                          type="number"
                          className="sports-form-input"
                          placeholder="3500"
                          value={newSportForm.monthlyPrice}
                          onChange={(e) => setNewSportForm({ ...newSportForm, monthlyPrice: e.target.value })}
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
                        <strong style={{ color: "#059669" }}>₹{newSportForm.pricePerHour || 500} / hr • ₹{newSportForm.monthlyPrice || 3500} / mo</strong>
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

              {/* Real Categories Grid dynamically matching MongoDB sports (No Dummy Data) */}
              <div className="sports-category-grid-ref4">
                {SPORTS_CATEGORIES_PRESET.map((cat, idx) => {
                  const matchingCount = sportsList.filter((s) => {
                    if (isDummySport(s)) return false;
                    const cLow = (s.category || "").toLowerCase().trim();
                    const targetLow = cat.name.toLowerCase().trim();
                    const sName = (s.name || s.sport || "").toLowerCase().trim();
                    if (cLow === targetLow) return true;
                    if (targetLow === "indoor") {
                      return cLow.includes("indoor") || sName.includes("badminton") || sName.includes("table tennis") || sName.includes("squash");
                    }
                    if (targetLow === "outdoor") {
                      return cLow.includes("outdoor") || sName.includes("cricket") || sName.includes("football");
                    }
                    if (targetLow === "racquet sports") {
                      return cLow.includes("racquet") || sName.includes("badminton") || sName.includes("tennis") || sName.includes("pickleball") || sName.includes("squash");
                    }
                    if (targetLow === "team sports") {
                      return cLow.includes("team") || sName.includes("cricket") || sName.includes("football") || sName.includes("basketball") || sName.includes("volleyball");
                    }
                    if (targetLow === "combat sports") {
                      return cLow.includes("combat") || sName.includes("boxing") || sName.includes("karate") || sName.includes("judo") || sName.includes("mma") || sName.includes("wrestling");
                    }
                    if (targetLow === "others") {
                      return cLow === "others";
                    }
                    return false;
                  }).length;

                  return (
                    <div
                      key={idx}
                      className="sports-category-card-ref4"
                      onClick={() => {
                        setSelectedCategoryFilter(cat.name);
                        setActiveTab("sports");
                        showToast(`Filtered by ${cat.name} (${matchingCount} ${matchingCount === 1 ? "Sport" : "Sports"})`);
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
                      <span className="sports-category-count-ref4">
                        {matchingCount} {matchingCount === 1 ? "Sport" : "Sports"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* =================================================================
              SCREEN 5: COURT AVAILABILITY (MATCHING IMAGE 1 & IMAGE 2 EXACTLY)
              ================================================================= */}
          {(activeTab === "facilities" || activeTab === "courts" || activeTab === "availability") && (() => {
            const displayedCourts = effectiveCourts.filter((c) => {
              if (!selectedCourtSportFilter || selectedCourtSportFilter === "all") return true;
              const filterLower = selectedCourtSportFilter.toLowerCase();
              return (
                (c.sport && c.sport.toLowerCase() === filterLower) ||
                (c.facility && c.facility.toLowerCase() === filterLower)
              );
            });

            const activeSelectedDayNum = COURT_DAYS_PRESET[selectedCourtDayIndex]?.dateNum || TODAY_REF.getDate();

            {/* =================================================================
                SCREEN 5A: DEDICATED LIVE COURT AVAILABILITY CONSOLE (IMAGE 1)
                APPEARS IN ITS OWN DEDICATED NEW SECTION (NOT AT BOTTOM OF CARDS)
                ================================================================= */}
            if (selectedAvailabilityCourtObj) {
              const activeCourt = selectedAvailabilityCourtObj;
              const courtId = activeCourt.id || activeCourt._id || activeCourt.name;
              const displayName = getCourtDisplayName(activeCourt);

              return (
                <div id="admin-court-availability-section" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  {/* Top Bar with Back Button and Quick Court Switcher */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 12,
                      paddingBottom: 4,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAvailabilityCourtObj(null);
                          setActiveAvailabilityCourtId(null);
                        }}
                        style={{
                          background: "#FFFFFF",
                          border: "1.5px solid #CBD5E1",
                          borderRadius: 9999,
                          padding: "8px 20px",
                          fontSize: "0.82rem",
                          fontWeight: 700,
                          color: "#1E293B",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                          transition: "all 0.15s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#10B981";
                          e.currentTarget.style.color = "#059669";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "#CBD5E1";
                          e.currentTarget.style.color = "#1E293B";
                        }}
                      >
                        <ArrowLeft size={16} />
                        <span>Back to All Courts</span>
                      </button>

                      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.84rem", color: "#64748B" }}>
                        <span>Court Availability</span>
                        <span>/</span>
                        <span style={{ color: "#0F172A", fontWeight: 700 }}>{displayName}</span>
                      </div>
                    </div>

                    {/* Quick Court Switcher Pills */}
                    {effectiveCourts.length > 1 && (
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748B" }}>Switch Court:</span>
                        {effectiveCourts.map((c) => {
                          const cName = getCourtDisplayName(c);
                          const isCur = String(c.id || c._id || c.name) === String(activeCourt.id || activeCourt._id || activeCourt.name);
                          return (
                            <button
                              key={c.id || c._id || c.name}
                              type="button"
                              onClick={() => {
                                setSelectedAvailabilityCourtObj(c);
                                setActiveAvailabilityCourtId(String(c.id || c._id || c.name));
                              }}
                              style={{
                                padding: "6px 14px",
                                borderRadius: 20,
                                fontSize: "0.78rem",
                                fontWeight: isCur ? 800 : 600,
                                border: isCur ? "1.5px solid #10B981" : "1px solid #CBD5E1",
                                background: isCur ? "#ECFDF5" : "#FFFFFF",
                                color: isCur ? "#059669" : "#475569",
                                cursor: "pointer",
                                transition: "all 0.15s ease",
                              }}
                            >
                              {cName}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Dedicated Availability Console Card (Exact Match Image 1) */}
                  <div
                    style={{
                      background: "#FFFFFF",
                      borderRadius: 20,
                      border: "1.5px solid #10B981",
                      boxShadow: "0 10px 30px rgba(16, 185, 129, 0.08)",
                      overflow: "hidden",
                    }}
                  >
                    {/* Header Bar */}
                    <div
                      style={{
                        padding: "18px 28px",
                        background: "#F8FAFC",
                        borderBottom: "1px solid #E2E8F0",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 16,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                        <div
                          style={{
                            width: 42,
                            height: 42,
                            borderRadius: 12,
                            background: "#ECFDF5",
                            color: "#10B981",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Calendar size={22} />
                        </div>
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 2 }}>
                            <span
                              style={{
                                fontSize: "0.72rem",
                                fontWeight: 800,
                                color: "#059669",
                                background: "#D1FAE5",
                                padding: "2px 10px",
                                borderRadius: 20,
                                letterSpacing: "0.5px",
                                textTransform: "uppercase",
                              }}
                            >
                              Live Court Availability
                            </span>
                            <span style={{ fontSize: "0.80rem", color: "#64748B", fontWeight: 600 }}>
                              {activeCourt.courtType || "Indoor"} • {activeCourt.surface || "Synthetic Cushion Floor"} • ₹{activeCourt.pricePerHour || 500}/hr
                            </span>
                          </div>
                          <h2 style={{ margin: 0, fontSize: "1.28rem", fontWeight: 900, color: "#0F172A" }}>
                            {displayName}
                          </h2>
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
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
                            showToast(`All slots enabled for Nov ${selectedCalendarDate}, 2026`);
                          }}
                          style={{
                            padding: "8px 18px",
                            fontSize: "0.82rem",
                            fontWeight: 700,
                          }}
                        >
                          Manage Slots
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAvailabilityCourtObj(null);
                            setActiveAvailabilityCourtId(null);
                          }}
                          style={{
                            background: "#FFFFFF",
                            border: "1px solid #CBD5E1",
                            color: "#475569",
                            borderRadius: 9999,
                            padding: "8px 18px",
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            transition: "all 0.15s ease",
                          }}
                        >
                          ✕ Close Section
                        </button>
                      </div>
                    </div>

                    {/* Split 50/50 Card: Calendar (Left) & Available Time Slots (Right) - EXACT MATCH IMAGE 1 */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 36,
                        padding: "28px 32px",
                      }}
                      className="sports-avail-split-card-ref2"
                    >
                      {/* Left: November 2026 Month Calendar */}
                      <div className="sports-avail-calendar-col">
                        {/* Month Navigation */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                          <button
                            type="button"
                            className="sports-action-btn"
                            onClick={() => showToast("Previous Month")}
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 8,
                              border: "1px solid #E2E8F0",
                              background: "#FFFFFF",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                            }}
                          >
                            <ChevronLeft size={16} color="#64748B" />
                          </button>
                          <strong style={{ fontSize: "1.10rem", color: "#0F172A", fontWeight: 800 }}>
                            {CURRENT_MONTH_YEAR_LABEL}
                          </strong>
                          <button
                            type="button"
                            className="sports-action-btn"
                            onClick={() => showToast("Next Month")}
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 8,
                              border: "1px solid #E2E8F0",
                              background: "#FFFFFF",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                            }}
                          >
                            <ChevronRight size={16} color="#64748B" />
                          </button>
                        </div>

                        {/* Day Headers (Su Mo Tu We Th Fr Sa) */}
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(7, 1fr)",
                            textAlign: "center",
                            marginBottom: 14,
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
                            rowGap: 12,
                            columnGap: 8,
                            textAlign: "center",
                          }}
                        >
                          {Array.from({ length: DAYS_IN_CURRENT_MONTH }, (_, i) => i + 1).map((date) => {
                            const isSelected = selectedCalendarDate === date;
                            return (
                              <button
                                key={date}
                                type="button"
                                className={`sports-calendar-day-circle ${isSelected ? "selected" : ""}`}
                                style={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: "50%",
                                  border: "none",
                                  margin: "0 auto",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: "0.88rem",
                                  fontWeight: isSelected ? 800 : 600,
                                  color: isSelected ? "#FFFFFF" : "#0F172A",
                                  background: isSelected ? "#10B981" : "transparent",
                                  boxShadow: isSelected ? "0 4px 14px rgba(16, 185, 129, 0.4)" : "none",
                                  cursor: "pointer",
                                  transition: "all 0.15s ease",
                                }}
                                onClick={() => {
                                  setSelectedCalendarDate(date);
                                  showToast(`Viewing slots for ${CURRENT_MONTH_SHORT} ${date}, ${TODAY_REF.getFullYear()}`);
                                }}
                              >
                                {date}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Right: Available Time Slots Column (EXACT MATCH IMAGE 1) */}
                      <div className="sports-avail-slots-col">
                        <h3 style={{ fontSize: "1.10rem", fontWeight: 800, color: "#0F172A", margin: "0 0 16px 0" }}>
                          Available Time Slots
                        </h3>

                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                          {AVAILABILITY_TIME_SLOTS_REF2.map((slot) => {
                            const booked = isSlotBooked(courtId, selectedCalendarDate, slot, activeCourt);
                            return (
                              <div
                                key={slot}
                                className={`sports-avail-slot-item-ref2 ${booked ? "booked" : ""}`}
                                style={{
                                  background: booked ? "#FEF2F2" : "#F0FDF4",
                                  border: booked ? "1px solid #FECACA" : "1px solid #D1FAE5",
                                  borderRadius: 12,
                                  padding: "13px 20px",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 14,
                                  cursor: "pointer",
                                  transition: "all 0.18s ease",
                                }}
                                onClick={() => handleToggleSlotBooking(courtId, selectedCalendarDate, slot, activeCourt)}
                                title={booked ? "Slot is Booked (Click to make available)" : "Slot is Available (Click to book)"}
                              >
                                {booked ? (
                                  <XCircle size={19} color="#EF4444" fill="#EF4444" stroke="#FFFFFF" />
                                ) : (
                                  <CheckCircle2 size={19} color="#10B981" fill="#10B981" stroke="#FFFFFF" />
                                )}
                                <strong style={{ fontSize: "0.92rem", color: booked ? "#991B1B" : "#0F172A", fontWeight: 700 }}>
                                  {slot}
                                </strong>
                                <span
                                  style={{
                                    marginLeft: "auto",
                                    fontSize: "0.78rem",
                                    fontWeight: 700,
                                    color: booked ? "#DC2626" : "#059669",
                                    background: booked ? "#FEE2E2" : "transparent",
                                    padding: booked ? "2px 10px" : "0",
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
                </div>
              );
            }

            {/* =================================================================
                SCREEN 5B: COURT AVAILABILITY CARDS GRID (SMALL CARDS - IMAGE 2)
                ================================================================= */}
            return (
              <>
                {/* Header: Title, Subtitle, and Date Selector ("Today ⌵") matching Image 2 */}
                <div className="sports-view-header" style={{ marginBottom: 18 }}>
                  <div>
                    <h1 className="sports-view-title" style={{ fontSize: "1.75rem", fontWeight: 900, color: "#0F172A", margin: "0 0 6px 0" }}>
                      Court Availability
                    </h1>
                    <p className="sports-view-subtitle" style={{ fontSize: "0.92rem", color: "#64748B", margin: 0 }}>
                      Check available slots for each court.
                    </p>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {/* Date Selector Dropdown ("Today ⌵") */}
                    <div style={{ position: "relative" }}>
                      <button
                        type="button"
                        onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
                        style={{
                          background: "#FFFFFF",
                          border: "1.5px solid #CBD5E1",
                          borderRadius: 9999,
                          padding: "8px 20px",
                          fontSize: "0.85rem",
                          fontWeight: 700,
                          color: "#0F172A",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          cursor: "pointer",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <span>
                          {selectedCourtDayIndex === 0
                            ? "Today"
                            : selectedCourtDayIndex === 1
                            ? "Tomorrow"
                            : COURT_DAYS_PRESET[selectedCourtDayIndex]?.fullDate || "Today"}
                        </span>
                        <ChevronDown size={15} color="#64748B" />
                      </button>

                      {isDatePickerOpen && (
                        <div
                          style={{
                            position: "absolute",
                            top: "100%",
                            right: 0,
                            marginTop: 8,
                            background: "#FFFFFF",
                            border: "1px solid #E2E8F0",
                            borderRadius: 14,
                            boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
                            padding: 6,
                            zIndex: 50,
                            minWidth: 200,
                          }}
                        >
                          {COURT_DAYS_PRESET.map((d, idx) => (
                            <div
                              key={d.date}
                              onClick={() => {
                                setSelectedCourtDayIndex(idx);
                                setSelectedCalendarDate(d.dateNum);
                                setIsDatePickerOpen(false);
                              }}
                              style={{
                                padding: "9px 14px",
                                fontSize: "0.82rem",
                                fontWeight: selectedCourtDayIndex === idx ? 800 : 600,
                                color: selectedCourtDayIndex === idx ? "#059669" : "#334155",
                                background: selectedCourtDayIndex === idx ? "#ECFDF5" : "transparent",
                                borderRadius: 8,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                              }}
                            >
                              <span>{d.fullDate}</span>
                              {idx === 0 && (
                                <span style={{ fontSize: "0.70rem", color: "#059669", fontWeight: 700, background: "#D1FAE5", padding: "1px 6px", borderRadius: 10 }}>
                                  Today
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* + Add Court button for Admin convenience */}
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
                      style={{
                        padding: "8px 18px",
                        fontSize: "0.82rem",
                        fontWeight: 700,
                      }}
                    >
                      <Plus size={15} /> Add Court
                    </button>
                  </div>
                </div>

                {/* Optional Category Filter Pills if multiple sports exist */}
                {sportsList.length > 1 && (
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "center",
                      marginBottom: 18,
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

                {/* =================================================================
                    SECTION 1: COMPACT COURT CARDS GRID (SMALL CARD SIZE MATCHING IMAGE 2)
                    ================================================================= */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 320px))",
                    gap: 18,
                    marginBottom: 20,
                  }}
                >
                  {displayedCourts.map((court) => {
                    const sportName = court.sport || court.facility || "Badminton";
                    const courtId = court.id || court._id || court.name;
                    const courtTargetId = String(court.id || court._id || court.name || '').trim().toLowerCase();
                    const courtTargetName = String(court.name || '').trim().toLowerCase();
                    const activeTargetId = String(activeAvailabilityCourtId || '').trim().toLowerCase();

                    const isSelectedCourt = Boolean(
                      (activeTargetId && (
                        activeTargetId === courtTargetId ||
                        activeTargetId === courtTargetName ||
                        (court._id && activeTargetId === String(court._id).trim().toLowerCase()) ||
                        (court.id && activeTargetId === String(court.id).trim().toLowerCase())
                      )) ||
                      (selectedAvailabilityCourtObj && (
                        String(selectedAvailabilityCourtObj.name || '').trim().toLowerCase() === courtTargetName ||
                        (selectedAvailabilityCourtObj._id && court._id && String(selectedAvailabilityCourtObj._id) === String(court._id)) ||
                        (selectedAvailabilityCourtObj.id && court.id && String(selectedAvailabilityCourtObj.id) === String(court.id))
                      ))
                    );

                    const displayName = getCourtDisplayName(court);
                    const imageSrc =
                      court.image ||
                      resolveArenaImage({ sport: sportName, name: court.name }) ||
                      (String(displayName).toLowerCase().includes("cricket") ? cricketImg : badmintonImg);

                    return (
                      <div
                        key={court.id || court._id || court.name}
                        style={{
                          background: isSelectedCourt ? "#F0FDF4" : "#FFFFFF",
                          border: isSelectedCourt ? "2px solid #10B981" : "1.5px solid #E2E8F0",
                          borderRadius: 14,
                          padding: "14px 14px 16px 14px",
                          display: "flex",
                          flexDirection: "column",
                          boxShadow: isSelectedCourt
                            ? "0 8px 24px rgba(16, 185, 129, 0.14)"
                            : "0 2px 8px rgba(0, 0, 0, 0.04)",
                          transition: "all 0.18s ease",
                          cursor: "pointer",
                          position: "relative",
                        }}
                        onClick={() => handleToggleCourtAvailabilitySection(court)}
                      >
                        {/* Card Header: Court Name - Sport (e.g. Court 1 - Cricket) */}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                          <h3
                            style={{
                              margin: 0,
                              fontSize: "0.95rem",
                              fontWeight: 800,
                              color: "#0F172A",
                              letterSpacing: "-0.2px",
                            }}
                          >
                            {displayName}
                          </h3>

                          {/* Admin Edit/Delete icons */}
                          <div style={{ display: "flex", alignItems: "center", gap: 5 }} onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => handleEditCourt(court)}
                              title="Edit Court"
                              style={{
                                background: "none",
                                border: "none",
                                color: "#94A3B8",
                                cursor: "pointer",
                                padding: 3,
                                display: "inline-flex",
                                alignItems: "center",
                                borderRadius: 4,
                              }}
                              onMouseEnter={(e) => (e.currentTarget.style.color = "#10B981")}
                              onMouseLeave={(e) => (e.currentTarget.style.color = "#94A3B8")}
                            >
                              <Edit size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCourt(court)}
                              title="Delete Court"
                              style={{
                                background: "none",
                                border: "none",
                                color: "#94A3B8",
                                cursor: "pointer",
                                padding: 3,
                                display: "inline-flex",
                                alignItems: "center",
                                borderRadius: 4,
                              }}
                              onMouseEnter={(e) => (e.currentTarget.style.color = "#EF4444")}
                              onMouseLeave={(e) => (e.currentTarget.style.color = "#94A3B8")}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        {/* Court Image Container with Top-Right Available Badge */}
                        <div
                          style={{
                            width: "100%",
                            height: 125,
                            borderRadius: 10,
                            overflow: "hidden",
                            position: "relative",
                            background: "#0F172A",
                          }}
                        >
                          <img
                            src={imageSrc}
                            alt={displayName}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              display: "block",
                            }}
                          />

                          {/* Floating "Available" pill badge */}
                          <div
                            style={{
                              position: "absolute",
                              top: 8,
                              right: 8,
                              background: "#FFFFFF",
                              color: "#10B981",
                              borderRadius: 9999,
                              padding: "3px 9px",
                              fontSize: "0.68rem",
                              fontWeight: 800,
                              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.12)",
                              letterSpacing: "0.2px",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#10B981" }} />
                            <span>Available</span>
                          </div>
                        </div>

                        {/* 6 Preview Slot Pills in 3x2 Grid */}
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(3, 1fr)",
                            gap: 6,
                            margin: "10px 0 14px 0",
                          }}
                        >
                          {COURT_PREVIEW_SLOTS_IMAGE1.map((slot) => {
                            const isBooked = isSlotBooked(courtId, activeSelectedDayNum, slot, court);
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleSlotBooking(courtId, activeSelectedDayNum, slot, court);
                                }}
                                title={isBooked ? `Slot ${slot} is Booked (Click to make available)` : `Slot ${slot} is Available (Click to book)`}
                                style={{
                                  background: isBooked ? "#FEF2F2" : "#F8FAFC",
                                  color: isBooked ? "#DC2626" : "#0F172A",
                                  border: isBooked ? "1px solid #FECACA" : "1px solid #E2E8F0",
                                  borderRadius: 7,
                                  padding: "6px 2px",
                                  textAlign: "center",
                                  fontSize: "0.72rem",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                  transition: "all 0.15s ease",
                                }}
                              >
                                {slot}
                              </button>
                            );
                          })}
                        </div>

                        {/* Centered Pill Action: View Details -> */}
                        <div style={{ display: "flex", justifyContent: "center", marginTop: "auto" }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleCourtAvailabilitySection(court);
                            }}
                            style={{
                              borderRadius: 9999,
                              border: isSelectedCourt ? "1.5px solid #10B981" : "1.5px solid #CBD5E1",
                              background: isSelectedCourt ? "#10B981" : "#FFFFFF",
                              color: isSelectedCourt ? "#FFFFFF" : "#0F172A",
                              fontWeight: 700,
                              fontSize: "0.78rem",
                              padding: "6px 20px",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 6,
                              cursor: "pointer",
                              boxShadow: isSelectedCourt ? "0 4px 10px rgba(16, 185, 129, 0.22)" : "0 1px 2px rgba(0,0,0,0.03)",
                              transition: "all 0.15s ease",
                            }}
                          >
                            {isSelectedCourt ? (
                              <>
                                <Check size={13} />
                                <span>Court Selected</span>
                              </>
                            ) : (
                              <>
                                <span>View Details</span>
                                <span>→</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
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

          {/* SCREEN 7: Handled directly in Screen 5 above */}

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
                  <Plus size={15} /> Add Pricing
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
                    <Plus size={15} /> Add First Sport
                  </button>
                </div>
              ) : (
                <div className="sports-table-container">
                  <table className="sports-table">
                    <thead>
                      <tr>
                        <th>Sport</th>
                        <th>Hourly Rate</th>
                        <th>Monthly Pass</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sportsList.map((sp, idx) => (
                        <tr key={sp.id || idx}>
                          <td style={{ fontWeight: 700 }}>{sp.name}</td>
                          <td style={{ color: "#059669", fontWeight: 600 }}>₹{sp.pricePerHour || 500} / hr</td>
                          <td style={{ color: "#7C3AED", fontWeight: 600 }}>₹{sp.monthlyPrice || 3500} / mo</td>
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
              SCREEN 9B: SPORTS BOOKING REQUESTS & TRAINER ASSIGNMENT
              ================================================================= */}
          {activeTab === "booking-requests" && (
            <AdminBookingRequestsPanel
              defaultCategory="sports"
              accentColor="#10B981"
              title="Sports Booking Requests & Coach Assignment"
            />
          )}

          {/* =================================================================
              SCREEN 9: SPORTS BOOKINGS MANAGEMENT
              ================================================================= */}
          {activeTab === "bookings" && (
            <>
              <AdminBookingRequestsPanel
                defaultCategory="sports"
                accentColor="#10B981"
                title="Booking Requests & Coach Assignment"
              />
              {/* Header */}
              <div className="sports-view-header">
                <div>
                  <h1 className="sports-view-title">Sports & Court Bookings</h1>
                  <p className="sports-view-subtitle">
                    Live court reservation desk, automatic conflict prevention, and payment verification ledger.
                  </p>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <button
                    type="button"
                    className="sports-btn-secondary"
                    onClick={fetchSportsData}
                    style={{ padding: "8px 14px", fontSize: "0.82rem", display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <RefreshCw size={13} /> Refresh
                  </button>
                  <button
                    type="button"
                    className="sports-bookings-export-btn-ref3"
                    onClick={handleExportBookingsCSV}
                  >
                    <Download size={14} /> Export CSV
                  </button>
                </div>
              </div>

              {/* Advanced Filter Toolbar */}
              <div
                className="sports-bookings-filter-bar"
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  borderRadius: 14,
                  padding: "12px 16px",
                  marginBottom: 14,
                  display: "flex",
                  flexWrap: "nowrap",
                  gap: 8,
                  alignItems: "center",
                  flexShrink: 0,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                }}
              >
                {/* Search query input */}
                <div style={{ position: "relative", minWidth: 160, flex: "1.4 1 180px" }}>
                  <div style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }}>
                    <Search size={14} />
                  </div>
                  <input
                    type="text"
                    placeholder="Search ID, customer, court, phone..."
                    value={bookingSearchQuery}
                    onChange={(e) => setBookingSearchQuery(e.target.value)}
                    style={{
                      width: "100%",
                      height: 36,
                      padding: "6px 10px 6px 30px",
                      borderRadius: 8,
                      border: "1px solid #CBD5E1",
                      fontSize: "0.8rem",
                      boxSizing: "border-box",
                      color: "#0F172A",
                    }}
                  />
                </div>

                {/* Filter by Sport */}
                <select
                  className="sports-bookings-select-ref3"
                  style={{ flex: "0.85 1 120px", minWidth: 0, maxWidth: 145 }}
                  value={bookingFilterSport}
                  onChange={(e) => setBookingFilterSport(e.target.value)}
                >
                  <option value="all">All Sports</option>
                  {sportsList.map((s, idx) => (
                    <option key={idx} value={s.sport || s.name}>
                      {s.name || s.sport}
                    </option>
                  ))}
                  <option value="Cricket">Cricket</option>
                  <option value="Badminton">Badminton</option>
                  <option value="Football">Football</option>
                  <option value="Tennis">Tennis</option>
                  <option value="Basketball">Basketball</option>
                  <option value="Swimming">Swimming</option>
                </select>

                {/* Filter by Court */}
                <select
                  className="sports-bookings-select-ref3"
                  style={{ flex: "0.85 1 120px", minWidth: 0, maxWidth: 145 }}
                  value={bookingFilterCourt}
                  onChange={(e) => setBookingFilterCourt(e.target.value)}
                >
                  <option value="all">All Courts</option>
                  {effectiveCourts.map((c, idx) => (
                    <option key={idx} value={c.name}>
                      {c.name} ({c.sport || "Arena"})
                    </option>
                  ))}
                  <option value="Badminton Court 1">Badminton Court 1</option>
                  <option value="Badminton Court 2">Badminton Court 2</option>
                  <option value="Cricket Court 1">Cricket Court 1</option>
                  <option value="Court 1">Court 1</option>
                  <option value="Court 2">Court 2</option>
                </select>

                {/* Filter by Booking Status */}
                <select
                  className="sports-bookings-select-ref3"
                  style={{ flex: "0.95 1 135px", minWidth: 0, maxWidth: 160 }}
                  value={bookingFilterStatus}
                  onChange={(e) => setBookingFilterStatus(e.target.value)}
                >
                  <option value="all">All Booking Status</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="pending">Pending Payment</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="expired">Expired</option>
                  <option value="completed">Completed</option>
                </select>

                {/* Filter by Payment Status */}
                <select
                  className="sports-bookings-select-ref3"
                  style={{ flex: "0.85 1 120px", minWidth: 0, maxWidth: 140 }}
                  value={bookingFilterPayment}
                  onChange={(e) => setBookingFilterPayment(e.target.value)}
                >
                  <option value="all">All Payments</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="refunded">Refunded</option>
                  <option value="failed">Failed</option>
                </select>

                {/* Reset Filters button */}
                {(bookingFilterSport !== "all" ||
                  bookingFilterCourt !== "all" ||
                  bookingFilterStatus !== "all" ||
                  bookingFilterPayment !== "all" ||
                  bookingSearchQuery.trim()) && (
                  <button
                    type="button"
                    onClick={() => {
                      setBookingFilterSport("all");
                      setBookingFilterCourt("all");
                      setBookingFilterStatus("all");
                      setBookingFilterPayment("all");
                      setBookingSearchQuery("");
                    }}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "#EF4444",
                      fontSize: "0.80rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      padding: "6px 10px",
                    }}
                  >
                    Reset Filters
                  </button>
                )}
              </div>

              {/* Bookings Table with filter matching */}
              {(() => {
                const filteredList = bookingsList.filter((b) => {
                  if (!b) return false;

                  // Sport filter
                  if (bookingFilterSport !== "all") {
                    const bSport = `${b.sport || ""} ${b.activity || ""} ${b.serviceName || ""}`.toLowerCase();
                    if (!bSport.includes(bookingFilterSport.toLowerCase())) return false;
                  }

                  // Court filter
                  if (bookingFilterCourt !== "all") {
                    const bCourt = `${b.courtName || ""} ${b.facilityCourt || ""}`.toLowerCase();
                    if (!bCourt.includes(bookingFilterCourt.toLowerCase())) return false;
                  }

                  // Booking status filter
                  if (bookingFilterStatus !== "all") {
                    const st = String(b.status || "").toLowerCase();
                    if (st !== bookingFilterStatus.toLowerCase()) return false;
                  }

                  // Payment status filter
                  if (bookingFilterPayment !== "all") {
                    const ps = String(b.paymentStatus || "").toLowerCase();
                    if (ps !== bookingFilterPayment.toLowerCase()) return false;
                  }

                  // Search query filter
                  if (bookingSearchQuery.trim()) {
                    const q = bookingSearchQuery.toLowerCase().trim();
                    const text = `${b.bookingId || ""} ${b.customerName || ""} ${b.customerEmail || ""} ${b.customerPhone || ""} ${b.sport || ""} ${b.courtName || ""} ${b.facilityCourt || ""}`.toLowerCase();
                    if (!text.includes(q)) return false;
                  }

                  return true;
                }).sort(compareBookingsNewestFirst);

                return (
                  <div className="sports-table-container">
                    <table className="sports-table sports-bookings-table">
                      <thead>
                        <tr>
                          <th style={{ width: "12%" }}>Booking ID</th>
                          <th style={{ width: "16%" }}>Customer Details</th>
                          <th style={{ width: "11%" }}>Sport & Court</th>
                          <th style={{ width: "13%" }}>Booking Date & Timing</th>
                          <th style={{ width: "8%" }}>Amount</th>
                          <th style={{ width: "9%" }}>Payment Status</th>
                          <th style={{ width: "9%" }}>Booking Status</th>
                          <th style={{ width: "9%" }}>Created At</th>
                          <th style={{ width: "13%", textAlign: "right" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredList.length === 0 ? (
                          <tr>
                            <td colSpan={9} style={{ textAlign: "center", padding: "48px 20px", color: "#94A3B8" }}>
                              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                                <Calendar size={36} color="#CBD5E1" />
                                <span style={{ fontSize: "0.95rem", fontWeight: 700, color: "#64748B" }}>
                                  No sports bookings found for the selected filters.
                                </span>
                                <span style={{ fontSize: "0.80rem", color: "#94A3B8" }}>
                                  New customer reservations from the landing page will appear here automatically in real time.
                                </span>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          filteredList.map((b, idx) => {
                            const bId = b.bookingId || b._id || `#BKG-SP-${idx + 1}`;
                            const isPaid = (b.paymentStatus || "").toLowerCase() === "paid";
                            const isPendingPay = (b.paymentStatus || "").toLowerCase() === "pending";
                            const isRefunded = (b.paymentStatus || "").toLowerCase() === "refunded";

                            const bStatus = (b.status || "").toLowerCase();
                            const isConfirmed = bStatus === "confirmed";
                            const isPendingBooking = bStatus === "pending";
                            const isCancelled = bStatus === "cancelled";
                            const isExpired = bStatus === "expired";

                            const createdDate = b.createdAt
                              ? new Date(b.createdAt).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : b.date || "--";

                            return (
                              <tr key={b._id || b.bookingId || idx}>
                                {/* Booking ID */}
                                <td>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedBookingForModal(b)}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      padding: 0,
                                      fontWeight: 800,
                                      color: "#10B981",
                                      cursor: "pointer",
                                      fontSize: "0.78rem",
                                      textDecoration: "underline",
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    {bId}
                                  </button>
                                </td>

                                {/* Customer details */}
                                <td style={{ minWidth: 0 }}>
                                  <div style={{ fontWeight: 700, color: "#0F172A", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                    {b.customerName || "Athlete Member"}
                                  </div>
                                  <div style={{ fontSize: "0.72rem", color: "#64748B", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={b.customerEmail || ""}>
                                    {b.customerEmail || "--"}
                                  </div>
                                  {b.customerPhone && (
                                    <div style={{ fontSize: "0.7rem", color: "#94A3B8" }}>
                                      {b.customerPhone}
                                    </div>
                                  )}
                                </td>

                                {/* Sport & Court */}
                                <td>
                                  <div style={{ fontWeight: 700, color: "#0F172A" }}>
                                    {b.sport || b.activity || "Badminton"}
                                  </div>
                                  <div style={{ fontSize: "0.76rem", color: "#059669", fontWeight: 600 }}>
                                    {b.courtName || b.facilityCourt || "Court 1"}
                                  </div>
                                </td>

                                {/* Date & Timings */}
                                <td>
                                  <div style={{ fontWeight: 700, color: "#0F172A" }}>
                                    {b.date || b.bookingDate || "Today"}
                                  </div>
                                  <div style={{ fontSize: "0.76rem", color: "#64748B" }}>
                                    {b.timeSlot || `${b.startTime || "06:00 AM"} – ${b.endTime || "07:00 AM"}`}
                                  </div>
                                </td>

                                {/* Amount */}
                                <td>
                                  <span style={{ fontWeight: 800, color: "#059669" }}>
                                    ₹{Number(b.amount || 500).toLocaleString("en-IN")}
                                  </span>
                                </td>

                                {/* Payment Status */}
                                <td>
                                  <span
                                    style={{
                                      display: "inline-block",
                                      padding: "3px 10px",
                                      borderRadius: 12,
                                      fontSize: "0.72rem",
                                      fontWeight: 700,
                                      textTransform: "capitalize",
                                      background: isPaid ? "#ECFDF5" : isPendingPay ? "#FFFBEB" : isRefunded ? "#EFF6FF" : "#FEF2F2",
                                      color: isPaid ? "#059669" : isPendingPay ? "#D97706" : isRefunded ? "#2563EB" : "#DC2626",
                                    }}
                                  >
                                    {b.paymentStatus || "Paid"}
                                  </span>
                                </td>

                                {/* Booking Status */}
                                <td>
                                  <span
                                    style={{
                                      display: "inline-block",
                                      padding: "3px 10px",
                                      borderRadius: 12,
                                      fontSize: "0.72rem",
                                      fontWeight: 700,
                                      textTransform: "capitalize",
                                      background: isConfirmed
                                        ? "#ECFDF5"
                                        : isPendingBooking
                                        ? "#FFFBEB"
                                        : isCancelled
                                        ? "#FEF2F2"
                                        : isExpired
                                        ? "#F1F5F9"
                                        : "#F3E8FF",
                                      color: isConfirmed
                                        ? "#059669"
                                        : isPendingBooking
                                        ? "#D97706"
                                        : isCancelled
                                        ? "#DC2626"
                                        : isExpired
                                        ? "#64748B"
                                        : "#7C3AED",
                                    }}
                                  >
                                    {b.status || "Confirmed"}
                                  </span>
                                </td>

                                {/* Created At */}
                                <td style={{ fontSize: "0.76rem", color: "#64748B" }}>
                                  {createdDate}
                                </td>

                                {/* Actions */}
                                <td style={{ textAlign: "right" }}>
                                  <div style={{ display: "flex", gap: 4, justifyContent: "flex-end", flexWrap: "nowrap" }}>
                                    <button
                                      type="button"
                                      title="View Booking Details"
                                      onClick={() => setSelectedBookingForModal(b)}
                                      style={{
                                        border: "1px solid #CBD5E1",
                                        background: "#FFFFFF",
                                        color: "#334155",
                                        borderRadius: 6,
                                        padding: "4px 7px",
                                        cursor: "pointer",
                                        fontSize: "0.72rem",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 3,
                                        whiteSpace: "nowrap",
                                      }}
                                    >
                                      <Eye size={12} /> View
                                    </button>
                                    {!isCancelled && !isExpired && (
                                      <button
                                        type="button"
                                        title="Cancel Booking"
                                        onClick={() => setBookingToCancel(b)}
                                        style={{
                                          border: "1px solid #FCA5A5",
                                          background: "#FEF2F2",
                                          color: "#DC2626",
                                          borderRadius: 6,
                                          padding: "4px 7px",
                                          cursor: "pointer",
                                          fontSize: "0.72rem",
                                          display: "inline-flex",
                                          alignItems: "center",
                                          gap: 3,
                                          whiteSpace: "nowrap",
                                        }}
                                      >
                                        <XCircle size={12} /> Cancel
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                );
              })()}

              {/* MODAL 1: VIEW FULL BOOKING DETAILS */}
              {selectedBookingForModal && (
                <div
                  style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: "rgba(15, 23, 42, 0.65)",
                    backdropFilter: "blur(4px)",
                    zIndex: 99999,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 20,
                  }}
                  onClick={() => setSelectedBookingForModal(null)}
                >
                  <div
                    style={{
                      background: "#FFFFFF",
                      borderRadius: 16,
                      maxWidth: 580,
                      width: "100%",
                      padding: "28px",
                      boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: "#ECFDF5", display: "flex", alignItems: "center", justifyContent: "center", color: "#10B981" }}>
                          <CheckCircle size={22} />
                        </div>
                        <div>
                          <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#0F172A", margin: 0 }}>
                            Booking Details
                          </h2>
                          <span style={{ fontSize: "0.80rem", color: "#10B981", fontWeight: 700 }}>
                            {selectedBookingForModal.bookingId || selectedBookingForModal._id}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedBookingForModal(null)}
                        style={{ background: "none", border: "none", color: "#94A3B8", cursor: "pointer" }}
                      >
                        <X size={20} />
                      </button>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, fontSize: "0.85rem", marginBottom: 24 }}>
                      <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: 10 }}>
                        <span style={{ color: "#64748B", fontSize: "0.74rem", display: "block" }}>Customer Name</span>
                        <strong style={{ color: "#0F172A" }}>{selectedBookingForModal.customerName || "Athlete Member"}</strong>
                      </div>

                      <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: 10 }}>
                        <span style={{ color: "#64748B", fontSize: "0.74rem", display: "block" }}>Contact Email</span>
                        <strong style={{ color: "#0F172A" }}>{selectedBookingForModal.customerEmail || "--"}</strong>
                      </div>

                      <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: 10 }}>
                        <span style={{ color: "#64748B", fontSize: "0.74rem", display: "block" }}>Phone Number</span>
                        <strong style={{ color: "#0F172A" }}>{selectedBookingForModal.customerPhone || "--"}</strong>
                      </div>

                      <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: 10 }}>
                        <span style={{ color: "#64748B", fontSize: "0.74rem", display: "block" }}>Sport Category</span>
                        <strong style={{ color: "#0F172A" }}>{selectedBookingForModal.sport || selectedBookingForModal.activity || "Sports"}</strong>
                      </div>

                      <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: 10 }}>
                        <span style={{ color: "#64748B", fontSize: "0.74rem", display: "block" }}>Reserved Court</span>
                        <strong style={{ color: "#059669" }}>{selectedBookingForModal.courtName || selectedBookingForModal.facilityCourt || "Court 1"}</strong>
                      </div>

                      <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: 10 }}>
                        <span style={{ color: "#64748B", fontSize: "0.74rem", display: "block" }}>Date & Playing Slot</span>
                        <strong style={{ color: "#0F172A" }}>
                          {selectedBookingForModal.date} • {selectedBookingForModal.timeSlot || selectedBookingForModal.startTime}
                        </strong>
                      </div>

                      <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: 10 }}>
                        <span style={{ color: "#64748B", fontSize: "0.74rem", display: "block" }}>Total Amount</span>
                        <strong style={{ color: "#059669", fontSize: "1.05rem" }}>
                          ₹{Number(selectedBookingForModal.amount || 500).toLocaleString("en-IN")}
                        </strong>
                      </div>

                      <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: 10 }}>
                        <span style={{ color: "#64748B", fontSize: "0.74rem", display: "block" }}>Payment Status</span>
                        <strong style={{ color: (selectedBookingForModal.paymentStatus || "").toLowerCase() === "paid" ? "#059669" : "#D97706" }}>
                          {selectedBookingForModal.paymentStatus || "Paid"}
                        </strong>
                      </div>

                      <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: 10 }}>
                        <span style={{ color: "#64748B", fontSize: "0.74rem", display: "block" }}>Booking Status</span>
                        <strong style={{ color: (selectedBookingForModal.status || "").toLowerCase() === "confirmed" ? "#059669" : "#DC2626" }}>
                          {selectedBookingForModal.status || "Confirmed"}
                        </strong>
                      </div>

                      <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: 10 }}>
                        <span style={{ color: "#64748B", fontSize: "0.74rem", display: "block" }}>Razorpay Order / Ref</span>
                        <strong style={{ color: "#475569", fontSize: "0.76rem" }}>
                          {selectedBookingForModal.razorpayOrderId || selectedBookingForModal.razorpayPaymentId || "Verified Online"}
                        </strong>
                      </div>
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                      {(selectedBookingForModal.status || "").toLowerCase() !== "cancelled" && (
                        <button
                          type="button"
                          className="sports-btn-danger"
                          style={{ padding: "9px 18px", fontSize: "0.84rem" }}
                          onClick={() => {
                            setBookingToCancel(selectedBookingForModal);
                            setSelectedBookingForModal(null);
                          }}
                        >
                          Cancel Booking & Release Slot
                        </button>
                      )}
                      <button
                        type="button"
                        className="sports-btn-secondary"
                        style={{ padding: "9px 18px", fontSize: "0.84rem" }}
                        onClick={() => setSelectedBookingForModal(null)}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* MODAL 2: CANCEL BOOKING CONFIRMATION */}
              {bookingToCancel && (
                <div
                  style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: "rgba(15, 23, 42, 0.65)",
                    backdropFilter: "blur(4px)",
                    zIndex: 99999,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 20,
                  }}
                  onClick={() => !isCancellingBooking && setBookingToCancel(null)}
                >
                  <div
                    style={{
                      background: "#FFFFFF",
                      borderRadius: 16,
                      maxWidth: 460,
                      width: "100%",
                      padding: "28px",
                      boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: "#FEF2F2", color: "#DC2626", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                      <AlertCircle size={24} />
                    </div>
                    <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0F172A", margin: "0 0 8px 0" }}>
                      Cancel Court Booking?
                    </h3>
                    <p style={{ fontSize: "0.86rem", color: "#64748B", lineHeight: 1.5, margin: "0 0 20px 0" }}>
                      Are you sure you want to cancel booking <strong>{bookingToCancel.bookingId}</strong> for{" "}
                      <strong>{bookingToCancel.customerName}</strong> ({bookingToCancel.courtName || bookingToCancel.facilityCourt} on {bookingToCancel.date})?
                      The reserved slot will be immediately released back to availability across all screens.
                    </p>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                      <button
                        type="button"
                        className="sports-btn-secondary"
                        disabled={isCancellingBooking}
                        onClick={() => setBookingToCancel(null)}
                        style={{ padding: "9px 18px", fontSize: "0.84rem" }}
                      >
                        Keep Booking
                      </button>
                      <button
                        type="button"
                        className="sports-btn-danger"
                        disabled={isCancellingBooking}
                        onClick={handleConfirmCancelBooking}
                        style={{ padding: "9px 18px", fontSize: "0.84rem" }}
                      >
                        {isCancellingBooking ? "Releasing Slot..." : "Yes, Cancel Booking"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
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
                  <Plus size={15} /> Add Member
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
              SCREEN 11: STAFF MANAGEMENT (0 DUMMY DATA)
              ================================================================= */}
          {(activeTab === "staff" || activeTab === "trainers") && (() => {
            const currentRoleFilter = staffSubTab === "receptionists" ? "Receptionist" : "Trainer";
            const validStaff = staffList.filter((s) => {
              if (isDummyStaff(s) || isGymTrainer(s)) return false;
              if (s.role === "Trainer" && !isSportsTrainer(s)) return false;
              return true;
            });
            const filteredStaff = validStaff.filter((s) => {
              if (staffSubTab !== "all" && s.role !== currentRoleFilter) return false;
              if (staffStatusFilter !== "All" && s.status !== staffStatusFilter) return false;
              if (staffSearchQuery.trim()) {
                const q = staffSearchQuery.toLowerCase();
                return (
                  (s.name && s.name.toLowerCase().includes(q)) ||
                  (s.email && s.email.toLowerCase().includes(q)) ||
                  (s.specialization && s.specialization.toLowerCase().includes(q))
                );
              }
              return true;
            });

            const totalTrainers = validStaff.filter((s) => s.role === "Trainer").length;
            const totalReceptionists = validStaff.filter((s) => s.role === "Receptionist").length;
            const activeTrainers = validStaff.filter((s) => s.role === "Trainer" && s.status === "Active").length;
            const activeReceptionists = validStaff.filter((s) => s.role === "Receptionist" && s.status === "Active").length;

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
                    onClick={() => setActiveTab("add-staff")}
                  >
                    <Plus size={15} /> Add Staff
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
                    <ArrowLeftRight size={15} /> Trainers ({totalTrainers})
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
                    <UserCheck size={15} /> Receptionists ({totalReceptionists})
                  </button>
                </div>

                {/* 2 Top Metric Cards (Dynamic Real Staff Data - 0 Dummy Counts) */}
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
                        <h3 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 800, color: "#0F172A" }}>{totalTrainers}</h3>
                        <p style={{ margin: "2px 0 0 0", fontSize: "0.80rem", color: "#64748B", fontWeight: 600 }}>Total Trainers</p>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ background: "#ECFDF5", color: "#059669", padding: "3px 8px", borderRadius: 12, fontSize: "0.75rem", fontWeight: 700 }}>
                        {activeTrainers} Active
                      </span>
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
                        <h3 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 800, color: "#0F172A" }}>{totalReceptionists}</h3>
                        <p style={{ margin: "2px 0 0 0", fontSize: "0.80rem", color: "#64748B", fontWeight: 600 }}>Total Receptionists</p>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ background: "#ECFDF5", color: "#059669", padding: "3px 8px", borderRadius: 12, fontSize: "0.75rem", fontWeight: 700 }}>
                        {activeReceptionists} Active
                      </span>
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
                            placeholder={staffSubTab === "receptionists" ? "Search receptionist..." : "Search trainer..."}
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
                            {staffSubTab === "receptionists" ? (
                              <th>Role</th>
                            ) : (
                              <>
                                <th>Specialization</th>
                                <th>Experience</th>
                              </>
                            )}
                            <th>Status</th>
                            <th style={{ textAlign: "right" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredStaff.length === 0 ? (
                            <tr>
                              <td colSpan={staffSubTab === "receptionists" ? 7 : 8} style={{ textAlign: "center", padding: "48px 24px", color: "#64748B" }}>
                                <Users size={36} color="#94A3B8" style={{ marginBottom: 10, display: "inline-block" }} />
                                <div style={{ fontWeight: 800, fontSize: "1.05rem", color: "#0F172A", marginBottom: 6 }}>
                                  No {staffSubTab === "receptionists" ? "Receptionists" : staffSubTab === "trainers" ? "Trainers" : "Staff"} Registered
                                </div>
                                <p style={{ margin: "0 auto 16px auto", fontSize: "0.84rem", color: "#64748B", maxWidth: 360 }}>
                                  There are currently no staff members in this roster. Click below to add your first staff member.
                                </p>
                                <button
                                  type="button"
                                  className="sports-btn-primary"
                                  onClick={() => setActiveTab("add-staff")}
                                >
                                  <Plus size={15} /> Add Staff
                                </button>
                              </td>
                            </tr>
                          ) : (
                            filteredStaff.map((member, idx) => (
                              <tr key={member.id || idx}>
                                <td style={{ color: "#64748B", fontWeight: 600 }}>{idx + 1}</td>
                                <td>
                                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                    {member.avatar ? (
                                      <img
                                        src={member.avatar}
                                        alt={member.name}
                                        style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover" }}
                                      />
                                    ) : (
                                      <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#CBD5E1", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <User size={18} color="#64748B" />
                                      </div>
                                    )}
                                    <strong style={{ color: "#0F172A", fontSize: "0.84rem" }}>{member.name}</strong>
                                  </div>
                                </td>
                                <td style={{ color: "#64748B", fontSize: "0.80rem" }}>{member.email}</td>
                                <td style={{ color: "#64748B", fontSize: "0.80rem" }}>{member.phone}</td>
                                {staffSubTab === "receptionists" ? (
                                  <td style={{ color: "#0F172A", fontWeight: 600, fontSize: "0.80rem" }}>Receptionist</td>
                                ) : (
                                  <>
                                    <td style={{ color: "#0F172A", fontWeight: 600, fontSize: "0.80rem" }}>
                                      {member.role === "Receptionist" ? "-" : (member.specialization || "-")}
                                    </td>
                                    <td style={{ color: "#64748B", fontSize: "0.80rem" }}>
                                      {member.role === "Receptionist" ? "-" : (member.experience || "-")}
                                    </td>
                                  </>
                                )}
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
                                      onClick={() => handleEditStaff(member)}
                                      title="Edit"
                                    >
                                      <Edit size={13} />
                                    </button>
                                    <button
                                      type="button"
                                      className="sports-action-btn delete"
                                      onClick={() => handleDeleteStaff(member.id || member._id)}
                                      title="Delete"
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

                    {filteredStaff.length > 0 && (
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18, borderTop: "1px solid #F1F5F9", paddingTop: 14 }}>
                        <span style={{ fontSize: "0.80rem", color: "#64748B" }}>
                          Showing {filteredStaff.length} of {filteredStaff.length} {staffSubTab === "receptionists" ? "receptionists" : "trainers"}
                        </span>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            );
          })()}

          {/* =================================================================
              SCREEN 11-B: ADD STAFF (FULL PAGE VIEW - EXACT REPLICA OF USER IMAGE 2)
              ================================================================= */}
          {activeTab === "add-staff" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              {/* Header with Circular Mint Green Icon Badge */}
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: "#ECFDF5",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#10B981",
                  }}
                >
                  <Users size={24} />
                </div>
                <div>
                  <h1 style={{ margin: 0, fontSize: "1.40rem", fontWeight: 800, color: "#0F172A" }}>
                    Add Staff
                  </h1>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Register a new staff member to your team.
                  </p>
                </div>
              </div>

              {/* Select Role Selector */}
              <div>
                <label style={{ fontSize: "0.86rem", fontWeight: 700, color: "#0F172A", display: "block", marginBottom: 10 }}>
                  Select Role <span style={{ color: "#EF4444" }}>*</span>
                </label>
                <div style={{ display: "flex", gap: 12 }}>
                  <button
                    type="button"
                    onClick={() => setNewStaffForm((prev) => ({ ...prev, role: "Trainer" }))}
                    style={{
                      background: newStaffForm.role === "Trainer" ? "#10B981" : "#FFFFFF",
                      color: newStaffForm.role === "Trainer" ? "#FFFFFF" : "#0F172A",
                      border: newStaffForm.role === "Trainer" ? "1px solid #10B981" : "1px solid #CBD5E1",
                      borderRadius: 8,
                      padding: "10px 24px",
                      fontSize: "0.86rem",
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      cursor: "pointer",
                      boxShadow: newStaffForm.role === "Trainer" ? "0 4px 12px rgba(16, 185, 129, 0.25)" : "none",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <ArrowLeftRight size={16} />
                    <span>Trainer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewStaffForm((prev) => ({ ...prev, role: "Receptionist" }))}
                    style={{
                      background: newStaffForm.role === "Receptionist" ? "#10B981" : "#FFFFFF",
                      color: newStaffForm.role === "Receptionist" ? "#FFFFFF" : "#0F172A",
                      border: newStaffForm.role === "Receptionist" ? "1px solid #10B981" : "1px solid #CBD5E1",
                      borderRadius: 8,
                      padding: "10px 24px",
                      fontSize: "0.86rem",
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      cursor: "pointer",
                      boxShadow: newStaffForm.role === "Receptionist" ? "0 4px 12px rgba(16, 185, 129, 0.25)" : "none",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <UserPlus size={16} />
                    <span>Receptionist</span>
                  </button>
                </div>
              </div>

              {/* Form Card (White Card with Split 2 Columns - Exact Replica of Image 2) */}
              <div
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  borderRadius: 16,
                  padding: "32px 36px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
                }}
              >
                {/* 2-Column Split: Left (Upload Photo) | Right (Full Name, Email, Phone, Password) */}
                <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 32, alignItems: "stretch" }}>
                  {/* Left Column: Upload Photo Box */}
                  <div
                    onClick={() => staffPhotoInputRef.current?.click()}
                    style={{
                      border: "2px dashed #E2E8F0",
                      borderRadius: 14,
                      padding: "28px 16px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      textAlign: "center",
                      cursor: "pointer",
                      background: "#F8FAFC",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "#10B981";
                      e.currentTarget.style.background = "#F0FDF4";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "#E2E8F0";
                      e.currentTarget.style.background = "#F8FAFC";
                    }}
                  >
                    <input
                      ref={staffPhotoInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            const compressed = await compressImageFile(file, 400, 400, 0.85);
                            setNewStaffForm((prev) => ({ ...prev, avatar: compressed }));
                          } catch (err) {
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              setNewStaffForm((prev) => ({ ...prev, avatar: ev.target?.result }));
                            };
                            reader.readAsDataURL(file);
                          }
                        }
                      }}
                    />

                    {newStaffForm.avatar ? (
                      <div style={{ position: "relative", width: 84, height: 84 }}>
                        <img
                          src={newStaffForm.avatar}
                          alt="Staff Preview"
                          style={{ width: 84, height: 84, borderRadius: "50%", objectFit: "cover" }}
                        />
                        <div
                          style={{
                            position: "absolute",
                            bottom: 0,
                            right: 0,
                            width: 24,
                            height: 24,
                            borderRadius: "50%",
                            background: "#10B981",
                            color: "#FFFFFF",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.15)",
                          }}
                        >
                          <ArrowUp size={12} strokeWidth={3} />
                        </div>
                      </div>
                    ) : (
                      <div style={{ position: "relative", width: 84, height: 84 }}>
                        <div
                          style={{
                            width: 84,
                            height: 84,
                            borderRadius: "50%",
                            background: "#94A3B8",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#FFFFFF",
                          }}
                        >
                          <User size={48} color="#FFFFFF" />
                        </div>
                        <div
                          style={{
                            position: "absolute",
                            bottom: 0,
                            right: 0,
                            width: 24,
                            height: 24,
                            borderRadius: "50%",
                            background: "#10B981",
                            color: "#FFFFFF",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.15)",
                          }}
                        >
                          <ArrowUp size={12} strokeWidth={3} />
                        </div>
                      </div>
                    )}

                    <div style={{ fontWeight: 800, fontSize: "0.92rem", color: "#0F172A", marginTop: 14 }}>
                      Upload Photo
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#64748B", marginTop: 2 }}>
                      Click to upload
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "#94A3B8", marginTop: 2 }}>
                      JPG, PNG (Max 2MB)
                    </div>
                  </div>

                  {/* Right Column: Name, Email, Phone, Password */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 14, justifyContent: "center" }}>
                    <div>
                      <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0F172A", display: "block", marginBottom: 6 }}>
                        Full Name <span style={{ color: "#EF4444" }}>*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Enter full name"
                        value={newStaffForm.name}
                        onChange={(e) => setNewStaffForm((prev) => ({ ...prev, name: e.target.value }))}
                        className="sports-form-input"
                        style={{ height: 42, borderRadius: 8, border: "1px solid #CBD5E1", fontSize: "0.85rem", width: "100%" }}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0F172A", display: "block", marginBottom: 6 }}>
                        Email Address <span style={{ color: "#EF4444" }}>*</span>
                      </label>
                      <input
                        type="email"
                        placeholder="Enter email address"
                        value={newStaffForm.email}
                        onChange={(e) => setNewStaffForm((prev) => ({ ...prev, email: e.target.value }))}
                        className="sports-form-input"
                        style={{ height: 42, borderRadius: 8, border: "1px solid #CBD5E1", fontSize: "0.85rem", width: "100%" }}
                      />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                      <div>
                        <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0F172A", display: "block", marginBottom: 6 }}>
                          Mobile Number <span style={{ color: "#EF4444" }}>*</span>
                        </label>
                        <input
                          type="tel"
                          placeholder="Enter mobile number"
                          value={newStaffForm.phone}
                          onChange={(e) => setNewStaffForm((prev) => ({ ...prev, phone: e.target.value }))}
                          className="sports-form-input"
                          style={{ height: 42, borderRadius: 8, border: "1px solid #CBD5E1", fontSize: "0.85rem", width: "100%" }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0F172A", display: "block", marginBottom: 6 }}>
                          Password <span style={{ color: "#EF4444" }}>*</span>
                        </label>
                        <div style={{ position: "relative" }}>
                          <input
                            type={showStaffPassword ? "text" : "password"}
                            placeholder="Create password"
                            value={newStaffForm.password}
                            onChange={(e) => setNewStaffForm((prev) => ({ ...prev, password: e.target.value }))}
                            className="sports-form-input"
                            style={{ height: 42, paddingRight: 40, borderRadius: 8, border: "1px solid #CBD5E1", fontSize: "0.85rem", width: "100%" }}
                          />
                          <button
                            type="button"
                            onClick={() => setShowStaffPassword((prev) => !prev)}
                            style={{
                              position: "absolute",
                              right: 12,
                              top: "50%",
                              transform: "translateY(-50%)",
                              background: "none",
                              border: "none",
                              color: "#64748B",
                              cursor: "pointer",
                              padding: 0,
                            }}
                          >
                            {showStaffPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Below Split: Specialization and Experience (TRAINER ONLY) */}
                {newStaffForm.role === "Trainer" && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 20 }}>
                    <div>
                      <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0F172A", display: "block", marginBottom: 6 }}>
                        Specialization <span style={{ color: "#EF4444" }}>*</span>
                      </label>
                      <select
                        value={newStaffForm.specialization}
                        onChange={(e) => setNewStaffForm((prev) => ({ ...prev, specialization: e.target.value }))}
                        className="sports-form-input"
                        style={{ height: 42, borderRadius: 8, border: "1px solid #CBD5E1", fontSize: "0.85rem", width: "100%" }}
                      >
                        <option value="">Select specialization</option>
                        <option value="Badminton">Badminton</option>
                        <option value="Cricket">Cricket</option>
                        <option value="Football">Football</option>
                        <option value="Tennis">Tennis</option>
                        <option value="Basketball">Basketball</option>
                        <option value="Swimming">Swimming</option>
                        <option value="Strength & Conditioning">Strength & Conditioning</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0F172A", display: "block", marginBottom: 6 }}>
                        Experience <span style={{ color: "#EF4444" }}>*</span>
                      </label>
                      <select
                        value={newStaffForm.experience}
                        onChange={(e) => setNewStaffForm((prev) => ({ ...prev, experience: e.target.value }))}
                        className="sports-form-input"
                        style={{ height: 42, borderRadius: 8, border: "1px solid #CBD5E1", fontSize: "0.85rem", width: "100%" }}
                      >
                        <option value="">Select experience</option>
                        <option value="1 Year">1 Year</option>
                        <option value="2 Years">2 Years</option>
                        <option value="3 Years">3 Years</option>
                        <option value="4 Years">4 Years</option>
                        <option value="5+ Years">5+ Years</option>
                        <option value="8+ Years">8+ Years</option>
                        <option value="10+ Years">10+ Years</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Status Toggle Row */}
                <div style={{ marginTop: 22 }}>
                  <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0F172A", marginBottom: 8 }}>
                    Status
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <button
                      type="button"
                      onClick={() =>
                        setNewStaffForm((prev) => ({
                          ...prev,
                          status: prev.status === "Active" ? "Inactive" : "Active",
                        }))
                      }
                      style={{
                        width: 44,
                        height: 24,
                        borderRadius: 12,
                        background: newStaffForm.status === "Active" ? "#10B981" : "#CBD5E1",
                        position: "relative",
                        cursor: "pointer",
                        border: "none",
                        transition: "background 0.2s ease",
                      }}
                    >
                      <div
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
                    <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#0F172A" }}>
                      {newStaffForm.status}
                    </span>
                  </div>
                </div>

                {/* Action Buttons: Cancel & + Add Staff */}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 28, paddingTop: 18, borderTop: "1px solid #F1F5F9" }}>
                  <button
                    type="button"
                    onClick={() => setActiveTab("staff")}
                    style={{
                      background: "#FFFFFF",
                      border: "1px solid #CBD5E1",
                      color: "#0F172A",
                      padding: "10px 24px",
                      borderRadius: 8,
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateStaffSubmit}
                    style={{
                      background: "#10B981",
                      border: "none",
                      color: "#FFFFFF",
                      padding: "10px 24px",
                      borderRadius: 8,
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      boxShadow: "0 4px 12px rgba(16, 185, 129, 0.25)",
                      transition: "all 0.15s ease",
                    }}
                  >
                    + Add Staff
                  </button>
                </div>
              </div>
            </div>
          )}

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
                    <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155" }}>Current Password</label>
                    <input
                      type="password"
                      required
                      className="sports-form-input"
                      placeholder="Enter current password"
                      value={passwordForm.currentPassword || ""}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155" }}>New Password</label>
                    <input
                      type="password"
                      required
                      className="sports-form-input"
                      placeholder="Enter new password (min 6 characters)"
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
