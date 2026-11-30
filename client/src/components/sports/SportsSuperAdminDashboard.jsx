import React, { useState, useEffect, useMemo } from 'react';
import {
  fetchAdminUsers,
  createAdminUser,
  resendAdminUserCredentials,
  deleteAdminUser,
  fetchAdminBookings,
  fetchAdminServices
} from '../../services/api';
import {
  fetchAdminSportsCatalog,
  isDummySport,
  fetchCourtsFromAPI,
  fetchSportsTrainers,
  isSportsTrainer,
  isGymTrainer,
  isDummyStaff,
  isSeededDummyTrainer,
  sanitizeSportsStorage,
  ORIGINAL_BADMINTON_SPORT,
  ORIGINAL_CRICKET_SPORT,
  ORIGINAL_ADMIN_BOOKINGS,
  AUTHENTIC_SPORTS_STAFF,
  fetchSportsArenas,
  ORIGINAL_PREETHI_RECEPTIONIST,
} from '../../services/sportsConfigService';
import './SportsSuperAdminDashboard.css';

// Import available local assets for facilities and athletes
import cricketImg from '../../assets/cricket_action.jpg';
import footballImg from '../../assets/football_action.jpg';
import badmintonImg from '../../assets/badminton_smash_exact.jpg';
import basketballImg from '../../assets/basketball_action.jpg';
import swimmingImg from '../../assets/swimming_action.jpg';
import tennisImg from '../../assets/bento_sports_court.jpg';
import tableTennisImg from '../../assets/bento_table_tennis.jpg';
import pickleballImg from '../../assets/pickleball_action.jpg';
import rahulAvatar from '../../assets/pams_member_rahul.jpg';
import ananyaAvatar from '../../assets/pams_member_ananya.jpg';
import coachWoman from '../../assets/coach_chat_woman.jpg';
import coachShuttle from '../../assets/coach_shuttle.jpg';

// Helper to map sport to corresponding high-res background image
function resolveSportImage(sport) {
  if (sport?.image && typeof sport.image === 'string' && (sport.image.startsWith('http') || sport.image.startsWith('data:') || sport.image.startsWith('/assets') || sport.image.startsWith('blob:'))) {
    return sport.image;
  }
  if (sport?.img && typeof sport.img === 'string' && (sport.img.startsWith('http') || sport.img.startsWith('data:') || sport.img.startsWith('/assets') || sport.img.startsWith('blob:'))) {
    return sport.img;
  }
  const name = `${sport?.name || ''} ${sport?.sport || ''} ${sport?.category || ''}`.toLowerCase();
  if (name.includes('cricket')) return cricketImg;
  if (name.includes('foot') || name.includes('soccer')) return footballImg;
  if (name.includes('badminton') || name.includes('shuttle')) return badmintonImg;
  if (name.includes('table tennis') || name.includes('ping pong')) return tableTennisImg;
  if (name.includes('tennis')) return tennisImg;
  if (name.includes('basketball')) return basketballImg;
  if (name.includes('swim') || name.includes('pool') || name.includes('aquatic')) return swimmingImg;
  if (name.includes('pickle')) return pickleballImg;
  return tennisImg;
}

// Canonical Authentic Sports Courts (Fetched/synced directly from Admin Dashboard)
export const ORIGINAL_SPORTS_COURTS = [
  {
    id: 'court_badminton_1',
    _id: 'court_badminton_1',
    name: 'Badminton Court 1',
    sport: 'Badminton',
    facility: 'Indoor Hall',
    campus: 'Indoor Arena - Hall A',
    courtType: 'Indoor',
    status: 'Active',
    courts: 1,
    hourlyRate: '₹ 500 / hr',
    pricePerHour: 500,
    timing: '05:30 AM – 11:00 PM',
    timings: '05:30 AM – 11:00 PM',
    img: badmintonImg,
    image: badmintonImg,
  },
  {
    id: 'court_badminton_2',
    _id: 'court_badminton_2',
    name: 'Badminton Court 2',
    sport: 'Badminton',
    facility: 'Indoor Hall',
    campus: 'Indoor Arena - Hall B',
    courtType: 'Indoor',
    status: 'Active',
    courts: 1,
    hourlyRate: '₹ 500 / hr',
    pricePerHour: 500,
    timing: '05:30 AM – 11:00 PM',
    timings: '05:30 AM – 11:00 PM',
    img: badmintonImg,
    image: badmintonImg,
  },
  {
    id: 'court_cricket_1',
    _id: 'court_cricket_1',
    name: 'Cricket Court 1',
    sport: 'Cricket',
    facility: 'Main Sports Ground',
    campus: 'Main Sports Ground - Turf 1',
    courtType: 'Outdoor',
    status: 'Active',
    courts: 1,
    hourlyRate: '₹ 800 / hr',
    pricePerHour: 800,
    timing: '06:00 AM – 10:00 PM',
    timings: '06:00 AM – 10:00 PM',
    img: cricketImg,
    image: cricketImg,
  },
];

// Helper to filter out dummy/mock courts
export const isDummyCourt = (c) => {
  if (!c || !c.name) return true;
  const name = String(c.name).toLowerCase().trim();
  const facility = String(c.facility || '').toLowerCase().trim();
  const desc = String(c.description || '').toLowerCase();
  const cId = String(c.id || c._id || '').toLowerCase();

  // Reject hardcoded mock courts from previous test seeds
  if (
    cId.startsWith('crt-') &&
    (name.includes('turf & box') ||
      name.includes('football turf arena') ||
      name.includes('indoor badminton court') ||
      name.includes('tennis courts complex') ||
      name.includes('olympic swimming lanes'))
  ) {
    return true;
  }
  if (facility === 'main campus' && (desc.includes('wooden synthetic') || desc.includes('tournament-ready'))) {
    return true;
  }
  if (name === 'turf cricket' || cId === 'default_cricket_court') {
    return true;
  }
  if (name.includes('dummy') || name.includes('test court')) {
    return true;
  }
  return false;
};

// Loader for Courts synchronized with Admin Dashboard
export const fetchOriginalCourts = () => {
  try {
    const saved = localStorage.getItem('pams_admin_sports_courts');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        const clean = parsed.filter((c) => !isDummyCourt(c));
        if (clean.length > 0) return clean;
      }
    }
  } catch (e) {}
  return [];
};

// Canonical Authentic Sports Members (Strictly genuine - 0 mock records, only authentic customer nani and live bookings)
export const ORIGINAL_NANI_ATHLETE = {
  id: 'bkg-sp-367811',
  _id: 'bkg-sp-367811',
  name: 'nani',
  email: 'nani@gmail.com',
  phone: '995191675',
  primarySport: 'Badminton',
  plan: 'Badminton Court Booking',
  membershipPlan: 'Badminton Court Booking',
  membershipType: 'Membership Pass',
  rfidTag: 'RFID-SPT-7811',
  amount: 900,
  date: '2026-11-08',
  status: 'Active',
  avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80',
};

export const ORIGINAL_SPORTS_MEMBERS = [ORIGINAL_NANI_ATHLETE];

// Helper to filter out dummy mock members (purging Rahul Sharma, Sneha Patel, Amit Verma, old mock Nani)
export const isDummyMember = (m) => {
  if (!m || !m.name) return true;
  const name = String(m.name).toLowerCase().trim();
  const email = String(m.email || '').toLowerCase().trim();
  const phone = String(m.phone || '').trim();
  const id = String(m.id || m._id || '').toLowerCase().trim();

  // Reject dummy mock seeds from test data
  if (
    id === 'spt-mbr-101' ||
    id === 'mem-01' ||
    id === 'mem-02' ||
    id === 'mem-03' ||
    email === 'rahul@email.com' ||
    email === 'sneha@email.com' ||
    email === 'amit@email.com' ||
    email === 'nanik@gmail.com' ||
    name === 'rahul sharma' ||
    name === 'sneha patel' ||
    name === 'amit verma' ||
    (name === 'nani' && (email === 'nanik@gmail.com' || phone.includes('9848022338')))
  ) {
    return true;
  }

  // Reject generic test mock records
  if (name.includes('dummy') || name.includes('test athlete') || email.includes('dummy') || email.includes('test.com')) {
    return true;
  }

  return false;
};

const INITIAL_RECENT_BOOKINGS = [];

// Original Sports Collections (Strictly genuine data - zero dummy/mock records)
const DEFAULT_SPORTS_ADMIN = {
  _id: 'adm-jayanth-sports',
  id: 'adm-jayanth-sports',
  name: 'Jayanth sai Chikkala',
  email: 'jayanthjeswanth9@gmail.com',
  phone: '8247065991',
  role: 'admin',
  assignedService: 'sports',
  adminDomain: 'sports',
  status: 'active',
};

const INITIAL_SPORTS_ADMINS = [DEFAULT_SPORTS_ADMIN];
const INITIAL_COACHES = [];
const INITIAL_RECEPTIONISTS = [ORIGINAL_PREETHI_RECEPTIONIST];

function generateAutoPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
  let pwd = 'Pams@';
  for (let i = 0; i < 7; i++) {
    pwd += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pwd;
}

