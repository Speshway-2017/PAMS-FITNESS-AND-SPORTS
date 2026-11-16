import React, { useState, useEffect, useMemo } from 'react';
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
  ArrowLeft,
  CheckCircle2,
  Clock,
  Star,
  Users,
  MapPin,
  Activity,
  Phone,
  Mail,
  Plus,
  X,
  Filter,
  Check,
  Sparkles,
  Camera,
  Calendar,
  ArrowRight,
  Info
} from 'lucide-react';
import api from '../../../../services/api';
import { getSocket } from '@/services/socket';
import { fetchAdminSportsCatalog, isDummySport } from '@/services/sportsConfigService';

// Images from assets
import cricketImg from '@/assets/cricket_action.jpg';
import footballImg from '@/assets/football_action.jpg';
import badmintonImg from '@/assets/badminton_smash_exact.jpg';
import tennisImg from '@/assets/bento_sports_court.jpg';
import basketballImg from '@/assets/basketball_action.jpg';
import tableTennisImg from '@/assets/bento_table_tennis.jpg';
import ananyaAvatar from '@/assets/pams_member_ananya.jpg';
import promoBg from '@/assets/sports_banner_soccer.jpg';

// Helper: Resolve sports imagery dynamically
export const getSportImage = (name = '', fallback = '') => {
  if (fallback && typeof fallback === 'string' && (fallback.startsWith('http') || fallback.startsWith('data:') || fallback.startsWith('/assets/'))) {
    return fallback;
  }
  const lower = String(name || '').toLowerCase();
  if (lower.includes('cricket')) return cricketImg;
  if (lower.includes('badminton') || lower.includes('shuttle')) return badmintonImg;
  if (lower.includes('football') || lower.includes('soccer')) return footballImg;
  if (lower.includes('tennis') && !lower.includes('table')) return tennisImg;
  if (lower.includes('table tennis') || lower.includes('ping pong') || lower.includes('tt')) return tableTennisImg;
  if (lower.includes('basketball')) return basketballImg;
  return fallback || badmintonImg;
};

// Helper: Dynamically assemble sports categories from Admin-configured sports and courts ONLY
export const buildCategoriesFromAdmin = (adminSports = [], adminCourts = []) => {
  if (!Array.isArray(adminSports)) return [];
  const validSports = adminSports.filter((s) => {
    if (!s) return false;
    const name = String(s.name || s.sport || '').trim();
    if (!name) return false;
    const lower = name.toLowerCase();
    const sId = String(s.id || s._id || '').toLowerCase();
    // Exclude dummy legacy records
    if (lower === 'turf cricket' || sId.includes('turf-cricket')) return false;
    if (sId === 'default_cricket' || sId === 'default_football' || sId === 'default_basketball') return false;
    // Exclude if it's a court entry rather than a sport
    if (lower.startsWith('court ') || lower.startsWith('table ') || lower.startsWith('ground ')) return false;
    return true;
  });

  const seen = new Set();
  const categories = [];

  validSports.forEach((s) => {
    const sName = (s.name || s.sport || '').trim();
    const lowerKey = sName.toLowerCase();
    if (seen.has(lowerKey)) return;
    seen.add(lowerKey);

    // Link courts added by admin for this sport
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
      facility: s.facility || s.arenaName || (lowerKey.includes('cricket') ? 'Main Sports Ground' : `${sName} Arena`),
      courts: courtsDisplay,
      courtCount: matchingCourts.length || 2,
      description: s.description || s.desc || `Available ${sName} facilities and courts.`,
      type: s.category?.toLowerCase().includes('outdoor') ? 'Outdoor' : 'Indoor',
      surface: s.surface || (lowerKey.includes('cricket') ? 'Natural Turf' : 'Synthetic Cushion'),
      capacity: s.capacity ? `${s.capacity} Players` : (lowerKey.includes('cricket') || lowerKey.includes('football') ? '22 Players' : '4 Players'),
      pricePerHour: Number(s.pricePerHour) || 500,
      monthlyPrice: Number(s.monthlyPrice) || 3500,
      rawSport: s,
    });
  });

  return categories;
};

