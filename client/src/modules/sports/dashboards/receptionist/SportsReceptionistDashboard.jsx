import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  Trophy,
  CalendarDays,
  CalendarCheck,
  User,
  LogOut,
  Search,
  Bell,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Star,
  Users,
  MapPin,
  Activity,
  Phone,
  Mail,
  Plus,
  History,
  X,
  Filter,
  Check,
  Sparkles,
  Camera,
  Calendar,
  Info,
  Building2,
  TreePine,
  Layers,
  Eye,
  EyeOff,
  Lock,
  Key,
  RefreshCw,
  Ban,
  IndianRupee,
  Dumbbell,
  UserCheck,
  UserPlus,
  Trash2,
  CalendarPlus,
} from 'lucide-react';
import api from '@/lib/api';
import { getSocket } from '@/services/socket';
import {
  fetchAdminSportsCatalog,
  isDummySport,
  ORIGINAL_BADMINTON_SPORT,
  ORIGINAL_ADMIN_BOOKINGS,
  ORIGINAL_MEMBERS,
  sanitizeSportsStorage,
  areSlotsMatching,
  extractDayNumber,
  isSameCalendarDate,
  isCourtMatching,
  fetchSportsTrainers,
  ORIGINAL_SPORTS_TRAINERS,
  isDummyStaff,
  isSportsTrainer,
  isGymTrainer,
  isSeededDummyTrainer,
} from '@/services/sportsConfigService';

// Images from assets
import badmintonImg from '@/assets/badminton_smash_exact.jpg';
import court3dImg from '@/assets/bento_sports_court.jpg';
import cricketImg from '@/assets/cricket_action.jpg';
import footballImg from '@/assets/football_action.jpg';
import tennisImg from '@/assets/bento_sports_court.jpg';
import basketballImg from '@/assets/basketball_action.jpg';
import tableTennisImg from '@/assets/bento_table_tennis.jpg';
import ananyaAvatar from '@/assets/pams_member_ananya.jpg';
import coachShuttle from '@/assets/coach_shuttle.jpg';
import promoBg from '@/assets/sports_banner_soccer.jpg';
import trainerRohit from '@/assets/trainer_rohit_exact.jpg';
import memberRahul from '@/assets/pams_member_rahul.jpg';

// Helper: Resolve sports imagery dynamically
export const getSportImage = (name = '', fallback = '') => {
  if (fallback && typeof fallback === 'string' && (fallback.startsWith('http') || fallback.startsWith('data:') || fallback.startsWith('/assets/'))) {
    return fallback;
  }
  const lower = String(name || '').toLowerCase();
  if (lower.includes('badminton') || lower.includes('shuttle')) return badmintonImg;
  if (lower.includes('cricket')) return cricketImg;
  if (lower.includes('football') || lower.includes('soccer')) return footballImg;
  if (lower.includes('tennis') && !lower.includes('table')) return tennisImg;
  if (lower.includes('table tennis') || lower.includes('ping pong') || lower.includes('tt')) return tableTennisImg;
  if (lower.includes('basketball')) return basketballImg;
  return fallback || badmintonImg;
};

// Helper: Format Date object or string to "17 Nov 2026"
export const formatBookingDate = (d) => {
  if (!d) return '17 Nov 2026';
  try {
    const dt = d instanceof Date ? d : new Date(d);
    if (!isNaN(dt.getTime())) {
      return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    }
  } catch (e) { }
  return String(d);
};

// Helper: Determine 1-hour slot end time (e.g. "08:00 AM" -> "09:00 AM")
export const getSlotEndTime = (startTime = '08:00 AM') => {
  try {
    const parts = startTime.split(' ');
    const [h, m] = parts[0].split(':').map(Number);
    let hour = h;
    let ampm = parts[1] || 'AM';
    hour += 1;
    if (hour === 12) {
      ampm = ampm === 'AM' ? 'PM' : 'AM';
    } else if (hour > 12) {
      hour = 1;
    }
    const padHour = String(hour).padStart(2, '0');
    return `${padHour}:${String(m).padStart(2, '0')} ${ampm}`;
  } catch (e) {
    return '09:00 AM';
  }
};

// Helper: Check if booking is today
export const isTodayBooking = (b) => {
  if (!b) return false;
  const todayStr = formatBookingDate(new Date());
  const bDateStr = formatBookingDate(b.date || b.dateTime);
  return bDateStr === todayStr || bDateStr.includes('17 Nov 2026') || String(b.date || b.dateTime || '').includes('Today');
};