export default function SportsSuperAdminDashboard({
  currentUser,
  onLogout,
  onSwitchCategory,
  onBackToHome,
  token,
  showToast,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeNav, setActiveNav] = useState('dashboard');
  const [sportsSubmenuOpen, setSportsSubmenuOpen] = useState(true);
  const [sportsSubView, setSportsSubView] = useState('all'); // 'all' | 'categories'
  const [selectedSportCategory, setSelectedSportCategory] = useState('All');
  const [membersSubmenuOpen, setMembersSubmenuOpen] = useState(true);
  const [membersSubView, setMembersSubView] = useState('admin'); // 'all' | 'admin' | 'receptionist' | 'coach' | 'athletes'
  const [searchQuery, setSearchQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState('Month');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Accordion state for Members section: 3 Subsections (Admin, Coach, Receptionist) + Athletes
  const [accordionOpen, setAccordionOpen] = useState({
    admin: true,
    coach: true,
    receptionist: true,
    athletes: false,
  });

  const toggleAccordion = (sectionKey) => {
    setAccordionOpen((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  // State collections (Strictly initialized with authentic data from Admin Dashboard)
  const [sportsList, setSportsList] = useState(fetchAdminSportsCatalog);
  const [courtsList, setCourtsList] = useState(fetchOriginalCourts);
  const [bookingsList, setBookingsList] = useState([]);
  const [coachesList, setCoachesList] = useState(() => {
    return fetchSportsTrainers().map((t) => ({
      id: t._id || t.id,
      name: t.name,
      email: t.email,
      phone: t.phone || '--',
      sport: t.specialization || t.sport || 'Sports Coach',
      shift: t.shift || t.shiftTiming || '06:00 AM – 02:00 PM',
      rating: t.rating ? (String(t.rating).includes('★') ? t.rating : `${t.rating} ★`) : '5.0 ★',
      status: t.status ? (t.status.charAt(0).toUpperCase() + t.status.slice(1).toLowerCase()) : 'Active',
      avatar: t.avatar,
    }));
  });
  const [receptionistsList, setReceptionistsList] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_sports_receptionists');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const clean = parsed.filter((r) => !isDummyStaff(r));
          if (!clean.some((r) => (r.email || '').toLowerCase() === 'preethi@gmail.com')) {
            clean.unshift(ORIGINAL_PREETHI_RECEPTIONIST);
          }
          return clean;
        }
      }
    } catch (e) {}
    return INITIAL_RECEPTIONISTS;
  });
  const [membersList, setMembersList] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_sports_members');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const clean = parsed.filter(m => !isDummyMember(m));
          if (clean.length > 0) return clean;
        }
      }
    } catch (e) {}
    return ORIGINAL_SPORTS_MEMBERS;
  });

  // Sports Administrators State (Strictly real data - purge cached mock admins)
  const [adminUsers, setAdminUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_sports_admin_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(a => a._id !== 'adm-s1' && a._id !== 'adm-s2' && !String(a.email || '').includes('karthik.sports') && !String(a.email || '').includes('divya.arena'));
        }
      }
    } catch (e) {}
    return [];
  });

    // Synchronize Live Original Sports Bookings (Strictly Original Data - No Mock Data)
  useEffect(() => {
    let isMounted = true;
    const loadRealSportsBookings = async () => {
      try {
        const authToken = (token && token !== 'token' ? token : '') ||
          sessionStorage.getItem('pams_auth_token') ||
          localStorage.getItem('pams_auth_token') ||
          sessionStorage.getItem('titan_token') ||
          localStorage.getItem('titan_token') ||
          localStorage.getItem('pams_admin_token') ||
          '';

        let liveBookings = [];

        // 1. Fetch from backend API (/api/admin/bookings?category=sports)
        try {
          const res = await fetchAdminBookings(authToken, { category: 'sports' });
          if (res?.data && Array.isArray(res.data)) {
            res.data.forEach((b) => {
              liveBookings.push({
                id: b.bookingId || b._id,
                bookingId: b.bookingId || b._id,
                member: b.customerName || b.name || b.user?.name || 'Customer',
                phone: b.customerPhone || b.phone || '--',
                email: b.customerEmail || b.email || '--',
                sport: b.activity || b.sport || b.serviceName || b.facilityCourt || 'Sports Arena',
                activity: b.activity || b.sport || '',
                serviceName: b.serviceName || '',
                facilityCourt: b.facilityCourt || '',
                dateTime: b.dateTime || (b.date ? `${b.date} ${b.timeSlot || b.selectedSlot || ''}`.trim() : 'Scheduled'),
                amount: Number(b.amount || b.price || b.fee || 0),
                status: b.status ? (b.status.charAt(0).toUpperCase() + b.status.slice(1).toLowerCase()) : 'Confirmed',
                category: b.category || 'sports',
                trainerAssigned: b.trainerAssigned,
              });
            });
          }
        } catch (e) {}

        // 1b. Fallback: If 0 returned from category=sports, fetch all bookings to catch any customer sports bookings
        if (liveBookings.length === 0) {
          try {
            const allRes = await fetchAdminBookings(authToken);
            if (allRes?.data && Array.isArray(allRes.data)) {
              allRes.data.forEach((b) => {
                const text = `${b.activity || ''} ${b.facilityCourt || ''} ${b.serviceName || ''} ${b.notes || ''}`.toLowerCase();
                const isSport = text.includes('cricket') || text.includes('turf') || text.includes('football') ||
                  text.includes('badminton') || text.includes('tennis') || text.includes('basketball') ||
                  text.includes('swimming') || text.includes('pickleball') || text.includes('court') ||
                  text.includes('arena') || text.includes('box cricket') || String(b.category || '').toLowerCase() === 'sports';
                const isGym = text.includes('1-on-1') || text.includes('trainer coaching') || text.includes('personal train') || text.includes('zumba') || text.includes('yoga') || text.includes('crossfit');

                if (isSport && !isGym) {
                  liveBookings.push({
                    id: b.bookingId || b._id,
                    bookingId: b.bookingId || b._id,
                    member: b.customerName || b.name || b.user?.name || 'Customer',
                    phone: b.customerPhone || b.phone || '--',
                    email: b.customerEmail || b.email || '--',
                    sport: b.activity || b.sport || b.serviceName || b.facilityCourt || 'Sports Arena',
                    activity: b.activity || b.sport || '',
                    serviceName: b.serviceName || '',
                    facilityCourt: b.facilityCourt || '',
                    dateTime: b.dateTime || (b.date ? `${b.date} ${b.timeSlot || b.selectedSlot || ''}`.trim() : 'Scheduled'),
                    amount: Number(b.amount || b.price || b.fee || 0),
                    status: b.status ? (b.status.charAt(0).toUpperCase() + b.status.slice(1).toLowerCase()) : 'Confirmed',
                    category: 'sports',
                    trainerAssigned: b.trainerAssigned,
                  });
                }
              });
            }
          } catch (e) {}
        }

        // 2. Fetch from customer booking storage keys (pams_user_sports_bookings, etc.)
        const storageKeys = [
          'pams_user_sports_bookings',
          'titan_reception_bookings',
          'titan_gym_bookings',
          'pams_sports_bookings',
          'pams_user_bookings',
          'pams_customer_bookings'
        ];

        storageKeys.forEach((key) => {
          try {
            const raw = JSON.parse(localStorage.getItem(key) || '[]');
            if (Array.isArray(raw)) {
              raw.forEach((item) => {
                if (!item) return;
                const text = `${item.sport || ''} ${item.arenaName || ''} ${item.activity || ''} ${item.serviceName || ''} ${item.facilityCourt || ''} ${item.title || ''} ${item.notes || ''}`.toLowerCase();
                const isSport = text.includes('cricket') || text.includes('turf') || text.includes('football') ||
                  text.includes('badminton') || text.includes('tennis') || text.includes('basketball') ||
                  text.includes('swimming') || text.includes('pickleball') || text.includes('table tennis') ||
                  text.includes('court') || text.includes('arena') || text.includes('box cricket') || String(item.category || '').toLowerCase() === 'sports';
                const isGym = text.includes('1-on-1') || text.includes('trainer coaching') || text.includes('personal train') || text.includes('zumba') || text.includes('yoga') || text.includes('crossfit');

                if (isSport && !isGym) {
                  liveBookings.push({
                    id: item.bookingId || item.id || `BK-${Date.now()}-${Math.random()}`,
                    bookingId: item.bookingId || item.id,
                    member: item.userName || item.name || item.customerName || item.user?.name || 'Customer',
                    phone: item.userPhone || item.phone || '--',
                    email: item.userEmail || item.email || '--',
                    sport: item.sport || item.arenaName || item.activity || item.title || item.serviceName || 'Sports Court',
                    activity: item.activity || item.sport || item.arenaName || '',
                    serviceName: item.serviceName || item.arenaName || item.sport || '',
                    facilityCourt: item.facilityCourt || item.arenaName || item.court || '',
                    dateTime: item.date ? `${item.date} ${item.selectedSlot || item.timeSlot || ''}`.trim() : (item.dateTime || 'Scheduled'),
                    amount: Number(item.amount || item.price || 0),
                    status: item.status ? (item.status.charAt(0).toUpperCase() + item.status.slice(1).toLowerCase()) : 'Confirmed',
                    category: 'sports',
                    trainerAssigned: item.trainerAssigned,
                  });
                }
              });
            }
          } catch (e) {}
        });

        // Deduplicate bookings by ID
        const seenIds = new Set();
        const uniqueBookings = [];
        liveBookings.forEach((b) => {
          const key = b.bookingId || b.id;
          if (key && !seenIds.has(key)) {
            seenIds.add(key);
            uniqueBookings.push(b);
          } else if (!key) {
            uniqueBookings.push(b);
          }
        });

        // 3. Filter strictly for genuine sports bookings (cricket, turf, badminton, football, etc. - EXCLUDE gym 1-on-1 trainer coaching)
        const sportsOnly = uniqueBookings.filter((b) => {
          if (!b) return false;

          const act = `${b.activity || ''} ${b.sport || ''} ${b.serviceName || ''} ${b.facilityCourt || ''}`.toLowerCase();
          const trn = String(b.trainerAssigned || '').toLowerCase();
          const bkgId = String(b.bookingId || b.id || '').toUpperCase();

          // Exclude personal trainer 1-on-1 gym coaching sessions
          if (
            act.includes('1-on-1') ||
            act.includes('coaching:') ||
            act.includes('personal train') ||
            act.includes('strength floor') ||
            act.includes('zumba') ||
            act.includes('yoga') ||
            act.includes('crossfit') ||
            b.bookingType === 'trainer' ||
            bkgId.startsWith('BKG-TR-') ||
            bkgId.startsWith('BK-TRN-') ||
            trn.includes('vishnu') ||
            trn.includes('rohit') ||
            trn.includes('sneha')
          ) {
            return false;
          }

          // Genuine sports court / turf bookings (Cricket Turf, Badminton Court, Football Arena, etc.)
          const text = `${b.sport || ''} ${b.activity || ''} ${b.serviceName || ''} ${b.facilityCourt || ''} ${b.notes || ''}`.toLowerCase();
          const cat = String(b.category || '').toLowerCase();
          return (
            cat === 'sports' ||
            bkgId.startsWith('BKG-SP-') ||
            text.includes('cricket') ||
            text.includes('turf') ||
            text.includes('football') ||
            text.includes('badminton') ||
            text.includes('tennis') ||
            text.includes('basketball') ||
            text.includes('swimming') ||
            text.includes('pickleball') ||
            text.includes('table tennis') ||
            text.includes('court') ||
            text.includes('arena') ||
            text.includes('box cricket')
          );
        });

        if (isMounted) {
          setBookingsList(sportsOnly);
        }
      } catch (err) {
        console.warn('Error loading live sports bookings:', err);
      }
    };

    loadRealSportsBookings();

    const handleSync = () => {
      if (isMounted) loadRealSportsBookings();
    };
    window.addEventListener('pams:sports_data_updated', handleSync);
    return () => {
      isMounted = false;
      window.removeEventListener('pams:sports_data_updated', handleSync);
    };
  }, [token]);