// Default Initial Courts (Fallback only if no admin courts in local storage/DB)
const INITIAL_COURTS = [
  {
    id: 'court-1-badminton',
    name: 'Badminton Court 1',
    sport: 'Badminton',
    image: badmintonImg,
    status: 'Available',
    type: 'Indoor',
    surface: 'Synthetic Cushion',
    capacity: '4 Players',
    pricePerHour: 500,
    slots: ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM'],
  },
  {
    id: 'court-2-badminton',
    name: 'Badminton Court 2',
    sport: 'Badminton',
    image: badmintonImg,
    status: 'Available',
    type: 'Indoor',
    surface: 'Synthetic Cushion',
    capacity: '4 Players',
    pricePerHour: 500,
    slots: ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM'],
  },
];

// Default Initial Bookings
const INITIAL_BOOKINGS = [
  {
    id: 'BK-101',
    sport: 'Badminton',
    customerName: 'Sneha Patel',
    customerPhone: '+91 98765 22334',
    dateTime: 'Today, 11:00 AM',
    timeSlot: '11:00 AM – 12:00 PM',
    court: 'Badminton Court 1',
    status: 'Confirmed',
    amount: 500,
    isUpcoming: true,
  },
  {
    id: 'BK-102',
    sport: 'Badminton',
    customerName: 'Amit Kapoor',
    customerPhone: '+91 98765 55667',
    dateTime: 'Today, 04:00 PM',
    timeSlot: '04:00 PM – 05:00 PM',
    court: 'Badminton Court 2',
    status: 'Confirmed',
    amount: 500,
    isUpcoming: true,
  },
];