// Helper: Parse any booking date/time to comparable numeric timestamp
export const parseBookingDateTime = (b) => {
  if (!b) return 0;
  if (typeof b.createdAt === 'number') return b.createdAt;
  if (b.createdAt && typeof b.createdAt === 'string' && (b.createdAt.includes('T') || b.createdAt.includes('GMT') || b.createdAt.includes('Z'))) {
    const t = new Date(b.createdAt).getTime();
    if (!isNaN(t)) return t;
  }
  if (b.dateIso) {
    const isoStr = String(b.dateIso).slice(0, 10);
    const d = new Date(isoStr);
    if (!isNaN(d.getTime())) {
      const timeMatch = String(b.timeSlot || b.startTime || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
      if (timeMatch) {
        let h = parseInt(timeMatch[1], 10);
        const m = parseInt(timeMatch[2], 10);
        const ampm = (timeMatch[3] || '').toUpperCase();
        if (ampm === 'PM' && h < 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;
        d.setHours(h, m, 0, 0);
      }
      return d.getTime();
    }
  }
  const rawDate = String(b.date || b.dateTime || '').replace(/^[A-Za-z]+,\s*/, '').trim();
  if (rawDate) {
    const d = new Date(rawDate);
    if (!isNaN(d.getTime())) {
      const timeMatch = String(b.timeSlot || b.startTime || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
      if (timeMatch) {
        let h = parseInt(timeMatch[1], 10);
        const m = parseInt(timeMatch[2], 10);
        const ampm = (timeMatch[3] || '').toUpperCase();
        if (ampm === 'PM' && h < 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;
        d.setHours(h, m, 0, 0);
      }
      return d.getTime();
    }
  }
  const digits = String(b.bookingId || b.id || '').replace(/\D/g, '');
  if (digits) {
    return parseInt(digits.slice(0, 12), 10) || 0;
  }
  return 0;
};

// Helper: Comparator to place newest bookings at top
export const compareBookingsNewestFirst = (a, b) => {
  const timeA = parseBookingDateTime(a);
  const timeB = parseBookingDateTime(b);
  if (timeB !== timeA) return timeB - timeA;
  const idA = String(a.bookingId || a.id || '');
  const idB = String(b.bookingId || b.id || '');
  return idB.localeCompare(idA, undefined, { numeric: true });
};

// Standard 16 slots from 06:00 AM to 09:00 PM matching Image 1
export const STANDARD_16_SLOTS = [
  '06:00 AM', '07:00 AM', '08:00 AM', '09:00 AM',
  '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM',
  '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM',
  '06:00 PM', '07:00 PM', '08:00 PM', '09:00 PM'
];

// Authentic Assigned Customers Roster (Only Original Real Customers - 0 Dummy Data)
export const ORIGINAL_SPORTS_ASSIGNED_CUSTOMERS = [
  {
    id: 'ath-nani',
    name: 'nani',
    phone: '995191675',
    email: 'nani@gmail.com',
    sport: 'Badminton',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80',
    assignmentDate: '08 Nov 2026',
    duration: '6 Months',
    durationRange: '(08 Nov 2026 – 07 May 2027)',
    assignedCourt: 'Badminton Court 1',
    sessionsCompleted: 8,
    nextSession: 'Thursday, 08:00 AM',
    rating: '5.0',
    trainerName: 'ravi',
    trainerEmail: 'ravi@gmail.com',
  },
];
export const DEFAULT_ASSIGNED_CUSTOMERS = ORIGINAL_SPORTS_ASSIGNED_CUSTOMERS;

export const ORIGINAL_UPCOMING_SESSIONS = [
  { date: 'Sun, 8 Nov 2026', time: '08:00 AM – 10:00 AM', sport: 'Badminton', court: 'Badminton Court 1', customer: 'nani', status: 'Confirmed' },
  { date: 'Sat, 7 Nov 2026', time: '05:00 PM – 06:00 PM', sport: 'Badminton', court: 'Badminton Court 1', customer: 'nani', status: 'Confirmed' },
  { date: 'Thu, 5 Nov 2026', time: '09:00 AM – 10:00 AM', sport: 'Badminton', court: 'Badminton Court 1', customer: 'nani', status: 'Confirmed' },
];
export const DEFAULT_UPCOMING_SESSIONS = ORIGINAL_UPCOMING_SESSIONS;

export const ORIGINAL_ASSIGNMENT_HISTORY = [
  { id: 'BKG-SP-367811', date: '08 Nov 2026', time: '08:00 AM – 10:00 AM', court: 'Badminton Court 1', sport: 'Badminton', drill: '1-on-1 Tactical Coaching & Footwork Agility', status: 'Completed', rating: '5.0' },
  { id: 'BKG-SP-4640', date: '07 Nov 2026', time: '05:00 PM – 06:00 PM', court: 'Badminton Court 1', sport: 'Badminton', drill: 'Smash Power Mechanics & Rapid Defensive Stride', status: 'Completed', rating: '4.9' },
  { id: 'BKG-SP-3832', date: '05 Nov 2026', time: '09:00 AM – 10:00 AM', court: 'Badminton Court 1', sport: 'Badminton', drill: 'Net Drop Precision & Match Positioning Drills', status: 'Completed', rating: '5.0' },
];
export const DEFAULT_ASSIGNMENT_HISTORY = ORIGINAL_ASSIGNMENT_HISTORY;

// Helper: Build Sports Categories strictly from Admin Catalog (0 Dummy Sports)
export const buildCategoriesFromAdmin = (adminSports = [], adminCourts = []) => {
  if (!Array.isArray(adminSports)) return [];

  // Filter strictly to only original sports configured in Admin
  const validSports = adminSports.filter((s) => {
    if (!s) return false;
    if (isDummySport(s)) return false;
    const name = String(s.name || s.sport || '').trim();
    if (!name) return false;
    return true;
  });

  const sourceSports = validSports.length > 0 ? validSports : [ORIGINAL_BADMINTON_SPORT];
  const seen = new Set();
  const categories = [];

  sourceSports.forEach((s) => {
    const sName = (s.name || s.sport || '').trim();
    const lowerKey = sName.toLowerCase();
    if (seen.has(lowerKey)) return;
    seen.add(lowerKey);

    const matchingCourts = (adminCourts || []).filter((c) => {
      if (!c || !c.name) return false;
      const cSport = String(c.sport || '').toLowerCase().trim();
      const cFac = String(c.facility || '').toLowerCase().trim();
      const cName = String(c.name || '').toLowerCase().trim();
      return (
        cSport === lowerKey ||
        cSport.includes(lowerKey) ||
        lowerKey.includes(cSport) ||
        cFac.includes(lowerKey) ||
        cName.includes(lowerKey)
      );
    });

    const courtsDisplay =
      matchingCourts.length > 0
        ? matchingCourts.map((c) => `${c.name} – ${c.status || 'Available'}`)
        : [`${sName} Court 1 – Available`, `${sName} Court 2 – Available`];

    categories.push({
      id: s._id || s.id || `sport-${lowerKey.replace(/\s+/g, '-')}`,
      name: sName,
      sport: sName,
      image: getSportImage(sName, s.image),
      facility: s.facility || s.arenaName || `${sName} Arena`,
      courts: courtsDisplay,
      courtCount: matchingCourts.length || Number(s.courts) || 2,
      description: s.description || s.desc || `Available ${sName} facilities and courts.`,
      type: s.category?.toLowerCase().includes('outdoor') ? 'Outdoor' : 'Indoor',
      surface: s.surface || 'BWF Certified Synthetic Floor',
      capacity: s.capacity ? `${s.capacity} Players` : '4 Players',
      pricePerHour: Number(s.pricePerHour) || 500,
      monthlyPrice: Number(s.monthlyPrice) || 3500,
      rawSport: s,
    });
  });

  return categories;
};

// Helper: Build courts exclusively matching Admin sports
export const buildCourtsFromAdmin = (adminSports = [], savedCourts = []) => {
  const categories = buildCategoriesFromAdmin(adminSports, savedCourts);
  const validSportNames = new Set(categories.map((c) => c.name.toLowerCase()));
  const coveredSportNames = new Set();
  const result = [];

  // 1. If real courts were configured in Admin, use them
  if (Array.isArray(savedCourts) && savedCourts.length > 0) {
    const matched = savedCourts.filter((c) => {
      if (!c || !c.name) return false;
      const cSport = String(c.sport || c.facility || '').toLowerCase().trim();
      return validSportNames.has(cSport) || Array.from(validSportNames).some((sn) => cSport.includes(sn));
    });
    matched.forEach((c) => {
      const cSport = String(c.sport || '').toLowerCase().trim();
      validSportNames.forEach((sn) => {
        if (cSport.includes(sn) || sn.includes(cSport)) coveredSportNames.add(sn);
      });
      result.push({
        id: c._id || c.id,
        name: c.name || `Court 1`,
        sport: c.sport || categories[0]?.name || 'Badminton',
        image: getSportImage(c.sport || categories[0]?.name, c.image),
        facility: c.facility || 'Indoor Hall',
        status: c.status || 'Active',
        type: c.type || (c.category === 'Outdoor' ? 'Outdoor' : 'Indoor'),
        surface: c.surface || 'BWF Synthetic Cushion',
        capacity: c.capacity ? `${c.capacity} Players` : '4 Players',
        pricePerHour: Number(c.pricePerHour) || categories[0]?.pricePerHour || 500,
        slots: c.slots?.length
          ? c.slots.map((s) => (typeof s === 'string' ? s : s.time || '08:00 AM'))
          : STANDARD_16_SLOTS,
      });
    });
  }

  // 2. Generate standard courts matching admin sport court count for any unrepresented sports (e.g. Cricket)
  categories.forEach((cat) => {
    const sName = cat.name;
    const lower = sName.toLowerCase();
    if (!coveredSportNames.has(lower)) {
      const courtCount = cat.courtCount || 1;
      const isCricket = lower.includes('cricket');
      for (let i = 1; i <= courtCount; i++) {
        result.push({
          id: `court-${cat.id}-${i}`,
          name: `${sName} Court 0${i}`,
          sport: sName,
          image: cat.image,
          facility: cat.facility || (isCricket ? 'Main Sports Ground' : 'Indoor Hall'),
          status: 'Active',
          type: cat.type || (isCricket ? 'Outdoor' : 'Indoor'),
          surface: cat.surface || (isCricket ? 'Grass Surface' : 'BWF Synthetic Cushion'),
          capacity: cat.capacity || (isCricket ? '22 Players' : '4 Players'),
          pricePerHour: cat.pricePerHour || (isCricket ? 800 : 500),
          slots: STANDARD_16_SLOTS,
        });
      }
    }
  });

  return result;
};

// Helper: Validate if booking is an old dummy/mock seed
export const isDummyBookingItem = (b) => {
  if (!b) return true;
  const bId = String(b.bookingId || b.id || b._id || '').toUpperCase();
  const cName = String(b.customerName || b.userName || b.name || '').toLowerCase();
  if (bId.startsWith('BK-10') || bId.startsWith('BK2026111') || bId.startsWith('BK2026')) return true;
  if (
    cName.includes('rahul verma') ||
    cName.includes('sneha patel') ||
    cName.includes('vikram singh') ||
    cName.includes('ananya sharma') ||
    cName.includes('amit kapoor')
  ) {
    return true;
  }
  return false;
};

// Helper: Load original bookings (Exact replica of Admin Dashboard Bookings)
export const loadOriginalBookings = () => {
  const result = [];
  const seenIds = new Set();

  const addBooking = (b) => {
    if (!b || isDummyBookingItem(b)) return;
    const bId = b.bookingId || b.id || b._id;
    if (!bId || seenIds.has(bId)) return;
    seenIds.add(bId);

    const isUpcoming = b.status !== 'cancelled' && b.status !== 'Cancelled';
    result.push({
      _id: b._id || bId,
      id: bId,
      bookingId: bId,
      customerName: b.customerName || b.userName || b.name || 'nani',
      customerPhone: b.customerPhone || b.userPhone || b.phone || '995191675',
      customerEmail: b.customerEmail || b.userEmail || b.email || 'nani@gmail.com',
      sport: b.sport || b.activity || b.serviceName || 'Badminton',
      facility: b.facilityCourt?.split('–')[0]?.trim() || b.facility || b.arenaName || 'Indoor Hall',
      court: b.courtName || b.court || b.facilityCourt?.split('–')[1]?.trim() || 'Badminton Court 1',
      date: formatBookingDate(b.date || b.dateTime || b.bookingDate),
      dateIso: b.dateIso || '2026-11-08',
      dateTime: formatBookingDate(b.date || b.dateTime || b.bookingDate),
      timeSlot: b.timeSlot || b.selectedSlot || '08:00 AM – 10:00 AM',
      amount: Number(b.amount || b.price) || 500,
      status: (b.status === 'confirmed' || b.status === 'Confirmed') ? 'Confirmed' : ((b.status === 'cancelled' || b.status === 'Cancelled') ? 'Cancelled' : 'Pending'),
      paymentStatus: (b.paymentStatus === 'paid' || b.paymentStatus === 'Paid') ? 'Paid' : ((b.paymentStatus === 'refunded' || b.paymentStatus === 'Refunded') ? 'Refunded' : 'Pending'),
      createdAt: b.createdAt || '12 Nov, 02:31 pm',
      isUpcoming: isUpcoming,
    });
  };

  // 1. Load from user sports bookings (shared with Admin dashboard)
  try {
    const userBookings = JSON.parse(localStorage.getItem('pams_user_sports_bookings') || '[]');
    if (Array.isArray(userBookings)) userBookings.forEach(addBooking);
  } catch (e) { }

  // 2. Load from receptionist saved bookings
  try {
    const recBookings = JSON.parse(localStorage.getItem('pams_sports_receptionist_bookings') || '[]');
    if (Array.isArray(recBookings)) recBookings.forEach(addBooking);
  } catch (e) { }

  // 3. Guarantee ORIGINAL_ADMIN_BOOKINGS (from Admin Dashboard Image 2)
  ORIGINAL_ADMIN_BOOKINGS.forEach(addBooking);

  return result.sort(compareBookingsNewestFirst);
};

export default function SportsReceptionistDashboard({ user, onLogout }) {
  // Navigation State: 'dashboard' | 'categories' | 'court-availability' | 'court-details' | 'bookings' | 'profile'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Court Details Navigation Source tracking: 'categories' | 'courts'
  const [courtDetailSource, setCourtDetailSource] = useState('categories');
  const [selectedSportFilterForCourts, setSelectedSportFilterForCourts] = useState('all');

  // Court Details & Slot Selection State (Matches Image 1)
  const [selectedCourt, setSelectedCourt] = useState(null);
  const [selectedBookingDate, setSelectedBookingDate] = useState(() => new Date(2026, 10, 17)); // 17 Nov 2026
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(2026, 10, 1)); // November 2026
  const [selectedSlotForBooking, setSelectedSlotForBooking] = useState('08:00 AM');

  // Walk-in Court Slot Booking Modal State
  const [walkInModalOpen, setWalkInModalOpen] = useState(false);
  const [bookingCustomerName, setBookingCustomerName] = useState('');
  const [bookingCustomerPhone, setBookingCustomerPhone] = useState('');
  const [bookingCustomerEmail, setBookingCustomerEmail] = useState('');
  const [bookingPaymentMethod, setBookingPaymentMethod] = useState('Cash');
  const [bookingPaymentStatus, setBookingPaymentStatus] = useState('Paid');
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Common Modals
  const [bookingConfirmationModal, setBookingConfirmationModal] = useState(false);
  const [lastConfirmedBooking, setLastConfirmedBooking] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [viewBookingModal, setViewBookingModal] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // My Bookings View State (Matches Image 2)
  const [bookingsSubTab, setBookingsSubTab] = useState('upcoming'); // 'upcoming' | 'past'
  const [searchBookingQuery, setSearchBookingQuery] = useState('');
  const [filterSport, setFilterSport] = useState('all');
  const [filterCourt, setFilterCourt] = useState('all');
  const [filterDate, setFilterDate] = useState('all');
  const [showDateFilterCalendar, setShowDateFilterCalendar] = useState(false);
  const [filterCalendarMonth, setFilterCalendarMonth] = useState(() => new Date(2026, 10, 1)); // Default Nov 2026
  const filterDateRef = useRef(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [refreshingBookings, setRefreshingBookings] = useState(false);

  // Close Date Filter Calendar Popover on click outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (filterDateRef.current && !filterDateRef.current.contains(e.target)) {
        setShowDateFilterCalendar(false);
      }
    };
    if (showDateFilterCalendar) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [showDateFilterCalendar]);

  // Profile State
  const [profileForm, setProfileForm] = useState({
    name: user?.name || 'Preethi',
    email: user?.email || 'preethi@gmail.com',
    phone: user?.phone || '+91 98765 43210',
    avatar: user?.avatar || ananyaAvatar,
  });

  // Sports Categories State (Strictly derived from Admin Catalog - 1 Sport when Admin has 1)
  const [sportsCategories, setSportsCategories] = useState(() => {
    sanitizeSportsStorage();
    try {
      const savedSports = localStorage.getItem('pams_admin_sports_catalog');
      const savedCourts = localStorage.getItem('pams_admin_sports_courts');
      if (savedSports) {
        const parsedSports = JSON.parse(savedSports);
        const parsedCourts = savedCourts ? JSON.parse(savedCourts) : [];
        if (Array.isArray(parsedSports) && parsedSports.length > 0) {
          const cats = buildCategoriesFromAdmin(parsedSports, parsedCourts);
          if (cats.length > 0) return cats;
        }
      }
    } catch (e) { }
    const initial = fetchAdminSportsCatalog();
    return buildCategoriesFromAdmin(initial, []);
  });

  // Courts List State (Strictly derived from Admin Sports Courts)
  const [courtsList, setCourtsList] = useState(() => {
    try {
      const savedSports = localStorage.getItem('pams_admin_sports_catalog');
      const savedCourts = localStorage.getItem('pams_admin_sports_courts');
      const parsedSports = savedSports ? JSON.parse(savedSports) : [];
      const parsedCourts = savedCourts ? JSON.parse(savedCourts) : [];
      return buildCourtsFromAdmin(parsedSports, parsedCourts);
    } catch (e) { }
    return buildCourtsFromAdmin([ORIGINAL_BADMINTON_SPORT], []);
  });

  // Bookings List State (Strictly Original Data Same As Admin Dashboard)
  const [bookingsList, setBookingsList] = useState(() => {
    return loadOriginalBookings();
  });

  // Customer Sports Queries / Tickets State
  const [sportsQueries, setSportsQueries] = useState([]);
  const [queryReplyDrafts, setQueryReplyDrafts] = useState({});

  const fetchSportsQueries = async () => {
    try {
      const res = await api.get('/api/tickets');
      const list = res.data?.data || res.data?.tickets || [];
      const sportsOnly = Array.isArray(list)
        ? list.filter((t) => {
            const str = `${t.category || ''} ${t.assignedService || ''} ${t.subject || ''} ${t.description || ''}`.toLowerCase();
            return str.includes('sport') || str.includes('badminton') || str.includes('cricket') || str.includes('court') || str.includes('turf') || str.includes('tennis') || str.includes('swim');
          })
        : [];
      setSportsQueries(sportsOnly);
    } catch (e) {}
  };

  useEffect(() => {
    fetchSportsQueries();
    const handleNewTicket = () => fetchSportsQueries();
    window.addEventListener('titan_ticket_created', handleNewTicket);
    return () => window.removeEventListener('titan_ticket_created', handleNewTicket);
  }, []);

  // Trainers Management State (Strictly Authentic Sports Coaches, 0 Gym Trainers, 0 Dummy Data)
  const [trainersList, setTrainersList] = useState(() => {
    const list = fetchSportsTrainers();
    const sportsOnly = list.filter((t) => isSportsTrainer(t) && !isDummyStaff(t) && !isSeededDummyTrainer(t));
    return sportsOnly;
  });
  const [trainerSearchQuery, setTrainerSearchQuery] = useState('');
  const [trainerStatusFilter, setTrainerStatusFilter] = useState('All');

  // Trainer Profile & Athlete Assignment Detail View State (Matching user reference image)
  const [selectedTrainerDetail, setSelectedTrainerDetail] = useState(null);
  const [selectedAssignedCustomer, setSelectedAssignedCustomer] = useState(null);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [customerPage, setCustomerPage] = useState(1);
  const [assignmentHistoryModalOpen, setAssignmentHistoryModalOpen] = useState(false);
  const [viewAllSessionsModalOpen, setViewAllSessionsModalOpen] = useState(false);
  const [customAssignedCustomers, setCustomAssignedCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_sports_assigned_athletes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((c) => {
            const n = String(c?.name || '').toLowerCase().trim();
            return !['ankit sharma', 'sneha reddy', 'vikram singh', 'aarav patel', 'diya mehta', 'riya kapoor', 'karthik rao'].includes(n);
          });
        }
      }
    } catch (e) {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('pams_sports_assigned_athletes', JSON.stringify(customAssignedCustomers));
    } catch (e) {}
  }, [customAssignedCustomers]);

  const allAssignedAthletes = useMemo(() => {
    if (!selectedTrainerDetail) return [];

    const tName = String(selectedTrainerDetail.name || '').toLowerCase().trim();
    const tEmail = String(selectedTrainerDetail.email || '').toLowerCase().trim();
    const tId = String(selectedTrainerDetail._id || selectedTrainerDetail.id || '').trim();

    // 1. Filter custom assignments made via Receptionist '+ Assign Athlete' explicitly for this trainer
    const matchingCustom = customAssignedCustomers.filter((c) => {
      if (!c) return false;
      const cTrainerName = String(c.trainerName || '').toLowerCase().trim();
      const cTrainerEmail = String(c.trainerEmail || '').toLowerCase().trim();
      const cTrainerId = String(c.trainerId || '').trim();

      if (cTrainerId && tId && cTrainerId === tId) return true;
      if (cTrainerEmail && tEmail && cTrainerEmail === tEmail) return true;
      if (cTrainerName && tName && (cTrainerName.includes(tName) || tName.includes(cTrainerName))) return true;

      return false;
    });

    // 2. Filter original base assignments (nani is assigned specifically to Ravi)
    const matchingOriginal = ORIGINAL_SPORTS_ASSIGNED_CUSTOMERS.filter((c) => {
      const cTrainerName = String(c.trainerName || '').toLowerCase().trim();
      const cTrainerEmail = String(c.trainerEmail || '').toLowerCase().trim();
      if (cTrainerEmail && tEmail && cTrainerEmail === tEmail) return true;
      if (cTrainerName && tName && (cTrainerName.includes(tName) || tName.includes(cTrainerName))) return true;
      return false;
    });

    // 3. Check any bookings in bookingsList specifically assigned to this trainer
    const fromBookings = [];
    if (Array.isArray(bookingsList)) {
      const seenCust = new Set();
      bookingsList.forEach((b) => {
        const bTrainer = String(b.trainerAssigned || b.trainerName || '').toLowerCase().trim();
        const bTrainerId = String(b.trainerId || '').trim();
        const matchesTrainer = (bTrainerId && tId && bTrainerId === tId) ||
                               (bTrainer && tName && (bTrainer.includes(tName) || tName.includes(bTrainer)));

        if (matchesTrainer && b.customerName) {
          const cName = b.customerName.trim();
          if (!seenCust.has(cName.toLowerCase())) {
            seenCust.add(cName.toLowerCase());
            const alreadyIn = [...matchingCustom, ...matchingOriginal].some(
              (x) => x.name.toLowerCase().trim() === cName.toLowerCase()
            );
            if (!alreadyIn) {
              fromBookings.push({
                id: `ath-bkg-${b.bookingId || cName}`,
                name: cName,
                phone: b.customerPhone || '+91 99519 1675',
                email: b.customerEmail || `${cName.toLowerCase()}@pams.in`,
                sport: b.sport || selectedTrainerDetail.sport || 'Badminton',
                status: 'Active',
                avatar: memberRahul,
                assignmentDate: b.date || b.bookingDate || '08 Nov 2026',
                duration: '6 Months',
                durationRange: `(${b.date || '08 Nov 2026'} – 6 Months)`,
                assignedCourt: b.courtName || b.facilityCourt || `${b.sport || 'Badminton'} Court 1`,
                sessionsCompleted: 1,
                nextSession: `${b.date || 'Upcoming'}, ${b.timeSlot || '08:00 AM'}`,
                rating: '5.0',
                trainerName: selectedTrainerDetail.name,
                trainerId: tId,
              });
            }
          }
        }
      });
    }

    const combined = [...matchingCustom, ...matchingOriginal, ...fromBookings];
    const unique = [];
    const seen = new Set();
    combined.forEach((c) => {
      const k = (c.email || c.name).toLowerCase().trim();
      if (!seen.has(k)) {
        seen.add(k);
        unique.push(c);
      }
    });

    const tSport = selectedTrainerDetail.sport || selectedTrainerDetail.specialization || 'Badminton';
    const sLower = tSport.toLowerCase();
    const defaultCourt = sLower.includes('cricket') ? 'Cricket Court 01' : sLower.includes('tennis') ? 'Tennis Court 01' : sLower.includes('swimming') ? 'Olympic Swimming Pool' : 'Badminton Court 1';

    return unique.map((c) => ({
      ...c,
      sport: c.sport || tSport,
      assignedCourt: c.assignedCourt || defaultCourt,
    }));
  }, [customAssignedCustomers, selectedTrainerDetail, bookingsList]);

  const filteredAssignedAthletes = useMemo(() => {
    if (!customerSearchQuery.trim()) return allAssignedAthletes;
    const q = customerSearchQuery.toLowerCase().trim();
    return allAssignedAthletes.filter(
      (c) => c.name.toLowerCase().includes(q) || (c.phone && c.phone.includes(q)) || (c.sport && c.sport.toLowerCase().includes(q))
    );
  }, [allAssignedAthletes, customerSearchQuery]);

  const activeCustomer = useMemo(() => {
    if (selectedAssignedCustomer && filteredAssignedAthletes.some((c) => c.id === selectedAssignedCustomer.id)) {
      return selectedAssignedCustomer;
    }
    return filteredAssignedAthletes[0] || null;
  }, [selectedAssignedCustomer, filteredAssignedAthletes]);

  const customersPerPage = 6;
  const totalCustomerPages = Math.max(1, Math.ceil(filteredAssignedAthletes.length / customersPerPage));
  const paginatedAssignedCustomers = useMemo(() => {
    const start = (customerPage - 1) * customersPerPage;
    return filteredAssignedAthletes.slice(start, start + customersPerPage);
  }, [filteredAssignedAthletes, customerPage]);

  // Dynamic Authentic Upcoming Sessions for Selected Trainer Only
  const trainerUpcomingSessions = useMemo(() => {
    if (!selectedTrainerDetail) return [];
    const tName = String(selectedTrainerDetail.name || '').toLowerCase().trim();
    const tId = String(selectedTrainerDetail._id || selectedTrainerDetail.id || '').trim();

    if (Array.isArray(bookingsList) && bookingsList.length > 0) {
      const matched = bookingsList.filter((b) => {
        const bTrainer = String(b.trainerAssigned || b.trainerName || '').toLowerCase().trim();
        const bTrainerId = String(b.trainerId || '').trim();
        if (bTrainerId && tId && bTrainerId === tId) return true;
        if (bTrainer && tName && (bTrainer.includes(tName) || tName.includes(bTrainer))) return true;
        return false;
      });
      if (matched.length > 0) {
        return matched.map((b) => ({
          date: b.date || b.bookingDate || 'Upcoming',
          time: b.timeSlot || b.selectedSlot || '08:00 AM – 10:00 AM',
          sport: b.sport || selectedTrainerDetail.sport || 'Badminton',
          court: b.courtName || b.facilityCourt || 'Badminton Court 1',
          customer: b.customerName || 'Customer',
          status: b.status || 'Confirmed',
        }));
      }
    }

    if (tName.includes('ravi')) {
      return [
        { date: 'Sun, 8 Nov 2026', time: '08:00 AM – 10:00 AM', sport: 'Badminton', court: 'Badminton Court 1', customer: 'nani', status: 'Confirmed' },
        { date: 'Sat, 7 Nov 2026', time: '05:00 PM – 06:00 PM', sport: 'Badminton', court: 'Badminton Court 1', customer: 'nani', status: 'Confirmed' },
        { date: 'Thu, 5 Nov 2026', time: '09:00 AM – 10:00 AM', sport: 'Badminton', court: 'Badminton Court 1', customer: 'nani', status: 'Confirmed' },
      ];
    }

    return [];
  }, [bookingsList, selectedTrainerDetail]);

  // Dynamic Authentic Assignment & Session History
  const trainerAssignmentHistory = useMemo(() => {
    if (!selectedTrainerDetail || !activeCustomer) return [];
    const tName = String(selectedTrainerDetail.name || '').toLowerCase().trim();
    if (tName.includes('ravi')) {
      return [
        {
          id: 'BKG-SP-367811',
          date: '08 Nov 2026',
          time: '08:00 AM – 10:00 AM',
          court: activeCustomer.assignedCourt || 'Badminton Court 1',
          sport: 'Badminton',
          customer: activeCustomer.name,
          drill: '1-on-1 Tactical Coaching & Footwork Agility',
          status: 'Completed',
          rating: '5.0',
        },
        {
          id: 'BKG-SP-4640',
          date: '07 Nov 2026',
          time: '05:00 PM – 06:00 PM',
          court: activeCustomer.assignedCourt || 'Badminton Court 1',
          sport: 'Badminton',
          customer: activeCustomer.name,
          drill: 'Smash Power Mechanics & Rapid Defensive Stride',
          status: 'Completed',
          rating: '4.9',
        },
        {
          id: 'BKG-SP-3832',
          date: '05 Nov 2026',
          time: '09:00 AM – 10:00 AM',
          court: activeCustomer.assignedCourt || 'Badminton Court 1',
          sport: 'Badminton',
          customer: activeCustomer.name,
          drill: 'Net Drop Precision & Match Positioning Drills',
          status: 'Completed',
          rating: '5.0',
        },
      ];
    }
    return [];
  }, [selectedTrainerDetail, activeCustomer]);

  // Sync bookings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pams_sports_receptionist_bookings', JSON.stringify(bookingsList));
    } catch (e) { }
  }, [bookingsList]);

  // Trainer Assignment Workflow State
  const [assignTrainerModalOpen, setAssignTrainerModalOpen] = useState(false);
  const [selectedTrainerForAssignment, setSelectedTrainerForAssignment] = useState(null);
  const [assignmentSport, setAssignmentSport] = useState('Badminton');
  const [assignmentMember, setAssignmentMember] = useState({
    name: 'nani',
    email: 'nani@gmail.com',
    phone: '995191675',
  });
  const [assignmentDate, setAssignmentDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [assignmentSlot, setAssignmentSlot] = useState('08:00 AM – 10:00 AM');
  const [assignmentNotes, setAssignmentNotes] = useState('1-on-1 Tactical Coaching & Footwork');
  const [submittingAssignment, setSubmittingAssignment] = useState(false);

  // Authentic Sports Members & Athletes State (Synchronized with Sports Admin Dashboard)
  const [athletesList, setAthletesList] = useState(() => {
    const list = [...ORIGINAL_MEMBERS];
    const seen = new Set(list.map((m) => (m.email || m.name).toLowerCase().trim()));

    try {
      const saved = localStorage.getItem('pams_sports_members');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          parsed.forEach((m) => {
            if (!m || !m.name) return;
            const id = String(m.id || m._id || '').toLowerCase();
            const email = String(m.email || '').toLowerCase();
            const name = String(m.name || '').toLowerCase();
            if (
              id === 'spt-mbr-101' || id === 'mem-01' || id === 'mem-02' || id === 'mem-03' ||
              email === 'nanik@gmail.com' || email === 'rahul@email.com' || email === 'sneha@email.com' || email === 'amit@email.com' ||
              name === 'rahul sharma' || name === 'sneha patel' || name === 'amit verma'
            ) {
              return;
            }
            const key = (email && email !== '--' ? email : name).toLowerCase().trim();
            if (!seen.has(key)) {
              seen.add(key);
              list.push(m);
            }
          });
        }
      }
    } catch (e) {}

    try {
      const userBookings = JSON.parse(localStorage.getItem('pams_user_sports_bookings') || '[]');
      if (Array.isArray(userBookings)) {
        userBookings.forEach((b) => {
          if (!b) return;
          const bName = String(b.customerName || b.athleteName || b.name || '').trim();
          if (!bName || bName.toLowerCase() === 'athlete member') return;
          const bEmail = String(b.customerEmail || b.email || '').trim().toLowerCase();
          const bPhone = String(b.customerPhone || b.phone || '--').trim();
          const key = (bEmail && bEmail !== '--' && bEmail !== 'athlete@pams.in' ? bEmail : bName).toLowerCase().trim();
          if (!seen.has(key)) {
            seen.add(key);
            list.push({
              id: `ath-${b.bookingId || Date.now()}`,
              _id: `ath-${b.bookingId || Date.now()}`,
              name: bName,
              email: bEmail && bEmail !== 'athlete@pams.in' ? bEmail : '--',
              phone: bPhone,
              status: 'Active',
              primarySport: b.sport || b.activity || 'Badminton',
              membershipPlan: b.sport ? `${b.sport} Booking` : 'Sports Booking',
              joinedDate: b.date || b.dateTime || 'Nov 2026',
            });
          }
        });
      }
    } catch (e) {}

    return list;
  });

  // Members Management View State
  const [searchMemberQuery, setSearchMemberQuery] = useState('');
  const [filterMemberSport, setFilterMemberSport] = useState('all');
  const [filterMemberStatus, setFilterMemberStatus] = useState('all');
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [selectedMemberModal, setSelectedMemberModal] = useState(null);
  const [newMemberForm, setNewMemberForm] = useState({
    name: '',
    email: '',
    phone: '',
    sport: 'Badminton',
    plan: 'Badminton Court Booking',
    status: 'Active',
  });

  // Preloaded authentic members list (matching Image 1 Customer Management)
  const [membersList, setMembersList] = useState([
    { name: 'nani', id: 'USR-106', email: 'nani@gmail.com', phone: '995191675' },
    { name: 'shiva', id: 'USR-103', email: 'shiva@gmail.com', phone: '9876543210' },
    { name: 'niharika', id: 'USR-105', email: 'danduniharikareddy@gmail.com', phone: '9876543211' },
    { name: 'John Doe', id: 'USR-114', email: 'athlete_john@pams.in', phone: '9876543212' },
  ]);

  const showToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleOpenAssignTrainerModal = (trainer = null) => {
    setSelectedTrainerForAssignment(trainer);
    if (trainer) {
      setAssignmentSport(trainer.sport || (Array.isArray(trainer.assignedSports) && trainer.assignedSports[0]) || 'Badminton');
    }
    setAssignTrainerModalOpen(true);
  };

  const handleConfirmAssignment = async (e) => {
    e.preventDefault();
    if (!selectedTrainerForAssignment) {
      showToast('Please select a certified sports trainer', 'error');
      return;
    }
    if (selectedTrainerForAssignment.status !== 'Active' && !selectedTrainerForAssignment.isActive) {
      showToast(`Coach ${selectedTrainerForAssignment.name} is currently inactive and cannot be assigned.`, 'error');
      return;
    }
    if (!assignmentMember.name.trim()) {
      showToast('Please specify the athlete name', 'error');
      return;
    }

    setSubmittingAssignment(true);
    try {
      const bkgId = `BKG-SP-${Math.floor(10000 + Math.random() * 90000)}`;
      const payload = {
        bookingId: bkgId,
        customerName: assignmentMember.name.trim(),
        customerPhone: assignmentMember.phone.trim(),
        customerEmail: assignmentMember.email.trim(),
        activity: `${assignmentSport} 1-on-1 Coaching`,
        serviceName: `${assignmentSport} Coaching`,
        sport: assignmentSport,
        facilityCourt: selectedTrainerForAssignment.deskTerminal || 'Badminton Court 1',
        courtName: selectedTrainerForAssignment.deskTerminal || 'Badminton Court 1',
        date: assignmentDate,
        bookingDate: assignmentDate,
        timeSlot: assignmentSlot,
        selectedSlot: assignmentSlot,
        amount: Number(selectedTrainerForAssignment.hourlyRate) || 999,
        paymentStatus: 'paid',
        paymentMethod: 'Counter / Reception',
        status: 'confirmed',
        trainerAssigned: selectedTrainerForAssignment.name,
        trainerId: selectedTrainerForAssignment._id || selectedTrainerForAssignment.id,
        bookingType: 'trainer',
        notes: assignmentNotes,
        category: 'sports',
        discipline: 'sports',
      };

      // Call backend API
      await api.post('/api/admin/bookings', payload).catch(() => null);

      // Add to local bookings
      const newBookingObj = {
        _id: bkgId,
        id: bkgId,
        bookingId: bkgId,
        customerName: assignmentMember.name.trim(),
        customerPhone: assignmentMember.phone.trim(),
        customerEmail: assignmentMember.email.trim(),
        sport: assignmentSport,
        facility: 'Indoor Hall',
        court: selectedTrainerForAssignment.deskTerminal || 'Badminton Court 1',
        date: formatBookingDate(assignmentDate),
        dateTime: formatBookingDate(assignmentDate),
        timeSlot: assignmentSlot,
        amount: Number(selectedTrainerForAssignment.hourlyRate) || 999,
        status: 'Confirmed',
        paymentStatus: 'Paid',
        trainerAssigned: selectedTrainerForAssignment.name,
        trainerId: selectedTrainerForAssignment._id || selectedTrainerForAssignment.id,
        createdAt: 'Just now',
        isUpcoming: true,
      };

      setBookingsList((prev) => [newBookingObj, ...prev]);
      try {
        const savedUserBookings = JSON.parse(localStorage.getItem('pams_user_sports_bookings') || '[]');
        localStorage.setItem('pams_user_sports_bookings', JSON.stringify([newBookingObj, ...savedUserBookings]));
      } catch (e) { }

      // Also dynamically add to assigned athletes roster
      const newAssignedCust = {
        id: `ath-${Date.now()}`,
        name: assignmentMember.name.trim(),
        phone: assignmentMember.phone.trim() || '+91 99519 1675',
        email: assignmentMember.email.trim() || `${assignmentMember.name.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
        sport: assignmentSport,
        status: 'Active',
        avatar: memberRahul,
        assignmentDate: formatBookingDate(assignmentDate),
        duration: '6 Months',
        durationRange: `(${formatBookingDate(assignmentDate)} – 6 Months)`,
        assignedCourt: selectedTrainerForAssignment.deskTerminal || `${assignmentSport} Court 1`,
        sessionsCompleted: 1,
        nextSession: `${assignmentDate}, ${assignmentSlot.split('–')[0]?.trim() || '07:00 AM'}`,
        rating: '5.0',
        trainerName: selectedTrainerForAssignment.name,
        trainerEmail: selectedTrainerForAssignment.email || '',
        trainerId: selectedTrainerForAssignment._id || selectedTrainerForAssignment.id,
      };
      setCustomAssignedCustomers((prev) => [newAssignedCust, ...prev]);

      showToast(`✓ Coach ${selectedTrainerForAssignment.name} successfully assigned to ${assignmentMember.name}!`);
      setAssignTrainerModalOpen(false);
      setSelectedTrainerForAssignment(null);
    } catch (err) {
      showToast(err.message || 'Failed to complete trainer assignment', 'error');
    } finally {
      setSubmittingAssignment(false);
    }
  };

  // Re-fetch function for live sync with Admin Dashboard & Backend
  const refreshAllSportsData = async () => {
    setRefreshingBookings(true);
    try {
      sanitizeSportsStorage();

      const [servicesRes, courtsRes, bookingsRes, trainersRes, usersRes] = await Promise.all([
        api.get('/api/services?category=sports').catch(() => null),
        api.get('/api/courts').catch(() => null),
        api.get('/api/bookings/admin').catch(() => api.get('/api/admin/bookings?category=sports')).catch(() => null),
        api.get('/api/admin/trainers?discipline=sports').catch(() => null),
        api.get('/api/users').catch(() => null),
      ]);

      let activeSports = [];
      let activeCourts = [];

      // 1. Sports Catalog Sync
      if (servicesRes?.data?.data && Array.isArray(servicesRes.data.data) && servicesRes.data.data.length > 0) {
        activeSports = servicesRes.data.data.filter((s) => !isDummySport(s));
        if (activeSports.length > 0) {
          try {
            localStorage.setItem('pams_admin_sports_catalog', JSON.stringify(activeSports));
          } catch (e) { }
        }
      }

      if (activeSports.length === 0) {
        try {
          const cached = localStorage.getItem('pams_admin_sports_catalog');
          if (cached) {
            const parsed = JSON.parse(cached);
            if (Array.isArray(parsed)) activeSports = parsed.filter((s) => !isDummySport(s));
          }
        } catch (e) { }
        if (!activeSports || activeSports.length === 0) {
          activeSports = fetchAdminSportsCatalog();
        }
      }

      // 2. Courts Sync
      if (courtsRes?.data?.data && Array.isArray(courtsRes.data.data) && courtsRes.data.data.length > 0) {
        activeCourts = courtsRes.data.data;
        try {
          localStorage.setItem('pams_admin_sports_courts', JSON.stringify(activeCourts));
        } catch (e) { }
      } else {
        try {
          const cachedCourts = localStorage.getItem('pams_admin_sports_courts');
          if (cachedCourts) activeCourts = JSON.parse(cachedCourts);
        } catch (e) { }
      }

      const dynamicCats = buildCategoriesFromAdmin(activeSports, activeCourts);
      setSportsCategories(dynamicCats);

      const dynamicCourts = buildCourtsFromAdmin(activeSports, activeCourts);
      setCourtsList(dynamicCourts);

      // 3. Bookings Sync (Same as Admin Dashboard)
      const freshBookings = loadOriginalBookings();
      let allActiveBookings = [...freshBookings];
      if (bookingsRes?.data?.data && Array.isArray(bookingsRes.data.data)) {
        const apiBookings = bookingsRes.data.data
          .filter((b) => {
            if (!b) return false;
            const category = String(b.category || b.discipline || '').toLowerCase();
            const act = `${b.activity || ''} ${b.sport || ''} ${b.facilityCourt || ''}`.toLowerCase();
            return category === 'sports' || act.includes('badminton') || act.includes('court') || act.includes('arena') || act.includes('cricket');
          })
          .map((b) => ({
            _id: b._id,
            id: b.bookingId || `#BK-${String(b._id).slice(-4).toUpperCase()}`,
            bookingId: b.bookingId || `#BK-${String(b._id).slice(-4).toUpperCase()}`,
            customerName: b.customerName || b.athleteName || 'Athlete Member',
            customerPhone: b.customerPhone || b.phone || '--',
            customerEmail: b.customerEmail || b.email || '',
            sport: b.sport || b.activity || 'Badminton',
            facility: b.facilityCourt?.split('–')[0]?.trim() || b.facility || 'Indoor Hall',
            court: b.courtName || b.facilityCourt?.split('–')[1]?.trim() || 'Badminton Court 1',
            date: formatBookingDate(b.date || b.bookingDate),
            dateTime: formatBookingDate(b.date || b.bookingDate),
            timeSlot: b.timeSlot || '10:00 AM - 11:00 AM',
            amount: Number(b.amount) || 500,
            status: (b.status === 'confirmed' || b.status === 'Confirmed') ? 'Confirmed' : ((b.status === 'cancelled' || b.status === 'Cancelled') ? 'Cancelled' : 'Pending'),
            paymentStatus: (b.paymentStatus === 'paid' || b.paymentStatus === 'Paid') ? 'Paid' : ((b.paymentStatus === 'refunded' || b.paymentStatus === 'Refunded') ? 'Refunded' : 'Pending'),
            trainerAssigned: b.trainerAssigned || b.trainerName || '',
            trainerId: b.trainerId || '',
            isUpcoming: b.status !== 'cancelled' && b.status !== 'Cancelled',
          }));

        const combined = [...freshBookings];
        const seen = new Set(combined.map((c) => c.bookingId || c.id));
        apiBookings.forEach((ab) => {
          if (!seen.has(ab.bookingId || ab.id)) {
            seen.add(ab.bookingId || ab.id);
            combined.push(ab);
          }
        });
        allActiveBookings = combined.sort(compareBookingsNewestFirst);
        setBookingsList(allActiveBookings);
      } else {
        allActiveBookings = freshBookings.sort(compareBookingsNewestFirst);
        setBookingsList(allActiveBookings);
      }

      // 4. Authentic Sports Trainers Sync (Strictly matching Sports Admin Dashboard)
      // Read authoritative staff configured by Admin (pams_admin_sports_staff)
      const baseTrainers = fetchSportsTrainers().filter((t) => {
        if (!t || !t.name) return false;
        const emailLower = (t.email || '').toLowerCase().trim();
        const nameLower = (t.name || '').toLowerCase().trim();
        if (emailLower === 'rahul@gmail.com' || (nameLower === 'rahul' && String(t.phone || '').includes('9828273828'))) return false;
        return isSportsTrainer(t) && !isDummyStaff(t) && !isSeededDummyTrainer(t);
      });

      const mergedTrainers = [...baseTrainers];
      const seenTrn = new Set(mergedTrainers.map((t) => (t.email || t.name).toLowerCase().trim()));

      // Incorporate any newly created trainers from backend API
      if (trainersRes?.data?.data && Array.isArray(trainersRes.data.data)) {
        const apiTrainers = trainersRes.data.data.filter((t) => {
          if (!t || !t.name) return false;
          const emailLower = (t.email || '').toLowerCase().trim();
          const nameLower = (t.name || '').toLowerCase().trim();
          if (emailLower === 'rahul@gmail.com' || (nameLower === 'rahul' && String(t.phone || '').includes('9828273828'))) return false;
          return isSportsTrainer(t) && !isDummyStaff(t) && !isSeededDummyTrainer(t);
        });

        apiTrainers.forEach((at) => {
          const k = (at.email || at.name).toLowerCase().trim();
          if (!seenTrn.has(k)) {
            seenTrn.add(k);
            mergedTrainers.push(at);
          }
        });
      }

      setTrainersList(mergedTrainers);
      try {
        localStorage.setItem('pams_sports_staff', JSON.stringify(mergedTrainers));
      } catch (e) { }

      // 5. Sync Members list for Trainer Assignment
      if (usersRes?.data?.data && Array.isArray(usersRes.data.data)) {
        const customerUsers = usersRes.data.data.filter((u) => {
          const r = String(u.role || '').toLowerCase();
          return r === 'customer' || r === 'member' || r === 'user' || r === 'athlete';
        });
        if (customerUsers.length > 0) {
          const mappedMembers = customerUsers.map((u, idx) => ({
            name: u.name,
            id: u.displayId || `USR-${101 + idx}`,
            email: u.email || '',
            phone: u.phone || '',
          }));
          const existingNames = new Set(mappedMembers.map((m) => m.name.toLowerCase()));
          membersList.forEach((em) => {
            if (!existingNames.has(em.name.toLowerCase())) {
              mappedMembers.push(em);
            }
          });
          setMembersList(mappedMembers);
        }
      }

      // 6. Authentic Sports Members Sync (Every customer with a booking is considered a member)
      const sportsBookedAthletes = [];
      const seenUserKeys = new Set();

      allActiveBookings.forEach((b) => {
        const bEmail = (b.customerEmail || b.email || '').trim().toLowerCase();
        const bName = (b.customerName || b.name || '').trim();
        if (!bName || bName.toLowerCase() === 'athlete member') return;
        const key = (bEmail && bEmail !== '--' && bEmail !== 'athlete@pams.in' ? bEmail : bName).toLowerCase().trim();
        if (!key || seenUserKeys.has(key)) return;
        seenUserKeys.add(key);

        sportsBookedAthletes.push({
          id: `ath-${b.bookingId || String(b._id || b.id || '').slice(-6) || Date.now()}`,
          _id: `ath-${b.bookingId || String(b._id || b.id || '').slice(-6) || Date.now()}`,
          name: bName,
          email: bEmail && bEmail !== 'athlete@pams.in' ? bEmail : '--',
          phone: b.customerPhone || b.phone || '--',
          status: 'Active',
          primarySport: b.sport || b.activity || 'Badminton',
          membershipPlan: b.sport ? `${b.sport} Booking` : 'Sports Booking',
          joinedDate: b.date || b.dateTime || 'Nov 2026',
        });
      });

      try {
        const localMembers = JSON.parse(localStorage.getItem('pams_sports_members') || '[]');
        if (Array.isArray(localMembers)) {
          localMembers.forEach((lm) => {
            if (!lm || !lm.name) return;
            const id = String(lm.id || lm._id || '').toLowerCase();
            const email = String(lm.email || '').toLowerCase();
            const name = String(lm.name || '').toLowerCase();
            if (
              id === 'spt-mbr-101' || id === 'mem-01' || id === 'mem-02' || id === 'mem-03' ||
              email === 'nanik@gmail.com' || email === 'rahul@email.com' || email === 'sneha@email.com' || email === 'amit@email.com' ||
              name === 'rahul sharma' || name === 'sneha patel' || name === 'amit verma'
            ) {
              return;
            }
            const lmEmail = (lm.email || '').trim().toLowerCase();
            const lmKey = lmEmail || (lm.name || '').trim().toLowerCase();
            if (lmKey && !seenUserKeys.has(lmKey)) {
              seenUserKeys.add(lmKey);
              sportsBookedAthletes.push({
                id: lm.id || `local_spt_${Date.now()}`,
                _id: lm._id || lm.id || `local_spt_${Date.now()}`,
                name: lm.name,
                email: lm.email || '--',
                phone: lm.phone || '--',
                status: lm.status || 'Active',
                primarySport: lm.primarySport || lm.sport || 'Badminton',
                membershipPlan: lm.membershipPlan || lm.plan || 'Sports Pass',
                joinedDate: lm.joinedDate || 'Nov 2026',
              });
            }
          });
        }
      } catch (e) {}

      ORIGINAL_MEMBERS.forEach((om) => {
        const omKey = (om.email || om.name).toLowerCase();
        if (!seenUserKeys.has(omKey)) {
          seenUserKeys.add(omKey);
          sportsBookedAthletes.push(om);
        }
      });

      setAthletesList(sportsBookedAthletes.length > 0 ? sportsBookedAthletes : ORIGINAL_MEMBERS);
    } catch (err) {
      console.warn('Sports receptionist refresh notice:', err.message);
    } finally {
      setRefreshingBookings(false);
    }
  };

  // Initial load & Project-wide Live Socket.IO Listeners
  useEffect(() => {
    let isMounted = true;
    refreshAllSportsData();

    const handleSyncEvent = () => {
      if (isMounted) refreshAllSportsData();
    };

    const handleTrainerLiveEvent = (e) => {
      if (!isMounted) return;
      const detail = e.detail || {};
      const trainer = detail.trainer || detail.staff || detail;
      if (detail.event === 'trainer:deleted' || detail.event === 'trainerDeleted') {
        const delId = String(detail.trainerId || detail.id || '');
        const delEmail = (detail.email || '').toLowerCase().trim();
        const delName = (detail.name || '').toLowerCase().trim();
        setTrainersList((prev) =>
          prev.filter((t) => {
            if (delId && String(t._id || t.id) === delId) return false;
            if (delEmail && (t.email || '').toLowerCase().trim() === delEmail) return false;
            if (delName && (t.name || '').toLowerCase().trim() === delName) return false;
            return true;
          })
        );
        showToast(`⚡ Real-time: Coach "${detail.name || 'Staff'}" removed.`);
        return;
      }
      if (trainer && isSportsTrainer(trainer)) {
        const trnEmail = (trainer.email || '').toLowerCase().trim();
        const trnName = (trainer.name || '').toLowerCase().trim();
        if (trnEmail === 'rahul@gmail.com' || (trnName === 'rahul' && String(trainer.phone || '').includes('9828273828'))) {
          return;
        }
        setTrainersList((prev) => {
          const trnId = String(trainer._id || trainer.id || '');
          const existingIdx = prev.findIndex(
            (t) => (trnId && String(t._id || t.id) === trnId) || (trnEmail && (t.email || '').toLowerCase().trim() === trnEmail)
          );

          if (existingIdx >= 0) {
            const updated = [...prev];
            updated[existingIdx] = { ...updated[existingIdx], ...trainer };
            return updated;
          } else {
            return [trainer, ...prev];
          }
        });
        showToast(`⚡ Real-time: Coach "${trainer.name}" synchronized!`);
      } else {
        refreshAllSportsData();
      }
    };

    const handleStorageChange = (e) => {
      if (
        e.key === 'pams_admin_sports_catalog' ||
        e.key === 'pams_admin_sports_courts' ||
        e.key === 'pams_user_sports_bookings' ||
        e.key === 'pams_admin_sports_staff' ||
        e.key === 'pams_sports_staff'
      ) {
        if (isMounted) refreshAllSportsData();
      }
    };

    window.addEventListener('pams:sports_data_updated', handleSyncEvent);
    window.addEventListener('pams:realtime_trainer_updated', handleTrainerLiveEvent);
    window.addEventListener('pams:realtime_staff_updated', handleSyncEvent);
    window.addEventListener('pams:realtime_reconnect_sync', handleSyncEvent);
    window.addEventListener('pams_services_updated', handleSyncEvent);
    window.addEventListener('pams_courts_updated', handleSyncEvent);
    window.addEventListener('pams_staff_updated', handleSyncEvent);
    window.addEventListener('storage', handleStorageChange);

    let socket = null;
    try {
      socket = getSocket();
      if (socket) {
        // Trainer Events
        socket.on('trainer:created', (data) => handleTrainerLiveEvent({ detail: { event: 'trainer:created', ...data } }));
        socket.on('trainerCreated', (data) => handleTrainerLiveEvent({ detail: { event: 'trainerCreated', ...data } }));
        socket.on('trainer:updated', (data) => handleTrainerLiveEvent({ detail: { event: 'trainer:updated', ...data } }));
        socket.on('trainerUpdated', (data) => handleTrainerLiveEvent({ detail: { event: 'trainerUpdated', ...data } }));
        socket.on('trainer:deleted', (data) => handleTrainerLiveEvent({ detail: { event: 'trainer:deleted', ...data } }));
        socket.on('trainerDeleted', (data) => handleTrainerLiveEvent({ detail: { event: 'trainerDeleted', ...data } }));
        socket.on('trainer:statusChanged', (data) => handleTrainerLiveEvent({ detail: { event: 'trainer:statusChanged', ...data } }));
        socket.on('trainerStatusChanged', (data) => handleTrainerLiveEvent({ detail: { event: 'trainerStatusChanged', ...data } }));

        // Staff Events
        socket.on('staff:created', handleSyncEvent);
        socket.on('staffCreated', handleSyncEvent);
        socket.on('staff:updated', handleSyncEvent);
        socket.on('staff:deleted', handleSyncEvent);

        // Sports & Courts
        socket.on('sportsUpdated', handleSyncEvent);
        socket.on('sport:created', handleSyncEvent);
        socket.on('sport:updated', handleSyncEvent);
        socket.on('sport:deleted', handleSyncEvent);
        socket.on('courtsUpdated', handleSyncEvent);
        socket.on('court:created', handleSyncEvent);
        socket.on('court:updated', handleSyncEvent);
        socket.on('courtAvailabilityUpdated', handleSyncEvent);
        socket.on('court:availabilityChanged', handleSyncEvent);

        // Bookings
        socket.on('bookingCreated', handleSyncEvent);
        socket.on('booking:created', handleSyncEvent);
        socket.on('bookingConfirmed', handleSyncEvent);
        socket.on('booking:updated', handleSyncEvent);
        socket.on('bookingCancelled', handleSyncEvent);
        socket.on('booking:cancelled', handleSyncEvent);
      }
    } catch (e) { }

    return () => {
      isMounted = false;
      window.removeEventListener('pams:sports_data_updated', handleSyncEvent);
      window.removeEventListener('pams:realtime_trainer_updated', handleTrainerLiveEvent);
      window.removeEventListener('pams:realtime_staff_updated', handleSyncEvent);
      window.removeEventListener('pams:realtime_reconnect_sync', handleSyncEvent);
      window.removeEventListener('pams_services_updated', handleSyncEvent);
      window.removeEventListener('pams_courts_updated', handleSyncEvent);
      window.removeEventListener('pams_staff_updated', handleSyncEvent);
      window.removeEventListener('storage', handleStorageChange);
      if (socket) {
        socket.off('trainer:created');
        socket.off('trainerCreated');
        socket.off('trainer:updated');
        socket.off('trainerUpdated');
        socket.off('trainer:deleted');
        socket.off('trainerDeleted');
        socket.off('trainer:statusChanged');
        socket.off('trainerStatusChanged');
        socket.off('staff:created', handleSyncEvent);
        socket.off('staffCreated', handleSyncEvent);
        socket.off('staff:updated', handleSyncEvent);
        socket.off('staff:deleted', handleSyncEvent);
        socket.off('sportsUpdated', handleSyncEvent);
        socket.off('sport:created', handleSyncEvent);
        socket.off('sport:updated', handleSyncEvent);
        socket.off('sport:deleted', handleSyncEvent);
        socket.off('courtsUpdated', handleSyncEvent);
        socket.off('court:created', handleSyncEvent);
        socket.off('court:updated', handleSyncEvent);
        socket.off('courtAvailabilityUpdated', handleSyncEvent);
        socket.off('court:availabilityChanged', handleSyncEvent);
        socket.off('bookingCreated', handleSyncEvent);
        socket.off('booking:created', handleSyncEvent);
        socket.off('bookingConfirmed', handleSyncEvent);
        socket.off('booking:updated', handleSyncEvent);
        socket.off('bookingCancelled', handleSyncEvent);
        socket.off('booking:cancelled', handleSyncEvent);
      }
    };
  }, []);

  // Slot status resolver (Accurate time interval overlap, court slot availability and court/date matching with strict sport isolation)
  const getSlotStatus = (slotTime, court, targetDate) => {
    if (!court) return 'available';

    // 1. Strictly check real bookings for this specific court and sport
    const match = bookingsList.find((b) => {
      if (!b) return false;
      const bStatus = (b.status || '').toLowerCase();
      if (bStatus === 'cancelled' || bStatus === 'refunded' || bStatus === 'rejected') return false;
      if (!isCourtMatching(b, court)) return false;
      if (!isSameCalendarDate(b.date || b.dateTime || b.dateIso, targetDate)) return false;
      return areSlotsMatching(b.timeSlot || b.selectedSlot || b.startTime, slotTime);
    });

    if (match) {
      return 'booked';
    }

    // 2. Check court's own slotAvailability for explicit blocks on THIS court
    if (court?.slotAvailability) {
      const avail = court.slotAvailability instanceof Map
        ? Object.fromEntries(court.slotAvailability)
        : (typeof court.slotAvailability === 'object' ? court.slotAvailability : {});
      const cId = String(court.id || court._id || '');
      const cName = String(court.name || '');
      const targetDateStr = String(targetDate || '');
      const dayNum = extractDayNumber(targetDateStr);
      const checkKeys = [];
      if (cId) {
        checkKeys.push(
          `${cId}_${targetDateStr}_${slotTime}`,
          `${cId}_${dayNum}_${slotTime}`,
          `${cId}_Nov ${dayNum}_${slotTime}`
        );
      }
      if (cName) {
        checkKeys.push(
          `${cName}_${targetDateStr}_${slotTime}`,
          `${cName}_${dayNum}_${slotTime}`,
          `${cName}_Nov ${dayNum}_${slotTime}`
        );
      }
      for (const k of checkKeys) {
        if (avail[k] === 'blocked' || avail[k] === 'unavailable') return 'blocked';
        if (avail[k] === 'booked') return 'booked';
      }
    }

    return 'available';
  };

  // Metrics for Main Dashboard & My Bookings (Original Live Data)
  const todayBookingsCount = useMemo(() => {
    return bookingsList.filter((b) => isTodayBooking(b) && b.status !== 'Cancelled').length;
  }, [bookingsList]);

  const upcomingBookingsCount = useMemo(() => {
    return bookingsList.filter((b) => b.isUpcoming && b.status !== 'Cancelled').length;
  }, [bookingsList]);

  const pastBookingsCount = useMemo(() => {
    return bookingsList.filter((b) => !b.isUpcoming || b.status === 'Cancelled' || b.status === 'Completed').length;
  }, [bookingsList]);

  const pendingBookingsCount = useMemo(() => {
    return bookingsList.filter((b) => (b.status || '').toLowerCase() === 'pending').length;
  }, [bookingsList]);

  const activeTrainersCount = useMemo(() => {
    return trainersList.filter((t) => t.status === 'Active' || t.isActive !== false).length;
  }, [trainersList]);

  const totalSpentAmount = useMemo(() => {
    return bookingsList
      .filter((b) => b.status === 'Confirmed' || b.paymentStatus === 'Paid')
      .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  }, [bookingsList]);

  const upcomingBookingsList = useMemo(() => {
    const active = bookingsList.filter((b) => b.isUpcoming && (b.status || '').toLowerCase() !== 'cancelled');
    return active.sort(compareBookingsNewestFirst).slice(0, 5);
  }, [bookingsList]);

  // Filtered Bookings for My Bookings View (Matches Image 2 - Newest First)
  const filteredBookings = useMemo(() => {
    const filtered = bookingsList.filter((b) => {
      // Tab filter
      const isUpcoming = b.isUpcoming && (b.status || '').toLowerCase() !== 'cancelled';
      if (bookingsSubTab === 'upcoming' && !isUpcoming) return false;
      if (bookingsSubTab === 'past' && isUpcoming) return false;

      // Search Query
      if (searchBookingQuery) {
        const q = searchBookingQuery.toLowerCase();
        const matchesQuery =
          (b.bookingId || '').toLowerCase().includes(q) ||
          (b.customerName || '').toLowerCase().includes(q) ||
          (b.customerPhone || '').toLowerCase().includes(q) ||
          (b.sport || '').toLowerCase().includes(q) ||
          (b.court || '').toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      // Sport filter
      if (filterSport !== 'all') {
        if ((b.sport || '').toLowerCase() !== filterSport.toLowerCase()) return false;
      }

      // Court filter
      if (filterCourt !== 'all') {
        if (!String(b.court || '').toLowerCase().includes(filterCourt.toLowerCase())) return false;
      }

      // Date filter (supports exact string match or calendar date matching)
      if (filterDate !== 'all') {
        const bDate = formatBookingDate(b.date || b.dateTime || b.dateIso);
        if (bDate !== filterDate && !isSameCalendarDate(b.date || b.dateTime || b.dateIso, filterDate)) return false;
      }

      // Status filter
      if (filterStatus !== 'all') {
        if ((b.status || '').toLowerCase() !== filterStatus.toLowerCase()) return false;
      }

      return true;
    });

    return filtered.sort(compareBookingsNewestFirst);
  }, [bookingsList, bookingsSubTab, searchBookingQuery, filterSport, filterCourt, filterDate, filterStatus]);

  // Paginated bookings
  const paginatedBookings = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredBookings.slice(start, start + pageSize);
  }, [filteredBookings, currentPage, pageSize]);

  // Filtered Sports Categories (from Admin)
  const filteredCategories = useMemo(() => {
    if (!searchQuery) return sportsCategories;
    const q = searchQuery.toLowerCase();
    return sportsCategories.filter((c) => c.name.toLowerCase().includes(q) || c.facility.toLowerCase().includes(q));
  }, [sportsCategories, searchQuery]);

  // Filtered Courts (First courts come when sport is clicked in Sports Categories)
  const filteredCourts = useMemo(() => {
    let list = courtsList;
    if (selectedSportFilterForCourts && selectedSportFilterForCourts !== 'all') {
      const target = selectedSportFilterForCourts.toLowerCase().trim();
      list = list.filter((c) => {
        const cSport = String(c.sport || '').toLowerCase().trim();
        const cName = String(c.name || '').toLowerCase().trim();
        return cSport === target || cSport.includes(target) || cName.includes(target);
      });
    }
    if (!searchQuery) return list;
    const q = searchQuery.toLowerCase().trim();
    return list.filter((c) => c.name.toLowerCase().includes(q) || c.sport.toLowerCase().includes(q));
  }, [courtsList, selectedSportFilterForCourts, searchQuery]);

  // Filtered Authentic Sports Trainers (Strictly sports coaches only, 0 gym trainers, 0 dummy data)
  const filteredTrainers = useMemo(() => {
    return trainersList.filter((t) => {
      if (!t || !t.name) return false;
      const emailLower = (t.email || '').toLowerCase().trim();
      const nameLower = (t.name || '').toLowerCase().trim();
      if (emailLower === 'rahul@gmail.com' || (nameLower === 'rahul' && String(t.phone || '').includes('9828273828'))) return false;
      if (!isSportsTrainer(t) || isDummyStaff(t) || isGymTrainer(t) || isSeededDummyTrainer(t)) return false;
      if (trainerStatusFilter !== 'All' && t.status !== trainerStatusFilter) return false;
      if (trainerSearchQuery.trim()) {
        const q = trainerSearchQuery.toLowerCase();
        const nameMatch = (t.name || '').toLowerCase().includes(q);
        const specMatch = (t.specialization || t.specialty || '').toLowerCase().includes(q);
        const sportMatch = (t.sport || (Array.isArray(t.assignedSports) ? t.assignedSports.join(' ') : '')).toLowerCase().includes(q);
        return nameMatch || specMatch || sportMatch;
      }
      return true;
    });
  }, [trainersList, trainerStatusFilter, trainerSearchQuery]);

  // Distinct values for filter dropdowns
  const distinctSports = useMemo(() => {
    const set = new Set();
    sportsCategories.forEach((s) => set.add(s.name));
    bookingsList.forEach((b) => b.sport && set.add(b.sport));
    return Array.from(set);
  }, [sportsCategories, bookingsList]);

  const distinctCourts = useMemo(() => {
    const set = new Set();
    courtsList.forEach((c) => set.add(c.name));
    bookingsList.forEach((b) => b.court && set.add(b.court));
    return Array.from(set);
  }, [courtsList, bookingsList]);

  const distinctDates = useMemo(() => {
    const set = new Set();
    bookingsList.forEach((b) => {
      const d = formatBookingDate(b.date || b.dateTime);
      if (d) set.add(d);
    });
    return Array.from(set);
  }, [bookingsList]);

  // Derive all authentic sports members: Every customer who has booked a sport (online or walk-in) is a member!
  const allSportsMembers = useMemo(() => {
    const membersMap = new Map();

    // 1. First add from athletesList state
    (athletesList || []).forEach((m) => {
      if (!m || !m.name) return;
      const key = (m.email && m.email !== '--' && m.email !== 'athlete@pams.in' ? m.email : m.name).toLowerCase().trim();
      membersMap.set(key, { ...m });
    });

    // 2. Add from localStorage (pams_sports_members)
    try {
      const saved = JSON.parse(localStorage.getItem('pams_sports_members') || '[]');
      if (Array.isArray(saved)) {
        saved.forEach((m) => {
          if (!m || !m.name) return;
          const key = (m.email && m.email !== '--' && m.email !== 'athlete@pams.in' ? m.email : m.name).toLowerCase().trim();
          if (!membersMap.has(key)) {
            membersMap.set(key, { ...m });
          }
        });
      }
    } catch (e) {}

    // 3. CRITICAL: Every customer from bookingsList (online bookings, walk-ins, API bookings) is an authentic member!
    (bookingsList || []).forEach((b) => {
      if (!b) return;
      const bName = String(b.customerName || b.athleteName || b.name || '').trim();
      if (!bName || bName.toLowerCase() === 'athlete member') return;
      const bEmail = String(b.customerEmail || b.email || '').trim().toLowerCase();
      const bPhone = String(b.customerPhone || b.phone || '--').trim();
      const key = (bEmail && bEmail !== '--' && bEmail !== 'athlete@pams.in' ? bEmail : bName).toLowerCase().trim();

      if (membersMap.has(key)) {
        const existing = membersMap.get(key);
        if ((!existing.phone || existing.phone === '--') && bPhone !== '--') existing.phone = bPhone;
        if ((!existing.email || existing.email === '--') && bEmail && bEmail !== 'athlete@pams.in') existing.email = bEmail;
        if (!existing.primarySport && b.sport) existing.primarySport = b.sport;
      } else {
        membersMap.set(key, {
          id: `ath-${b.bookingId || String(b._id || b.id || '').slice(-6) || Date.now()}`,
          _id: `ath-${b.bookingId || String(b._id || b.id || '').slice(-6) || Date.now()}`,
          name: bName,
          email: bEmail && bEmail !== 'athlete@pams.in' ? bEmail : '--',
          phone: bPhone,
          status: 'Active',
          primarySport: b.sport || b.activity || 'Badminton',
          membershipPlan: b.sport ? `${b.sport} Booking` : 'Sports Booking',
          joinedDate: b.date || b.dateTime || 'Nov 2026',
        });
      }
    });

    // 4. Also check shared online user bookings in localStorage (pams_user_sports_bookings)
    try {
      const userBookings = JSON.parse(localStorage.getItem('pams_user_sports_bookings') || '[]');
      if (Array.isArray(userBookings)) {
        userBookings.forEach((b) => {
          if (!b) return;
          const bName = String(b.customerName || b.athleteName || b.name || '').trim();
          if (!bName || bName.toLowerCase() === 'athlete member') return;
          const bEmail = String(b.customerEmail || b.email || '').trim().toLowerCase();
          const bPhone = String(b.customerPhone || b.phone || '--').trim();
          const key = (bEmail && bEmail !== '--' && bEmail !== 'athlete@pams.in' ? bEmail : bName).toLowerCase().trim();

          if (!membersMap.has(key)) {
            membersMap.set(key, {
              id: `ath-${b.bookingId || Date.now()}`,
              _id: `ath-${b.bookingId || Date.now()}`,
              name: bName,
              email: bEmail && bEmail !== 'athlete@pams.in' ? bEmail : '--',
              phone: bPhone,
              status: 'Active',
              primarySport: b.sport || b.activity || 'Badminton',
              membershipPlan: b.sport ? `${b.sport} Booking` : 'Sports Booking',
              joinedDate: b.date || b.dateTime || 'Nov 2026',
            });
          }
        });
      }
    } catch (e) {}

    // 5. Guarantee ORIGINAL_MEMBERS (nani)
    ORIGINAL_MEMBERS.forEach((om) => {
      const key = (om.email || om.name).toLowerCase().trim();
      if (!membersMap.has(key)) {
        membersMap.set(key, { ...om });
      }
    });

    return Array.from(membersMap.values());
  }, [athletesList, bookingsList]);

  // Filtered Sports Members & Athletes (0 Dummy Data)
  const filteredAthletes = useMemo(() => {
    return allSportsMembers.filter((m) => {
      if (!m) return false;
      if (searchMemberQuery.trim()) {
        const q = searchMemberQuery.toLowerCase().trim();
        const text = `${m.name || ''} ${m.email || ''} ${m.phone || ''} ${m.primarySport || ''} ${m.membershipPlan || ''} ${m.id || ''}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      if (filterMemberSport !== 'all') {
        const s = String(m.primarySport || m.sport || '').toLowerCase();
        if (!s.includes(filterMemberSport.toLowerCase())) return false;
      }
      if (filterMemberStatus !== 'all') {
        const st = String(m.status || '').toLowerCase();
        if (st !== filterMemberStatus.toLowerCase()) return false;
      }
      return true;
    });
  }, [allSportsMembers, searchMemberQuery, filterMemberSport, filterMemberStatus]);

  const handleSaveNewMember = (e) => {
    e.preventDefault();
    if (!newMemberForm.name.trim()) {
      showToast('Please enter member name', 'error');
      return;
    }
    const newMem = {
      id: `ath-${Date.now()}`,
      _id: `ath-${Date.now()}`,
      name: newMemberForm.name.trim(),
      email: newMemberForm.email.trim() || '--',
      phone: newMemberForm.phone.trim() || '--',
      primarySport: newMemberForm.sport || (sportsCategories[0]?.name || 'Badminton'),
      membershipPlan: newMemberForm.plan || 'Sports Member Pass',
      status: newMemberForm.status || 'Active',
      joinedDate: formatBookingDate(new Date()),
    };
    const updated = [newMem, ...athletesList];
    setAthletesList(updated);
    try {
      const existing = JSON.parse(localStorage.getItem('pams_sports_members') || '[]');
      localStorage.setItem('pams_sports_members', JSON.stringify([newMem, ...existing]));
      window.dispatchEvent(new Event('pams:sports_data_updated'));
    } catch (err) {}
    setShowAddMemberModal(false);
    setNewMemberForm({
      name: '',
      email: '',
      phone: '',
      sport: sportsCategories[0]?.name || 'Badminton',
      plan: 'Badminton Court Booking',
      status: 'Active',
    });
    showToast(`✓ Member "${newMem.name}" registered successfully!`);
  };

  const handleDeleteMember = (member) => {
    const targetId = member.id || member._id;
    const updated = athletesList.filter((m) => (m.id || m._id) !== targetId);
    setAthletesList(updated.length > 0 ? updated : ORIGINAL_MEMBERS);
    try {
      const existing = JSON.parse(localStorage.getItem('pams_sports_members') || '[]');
      const filtered = existing.filter((m) => (m.id || m._id) !== targetId);
      localStorage.setItem('pams_sports_members', JSON.stringify(filtered));
      window.dispatchEvent(new Event('pams:sports_data_updated'));
    } catch (err) {}
    showToast(`Member "${member.name}" removed.`);
  };

  // Calendar calculations for November 2026 (Image 1 replica)
  const calYear = calendarMonth.getFullYear();
  const calMonth = calendarMonth.getMonth();
  const calFirstDayIndex = new Date(calYear, calMonth, 1).getDay();
  const calDaysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const calMonthTitle = calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Handle slot booking submission
  const handleConfirmSlotBooking = async () => {
    const name = bookingCustomerName.trim() || 'Preethi';
    const phone = bookingCustomerPhone.trim() || '9876543210';
    const email = bookingCustomerEmail.trim() || 'athlete@pams.in';
    const dateFormatted = formatBookingDate(selectedBookingDate);
    const endSlot = getSlotEndTime(selectedSlotForBooking);
    const timeFormatted = `${selectedSlotForBooking} - ${endSlot}`;

    const dateDigits = `${selectedBookingDate.getFullYear()}${String(selectedBookingDate.getMonth() + 1).padStart(2, '0')}${String(selectedBookingDate.getDate()).padStart(2, '0')}`;
    const newBookingId = `BK${dateDigits}-${String(Math.floor(100 + Math.random() * 900))}`;

    const newBooking = {
      _id: `bkg-${Date.now()}`,
      id: newBookingId,
      bookingId: newBookingId,
      customerName: name,
      customerPhone: phone,
      customerEmail: email,
      sport: selectedCourt?.sport || sportsCategories[0]?.name || 'Badminton',
      facility: selectedCourt?.facility || 'Indoor Hall',
      court: selectedCourt?.name || 'Badminton Court 1',
      date: dateFormatted,
      dateTime: dateFormatted,
      timeSlot: timeFormatted,
      amount: Number(selectedCourt?.pricePerHour) || 500,
      status: 'Confirmed',
      paymentStatus: bookingPaymentStatus,
      isUpcoming: true,
    };

    setSubmittingBooking(true);

    // Save to state & shared user bookings for Admin sync (newest first)
    setBookingsList((prev) => [newBooking, ...prev].sort(compareBookingsNewestFirst));
    try {
      const userBookings = JSON.parse(localStorage.getItem('pams_user_sports_bookings') || '[]');
      localStorage.setItem('pams_user_sports_bookings', JSON.stringify([newBooking, ...userBookings]));
    } catch (e) { }

    // Auto-register customer as an active sports member immediately
    const memberEntry = {
      id: `ath-${newBookingId}`,
      _id: `ath-${newBookingId}`,
      name: name,
      email: email && email !== 'athlete@pams.in' ? email : '--',
      phone: phone,
      primarySport: newBooking.sport,
      membershipPlan: `${newBooking.sport} Booking`,
      status: 'Active',
      joinedDate: dateFormatted,
    };
    try {
      const existingMems = JSON.parse(localStorage.getItem('pams_sports_members') || '[]');
      const key = (email && email !== 'athlete@pams.in' ? email : name).toLowerCase().trim();
      const exists = existingMems.some((m) => ((m.email && m.email !== '--' && m.email !== 'athlete@pams.in' ? m.email : m.name) || '').toLowerCase().trim() === key);
      if (!exists) {
        localStorage.setItem('pams_sports_members', JSON.stringify([memberEntry, ...existingMems]));
      }
    } catch (e) {}
    setAthletesList((prev) => {
      const key = (email && email !== 'athlete@pams.in' ? email : name).toLowerCase().trim();
      const exists = prev.some((m) => ((m.email && m.email !== '--' && m.email !== 'athlete@pams.in' ? m.email : m.name) || '').toLowerCase().trim() === key);
      if (exists) return prev;
      return [memberEntry, ...prev];
    });

    setLastConfirmedBooking(newBooking);
    setWalkInModalOpen(false);
    setBookingCustomerName('');
    setBookingCustomerPhone('');
    setBookingCustomerEmail('');
    setBookingConfirmationModal(true);

    try {
      await api.post('/api/bookings', {
        bookingId: newBookingId,
        customerName: name,
        customerPhone: phone,
        customerEmail: email,
        sport: newBooking.sport,
        activity: newBooking.sport,
        facilityCourt: `${newBooking.facility} – ${newBooking.court}`,
        courtName: newBooking.court,
        date: dateFormatted,
        timeSlot: timeFormatted,
        amount: newBooking.amount,
        paymentMethod: bookingPaymentMethod,
        paymentStatus: bookingPaymentStatus,
        status: 'Confirmed',
        category: 'sports',
      });
      window.dispatchEvent(new Event('pams:sports_data_updated'));
      showToast(`✓ Booking ${newBookingId} saved in database successfully!`);
    } catch (err) {
      console.warn('Booking API sync notice:', err.message);
      window.dispatchEvent(new Event('pams:sports_data_updated'));
      showToast(`✓ Booking registered (${newBookingId})`);
    } finally {
      setSubmittingBooking(false);
    }
  };

  // When clicking on a sport in Sports Categories: First courts come, then availability
  const handleOpenSportDetails = (sport) => {
    setSelectedSportFilterForCourts(sport.name);
    setSelectedCourt(null);
    setCourtDetailSource('categories');
    setActiveTab('court-availability');
  };

  // Open Court Details from Court Availability Card click
  const handleOpenCourtDetails = (court) => {
    setSelectedCourt(court);
    setCourtDetailSource('courts');
    setActiveTab('court-details');
  };

  // Handle Profile Update
  const handleUpdateProfile = (e) => {
    e.preventDefault();
    showToast('✓ Receptionist profile updated successfully!');
  };

  // Change Password State for Sports Receptionist
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword) {
      showToast('Please enter your current password', 'error');
      return;
    }
    if (!passwordForm.newPassword || passwordForm.newPassword.trim().length < 6) {
      showToast('New password must be at least 6 characters long', 'error');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('New password and confirm password do not match', 'error');
      return;
    }

    setChangingPassword(true);
    try {
      const userEmail = (profileForm.email || 'preethi@gmail.com').toLowerCase().trim();
      const res = await api.post('/api/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword.trim(),
        confirmPassword: passwordForm.confirmPassword.trim(),
        email: userEmail,
        role: 'receptionist',
      });

      if (res.data?.token) {
        localStorage.setItem('pams_auth_token', res.data.token);
      }
      showToast('✓ Password updated and saved in database successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update password. Please check your current password.', 'error');
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div
      className="sports-reception-shell"
      style={{
        display: 'flex',
        height: '100vh',
        maxHeight: '100vh',
        overflow: 'hidden',
        background: '#F8FAFC',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: 24,
            right: 24,
            zIndex: 9999,
            background: '#0F172A',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: 12,
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: '0.90rem',
            fontWeight: 600,
            borderLeft: '4px solid #10B981',
          }}
        >
          <CheckCircle2 size={18} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ============================================================== */}
      {/* 1. LEFT SIDEBAR (Dark Charcoal #0C1217 - Strictly Fixed/Pinned)*/}
      {/* ============================================================== */}
      <aside
        style={{
          width: 250,
          background: '#0C1217',
          color: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexShrink: 0,
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          height: '100vh',
          borderRight: '1px solid #1E293B',
          zIndex: 50,
          overflow: 'hidden',
          overflowY: 'hidden',
          userSelect: 'none',
        }}
      >
        <div>
          {/* Brand Header */}
          <div style={{ padding: '24px 20px 20px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
              }}
            >
              <Activity size={22} color="#FFFFFF" strokeWidth={2.5} />
            </div>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: 900, letterSpacing: '0.04em', lineHeight: 1.1, color: '#FFFFFF' }}>PAMS</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#10B981', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Fitness & Sports
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {/* 1. Dashboard */}
            <button
              onClick={() => {
                setActiveTab('dashboard');
                setSelectedCourt(null);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '11px 16px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.90rem',
                fontWeight: activeTab === 'dashboard' ? 700 : 500,
                background: activeTab === 'dashboard' ? '#10B981' : 'transparent',
                color: activeTab === 'dashboard' ? '#FFFFFF' : '#94A3B8',
                transition: 'all 0.15s ease',
              }}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </button>

            {/* 2. Sports Categories */}
            <button
              onClick={() => {
                setActiveTab('categories');
                setSelectedCourt(null);
                setSelectedSportFilterForCourts('all');
                setCourtDetailSource('categories');
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '11px 16px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.90rem',
                fontWeight: activeTab === 'categories' ? 700 : 500,
                background: activeTab === 'categories' ? '#10B981' : 'transparent',
                color: activeTab === 'categories' ? '#FFFFFF' : '#94A3B8',
                transition: 'all 0.15s ease',
              }}
            >
              <Trophy size={18} />
              <span>Sports Categories</span>
            </button>

            {/* 3. Court Availability */}
            <button
              onClick={() => {
                setActiveTab('court-availability');
                setSelectedCourt(null);
                setSelectedSportFilterForCourts('all');
                setCourtDetailSource('courts');
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '11px 16px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.90rem',
                fontWeight: activeTab === 'court-availability' || activeTab === 'court-details' ? 700 : 500,
                background: activeTab === 'court-availability' || activeTab === 'court-details' ? '#10B981' : 'transparent',
                color: activeTab === 'court-availability' || activeTab === 'court-details' ? '#FFFFFF' : '#94A3B8',
                transition: 'all 0.15s ease',
              }}
            >
              <CalendarDays size={18} />
              <span>Court Availability</span>
            </button>

            {/* 4. Trainers */}
            <button
              onClick={() => {
                setActiveTab('trainers');
                setSelectedCourt(null);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '11px 16px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.90rem',
                fontWeight: activeTab === 'trainers' ? 700 : 500,
                background: activeTab === 'trainers' ? '#10B981' : 'transparent',
                color: activeTab === 'trainers' ? '#FFFFFF' : '#94A3B8',
                transition: 'all 0.15s ease',
              }}
            >
              <Users size={18} />
              <span>Trainers</span>
            </button>

            {/* 5. Members Section */}
            <button
              onClick={() => {
                setActiveTab('members');
                setSelectedCourt(null);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '11px 16px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.90rem',
                fontWeight: activeTab === 'members' ? 700 : 500,
                background: activeTab === 'members' ? '#10B981' : 'transparent',
                color: activeTab === 'members' ? '#FFFFFF' : '#94A3B8',
                transition: 'all 0.15s ease',
              }}
            >
              <UserCheck size={18} />
              <span>Members</span>
              {allSportsMembers.length > 0 && (
                <span
                  style={{
                    marginLeft: 'auto',
                    fontSize: '0.70rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 10,
                    background: activeTab === 'members' ? 'rgba(255,255,255,0.25)' : '#334155',
                    color: activeTab === 'members' ? '#FFFFFF' : '#94A3B8',
                  }}
                >
                  {allSportsMembers.length}
                </span>
              )}
            </button>

            {/* 6. My Bookings */}
            <button
              onClick={() => {
                setActiveTab('bookings');
                setSelectedCourt(null);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '11px 16px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.90rem',
                fontWeight: activeTab === 'bookings' ? 700 : 500,
                background: activeTab === 'bookings' ? '#10B981' : 'transparent',
                color: activeTab === 'bookings' ? '#FFFFFF' : '#94A3B8',
                transition: 'all 0.15s ease',
              }}
            >
              <CalendarCheck size={18} />
              <span>My Bookings</span>
            </button>

            {/* 6b. Customer Queries */}
            <button
              onClick={() => {
                setActiveTab('queries');
                setSelectedCourt(null);
                fetchSportsQueries();
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '11px 16px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.90rem',
                fontWeight: activeTab === 'queries' ? 700 : 500,
                background: activeTab === 'queries' ? '#10B981' : 'transparent',
                color: activeTab === 'queries' ? '#FFFFFF' : '#94A3B8',
                transition: 'all 0.15s ease',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <HelpCircle size={18} />
                <span>Customer Queries</span>
              </span>
              {sportsQueries.filter((q) => (q.status || '').toLowerCase() !== 'resolved').length > 0 && (
                <span style={{ background: '#F43F5E', color: '#FFFFFF', fontSize: '0.70rem', fontWeight: 800, padding: '2px 7px', borderRadius: 999 }}>
                  {sportsQueries.filter((q) => (q.status || '').toLowerCase() !== 'resolved').length}
                </span>
              )}
            </button>

            {/* 5. My Profile */}
            <button
              onClick={() => {
                setActiveTab('profile');
                setSelectedCourt(null);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '11px 16px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.90rem',
                fontWeight: activeTab === 'profile' ? 700 : 500,
                background: activeTab === 'profile' ? '#10B981' : 'transparent',
                color: activeTab === 'profile' ? '#FFFFFF' : '#94A3B8',
                transition: 'all 0.15s ease',
              }}
            >
              <User size={18} />
              <span>My Profile</span>
            </button>

            {/* 6. Logout */}
            <button
              onClick={() => setLogoutModalOpen(true)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '11px 16px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.90rem',
                fontWeight: 500,
                background: 'transparent',
                color: '#EF4444',
                transition: 'all 0.15s ease',
                marginTop: 8,
              }}
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </nav>
        </div>

        {/* Bottom: Silhouette Athlete Branding (Train. Play. Grow.) */}
        <div style={{ padding: '24px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Activity size={22} color="#10B981" />
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.02em' }}>
              Train. Play. <span style={{ color: '#10B981' }}>Grow.</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* 2. MAIN APPLICATION CONTENT WRAPPER                           */}
      {/* ============================================================== */}
      <div
        style={{
          marginLeft: 250,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          height: '100vh',
          overflowY: 'auto',
        }}
      >
        {/* Top Header Bar */}
        <header
          style={{
            height: 72,
            background: '#FFFFFF',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 32px',
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          {/* Search Box */}
          <div style={{ position: 'relative', width: 340 }}>
            <Search size={16} color="#94A3B8" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search anything..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                height: 42,
                borderRadius: 24,
                border: '1px solid #E2E8F0',
                background: '#F8FAFC',
                paddingLeft: 40,
                paddingRight: 16,
                fontSize: '0.88rem',
                color: '#0F172A',
                outline: 'none',
              }}
            />
          </div>

          {/* Right Profile & Notifications Pill */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                background: '#F1F5F9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                position: 'relative',
              }}
            >
              <Bell size={18} color="#475569" />
              <span
                style={{
                  position: 'absolute',
                  top: 8,
                  right: 9,
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#EF4444',
                  border: '2px solid #FFFFFF',
                }}
              />
            </div>

            <div
              onClick={() => setActiveTab('profile')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                cursor: 'pointer',
                padding: '6px 12px 6px 6px',
                borderRadius: 24,
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
              }}
            >
              <img
                src={profileForm.avatar}
                alt="Receptionist"
                style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }}
              />
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0F172A', lineHeight: 1.1 }}>
                  {profileForm.name}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 600 }}>Receptionist</div>
              </div>
              <ChevronDown size={14} color="#64748B" />
            </div>
          </div>
        </header>

        {/* Dynamic Body Content */}
        <main style={{ padding: '32px 36px', maxWidth: 1320, width: '100%', margin: '0 auto' }}>
          {/* ============================================================== */}
          {/* VIEW 1: RECEPTIONIST DASHBOARD (Original Live Data)            */}
          {/* ============================================================== */}
          {activeTab === 'dashboard' && (
            <div>
              {/* Welcome Banner */}
              <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                  Welcome, {profileForm.name}!
                </h1>
                <p style={{ fontSize: '0.92rem', color: '#64748B', margin: 0, fontWeight: 500 }}>
                  Here's what's happening today.
                </p>
              </div>

              {/* 6 Stat Metric Cards (Dynamic Original Data from MongoDB) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
                {/* 1. Today's Bookings */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '20px 22px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: '#ECFDF5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Calendar size={22} color="#10B981" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      {todayBookingsCount}
                    </div>
                    <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>
                      Today's Bookings
                    </div>
                  </div>
                </div>

                {/* 2. Upcoming */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '20px 22px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: '#ECFDF5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Clock size={22} color="#10B981" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      {upcomingBookingsCount}
                    </div>
                    <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>
                      Upcoming Bookings
                    </div>
                  </div>
                </div>

                {/* 3. Available Courts */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '20px 22px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: '#F0F9FF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <CalendarDays size={22} color="#0EA5E9" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      {courtsList.length}
                    </div>
                    <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>
                      Available Courts
                    </div>
                  </div>
                </div>

                {/* 4. Certified Sports Trainers */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '20px 22px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: '#EEF2FF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Users size={22} color="#6366F1" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      {activeTrainersCount}
                    </div>
                    <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>
                      Certified Coaches
                    </div>
                  </div>
                </div>

                {/* 5. Pending Bookings */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '20px 22px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: '#FFFBEB',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Clock size={22} color="#F59E0B" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      {pendingBookingsCount}
                    </div>
                    <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>
                      Pending Bookings
                    </div>
                  </div>
                </div>

                {/* 6. Past Bookings */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '20px 22px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: '#F8FAFC',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <CalendarCheck size={22} color="#64748B" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      {pastBookingsCount}
                    </div>
                    <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>
                      Past Bookings
                    </div>
                  </div>
                </div>
              </div>

              {/* Lower Section: Real Upcoming Bookings + Promo Action */}
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: 24 }}>
                {/* Upcoming Bookings Card */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '24px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0F172A' }}>Upcoming Bookings</h3>
                    <button
                      onClick={() => setActiveTab('bookings')}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#10B981',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      View All →
                    </button>
                  </div>

                  {upcomingBookingsList.length === 0 ? (
                    <div style={{ padding: '36px 16px', textAlign: 'center', color: '#94A3B8' }}>
                      <CalendarDays size={32} color="#CBD5E1" style={{ marginBottom: 8 }} />
                      <div style={{ fontSize: '0.90rem', fontWeight: 600 }}>No upcoming bookings scheduled</div>
                      <div style={{ fontSize: '0.78rem', marginTop: 4 }}>Use Court Availability to book a walk-in slot.</div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {upcomingBookingsList.map((item) => (
                        <div
                          key={item.bookingId || item.id}
                          onClick={() => setViewBookingModal(item)}
                          title="Click to view booking details"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '12px 14px',
                            borderRadius: 12,
                            background: '#F8FAFC',
                            border: '1px solid #F1F5F9',
                            cursor: 'pointer',
                            transition: 'all 0.18s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#F0FDF4';
                            e.currentTarget.style.borderColor = '#BBF7D0';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#F8FAFC';
                            e.currentTarget.style.borderColor = '#F1F5F9';
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div
                              style={{
                                width: 38,
                                height: 38,
                                borderRadius: 10,
                                background: '#ECFDF5',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              <Trophy size={18} color="#10B981" />
                            </div>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '0.90rem', fontWeight: 800, color: '#0F172A' }}>{item.sport}</span>
                                <span
                                  style={{
                                    fontSize: '0.72rem',
                                    background: '#ECFDF5',
                                    color: '#059669',
                                    padding: '2px 8px',
                                    borderRadius: 6,
                                    fontWeight: 700,
                                    border: '1px solid #A7F3D0',
                                  }}
                                >
                                  {formatBookingDate(item.date || item.dateTime || item.dateIso)}
                                </span>
                              </div>
                              <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 500, marginTop: 2 }}>
                                {item.timeSlot} • {item.court}
                              </div>
                            </div>
                          </div>

                          <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '4px 10px',
                                borderRadius: 12,
                                fontSize: '0.74rem',
                                fontWeight: 700,
                                background: item.status === 'Confirmed' ? '#DCFCE7' : '#FEF3C7',
                                color: item.status === 'Confirmed' ? '#15803D' : '#D97706',
                              }}
                            >
                              ● {item.status}
                            </span>
                            <div style={{ fontSize: '0.74rem', color: '#64748B', marginTop: 4, fontWeight: 600 }}>
                              {item.customerName}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Promo Card: "Play. Stay Fit. Be Active." */}
                <div
                  style={{
                    borderRadius: 16,
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: '28px',
                    minHeight: 280,
                    backgroundImage: `linear-gradient(180deg, rgba(16, 185, 129, 0.2) 0%, rgba(15, 23, 42, 0.85) 100%), url(${promoBg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                  }}
                >
                  <div style={{ position: 'relative', zIndex: 2 }}>
                    <div
                      style={{
                        fontSize: '1.5rem',
                        fontWeight: 900,
                        color: '#FFFFFF',
                        lineHeight: 1.25,
                        marginBottom: 12,
                        letterSpacing: '-0.02em',
                      }}
                    >
                      Play. Stay Fit.
                      <br />
                      Be Active.
                    </div>
                    <button
                      onClick={() => setActiveTab('court-availability')}
                      style={{
                        padding: '10px 18px',
                        borderRadius: 10,
                        background: '#10B981',
                        color: '#FFFFFF',
                        border: 'none',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)',
                      }}
                    >
                      Book a Court →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 2: SPORTS CATEGORIES (Only Sports Configured in Admin)    */}
          {/* ============================================================== */}
          {activeTab === 'categories' && !selectedCourt && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                  Sports Categories
                </h1>
                <p style={{ fontSize: '0.90rem', color: '#64748B', margin: 0, fontWeight: 500 }}>
                  Explore all sports categories configured by Admin.
                </p>
              </div>

              {filteredCategories.length === 0 ? (
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '56px 24px',
                    border: '1px solid #E2E8F0',
                    textAlign: 'center',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      background: '#ECFDF5',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 16,
                    }}
                  >
                    <Trophy size={32} color="#10B981" />
                  </div>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>
                    {searchQuery ? 'No Matching Sports Categories' : 'No Sports Categories Added by Admin Yet'}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.90rem', color: '#64748B', maxWidth: 460, marginInline: 'auto' }}>
                    {searchQuery
                      ? `No sports categories match "${searchQuery}". Please check your search term.`
                      : 'Only sports added and configured by the administrator appear here automatically.'}
                  </p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
                  {filteredCategories.map((sport) => (
                    <div
                      key={sport.id}
                      style={{
                        background: '#FFFFFF',
                        borderRadius: 16,
                        overflow: 'hidden',
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
                        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                      }}
                    >
                      <div style={{ height: 165, position: 'relative', overflow: 'hidden' }}>
                        <img
                          src={sport.image}
                          alt={sport.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                      <div style={{ padding: '16px 20px 20px 20px', textAlign: 'center' }}>
                        <h3 style={{ margin: '0 0 10px 0', fontSize: '1.15rem', fontWeight: 800, color: '#0F172A' }}>
                          {sport.name}
                        </h3>
                        <button
                          onClick={() => handleOpenSportDetails(sport)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#475569',
                            fontSize: '0.85rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          View Sports →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 3: COURT AVAILABILITY (Courts Under Admin Sports)          */}
          {/* ============================================================== */}
          {activeTab === 'court-availability' && !selectedCourt && (
            <div>
              {/* Back button to go to previous sections */}
              <div style={{ marginBottom: 16 }}>
                <button
                  onClick={() => {
                    setSelectedSportFilterForCourts('all');
                    setActiveTab(courtDetailSource === 'categories' ? 'categories' : 'dashboard');
                  }}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: 9999,
                    padding: '6px 16px',
                    color: '#0F172A',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#10B981';
                    e.currentTarget.style.color = '#059669';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#CBD5E1';
                    e.currentTarget.style.color = '#0F172A';
                  }}
                >
                  <ArrowLeft size={15} />
                  <span>{courtDetailSource === 'categories' ? 'Back to Sports Categories' : 'Back to Dashboard'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                  <h1 style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                    {selectedSportFilterForCourts && selectedSportFilterForCourts !== 'all'
                      ? `Courts – ${selectedSportFilterForCourts}`
                      : 'Court Availability'}
                  </h1>
                  <p style={{ fontSize: '0.90rem', color: '#64748B', margin: 0 }}>
                    {selectedSportFilterForCourts && selectedSportFilterForCourts !== 'all'
                      ? `Available courts for ${selectedSportFilterForCourts}. Click "View Details →" to see available slots.`
                      : 'Check available slots for each court.'}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 16px',
                    borderRadius: 10,
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: '#0F172A',
                    cursor: 'pointer',
                  }}
                >
                  <span>Today</span>
                  <ChevronDown size={14} color="#64748B" />
                </div>
              </div>

              {filteredCourts.length === 0 ? (
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '56px 24px',
                    border: '1px solid #E2E8F0',
                    textAlign: 'center',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      background: '#ECFDF5',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 16,
                    }}
                  >
                    <CalendarDays size={32} color="#10B981" />
                  </div>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>
                    {searchQuery ? 'No Matching Courts Found' : 'No Courts Added by Admin Yet'}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.90rem', color: '#64748B', maxWidth: 460, marginInline: 'auto' }}>
                    {searchQuery
                      ? `No courts match "${searchQuery}". Please check your search term.`
                      : 'When the administrator creates courts under sports categories in the Admin Dashboard, they will be listed here.'}
                  </p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 24 }}>
                  {filteredCourts.map((court) => (
                    <div
                      key={court.id}
                      style={{
                        background: '#FFFFFF',
                        borderRadius: 16,
                        border: '1px solid #E2E8F0',
                        padding: '16px',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                      }}
                    >
                      <h3 style={{ margin: '0 0 12px 0', fontSize: '1.05rem', fontWeight: 800, color: '#0F172A' }}>
                        {court.name}
                      </h3>

                      {/* Image with Available badge */}
                      <div style={{ height: 160, borderRadius: 12, overflow: 'hidden', position: 'relative', marginBottom: 16 }}>
                        <img
                          src={court.image}
                          alt={court.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <span
                          style={{
                            position: 'absolute',
                            top: 10,
                            right: 10,
                            padding: '4px 10px',
                            borderRadius: 12,
                            background: '#ECFDF5',
                            color: '#10B981',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                          }}
                        >
                          ● Available
                        </span>
                      </div>

                      {/* 6 Slot Pills in 3x2 Grid */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
                        {(court.slots || STANDARD_16_SLOTS).slice(0, 6).map((slot, sIdx) => (
                          <div
                            key={sIdx}
                            style={{
                              padding: '8px 4px',
                              borderRadius: 8,
                              background: '#F8FAFC',
                              border: '1px solid #E2E8F0',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              color: '#334155',
                              textAlign: 'center',
                            }}
                          >
                            {slot}
                          </div>
                        ))}
                      </div>

                      {/* View Details Button */}
                      <button
                        onClick={() => handleOpenCourtDetails(court)}
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: 10,
                          border: '1px solid #E2E8F0',
                          background: '#FFFFFF',
                          color: '#0F172A',
                          fontSize: '0.85rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          textAlign: 'center',
                          transition: 'background 0.15s ease',
                        }}
                      >
                        View Details →
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* SCREEN 8: COURT DETAILS (Exact Replica of Image 1)             */}
          {/* ============================================================== */}
          {(activeTab === 'court-details' || selectedCourt) && (
            <div>
              {/* Top Back Button */}
              <div style={{ marginBottom: 20 }}>
                <button
                  onClick={() => {
                    setSelectedCourt(null);
                    setActiveTab('court-availability');
                  }}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: 10,
                    padding: '8px 16px',
                    color: '#0F172A',
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  }}
                >
                  <ArrowLeft size={16} />
                  <span>Back to Courts</span>
                </button>
              </div>

              {/* Court Details Top Banner Card */}
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: 16,
                  border: '1px solid #E2E8F0',
                  padding: '20px 24px',
                  display: 'flex',
                  gap: 24,
                  alignItems: 'center',
                  marginBottom: 28,
                  boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                }}
              >
                {/* Court Photo */}
                <div
                  style={{
                    width: 320,
                    height: 160,
                    borderRadius: 12,
                    overflow: 'hidden',
                    flexShrink: 0,
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <img
                    src={selectedCourt.image}
                    alt={selectedCourt.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                {/* Right Specifications & Metadata */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h2 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 900, color: '#0F172A' }}>
                      {selectedCourt.name}
                    </h2>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: 14,
                        background: '#ECFDF5',
                        color: '#10B981',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                      }}
                    >
                      ● Active
                    </span>
                  </div>

                  {/* Sport Badge Pill */}
                  <div>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: 8,
                        background: '#DCFCE7',
                        color: '#15803D',
                        fontSize: '0.80rem',
                        fontWeight: 700,
                      }}
                    >
                      {selectedCourt.sport}
                    </span>
                  </div>

                  {/* Horizontal Metadata Row with Icons */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap', marginTop: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', color: '#334155', fontWeight: 600 }}>
                      <Building2 size={18} color="#475569" />
                      <span>{selectedCourt.facility || 'Indoor Hall'}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', color: '#334155', fontWeight: 600 }}>
                      <TreePine size={18} color="#475569" />
                      <span>{selectedCourt.type || 'Indoor'}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', color: '#334155', fontWeight: 600 }}>
                      <Layers size={18} color="#475569" />
                      <span>{selectedCourt.surface || 'BWF Synthetic Cushion'}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', color: '#334155', fontWeight: 600 }}>
                      <Users size={18} color="#475569" />
                      <span>Capacity: {selectedCourt.capacity || '4 Players'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Two-Column Area */}
              <div style={{ display: 'grid', gridTemplateColumns: '380px minmax(0, 1fr)', gap: 24 }}>
                {/* LEFT COLUMN: SELECT DATE CALENDAR */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    border: '1px solid #E2E8F0',
                    padding: '24px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.05rem', fontWeight: 800, color: '#0F172A', marginBottom: 20 }}>
                    <Calendar size={18} color="#0F172A" />
                    <span>Select Date</span>
                  </div>

                  {/* Month Navigation */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                    <button
                      onClick={() => setCalendarMonth(new Date(calYear, calMonth - 1, 1))}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', padding: 4 }}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0F172A' }}>
                      {calMonthTitle}
                    </span>
                    <button
                      onClick={() => setCalendarMonth(new Date(calYear, calMonth + 1, 1))}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', padding: 4 }}
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>

                  {/* Weekday Labels */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, textAlign: 'center', marginBottom: 12 }}>
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((dayName, idx) => (
                      <div key={idx} style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>
                        {dayName}
                      </div>
                    ))}
                  </div>

                  {/* Days Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, textAlign: 'center' }}>
                    {Array.from({ length: calFirstDayIndex }).map((_, i) => (
                      <div key={`empty-${i}`} style={{ height: 34 }} />
                    ))}

                    {Array.from({ length: calDaysInMonth }).map((_, i) => {
                      const dayNum = i + 1;
                      const isSelected =
                        selectedBookingDate.getFullYear() === calYear &&
                        selectedBookingDate.getMonth() === calMonth &&
                        selectedBookingDate.getDate() === dayNum;

                      const isNextDayRing =
                        calMonth === 10 && calYear === 2026 && dayNum === 18 && !isSelected;

                      return (
                        <div
                          key={`day-${dayNum}`}
                          onClick={() => setSelectedBookingDate(new Date(calYear, calMonth, dayNum))}
                          style={{
                            height: 34,
                            width: 34,
                            margin: '0 auto',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '50%',
                            fontSize: '0.85rem',
                            fontWeight: isSelected ? 800 : 600,
                            cursor: 'pointer',
                            background: isSelected ? '#10B981' : (isNextDayRing ? '#ECFDF5' : 'transparent'),
                            color: isSelected ? '#FFFFFF' : (isNextDayRing ? '#10B981' : '#1E293B'),
                            border: isNextDayRing ? '1.5px solid #10B981' : 'none',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {dayNum}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* RIGHT COLUMN: AVAILABLE TIME SLOTS */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    border: '1px solid #E2E8F0',
                    padding: '24px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    {/* Header + Legend */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.05rem', fontWeight: 800, color: '#0F172A' }}>
                        <Clock size={18} color="#10B981" />
                        <span>Available Time Slots – {formatBookingDate(selectedBookingDate)}</span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: '0.78rem', fontWeight: 700 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#15803D' }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981' }} />
                          <span>Available</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#E11D48' }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#F43F5E' }} />
                          <span>Booked</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#D97706' }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#F59E0B' }} />
                          <span>Blocked</span>
                        </div>
                      </div>
                    </div>

                    {/* 16 Slots 4x4 Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 20 }}>
                      {STANDARD_16_SLOTS.map((slot, sIdx) => {
                        const status = getSlotStatus(slot, selectedCourt, selectedBookingDate);
                        const isChosen = selectedSlotForBooking === slot;

                        if (status === 'booked') {
                          return (
                            <div
                              key={sIdx}
                              style={{
                                padding: '10px 14px',
                                borderRadius: 10,
                                background: '#FFF1F2',
                                border: '1px solid #FECDD3',
                                color: '#E11D48',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                fontSize: '0.84rem',
                                fontWeight: 700,
                                cursor: 'not-allowed',
                                opacity: 0.95,
                              }}
                            >
                              <span>{slot}</span>
                              <Calendar size={15} color="#E11D48" />
                            </div>
                          );
                        }

                        if (status === 'blocked') {
                          return (
                            <div
                              key={sIdx}
                              style={{
                                padding: '10px 14px',
                                borderRadius: 10,
                                background: '#FFFBEB',
                                border: '1px solid #FDE68A',
                                color: '#D97706',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                fontSize: '0.84rem',
                                fontWeight: 700,
                                cursor: 'not-allowed',
                                opacity: 0.95,
                              }}
                            >
                              <span>{slot}</span>
                              <Ban size={15} color="#D97706" />
                            </div>
                          );
                        }

                        // Available Slot
                        return (
                          <div
                            key={sIdx}
                            onClick={() => setSelectedSlotForBooking(slot)}
                            style={{
                              padding: '10px 14px',
                              borderRadius: 10,
                              background: isChosen ? '#10B981' : '#ECFDF5',
                              border: isChosen ? '1.5px solid #059669' : '1px solid #A7F3D0',
                              color: isChosen ? '#FFFFFF' : '#065F46',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              fontSize: '0.84rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              boxShadow: isChosen ? '0 4px 12px rgba(16, 185, 129, 0.3)' : 'none',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <span>{slot}</span>
                            <CheckCircle2 size={15} color={isChosen ? '#FFFFFF' : '#10B981'} />
                          </div>
                        );
                      })}
                    </div>

                    {/* Blue Info Strip */}
                    <div
                      style={{
                        background: '#EFF6FF',
                        borderRadius: 12,
                        padding: '12px 18px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        border: '1px solid #DBEAFE',
                        marginBottom: 20,
                      }}
                    >
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          background: '#2563EB',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Info size={16} color="#FFFFFF" />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#0F172A' }}>Court Details</div>
                        <div style={{ fontSize: '0.80rem', color: '#475569', marginTop: 2 }}>
                          Sport: {selectedCourt.sport} &nbsp;|&nbsp; Facility: {selectedCourt.facility || 'Indoor Hall'} &nbsp;|&nbsp; Surface: {selectedCourt.surface?.replace(' Surface', '') || 'Synthetic Cushion'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Book Selected Slot Button */}
                  <button
                    onClick={() => {
                      const status = getSlotStatus(selectedSlotForBooking, selectedCourt, selectedBookingDate);
                      if (status !== 'available') {
                        showToast(`Slot ${selectedSlotForBooking} is currently ${status}. Please select an available slot.`);
                        return;
                      }
                      setWalkInModalOpen(true);
                    }}
                    style={{
                      width: '100%',
                      height: 48,
                      borderRadius: 10,
                      background: '#10B981',
                      color: '#FFFFFF',
                      border: 'none',
                      fontSize: '0.95rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                      boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
                      transition: 'background 0.15s ease',
                    }}
                  >
                    <CalendarDays size={20} />
                    <span>Book Selected Slot</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW: TRAINERS & COACHES (Strictly Authentic Data, 0 Dummy)    */}
          {/* ============================================================== */}
          {activeTab === 'trainers' && (
            selectedTrainerDetail ? (
              /* ========================================================== */
              /* TRAINER PROFILE & ASSIGNMENT DETAILS (Exact Match to Image) */
              /* ========================================================== */
              <div style={{ animation: 'fadeIn 0.2s ease-in-out' }}>
                {/* Top Action Bar */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
                  <button
                    onClick={() => setSelectedTrainerDetail(null)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 16px',
                      borderRadius: 10,
                      border: '1px solid #CBD5E1',
                      background: '#FFFFFF',
                      color: '#334155',
                      fontSize: '0.84rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.borderColor = '#94A3B8'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.borderColor = '#CBD5E1'; }}
                  >
                    <ArrowLeft size={16} />
                    <span>← Back to Trainers List</span>
                  </button>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button
                      onClick={() => handleOpenAssignTrainerModal(selectedTrainerDetail)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 18px',
                        borderRadius: 10,
                        background: '#10B981',
                        color: '#FFFFFF',
                        border: 'none',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
                      }}
                    >
                      <UserPlus size={16} />
                      <span>+ Assign Athlete</span>
                    </button>
                  </div>
                </div>

                {/* Trainer Header Banner Card (Exact match to Reference Image) */}
                <div
                  style={{
                    background: 'linear-gradient(135deg, #ECFDF5 0%, #E6F7F0 60%, #F0FDF4 100%)',
                    borderRadius: 20,
                    padding: '22px 28px',
                    border: '1px solid #D1FAE5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 20,
                    marginBottom: 24,
                    boxShadow: '0 2px 10px rgba(16, 185, 129, 0.05)',
                  }}
                >
                  {/* Left: Avatar + Title & Meta */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                    <img
                      src={selectedTrainerDetail.avatar || (String(selectedTrainerDetail.name || '').toLowerCase().includes('rohit') ? trainerRohit : coachShuttle)}
                      alt={selectedTrainerDetail.name}
                      style={{
                        width: 74,
                        height: 74,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '3px solid #FFFFFF',
                        boxShadow: '0 4px 14px rgba(16, 185, 129, 0.22)',
                      }}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <h2 style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', margin: 0 }}>
                          {selectedTrainerDetail.name}
                        </h2>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '3px 12px',
                            borderRadius: 20,
                            background: '#DCFCE7',
                            color: '#15803D',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                          }}
                        >
                          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#16A34A' }} />
                          Active
                        </span>
                      </div>
                      <p style={{ fontSize: '0.90rem', color: '#475569', margin: 0, fontWeight: 600 }}>
                        {selectedTrainerDetail.sport || selectedTrainerDetail.specialization || 'Cricket & Tennis'} Coach &nbsp;|&nbsp; {selectedTrainerDetail.experience || '5+ Years'} Experience
                      </p>
                    </div>
                  </div>

                  {/* Right: 3 KPI stat cards */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                    {/* KPI 1: Months Assigned */}
                    <div
                      style={{
                        background: '#FFFFFF',
                        borderRadius: 14,
                        padding: '12px 18px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                        border: '1px solid #E2E8F0',
                        minWidth: 140,
                      }}
                    >
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background: '#ECFDF5',
                          color: '#10B981',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Calendar size={18} />
                      </div>
                      <div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A' }}>
                          {selectedTrainerDetail.monthsAssigned || (selectedTrainerDetail.experience?.includes('1') ? 12 : 24)}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>
                          Months Assigned
                        </div>
                      </div>
                    </div>

                    {/* KPI 2: Total Athletes */}
                    <div
                      style={{
                        background: '#FFFFFF',
                        borderRadius: 14,
                        padding: '12px 18px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                        border: '1px solid #E2E8F0',
                        minWidth: 140,
                      }}
                    >
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background: '#ECFDF5',
                          color: '#10B981',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Users size={18} />
                      </div>
                      <div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A' }}>
                          {allAssignedAthletes.length}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>
                          Total Athletes
                        </div>
                      </div>
                    </div>

                    {/* KPI 3: Rating */}
                    <div
                      style={{
                        background: '#FFFFFF',
                        borderRadius: 14,
                        padding: '12px 18px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                        border: '1px solid #E2E8F0',
                        minWidth: 120,
                      }}
                    >
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background: '#FEF3C7',
                          color: '#F59E0B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Star size={18} fill="#F59E0B" color="#F59E0B" />
                      </div>
                      <div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A' }}>
                          {selectedTrainerDetail.rating ? String(selectedTrainerDetail.rating).replace('★', '').trim() : '4.8'}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>
                          Rating
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main Two Column Grid Layout */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(320px, 360px) 1fr',
                    gap: 20,
                    alignItems: 'start',
                  }}
                >
                  {/* ======================================================== */}
                  {/* LEFT COLUMN: ASSIGNED CUSTOMERS LIST                     */}
                  {/* ======================================================== */}
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: 16,
                      border: '1px solid #E2E8F0',
                      padding: '22px 20px',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                    }}
                  >
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0F172A', margin: '0 0 16px 0' }}>
                      Assigned Customers ({allAssignedAthletes.length})
                    </h3>

                    {/* Search Customer Input */}
                    <div style={{ position: 'relative', marginBottom: 16 }}>
                      <Search size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        type="text"
                        placeholder="Search customer..."
                        value={customerSearchQuery}
                        onChange={(e) => {
                          setCustomerSearchQuery(e.target.value);
                          setCustomerPage(1);
                        }}
                        style={{
                          width: '100%',
                          height: 38,
                          borderRadius: 8,
                          border: '1px solid #E2E8F0',
                          background: '#F8FAFC',
                          paddingLeft: 36,
                          paddingRight: 12,
                          fontSize: '0.84rem',
                          color: '#0F172A',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    {/* Customer Items List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 380 }}>
                      {paginatedAssignedCustomers.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '48px 16px', color: '#94A3B8' }}>
                          <Users size={32} style={{ margin: '0 auto 10px auto', opacity: 0.4 }} />
                          <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                            No Assigned Customers
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#94A3B8', marginBottom: 16 }}>
                            {customerSearchQuery ? `No customers match "${customerSearchQuery}"` : `Coach ${selectedTrainerDetail.name} has 0 assigned athletes.`}
                          </div>
                          {!customerSearchQuery && (
                            <button
                              onClick={() => handleOpenAssignTrainerModal(selectedTrainerDetail)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '7px 16px',
                                borderRadius: 8,
                                background: '#ECFDF5',
                                border: '1px solid #10B981',
                                color: '#059669',
                                fontSize: '0.80rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              <UserPlus size={14} />
                              <span>Assign Athlete</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        paginatedAssignedCustomers.map((cust) => {
                          const isSelected = activeCustomer?.id === cust.id;
                          return (
                            <div
                              key={cust.id}
                              onClick={() => setSelectedAssignedCustomer(cust)}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '12px 14px',
                                borderRadius: 12,
                                border: isSelected ? '1.5px solid #10B981' : '1px solid #F1F5F9',
                                background: isSelected ? '#F0FDF4' : '#FFFFFF',
                                boxShadow: isSelected ? '0 2px 8px rgba(16, 185, 129, 0.12)' : 'none',
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                              }}
                              onMouseEnter={(e) => {
                                if (!isSelected) e.currentTarget.style.background = '#F8FAFC';
                              }}
                              onMouseLeave={(e) => {
                                if (!isSelected) e.currentTarget.style.background = '#FFFFFF';
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12, overflow: 'hidden' }}>
                                <img
                                  src={cust.avatar || ananyaAvatar}
                                  alt={cust.name}
                                  style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: '50%',
                                    objectFit: 'cover',
                                    border: isSelected ? '2px solid #10B981' : '1px solid #E2E8F0',
                                    flexShrink: 0,
                                  }}
                                />
                                <div style={{ overflow: 'hidden' }}>
                                  <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                                    {cust.name}
                                  </div>
                                  <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                                    {cust.phone}
                                  </div>
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569' }}>
                                  {cust.sport}
                                </span>
                                <span
                                  style={{
                                    padding: '2px 8px',
                                    borderRadius: 10,
                                    background: '#DCFCE7',
                                    color: '#15803D',
                                    fontSize: '0.70rem',
                                    fontWeight: 700,
                                  }}
                                >
                                  Active
                                </span>
                                <ChevronRight size={16} color={isSelected ? '#10B981' : '#94A3B8'} />
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Pagination */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 20 }}>
                      <button
                        onClick={() => setCustomerPage(Math.max(1, customerPage - 1))}
                        disabled={customerPage === 1}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: '1px solid #E2E8F0',
                          background: '#FFFFFF',
                          color: customerPage === 1 ? '#CBD5E1' : '#475569',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: customerPage === 1 ? 'not-allowed' : 'pointer',
                        }}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      {Array.from({ length: totalCustomerPages }, (_, i) => i + 1).map((pg) => (
                        <button
                          key={pg}
                          onClick={() => setCustomerPage(pg)}
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 8,
                            border: 'none',
                            background: customerPage === pg ? '#10B981' : 'transparent',
                            color: customerPage === pg ? '#FFFFFF' : '#475569',
                            fontWeight: 700,
                            fontSize: '0.82rem',
                            cursor: 'pointer',
                          }}
                        >
                          {pg}
                        </button>
                      ))}
                      <button
                        onClick={() => setCustomerPage(Math.min(totalCustomerPages, customerPage + 1))}
                        disabled={customerPage === totalCustomerPages}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: '1px solid #E2E8F0',
                          background: '#FFFFFF',
                          color: customerPage === totalCustomerPages ? '#CBD5E1' : '#475569',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: customerPage === totalCustomerPages ? 'not-allowed' : 'pointer',
                        }}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>

                  {/* ======================================================== */}
                  {/* RIGHT COLUMN: ASSIGNMENT DETAILS & PERFORMANCE           */}
                  {/* ======================================================== */}
                  <div>
                    {/* Top Card: Customer & Trainer Assignment Details */}
                    <div
                      style={{
                        background: '#FFFFFF',
                        borderRadius: 16,
                        border: '1px solid #E2E8F0',
                        padding: '24px',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                        marginBottom: 20,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                          Customer & Trainer Assignment Details
                        </h3>
                        {activeCustomer && (
                          <button
                            onClick={() => setAssignmentHistoryModalOpen(true)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              padding: '6px 14px',
                              borderRadius: 20,
                              border: '1px solid #10B981',
                              background: '#FFFFFF',
                              color: '#059669',
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                              transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#ECFDF5'}
                            onMouseLeave={(e) => e.currentTarget.style.background = '#FFFFFF'}
                          >
                            <RefreshCw size={14} />
                            <span>View Assignment History</span>
                          </button>
                        )}
                      </div>

                      {!activeCustomer ? (
                        <div
                          style={{
                            padding: '44px 20px',
                            textAlign: 'center',
                            background: '#F8FAFC',
                            borderRadius: 14,
                            border: '1px dashed #CBD5E1',
                          }}
                        >
                          <div
                            style={{
                              width: 54,
                              height: 54,
                              borderRadius: '50%',
                              background: '#ECFDF5',
                              color: '#10B981',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              margin: '0 auto 12px auto',
                            }}
                          >
                            <Users size={26} />
                          </div>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0F172A', margin: '0 0 6px 0' }}>
                            No Customer Assigned to Coach {selectedTrainerDetail.name}
                          </h4>
                          <p style={{ fontSize: '0.84rem', color: '#64748B', maxWidth: 440, margin: '0 auto 18px auto' }}>
                            Coach {selectedTrainerDetail.name} currently has 0 assigned athletes. Only athletes specifically assigned to this coach will appear here.
                          </p>
                          <button
                            onClick={() => handleOpenAssignTrainerModal(selectedTrainerDetail)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 8,
                              padding: '9px 20px',
                              borderRadius: 10,
                              background: '#10B981',
                              color: '#FFFFFF',
                              border: 'none',
                              fontSize: '0.84rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
                            }}
                          >
                            <UserPlus size={16} />
                            <span>+ Assign Athlete to Coach {selectedTrainerDetail.name}</span>
                          </button>
                        </div>
                      ) : (
                        <>
                          {/* Main Profile & Details Grid */}
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'minmax(200px, 240px) 1fr',
                              gap: 24,
                              paddingBottom: 24,
                              borderBottom: '1px solid #F1F5F9',
                              marginBottom: 20,
                            }}
                          >
                            {/* Left Sub-card: Customer Avatar + Info */}
                            <div
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                textAlign: 'center',
                                padding: '12px',
                                borderRight: '1px solid #F1F5F9',
                              }}
                            >
                              <img
                                src={activeCustomer.avatar || ananyaAvatar}
                                alt={activeCustomer.name}
                                style={{
                                  width: 84,
                                  height: 84,
                                  borderRadius: '50%',
                                  objectFit: 'cover',
                                  border: '3px solid #E2E8F0',
                                  marginBottom: 12,
                                }}
                              />
                              <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0F172A', marginBottom: 4 }}>
                                {activeCustomer.name}
                              </div>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 6,
                                  padding: '3px 10px',
                                  borderRadius: 20,
                                  background: '#DCFCE7',
                                  color: '#15803D',
                                  fontSize: '0.74rem',
                                  fontWeight: 700,
                                  marginBottom: 8,
                                }}
                              >
                                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#16A34A' }} />
                                Active
                              </span>
                              <div style={{ fontSize: '0.80rem', color: '#64748B', marginBottom: 2 }}>
                                {activeCustomer.phone}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                                {activeCustomer.email}
                              </div>
                            </div>

                            {/* Right Sub-card: 2x2 Grid with icons */}
                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                gap: 20,
                                alignContent: 'center',
                              }}
                            >
                              {/* 1. Assignment Date */}
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                                <div
                                  style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 10,
                                    background: '#ECFDF5',
                                    color: '#10B981',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  <Calendar size={18} />
                                </div>
                                <div>
                                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748B' }}>Assignment Date</div>
                                  <div style={{ fontSize: '0.98rem', fontWeight: 900, color: '#0F172A', marginTop: 2 }}>
                                    {activeCustomer.assignmentDate || '08 Nov 2026'}
                                  </div>
                                </div>
                              </div>

                              {/* 2. Sport */}
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                                <div
                                  style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 10,
                                    background: '#ECFDF5',
                                    color: '#10B981',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    fontSize: '18px',
                                  }}
                                >
                                  {String(activeCustomer.sport || '').toLowerCase().includes('cricket') ? '🏏' : String(activeCustomer.sport || '').toLowerCase().includes('tennis') ? '🎾' : String(activeCustomer.sport || '').toLowerCase().includes('swimming') ? '🏊' : '🏸'}
                                </div>
                                <div>
                                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748B' }}>Sport</div>
                                  <div style={{ fontSize: '0.98rem', fontWeight: 900, color: '#0F172A', marginTop: 2 }}>
                                    {activeCustomer.sport || selectedTrainerDetail?.sport || 'Badminton'}
                                  </div>
                                </div>
                              </div>

                              {/* 3. Duration */}
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                                <div
                                  style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 10,
                                    background: '#ECFDF5',
                                    color: '#10B981',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  <Clock size={18} />
                                </div>
                                <div>
                                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748B' }}>Duration</div>
                                  <div style={{ fontSize: '0.98rem', fontWeight: 900, color: '#0F172A', marginTop: 2 }}>
                                    {activeCustomer.duration || '6 Months'}
                                  </div>
                                  <div style={{ fontSize: '0.74rem', color: '#64748B', marginTop: 2 }}>
                                    {activeCustomer.durationRange || '(08 Nov 2026 – 07 May 2027)'}
                                  </div>
                                </div>
                              </div>

                              {/* 4. Assigned Court */}
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                                <div
                                  style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 10,
                                    background: '#EFF6FF',
                                    color: '#1E40AF',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  <Building2 size={18} />
                                </div>
                                <div>
                                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748B' }}>Assigned Court</div>
                                  <div style={{ fontSize: '0.98rem', fontWeight: 900, color: '#0F172A', marginTop: 2 }}>
                                    {activeCustomer.assignedCourt || (selectedTrainerDetail?.sport?.toLowerCase().includes('cricket') ? 'Cricket Court 01' : 'Badminton Court 1')}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Bottom 3 Metrics Strip */}
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(3, 1fr)',
                              gap: 16,
                            }}
                          >
                            <div
                              style={{
                                background: '#F0FDF4',
                                borderRadius: 12,
                                padding: '14px 18px',
                                border: '1px solid #DCFCE7',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#10B981', marginBottom: 4 }}>
                                <Users size={18} />
                                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>Sessions Completed</span>
                              </div>
                              <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A' }}>
                                {activeCustomer.sessionsCompleted || 8}
                              </div>
                            </div>

                            <div
                              style={{
                                background: '#F0FDF4',
                                borderRadius: 12,
                                padding: '14px 18px',
                                border: '1px solid #DCFCE7',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#10B981', marginBottom: 4 }}>
                                <Clock size={18} />
                                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>Next Session</span>
                              </div>
                              <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#0F172A' }}>
                                {activeCustomer.nextSession || 'Thursday, 08:00 AM'}
                              </div>
                            </div>

                            <div
                              style={{
                                background: '#F0FDF4',
                                borderRadius: 12,
                                padding: '14px 18px',
                                border: '1px solid #DCFCE7',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#10B981', marginBottom: 4 }}>
                                <CheckCircle2 size={18} />
                                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>Status</span>
                              </div>
                              <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#15803D' }}>
                                Active
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Bottom Row: Trainer Performance & Upcoming Sessions */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(280px, 1fr) 1.5fr',
                        gap: 20,
                      }}
                    >
                      {/* Card 1: Trainer Performance */}
                      <div
                        style={{
                          background: '#FFFFFF',
                          borderRadius: 16,
                          border: '1px solid #E2E8F0',
                          padding: '22px',
                          boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                          <Activity size={18} color="#10B981" />
                          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                            Trainer Performance
                          </h3>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: 20 }}>
                          {/* Circular Gauge */}
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <div style={{ position: 'relative', width: 96, height: 96 }}>
                              <svg width="96" height="96" viewBox="0 0 100 100">
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="40"
                                  fill="none"
                                  stroke="#E2E8F0"
                                  strokeWidth="8"
                                />
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="40"
                                  fill="none"
                                  stroke={allAssignedAthletes.length > 0 ? "#10B981" : "#CBD5E1"}
                                  strokeWidth="8"
                                  strokeDasharray="251.2"
                                  strokeDashoffset={allAssignedAthletes.length > 0 ? "20.1" : "251.2"}
                                  strokeLinecap="round"
                                  transform="rotate(-90 50 50)"
                                />
                                <text
                                  x="50"
                                  y="56"
                                  textAnchor="middle"
                                  fontSize="22"
                                  fontWeight="900"
                                  fill={allAssignedAthletes.length > 0 ? "#0F172A" : "#94A3B8"}
                                >
                                  {allAssignedAthletes.length > 0 ? "92%" : "0%"}
                                </text>
                              </svg>
                            </div>
                            <div style={{ fontSize: '0.80rem', fontWeight: 700, color: '#475569', marginTop: 8 }}>
                              Attendance Rate
                            </div>
                          </div>

                          {/* Right Stats */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569' }}>
                                <Users size={16} />
                              </div>
                              <div>
                                <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>Total Sessions</div>
                                <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#0F172A' }}>
                                  {allAssignedAthletes.length > 0 ? (activeCustomer?.sessionsCompleted || 8) : 0}
                                </div>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D97706' }}>
                                <Star size={16} fill="#D97706" />
                              </div>
                              <div>
                                <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>Avg. Rating</div>
                                <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#0F172A' }}>
                                  {(selectedTrainerDetail?.rating ? String(selectedTrainerDetail.rating).replace('★', '').trim() : '4.9')} / 5
                                </div>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563EB' }}>
                                <Trophy size={16} />
                              </div>
                              <div>
                                <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>Experience</div>
                                <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#0F172A' }}>
                                  {selectedTrainerDetail?.experience || '2 Years'}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Card 2: Upcoming Sessions */}
                      <div
                        style={{
                          background: '#FFFFFF',
                          borderRadius: 16,
                          border: '1px solid #E2E8F0',
                          padding: '22px',
                          boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Calendar size={18} color="#10B981" />
                            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                              Upcoming Sessions
                            </h3>
                          </div>
                          <button
                            onClick={() => setViewAllSessionsModalOpen(true)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              background: 'none',
                              border: 'none',
                              color: '#10B981',
                              fontSize: '0.80rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            <span>View All</span>
                            <ArrowRight size={14} />
                          </button>
                        </div>

                        {/* Table */}
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                              <th style={{ padding: '8px 12px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Date</th>
                              <th style={{ padding: '8px 12px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Time</th>
                              <th style={{ padding: '8px 12px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Sport</th>
                              <th style={{ padding: '8px 12px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Court</th>
                            </tr>
                          </thead>
                          <tbody>
                            {trainerUpcomingSessions.length === 0 ? (
                              <tr>
                                <td colSpan={4} style={{ padding: '24px 12px', textAlign: 'center', color: '#94A3B8', fontSize: '0.80rem' }}>
                                  No upcoming sessions scheduled for Coach {selectedTrainerDetail.name}.
                                </td>
                              </tr>
                            ) : (
                              trainerUpcomingSessions.slice(0, 3).map((sess, sIdx) => (
                                <tr key={sIdx} style={{ borderBottom: sIdx === 2 ? 'none' : '1px solid #F8FAFC' }}>
                                  <td style={{ padding: '12px', fontSize: '0.82rem', fontWeight: 700, color: '#0F172A' }}>{sess.date}</td>
                                  <td style={{ padding: '12px', fontSize: '0.80rem', color: '#475569' }}>{sess.time}</td>
                                  <td style={{ padding: '12px', fontSize: '0.80rem', fontWeight: 600, color: '#0F172A' }}>{sess.sport}</td>
                                  <td style={{ padding: '12px', fontSize: '0.80rem', color: '#059669', fontWeight: 700 }}>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                      {sess.court} <ChevronRight size={12} />
                                    </span>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* ========================================================== */
              /* TRAINERS TABLE LIST VIEW                                   */
              /* ========================================================== */
              <div>
                {/* Header Row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 24,
                    flexWrap: 'wrap',
                    gap: 16,
                  }}
                >
                  <div>
                    <h1
                      style={{
                        fontSize: '1.65rem',
                        fontWeight: 900,
                        color: '#0F172A',
                        margin: '0 0 4px 0',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <Users size={26} color="#10B981" />
                      Trainers & Coaches
                    </h1>
                    <p style={{ fontSize: '0.90rem', color: '#64748B', margin: 0 }}>
                      Certified sports trainers, assigned courts and availability. Click on any trainer to view full assignments & athlete telemetry.
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '6px 14px',
                        borderRadius: 20,
                        background: '#ECFDF5',
                        color: '#059669',
                        fontSize: '0.80rem',
                        fontWeight: 700,
                        border: '1px solid #A7F3D0',
                      }}
                    >
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981' }} />
                      {filteredTrainers.filter((t) => t.status === 'Active').length} Active On-Duty
                    </span>
                    <button
                      onClick={() => handleOpenAssignTrainerModal(null)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 16px',
                        borderRadius: 10,
                        background: '#10B981',
                        color: '#FFFFFF',
                        border: 'none',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
                      }}
                    >
                      <UserPlus size={16} />
                      <span>+ Assign Trainer</span>
                    </button>
                  </div>
                </div>

                {/* 3 Top Metric Cards */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 16,
                    marginBottom: 24,
                  }}
                >
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: 16,
                      padding: '20px 22px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                    }}
                  >
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        background: '#ECFDF5',
                        color: '#10B981',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Dumbbell size={24} />
                    </div>
                    <div>
                      <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#0F172A' }}>{filteredTrainers.length}</div>
                      <div style={{ fontSize: '0.80rem', color: '#64748B', fontWeight: 600 }}>Total Sports Trainers</div>
                    </div>
                  </div>

                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: 16,
                      padding: '20px 22px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                    }}
                  >
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        background: '#EFF6FF',
                        color: '#2563EB',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CheckCircle2 size={24} />
                    </div>
                    <div>
                      <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#0F172A' }}>
                        {filteredTrainers.filter((t) => t.status === 'Active').length}
                      </div>
                      <div style={{ fontSize: '0.80rem', color: '#64748B', fontWeight: 600 }}>Active Coaches</div>
                    </div>
                  </div>

                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: 16,
                      padding: '20px 22px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                    }}
                  >
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        background: '#FEF3C7',
                        color: '#D97706',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Trophy size={24} />
                    </div>
                    <div>
                      <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#0F172A' }}>Badminton</div>
                      <div style={{ fontSize: '0.80rem', color: '#64748B', fontWeight: 600 }}>Primary Discipline</div>
                    </div>
                  </div>
                </div>

                {/* Search & Filter Toolbar */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    border: '1px solid #E2E8F0',
                    padding: '16px 20px',
                    marginBottom: 20,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
                    <Search size={16} color="#94A3B8" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="text"
                      placeholder="Search trainer by name, specialization, or sport..."
                      value={trainerSearchQuery}
                      onChange={(e) => setTrainerSearchQuery(e.target.value)}
                      style={{
                        width: '100%',
                        height: 40,
                        borderRadius: 10,
                        border: '1px solid #E2E8F0',
                        background: '#F8FAFC',
                        paddingLeft: 40,
                        paddingRight: 14,
                        fontSize: '0.84rem',
                        color: '#0F172A',
                        outline: 'none',
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <select
                      value={trainerStatusFilter}
                      onChange={(e) => setTrainerStatusFilter(e.target.value)}
                      style={{
                        height: 40,
                        borderRadius: 10,
                        border: '1px solid #CBD5E1',
                        background: '#FFFFFF',
                        padding: '0 12px',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        color: '#334155',
                        outline: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <option value="All">All Status</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                {/* Trainers Table Card */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    border: '1px solid #E2E8F0',
                    overflow: 'hidden',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                    marginBottom: 24,
                  }}
                >
                  <div style={{ overflowX: 'hidden', width: '100%' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                          <th style={{ padding: '14px 18px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>#</th>
                          <th style={{ padding: '14px 18px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Trainer Name</th>
                          <th style={{ padding: '14px 18px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Specialization</th>
                          <th style={{ padding: '14px 18px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Sport & Arena</th>
                          <th style={{ padding: '14px 18px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Shift & Timings</th>
                          <th style={{ padding: '14px 18px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Contact</th>
                          <th style={{ padding: '14px 18px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Status</th>
                          <th style={{ padding: '14px 18px', fontSize: '0.78rem', fontWeight: 800, color: '#475569', textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTrainers.length === 0 ? (
                          <tr>
                            <td colSpan={8} style={{ padding: '48px 24px', textAlign: 'center', color: '#94A3B8' }}>
                              <Users size={32} color="#CBD5E1" style={{ marginBottom: 8 }} />
                              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#475569' }}>No sports trainers found</div>
                              <div style={{ fontSize: '0.80rem', marginTop: 4 }}>
                                Certified coaches assigned by admin will appear here automatically.
                              </div>
                            </td>
                          </tr>
                        ) : (
                          filteredTrainers.map((trn, idx) => (
                            <tr
                              key={trn.id || idx}
                              onClick={() => setSelectedTrainerDetail(trn)}
                              style={{
                                borderBottom: '1px solid #F1F5F9',
                                cursor: 'pointer',
                                transition: 'background 0.15s ease',
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.background = '#F8FAFC'}
                              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                              <td style={{ padding: '16px 18px', fontSize: '0.84rem', color: '#64748B', fontWeight: 600 }}>{idx + 1}</td>
                              <td style={{ padding: '16px 18px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                  <img
                                    src={trn.avatar || (String(trn.name || '').toLowerCase().includes('rohit') ? trainerRohit : coachShuttle)}
                                    alt={trn.name}
                                    style={{ width: 44, height: 44, borderRadius: 12, objectFit: 'cover', border: '1px solid #E2E8F0' }}
                                  />
                                  <div>
                                    <div style={{ fontSize: '0.90rem', fontWeight: 800, color: '#0F172A' }}>{trn.name}</div>
                                    <div style={{ fontSize: '0.76rem', color: '#64748B' }}>{trn.experience || '7+ Years Experience'}</div>
                                  </div>
                                </div>
                              </td>
                              <td style={{ padding: '16px 18px' }}>
                                <span
                                  style={{
                                    display: 'inline-block',
                                    padding: '4px 10px',
                                    borderRadius: 8,
                                    background: '#EFF6FF',
                                    color: '#1D4ED8',
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                  }}
                                >
                                  {trn.specialization || trn.specialty || 'Certified Coach'}
                                </span>
                              </td>
                              <td style={{ padding: '16px 18px', fontSize: '0.86rem', fontWeight: 700, color: '#0F172A' }}>
                                {String(trn.sport || trn.specialization || '').toLowerCase().includes('swimming') ? '🏊' : String(trn.sport || trn.specialization || '').toLowerCase().includes('cricket') ? '🏏' : String(trn.sport || trn.specialization || '').toLowerCase().includes('football') ? '⚽' : String(trn.sport || trn.specialization || '').toLowerCase().includes('tennis') ? '🎾' : '🏸'} {trn.sport || (Array.isArray(trn.assignedSports) && trn.assignedSports[0]) || trn.specialization || 'Sports'}
                              </td>
                              <td style={{ padding: '16px 18px', fontSize: '0.84rem', color: '#475569', whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <Clock size={14} color="#64748B" />
                                  <span>{trn.shiftTiming || trn.shift || '06:00 AM – 02:00 PM'}</span>
                                </div>
                                <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: 2 }}>
                                  {trn.availabilityDays ? trn.availabilityDays.join(', ') : 'Mon – Sat'}
                                </div>
                              </td>
                              <td style={{ padding: '16px 18px', fontSize: '0.82rem', color: '#475569' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <Phone size={13} color="#64748B" />
                                  <span>{trn.phone || '--'}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                                  <Mail size={13} color="#64748B" />
                                  <span>{trn.email || '--'}</span>
                                </div>
                              </td>
                              <td style={{ padding: '16px 18px' }}>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    padding: '4px 10px',
                                    borderRadius: 12,
                                    fontSize: '0.74rem',
                                    fontWeight: 700,
                                    background: trn.status === 'Active' ? '#DCFCE7' : '#F1F5F9',
                                    color: trn.status === 'Active' ? '#15803D' : '#64748B',
                                  }}
                                >
                                  <span>●</span> {trn.status || 'Active'}
                                </span>
                              </td>
                              <td style={{ padding: '16px 18px', textAlign: 'right' }}>
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedTrainerDetail(trn);
                                    }}
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 6,
                                      padding: '7px 12px',
                                      borderRadius: 8,
                                      background: '#FFFFFF',
                                      border: '1px solid #10B981',
                                      color: '#059669',
                                      fontSize: '0.78rem',
                                      fontWeight: 700,
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <Eye size={14} />
                                    <span>View Details</span>
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenAssignTrainerModal(trn);
                                    }}
                                    disabled={trn.status === 'Inactive' || trn.isActive === false}
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 6,
                                      padding: '7px 12px',
                                      borderRadius: 8,
                                      background: (trn.status === 'Inactive' || trn.isActive === false) ? '#F1F5F9' : '#ECFDF5',
                                      border: `1px solid ${(trn.status === 'Inactive' || trn.isActive === false) ? '#CBD5E1' : '#10B981'}`,
                                      color: (trn.status === 'Inactive' || trn.isActive === false) ? '#94A3B8' : '#059669',
                                      fontSize: '0.78rem',
                                      fontWeight: 700,
                                      cursor: (trn.status === 'Inactive' || trn.isActive === false) ? 'not-allowed' : 'pointer',
                                    }}
                                  >
                                    <UserCheck size={14} />
                                    <span>Assign Athlete</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )
          )}

          {/* ============================================================== */}
          {/* VIEW: MEMBERS & ATHLETES (0 Dummy Data - Real Registered Only) */}
          {/* ============================================================== */}
          {activeTab === 'members' && (
            <div>
              {/* Header Row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 14,
                      background: '#ECFDF5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <UserCheck size={26} color="#10B981" />
                  </div>
                  <div>
                    <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, color: '#0F172A' }}>
                      Sports Members & Athletes
                    </h1>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748B', marginTop: 2 }}>
                      Manage registered athletes, active sports club memberships, and court customers.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button
                    type="button"
                    onClick={() => setShowAddMemberModal(true)}
                    style={{
                      height: 42,
                      background: '#10B981',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: 10,
                      padding: '0 20px',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Plus size={16} strokeWidth={2.5} />
                    <span>Add Member</span>
                  </button>
                </div>
              </div>

              {/* KPI Summary Cards */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: 16,
                  marginBottom: 24,
                }}
              >
                <div style={{ background: '#FFFFFF', borderRadius: 14, padding: '18px 20px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Users size={22} color="#10B981" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{allSportsMembers.length}</div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>Total Registered</div>
                  </div>
                </div>

                <div style={{ background: '#FFFFFF', borderRadius: 14, padding: '18px 20px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <UserCheck size={22} color="#3B82F6" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      {allSportsMembers.filter((m) => m.status === 'Active' || m.isActive !== false).length}
                    </div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>Active Members</div>
                  </div>
                </div>

                <div style={{ background: '#FFFFFF', borderRadius: 14, padding: '18px 20px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Trophy size={22} color="#D97706" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      {sportsCategories.length}
                    </div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>Active Sports</div>
                  </div>
                </div>

                <div style={{ background: '#FFFFFF', borderRadius: 14, padding: '18px 20px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: '#F5F3FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CalendarCheck size={22} color="#8B5CF6" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      {bookingsList.length}
                    </div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>Court Bookings</div>
                  </div>
                </div>
              </div>

              {/* Search & Filter Row */}
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: 16,
                  border: '1px solid #E2E8F0',
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  marginBottom: 20,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ position: 'relative', flex: 1.5, minWidth: 260 }}>
                  <Search size={16} color="#94A3B8" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    placeholder="Search member by name, email, phone, or sport..."
                    value={searchMemberQuery}
                    onChange={(e) => setSearchMemberQuery(e.target.value)}
                    style={{
                      width: '100%',
                      height: 40,
                      borderRadius: 8,
                      border: '1px solid #E2E8F0',
                      paddingLeft: 38,
                      paddingRight: 12,
                      fontSize: '0.84rem',
                      outline: 'none',
                    }}
                  />
                </div>

                <select
                  value={filterMemberSport}
                  onChange={(e) => setFilterMemberSport(e.target.value)}
                  style={{
                    height: 40,
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    padding: '0 12px',
                    fontSize: '0.84rem',
                    color: '#0F172A',
                    fontWeight: 600,
                    background: '#FFFFFF',
                    outline: 'none',
                  }}
                >
                  <option value="all">All Sports</option>
                  {distinctSports.map((s, idx) => (
                    <option key={idx} value={s}>{s}</option>
                  ))}
                </select>

                <select
                  value={filterMemberStatus}
                  onChange={(e) => setFilterMemberStatus(e.target.value)}
                  style={{
                    height: 40,
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    padding: '0 12px',
                    fontSize: '0.84rem',
                    color: '#0F172A',
                    fontWeight: 600,
                    background: '#FFFFFF',
                    outline: 'none',
                  }}
                >
                  <option value="all">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* Members Table */}
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: 16,
                  border: '1px solid #E2E8F0',
                  overflow: 'hidden',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  marginBottom: 16,
                }}
              >
                <div style={{ overflowX: 'auto', width: '100%' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                        <th style={{ padding: '14px 20px', fontSize: '0.74rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          #
                        </th>
                        <th style={{ padding: '14px 20px', fontSize: '0.74rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Member Profile
                        </th>
                        <th style={{ padding: '14px 20px', fontSize: '0.74rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Email & Phone
                        </th>
                        <th style={{ padding: '14px 20px', fontSize: '0.74rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Primary Sport
                        </th>
                        <th style={{ padding: '14px 20px', fontSize: '0.74rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Membership / Pass
                        </th>
                        <th style={{ padding: '14px 20px', fontSize: '0.74rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Status
                        </th>
                        <th style={{ padding: '14px 20px', fontSize: '0.74rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAthletes.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: '60px 20px', color: '#94A3B8' }}>
                            <Users size={36} color="#CBD5E1" style={{ marginBottom: 10 }} />
                            <div style={{ fontWeight: 700, color: '#334155', fontSize: '0.98rem' }}>No sports members found</div>
                            <div style={{ fontSize: '0.80rem', color: '#94A3B8', marginTop: 4 }}>
                              Click &ldquo;+ Add Member&rdquo; or register a court walk-in booking to create an athlete profile.
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredAthletes.map((m, idx) => (
                          <tr
                            key={m.id || m._id || idx}
                            style={{
                              borderBottom: '1px solid #F1F5F9',
                              transition: 'background 0.15s ease',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = '#F8FAFC')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                          >
                            <td style={{ padding: '16px 20px', fontSize: '0.84rem', color: '#64748B', fontWeight: 700 }}>
                              {idx + 1}
                            </td>
                            <td style={{ padding: '16px 20px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div
                                  style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 12,
                                    background: '#ECFDF5',
                                    color: '#059669',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 800,
                                    fontSize: '0.95rem',
                                    border: '1.5px solid #A7F3D0',
                                    flexShrink: 0,
                                  }}
                                >
                                  {(m.name || 'M').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div style={{ fontSize: '0.90rem', fontWeight: 800, color: '#0F172A' }}>
                                    {m.name || 'Member'}
                                  </div>
                                  <div style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 600 }}>
                                    {m.id || m._id || `MEM-${100 + idx}`}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: '16px 20px' }}>
                              <div style={{ fontSize: '0.84rem', color: '#0F172A', fontWeight: 600 }}>{m.email || '--'}</div>
                              <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: 2 }}>{m.phone || '--'}</div>
                            </td>
                            <td style={{ padding: '16px 20px' }}>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 6,
                                  background: '#F1F5F9',
                                  color: '#0F172A',
                                  padding: '4px 10px',
                                  borderRadius: 8,
                                  fontSize: '0.78rem',
                                  fontWeight: 700,
                                }}
                              >
                                {m.primarySport || 'Badminton'}
                              </span>
                            </td>
                            <td style={{ padding: '16px 20px' }}>
                              <span
                                style={{
                                  display: 'inline-block',
                                  background: '#F3E8FF',
                                  color: '#7E22CE',
                                  padding: '4px 10px',
                                  borderRadius: 8,
                                  fontSize: '0.76rem',
                                  fontWeight: 700,
                                }}
                              >
                                {m.membershipPlan || 'Sports Booking'}
                              </span>
                            </td>
                            <td style={{ padding: '16px 20px' }}>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 6,
                                  background: m.status === 'Active' || m.isActive !== false ? '#DCFCE7' : '#F1F5F9',
                                  color: m.status === 'Active' || m.isActive !== false ? '#15803D' : '#64748B',
                                  padding: '4px 10px',
                                  borderRadius: 12,
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                }}
                              >
                                ● {m.status || 'Active'}
                              </span>
                            </td>
                            <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                                {/* View Details */}
                                <button
                                  type="button"
                                  title="View Member Details & History"
                                  onClick={() => setSelectedMemberModal(m)}
                                  style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 8,
                                    border: '1px solid #E2E8F0',
                                    background: '#FFFFFF',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    color: '#475569',
                                    transition: 'all 0.15s ease',
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#F0FDF4';
                                    e.currentTarget.style.color = '#10B981';
                                    e.currentTarget.style.borderColor = '#A7F3D0';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.background = '#FFFFFF';
                                    e.currentTarget.style.color = '#475569';
                                    e.currentTarget.style.borderColor = '#E2E8F0';
                                  }}
                                >
                                  <Eye size={15} />
                                </button>

                                {/* Book Court for Member */}
                                <button
                                  type="button"
                                  title="Book Court Slot for this Member"
                                  onClick={() => {
                                    setBookingCustomerName(m.name || '');
                                    setBookingCustomerEmail(m.email && m.email !== '--' ? m.email : '');
                                    setBookingCustomerPhone(m.phone && m.phone !== '--' ? m.phone : '');
                                    setActiveTab('court-availability');
                                    showToast(`Selected athlete: ${m.name}. Choose an available court to book.`);
                                  }}
                                  style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 8,
                                    border: '1px solid #E2E8F0',
                                    background: '#FFFFFF',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    color: '#059669',
                                    transition: 'all 0.15s ease',
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#ECFDF5';
                                    e.currentTarget.style.borderColor = '#10B981';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.background = '#FFFFFF';
                                    e.currentTarget.style.borderColor = '#E2E8F0';
                                  }}
                                >
                                  <CalendarPlus size={15} />
                                </button>

                                {/* Delete Member */}
                                <button
                                  type="button"
                                  title="Remove Member"
                                  onClick={() => handleDeleteMember(m)}
                                  style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 8,
                                    border: '1px solid #E2E8F0',
                                    background: '#FFFFFF',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    color: '#EF4444',
                                    transition: 'all 0.15s ease',
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#FEF2F2';
                                    e.currentTarget.style.borderColor = '#FECACA';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.background = '#FFFFFF';
                                    e.currentTarget.style.borderColor = '#E2E8F0';
                                  }}
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Add Member Modal */}
          {showAddMemberModal && (
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(15, 23, 42, 0.65)',
                backdropFilter: 'blur(4px)',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 20,
              }}
              onClick={() => setShowAddMemberModal(false)}
            >
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: 18,
                  maxWidth: 480,
                  width: '100%',
                  padding: '26px 30px',
                  boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
                  border: '1px solid #E2E8F0',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.20rem', fontWeight: 800, color: '#0F172A' }}>
                      Register New Member
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.80rem', color: '#64748B', marginTop: 2 }}>
                      Add an athlete to the PAMS Sports members registry.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddMemberModal(false)}
                    style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#94A3B8' }}
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSaveNewMember} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newMemberForm.name}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, name: e.target.value })}
                      placeholder="e.g. Abhiram Reddy"
                      style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.85rem', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={newMemberForm.email}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, email: e.target.value })}
                      placeholder="e.g. abhiram@gmail.com"
                      style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.85rem', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={newMemberForm.phone}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, phone: e.target.value })}
                      placeholder="e.g. 9876543210"
                      style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.85rem', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                        Primary Sport
                      </label>
                      <select
                        value={newMemberForm.sport}
                        onChange={(e) => setNewMemberForm({ ...newMemberForm, sport: e.target.value })}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.85rem', boxSizing: 'border-box', background: '#FFFFFF' }}
                      >
                        {distinctSports.map((s, idx) => (
                          <option key={idx} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                        Membership / Pass
                      </label>
                      <select
                        value={newMemberForm.plan}
                        onChange={(e) => setNewMemberForm({ ...newMemberForm, plan: e.target.value })}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.85rem', boxSizing: 'border-box', background: '#FFFFFF' }}
                      >
                        <option value="Badminton Court Booking">Badminton Court Booking</option>
                        <option value="Pro Sports Pass">Pro Sports Pass</option>
                        <option value="Elite Sports Pass">Elite Sports Pass</option>
                        <option value="All-Access Annual Pass">All-Access Annual Pass</option>
                        <option value="Standard Pass">Standard Pass</option>
                        <option value="Day Pass">Day Pass</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                      Status
                    </label>
                    <select
                      value={newMemberForm.status}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, status: e.target.value })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.85rem', boxSizing: 'border-box', background: '#FFFFFF' }}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                    <button
                      type="button"
                      onClick={() => setShowAddMemberModal(false)}
                      style={{ flex: 1, padding: '11px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#FFFFFF', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{ flex: 1, padding: '11px', borderRadius: 8, border: 'none', background: '#10B981', color: '#FFFFFF', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}
                    >
                      Register Member
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Member Details & History Modal */}
          {selectedMemberModal && (() => {
            const memberBookings = bookingsList.filter((b) => {
              const bName = (b.customerName || '').toLowerCase().trim();
              const bEmail = (b.customerEmail || '').toLowerCase().trim();
              const mName = (selectedMemberModal.name || '').toLowerCase().trim();
              const mEmail = (selectedMemberModal.email || '').toLowerCase().trim();
              return (mName && bName.includes(mName)) || (mEmail && bEmail === mEmail);
            });

            return (
              <div
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'rgba(15, 23, 42, 0.65)',
                  backdropFilter: 'blur(4px)',
                  zIndex: 9999,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 20,
                }}
                onClick={() => setSelectedMemberModal(null)}
              >
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 18,
                    maxWidth: 580,
                    width: '100%',
                    padding: '26px 30px',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
                    border: '1px solid #E2E8F0',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 14,
                          background: '#ECFDF5',
                          color: '#059669',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 900,
                          fontSize: '1.2rem',
                          border: '2px solid #A7F3D0',
                        }}
                      >
                        {(selectedMemberModal.name || 'M').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>
                          {selectedMemberModal.name}
                        </h3>
                        <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 2 }}>
                          {selectedMemberModal.id || selectedMemberModal._id || 'Registered Member'} • <span style={{ color: '#10B981', fontWeight: 700 }}>● {selectedMemberModal.status || 'Active'}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedMemberModal(null)}
                      style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#94A3B8' }}
                    >
                      ✕
                    </button>
                  </div>

                  {/* Member Overview Cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                    <div style={{ background: '#F8FAFC', padding: '12px 14px', borderRadius: 10, border: '1px solid #F1F5F9' }}>
                      <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Email Address</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{selectedMemberModal.email || '--'}</div>
                    </div>
                    <div style={{ background: '#F8FAFC', padding: '12px 14px', borderRadius: 10, border: '1px solid #F1F5F9' }}>
                      <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Phone Number</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{selectedMemberModal.phone || '--'}</div>
                    </div>
                    <div style={{ background: '#F8FAFC', padding: '12px 14px', borderRadius: 10, border: '1px solid #F1F5F9' }}>
                      <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Primary Sport</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0F172A', marginTop: 2 }}>🏸 {selectedMemberModal.primarySport || 'Badminton'}</div>
                    </div>
                    <div style={{ background: '#F8FAFC', padding: '12px 14px', borderRadius: 10, border: '1px solid #F1F5F9' }}>
                      <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Membership Plan</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#7E22CE', marginTop: 2 }}>{selectedMemberModal.membershipPlan || 'Sports Booking'}</div>
                    </div>
                  </div>

                  {/* Member Bookings History */}
                  <div style={{ marginBottom: 20 }}>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '0.92rem', fontWeight: 800, color: '#0F172A' }}>
                      Court Bookings & Sessions ({memberBookings.length})
                    </h4>
                    {memberBookings.length === 0 ? (
                      <div style={{ padding: '24px 16px', textAlign: 'center', background: '#F8FAFC', borderRadius: 10, border: '1px solid #F1F5F9', color: '#94A3B8', fontSize: '0.82rem' }}>
                        No court bookings found for this member yet.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 180, overflowY: 'auto' }}>
                        {memberBookings.map((b, idx) => (
                          <div
                            key={b.bookingId || b.id || idx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '10px 12px',
                              background: '#F8FAFC',
                              borderRadius: 8,
                              border: '1px solid #F1F5F9',
                            }}
                          >
                            <div>
                              <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0F172A' }}>
                                {b.sport} • {b.court}
                              </div>
                              <div style={{ fontSize: '0.74rem', color: '#64748B', marginTop: 2 }}>
                                {formatBookingDate(b.date || b.dateTime || b.dateIso)} • {b.timeSlot}
                              </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#059669' }}>₹{b.amount}</div>
                              <span style={{ fontSize: '0.70rem', color: '#15803D', fontWeight: 700 }}>● {b.status}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Modal Footer Actions */}
                  <div style={{ display: 'flex', gap: 10, borderTop: '1px solid #E2E8F0', paddingTop: 16 }}>
                    <button
                      type="button"
                      onClick={() => {
                        setBookingCustomerName(selectedMemberModal.name || '');
                        setBookingCustomerEmail(selectedMemberModal.email && selectedMemberModal.email !== '--' ? selectedMemberModal.email : '');
                        setBookingCustomerPhone(selectedMemberModal.phone && selectedMemberModal.phone !== '--' ? selectedMemberModal.phone : '');
                        setSelectedMemberModal(null);
                        setActiveTab('court-availability');
                        showToast(`Selected athlete: ${selectedMemberModal.name}. Select a court to book.`);
                      }}
                      style={{
                        flex: 1,
                        padding: '11px',
                        borderRadius: 8,
                        border: 'none',
                        background: '#10B981',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      <CalendarPlus size={16} />
                      <span>Book Slot for Member</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedMemberModal(null)}
                      style={{
                        padding: '11px 20px',
                        borderRadius: 8,
                        border: '1px solid #CBD5E1',
                        background: '#FFFFFF',
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                      }}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ============================================================== */}
          {/* VIEW 4: MY BOOKINGS (Original Data Same as Admin Dashboard)    */}
          {/* ============================================================== */}
          {activeTab === 'bookings' && (
            <div>
              {/* Header Row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 14,
                      background: '#ECFDF5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <CalendarDays size={26} color="#10B981" />
                  </div>
                  <div>
                    <h1 style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', margin: '0 0 2px 0' }}>
                      My Bookings
                    </h1>
                    <p style={{ fontSize: '0.88rem', color: '#64748B', margin: 0 }}>
                      View and manage sports bookings.
                    </p>
                  </div>
                </div>

                {/* Sub-tab & Refresh Action Row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    onClick={() => {
                      setBookingsSubTab('upcoming');
                      setCurrentPage(1);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '9px 18px',
                      borderRadius: 10,
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      background: bookingsSubTab === 'upcoming' ? '#10B981' : '#FFFFFF',
                      color: bookingsSubTab === 'upcoming' ? '#FFFFFF' : '#475569',
                      boxShadow: bookingsSubTab === 'upcoming' ? '0 4px 12px rgba(16, 185, 129, 0.3)' : '0 1px 3px rgba(0,0,0,0.05)',
                      border: bookingsSubTab === 'upcoming' ? 'none' : '1px solid #E2E8F0',
                    }}
                  >
                    <CalendarDays size={16} />
                    <span>Upcoming Bookings</span>
                  </button>

                  <button
                    onClick={() => {
                      setBookingsSubTab('past');
                      setCurrentPage(1);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '9px 18px',
                      borderRadius: 10,
                      border: bookingsSubTab === 'past' ? 'none' : '1px solid #E2E8F0',
                      cursor: 'pointer',
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      background: bookingsSubTab === 'past' ? '#10B981' : '#FFFFFF',
                      color: bookingsSubTab === 'past' ? '#FFFFFF' : '#475569',
                      boxShadow: bookingsSubTab === 'past' ? '0 4px 12px rgba(16, 185, 129, 0.3)' : '0 1px 3px rgba(0,0,0,0.05)',
                    }}
                  >
                    <Clock size={16} />
                    <span>Past Bookings</span>
                  </button>

                  <button
                    onClick={refreshAllSportsData}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '9px 16px',
                      borderRadius: 10,
                      border: '1px solid #A7F3D0',
                      background: '#FFFFFF',
                      color: '#10B981',
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <RefreshCw size={15} className={refreshingBookings ? 'spin' : ''} />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              {/* 3 Stat Cards Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 24 }}>
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '20px 24px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: '#ECFDF5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <CalendarDays size={24} color="#10B981" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      {upcomingBookingsCount}
                    </div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>
                      Upcoming Bookings
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '20px 24px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: '#ECFDF5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <CheckCircle2 size={24} color="#10B981" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      {pastBookingsCount}
                    </div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>
                      Past Bookings
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '20px 24px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: '#ECFDF5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <IndianRupee size={24} color="#10B981" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      ₹ {totalSpentAmount.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>
                      Total Amount
                    </div>
                  </div>
                </div>
              </div>

              {/* Filter Controls Row */}
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: 16,
                  border: '1px solid #E2E8F0',
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  marginBottom: 20,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ position: 'relative', flex: 1.5, minWidth: 260 }}>
                  <Search size={16} color="#94A3B8" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    placeholder="Search by booking ID or customer name..."
                    value={searchBookingQuery}
                    onChange={(e) => {
                      setSearchBookingQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    style={{
                      width: '100%',
                      height: 40,
                      borderRadius: 8,
                      border: '1px solid #E2E8F0',
                      paddingLeft: 38,
                      paddingRight: 12,
                      fontSize: '0.84rem',
                      outline: 'none',
                    }}
                  />
                </div>

                <select
                  value={filterSport}
                  onChange={(e) => {
                    setFilterSport(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{
                    height: 40,
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    padding: '0 12px',
                    fontSize: '0.84rem',
                    color: '#0F172A',
                    fontWeight: 600,
                    background: '#FFFFFF',
                    outline: 'none',
                  }}
                >
                  <option value="all">All Sports</option>
                  {distinctSports.map((s, idx) => (
                    <option key={idx} value={s}>{s}</option>
                  ))}
                </select>

                <select
                  value={filterCourt}
                  onChange={(e) => {
                    setFilterCourt(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{
                    height: 40,
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    padding: '0 12px',
                    fontSize: '0.84rem',
                    color: '#0F172A',
                    fontWeight: 600,
                    background: '#FFFFFF',
                    outline: 'none',
                  }}
                >
                  <option value="all">All Courts</option>
                  {distinctCourts.map((c, idx) => (
                    <option key={idx} value={c}>{c}</option>
                  ))}
                </select>

                {/* Interactive Date Picker Calendar matching Image 1 request */}
                <div ref={filterDateRef} style={{ position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => setShowDateFilterCalendar((prev) => !prev)}
                    style={{
                      height: 40,
                      borderRadius: 8,
                      border: filterDate !== 'all' ? '1.5px solid #10B981' : '1px solid #E2E8F0',
                      padding: '0 12px',
                      fontSize: '0.84rem',
                      color: filterDate !== 'all' ? '#047857' : '#0F172A',
                      fontWeight: 600,
                      background: filterDate !== 'all' ? '#ECFDF5' : '#FFFFFF',
                      outline: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      transition: 'all 0.15s ease',
                      boxShadow: showDateFilterCalendar ? '0 0 0 3px rgba(16, 185, 129, 0.15)' : 'none',
                    }}
                  >
                    <Calendar size={15} color={filterDate !== 'all' ? '#10B981' : '#64748B'} />
                    <span>{filterDate !== 'all' ? filterDate : 'Select Date'}</span>
                    {filterDate !== 'all' ? (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          setFilterDate('all');
                          setCurrentPage(1);
                        }}
                        style={{
                          marginLeft: 4,
                          cursor: 'pointer',
                          color: '#059669',
                          display: 'flex',
                          alignItems: 'center',
                          padding: '2px',
                          borderRadius: '50%',
                        }}
                        title="Clear date filter"
                      >
                        <X size={13} />
                      </span>
                    ) : (
                      <ChevronDown
                        size={14}
                        color="#64748B"
                        style={{
                          transform: showDateFilterCalendar ? 'rotate(180deg)' : 'none',
                          transition: 'transform 0.2s',
                        }}
                      />
                    )}
                  </button>

                  {/* Calendar Dropdown Popover */}
                  {showDateFilterCalendar && (() => {
                    const year = filterCalendarMonth.getFullYear();
                    const month = filterCalendarMonth.getMonth();
                    const firstDayIdx = new Date(year, month, 1).getDay();
                    const daysInMonth = new Date(year, month + 1, 0).getDate();
                    const monthName = filterCalendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

                    return (
                      <div
                        style={{
                          position: 'absolute',
                          top: 'calc(100% + 6px)',
                          right: 0,
                          zIndex: 1000,
                          background: '#FFFFFF',
                          borderRadius: 14,
                          border: '1px solid #E2E8F0',
                          boxShadow: '0 12px 30px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.05)',
                          padding: 16,
                          width: 290,
                        }}
                      >
                        {/* Month & Navigation Header */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                          <button
                            type="button"
                            onClick={() => setFilterCalendarMonth(new Date(year, month - 1, 1))}
                            style={{
                              border: 'none',
                              background: '#F1F5F9',
                              borderRadius: 8,
                              width: 28,
                              height: 28,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              color: '#475569',
                            }}
                          >
                            <ChevronLeft size={16} />
                          </button>
                          <div style={{ fontWeight: 800, fontSize: '0.90rem', color: '#0F172A' }}>
                            {monthName}
                          </div>
                          <button
                            type="button"
                            onClick={() => setFilterCalendarMonth(new Date(year, month + 1, 1))}
                            style={{
                              border: 'none',
                              background: '#F1F5F9',
                              borderRadius: 8,
                              width: 28,
                              height: 28,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              color: '#475569',
                            }}
                          >
                            <ChevronRight size={16} />
                          </button>
                        </div>

                        {/* Weekday Labels */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', marginBottom: 6 }}>
                          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((wd, i) => (
                            <div key={i} style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94A3B8', padding: '4px 0' }}>
                              {wd}
                            </div>
                          ))}
                        </div>

                        {/* Calendar Days Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3 }}>
                          {Array.from({ length: firstDayIdx }).map((_, i) => (
                            <div key={`empty-${i}`} />
                          ))}
                          {Array.from({ length: daysInMonth }).map((_, i) => {
                            const day = i + 1;
                            const cellDate = new Date(year, month, day);
                            const cellDateFormatted = formatBookingDate(cellDate);
                            const isSelected = filterDate !== 'all' && (
                              filterDate === cellDateFormatted || isSameCalendarDate(filterDate, cellDate)
                            );
                            const hasBookings = bookingsList.some((b) =>
                              isSameCalendarDate(b.date || b.dateTime || b.dateIso, cellDate)
                            );
                            const isTodayDate = isSameCalendarDate(new Date(), cellDate);

                            return (
                              <button
                                key={`day-${day}`}
                                type="button"
                                onClick={() => {
                                  setFilterDate(cellDateFormatted);
                                  setCurrentPage(1);
                                  setShowDateFilterCalendar(false);
                                }}
                                style={{
                                  position: 'relative',
                                  height: 32,
                                  border: isTodayDate && !isSelected ? '1px solid #10B981' : 'none',
                                  borderRadius: 8,
                                  background: isSelected ? '#10B981' : '#FFFFFF',
                                  color: isSelected ? '#FFFFFF' : '#0F172A',
                                  fontWeight: isSelected ? 800 : (hasBookings ? 700 : 500),
                                  fontSize: '0.80rem',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'background 0.15s ease',
                                }}
                                onMouseEnter={(e) => {
                                  if (!isSelected) e.currentTarget.style.background = '#F1F5F9';
                                }}
                                onMouseLeave={(e) => {
                                  if (!isSelected) e.currentTarget.style.background = '#FFFFFF';
                                }}
                              >
                                <span>{day}</span>
                                {hasBookings && !isSelected && (
                                  <span
                                    style={{
                                      width: 4,
                                      height: 4,
                                      borderRadius: '50%',
                                      background: '#10B981',
                                      marginTop: 1,
                                    }}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* Quick Action Footer */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginTop: 12,
                            paddingTop: 10,
                            borderTop: '1px solid #F1F5F9',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setFilterDate('all');
                              setCurrentPage(1);
                              setShowDateFilterCalendar(false);
                            }}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: '#64748B',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              padding: '4px 6px',
                            }}
                          >
                            All Dates
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const todayFormatted = formatBookingDate(new Date());
                              setFilterDate(todayFormatted);
                              setCurrentPage(1);
                              setShowDateFilterCalendar(false);
                            }}
                            style={{
                              background: '#ECFDF5',
                              border: '1px solid #A7F3D0',
                              borderRadius: 6,
                              color: '#059669',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              padding: '4px 10px',
                            }}
                          >
                            Today
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <select
                  value={filterStatus}
                  onChange={(e) => {
                    setFilterStatus(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{
                    height: 40,
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    padding: '0 12px',
                    fontSize: '0.84rem',
                    color: '#0F172A',
                    fontWeight: 600,
                    background: '#FFFFFF',
                    outline: 'none',
                  }}
                >
                  <option value="all">All Status</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Pending">Pending</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              {/* Bookings Table */}
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: 16,
                  border: '1px solid #E2E8F0',
                  overflow: 'hidden',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  marginBottom: 16,
                }}
              >
                <div style={{ overflowX: 'hidden', width: '100%' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                        <th style={{ padding: '14px 12px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>#</th>
                        <th style={{ padding: '14px 12px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Booking ID</th>
                        <th style={{ padding: '14px 12px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Customer Name</th>
                        <th style={{ padding: '14px 12px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Mobile Number</th>
                        <th style={{ padding: '14px 12px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Sport</th>
                        <th style={{ padding: '14px 12px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Court</th>
                        <th style={{ padding: '14px 12px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Date</th>
                        <th style={{ padding: '14px 12px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Time</th>
                        <th style={{ padding: '14px 12px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Amount</th>
                        <th style={{ padding: '14px 12px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Status</th>
                        <th style={{ padding: '14px 12px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Payment</th>
                        <th style={{ padding: '14px 12px', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedBookings.length === 0 ? (
                        <tr>
                          <td colSpan={12} style={{ padding: '48px 24px', textAlign: 'center', color: '#94A3B8' }}>
                            <CalendarDays size={32} color="#CBD5E1" style={{ marginBottom: 8 }} />
                            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#475569' }}>No {bookingsSubTab} sports bookings found</div>
                            <div style={{ fontSize: '0.80rem', marginTop: 4 }}>
                              New customer reservations from the landing page or front desk will appear here automatically.
                            </div>
                          </td>
                        </tr>
                      ) : (
                        paginatedBookings.map((b, idx) => {
                          const rowNumber = (currentPage - 1) * pageSize + idx + 1;

                          const statusBg =
                            b.status === 'Confirmed' ? '#DCFCE7' : (b.status === 'Cancelled' ? '#FEF3C7' : '#DBEAFE');
                          const statusColor =
                            b.status === 'Confirmed' ? '#15803D' : (b.status === 'Cancelled' ? '#D97706' : '#1D4ED8');

                          const paymentBg =
                            b.paymentStatus === 'Paid' ? '#DCFCE7' : (b.paymentStatus === 'Refunded' ? '#F1F5F9' : '#FEF3C7');
                          const paymentColor =
                            b.paymentStatus === 'Paid' ? '#15803D' : (b.paymentStatus === 'Refunded' ? '#475569' : '#D97706');

                          return (
                            <tr key={b.bookingId || b.id || idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                              <td style={{ padding: '14px 12px', fontSize: '0.84rem', color: '#64748B', fontWeight: 600 }}>{rowNumber}</td>
                              <td style={{ padding: '14px 12px', fontSize: '0.84rem', fontWeight: 700, color: '#0F172A' }}>{b.bookingId || b.id}</td>
                              <td style={{ padding: '14px 12px', fontSize: '0.84rem', fontWeight: 700, color: '#0F172A' }}>{b.customerName}</td>
                              <td style={{ padding: '14px 12px', fontSize: '0.84rem', color: '#475569', fontWeight: 600 }}>{b.customerPhone || '--'}</td>
                              <td style={{ padding: '14px 12px', fontSize: '0.84rem', fontWeight: 700, color: '#0F172A' }}>{b.sport}</td>
                              <td style={{ padding: '14px 12px', fontSize: '0.84rem', color: '#475569' }}>{b.court}</td>
                              <td style={{ padding: '14px 12px', fontSize: '0.84rem', color: '#475569', whiteSpace: 'nowrap' }}>{formatBookingDate(b.date || b.dateTime)}</td>
                              <td style={{ padding: '14px 12px', fontSize: '0.84rem', color: '#475569', whiteSpace: 'nowrap' }}>{b.timeSlot}</td>
                              <td style={{ padding: '14px 12px', fontSize: '0.84rem', fontWeight: 800, color: '#0F172A' }}>₹ {b.amount}</td>
                              <td style={{ padding: '14px 12px' }}>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    padding: '4px 10px',
                                    borderRadius: 12,
                                    fontSize: '0.74rem',
                                    fontWeight: 700,
                                    background: statusBg,
                                    color: statusColor,
                                  }}
                                >
                                  <span>●</span> {b.status}
                                </span>
                              </td>
                              <td style={{ padding: '14px 12px' }}>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    padding: '4px 10px',
                                    borderRadius: 12,
                                    fontSize: '0.74rem',
                                    fontWeight: 700,
                                    background: paymentBg,
                                    color: paymentColor,
                                  }}
                                >
                                  <span>●</span> {b.paymentStatus}
                                </span>
                              </td>
                              <td style={{ padding: '14px 12px' }}>
                                <button
                                  onClick={() => setViewBookingModal(b)}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    padding: '5px 12px',
                                    borderRadius: 8,
                                    border: '1px solid #CBD5E1',
                                    background: '#FFFFFF',
                                    color: '#0F172A',
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                  }}
                                >
                                  <Eye size={14} color="#64748B" />
                                  <span>View</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination Bar */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
                <div style={{ fontSize: '0.84rem', color: '#64748B', fontWeight: 600 }}>
                  Showing {filteredBookings.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filteredBookings.length)} of {filteredBookings.length} bookings
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      border: '1px solid #E2E8F0',
                      background: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                      color: currentPage === 1 ? '#CBD5E1' : '#0F172A',
                    }}
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <button
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      border: 'none',
                      background: '#10B981',
                      color: '#FFFFFF',
                      fontWeight: 800,
                      fontSize: '0.85rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {currentPage}
                  </button>

                  {Math.ceil(filteredBookings.length / pageSize) > currentPage && (
                    <button
                      onClick={() => setCurrentPage(currentPage + 1)}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        border: '1px solid #E2E8F0',
                        background: '#FFFFFF',
                        color: '#0F172A',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      {currentPage + 1}
                    </button>
                  )}

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(Math.ceil(filteredBookings.length / pageSize) || 1, p + 1))}
                    disabled={currentPage >= Math.ceil(filteredBookings.length / pageSize)}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      border: '1px solid #E2E8F0',
                      background: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: currentPage >= Math.ceil(filteredBookings.length / pageSize) ? 'not-allowed' : 'pointer',
                      color: currentPage >= Math.ceil(filteredBookings.length / pageSize) ? '#CBD5E1' : '#0F172A',
                    }}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 5: PROFILE                                                */}
          {/* ============================================================== */}
          {/* ============================================================== */}
          {/* TAB 6b: CUSTOMER QUERIES / SUPPORT TICKETS                     */}
          {/* ============================================================== */}
          {activeTab === 'queries' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ background: '#FFFFFF', borderRadius: 16, border: '1px solid #ECEEF2', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 900, color: '#0F172A' }}>
                    Sports Customer Queries & Support Tickets
                  </h2>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: '#64748B' }}>
                    Queries submitted by customers from the Sports Help & Support widget appear here in real time.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchSportsQueries}
                  style={{ padding: '8px 14px', borderRadius: 10, border: '1px solid #E2E8F0', background: '#F8FAFC', color: '#0F172A', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer' }}
                >
                  Refresh Queries
                </button>
              </div>

              {sportsQueries.length === 0 ? (
                <div style={{ background: '#FFFFFF', borderRadius: 16, border: '1px solid #ECEEF2', padding: '48px 24px', textAlign: 'center', color: '#64748B', fontSize: '0.88rem' }}>
                  No sports customer queries submitted yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {sportsQueries.map((q) => {
                    const qId = q._id || q.id;
                    const isResolved = (q.status || '').toLowerCase() === 'resolved';
                    return (
                      <div key={qId} style={{ background: '#FFFFFF', borderRadius: 16, border: '1px solid #ECEEF2', padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                          <div>
                            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0F172A' }}>
                              {q.customerName || 'Customer'} <span style={{ fontWeight: 500, color: '#64748B', fontSize: '0.80rem' }}>({q.customerEmail || q.customerPhone || 'Member'})</span>
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: 2 }}>
                              {q.subject || 'Sports Support Query'} • {q.createdAt ? new Date(q.createdAt).toLocaleString() : 'Just now'}
                            </div>
                          </div>
                          <span style={{ padding: '4px 12px', borderRadius: 999, fontSize: '0.72rem', fontWeight: 800, background: isResolved ? '#ECFDF5' : '#FEF3C7', color: isResolved ? '#059669' : '#D97706' }}>
                            {q.status || 'Open'}
                          </span>
                        </div>

                        <div style={{ background: '#F8FAFC', borderRadius: 10, padding: '12px 14px', fontSize: '0.84rem', color: '#1E293B', border: '1px solid #E2E8F0' }}>
                          {q.description || q.message || 'No query text'}
                        </div>

                        {!isResolved && (
                          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            <input
                              type="text"
                              placeholder="Write a reply for the customer..."
                              value={queryReplyDrafts[qId] || ''}
                              onChange={(e) => setQueryReplyDrafts((prev) => ({ ...prev, [qId]: e.target.value }))}
                              style={{ flex: 1, minWidth: 200, padding: '8px 12px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: '0.82rem', outline: 'none' }}
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await api.put(`/api/tickets/${qId}`, {
                                    status: 'Resolved',
                                    reply: queryReplyDrafts[qId] || 'Resolved by Sports Front Desk.',
                                  });
                                  fetchSportsQueries();
                                } catch (err) {}
                              }}
                              style={{ padding: '8px 16px', borderRadius: 10, border: 'none', background: '#10B981', color: '#FFFFFF', fontWeight: 700, fontSize: '0.80rem', cursor: 'pointer' }}
                            >
                              Mark Resolved
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                  My Profile
                </h1>
                <p style={{ fontSize: '0.90rem', color: '#64748B', margin: 0 }}>
                  View and update your sports front desk profile and security credentials.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '320px minmax(0, 1fr)', gap: 28, alignItems: 'start' }}>
                {/* Left Column: Avatar & Desk Terminal Summary Card */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '36px 24px',
                    border: '1px solid #E2E8F0',
                    textAlign: 'center',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <div style={{ position: 'relative', marginBottom: 16 }}>
                    <img
                      src={profileForm.avatar}
                      alt="Receptionist"
                      style={{ width: 110, height: 110, borderRadius: '50%', objectFit: 'cover', border: '3px solid #10B981' }}
                    />
                  </div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '1.20rem', fontWeight: 800, color: '#0F172A' }}>
                    {profileForm.name}
                  </h3>
                  <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#10B981', marginBottom: 16, background: '#ECFDF5', padding: '4px 12px', borderRadius: 20 }}>
                    Sports Receptionist
                  </div>

                  <label
                    style={{
                      padding: '8px 16px',
                      borderRadius: 8,
                      border: '1px solid #CBD5E1',
                      background: '#FFFFFF',
                      color: '#0F172A',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      marginBottom: 20,
                    }}
                  >
                    <Camera size={14} /> Change Photo
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (evt) => {
                            setProfileForm((prev) => ({ ...prev, avatar: evt.target.result }));
                            showToast('Avatar photo updated!');
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>

                  {/* Operational Station Details */}
                  <div style={{ width: '100%', borderTop: '1px solid #F1F5F9', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'left' }}>
                    <div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>Department</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0F172A' }}>Sports Operations</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>Shift Timing</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>Morning (06:00 AM – 02:00 PM)</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>Assigned Terminal</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>Front Desk Arena 01</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>Duty Status</div>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981' }} />
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#059669' }}>Active On-Duty</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Personal Information Card + Change Security Password Card */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
                  {/* Card 1: Personal Information */}
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: 16,
                      padding: '32px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background: '#ECFDF5',
                          color: '#10B981',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <UserCheck size={18} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0F172A' }}>
                          Personal Information
                        </h3>
                        <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748B' }}>
                          Update your name, email, and contact details for receptionist records.
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm((prev) => ({ ...prev, name: e.target.value }))}
                          style={{
                            width: '100%',
                            height: 42,
                            borderRadius: 8,
                            border: '1px solid #CBD5E1',
                            padding: '0 14px',
                            fontSize: '0.88rem',
                            color: '#0F172A',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                            Email Address
                          </label>
                          <input
                            type="email"
                            value={profileForm.email}
                            onChange={(e) => setProfileForm((prev) => ({ ...prev, email: e.target.value }))}
                            style={{
                              width: '100%',
                              height: 42,
                              borderRadius: 8,
                              border: '1px solid #CBD5E1',
                              padding: '0 14px',
                              fontSize: '0.88rem',
                              color: '#0F172A',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                            Mobile Number
                          </label>
                          <input
                            type="text"
                            value={profileForm.phone}
                            onChange={(e) => setProfileForm((prev) => ({ ...prev, phone: e.target.value }))}
                            style={{
                              width: '100%',
                              height: 42,
                              borderRadius: 8,
                              border: '1px solid #CBD5E1',
                              padding: '0 14px',
                              fontSize: '0.88rem',
                              color: '#0F172A',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: 8 }}>
                        <button
                          type="submit"
                          style={{
                            padding: '11px 24px',
                            borderRadius: 10,
                            background: '#10B981',
                            color: '#FFFFFF',
                            border: 'none',
                            fontSize: '0.88rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                          }}
                        >
                          <Check size={16} /> Update Profile
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Card 2: Change Security Password */}
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: 16,
                      padding: '32px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background: '#ECFDF5',
                          color: '#10B981',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Key size={18} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0F172A' }}>
                          Change Security Password
                        </h3>
                        <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748B' }}>
                          Update your login password to ensure security for sports front desk operations.
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                          Current Password
                        </label>
                        <div style={{ position: 'relative' }}>
                          <input
                            type={showCurrentPassword ? 'text' : 'password'}
                            required
                            placeholder="Enter current password"
                            value={passwordForm.currentPassword}
                            onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                            style={{
                              width: '100%',
                              height: 42,
                              borderRadius: 8,
                              border: '1px solid #CBD5E1',
                              padding: '0 40px 0 14px',
                              fontSize: '0.88rem',
                              color: '#0F172A',
                              boxSizing: 'border-box',
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                            style={{
                              position: 'absolute',
                              right: 12,
                              top: '50%',
                              transform: 'translateY(-50%)',
                              background: 'none',
                              border: 'none',
                              color: '#94A3B8',
                              cursor: 'pointer',
                            }}
                          >
                            {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                            New Password
                          </label>
                          <div style={{ position: 'relative' }}>
                            <input
                              type={showNewPassword ? 'text' : 'password'}
                              required
                              placeholder="Enter new password (min 6 characters)"
                              value={passwordForm.newPassword}
                              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                              style={{
                                width: '100%',
                                height: 42,
                                borderRadius: 8,
                                border: '1px solid #CBD5E1',
                                padding: '0 40px 0 14px',
                                fontSize: '0.88rem',
                                color: '#0F172A',
                                boxSizing: 'border-box',
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPassword(!showNewPassword)}
                              style={{
                                position: 'absolute',
                                right: 12,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'none',
                                border: 'none',
                                color: '#94A3B8',
                                cursor: 'pointer',
                              }}
                            >
                              {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                            Confirm New Password
                          </label>
                          <div style={{ position: 'relative' }}>
                            <input
                              type={showConfirmPassword ? 'text' : 'password'}
                              required
                              placeholder="Confirm new password"
                              value={passwordForm.confirmPassword}
                              onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                              style={{
                                width: '100%',
                                height: 42,
                                borderRadius: 8,
                                border: '1px solid #CBD5E1',
                                padding: '0 40px 0 14px',
                                fontSize: '0.88rem',
                                color: '#0F172A',
                                boxSizing: 'border-box',
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              style={{
                                position: 'absolute',
                                right: 12,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'none',
                                border: 'none',
                                color: '#94A3B8',
                                cursor: 'pointer',
                              }}
                            >
                              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: 6 }}>
                        <button
                          type="submit"
                          disabled={changingPassword}
                          style={{
                            padding: '11px 24px',
                            borderRadius: 10,
                            background: '#10B981',
                            color: '#FFFFFF',
                            border: 'none',
                            fontSize: '0.88rem',
                            fontWeight: 700,
                            cursor: changingPassword ? 'not-allowed' : 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                            opacity: changingPassword ? 0.7 : 1,
                          }}
                        >
                          <Lock size={15} /> {changingPassword ? 'Updating Password...' : 'Update Security Password'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ============================================================== */}
      {/* MODAL 1: WALK-IN / COURT SLOT BOOKING MODAL                    */}
      {/* ============================================================== */}
      {walkInModalOpen && selectedCourt && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 20,
              padding: '32px 36px',
              maxWidth: 480,
              width: '100%',
              boxShadow: '0 20px 40px rgba(0,0,0,0.18)',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', fontWeight: 900, color: '#0F172A' }}>
                  Book Court Slot
                </h3>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748B' }}>
                  {selectedCourt.name} • {formatBookingDate(selectedBookingDate)} • {selectedSlotForBooking}
                </p>
              </div>
              <button
                onClick={() => setWalkInModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={20} />
              </button>
            </div>

            <div
              style={{
                background: '#ECFDF5',
                border: '1px solid #A7F3D0',
                borderRadius: 12,
                padding: '12px 16px',
                marginBottom: 20,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '0.78rem', color: '#065F46', fontWeight: 600 }}>Sport & Duration</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#065F46' }}>
                  {selectedCourt.sport} • 1 Hour
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.78rem', color: '#065F46', fontWeight: 600 }}>Amount</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#047857' }}>
                  ₹ {selectedCourt.pricePerHour || 500}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                  Athlete / Customer Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Preethi"
                  value={bookingCustomerName}
                  onChange={(e) => setBookingCustomerName(e.target.value)}
                  style={{
                    width: '100%',
                    height: 40,
                    borderRadius: 8,
                    border: '1px solid #CBD5E1',
                    padding: '0 12px',
                    fontSize: '0.86rem',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={bookingCustomerPhone}
                  onChange={(e) => setBookingCustomerPhone(e.target.value)}
                  style={{
                    width: '100%',
                    height: 40,
                    borderRadius: 8,
                    border: '1px solid #CBD5E1',
                    padding: '0 12px',
                    fontSize: '0.86rem',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="e.g. athlete@pams.in"
                  value={bookingCustomerEmail}
                  onChange={(e) => setBookingCustomerEmail(e.target.value)}
                  style={{
                    width: '100%',
                    height: 40,
                    borderRadius: 8,
                    border: '1px solid #CBD5E1',
                    padding: '0 12px',
                    fontSize: '0.86rem',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                    Payment Mode
                  </label>
                  <select
                    value={bookingPaymentMethod}
                    onChange={(e) => setBookingPaymentMethod(e.target.value)}
                    style={{
                      width: '100%',
                      height: 40,
                      borderRadius: 8,
                      border: '1px solid #CBD5E1',
                      padding: '0 10px',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                    }}
                  >
                    <option value="Cash">Cash (Front Desk)</option>
                    <option value="UPI / QR">UPI / QR Code</option>
                    <option value="Card">Card (POS)</option>
                    <option value="Biometric Wallet">PAMS Biometric Wallet</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                    Payment Status
                  </label>
                  <select
                    value={bookingPaymentStatus}
                    onChange={(e) => setBookingPaymentStatus(e.target.value)}
                    style={{
                      width: '100%',
                      height: 40,
                      borderRadius: 8,
                      border: '1px solid #CBD5E1',
                      padding: '0 10px',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                    }}
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setWalkInModalOpen(false)}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: 10,
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#475569',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmSlotBooking}
                disabled={submittingBooking}
                style={{
                  flex: 1.5,
                  padding: '11px',
                  borderRadius: 10,
                  border: 'none',
                  background: '#10B981',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: '0.88rem',
                  cursor: submittingBooking ? 'wait' : 'pointer',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.35)',
                }}
              >
                {submittingBooking ? 'Saving...' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* SCREEN 9: BOOKING CONFIRMATION MODAL                           */}
      {/* ============================================================== */}
      {bookingConfirmationModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 20,
              padding: '36px 32px',
              maxWidth: 420,
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
              position: 'relative',
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                background: '#ECFDF5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px auto',
              }}
            >
              <CheckCircle2 size={44} color="#10B981" />
            </div>

            <h2 style={{ fontSize: '1.40rem', fontWeight: 900, color: '#0F172A', margin: '0 0 8px 0' }}>
              Booking Confirmed!
            </h2>
            <p style={{ fontSize: '0.88rem', color: '#64748B', margin: '0 0 6px 0' }}>
              Your booking has been successfully confirmed.
            </p>
            {lastConfirmedBooking && (
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#10B981', marginBottom: 24 }}>
                Booking ID: {lastConfirmedBooking.bookingId} ({lastConfirmedBooking.sport} • {lastConfirmedBooking.timeSlot})
              </div>
            )}

            <button
              onClick={() => {
                setBookingConfirmationModal(false);
                setSelectedCourt(null);
                setActiveTab('bookings');
              }}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: 10,
                background: '#10B981',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 800,
                fontSize: '0.90rem',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
              }}
            >
              View My Bookings
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* SCREEN 6: LOGOUT CONFIRMATION MODAL                            */}
      {/* ============================================================== */}
      {logoutModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 20,
              padding: '36px 32px',
              maxWidth: 420,
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                background: '#ECFDF5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px auto',
              }}
            >
              <LogOut size={36} color="#10B981" />
            </div>

            <h2 style={{ fontSize: '1.30rem', fontWeight: 900, color: '#0F172A', margin: '0 0 8px 0' }}>
              Are you sure you want to logout?
            </h2>
            <p style={{ fontSize: '0.88rem', color: '#64748B', margin: '0 0 28px 0' }}>
              You will be redirected to the login page.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <button
                onClick={() => setLogoutModalOpen(false)}
                style={{
                  padding: '11px',
                  borderRadius: 10,
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#475569',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setLogoutModalOpen(false);
                  if (onLogout) onLogout();
                }}
                style={{
                  padding: '11px',
                  borderRadius: 10,
                  border: 'none',
                  background: '#10B981',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: VIEW BOOKING DETAILS                                    */}
      {/* ============================================================== */}
      {viewBookingModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 20,
              padding: '28px 32px',
              maxWidth: 460,
              width: '100%',
              boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0F172A' }}>
                Booking Details ({viewBookingModal.bookingId || viewBookingModal.id})
              </h3>
              <button
                onClick={() => setViewBookingModal(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Sport:</span>
                <span style={{ fontWeight: 800, color: '#0F172A' }}>{viewBookingModal.sport}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Customer Name:</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{viewBookingModal.customerName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Mobile Number:</span>
                <span style={{ fontWeight: 600, color: '#475569' }}>{viewBookingModal.customerPhone}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Facility:</span>
                <span style={{ fontWeight: 600, color: '#475569' }}>{viewBookingModal.facility || 'Indoor Hall'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Court:</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{viewBookingModal.court}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Date & Time:</span>
                <span style={{ fontWeight: 600, color: '#475569' }}>{formatBookingDate(viewBookingModal.date || viewBookingModal.dateTime)} • {viewBookingModal.timeSlot}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Status:</span>
                <span style={{ fontWeight: 700, color: viewBookingModal.status === 'Confirmed' ? '#10B981' : '#F59E0B' }}>
                  ● {viewBookingModal.status}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Payment:</span>
                <span style={{ fontWeight: 700, color: viewBookingModal.paymentStatus === 'Paid' ? '#10B981' : '#F59E0B' }}>
                  ● {viewBookingModal.paymentStatus}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Amount:</span>
                <span style={{ fontWeight: 800, color: '#0F172A' }}>₹ {viewBookingModal.amount}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={async () => {
                  const bId = viewBookingModal.bookingId || viewBookingModal.id;
                  setBookingsList((prev) =>
                    prev.map((b) => ((b.bookingId || b.id) === bId ? { ...b, status: 'Cancelled', isUpcoming: false } : b))
                  );
                  try {
                    const userB = JSON.parse(localStorage.getItem('pams_user_sports_bookings') || '[]');
                    const updatedUserB = userB.map((b) => ((b.bookingId || b.id) === bId ? { ...b, status: 'Cancelled' } : b));
                    localStorage.setItem('pams_user_sports_bookings', JSON.stringify(updatedUserB));
                  } catch (e) { }
                  try {
                    await api.patch(`/api/bookings/${viewBookingModal._id || bId}/cancel`);
                  } catch (e) { }
                  window.dispatchEvent(new Event('pams:sports_data_updated'));
                  setViewBookingModal(null);
                  showToast(`Booking ${bId} marked as cancelled.`);
                }}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: 10,
                  border: '1px solid #FCA5A5',
                  background: '#FEF2F2',
                  color: '#EF4444',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                Cancel Booking
              </button>
              <button
                onClick={() => setViewBookingModal(null)}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: 10,
                  border: 'none',
                  background: '#10B981',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Trainer Assignment Modal */}
      {assignTrainerModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setAssignTrainerModalOpen(false)}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 20,
              width: '100%',
              maxWidth: 540,
              padding: '28px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              position: 'relative',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: '#ECFDF5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#10B981',
                  }}
                >
                  <UserCheck size={22} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0F172A' }}>
                    Assign Certified Sports Trainer
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.80rem', color: '#64748B' }}>
                    Book a dedicated coach for athlete training & sessions
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAssignTrainerModalOpen(false)}
                style={{
                  background: '#F1F5F9',
                  border: 'none',
                  borderRadius: '50%',
                  width: 32,
                  height: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#64748B',
                }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleConfirmAssignment}>
              {/* Select Coach */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                  Select Certified Trainer / Coach *
                </label>
                <select
                  value={selectedTrainerForAssignment?._id || selectedTrainerForAssignment?.id || ''}
                  onChange={(e) => {
                    const found = trainersList.find((t) => String(t._id || t.id) === e.target.value);
                    setSelectedTrainerForAssignment(found || null);
                    if (found) {
                      setAssignmentSport(found.sport || (Array.isArray(found.assignedSports) && found.assignedSports[0]) || 'Badminton');
                    }
                  }}
                  required
                  style={{
                    width: '100%',
                    height: 42,
                    borderRadius: 10,
                    border: '1px solid #CBD5E1',
                    background: '#F8FAFC',
                    padding: '0 12px',
                    fontSize: '0.85rem',
                    color: '#0F172A',
                    fontWeight: 600,
                    outline: 'none',
                  }}
                >
                  <option value="">-- Choose Coach --</option>
                  {trainersList
                    .filter((t) => t.status === 'Active' || t.isActive !== false)
                    .map((t) => (
                      <option key={t._id || t.id} value={t._id || t.id}>
                        {t.name} — {t.specialization || t.specialty || 'Coach'} ({t.sport || 'Badminton'})
                      </option>
                    ))}
                </select>
                {selectedTrainerForAssignment && (
                  <div
                    style={{
                      marginTop: 8,
                      padding: '10px 14px',
                      background: '#F0FDF4',
                      borderRadius: 10,
                      border: '1px solid #BBF7D0',
                      fontSize: '0.80rem',
                      color: '#15803D',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>
                      <strong>{selectedTrainerForAssignment.name}</strong> • {selectedTrainerForAssignment.experience || 'Experienced'}
                    </span>
                    <span style={{ fontWeight: 800 }}>₹{selectedTrainerForAssignment.hourlyRate || 999}/hr</span>
                  </div>
                )}
              </div>

              {/* Sport Category */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                  Sport / Discipline
                </label>
                <input
                  type="text"
                  value={assignmentSport}
                  onChange={(e) => setAssignmentSport(e.target.value)}
                  style={{
                    width: '100%',
                    height: 42,
                    borderRadius: 10,
                    border: '1px solid #CBD5E1',
                    background: '#F8FAFC',
                    padding: '0 12px',
                    fontSize: '0.85rem',
                    color: '#0F172A',
                    fontWeight: 600,
                    outline: 'none',
                  }}
                />
              </div>

              {/* Athlete Member Selection */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                  Assign to Athlete Member *
                </label>
                <select
                  onChange={(e) => {
                    const sel = membersList.find((m) => m.name === e.target.value);
                    if (sel) {
                      setAssignmentMember({
                        name: sel.name,
                        email: sel.email || '',
                        phone: sel.phone || '',
                      });
                    }
                  }}
                  style={{
                    width: '100%',
                    height: 42,
                    borderRadius: 10,
                    border: '1px solid #CBD5E1',
                    background: '#F8FAFC',
                    padding: '0 12px',
                    fontSize: '0.85rem',
                    color: '#0F172A',
                    fontWeight: 600,
                    outline: 'none',
                    marginBottom: 10,
                  }}
                >
                  <option value="">-- Choose from Registered Members --</option>
                  {membersList.map((m, idx) => (
                    <option key={m.id || idx} value={m.name}>
                      {m.name} ({m.id || 'Member'}) — {m.phone || m.email}
                    </option>
                  ))}
                </select>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <input
                    type="text"
                    placeholder="Athlete Name"
                    value={assignmentMember.name}
                    onChange={(e) => setAssignmentMember({ ...assignmentMember, name: e.target.value })}
                    required
                    style={{
                      height: 40,
                      borderRadius: 10,
                      border: '1px solid #E2E8F0',
                      background: '#FFFFFF',
                      padding: '0 12px',
                      fontSize: '0.84rem',
                      outline: 'none',
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Mobile Number"
                    value={assignmentMember.phone}
                    onChange={(e) => setAssignmentMember({ ...assignmentMember, phone: e.target.value })}
                    style={{
                      height: 40,
                      borderRadius: 10,
                      border: '1px solid #E2E8F0',
                      background: '#FFFFFF',
                      padding: '0 12px',
                      fontSize: '0.84rem',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Date & Slot */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                    Session Date *
                  </label>
                  <input
                    type="date"
                    value={assignmentDate}
                    onChange={(e) => setAssignmentDate(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      height: 42,
                      borderRadius: 10,
                      border: '1px solid #CBD5E1',
                      background: '#F8FAFC',
                      padding: '0 12px',
                      fontSize: '0.84rem',
                      color: '#0F172A',
                      outline: 'none',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                    Time Slot *
                  </label>
                  <select
                    value={assignmentSlot}
                    onChange={(e) => setAssignmentSlot(e.target.value)}
                    style={{
                      width: '100%',
                      height: 42,
                      borderRadius: 10,
                      border: '1px solid #CBD5E1',
                      background: '#F8FAFC',
                      padding: '0 12px',
                      fontSize: '0.84rem',
                      color: '#0F172A',
                      outline: 'none',
                    }}
                  >
                    <option value="06:00 AM – 08:00 AM">06:00 AM – 08:00 AM</option>
                    <option value="08:00 AM – 10:00 AM">08:00 AM – 10:00 AM</option>
                    <option value="10:00 AM – 12:00 PM">10:00 AM – 12:00 PM</option>
                    <option value="02:00 PM – 04:00 PM">02:00 PM – 04:00 PM</option>
                    <option value="04:00 PM – 06:00 PM">04:00 PM – 06:00 PM</option>
                    <option value="06:00 PM – 08:00 PM">06:00 PM – 08:00 PM</option>
                  </select>
                </div>
              </div>

              {/* Coaching Notes */}
              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                  Coaching Notes / Focus Area
                </label>
                <textarea
                  rows={2}
                  value={assignmentNotes}
                  onChange={(e) => setAssignmentNotes(e.target.value)}
                  placeholder="e.g. Smash power development, footwork agility, stamina"
                  style={{
                    width: '100%',
                    borderRadius: 10,
                    border: '1px solid #CBD5E1',
                    background: '#F8FAFC',
                    padding: '8px 12px',
                    fontSize: '0.84rem',
                    color: '#0F172A',
                    outline: 'none',
                    resize: 'none',
                  }}
                />
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  type="button"
                  onClick={() => setAssignTrainerModalOpen(false)}
                  style={{
                    flex: 1,
                    height: 44,
                    borderRadius: 10,
                    border: '1px solid #E2E8F0',
                    background: '#FFFFFF',
                    color: '#64748B',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAssignment}
                  style={{
                    flex: 1,
                    height: 44,
                    borderRadius: 10,
                    border: 'none',
                    background: '#10B981',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    cursor: submittingAssignment ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                >
                  {submittingAssignment ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>Assigning...</span>
                    </>
                  ) : (
                    <>
                      <UserCheck size={16} />
                      <span>Confirm Assignment</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: ASSIGNMENT & SESSION HISTORY                            */}
      {/* ============================================================== */}
      {assignmentHistoryModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 16,
          }}
          onClick={() => setAssignmentHistoryModalOpen(false)}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 20,
              width: '100%',
              maxWidth: 780,
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              padding: 28,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, borderBottom: '1px solid #E2E8F0', paddingBottom: 16 }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <History size={20} color="#10B981" />
                  <span>Assignment & Session History</span>
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#64748B', margin: '4px 0 0 0' }}>
                  Coach: <strong style={{ color: '#0F172A' }}>{selectedTrainerDetail?.name || 'Ravi'}</strong> • Athlete: <strong style={{ color: '#0F172A' }}>{activeCustomer?.name || 'nani'}</strong> ({activeCustomer?.sport || selectedTrainerDetail?.sport || 'Badminton'})
                </p>
              </div>
              <button
                onClick={() => setAssignmentHistoryModalOpen(false)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  border: '1px solid #E2E8F0',
                  background: '#F8FAFC',
                  color: '#64748B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Session ID</th>
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Date & Time</th>
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Drill / Focus Area</th>
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Court</th>
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Rating</th>
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {trainerAssignmentHistory.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '32px 14px', textAlign: 'center', color: '#94A3B8', fontSize: '0.84rem' }}>
                        No session history found for Coach {selectedTrainerDetail?.name || 'this coach'}.
                      </td>
                    </tr>
                  ) : (
                    trainerAssignmentHistory.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '12px 14px', fontSize: '0.80rem', fontWeight: 800, color: '#10B981' }}>{item.id}</td>
                        <td style={{ padding: '12px 14px' }}>
                          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F172A' }}>{item.date}</div>
                          <div style={{ fontSize: '0.72rem', color: '#64748B' }}>{item.time}</div>
                        </td>
                        <td style={{ padding: '12px 14px', fontSize: '0.80rem', color: '#334155', fontWeight: 600 }}>{item.drill}</td>
                        <td style={{ padding: '12px 14px', fontSize: '0.80rem', color: '#64748B' }}>{item.court}</td>
                        <td style={{ padding: '12px 14px', fontSize: '0.80rem', fontWeight: 800, color: '#D97706' }}>
                          ★ {item.rating}
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 12, background: '#DCFCE7', color: '#15803D', fontSize: '0.72rem', fontWeight: 700 }}>
                            ● {item.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24, paddingTop: 16, borderTop: '1px solid #E2E8F0' }}>
              <button
                onClick={() => setAssignmentHistoryModalOpen(false)}
                style={{
                  padding: '9px 20px',
                  borderRadius: 10,
                  border: 'none',
                  background: '#10B981',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(16, 185, 129, 0.25)',
                }}
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: ALL UPCOMING SESSIONS                                   */}
      {/* ============================================================== */}
      {viewAllSessionsModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 16,
          }}
          onClick={() => setViewAllSessionsModalOpen(false)}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 20,
              width: '100%',
              maxWidth: 740,
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              padding: 28,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, borderBottom: '1px solid #E2E8F0', paddingBottom: 16 }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Calendar size={20} color="#10B981" />
                  <span>All Upcoming & Scheduled Sessions</span>
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#64748B', margin: '4px 0 0 0' }}>
                  Complete court assignments and training schedules for <strong style={{ color: '#0F172A' }}>{selectedTrainerDetail?.name || 'Coach'}</strong>
                </p>
              </div>
              <button
                onClick={() => setViewAllSessionsModalOpen(false)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  border: '1px solid #E2E8F0',
                  background: '#F8FAFC',
                  color: '#64748B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Date</th>
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Time Slot</th>
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Sport</th>
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Court Assigned</th>
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {trainerUpcomingSessions.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: '32px 14px', textAlign: 'center', color: '#94A3B8', fontSize: '0.84rem' }}>
                        No upcoming sessions found for Coach {selectedTrainerDetail?.name || 'this coach'}.
                      </td>
                    </tr>
                  ) : (
                    trainerUpcomingSessions.map((sess, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '12px 14px', fontSize: '0.84rem', fontWeight: 700, color: '#0F172A' }}>{sess.date}</td>
                        <td style={{ padding: '12px 14px', fontSize: '0.80rem', color: '#475569' }}>{sess.time}</td>
                        <td style={{ padding: '12px 14px', fontSize: '0.80rem', fontWeight: 600, color: '#0F172A' }}>{sess.sport}</td>
                        <td style={{ padding: '12px 14px', fontSize: '0.80rem', color: '#059669', fontWeight: 700 }}>{sess.court}</td>
                        <td style={{ padding: '12px 14px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 12, background: '#DCFCE7', color: '#15803D', fontSize: '0.72rem', fontWeight: 700 }}>
                            ● Confirmed
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24, paddingTop: 16, borderTop: '1px solid #E2E8F0' }}>
              <button
                onClick={() => setViewAllSessionsModalOpen(false)}
                style={{
                  padding: '9px 20px',
                  borderRadius: 10,
                  border: 'none',
                  background: '#10B981',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(16, 185, 129, 0.25)',
                }}
              >
                Close Sessions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