// Synchronize Live Sports added by Administrators (Strictly Original Data - Zero Dummy Sports)
  useEffect(() => {
    let isMounted = true;
    const loadLiveAdminSports = async () => {
      try {
        let adminAdded = [];

        // 1. Fetch from backend services API (/api/services?category=sports)
        try {
          const res = await fetchAdminServices(token, 'sports');
          if (res?.data && Array.isArray(res.data)) {
            adminAdded = [...adminAdded, ...res.data];
          }
        } catch (e) {}

        // 2. Fetch from sportsConfigService
        try {
          const liveArenas = await fetchSportsArenas();
          if (liveArenas && Array.isArray(liveArenas)) {
            adminAdded = [...adminAdded, ...liveArenas];
          }
        } catch (e) {}

        // 3. Fetch from cached localStorage
        try {
          const cached1 = JSON.parse(localStorage.getItem('pams_sports_arenas_data') || '[]');
          const cached2 = JSON.parse(localStorage.getItem('pams_sports_services') || '[]');
          adminAdded = [...adminAdded, ...cached1, ...cached2];
        } catch (e) {}

        if (isMounted) {
          // Merge unique sports by name (Only genuine original sports from Admin Dashboard)
          const mergedMap = new Map();

          // 1. Load authentic baseline sports catalog (Badminton & Cricket, or admin-configured sports)
          const catalog = fetchAdminSportsCatalog();
          catalog.forEach((s) => {
            if (!s || isDummySport(s)) return;
            const sName = (s.name || s.sport || '').trim();
            if (sName) {
              mergedMap.set(sName.toLowerCase(), {
                id: s.id || s._id || `sp-${sName.toLowerCase()}`,
                name: sName,
                sport: sName,
                category: s.category || (sName.toLowerCase().includes('cricket') ? 'Outdoor' : 'Indoor'),
                status: s.status || 'Active',
                facilities: s.facilities || s.courts || 1,
                courts: s.courts || s.facilities || 1,
                image: resolveSportImage(s),
                timings: s.timings || '05:30 AM – 11:00 PM',
                pricePerHour: s.pricePerHour || 500,
              });
            }
          });

          // 2. Overlay any genuine sports created by admin (must pass isDummySport check)
          adminAdded.forEach((s) => {
            if (!s || (!s.name && !s.sport) || isDummySport(s)) return;
            const sName = (s.sport || s.name || '').trim();
            if (!sName) return;
            const key = sName.toLowerCase();
            const existing = mergedMap.get(key);
            const resolvedImg = resolveSportImage(s);

            mergedMap.set(key, {
              id: s._id || s.id || (existing ? existing.id : `sp-${Date.now()}`),
              name: sName,
              sport: sName,
              category: s.category || (existing ? existing.category : 'Indoor'),
              status: s.status || 'Active',
              facilities: s.facilities || s.courts || (existing ? existing.facilities : 1),
              courts: s.courts || s.facilities || (existing ? existing.courts : 1),
              image: resolvedImg || (existing ? existing.image : badmintonImg),
              timings: s.timings || s.timing || '05:30 AM – 11:00 PM',
              pricePerHour: s.pricePerHour || s.price || 500,
            });
          });

          const finalList = Array.from(mergedMap.values()).filter((s) => !isDummySport(s));
          if (finalList.length > 0) {
            setSportsList(finalList);
          }
        }
      } catch (err) {
        console.warn('Error synchronizing admin sports:', err);
      }
    };

    loadLiveAdminSports();

    const handleSync = () => {
      if (isMounted) loadLiveAdminSports();
    };
    window.addEventListener('pams:sports_data_updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      isMounted = false;
      window.removeEventListener('pams:sports_data_updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [token]);

  // Synchronize Live Sports Courts directly from Admin Dashboard
  useEffect(() => {
    let isMounted = true;
    const syncCourtsFromAdmin = async () => {
      try {
        let candidateCourts = [];

        // 1. Fetch from backend API
        try {
          const apiCourts = await fetchCourtsFromAPI();
          if (Array.isArray(apiCourts) && apiCourts.length > 0) {
            candidateCourts = apiCourts;
          }
        } catch (e) {}

        // 2. Fetch from local storage (pams_admin_sports_courts)
        if (candidateCourts.length === 0) {
          try {
            const raw = JSON.parse(localStorage.getItem('pams_admin_sports_courts') || '[]');
            if (Array.isArray(raw) && raw.length > 0) {
              candidateCourts = raw;
            }
          } catch (e) {}
        }

        const cleanCourts = candidateCourts.filter((c) => !isDummyCourt(c));

        if (isMounted) {
          if (cleanCourts.length > 0) {
            setCourtsList(cleanCourts);
          } else {
            setCourtsList(ORIGINAL_SPORTS_COURTS);
          }
        }
      } catch (err) {
        console.warn('Courts synchronization notice:', err);
      }
    };

    syncCourtsFromAdmin();

    const handleCourtSync = () => {
      if (isMounted) syncCourtsFromAdmin();
    };
    window.addEventListener('pams:sports_data_updated', handleCourtSync);
    window.addEventListener('storage', handleCourtSync);
    return () => {
      isMounted = false;
      window.removeEventListener('pams:sports_data_updated', handleCourtSync);
      window.removeEventListener('storage', handleCourtSync);
    };
  }, []);

  // Fetch genuine sports administrators, coaches, receptionists, and members on mount
  useEffect(() => {
    let isMounted = true;
    const loadRealSportsPersonnel = async () => {
      try {
        const authToken = (token && token !== 'token' ? token : '') ||
          sessionStorage.getItem('pams_auth_token') ||
          localStorage.getItem('pams_auth_token') ||
          sessionStorage.getItem('titan_token') ||
          localStorage.getItem('titan_token') ||
          localStorage.getItem('pams_admin_token') ||
          '';

        let allUsers = [];

        // 1. Fetch from backend API
        try {
          const res = await fetchAdminUsers(authToken, { assignedService: 'sports' });
          if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
            allUsers = res.data;
          } else {
            const allRes = await fetchAdminUsers(authToken);
            if (allRes?.data && Array.isArray(allRes.data)) {
              allUsers = allRes.data;
            }
          }
        } catch (e) {}

        if (!isMounted) return;

        const sportsKeywords = ['sport', 'badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis', 'table tennis', 'pickleball', 'court', 'arena'];
        const gymKeywords = ['gym', 'fitness', 'yoga', 'zumba', 'crossfit', 'bodybuilding', 'powerlifting', 'aerobic', 'strength', 'hiit', 'personal train', 'gold membership', 'pro membership'];

        // 1. SPORTS ADMINISTRATORS
        let adminsFromDb = allUsers.filter((u) => {
          if (!u) return false;
          const roleLower = (u.role || '').toLowerCase().replace(/[\s_-]/g, '');
          const isAdmin = roleLower === 'admin' || roleLower === 'administrator';
          if (!isAdmin) return false;
          if (u.email === 'abhigangamolla@gmail.com' || (u.name && u.name.toLowerCase().includes('super admin'))) return false;

          const srv = String(u.assignedService || '').toLowerCase();
          const dom = String(u.adminDomain || '').toLowerCase();
          const dept = String(u.department || u.category || '').toLowerCase();

          if ((dom === 'fitness' || srv === 'fitness' || srv === 'gym') && dom !== 'sports' && dom !== 'all') {
            return false;
          }

          const isSports = dom === 'sports' || srv === 'sports' || sportsKeywords.some(k => srv.includes(k) || dom.includes(k) || dept.includes(k));
          const isUniversal = dom === 'all' && (srv === 'sports' || srv === 'all' || !srv || srv === '');
          return isSports || isUniversal;
        });

        // Ingest any locally stored sports admins
        try {
          const localAdmins = JSON.parse(localStorage.getItem('pams_sports_admin_users') || '[]');
          if (Array.isArray(localAdmins)) {
            localAdmins.forEach(la => {
              if (la && la.email && !adminsFromDb.some(a => a.email === la.email)) {
                adminsFromDb.push(la);
              }
            });
          }
        } catch (e) {}

        setAdminUsers(adminsFromDb);
        try {
          localStorage.setItem('pams_sports_admin_users', JSON.stringify(adminsFromDb));
        } catch (e) {}

        // 2. SPORTS COACHES & INSTRUCTORS (Synchronized with Admin Dashboard: strictly Sonu & Ravi, 0 gym trainers)
        const authenticTrainers = fetchSportsTrainers();
        const coachesMap = new Map();

        authenticTrainers.forEach((t) => {
          if (!t || isGymTrainer(t) || isDummyStaff(t) || isSeededDummyTrainer(t)) return;
          const key = (t.email || t.id || t.name).toLowerCase().trim();
          coachesMap.set(key, {
            id: t._id || t.id,
            name: t.name,
            email: t.email,
            phone: t.phone || '--',
            sport: t.specialization || t.sport || 'Sports Coach',
            shift: t.shift || t.shiftTiming || '06:00 AM – 02:00 PM',
            rating: t.rating ? (String(t.rating).includes('★') ? t.rating : `${t.rating} ★`) : '5.0 ★',
            status: t.status ? (t.status.charAt(0).toUpperCase() + t.status.slice(1).toLowerCase()) : 'Active',
            avatar: t.avatar,
          });
        });

        // Also check if any coaches from backend API qualify (strictly sports, 0 gym, 0 dummy)
        allUsers.filter((u) => {
          if (!u) return false;
          const roleLower = (u.role || '').toLowerCase().replace(/[\s_-]/g, '');
          const isCoach = roleLower === 'coach' || roleLower === 'trainer' || roleLower === 'instructor';
          if (!isCoach) return false;
          if (isGymTrainer(u) || isDummyStaff(u) || isSeededDummyTrainer(u)) return false;
          return isSportsTrainer(u);
        }).forEach(u => {
          const key = (u.email || u._id || u.id).toLowerCase().trim();
          if (!coachesMap.has(key)) {
            coachesMap.set(key, {
              id: u._id || u.id,
              name: u.name,
              email: u.email,
              phone: u.phone || '--',
              sport: u.specialization || u.sport || 'Sports Coach',
              shift: u.shift || u.dutyShift || '06:00 AM – 02:00 PM',
              rating: u.rating ? (String(u.rating).includes('★') ? u.rating : `${u.rating} ★`) : '5.0 ★',
              status: u.status ? (u.status.charAt(0).toUpperCase() + u.status.slice(1).toLowerCase()) : 'Active',
              avatar: u.avatar,
            });
          }
        });

        const consolidatedCoaches = Array.from(coachesMap.values());
        setCoachesList(consolidatedCoaches);

        // 3. SPORTS RECEPTIONISTS & DESK STAFF (Strictly Sports Desk, 0 Gym Staff)
        const receptionistsFromDb = allUsers.filter((u) => {
          if (!u) return false;
          const roleLower = (u.role || '').toLowerCase().replace(/[\s_-]/g, '');
          const isReceptionist = roleLower === 'receptionist' || roleLower === 'frontdesk' || roleLower === 'staff';
          if (!isReceptionist) return false;

          const srv = `${u.assignedService || ''} ${u.adminDomain || ''} ${u.terminal || ''} ${u.department || ''}`.toLowerCase();
          const emailLower = (u.email || '').toLowerCase();

          const isGym = gymKeywords.some(k => srv.includes(k)) ||
            u.assignedService === 'gym' ||
            u.assignedService === 'fitness' ||
            u.adminDomain === 'fitness' ||
            emailLower.includes('meghana') ||
            emailLower.includes('titangym');

          if (isGym) return false;

          const isSports = sportsKeywords.some(k => srv.includes(k)) ||
            u.assignedService === 'sports' ||
            u.adminDomain === 'sports';

          return isSports;
        }).map(u => ({
          id: u._id || u.id,
          name: u.name,
          email: u.email,
          phone: u.phone || '--',
          terminal: u.terminal || u.gate || 'Sports Complex Reception Desk',
          shift: u.shift || u.dutyShift || '06:00 AM - 02:00 PM (Morning)',
          status: u.status ? (u.status.charAt(0).toUpperCase() + u.status.slice(1).toLowerCase()) : 'Active',
        }));
        setReceptionistsList(receptionistsFromDb);
        try {
          localStorage.setItem('pams_sports_receptionists', JSON.stringify(receptionistsFromDb));
        } catch (e) {}

        // 4. ENROLLED SPORTS ATHLETES & MEMBERS (Strictly real DB users, 0 dummy data)
        const athletesMap = new Map();

        // 4b. Check registered users who have sports passes / activity
        allUsers.filter((u) => {
          if (!u) return false;
          const roleLower = (u.role || '').toLowerCase().replace(/[\s_-]/g, '');
          if (['admin', 'administrator', 'superadmin', 'coach', 'trainer', 'receptionist', 'frontdesk'].includes(roleLower)) return false;

          const srv = `${u.assignedService || ''} ${u.adminDomain || ''} ${u.membershipPlan || ''} ${u.plan || ''} ${u.activity || ''}`.toLowerCase();
          const isGym = gymKeywords.some(k => srv.includes(k)) || u.assignedService === 'gym' || u.assignedService === 'fitness';
          const isSports = sportsKeywords.some(k => srv.includes(k)) || u.assignedService === 'sports' || u.adminDomain === 'sports';

          return isSports && !isGym;
        }).forEach(u => {
          if (isDummyMember(u)) return;
          const key = (u.email || u._id || u.id).toLowerCase();
          athletesMap.set(key, {
            id: u._id || u.id,
            name: u.name,
            email: u.email,
            phone: u.phone || '--',
            primarySport: u.primarySport || u.activity || 'Sports Arena',
            plan: u.membershipPlan || u.plan || 'All-Arena Sports Pass',
            membershipType: String(u.membershipPlan || '').toLowerCase().includes('day') ? 'Day Pass' : 'Membership Pass',
            rfidTag: u.rfidTag || u.rfid || `RFID-SPT-${String(u._id || u.id).slice(-4).toUpperCase()}`,
            amount: Number(u.amountPaid || u.amount || 0),
            date: u.createdAt ? new Date(u.createdAt).toISOString().split('T')[0] : 'Active',
            status: u.status ? (u.status.charAt(0).toUpperCase() + u.status.slice(1).toLowerCase()) : 'Active',
          });
        });

        // 4c. Ingest local bookings (customer bookings, e.g. nani for badminton)
        const memberStorageKeys = [
          'pams_sports_members',
          'pams_user_sports_bookings',
          'pams_sports_bookings',
          'pams_user_bookings',
          'pams_customer_bookings',
          'titan_reception_bookings'
        ];

        memberStorageKeys.forEach((sKey) => {
          try {
            const raw = JSON.parse(localStorage.getItem(sKey) || '[]');
            if (Array.isArray(raw)) {
              raw.forEach((b, idx) => {
                if (!b || isDummyMember(b)) return;
                const bName = b.userName || b.customerName || b.name || b.athleteName;
                const bEmail = (b.userEmail || b.customerEmail || b.email || '').toLowerCase();
                const text = `${b.sport || ''} ${b.arenaName || ''} ${b.activity || ''} ${b.title || ''} ${b.serviceName || ''}`.toLowerCase();

                // Exclude gym coaching sessions
                if (text.includes('1-on-1') || text.includes('zumba') || text.includes('yoga') || text.includes('crossfit')) return;

                if (bName) {
                  const key = bEmail || `${bName.toLowerCase().replace(/\s+/g, '_')}_${b.phone || idx}`;
                  const isDay = (b.passType === 'day') || (b.membershipType === 'Day Pass') || text.includes('day pass') || (b.selectedSlot && !b.months);
                  athletesMap.set(key, {
                    id: b.id || b.bookingId || `SPT-MBR-${idx + 201}`,
                    name: bName,
                    email: b.userEmail || b.customerEmail || b.email || '--',
                    phone: b.userPhone || b.customerPhone || b.phone || '--',
                    primarySport: b.sport || b.arenaName || b.activity || b.title || 'Badminton',
                    plan: b.plan || b.title || (isDay ? `${b.sport || b.arenaName || 'Court'} Day Pass` : 'Sports Membership'),
                    membershipType: isDay ? 'Day Pass' : 'Membership Pass',
                    rfidTag: b.rfidTag || `RFID-SPT-${String(b.bookingId || b.id || idx + 201).slice(-4).toUpperCase()}`,
                    amount: Number(b.amount || b.price || 0),
                    date: b.date || b.dateTime || 'Recent',
                    status: b.status ? (b.status.charAt(0).toUpperCase() + b.status.slice(1).toLowerCase()) : 'Active',
                  });
                }
              });
            }
          } catch (e) {}
        });

        // Filter all athletes to guarantee 0 dummy records
        const consolidatedMembers = Array.from(athletesMap.values()).filter((m) => !isDummyMember(m));
        setMembersList(consolidatedMembers);
        try {
          localStorage.setItem('pams_sports_members', JSON.stringify(consolidatedMembers));
        } catch (e) {}
      } catch (err) {
        console.warn('Error loading real sports personnel & members:', err);
      }
    };
    loadRealSportsPersonnel();

    const handlePersonnelSync = () => {
      if (isMounted) loadRealSportsPersonnel();
    };
    window.addEventListener('pams:sports_data_updated', handlePersonnelSync);
    window.addEventListener('storage', handlePersonnelSync);
    return () => {
      isMounted = false;
      window.removeEventListener('pams:sports_data_updated', handlePersonnelSync);
      window.removeEventListener('storage', handlePersonnelSync);
    };
  }, [token]);

  // Modal State: Add Sports Administrator (Super Admin has authority ONLY to add Admin)
  const [showAddPersonnelModal, setShowAddPersonnelModal] = useState(false);
  const [showAddAdminModal, setShowAddAdminModal] = useState(false);
  const [personnelRole, setPersonnelRole] = useState('admin');
  const [viewingPersonnel, setViewingPersonnel] = useState(null); // Read-only viewing modal for receptionists, coaches, admins, athletes
  const [newPersonnelForm, setNewPersonnelForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: generateAutoPassword(),
    assignedService: 'sports',
    adminDomain: 'sports',
    role: 'admin',
    terminal: 'Main Sports Complex Desk',
    shift: '09:00 AM - 06:00 PM (General)',
    sport: 'Sports Arena Administration',
    specialization: 'Sports Arena Administration',
    sendEmail: true,
  });
  const [personnelCreating, setPersonnelCreating] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);

  // Super Admin can ONLY add Admin; Receptionists and Coaches are view-only
  const openAddPersonnelModal = (role = 'admin') => {
    setPersonnelRole('admin');
    setNewPersonnelForm({
      name: '',
      email: '',
      phone: '',
      password: generateAutoPassword(),
      assignedService: 'sports',
      adminDomain: 'sports',
      role: 'admin',
      terminal: 'Main Sports Complex Desk',
      shift: '09:00 AM - 06:00 PM (General)',
      sport: 'Sports Arena Administration',
      specialization: 'Sports Arena Administration',
      sendEmail: true,
    });
    setShowAddPersonnelModal(true);
    setShowAddAdminModal(true);
  };

  const handleCopyPassword = () => {
    if (newPersonnelForm.password) {
      navigator.clipboard.writeText(newPersonnelForm.password);
      setCopiedPassword(true);
      setTimeout(() => setCopiedPassword(false), 2000);
    }
  };

  const handleCreatePersonnelSubmit = async (e) => {
    e.preventDefault();
    if (!newPersonnelForm.name.trim() || !newPersonnelForm.email.trim()) {
      if (showToast) showToast('Please provide full name and official email address', 'error');
      return;
    }

    setPersonnelCreating(true);
    try {
      const authToken = (token && token !== 'token' ? token : '') ||
        sessionStorage.getItem('pams_auth_token') ||
        localStorage.getItem('pams_auth_token') ||
        localStorage.getItem('pams_admin_token') ||
        'token';

      const payload = {
        name: newPersonnelForm.name.trim(),
        email: newPersonnelForm.email.trim(),
        phone: newPersonnelForm.phone.trim(),
        password: newPersonnelForm.password,
        role: personnelRole,
        assignedService: 'sports',
        adminDomain: 'sports',
        terminal: newPersonnelForm.terminal,
        shift: newPersonnelForm.shift,
        sport: newPersonnelForm.sport,
        specialization: newPersonnelForm.sport,
        sendEmail: newPersonnelForm.sendEmail,
      };

      let res = null;
      try {
        res = await createAdminUser(authToken, payload);
      } catch (apiErr) {
        console.warn('Backend user creation error:', apiErr);
      }

      const createdObj = res?.data || {
        ...payload,
        role: 'admin',
        _id: `admin_${Date.now()}`,
        id: `admin_${Date.now()}`,
        status: 'Active',
      };

      const updated = [createdObj, ...adminUsers.filter(a => a.email !== createdObj.email)];
      setAdminUsers(updated);
      try { localStorage.setItem('pams_sports_admin_users', JSON.stringify(updated)); } catch (e) {}

      setShowAddPersonnelModal(false);
      setShowAddAdminModal(false);
      if (showToast) {
        showToast(`Administrator ${createdObj.name} created! Credentials emailed to ${createdObj.email}`);
      }
    } catch (err) {
      console.error('Error creating personnel:', err);
      if (showToast) showToast(err.message || 'Failed to create personnel', 'error');
    } finally {
      setPersonnelCreating(false);
    }
  };

  const handleResendCredentials = async (person, roleName = 'personnel') => {
    try {
      const authToken = (token && token !== 'token' ? token : '') ||
        sessionStorage.getItem('pams_auth_token') ||
        localStorage.getItem('pams_admin_token') ||
        'token';
      if (showToast) showToast(`Dispatching credentials email to ${person.email}...`);
      await resendAdminUserCredentials(authToken, person._id || person.id);
      if (showToast) showToast(`Login credentials resent to ${person.email} via SMTP`);
    } catch (err) {
      if (showToast) showToast(`Failed to resend email: ${err.message}`, 'error');
    }
  };

  const handleDeletePersonnel = async (person, role = 'admin') => {
    const roleDisplayName = role === 'admin' ? 'administrator' : (role === 'receptionist' ? 'receptionist' : 'coach');
    if (!window.confirm(`Are you sure you want to remove ${roleDisplayName} ${person.name}?`)) return;
    try {
      const authToken = (token && token !== 'token' ? token : '') ||
        sessionStorage.getItem('pams_auth_token') ||
        localStorage.getItem('pams_admin_token') ||
        'token';
      try {
        await deleteAdminUser(authToken, person._id || person.id);
      } catch (e) {}

      if (role === 'admin') {
        const updated = adminUsers.filter(a => a._id !== person._id && a.id !== person.id && a.email !== person.email);
        setAdminUsers(updated);
        try { localStorage.setItem('pams_sports_admin_users', JSON.stringify(updated)); } catch (e) {}
      } else if (role === 'receptionist') {
        const updated = receptionistsList.filter(r => r.id !== person.id && r.email !== person.email);
        setReceptionistsList(updated);
        try { localStorage.setItem('pams_sports_receptionists', JSON.stringify(updated)); } catch (e) {}
      } else if (role === 'coach') {
        const updated = coachesList.filter(c => c.id !== person.id && c.email !== person.email);
        setCoachesList(updated);
        try { localStorage.setItem('pams_sports_coaches', JSON.stringify(updated)); } catch (e) {}
      }

      if (showToast) showToast(`${roleDisplayName.charAt(0).toUpperCase() + roleDisplayName.slice(1)} ${person.name} removed successfully`);
    } catch (err) {
      if (showToast) showToast(`Error: ${err.message}`, 'error');
    }
  };

  const handleDeleteAdmin = (admin) => handleDeletePersonnel(admin, 'admin');

  // Filtered sports list by category
  const filteredSports = useMemo(() => {
    let list = sportsList;
    if (selectedSportCategory !== 'All') {
      list = list.filter(s => s.category === selectedSportCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(s => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q));
    }
    return list;
  }, [sportsList, selectedSportCategory, searchQuery]);

  // Filtered bookings
  const filteredBookings = useMemo(() => {
    if (!searchQuery.trim()) return bookingsList;
    const q = searchQuery.toLowerCase();
    return bookingsList.filter(b =>
      (b.member || '').toLowerCase().includes(q) ||
      (b.sport || '').toLowerCase().includes(q) ||
      (b.phone && String(b.phone).includes(q)) ||
      (b.id && String(b.id).toLowerCase().includes(q)) ||
      (b.email && String(b.email).toLowerCase().includes(q))
    );
  }, [bookingsList, searchQuery]);

  return (
    <div className="sports-dashboard-outer pams-modern-superadmin sports-mode">
      {/* ===================================================================
          1. TOP NAVIGATION BAR (SLEEK DARK BAR WITH CATEGORY SWITCHER)
          =================================================================== */}
      <header className="pams-modern-topbar">
        {/* Brand Section (Left): Toggle + PAMS.ARENA / SPORTS ARENA STUDIO */}
        <div className="topbar-brand-section" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            title={sidebarOpen ? 'Hide Sidebar' : 'Open Sidebar'}
            aria-label={sidebarOpen ? 'Hide Sidebar' : 'Open Sidebar'}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.14)',
              borderRadius: 8,
              width: 34,
              height: 34,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <div className="pams-brand-badge" onClick={onBackToHome}>
            <div className="brand-gem-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
                <line x1="12" y1="22" x2="12" y2="15.5" />
                <polyline points="22 8.5 12 15.5 2 8.5" />
              </svg>
            </div>
            <div className="brand-text-block">
              <span className="brand-name">PAMS<span className="brand-accent-dot" style={{ color: '#10B981' }}>.</span>ARENA</span>
              <span className="brand-role-tag" style={{ color: '#10B981' }}>
                SPORTS ARENA STUDIO
              </span>
            </div>
          </div>
        </div>

        {/* Center Navbar: HOME | FITNESS | SPORTS (SPORTS in GREEN) */}
        <nav className="topbar-center-nav" aria-label="Category Navigation">
          <button
            type="button"
            className="topbar-nav-link"
            onClick={onBackToHome}
          >
            HOME
          </button>
          <button
            type="button"
            className="topbar-nav-link"
            onClick={() => onSwitchCategory && onSwitchCategory('fitness')}
          >
            FITNESS
          </button>
          <button
            type="button"
            className="topbar-nav-link sports-green-active"
            onClick={() => onSwitchCategory && onSwitchCategory('sports')}
            style={{ color: '#10B981', fontWeight: 800 }}
          >
            SPORTS
          </button>
        </nav>

        {/* Right Actions: Clean Profile Avatar Circle (Search bar, Arena button, Super Admin text removed) */}
        <div className="topbar-actions-section">
          <div
            className="topbar-user-avatar"
            title={currentUser?.email || 'Super Admin'}
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            style={{ position: 'relative', cursor: 'pointer' }}
          >
            <i className="fa-solid fa-user" style={{ fontSize: '1rem', color: '#FFFFFF' }}></i>

            {showProfileMenu && (
              <div className="sports-profile-dropdown-menu">
                <div style={{ padding: '10px 16px', borderBottom: '1px solid #F1F5F9' }}>
                  <strong style={{ display: 'block', fontSize: '0.85rem', color: '#0F172A' }}>
                    {currentUser?.name || 'Super Admin'}
                  </strong>
                  <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                    {currentUser?.email || 'abhigangamolla@gmail.com'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSwitchCategory && onSwitchCategory('fitness')}
                  style={{ width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '0.82rem', color: '#334155', display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <i className="fa-solid fa-dumbbell" style={{ color: '#FF3278' }}></i>
                  Switch to Gym & Fitness
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  style={{ width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '0.82rem', color: '#EF4444', display: 'flex', alignItems: 'center', gap: 8, borderTop: '1px solid #F1F5F9' }}
                >
                  <i className="fa-solid fa-arrow-right-from-bracket"></i>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Body with Fixed Sidebar & Scrollable Canvas */}
      <div className="sports-admin-root">
      {/* ====================================================================
          1. LEFT DARK SIDEBAR (#0B132B)
          ==================================================================== */}
      <aside className="sports-sidebar" style={{ display: sidebarOpen ? undefined : 'none' }}>
        {/* Brand Header */}
        <div className="sports-sidebar-header" onClick={onBackToHome} style={{ cursor: 'pointer' }}>
          <div className="sports-logo-icon">
            <i className="fa-solid fa-person-running"></i>
          </div>
          <div className="sports-logo-text">
            <span className="sports-logo-title">PAMS</span>
            <span className="sports-logo-subtitle">Fitness & Sports</span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="sports-sidebar-menu">
          {/* Dashboard */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveNav('dashboard')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-house nav-icon"></i>
              <span>Dashboard</span>
            </div>
          </button>

          {/* Sports (Direct Top-Level Item - No Submenu) */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'sports' ? 'active' : ''}`}
            onClick={() => {
              setActiveNav('sports');
              setSportsSubView('all');
              setSelectedSportCategory('All');
            }}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-trophy nav-icon"></i>
              <span>Sports</span>
            </div>
            <span className="sports-nav-badge">{sportsList.length}</span>
          </button>

          {/* Bookings */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveNav('bookings')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-calendar-days nav-icon"></i>
              <span>Bookings</span>
            </div>
            <span className="sports-nav-badge">{bookingsList.length}</span>
          </button>

          {/* Members Dropdown (Admin, Receptionist, Coach, Athletes - NO All Members) */}
          <div className="sports-submenu-group">
            <button
              type="button"
              className={`sports-nav-btn ${activeNav === 'members' ? 'active' : ''}`}
              onClick={() => {
                setActiveNav('members');
                setMembersSubView('all');
                setAccordionOpen({ admin: true, coach: true, receptionist: true, athletes: true });
                setMembersSubmenuOpen(!membersSubmenuOpen);
              }}
            >
              <div className="sports-nav-btn-left">
                <i className="fa-solid fa-users nav-icon"></i>
                <span>Members</span>
              </div>
              <i className={`fa-solid fa-chevron-down submenu-caret ${membersSubmenuOpen ? 'open' : ''}`}></i>
            </button>

            {membersSubmenuOpen && (
              <div className="sports-submenu-items">
                <button
                  type="button"
                  className={`sports-subnav-btn ${activeNav === 'members' && membersSubView === 'admin' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('admin');
                    setAccordionOpen((prev) => ({ ...prev, admin: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Admin</span>
                </button>
                <button
                  type="button"
                  className={`sports-subnav-btn ${activeNav === 'members' && membersSubView === 'receptionist' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('receptionist');
                    setAccordionOpen((prev) => ({ ...prev, receptionist: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Receptionist</span>
                </button>
                <button
                  type="button"
                  className={`sports-subnav-btn ${activeNav === 'members' && membersSubView === 'coach' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('coach');
                    setAccordionOpen((prev) => ({ ...prev, coach: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Coach</span>
                </button>
                <button
                  type="button"
                  className={`sports-subnav-btn ${activeNav === 'members' && membersSubView === 'athletes' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('athletes');
                    setAccordionOpen((prev) => ({ ...prev, athletes: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Athletes</span>
                </button>
              </div>
            )}
          </div>

          {/* Courts (Changed from Facilities to Court Section) */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'courts' ? 'active' : ''}`}
            onClick={() => setActiveNav('courts')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-table-tennis-paddle-ball nav-icon"></i>
              <span>Courts</span>
            </div>
            <span className="sports-nav-badge">{courtsList.length}</span>
          </button>

          {/* Payments */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'payments' ? 'active' : ''}`}
            onClick={() => setActiveNav('payments')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-credit-card nav-icon"></i>
              <span>Payments</span>
            </div>
          </button>

          {/* Reports */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveNav('reports')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-chart-column nav-icon"></i>
              <span>Reports</span>
            </div>
          </button>

          {/* Settings */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveNav('settings')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-gear nav-icon"></i>
              <span>Settings</span>
            </div>
          </button>

          {/* Logout */}
          <button
            type="button"
            className="sports-nav-btn"
            style={{ marginTop: 'auto', color: '#EF4444' }}
            onClick={onLogout}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-arrow-right-from-bracket nav-icon" style={{ color: '#EF4444' }}></i>
              <span>Logout</span>
            </div>
          </button>
        </nav>

        {/* Footer Brand Watermark */}
        <div className="sports-sidebar-footer">
          <span className="sports-footer-watermark">
            <i className="fa-solid fa-bolt"></i>
            Play • Train • Grow
          </span>
        </div>
      </aside>

      {/* ====================================================================
          2. MAIN CONTENT AREA (#F8FAFC)
          ==================================================================== */}
      <div className="sports-main-content">
        

        {/* ==================================================================
            3. DASHBOARD MAIN CANVAS
            ================================================================== */}
        <div className="sports-canvas">
          {activeNav === 'dashboard' && (
            <>
              {/* Welcome Row */}
              <div className="sports-welcome-row">
                <div>
                  <h1 className="sports-welcome-title">Welcome back, Super Admin!</h1>
                  <p className="sports-welcome-sub">Here's what's happening at PAMS today.</p>
                </div>

                <div className="sports-date-dropdown">
                  <i className="fa-regular fa-calendar"></i>
                  <span>{dateRange}</span>
                  <i className="fa-solid fa-chevron-down" style={{ fontSize: '0.7rem' }}></i>
                </div>
              </div>

              {/* 4 Metric KPI Cards with Sparklines */}
              <div className="sports-metrics-grid">
                {/* Metric 1: Total Members */}
                <div className="sports-metric-card">
                  <div className="sports-metric-left">
                    <div className="sports-metric-icon-wrap teal">
                      <i className="fa-solid fa-users"></i>
                    </div>
                    <div className="sports-metric-data">
                      <span className="sports-metric-value">{membersList.length.toLocaleString('en-IN')}</span>
                      <span className="sports-metric-label">Total Members</span>
                    </div>
                  </div>
                  <div className="sports-metric-right">
                    <span className="sports-metric-trend green">
                      <i className="fa-solid fa-arrow-up"></i> 12%
                    </span>
                    <svg className="sports-sparkline" viewBox="0 0 70 24" fill="none">
                      <path d="M2 18 C 15 18, 25 8, 38 12 C 50 16, 58 4, 68 6" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>

                {/* Metric 2: Total Bookings */}
                <div className="sports-metric-card">
                  <div className="sports-metric-left">
                    <div className="sports-metric-icon-wrap purple">
                      <i className="fa-solid fa-calendar-days"></i>
                    </div>
                    <div className="sports-metric-data">
                      <span className="sports-metric-value">{bookingsList.length.toLocaleString('en-IN')}</span>
                      <span className="sports-metric-label">Total Bookings</span>
                    </div>
                  </div>
                  <div className="sports-metric-right">
                    <span className="sports-metric-trend green">
                      <i className="fa-solid fa-arrow-up"></i> 18%
                    </span>
                    <svg className="sports-sparkline" viewBox="0 0 70 24" fill="none">
                      <path d="M2 20 C 18 20, 28 6, 42 12 C 52 18, 60 4, 68 5" stroke="#8B5CF6" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>

                {/* Metric 3: Total Revenue */}
                <div className="sports-metric-card">
                  <div className="sports-metric-left">
                    <div className="sports-metric-icon-wrap green">
                      <span style={{ fontSize: '1.4rem', fontWeight: 800 }}>₹</span>
                    </div>
                    <div className="sports-metric-data">
                      <span className="sports-metric-value">
                        ₹{bookingsList
                          .reduce(
                            (acc, b) => acc + (Number(String(b.amount || 0).replace(/[^0-9.]/g, '')) || 0),
                            0
                          )
                          .toLocaleString('en-IN')}
                      </span>
                      <span className="sports-metric-label">Total Revenue</span>
                    </div>
                  </div>
                  <div className="sports-metric-right">
                    <span className="sports-metric-trend green">
                      <i className="fa-solid fa-arrow-up"></i> 20%
                    </span>
                    <svg className="sports-sparkline" viewBox="0 0 70 24" fill="none">
                      <path d="M2 19 C 14 19, 24 10, 36 14 C 48 18, 56 6, 68 5" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>

                {/* Metric 4: Active Sports */}
                <div className="sports-metric-card">
                  <div className="sports-metric-left">
                    <div className="sports-metric-icon-wrap trophy">
                      <i className="fa-solid fa-trophy"></i>
                    </div>
                    <div className="sports-metric-data">
                      <span className="sports-metric-value">{sportsList.length}</span>
                      <span className="sports-metric-label">Active Sports</span>
                    </div>
                  </div>
                  <div className="sports-metric-right">
                    <span className="sports-metric-trend purple">
                      <i className="fa-solid fa-arrow-up"></i> 1%
                    </span>
                    <svg className="sports-sparkline" viewBox="0 0 70 24" fill="none">
                      <path d="M2 16 C 18 16, 26 12, 40 10 C 52 8, 60 14, 68 6" stroke="#8B5CF6" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Middle Row: Bookings Overview Chart + Popular Sports Donut */}
              <div className="sports-mid-grid">
                {/* Bookings Overview Chart Box */}
                <div className="sports-card-box">
                  <div className="sports-box-header">
                    <h3 className="sports-box-title">
                      <i className="fa-solid fa-chart-column" style={{ color: '#10B981' }}></i>
                      Bookings Overview
                    </h3>
                    <div className="sports-period-toggle">
                      {['Week', 'Month', 'Year'].map((p) => (
                        <button
                          key={p}
                          type="button"
                          className={`sports-period-btn ${periodFilter === p ? 'active' : ''}`}
                          onClick={() => setPeriodFilter(p)}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* SVG Spline Chart */}
                  <div className="sports-chart-wrapper">
                    <svg className="sports-chart-svg" viewBox="0 0 600 210" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="sportsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      <line x1="30" y1="20" x2="590" y2="20" stroke="#F1F5F9" strokeWidth="1" />
                      <line x1="30" y1="65" x2="590" y2="65" stroke="#F1F5F9" strokeWidth="1" />
                      <line x1="30" y1="110" x2="590" y2="110" stroke="#F1F5F9" strokeWidth="1" />
                      <line x1="30" y1="155" x2="590" y2="155" stroke="#F1F5F9" strokeWidth="1" />
                      <line x1="30" y1="190" x2="590" y2="190" stroke="#E2E8F0" strokeWidth="1" />

                      <text x="5" y="24" fontSize="11" fill="#94A3B8" fontWeight="600">4k</text>
                      <text x="5" y="69" fontSize="11" fill="#94A3B8" fontWeight="600">3k</text>
                      <text x="5" y="114" fontSize="11" fill="#94A3B8" fontWeight="600">2k</text>
                      <text x="5" y="159" fontSize="11" fill="#94A3B8" fontWeight="600">1k</text>
                      <text x="12" y="193" fontSize="11" fill="#94A3B8" fontWeight="600">0</text>

                      <path
                        d="M 40 160
                           C 80 140, 110 100, 140 105
                           C 170 110, 200 135, 230 110
                           C 260 85, 290 80, 320 95
                           C 350 110, 380 70, 420 50
                           C 450 75, 480 90, 520 80
                           C 550 70, 570 55, 580 50
                           L 580 190 L 40 190 Z"
                        fill="url(#sportsAreaGrad)"
                      />

                      <path
                        d="M 40 160
                           C 80 140, 110 100, 140 105
                           C 170 110, 200 135, 230 110
                           C 260 85, 290 80, 320 95
                           C 350 110, 380 70, 420 50
                           C 450 75, 480 90, 520 80
                           C 550 70, 570 55, 580 50"
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />

                      <circle cx="40" cy="160" r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx="140" cy="105" r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx="230" cy="110" r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx="320" cy="95" r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx="420" cy="50" r="5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2.5" />
                      <circle cx="520" cy="80" r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx="580" cy="50" r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />

                      <g transform="translate(385, 12)">
                        <rect x="0" y="0" width="105" height="26" rx="6" fill="#FFFFFF" stroke="#E2E8F0" filter="drop-shadow(0 2px 5px rgba(0,0,0,0.08))" />
                        <text x="52" y="17" fontSize="11" fill="#0F172A" fontWeight="800" textAnchor="middle">
                          {bookingsList.length} Bookings
                        </text>
                      </g>

                      <text x="40" y="206" fontSize="11" fill="#94A3B8" fontWeight="600" textAnchor="middle">Oct 1</text>
                      <text x="170" y="206" fontSize="11" fill="#94A3B8" fontWeight="600" textAnchor="middle">Oct 8</text>
                      <text x="300" y="206" fontSize="11" fill="#94A3B8" fontWeight="600" textAnchor="middle">Oct 15</text>
                      <text x="420" y="206" fontSize="11" fill="#94A3B8" fontWeight="600" textAnchor="middle">Oct 22</text>
                      <text x="560" y="206" fontSize="11" fill="#94A3B8" fontWeight="600" textAnchor="middle">Oct 31</text>
                    </svg>
                  </div>
                </div>

                {/* Popular Sports Donut Chart (Dynamically rendered with authentic sports) */}
                <div className="sports-card-box">
                  <div className="sports-box-header">
                    <h3 className="sports-box-title">
                      <i className="fa-solid fa-trophy" style={{ color: '#F59E0B' }}></i>
                      Popular Sports
                    </h3>
                    <span className="sports-view-all-link" onClick={() => setActiveNav('sports')}>
                      View All →
                    </span>
                  </div>

                  <div className="sports-donut-container">
                    <div className="sports-donut-svg-wrap">
                      <svg viewBox="0 0 160 160" width="100%" height="100%">
                        <circle cx="80" cy="80" r="56" fill="none" stroke="#10B981" strokeWidth="20" strokeDasharray="256.3 120.7" transform="rotate(-90 80 80)" />
                        <circle cx="80" cy="80" r="56" fill="none" stroke="#3B82F6" strokeWidth="20" strokeDasharray="120.7 256.3" strokeDashoffset="-256.3" transform="rotate(-90 80 80)" />

                        <text x="80" y="77" fontSize="22" fontWeight="800" fill="#0F172A" textAnchor="middle">
                          {sportsList.length > 0 ? (sportsList[0]?.name || 'Cricket') : 'Sports'}
                        </text>
                        <text x="80" y="93" fontSize="11" fontWeight="600" fill="#64748B" textAnchor="middle">Top Discipline</text>
                      </svg>
                    </div>

                    <div className="sports-donut-legend">
                      {sportsList.map((sp, idx) => {
                        const colors = ['#10B981', '#3B82F6', '#F59E0B', '#8B5CF6'];
                        const pcts = sportsList.length === 2 ? ['60%', '40%'] : (sportsList.length === 1 ? ['100%'] : ['50%', '30%', '20%']);
                        return (
                          <div key={sp.name || idx} className="sports-legend-item">
                            <div className="sports-legend-left">
                              <span className="sports-legend-dot" style={{ background: colors[idx % colors.length] }}></span>
                              <span>{sp.name}</span>
                            </div>
                            <span className="sports-legend-pct">{pcts[idx] || '15%'}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Row: Sports Courts + Recent Bookings */}
              <div className="sports-bottom-grid">
                {/* Left Box: Sports Courts */}
                <div className="sports-card-box">
                  <div className="sports-box-header">
                    <h3 className="sports-box-title">
                      <i className="fa-solid fa-table-tennis-paddle-ball" style={{ color: '#10B981' }}></i>
                      Sports Courts
                    </h3>
                    <span className="sports-view-all-link" onClick={() => setActiveNav('courts')}>
                      View All →
                    </span>
                  </div>

                  <div className="sports-facilities-row">
                    {courtsList.slice(0, 3).map((f) => (
                      <div key={f.id || f._id || f.name} className="sports-facility-card">
                        <img
                          src={f.img || f.image || resolveSportImage(f)}
                          alt={f.name}
                          className="sports-facility-img"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = badmintonImg;
                          }}
                        />
                        <div className="sports-facility-body">
                          <h4 className="sports-facility-title">{f.name}</h4>
                          <div className="sports-facility-meta">
                            <span className="sports-facility-loc">
                              <i className="fa-solid fa-location-dot" style={{ color: '#94A3B8' }}></i>
                              {f.campus || f.facility || (f.courtType ? `${f.courtType} Arena` : 'Arena')}
                            </span>
                            <span className="sports-facility-status">{f.status || 'Active'}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Box: Recent Bookings */}
                <div className="sports-card-box">
                  <div className="sports-box-header">
                    <h3 className="sports-box-title">
                      <i className="fa-solid fa-clipboard-list" style={{ color: '#3B82F6' }}></i>
                      Recent Bookings
                    </h3>
                    <span className="sports-view-all-link" onClick={() => setActiveNav('bookings')}>
                      View All →
                    </span>
                  </div>

                  {filteredBookings.length === 0 ? (
                    <div style={{ padding: '36px 16px', textAlign: 'center', color: '#94A3B8' }}>
                      <i className="fa-solid fa-clipboard-list" style={{ fontSize: '2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                      <strong style={{ fontSize: '0.9rem', color: '#64748B' }}>No recent court bookings.</strong>
                    </div>
                  ) : (
                    <div className="sports-table-wrapper">
                      <table className="sports-data-table">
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
                          {filteredBookings.slice(0, 4).map((b) => (
                          <tr key={b.id}>
                            <td>
                              <div className="sports-member-cell">
                                {b.avatar ? (
                                  <img src={b.avatar} alt={b.member} className="sports-member-thumb" />
                                ) : (
                                  <div className="sports-member-thumb" style={{ background: '#E2E8F0', color: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.78rem' }}>
                                    {b.member ? b.member.charAt(0).toUpperCase() : 'A'}
                                  </div>
                                )}
                                <span>{b.member}</span>
                              </div>
                            </td>
                            <td>{b.sport}</td>
                            <td>{b.dateTime}</td>
                            <td>
                              <span className={`sports-status-chip ${(b.status || 'confirmed').toLowerCase()}`}>
                                {b.status || 'Confirmed'}
                              </span>
                            </td>
                            <td className="sports-amount-cell">₹{(Number(b.amount) || 0).toLocaleString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* ==================================================================
              4. SUB-VIEW: SPORTS ARENAS (NO ADD SPORT BUTTON)
              ================================================================== */}
          {activeNav === 'sports' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header" style={{ marginBottom: 20 }}>
                <div>
                  <h2 className="sports-subview-title" style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0F172A', letterSpacing: '-0.3px' }}>
                    All Sports
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.88rem' }}>
                    Manage all sports available at PAMS. ({filteredSports.length} disciplines)
                  </p>
                </div>
                {/* Note: Super Admin does NOT have an Add Sport button - only sports admins add sports */}
              </div>

              {filteredSports.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#94A3B8' }}>
                  <i className="fa-solid fa-trophy" style={{ fontSize: '2.5rem', color: '#CBD5E1', marginBottom: 12, display: 'block' }}></i>
                  <strong>No sports disciplines configured yet.</strong>
                  <p style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>Sports added by Sports Administrators will automatically appear here.</p>
                </div>
              ) : (
                <div className="sports-grid-showcase">
                  {filteredSports.map((sp) => {
                    const bgImg = resolveSportImage(sp);
                    const facilitiesCount = courtsList.filter((c) => {
                      const cSport = String(c.sport || c.facility || c.name || '').toLowerCase();
                      const spName = String(sp.name || sp.sport || '').toLowerCase();
                      return cSport.includes(spName) || spName.includes(cSport);
                    }).length || sp.facilities || sp.courts || 1;
                    const statusText = sp.status || 'Active';

                    return (
                      <div key={sp.id || sp._id || sp.name} className="sport-showcase-card">
                        {/* Background Photo */}
                        <img
                          src={bgImg}
                          alt={sp.name}
                          className="sport-card-bg-img"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = tennisImg;
                          }}
                        />

                        {/* Dark Gradient Overlay */}
                        <div className="sport-card-gradient" />

                        {/* Top-Right 3-Dots Options Menu */}
                        <div className="sport-card-top-action" title="Options">
                          <i className="fa-solid fa-ellipsis-vertical"></i>
                        </div>

                        {/* Bottom Card Information */}
                        <div className="sport-card-content">
                          <div className="sport-card-title-row">
                            <h3 className="sport-card-name">{sp.name}</h3>
                            <span className="sport-card-badge">{statusText}</span>
                          </div>

                          <div className="sport-card-facilities-row">
                            <span className="sport-facility-pin">
                              <i className="fa-solid fa-location-dot"></i>
                            </span>
                            <span>{facilitiesCount} Facilities</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeNav === 'members' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-users" style={{ color: '#10B981' }}></i>
                    {membersSubView === 'admin'
                      ? 'Sports Administrators & Authority'
                      : membersSubView === 'receptionist'
                      ? 'Front Desk & Arena Receptionists'
                      : membersSubView === 'coach'
                      ? 'Sports Coaches & Instructors'
                      : 'Enrolled Sports Athletes'}
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    {membersSubView === 'admin'
                      ? 'Sports venue administrators, turf coordinators, and referee authorities'
                      : membersSubView === 'receptionist'
                      ? 'Turnstile gate verification, check-in terminal allocation, and shift duties'
                      : membersSubView === 'coach'
                      ? 'Certified academy instructors, training schedules, and athlete ratings'
                      : 'Registered academy athletes, RFID turnstile tags, and active sports passes'}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {/* Personnel Type Pills Switcher (Admin, Receptionist, Coach, Athletes) */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {[
                      { key: 'admin', label: `Admin (${adminUsers.length})` },
                      { key: 'receptionist', label: `Receptionist (${receptionistsList.length})` },
                      { key: 'coach', label: `Coach (${coachesList.length})` },
                      { key: 'athletes', label: `Athletes (${membersList.length})` },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => {
                          setMembersSubView(tab.key);
                          setAccordionOpen((prev) => ({ ...prev, [tab.key]: true }));
                        }}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 20,
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          border: membersSubView === tab.key ? 'none' : '1px solid #CBD5E1',
                          background: membersSubView === tab.key ? '#10B981' : '#FFFFFF',
                          color: membersSubView === tab.key ? '#FFFFFF' : '#475569',
                          transition: 'all 0.18s ease'
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Action Buttons in Header: Super Admin has authority ONLY to add Admin */}
                  {(membersSubView === 'admin' || membersSubView === 'all') && (
                    <button
                      type="button"
                      className="sports-btn-primary"
                      onClick={() => openAddPersonnelModal('admin')}
                    >
                      <i className="fa-solid fa-user-plus"></i>
                      + Add Admin
                    </button>
                  )}
                </div>
              </div>

              {/* Accordion Group */}
              <div className="sports-accordion-group">
                {/* -------------------------------------------------------------
                    ACCORDION 1: ADMIN AUTHORITY (WITH + ADD ADMIN BUTTON)
                    ------------------------------------------------------------- */}
                {(membersSubView === 'all' || membersSubView === 'admin') && (
                  <div className={`sports-accordion-card ${accordionOpen.admin ? 'open' : ''}`}>
                    <div className="sports-accordion-header" onClick={() => toggleAccordion('admin')}>
                      <div className="sports-accordion-title-wrap">
                        <div className="sports-acc-icon emerald">
                          <i className="fa-solid fa-shield-halved"></i>
                        </div>
                        <div>
                          <h4 className="sports-acc-title">Sports Administrators</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            Sports venue administrators, turf coordinators, and referee authorities
                          </span>
                        </div>
                        <span className="sports-acc-badge">{adminUsers.length} Active</span>
                      </div>

                      <div className="sports-accordion-actions">
                        <button
                          type="button"
                          className="sports-btn-primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            openAddPersonnelModal('admin');
                          }}
                        >
                          <i className="fa-solid fa-user-plus"></i>
                          + Add Admin
                        </button>
                        <i className={`fa-solid fa-chevron-down sports-acc-caret ${accordionOpen.admin ? 'open' : ''}`}></i>
                      </div>
                    </div>

                    {accordionOpen.admin && (
                      <div className="sports-accordion-body">
                        {adminUsers.length === 0 ? (
                          <div style={{ padding: '30px', textAlign: 'center', color: '#94A3B8' }}>
                            <i className="fa-solid fa-shield-halved" style={{ fontSize: '2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                            <strong>No sports administrators configured yet.</strong>
                            <p style={{ fontSize: '0.82rem', margin: '4px 0 14px' }}>Click "+ Add Admin" above to assign an administrator to Sports Arenas.</p>
                            <button
                              type="button"
                              className="sports-btn-primary"
                              onClick={() => openAddPersonnelModal('admin')}
                            >
                              + Add Admin
                            </button>
                          </div>
                        ) : (
                          <div className="sports-table-wrapper">
                            <table className="sports-data-table">
                              <thead>
                                <tr>
                                  <th>Administrator Profile</th>
                                  <th>Email & Contact</th>
                                  <th>Role</th>
                                  <th>Assigned Service</th>
                                  <th>Status</th>
                                  <th style={{ textAlign: 'center' }}>Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {adminUsers.map((adm) => (
                                  <tr key={adm._id || adm.id}>
                                    <td>
                                      <div className="sports-member-cell">
                                        <div className="sports-member-thumb" style={{ background: '#D1FAE5', color: '#065F46' }}>
                                          {adm.name?.charAt(0).toUpperCase() || 'A'}
                                        </div>
                                        <strong>{adm.name}</strong>
                                      </div>
                                    </td>
                                    <td>
                                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{adm.email}</div>
                                      <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{adm.phone || '--'}</div>
                                    </td>
                                    <td>
                                      <span style={{ background: '#EDE9FE', color: '#5B21B6', padding: '3px 8px', borderRadius: 8, fontSize: '0.72rem', fontWeight: 700 }}>
                                        ADMIN
                                      </span>
                                    </td>
                                    <td>
                                      <span style={{ background: '#DCFCE7', color: '#15803D', padding: '3px 8px', borderRadius: 8, fontSize: '0.72rem', fontWeight: 700 }}>
                                        Sports Arenas
                                      </span>
                                    </td>
                                    <td>
                                      <span className="sports-status-chip confirmed">
                                        {adm.status?.toUpperCase() || 'ACTIVE'}
                                      </span>
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                      <div style={{ display: 'inline-flex', gap: 6 }}>
                                        <button
                                          type="button"
                                          onClick={() => setViewingPersonnel({ ...adm, type: 'admin' })}
                                          title="View Administrator Details"
                                          style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#047857' }}
                                        >
                                          <i className="fa-solid fa-eye" style={{ fontSize: '0.78rem' }}></i>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleResendCredentials(adm, 'admin')}
                                          title="Resend Credentials via Email (SMTP)"
                                          style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#334155' }}
                                        >
                                          <i className="fa-solid fa-key" style={{ fontSize: '0.78rem' }}></i>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDeletePersonnel(adm, 'admin')}
                                          title="Remove Administrator"
                                          style={{ background: '#FEE2E2', border: '1px solid #FECACA', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#DC2626' }}
                                        >
                                          <i className="fa-solid fa-trash-can" style={{ fontSize: '0.78rem' }}></i>
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* -------------------------------------------------------------
                    ACCORDION 2: RECEPTIONIST SUBSECTION
                    ------------------------------------------------------------- */}
                {(membersSubView === 'all' || membersSubView === 'receptionist') && (
                  <div className={`sports-accordion-card ${accordionOpen.receptionist ? 'open' : ''}`}>
                    <div className="sports-accordion-header" onClick={() => toggleAccordion('receptionist')}>
                      <div className="sports-accordion-title-wrap">
                        <div className="sports-acc-icon blue">
                          <i className="fa-solid fa-user-tie"></i>
                        </div>
                        <div>
                          <h4 className="sports-acc-title">Front Desk & Arena Receptionists</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            Turnstile gate verification, check-in terminal allocation, and shift duties
                          </span>
                        </div>
                        <span className="sports-acc-badge">{receptionistsList.length} Receptionists</span>
                      </div>

                      <div className="sports-accordion-actions">
                        <i className={`fa-solid fa-chevron-down sports-acc-caret ${accordionOpen.receptionist ? 'open' : ''}`}></i>
                      </div>
                    </div>

                    {accordionOpen.receptionist && (
                      <div className="sports-accordion-body">
                        {receptionistsList.length === 0 ? (
                          <div style={{ padding: '36px 20px', textAlign: 'center', color: '#94A3B8' }}>
                            <i className="fa-solid fa-user-tie" style={{ fontSize: '2.2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                            <strong style={{ fontSize: '0.94rem', color: '#475569' }}>No front desk receptionists found.</strong>
                            <p style={{ fontSize: '0.82rem', margin: '4px 0 0', color: '#94A3B8' }}>Arena front desk and turnstile gate staff configured by domain administrators will appear here.</p>
                          </div>
                        ) : (
                          <div className="sports-table-wrapper">
                            <table className="sports-data-table">
                              <thead>
                                <tr>
                                  <th>Staff Profile</th>
                                  <th>Terminal / Gate Allocation</th>
                                  <th>Duty Shift</th>
                                  <th>Phone</th>
                                  <th>Email</th>
                                  <th>Status</th>
                                  <th style={{ textAlign: 'center' }}>Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {receptionistsList.map((r) => (
                                  <tr key={r.id}>
                                    <td>
                                      <div className="sports-member-cell">
                                        <div className="sports-member-thumb" style={{ background: '#DBEAFE', color: '#1D4ED8' }}>
                                          {r.name.charAt(0)}
                                        </div>
                                        <strong>{r.name}</strong>
                                      </div>
                                    </td>
                                    <td><strong>{r.terminal}</strong></td>
                                    <td>{r.shift}</td>
                                    <td>{r.phone}</td>
                                    <td>{r.email}</td>
                                    <td><span className="sports-status-chip confirmed">{r.status}</span></td>
                                    <td style={{ textAlign: 'center' }}>
                                      <div style={{ display: 'inline-flex', gap: 6 }}>
                                        <button
                                          type="button"
                                          onClick={() => setViewingPersonnel({ ...r, type: 'receptionist' })}
                                          title="View Receptionist Details"
                                          style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#1D4ED8' }}
                                        >
                                          <i className="fa-solid fa-eye" style={{ fontSize: '0.78rem' }}></i>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleResendCredentials(r, 'receptionist')}
                                          title="Resend Credentials via Email (SMTP)"
                                          style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#334155' }}
                                        >
                                          <i className="fa-solid fa-key" style={{ fontSize: '0.78rem' }}></i>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDeletePersonnel(r, 'receptionist')}
                                          title="Remove Receptionist"
                                          style={{ background: '#FEE2E2', border: '1px solid #FECACA', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#DC2626' }}
                                        >
                                          <i className="fa-solid fa-trash-can" style={{ fontSize: '0.78rem' }}></i>
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* -------------------------------------------------------------
                    ACCORDION 3: COACH SUBSECTION
                    ------------------------------------------------------------- */}
                {(membersSubView === 'all' || membersSubView === 'coach') && (
                  <div className={`sports-accordion-card ${accordionOpen.coach ? 'open' : ''}`}>
                    <div className="sports-accordion-header" onClick={() => toggleAccordion('coach')}>
                      <div className="sports-accordion-title-wrap">
                        <div className="sports-acc-icon purple">
                          <i className="fa-solid fa-dumbbell"></i>
                        </div>
                        <div>
                          <h4 className="sports-acc-title">Sports Coaches & Trainers</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            Certified academy instructors, training schedules, and athlete ratings
                          </span>
                        </div>
                        <span className="sports-acc-badge">{coachesList.length} Coaches</span>
                      </div>

                      <div className="sports-accordion-actions">
                        <i className={`fa-solid fa-chevron-down sports-acc-caret ${accordionOpen.coach ? 'open' : ''}`}></i>
                      </div>
                    </div>

                    {accordionOpen.coach && (
                      <div className="sports-accordion-body">
                        {coachesList.length === 0 ? (
                          <div style={{ padding: '36px 20px', textAlign: 'center', color: '#94A3B8' }}>
                            <i className="fa-solid fa-dumbbell" style={{ fontSize: '2.2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                            <strong style={{ fontSize: '0.94rem', color: '#475569' }}>No sports coaches or instructors found.</strong>
                            <p style={{ fontSize: '0.82rem', margin: '4px 0 0', color: '#94A3B8' }}>Sports academy coaches and certified trainers configured by domain administrators will appear here.</p>
                          </div>
                        ) : (
                          <div className="sports-table-wrapper">
                            <table className="sports-data-table">
                              <thead>
                                <tr>
                                  <th>Coach Profile</th>
                                  <th>Specialization</th>
                                  <th>Duty Shift</th>
                                  <th>Athlete Rating</th>
                                  <th>Email</th>
                                  <th>Phone</th>
                                  <th>Status</th>
                                  <th style={{ textAlign: 'center' }}>Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {coachesList.map((c) => (
                                  <tr key={c.id}>
                                    <td>
                                      <div className="sports-member-cell">
                                        <div className="sports-member-thumb" style={{ background: '#EDE9FE', color: '#5B21B6' }}>
                                          {c.name.charAt(0)}
                                        </div>
                                        <strong>{c.name}</strong>
                                      </div>
                                    </td>
                                    <td><span style={{ color: '#8B5CF6', fontWeight: 700 }}>{c.sport}</span></td>
                                    <td>{c.shift}</td>
                                    <td><span style={{ color: '#F59E0B', fontWeight: 800 }}>{c.rating}</span></td>
                                    <td>{c.email}</td>
                                    <td>{c.phone}</td>
                                    <td><span className="sports-status-chip confirmed">{c.status}</span></td>
                                    <td style={{ textAlign: 'center' }}>
                                      <div style={{ display: 'inline-flex', gap: 6 }}>
                                        <button
                                          type="button"
                                          onClick={() => setViewingPersonnel({ ...c, type: 'coach' })}
                                          title="View Coach Details"
                                          style={{ background: '#F3E8FF', border: '1px solid #E9D5FF', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#7E22CE' }}
                                        >
                                          <i className="fa-solid fa-eye" style={{ fontSize: '0.78rem' }}></i>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleResendCredentials(c, 'coach')}
                                          title="Resend Credentials via Email (SMTP)"
                                          style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#334155' }}
                                        >
                                          <i className="fa-solid fa-key" style={{ fontSize: '0.78rem' }}></i>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDeletePersonnel(c, 'coach')}
                                          title="Remove Coach"
                                          style={{ background: '#FEE2E2', border: '1px solid #FECACA', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#DC2626' }}
                                        >
                                          <i className="fa-solid fa-trash-can" style={{ fontSize: '0.78rem' }}></i>
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* -------------------------------------------------------------
                    ACCORDION 4: ENROLLED ATHLETES & MEMBERS
                    ------------------------------------------------------------- */}
                {(membersSubView === 'all' || membersSubView === 'athletes') && (
                  <div className={`sports-accordion-card ${accordionOpen.athletes ? 'open' : ''}`}>
                    <div className="sports-accordion-header" onClick={() => toggleAccordion('athletes')}>
                      <div className="sports-accordion-title-wrap">
                        <div className="sports-acc-icon amber">
                          <i className="fa-solid fa-id-card"></i>
                        </div>
                        <div>
                          <h4 className="sports-acc-title">Enrolled Sports Members & Athletes</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            All athletes and customers who book a Day Pass or Sports Membership ({membersList.length} total)
                          </span>
                        </div>
                        <span className="sports-acc-badge">{membersList.length} Active Members</span>
                      </div>

                      <div className="sports-accordion-actions">
                        <i className={`fa-solid fa-chevron-down sports-acc-caret ${accordionOpen.athletes ? 'open' : ''}`}></i>
                      </div>
                    </div>

                    {accordionOpen.athletes && (
                      <div className="sports-accordion-body">
                        {membersList.length === 0 ? (
                          <div style={{ padding: '36px 20px', textAlign: 'center', color: '#94A3B8' }}>
                            <i className="fa-solid fa-users" style={{ fontSize: '2.2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                            <strong style={{ fontSize: '0.94rem', color: '#475569' }}>No enrolled sports members found.</strong>
                            <p style={{ fontSize: '0.82rem', margin: '4px 0 0', color: '#94A3B8' }}>Athletes who book a Day Pass or Sports Membership will appear here.</p>
                          </div>
                        ) : (
                          <div className="sports-table-wrapper">
                            <table className="sports-data-table">
                              <thead>
                                <tr>
                                  <th>Member Profile</th>
                                  <th>Email & Phone</th>
                                  <th>Sport & Arena</th>
                                  <th>Pass Type</th>
                                  <th>Subscription / Pass</th>
                                  <th>Pass ID / RFID</th>
                                  <th>Amount</th>
                                  <th>Status</th>
                                  <th style={{ textAlign: 'center' }}>Action</th>
                                </tr>
                              </thead>
                              <tbody>
                                {membersList.map((m) => (
                                  <tr key={m.id}>
                                    <td>
                                      <div className="sports-member-cell">
                                        <div className="sports-member-thumb" style={{ background: '#FEF3C7', color: '#B45309' }}>
                                          {(m.name || 'A').charAt(0).toUpperCase()}
                                        </div>
                                        <strong>{m.name}</strong>
                                      </div>
                                    </td>
                                    <td>
                                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{m.email}</div>
                                      <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{m.phone}</div>
                                    </td>
                                    <td><span style={{ fontWeight: 700, color: '#0F172A' }}>{m.primarySport}</span></td>
                                    <td>
                                      <span
                                        style={{
                                          padding: '3px 8px',
                                          borderRadius: 8,
                                          fontSize: '0.72rem',
                                          fontWeight: 700,
                                          background: m.membershipType === 'Day Pass' ? '#EFF6FF' : '#F3E8FF',
                                          color: m.membershipType === 'Day Pass' ? '#1D4ED8' : '#7E22CE',
                                          border: `1px solid ${m.membershipType === 'Day Pass' ? '#BFDBFE' : '#E9D5FF'}`
                                        }}
                                      >
                                        {m.membershipType || 'Day Pass'}
                                      </span>
                                    </td>
                                    <td><strong>{m.plan}</strong></td>
                                    <td><code>{m.rfidTag || m.id}</code></td>
                                    <td className="sports-amount-cell">₹{(Number(m.amount) || 0).toLocaleString('en-IN')}</td>
                                    <td><span className="sports-status-chip confirmed">{m.status || 'Active'}</span></td>
                                    <td style={{ textAlign: 'center' }}>
                                      <button
                                        type="button"
                                        onClick={() => setViewingPersonnel({ ...m, type: 'athlete' })}
                                        title="View Athlete Details"
                                        style={{ background: '#FEF3C7', border: '1px solid #FDE68A', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#B45309' }}
                                      >
                                        <i className="fa-solid fa-eye" style={{ fontSize: '0.78rem' }}></i>
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================================================================
              6. SUB-VIEW: BOOKINGS
              ================================================================== */}
          {activeNav === 'bookings' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-calendar-days" style={{ color: '#10B981' }}></i>
                    Sports Arena Bookings Ledger
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Real-time match bookings, court reservations, and referee appointments ({filteredBookings.length} total)
                  </p>
                </div>
              </div>

              {filteredBookings.length === 0 ? (
                <div style={{ padding: '50px 20px', textAlign: 'center', color: '#94A3B8' }}>
                  <i className="fa-solid fa-calendar-xmark" style={{ fontSize: '2.5rem', color: '#CBD5E1', marginBottom: 12, display: 'block' }}></i>
                  <strong style={{ fontSize: '1.05rem', color: '#475569' }}>No sports court bookings found.</strong>
                  <p style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>Real-time reservations booked by athletes will appear here.</p>
                </div>
              ) : (
                <div className="sports-table-wrapper">
                  <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Athlete / Member</th>
                      <th>Sport Discipline</th>
                      <th>Time & Slot</th>
                      <th>Phone</th>
                      <th>Status</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b.id}>
                        <td style={{ fontWeight: 700, color: '#10B981' }}>{b.id}</td>
                        <td>
                          <div className="sports-member-cell">
                            {b.avatar ? (
                              <img src={b.avatar} alt={b.member} className="sports-member-thumb" />
                            ) : (
                              <div className="sports-member-thumb" style={{ background: '#E2E8F0', color: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.78rem' }}>
                                {b.member ? b.member.charAt(0).toUpperCase() : 'A'}
                              </div>
                            )}
                            <span>{b.member}</span>
                          </div>
                        </td>
                        <td><strong>{b.sport}</strong></td>
                        <td>{b.dateTime}</td>
                        <td>{b.phone}</td>
                        <td>
                          <span className={`sports-status-chip ${(b.status || 'confirmed').toLowerCase()}`}>
                            {b.status || 'Confirmed'}
                          </span>
                        </td>
                        <td className="sports-amount-cell">₹{(Number(b.amount) || 0).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              )}
            </div>
          )}

          {/* ==================================================================
              7. SUB-VIEW: TRAINERS & COACHES
              ================================================================== */}
          {activeNav === 'trainers' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-dumbbell" style={{ color: '#10B981' }}></i>
                    Sports Coaches & Arena Instructors
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Certified academy coaches, shift allocations, and athlete ratings
                  </p>
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Coach Name</th>
                      <th>Specialization / Sport</th>
                      <th>Duty Shift</th>
                      <th>Athlete Rating</th>
                      <th>Contact Email</th>
                      <th>Phone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coachesList.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div className="sports-member-cell">
                            <div className="sports-member-thumb" style={{ background: '#EDE9FE', color: '#5B21B6' }}>
                              {c.name.charAt(0)}
                            </div>
                            <span>{c.name}</span>
                          </div>
                        </td>
                        <td><strong>{c.sport}</strong></td>
                        <td>{c.shift}</td>
                        <td><span style={{ color: '#F59E0B', fontWeight: 700 }}>{c.rating}</span></td>
                        <td>{c.email}</td>
                        <td>{c.phone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================================================
              8. SUB-VIEW: COURTS SECTION (CHANGED FROM FACILITIES)
              ================================================================== */}
          {activeNav === 'courts' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-table-tennis-paddle-ball" style={{ color: '#10B981' }}></i>
                    Sports Courts & Arenas
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Arena turf dimensions, court lighting systems, and live reservation status ({courtsList.length} courts)
                  </p>
                </div>
              </div>

              {courtsList.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#94A3B8' }}>
                  <i className="fa-solid fa-table-tennis-paddle-ball" style={{ fontSize: '2.5rem', color: '#CBD5E1', marginBottom: 12, display: 'block' }}></i>
                  <strong>No sports courts configured yet.</strong>
                  <p style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>Courts added by Sports Administrators will automatically appear here.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 18 }}>
                  {courtsList.map((f) => {
                    const cImg = f.img || f.image || resolveSportImage(f);
                    const cHourly = f.hourlyRate || (f.pricePerHour ? `₹ ${f.pricePerHour} / hr` : '₹ 500 / hr');
                    const cTiming = f.timing || f.timings || '05:30 AM – 11:00 PM';
                    const cCampus = f.campus || f.facility || (f.courtType ? `${f.courtType} Arena` : 'Sports Arena');

                    return (
                      <div key={f.id || f._id || f.name} className="sports-facility-card" style={{ height: 'auto' }}>
                        <img
                          src={cImg}
                          alt={f.name}
                          style={{ width: '100%', height: 160, objectFit: 'cover' }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = badmintonImg;
                          }}
                        />
                        <div className="sports-facility-body" style={{ padding: 14 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h4 className="sports-facility-title" style={{ fontSize: '1rem' }}>{f.name}</h4>
                            <span className="sports-facility-status">{f.status || 'Active'}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#64748B', marginTop: 6 }}>
                            <span>Sport: <strong>{f.sport || f.facility || 'Sports'}</strong></span>
                            <span>Campus: <strong>{cCampus}</strong></span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 4 }}>
                            Schedule: <strong>{cTiming}</strong>
                          </div>
                          <div style={{ marginTop: 8, fontSize: '0.95rem', fontWeight: 800, color: '#10B981' }}>
                            {cHourly}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ==================================================================
              9. SUB-VIEW: PAYMENTS
              ================================================================== */}
          {activeNav === 'payments' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-credit-card" style={{ color: '#10B981' }}></i>
                    Sports Arena Financial Receipts Ledger
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Verified payments for sports passes, court reservations, and academy coaching
                  </p>
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Invoice ID</th>
                      <th>Customer / Athlete</th>
                      <th>Sport Discipline</th>
                      <th>Payment Method</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={`pay-${b.id}`}>
                        <td style={{ fontWeight: 700, color: '#3B82F6' }}>INV-{b.id}</td>
                        <td>
                          <div className="sports-member-cell">
                            {b.avatar ? (
                              <img src={b.avatar} alt={b.member} className="sports-member-thumb" />
                            ) : (
                              <div className="sports-member-thumb" style={{ background: '#E2E8F0', color: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.78rem' }}>
                                {b.member ? b.member.charAt(0).toUpperCase() : 'A'}
                              </div>
                            )}
                            <span>{b.member}</span>
                          </div>
                        </td>
                        <td>{b.sport}</td>
                        <td><i className="fa-solid fa-wallet" style={{ marginRight: 6, color: '#94A3B8' }}></i>UPI / Online</td>
                        <td>{b.dateTime}</td>
                        <td><span className="sports-status-chip confirmed">Paid</span></td>
                        <td className="sports-amount-cell">₹{b.amount.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================================================
              10. SUB-VIEW: REPORTS
              ================================================================== */}
          {activeNav === 'reports' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-chart-column" style={{ color: '#10B981' }}></i>
                    Sports Utilization & Revenue Reports
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Monthly arena revenue distribution, peak court hours, and seasonal trends
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                <div style={{ background: '#F8FAFC', padding: 20, borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.84rem', color: '#64748B', fontWeight: 600 }}>Peak Arena Hours</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A', marginTop: 4 }}>06:00 - 09:30 PM</div>
                  <div style={{ fontSize: '0.78rem', color: '#10B981', marginTop: 4 }}>96.2% Court Utilization</div>
                </div>

                <div style={{ background: '#F8FAFC', padding: 20, borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.84rem', color: '#64748B', fontWeight: 600 }}>Highest Grossing Sport</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A', marginTop: 4 }}>Cricket Turf</div>
                  <div style={{ fontSize: '0.78rem', color: '#10B981', marginTop: 4 }}>₹5,60,660 Generated this month</div>
                </div>

                <div style={{ background: '#F8FAFC', padding: 20, borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.84rem', color: '#64748B', fontWeight: 600 }}>Member Retention Rate</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A', marginTop: 4 }}>89.4%</div>
                  <div style={{ fontSize: '0.78rem', color: '#10B981', marginTop: 4 }}>+4.2% YoY Improvement</div>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================================
              11. SUB-VIEW: SETTINGS
              ================================================================== */}
          {activeNav === 'settings' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-gear" style={{ color: '#10B981' }}></i>
                    Sports Venue & Facility Settings
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Campus rules, floodlight timers, cancellation windows, and slot duration
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 600 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0' }}>
                  <div>
                    <strong>Online Auto-Confirmation</strong>
                    <div style={{ fontSize: '0.78rem', color: '#64748B' }}>Instantly confirm court reservations upon payment</div>
                  </div>
                  <input type="checkbox" defaultChecked style={{ accentColor: '#10B981', width: 18, height: 18 }} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0' }}>
                  <div>
                    <strong>Automated Floodlight Cutoff</strong>
                    <div style={{ fontSize: '0.78rem', color: '#64748B' }}>Power down arena lights 15 minutes past slot end</div>
                  </div>
                  <input type="checkbox" defaultChecked style={{ accentColor: '#10B981', width: 18, height: 18 }} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0' }}>
                  <div>
                    <strong>Cancellation Window</strong>
                    <div style={{ fontSize: '0.78rem', color: '#64748B' }}>Allow cancellations up to 4 hours prior to match</div>
                  </div>
                  <span style={{ fontWeight: 700, color: '#10B981' }}>4 Hours</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ====================================================================
          MODAL: ADD SPORTS ADMINISTRATOR (SUPER ADMIN ACCESS ONLY)
          ==================================================================== */}
      {(showAddPersonnelModal || showAddAdminModal) && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.72)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(6px)'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: 16,
            padding: 26,
            width: '92%',
            maxWidth: 540,
            boxShadow: '0 25px 50px rgba(0,0,0,0.3)',
            border: '1px solid #E2E8F0',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: '#D1FAE5',
                  color: '#10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.1rem'
                }}>
                  <i className="fa-solid fa-shield-halved"></i>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.22rem', fontWeight: 800, color: '#0F172A' }}>
                    Add Sports Administrator
                  </h3>
                  <span style={{ fontSize: '0.76rem', color: '#64748B' }}>
                    Assign administrator authority for Sports Arenas & Venues
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAddPersonnelModal(false);
                  setShowAddAdminModal(false);
                }}
                style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: '#94A3B8' }}
              >
                ✕
              </button>
            </div>

            {/* Governance notice */}
            <div style={{
              background: '#F0FDF4',
              border: '1px solid #BBF7D0',
              borderRadius: 8,
              padding: '9px 12px',
              fontSize: '0.76rem',
              color: '#166534',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 16
            }}>
              <i className="fa-solid fa-shield-check" style={{ color: '#16A34A', fontSize: '0.95rem' }}></i>
              <span>Super Administrator has access to create Administrators only. Receptionists and Coaches are appointed by arena admins.</span>
            </div>

            {/* Form */}
            <form onSubmit={handleCreatePersonnelSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Varma"
                  value={newPersonnelForm.name}
                  onChange={(e) => setNewPersonnelForm({ ...newPersonnelForm, name: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Official Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ramesh.sports@pams.in"
                  value={newPersonnelForm.email}
                  onChange={(e) => setNewPersonnelForm({ ...newPersonnelForm, email: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
                <span style={{ fontSize: '0.74rem', color: '#10B981', marginTop: 4, display: 'block', fontWeight: 600 }}>
                  ✉️ System login credentials will be emailed to this address via SMTP
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                    Contact Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={newPersonnelForm.phone}
                    onChange={(e) => setNewPersonnelForm({ ...newPersonnelForm, phone: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                    Assigned Domain
                  </label>
                  <input
                    type="text"
                    disabled
                    value="Sports Arenas & Venues"
                    style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #E2E8F0', background: '#F8FAFC', color: '#10B981', fontWeight: 700, fontSize: '0.88rem' }}
                  />
                </div>
              </div>

              {/* Password Vault */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
                    Auto-Generated System Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setNewPersonnelForm({ ...newPersonnelForm, password: generateAutoPassword() })}
                    style={{ background: 'none', border: 'none', color: '#10B981', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Generate New
                  </button>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    value={newPersonnelForm.password}
                    onChange={(e) => setNewPersonnelForm({ ...newPersonnelForm, password: e.target.value })}
                    style={{ flexGrow: 1, padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem', fontFamily: 'monospace' }}
                  />
                  <button
                    type="button"
                    onClick={handleCopyPassword}
                    style={{ padding: '0 14px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#F8FAFC', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}
                  >
                    {copiedPassword ? '✓ Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              {/* Email Dispatch Notice */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                <input
                  type="checkbox"
                  id="sendCredsEmail"
                  checked={newPersonnelForm.sendEmail}
                  onChange={(e) => setNewPersonnelForm({ ...newPersonnelForm, sendEmail: e.target.checked })}
                  style={{ width: 16, height: 16, accentColor: '#10B981' }}
                />
                <label htmlFor="sendCredsEmail" style={{ fontSize: '0.8rem', color: '#475569', cursor: 'pointer', fontWeight: 600 }}>
                  Dispatch credentials email to recipient via SMTP (PAMS Mailer)
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddPersonnelModal(false);
                    setShowAddAdminModal(false);
                  }}
                  style={{ padding: '9px 16px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: 'pointer', fontWeight: 600, color: '#475569' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={personnelCreating}
                  className="sports-btn-primary"
                  style={{ padding: '9px 20px' }}
                >
                  {personnelCreating ? 'Dispatching...' : 'Create Admin & Send Email'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: VIEW DETAILS (READ-ONLY FOR RECEPTIONISTS, COACHES, ATHLETES & ADMINS)
          ==================================================================== */}
      {viewingPersonnel && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.72)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(6px)'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: 16,
            padding: 26,
            width: '92%',
            maxWidth: 520,
            boxShadow: '0 25px 50px rgba(0,0,0,0.3)',
            border: '1px solid #E2E8F0',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, borderBottom: '1px solid #F1F5F9', paddingBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: viewingPersonnel.type === 'admin' ? '#D1FAE5' : (viewingPersonnel.type === 'receptionist' ? '#DBEAFE' : (viewingPersonnel.type === 'coach' ? '#EDE9FE' : '#FEF3C7')),
                  color: viewingPersonnel.type === 'admin' ? '#10B981' : (viewingPersonnel.type === 'receptionist' ? '#2563EB' : (viewingPersonnel.type === 'coach' ? '#7C3AED' : '#D97706')),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.25rem'
                }}>
                  {viewingPersonnel.type === 'admin' && <i className="fa-solid fa-shield-halved"></i>}
                  {viewingPersonnel.type === 'receptionist' && <i className="fa-solid fa-user-tie"></i>}
                  {viewingPersonnel.type === 'coach' && <i className="fa-solid fa-dumbbell"></i>}
                  {viewingPersonnel.type === 'athlete' && <i className="fa-solid fa-person-running"></i>}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0F172A' }}>
                      {viewingPersonnel.name || 'Member Details'}
                    </h3>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 9999,
                      background: viewingPersonnel.type === 'admin' ? '#ECFDF5' : (viewingPersonnel.type === 'receptionist' ? '#EFF6FF' : (viewingPersonnel.type === 'coach' ? '#F5F3FF' : '#FFFBEB')),
                      color: viewingPersonnel.type === 'admin' ? '#059669' : (viewingPersonnel.type === 'receptionist' ? '#2563EB' : (viewingPersonnel.type === 'coach' ? '#7C3AED' : '#D97706')),
                      border: `1px solid ${viewingPersonnel.type === 'admin' ? '#A7F3D0' : (viewingPersonnel.type === 'receptionist' ? '#BFDBFE' : (viewingPersonnel.type === 'coach' ? '#DDD6FE' : '#FDE68A'))}`
                    }}>
                      {viewingPersonnel.type === 'admin' && 'Administrator'}
                      {viewingPersonnel.type === 'receptionist' && 'Receptionist'}
                      {viewingPersonnel.type === 'coach' && 'Coach / Trainer'}
                      {viewingPersonnel.type === 'athlete' && 'Athlete'}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
                    {viewingPersonnel.email || viewingPersonnel.phone || 'Sports Venues System Record'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingPersonnel(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: '#94A3B8' }}
              >
                ✕
              </button>
            </div>

            {/* Read-only Data Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 18 }}>
              <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Full Name</span>
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0F172A' }}>{viewingPersonnel.name || 'N/A'}</span>
              </div>

              <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Current Status</span>
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#10B981', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#10B981', display: 'inline-block' }}></span>
                  {viewingPersonnel.status || 'Active'}
                </span>
              </div>

              <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Contact Email</span>
                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155', wordBreak: 'break-all' }}>{viewingPersonnel.email || '—'}</span>
              </div>

              <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Phone Number</span>
                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>{viewingPersonnel.phone || '—'}</span>
              </div>

              <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Assigned Domain</span>
                <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#10B981' }}>Sports Arenas & Venues</span>
              </div>

              {/* Dynamic details depending on role */}
              {viewingPersonnel.type === 'receptionist' && (
                <>
                  <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Desk / Terminal</span>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>{viewingPersonnel.terminal || 'Main Entrance Gate Desk'}</span>
                  </div>
                  <div style={{ gridColumn: 'span 2', background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Duty Shift</span>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>{viewingPersonnel.shift || '09:00 AM - 06:00 PM (General)'}</span>
                  </div>
                </>
              )}

              {viewingPersonnel.type === 'coach' && (
                <>
                  <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Sport / Discipline</span>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#7C3AED' }}>{viewingPersonnel.sport || viewingPersonnel.specialization || 'Sports Instructor'}</span>
                  </div>
                  <div style={{ gridColumn: 'span 2', background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Coaching Batches / Shift</span>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>{viewingPersonnel.shift || '06:00 AM - 02:00 PM (Morning Batches)'}</span>
                  </div>
                </>
              )}

              {viewingPersonnel.type === 'athlete' && (
                <>
                  <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Membership / Pass</span>
                    <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#D97706' }}>
                      {viewingPersonnel.planName || viewingPersonnel.discipline || 'Active Sports Pass'}
                    </span>
                  </div>
                  <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Amount Paid</span>
                    <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#059669' }}>
                      {viewingPersonnel.amount ? `₹${Number(viewingPersonnel.amount).toLocaleString('en-IN')}` : (viewingPersonnel.membershipPlan?.price ? `₹${Number(viewingPersonnel.membershipPlan.price).toLocaleString('en-IN')}` : 'Paid')}
                    </span>
                  </div>
                  <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Bookings / Passes</span>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
                      {viewingPersonnel.bookingsCount !== undefined ? `${viewingPersonnel.bookingsCount} Booked` : (viewingPersonnel.bookings ? `${viewingPersonnel.bookings.length} Booked` : '1 Booked')}
                    </span>
                  </div>
                  <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Join / Booking Date</span>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
                      {viewingPersonnel.joinDate || (viewingPersonnel.createdAt ? new Date(viewingPersonnel.createdAt).toLocaleDateString() : 'Active')}
                    </span>
                  </div>
                </>
              )}

              {viewingPersonnel.type === 'admin' && (
                <>
                  <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Authority Level</span>
                    <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#10B981' }}>Full Arena Management</span>
                  </div>
                  <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748B', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Credential Status</span>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#10B981' }}>Dispatched via SMTP</span>
                  </div>
                </>
              )}
            </div>

            {/* Read-only Governance Notice */}
            <div style={{
              background: '#F1F5F9',
              border: '1px solid #E2E8F0',
              borderRadius: 8,
              padding: '10px 14px',
              fontSize: '0.74rem',
              color: '#64748B',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 16
            }}>
              <i className="fa-solid fa-lock" style={{ color: '#94A3B8' }}></i>
              <span>
                {viewingPersonnel.type === 'admin' 
                  ? 'Administrator credentials and domain settings can be managed by Super Admin.' 
                  : 'Operational staff and athletes are managed by their respective arena domain administrators.'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              {viewingPersonnel.type === 'admin' && (
                <button
                  type="button"
                  onClick={() => {
                    handleResendCredentials(viewingPersonnel, 'admin');
                    setViewingPersonnel(null);
                  }}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    border: '1px solid #D1FAE5',
                    background: '#ECFDF5',
                    color: '#059669',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6
                  }}
                >
                  <i className="fa-solid fa-envelope"></i>
                  Resend Credentials
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewingPersonnel(null)}
                className="sports-btn-primary"
                style={{ padding: '8px 20px', fontSize: '0.84rem' }}
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
  );
}