export default function SportsReceptionistDashboard({ user, onLogout }) {
  // Navigation State: 'dashboard' | 'categories' | 'court-availability' | 'bookings' | 'profile'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Sub-screens & Modals
  const [selectedCategory, setSelectedCategory] = useState(null); // Screen 7: View Sports (Inside Category)
  const [selectedCourt, setSelectedCourt] = useState(null); // Screen 8: Court Details
  const [selectedSlotForBooking, setSelectedSlotForBooking] = useState('09:00 AM');
  const [bookingCustomerName, setBookingCustomerName] = useState('');
  const [bookingCustomerPhone, setBookingCustomerPhone] = useState('');
  const [bookingConfirmationModal, setBookingConfirmationModal] = useState(false); // Screen 9: Confirmation
  const [logoutModalOpen, setLogoutModalOpen] = useState(false); // Screen 6: Logout
  const [viewBookingModal, setViewBookingModal] = useState(null); // Booking Details Modal
  const [bookingsSubTab, setBookingsSubTab] = useState('upcoming'); // 'upcoming' | 'past'
  const [toastMessage, setToastMessage] = useState(null);

  // Profile State
  const [profileForm, setProfileForm] = useState({
    name: user?.name || 'Preethi',
    email: user?.email || 'preethi@gmail.com',
    phone: user?.phone || '+91 98765 43210',
    avatar: user?.avatar || ananyaAvatar,
  });

  // Dynamic Sports Categories State (populated strictly from Admin)
  const [sportsCategories, setSportsCategories] = useState(() => {
    try {
      const savedSports = localStorage.getItem('pams_admin_sports_catalog');
      const savedCourts = localStorage.getItem('pams_admin_sports_courts');
      if (savedSports) {
        const parsedSports = JSON.parse(savedSports);
        const parsedCourts = savedCourts ? JSON.parse(savedCourts) : [];
        if (Array.isArray(parsedSports) && parsedSports.length > 0) {
          return buildCategoriesFromAdmin(parsedSports, parsedCourts);
        }
      }
    } catch (e) {}
    const initial = fetchAdminSportsCatalog();
    return buildCategoriesFromAdmin(initial, []);
  });

  // Data Stores (synced to localStorage)
  const [bookingsList, setBookingsList] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_sports_receptionist_bookings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return INITIAL_BOOKINGS;
  });

  const [courtsList, setCourtsList] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_admin_sports_courts') || localStorage.getItem('pams_sports_receptionist_courts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((c) => ({
            id: c._id || c.id,
            name: c.name || `Court 1`,
            sport: c.sport || 'Badminton',
            image: getSportImage(c.sport, c.image),
            status: c.status || 'Available',
            type: c.type || (c.category === 'Outdoor' ? 'Outdoor' : 'Indoor'),
            surface: c.surface || 'Professional Surface',
            capacity: c.capacity || '4 Players',
            pricePerHour: Number(c.pricePerHour) || 500,
            slots: c.slots?.length
              ? c.slots.map((s) => (typeof s === 'string' ? s : s.time || '10:00 AM'))
              : ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM'],
          }));
        }
      }
    } catch (e) {}
    return INITIAL_COURTS;
  });

  // Sync bookings & courts to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pams_sports_receptionist_bookings', JSON.stringify(bookingsList));
    } catch (e) {}
  }, [bookingsList]);

  // Load latest sports categories, courts, and bookings from backend API & real-time sync
  useEffect(() => {
    let isMounted = true;

    const refreshAllSportsData = async () => {
      try {
        const [servicesRes, courtsRes, bookingsRes] = await Promise.all([
          api.get('/api/services?category=sports').catch(() => null),
          api.get('/api/courts').catch(() => null),
          api.get('/api/bookings/admin').catch(() => null),
        ]);

        let activeSports = [];
        let activeCourts = [];

        if (servicesRes?.data?.data && Array.isArray(servicesRes.data.data) && servicesRes.data.data.length > 0) {
          activeSports = servicesRes.data.data;
          try {
            localStorage.setItem('pams_admin_sports_catalog', JSON.stringify(activeSports));
          } catch (e) {}
        } else {
          try {
            const cached = localStorage.getItem('pams_admin_sports_catalog');
            if (cached) activeSports = JSON.parse(cached);
          } catch (e) {}
          if (!activeSports || activeSports.length === 0) {
            activeSports = fetchAdminSportsCatalog();
          }
        }

        if (courtsRes?.data?.data && Array.isArray(courtsRes.data.data) && courtsRes.data.data.length > 0) {
          activeCourts = courtsRes.data.data;
          try {
            localStorage.setItem('pams_admin_sports_courts', JSON.stringify(activeCourts));
          } catch (e) {}
        } else {
          try {
            const cachedCourts = localStorage.getItem('pams_admin_sports_courts');
            if (cachedCourts) activeCourts = JSON.parse(cachedCourts);
          } catch (e) {}
        }

        if (isMounted) {
          const dynamicCats = buildCategoriesFromAdmin(activeSports, activeCourts);
          setSportsCategories(dynamicCats);

          if (activeCourts && activeCourts.length > 0) {
            const mappedCourts = activeCourts.map((c) => ({
              id: c._id || c.id,
              name: c.name || `Court 1`,
              sport: c.sport || 'Sports',
              image: getSportImage(c.sport, c.image),
              status: c.status || 'Available',
              type: c.type || (c.category === 'Outdoor' ? 'Outdoor' : 'Indoor'),
              surface: c.surface || 'Professional Surface',
              capacity: c.capacity || '4 Players',
              pricePerHour: Number(c.pricePerHour) || 500,
              slots: c.slots?.length
                ? c.slots.map((s) => (typeof s === 'string' ? s : s.time || '10:00 AM'))
                : ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM'],
            }));
            setCourtsList(mappedCourts);
          }
        }

        if (isMounted && bookingsRes?.data?.data && Array.isArray(bookingsRes.data.data)) {
          const apiBookings = bookingsRes.data.data.map((b) => ({
            id: b.bookingId || `#BK-${String(b._id).slice(-4).toUpperCase()}`,
            sport: b.sport || b.activity || 'Sports',
            customerName: b.customerName || b.athleteName || 'Member',
            customerPhone: b.customerPhone || b.phone || '--',
            dateTime: b.date || 'Today',
            timeSlot: b.timeSlot || b.slot || '10:00 AM',
            court: b.courtName || b.court || 'Court 1',
            status: b.status === 'confirmed' || b.status === 'Confirmed' ? 'Confirmed' : 'Pending',
            amount: b.amount || 500,
            isUpcoming: true,
          }));

          if (apiBookings.length > 0) {
            setBookingsList((prev) => {
              const prevIds = new Set(prev.map((p) => p.id));
              const newItems = apiBookings.filter((a) => !prevIds.has(a.id));
              return [...newItems, ...prev];
            });
          }
        }
      } catch (err) {
        console.warn('Sports receptionist initial fetch notice:', err.message);
      }
    };

    refreshAllSportsData();

    // Listeners for live sync from admin operations
    const handleSyncEvent = () => {
      if (isMounted) refreshAllSportsData();
    };

    const handleStorageChange = (e) => {
      if (e.key === 'pams_admin_sports_catalog' || e.key === 'pams_admin_sports_courts') {
        if (isMounted) refreshAllSportsData();
      }
    };

    window.addEventListener('pams:sports_data_updated', handleSyncEvent);
    window.addEventListener('pams_services_updated', handleSyncEvent);
    window.addEventListener('pams_courts_updated', handleSyncEvent);
    window.addEventListener('storage', handleStorageChange);

    let socket = null;
    try {
      socket = getSocket();
      if (socket) {
        socket.on('sportsUpdated', handleSyncEvent);
        socket.on('courtsUpdated', handleSyncEvent);
        socket.on('courtAvailabilityUpdated', handleSyncEvent);
      }
    } catch (e) {}

    return () => {
      isMounted = false;
      window.removeEventListener('pams:sports_data_updated', handleSyncEvent);
      window.removeEventListener('pams_services_updated', handleSyncEvent);
      window.removeEventListener('pams_courts_updated', handleSyncEvent);
      window.removeEventListener('storage', handleStorageChange);
      if (socket) {
        socket.off('sportsUpdated', handleSyncEvent);
        socket.off('courtsUpdated', handleSyncEvent);
        socket.off('courtAvailabilityUpdated', handleSyncEvent);
      }
    };
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Helper metrics for Dashboard
  const todayBookingsCount = useMemo(() => {
    return bookingsList.filter((b) => b.isUpcoming).length || 5;
  }, [bookingsList]);

  const upcomingBookingsList = useMemo(() => {
    return bookingsList.filter((b) => b.isUpcoming).slice(0, 5);
  }, [bookingsList]);

  // Filtered Bookings for My Bookings View
  const filteredBookings = useMemo(() => {
    return bookingsList.filter((b) => {
      const isTabMatch = bookingsSubTab === 'upcoming' ? b.isUpcoming : !b.isUpcoming;
      if (!isTabMatch) return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        b.sport?.toLowerCase().includes(q) ||
        b.customerName?.toLowerCase().includes(q) ||
        b.court?.toLowerCase().includes(q) ||
        b.timeSlot?.toLowerCase().includes(q)
      );
    });
  }, [bookingsList, bookingsSubTab, searchQuery]);

  // Filtered Categories (Dynamic based on Admin-added sports)
  const filteredCategories = useMemo(() => {
    if (!searchQuery) return sportsCategories;
    const q = searchQuery.toLowerCase();
    return sportsCategories.filter((c) => c.name.toLowerCase().includes(q) || c.facility.toLowerCase().includes(q));
  }, [sportsCategories, searchQuery]);

  // Filtered Courts
  const filteredCourts = useMemo(() => {
    if (!searchQuery) return courtsList;
    const q = searchQuery.toLowerCase();
    return courtsList.filter((c) => c.name.toLowerCase().includes(q) || c.sport.toLowerCase().includes(q));
  }, [courtsList, searchQuery]);

  // Handler: Handle Book Now from Court Details
  const handleConfirmCourtBooking = async () => {
    const custName = bookingCustomerName.trim() || 'Walk-in Athlete';
    const custPhone = bookingCustomerPhone.trim() || '+91 98765 00000';

    const newBooking = {
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      sport: selectedCourt?.sport || 'Cricket',
      customerName: custName,
      customerPhone: custPhone,
      dateTime: 'Today, ' + selectedSlotForBooking,
      timeSlot: `${selectedSlotForBooking} – ${selectedSlotForBooking.replace('00', '50')}`,
      court: selectedCourt?.name?.split('–')[0]?.trim() || selectedCourt?.name || 'Court 1',
      status: 'Confirmed',
      amount: selectedCourt?.pricePerHour || 500,
      isUpcoming: true,
    };

    setBookingsList((prev) => [newBooking, ...prev]);
    setSelectedCourt(null);
    setBookingCustomerName('');
    setBookingCustomerPhone('');
    setBookingConfirmationModal(true);

    // Sync to backend API non-blocking
    try {
      await api.post('/api/bookings', {
        activity: newBooking.sport,
        customerName: newBooking.customerName,
        customerPhone: newBooking.customerPhone,
        courtName: newBooking.court,
        timeSlot: newBooking.timeSlot,
        date: new Date().toISOString().split('T')[0],
        amount: newBooking.amount,
        status: 'Confirmed',
        category: 'sports',
      });
    } catch (e) {
      console.warn('Booking sync notice:', e.message);
    }
  };

  // Handler: Update Profile
  const handleUpdateProfile = (e) => {
    e.preventDefault();
    showToast('✓ Receptionist profile updated successfully!');
  };

  return (
    <div className="sports-reception-shell" style={{ display: 'flex', minHeight: '100vh', background: '#F8FAFC', fontFamily: "'Inter', sans-serif" }}>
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
      {/* 1. LEFT SIDEBAR (Dark Charcoal #0C1217)                         */}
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
          position: 'sticky',
          top: 0,
          height: '100vh',
          borderRight: '1px solid #1E293B',
          zIndex: 40,
        }}
      >
        {/* Top: Brand Header & Navigation */}
        <div>
          {/* Logo Area */}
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

          {/* Navigation Items (Exact layout from Image 2) */}
          <nav style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {/* 1. Dashboard */}
            <button
              onClick={() => {
                setActiveTab('dashboard');
                setSelectedCategory(null);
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
                setSelectedCategory(null);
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
                setSelectedCategory(null);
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
                fontWeight: activeTab === 'court-availability' ? 700 : 500,
                background: activeTab === 'court-availability' ? '#10B981' : 'transparent',
                color: activeTab === 'court-availability' ? '#FFFFFF' : '#94A3B8',
                transition: 'all 0.15s ease',
              }}
            >
              <CalendarDays size={18} />
              <span>Court Availability</span>
            </button>

            {/* 4. My Bookings */}
            <button
              onClick={() => {
                setActiveTab('bookings');
                setSelectedCategory(null);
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

            {/* 5. Profile */}
            <button
              onClick={() => {
                setActiveTab('profile');
                setSelectedCategory(null);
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
              <span>Profile</span>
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

        {/* Bottom: Play. Grow. Silhouette branding */}
        <div style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Activity size={24} color="#10B981" />
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.02em' }}>
              Play. <span style={{ color: '#10B981' }}>Grow.</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* 2. MAIN APPLICATION CONTENT WRAPPER                           */}
      {/* ============================================================== */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflowY: 'auto' }}>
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
            {/* Notification Bell */}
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

            {/* Receptionist User Info Pill */}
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
        <main style={{ padding: '32px 36px', maxWidth: 1300, width: '100%', margin: '0 auto' }}>
          {/* ============================================================== */}
          {/* VIEW 1: RECEPTIONIST DASHBOARD (Screen 1 in Image 2)          */}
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

              {/* 4 Stat Metric Cards (Horizontal Row) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 18, marginBottom: 32 }}>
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
                    <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>2</div>
                    <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>Upcoming</div>
                  </div>
                </div>

                {/* 3. Avg. Rating */}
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
                    <Star size={22} color="#F59E0B" fill="#F59E0B" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>4.8</div>
                    <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>Avg. Rating</div>
                  </div>
                </div>

                {/* 4. Members */}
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
                    <Users size={22} color="#0EA5E9" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>120+</div>
                    <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>Members</div>
                  </div>
                </div>
              </div>

              {/* Lower Section: Upcoming Bookings on Left & Promo Card on Right */}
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

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {upcomingBookingsList.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px 14px',
                          borderRadius: 12,
                          background: '#F8FAFC',
                          border: '1px solid #F1F5F9',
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
                            }}
                          >
                            <Trophy size={18} color="#10B981" />
                          </div>
                          <div>
                            <div style={{ fontSize: '0.90rem', fontWeight: 800, color: '#0F172A' }}>{item.sport}</div>
                            <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 500 }}>
                              {item.timeSlot} • {item.court}
                            </div>
                          </div>
                        </div>

                        <span
                          style={{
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
                      </div>
                    ))}
                  </div>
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
          {/* VIEW 2: SPORTS CATEGORIES (Screen 2 & Screen 7)                */}
          {/* ============================================================== */}
          {activeTab === 'categories' && !selectedCategory && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                  Sports Categories
                </h1>
                <p style={{ fontSize: '0.90rem', color: '#64748B', margin: 0, fontWeight: 500 }}>
                  Explore all sports categories.
                </p>
              </div>

              {/* Grid of Sports (Admin Configured Only) */}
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
                      : 'Only sports added and configured by the administrator are displayed in the receptionist portal. Once added from the Sports Admin panel, they will appear here automatically.'}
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
                          onClick={() => setSelectedCategory(sport)}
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

          {/* SCREEN 7: VIEW SPORTS (INSIDE CATEGORY) */}
          {activeTab === 'categories' && selectedCategory && (
            <div>
              {/* Header with Back Button */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                  <button
                    onClick={() => setSelectedCategory(null)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#10B981',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      marginBottom: 8,
                    }}
                  >
                    <ArrowLeft size={16} /> Back to Categories
                  </button>
                  <h1 style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                    {selectedCategory.name}
                  </h1>
                  <p style={{ fontSize: '0.90rem', color: '#64748B', margin: 0 }}>
                    Available {selectedCategory.name.toLowerCase()} facilities and courts.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setSearchQuery(selectedCategory.name);
                    setActiveTab('court-availability');
                    setSelectedCategory(null);
                  }}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 10,
                    background: '#10B981',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                  }}
                >
                  Check Availability →
                </button>
              </div>

              {/* Two Column Layout (Screen 7 in Image 2) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)', gap: 28 }}>
                {/* Left Card: Sport Image */}
                <div
                  style={{
                    borderRadius: 16,
                    overflow: 'hidden',
                    border: '1px solid #E2E8F0',
                    height: 320,
                    boxShadow: '0 4px 15px rgba(0,0,0,0.04)',
                  }}
                >
                  <img
                    src={selectedCategory.image}
                    alt={selectedCategory.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                {/* Right Card: Facilities & Court Details */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '28px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '0.95rem', fontWeight: 800, color: '#0F172A' }}>
                      Facilities
                    </h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#475569', fontSize: '0.90rem', marginBottom: 24 }}>
                      <MapPin size={18} color="#10B981" />
                      <span>{selectedCategory.facility}</span>
                    </div>

                    <h4 style={{ margin: '0 0 12px 0', fontSize: '0.95rem', fontWeight: 800, color: '#0F172A' }}>
                      Court Details
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {(selectedCategory.courts || []).map((cName, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            padding: '10px 14px',
                            borderRadius: 10,
                            background: '#F8FAFC',
                            fontSize: '0.88rem',
                            fontWeight: 600,
                            color: '#0F172A',
                          }}
                        >
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981' }} />
                          <span>{cName}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      const matched = courtsList.find((c) =>
                        String(c.sport || '').toLowerCase().includes(selectedCategory.name.toLowerCase()) ||
                        selectedCategory.name.toLowerCase().includes(String(c.sport || '').toLowerCase())
                      ) || {
                        id: `court-${selectedCategory.id}-1`,
                        name: `${selectedCategory.name} Court 1`,
                        sport: selectedCategory.name,
                        image: selectedCategory.image,
                        status: 'Available',
                        type: selectedCategory.type,
                        surface: selectedCategory.surface,
                        capacity: selectedCategory.capacity,
                        pricePerHour: selectedCategory.pricePerHour,
                        slots: ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM'],
                      };
                      setSelectedCourt(matched);
                      setActiveTab('court-availability');
                    }}
                    style={{
                      marginTop: 24,
                      padding: '12px 20px',
                      borderRadius: 10,
                      background: '#10B981',
                      color: '#FFFFFF',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                      textAlign: 'center',
                    }}
                  >
                    View Court Slots →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 3: COURT AVAILABILITY (Screen 3 & Screen 8)               */}
          {/* ============================================================== */}
          {activeTab === 'court-availability' && !selectedCourt && (
            <div>
              {/* Header with Today dropdown */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                  <h1 style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                    Court Availability
                  </h1>
                  <p style={{ fontSize: '0.90rem', color: '#64748B', margin: 0 }}>
                    Check available slots for each court.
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

              {/* Grid of Court Cards (Screen 3 in Image 2) */}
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
                      {court.slots.slice(0, 6).map((slot, sIdx) => (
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
                      onClick={() => setSelectedCourt(court)}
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

          {/* SCREEN 8: COURT DETAILS (Screen 8 in Image 2) */}
          {activeTab === 'court-availability' && selectedCourt && (
            <div>
              {/* Back Button */}
              <button
                onClick={() => setSelectedCourt(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#10B981',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  marginBottom: 16,
                }}
              >
                <ArrowLeft size={16} /> Back to Court Availability
              </button>

              <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                  {selectedCourt.name}
                </h1>
                <p style={{ fontSize: '0.90rem', color: '#64748B', margin: 0 }}>
                  Court information and availability.
                </p>
              </div>

              {/* Two Columns: Image on Left & Specifications on Right */}
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)', gap: 28 }}>
                {/* Court Image */}
                <div
                  style={{
                    borderRadius: 16,
                    overflow: 'hidden',
                    border: '1px solid #E2E8F0',
                    height: 300,
                    boxShadow: '0 4px 15px rgba(0,0,0,0.04)',
                  }}
                >
                  <img
                    src={selectedCourt.image}
                    alt={selectedCourt.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                {/* Right Specifications Card */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '24px 28px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  {/* Type / Surface / Capacity */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.88rem', color: '#475569' }}>
                      <span style={{ fontWeight: 700, color: '#0F172A', minWidth: 70 }}>Type:</span>
                      <span>{selectedCourt.type}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.88rem', color: '#475569' }}>
                      <span style={{ fontWeight: 700, color: '#0F172A', minWidth: 70 }}>Surface:</span>
                      <span>{selectedCourt.surface}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.88rem', color: '#475569' }}>
                      <span style={{ fontWeight: 700, color: '#0F172A', minWidth: 70 }}>Capacity:</span>
                      <span>{selectedCourt.capacity}</span>
                    </div>
                  </div>

                  {/* Available Slots */}
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0F172A', marginBottom: 10 }}>
                      Available Slots
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                      {['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM'].map((slot, sIdx) => {
                        const isSelected = selectedSlotForBooking === slot;
                        return (
                          <button
                            key={sIdx}
                            onClick={() => setSelectedSlotForBooking(slot)}
                            style={{
                              padding: '8px 4px',
                              borderRadius: 8,
                              border: isSelected ? '1px solid #10B981' : '1px solid #E2E8F0',
                              background: isSelected ? '#ECFDF5' : '#F8FAFC',
                              color: isSelected ? '#10B981' : '#334155',
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              textAlign: 'center',
                            }}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Customer Information (Walk-in booking) */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
                        Athlete / Customer Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Rahul Sharma"
                        value={bookingCustomerName}
                        onChange={(e) => setBookingCustomerName(e.target.value)}
                        style={{
                          width: '100%',
                          height: 38,
                          borderRadius: 8,
                          border: '1px solid #CBD5E1',
                          padding: '0 10px',
                          fontSize: '0.85rem',
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
                        Phone Number
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 9876543210"
                        value={bookingCustomerPhone}
                        onChange={(e) => setBookingCustomerPhone(e.target.value)}
                        style={{
                          width: '100%',
                          height: 38,
                          borderRadius: 8,
                          border: '1px solid #CBD5E1',
                          padding: '0 10px',
                          fontSize: '0.85rem',
                        }}
                      />
                    </div>
                  </div>

                  {/* Book Now Button */}
                  <button
                    onClick={handleConfirmCourtBooking}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: 10,
                      background: '#10B981',
                      color: '#FFFFFF',
                      border: 'none',
                      fontSize: '0.90rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                    }}
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 4: MY BOOKINGS (Screen 4 in Image 2)                      */}
          {/* ============================================================== */}
          {activeTab === 'bookings' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                  <h1 style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                    My Bookings
                  </h1>
                  <p style={{ fontSize: '0.90rem', color: '#64748B', margin: 0 }}>
                    View and manage your bookings.
                  </p>
                </div>

                {/* Tabs: [ Upcoming ] | [ Past Bookings ] */}
                <div style={{ display: 'flex', gap: 6, background: '#F1F5F9', padding: 4, borderRadius: 10 }}>
                  <button
                    onClick={() => setBookingsSubTab('upcoming')}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 8,
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      background: bookingsSubTab === 'upcoming' ? '#10B981' : 'transparent',
                      color: bookingsSubTab === 'upcoming' ? '#FFFFFF' : '#64748B',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    Upcoming
                  </button>
                  <button
                    onClick={() => setBookingsSubTab('past')}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 8,
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      background: bookingsSubTab === 'past' ? '#10B981' : 'transparent',
                      color: bookingsSubTab === 'past' ? '#FFFFFF' : '#64748B',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    Past Bookings
                  </button>
                </div>
              </div>

              {/* Bookings Table Card (Exact Table from Screen 4) */}
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: 16,
                  border: '1px solid #E2E8F0',
                  overflow: 'hidden',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                }}
              >
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                      <th style={{ padding: '16px 20px', fontSize: '0.80rem', fontWeight: 800, color: '#475569' }}>SPORT</th>
                      <th style={{ padding: '16px 20px', fontSize: '0.80rem', fontWeight: 800, color: '#475569' }}>DATE & TIME</th>
                      <th style={{ padding: '16px 20px', fontSize: '0.80rem', fontWeight: 800, color: '#475569' }}>COURT</th>
                      <th style={{ padding: '16px 20px', fontSize: '0.80rem', fontWeight: 800, color: '#475569' }}>STATUS</th>
                      <th style={{ padding: '16px 20px', fontSize: '0.80rem', fontWeight: 800, color: '#475569' }}>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#94A3B8' }}>
                          No {bookingsSubTab} bookings found.
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((b) => (
                        <tr key={b.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '16px 20px', fontWeight: 700, color: '#0F172A' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <Trophy size={16} color="#10B981" />
                              <span>{b.sport}</span>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: '0.85rem', color: '#475569' }}>{b.dateTime}</td>
                          <td style={{ padding: '16px 20px', fontSize: '0.85rem', color: '#475569' }}>{b.court}</td>
                          <td style={{ padding: '16px 20px' }}>
                            <span
                              style={{
                                padding: '4px 10px',
                                borderRadius: 12,
                                fontSize: '0.74rem',
                                fontWeight: 700,
                                background: b.status === 'Confirmed' ? '#DCFCE7' : '#FEF3C7',
                                color: b.status === 'Confirmed' ? '#15803D' : '#D97706',
                              }}
                            >
                              ● {b.status}
                            </span>
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <button
                              onClick={() => setViewBookingModal(b)}
                              style={{
                                padding: '6px 14px',
                                borderRadius: 8,
                                border: '1px solid #E2E8F0',
                                background: '#FFFFFF',
                                color: '#0F172A',
                                fontSize: '0.80rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 5: PROFILE (Screen 5 in Image 2)                          */}
          {/* ============================================================== */}
          {activeTab === 'profile' && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                  My Profile
                </h1>
                <p style={{ fontSize: '0.90rem', color: '#64748B', margin: 0 }}>
                  View and update your profile information.
                </p>
              </div>

              {/* Two Column Layout (Screen 5 in Image 2) */}
              <div style={{ display: 'grid', gridTemplateColumns: '300px minmax(0, 1fr)', gap: 28 }}>
                {/* Left Card: Avatar & Name */}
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
                  <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginBottom: 20 }}>
                    Receptionist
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
                </div>

                {/* Right Card: Profile Form */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '32px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {/* Full Name */}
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
                        }}
                      />
                    </div>

                    {/* Email Address */}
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
                        }}
                      />
                    </div>

                    {/* Mobile Number */}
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
                        }}
                      />
                    </div>

                    {/* Update Profile Button */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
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
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ============================================================== */}
      {/* SCREEN 9: BOOKING CONFIRMATION MODAL (Screen 9 in Image 2)     */}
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
            <p style={{ fontSize: '0.88rem', color: '#64748B', margin: '0 0 24px 0' }}>
              Your booking has been successfully confirmed.
            </p>

            <button
              onClick={() => {
                setBookingConfirmationModal(false);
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
      {/* SCREEN 6: LOGOUT CONFIRMATION MODAL (Screen 6 in Image 2)      */}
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
            {/* Green Circular Logout Icon */}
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

      {/* Booking View Modal */}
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
              padding: '28px 30px',
              maxWidth: 440,
              width: '100%',
              boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0F172A' }}>
                Booking Details ({viewBookingModal.id})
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
                <span style={{ color: '#64748B', fontWeight: 600 }}>Customer:</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{viewBookingModal.customerName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Phone:</span>
                <span style={{ fontWeight: 600, color: '#475569' }}>{viewBookingModal.customerPhone}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Date & Time:</span>
                <span style={{ fontWeight: 600, color: '#475569' }}>{viewBookingModal.dateTime}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Court:</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{viewBookingModal.court}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Status:</span>
                <span style={{ fontWeight: 700, color: viewBookingModal.status === 'Confirmed' ? '#10B981' : '#F59E0B' }}>
                  ● {viewBookingModal.status}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Amount Paid:</span>
                <span style={{ fontWeight: 800, color: '#0F172A' }}>₹ {viewBookingModal.amount}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => {
                  setBookingsList((prev) => prev.filter((b) => b.id !== viewBookingModal.id));
                  setViewBookingModal(null);
                  showToast('Booking cancelled.');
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
    </div>
  );
}

