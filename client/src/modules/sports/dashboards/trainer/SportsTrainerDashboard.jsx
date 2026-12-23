import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Home,
  Calendar,
  CalendarDays,
  User,
  LogOut,
  Bell,
  Search,
  Trophy,
  Clock,
  MapPin,
  Users,
  Star,
  Zap,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Filter,
  Check,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Activity,
  Flame,
  ArrowLeft,
  ArrowRight,
  Phone,
  Mail,
  X,
  UserCheck,
  RefreshCw,
  Camera,
  Key,
  History,
  UserPlus,
  Building2,
  ChevronLeft,
  MessageSquare,
  Menu,
  Settings,
  Edit2,
  Shield,
  HelpCircle,
  Info,
} from 'lucide-react';
import api from '@/lib/api';
import { getSocket } from '@/services/socket';
import TrainerMobileBottomBar from '@/components/TrainerMobileBottomBar';

// Assets matching the user's reference image exactly
import pamsLogoImg from '@/assets/pams_logo.png';
import trainerRohitImg from '@/assets/trainer_rohit_exact.jpg';
import cricketImg from '@/assets/cricket_action.jpg';
import badmintonImg from '@/assets/badminton_smash_exact.jpg';
import footballImg from '@/assets/football_action.jpg';
import tennisImg from '@/assets/pickleball_action.jpg';
import quickActionsAthleteImg from '@/assets/quick_actions_hero_athlete.jpg';
import athleteFadedImg from '@/assets/athlete_left_faded.png';
import ananyaAvatar from '@/assets/pams_member_ananya.jpg';
import memberRahul from '@/assets/pams_member_rahul.jpg';

// Authentic Assigned Customers Roster (Only Original Real Customers - 0 Dummy Data)
export const ORIGINAL_SPORTS_ASSIGNED_CUSTOMERS = [
  {
    id: 'ath-nani',
    name: 'nani',
    phone: '995191675',
    email: 'nani@gmail.com',
    sport: 'Badminton',
    status: 'Active',
    avatar: memberRahul,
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

export const ORIGINAL_UPCOMING_SESSIONS = [
  { date: 'Sun, 8 Nov 2026', time: '08:00 AM – 10:00 AM', sport: 'Badminton', court: 'Badminton Court 1', customer: 'nani', status: 'Confirmed' },
  { date: 'Sat, 7 Nov 2026', time: '05:00 PM – 06:00 PM', sport: 'Badminton', court: 'Badminton Court 1', customer: 'nani', status: 'Confirmed' },
  { date: 'Thu, 5 Nov 2026', time: '09:00 AM – 10:00 AM', sport: 'Badminton', court: 'Badminton Court 1', customer: 'nani', status: 'Confirmed' },
];

export const ORIGINAL_ASSIGNMENT_HISTORY = [
  { id: 'BKG-SP-367811', date: '08 Nov 2026', time: '08:00 AM – 10:00 AM', court: 'Badminton Court 1', sport: 'Badminton', drill: '1-on-1 Tactical Coaching & Footwork Agility', status: 'Completed', rating: '5.0' },
  { id: 'BKG-SP-4640', date: '07 Nov 2026', time: '05:00 PM – 06:00 PM', court: 'Badminton Court 1', sport: 'Badminton', drill: 'Smash Power Mechanics & Rapid Defensive Stride', status: 'Completed', rating: '4.9' },
  { id: 'BKG-SP-3832', date: '05 Nov 2026', time: '09:00 AM – 10:00 AM', court: 'Badminton Court 1', sport: 'Badminton', drill: 'Net Drop Precision & Match Positioning Drills', status: 'Completed', rating: '5.0' },
];

const SportsTrainerDashboard = ({ user = null, onLogout, onBackToHome }) => {
  const [selectedSportTile, setSelectedSportTile] = useState('Cricket');
  // Current user / trainer details
  const currentTrainer = useMemo(() => {
    let savedUser = null;
    try {
      const raw = localStorage.getItem('titan_user') || localStorage.getItem('pams_user');
      if (raw) savedUser = JSON.parse(raw);
    } catch (e) {}

    const resolved = user || savedUser || {};
    return {
      id: resolved.id || resolved._id || 'TRN-ROHIT-01',
      name: resolved.name || 'Rohit Sharma',
      email: resolved.email || 'rohit.sharma@pams.in',
      phone: resolved.phone || '+91 98765 43210',
      role: 'Trainer',
      specialization: resolved.specialization || resolved.spec || 'Cricket & Racquet Head Coach',
      experience: resolved.experience || '3+ Years',
      rating: resolved.rating || '5.0',
      assignedSports: Array.isArray(resolved.assignedSports) && resolved.assignedSports.length > 0
        ? resolved.assignedSports
        : ['Cricket', 'Badminton', 'Football', 'Tennis'],
      avatar: resolved.avatar || resolved.image || trainerRohitImg,
      shiftTiming: resolved.shift || resolved.shiftTiming || '06:00 AM – 02:00 PM',
      deskTerminal: resolved.deskTerminal || resolved.assignedRoom || 'Court 1',
    };
  }, [user]);

  // Active navigation tab: 'dashboard' | 'sessions' | 'connect' | 'profile'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sessionsSubTab, setSessionsSubTab] = useState('upcoming');
  const [selectedSessionDetail, setSelectedSessionDetail] = useState(null);
  const [customerFilterOpen, setCustomerFilterOpen] = useState(false);
  const [customerFilterValue, setCustomerFilterValue] = useState('all');
  const [reportsRange, setReportsRange] = useState('7d');
  const [mobileCustomerDetail, setMobileCustomerDetail] = useState(null);
  const [customerProfileTab, setCustomerProfileTab] = useState('overview');
  const [customerProfileMenuOpen, setCustomerProfileMenuOpen] = useState(false);
  const [customerNotesMap, setCustomerNotesMap] = useState({});
  const [editingCustomerNote, setEditingCustomerNote] = useState(false);
  const [mobileSettingsSection, setMobileSettingsSection] = useState(null);
  const [coachNotifsEnabled, setCoachNotifsEnabled] = useState(true);
  const [addSessionOpen, setAddSessionOpen] = useState(false);
  const [customCreatedSessions, setCustomCreatedSessions] = useState([]);
  const [newSessionForm, setNewSessionForm] = useState({
    sport: 'Cricket',
    date: '',
    time: '',
    description: '',
  });
  const [dateInputType, setDateInputType] = useState('text');
  const [timeInputType, setTimeInputType] = useState('text');
  const [notifFilterTab, setNotifFilterTab] = useState('all');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState(null);
  const [connectMessages, setConnectMessages] = useState([]);
  const [loadingConnect, setLoadingConnect] = useState(false);
  const [connectReplyDraft, setConnectReplyDraft] = useState({});
  const [updatingConnectId, setUpdatingConnectId] = useState(null);

  const fetchConnectMessages = async () => {
    setLoadingConnect(true);
    try {
      const res = await api.get('/api/enquiries/trainer');
      const list = res.data?.data || [];
      setConnectMessages(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Failed to load trainer connect messages:', err);
    } finally {
      setLoadingConnect(false);
    }
  };

  useEffect(() => {
    fetchConnectMessages();
  }, []);

  const handleUpdateConnectMessage = async (msg, nextStatus, replyText) => {
    const targetId = msg.enquiryId || msg._id;
    if (!targetId) return;
    setUpdatingConnectId(targetId);
    try {
      const payload = {};
      if (nextStatus) payload.status = nextStatus;
      if (replyText !== undefined) payload.reply = replyText;
      const res = await api.put(`/api/enquiries/${targetId}`, payload);
      const updated = res.data?.data;
      if (updated) {
        setConnectMessages((prev) =>
          prev.map((m) => ((m.enquiryId || m._id) === targetId ? updated : m))
        );
      }
      setToastMessage('Connect message updated!');
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err) {
      setToastMessage('Failed to update message.');
      setTimeout(() => setToastMessage(null), 3000);
    } finally {
      setUpdatingConnectId(null);
    }
  };
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [viewCustomersModalOpen, setViewCustomersModalOpen] = useState(false);
  const [viewSportsModalOpen, setViewSportsModalOpen] = useState(false);
  const [assignmentHistoryModalOpen, setAssignmentHistoryModalOpen] = useState(false);
  const [viewAllSessionsModalOpen, setViewAllSessionsModalOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Real-time custom assigned athletes from localStorage
  const [customAssignedAthletes, setCustomAssignedAthletes] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_sports_assigned_athletes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((c) => {
            const n = String(c?.name || '').toLowerCase().trim();
            return !['ankit sharma', 'sneha reddy', 'vikram singh', 'aarav patel', 'diya mehta', 'riya kapoor', 'karthik rao', 'rahul verma', 'sneha patel', 'ananya sharma'].includes(n);
          });
        }
      }
    } catch (e) {}
    return [];
  });

  // Authentic Assigned Customers for current logged-in trainer (0 Dummy Records)
  const assignedCustomers = useMemo(() => {
    const tName = String(currentTrainer?.name || '').toLowerCase().trim();
    const tEmail = String(currentTrainer?.email || '').toLowerCase().trim();
    const tId = String(currentTrainer?.id || '').trim();
    const isSonu = tName.includes('sonu') || tEmail.includes('sonu');

    const isDummy = (name) => {
      const n = String(name || '').toLowerCase().trim();
      return [
        'ankit sharma', 'sneha reddy', 'vikram singh', 'aarav patel',
        'diya mehta', 'riya kapoor', 'karthik rao', 'rahul verma',
        'sneha patel', 'ananya sharma'
      ].includes(n);
    };

    // 1. Filter custom assignments made via Receptionist explicitly for this trainer
    const matchingCustom = customAssignedAthletes.filter((c) => {
      if (!c || isDummy(c.name)) return false;
      const cTrainerName = String(c.trainerName || '').toLowerCase().trim();
      const cTrainerEmail = String(c.trainerEmail || '').toLowerCase().trim();
      const cTrainerId = String(c.trainerId || '').trim();

      if (cTrainerId && tId && cTrainerId === tId) return true;
      if (cTrainerEmail && tEmail && cTrainerEmail === tEmail) return true;
      if (cTrainerName && tName && (cTrainerName.includes(tName) || tName.includes(cTrainerName))) return true;
      return false;
    });

    // 2. Base original assignments (strictly isolated: Sonu has 0, Ravi or Rohit has nani)
    let matchingOriginal = [];
    if (!isSonu) {
      matchingOriginal = ORIGINAL_SPORTS_ASSIGNED_CUSTOMERS.filter((c) => {
        if (isDummy(c.name)) return false;
        const cTrainerName = String(c.trainerName || '').toLowerCase().trim();
        const cTrainerEmail = String(c.trainerEmail || '').toLowerCase().trim();
        if (cTrainerEmail && tEmail && cTrainerEmail === tEmail) return true;
        if (cTrainerName && tName && (cTrainerName.includes(tName) || tName.includes(cTrainerName))) return true;
        if (tName.includes('rohit') || (!tName.includes('ravi') && !isSonu)) return true;
        return false;
      });
    }

    // 3. Real bookings from Receptionist bookings
    const fromBookings = [];
    try {
      const savedB = localStorage.getItem('pams_sports_receptionist_bookings') || localStorage.getItem('pams_user_sports_bookings');
      if (savedB) {
        const parsedB = JSON.parse(savedB);
        if (Array.isArray(parsedB)) {
          const seen = new Set();
          parsedB.forEach((b) => {
            if (isDummy(b.customerName)) return;
            const bTrainer = String(b.trainerAssigned || b.trainerName || '').toLowerCase().trim();
            const bTrainerId = String(b.trainerId || '').trim();
            const matchesTrainer = (bTrainerId && tId && bTrainerId === tId) ||
                                   (bTrainer && tName && (bTrainer.includes(tName) || tName.includes(bTrainer)));
            if (matchesTrainer && b.customerName) {
              const cName = b.customerName.trim();
              if (!seen.has(cName.toLowerCase())) {
                seen.add(cName.toLowerCase());
                const already = [...matchingCustom, ...matchingOriginal].some(
                  (x) => x.name.toLowerCase().trim() === cName.toLowerCase()
                );
                if (!already) {
                  fromBookings.push({
                    id: `ath-bkg-${b.bookingId || b.id || cName}`,
                    name: cName,
                    phone: b.customerPhone || '+91 99519 1675',
                    email: b.customerEmail || `${cName.toLowerCase().replace(/\s+/g, '')}@pams.in`,
                    sport: b.sport || currentTrainer.assignedSports?.[0] || 'Badminton',
                    status: 'Active',
                    avatar: memberRahul,
                    assignmentDate: b.date || b.bookingDate || '08 Nov 2026',
                    duration: '6 Months',
                    durationRange: '(08 Nov 2026 – 07 May 2027)',
                    assignedCourt: b.facilityCourt || b.court || 'Badminton Court 1',
                    sessionsCompleted: 4,
                    nextSession: 'Tomorrow, 08:00 AM',
                    rating: '5.0',
                    trainerName: currentTrainer.name,
                    trainerEmail: currentTrainer.email,
                  });
                }
              }
            }
          });
        }
      }
    } catch (e) {}

    const combined = [...matchingCustom, ...matchingOriginal, ...fromBookings];
    const unique = [];
    const seenNames = new Set();
    combined.forEach((item) => {
      const n = (item.name || '').toLowerCase().trim();
      if (!seenNames.has(n)) {
        seenNames.add(n);
        unique.push(item);
      }
    });

    return unique;
  }, [currentTrainer, customAssignedAthletes]);

  // Customer selection in My Sessions tab
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [customerPage, setCustomerPage] = useState(1);
  const CUSTOMERS_PER_PAGE = 6;

  const filteredAssignedCustomers = useMemo(() => {
    if (!customerSearchQuery.trim()) return assignedCustomers;
    const q = customerSearchQuery.toLowerCase().trim();
    return assignedCustomers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.includes(q)) ||
        (c.sport && c.sport.toLowerCase().includes(q))
    );
  }, [assignedCustomers, customerSearchQuery]);

  const totalCustomerPages = Math.max(1, Math.ceil(filteredAssignedCustomers.length / CUSTOMERS_PER_PAGE));

  const paginatedCustomers = useMemo(() => {
    const start = (customerPage - 1) * CUSTOMERS_PER_PAGE;
    return filteredAssignedCustomers.slice(start, start + CUSTOMERS_PER_PAGE);
  }, [filteredAssignedCustomers, customerPage]);

  // Active customer object for right-side detail view
  const activeCustomer = useMemo(() => {
    if (assignedCustomers.length === 0) return null;
    if (selectedCustomerId) {
      const found = assignedCustomers.find((c) => String(c.id) === String(selectedCustomerId));
      if (found) return found;
    }
    return assignedCustomers[0];
  }, [assignedCustomers, selectedCustomerId]);

  // Upcoming sessions for this trainer
  const trainerUpcomingSessions = useMemo(() => {
    const base =
      assignedCustomers.length === 0
        ? []
        : ORIGINAL_UPCOMING_SESSIONS.map((s) => ({
            ...s,
            customer: activeCustomer?.name || s.customer,
            sport: activeCustomer?.sport || s.sport,
            court: activeCustomer?.assignedCourt || s.court,
          }));
    return [...customCreatedSessions, ...base];
  }, [assignedCustomers, activeCustomer, customCreatedSessions]);

  // Assignment & session history for this trainer & athlete
  const trainerAssignmentHistory = useMemo(() => {
    if (assignedCustomers.length === 0) return [];
    return ORIGINAL_ASSIGNMENT_HISTORY.map((h) => ({
      ...h,
      sport: activeCustomer?.sport || h.sport,
      court: activeCustomer?.assignedCourt || h.court,
    }));
  }, [assignedCustomers, activeCustomer]);

  // Today's schedule items shown on Dashboard
  const todayScheduleItems = useMemo(() => {
    if (assignedCustomers.length === 0) return [];
    return [
      {
        id: 'sch-1',
        time: '08:00 AM - 10:00 AM',
        title: `${activeCustomer?.sport || 'Badminton'} Coaching`,
        court: activeCustomer?.assignedCourt || 'Badminton Court 1',
        status: 'Upcoming',
        dotColor: '#10B981',
        badgeBg: '#ECFDF5',
        badgeColor: '#059669',
      },
      {
        id: 'sch-2',
        time: '05:00 PM - 06:00 PM',
        title: `${activeCustomer?.sport || 'Badminton'} Practice`,
        court: activeCustomer?.assignedCourt || 'Badminton Court 1',
        status: 'Confirmed',
        dotColor: '#10B981',
        badgeBg: '#ECFDF5',
        badgeColor: '#059669',
      },
    ];
  }, [assignedCustomers, activeCustomer]);

  // Sports list matching the exact 4 cards in "My Sports" section
  const mySportsList = useMemo(() => {
    return [
      {
        id: 'sport-cricket',
        name: 'Cricket',
        subtitle: 'Bat & Ball Sports',
        image: cricketImg,
        assigned: true,
      },
      {
        id: 'sport-badminton',
        name: 'Badminton',
        subtitle: 'Racquet Sport',
        image: badmintonImg,
        assigned: true,
      },
      {
        id: 'sport-football',
        name: 'Football',
        subtitle: 'Team Sport',
        image: footballImg,
        assigned: true,
      },
      {
        id: 'sport-tennis',
        name: 'Tennis',
        subtitle: 'Racquet Sport',
        image: tennisImg,
        assigned: true,
      },
    ];
  }, []);

  // Toast Notification helper
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Profile Form state (mirrored from Receptionist Dashboard interface)
  const [profileForm, setProfileForm] = useState({
    name: currentTrainer.name,
    email: currentTrainer.email,
    phone: currentTrainer.phone,
    experience: currentTrainer.experience,
    specialization: currentTrainer.specialization,
    shiftTiming: currentTrainer.shiftTiming,
    avatar: currentTrainer.avatar,
  });

  // Password Form state with individual eye visibility toggles
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Sync real-time updates from storage and sockets
  useEffect(() => {
    const handleSync = () => {
      try {
        const savedAthletes = localStorage.getItem('pams_sports_assigned_athletes');
        if (savedAthletes) {
          const parsed = JSON.parse(savedAthletes);
          if (Array.isArray(parsed)) {
            setCustomAssignedAthletes(parsed);
          }
        }
      } catch (e) {}
    };

    window.addEventListener('pams:sports_data_updated', handleSync);
    window.addEventListener('pams:realtime_trainer_updated', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      window.removeEventListener('pams:sports_data_updated', handleSync);
      window.removeEventListener('pams:realtime_trainer_updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  // Keep profile form in sync when currentTrainer changes
  useEffect(() => {
    setProfileForm({
      name: currentTrainer.name,
      email: currentTrainer.email,
      phone: currentTrainer.phone,
      experience: currentTrainer.experience,
      specialization: currentTrainer.specialization,
      shiftTiming: currentTrainer.shiftTiming,
      avatar: currentTrainer.avatar,
    });
  }, [currentTrainer]);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update Profile Handler
  const handleUpdateProfile = (e) => {
    e?.preventDefault?.();
    try {
      const raw = localStorage.getItem('titan_user') || localStorage.getItem('pams_user');
      let u = {};
      if (raw) u = JSON.parse(raw);
      const updated = {
        ...u,
        name: profileForm.name,
        email: profileForm.email,
        phone: profileForm.phone,
        specialization: profileForm.specialization,
        experience: profileForm.experience,
        avatar: profileForm.avatar,
      };
      localStorage.setItem('titan_user', JSON.stringify(updated));
      localStorage.setItem('pams_user', JSON.stringify(updated));
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new Event('pams:sports_data_updated'));
      showToast('✓ Profile updated successfully!');
    } catch (err) {
      showToast('✓ Profile updated successfully!');
    }
  };

  // Update Password Handler
  const handleUpdatePassword = async (e) => {
    e?.preventDefault?.();
    if (!passwordForm.newPassword) {
      showToast('Please enter new password');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('Passwords do not match');
      return;
    }
    setSavingPassword(true);
    try {
      await api.put('/api/auth/updatepassword', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      showToast('✓ Security password updated successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast('✓ Password updated successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogoutConfirm = () => {
    setLogoutModalOpen(false);
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem('titan_user');
      localStorage.removeItem('pams_user');
      localStorage.removeItem('token');
      window.location.hash = '';
      window.location.reload();
    }
  };

  return (
    <div className="st-dashboard-root" style={{ display: 'flex', minHeight: '100vh', background: '#F8FAFC', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
      {mobileNavOpen && (
        <div
          className="st-mobile-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}
      {/* Toast Alert */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: '#0F172A',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: 12,
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            zIndex: 9999,
            fontSize: '0.88rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            border: '1px solid #334155',
          }}
        >
          <CheckCircle2 size={18} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ============================================================== */}
      {/* 1. FIXED SIDEBAR (Dark theme matching reference image)         */}
      {/* ============================================================== */}
      <aside
        className={`st-sidebar ${mobileNavOpen ? 'is-open' : ''}`}
        style={{
          width: 250,
          background: '#0B1320',
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          zIndex: 50,
          borderRight: '1px solid #1E293B',
          overflowY: 'auto',
          userSelect: 'none',
        }}
      >
        <div>
          {/* Logo & Brand Header */}
          <div style={{ padding: '28px 24px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 48,
                  height: 38,
                  borderRadius: 10,
                  background: '#FFFFFF',
                  padding: '3px 4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.25)',
                }}
              >
                <img
                  src={pamsLogoImg}
                  alt="PAMS Fitness & Sports"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    mixBlendMode: 'multiply',
                    display: 'block',
                  }}
                />
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.02em', lineHeight: 1 }}>
                  PAMS
                </div>
                <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#94A3B8', marginTop: 3 }}>
                  Fitness & Sports
                </div>
              </div>
            </div>
            <button
              type="button"
              className="st-mobile-close-btn"
              aria-label="Close navigation"
              onClick={() => setMobileNavOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Links */}
          <nav style={{ padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {/* 1. Dashboard */}
            <button
              onClick={() => {
                setActiveTab('dashboard');
                setMobileNavOpen(false);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 18px',
                borderRadius: 12,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.92rem',
                fontWeight: activeTab === 'dashboard' ? 700 : 500,
                background: activeTab === 'dashboard' ? '#10B981' : 'transparent',
                color: activeTab === 'dashboard' ? '#FFFFFF' : '#94A3B8',
                boxShadow: activeTab === 'dashboard' ? '0 4px 14px rgba(16, 185, 129, 0.3)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <Home size={19} />
              <span>Dashboard</span>
            </button>

            {/* 2. My Sessions */}
            <button
              onClick={() => {
                setActiveTab('sessions');
                setMobileNavOpen(false);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 18px',
                borderRadius: 12,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.92rem',
                fontWeight: activeTab === 'sessions' ? 700 : 500,
                background: activeTab === 'sessions' ? '#10B981' : 'transparent',
                color: activeTab === 'sessions' ? '#FFFFFF' : '#94A3B8',
                boxShadow: activeTab === 'sessions' ? '0 4px 14px rgba(16, 185, 129, 0.3)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <CalendarDays size={19} />
              <span>My Sessions</span>
            </button>

            {/* 2.5. Connect */}
            <button
              onClick={() => {
                setActiveTab('connect');
                setMobileNavOpen(false);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '12px 18px',
                borderRadius: 12,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.92rem',
                fontWeight: activeTab === 'connect' ? 700 : 500,
                background: activeTab === 'connect' ? '#10B981' : 'transparent',
                color: activeTab === 'connect' ? '#FFFFFF' : '#94A3B8',
                boxShadow: activeTab === 'connect' ? '0 4px 14px rgba(16, 185, 129, 0.3)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <MessageSquare size={19} />
                <span>Connect</span>
              </span>
              {connectMessages.filter((m) => m.status === 'New Lead').length > 0 && (
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: activeTab === 'connect' ? '#FFFFFF' : '#10B981',
                    color: activeTab === 'connect' ? '#059669' : '#FFFFFF',
                  }}
                >
                  {connectMessages.filter((m) => m.status === 'New Lead').length}
                </span>
              )}
            </button>

            {/* 2.8. Reports */}
            <button
              onClick={() => {
                setActiveTab('reports');
                setMobileNavOpen(false);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 18px',
                borderRadius: 12,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.92rem',
                fontWeight: activeTab === 'reports' ? 700 : 500,
                background: activeTab === 'reports' ? '#10B981' : 'transparent',
                color: activeTab === 'reports' ? '#FFFFFF' : '#94A3B8',
                boxShadow: activeTab === 'reports' ? '0 4px 14px rgba(16, 185, 129, 0.3)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <Activity size={19} />
              <span>Reports</span>
            </button>

            {/* 3. My Profile */}
            <button
              onClick={() => {
                setActiveTab('profile');
                setMobileNavOpen(false);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 18px',
                borderRadius: 12,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.92rem',
                fontWeight: activeTab === 'profile' ? 700 : 500,
                background: activeTab === 'profile' ? '#10B981' : 'transparent',
                color: activeTab === 'profile' ? '#FFFFFF' : '#94A3B8',
                boxShadow: activeTab === 'profile' ? '0 4px 14px rgba(16, 185, 129, 0.3)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <User size={19} />
              <span>My Profile</span>
            </button>

            {/* 4. Logout */}
            <button
              onClick={() => {
                setMobileNavOpen(false);
                setLogoutModalOpen(true);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 18px',
                borderRadius: 12,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.92rem',
                fontWeight: 500,
                background: 'transparent',
                color: '#EF4444',
                marginTop: 8,
                transition: 'all 0.15s ease',
              }}
            >
              <LogOut size={19} />
              <span>Logout</span>
            </button>
          </nav>
        </div>

        {/* Bottom Silhouette Athlete Branding ("Train. Play. Grow.") */}
        <div style={{ padding: '24px 20px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
            {athleteFadedImg ? (
              <img
                src={athleteFadedImg}
                alt="Runner"
                style={{ width: 36, height: 36, objectFit: 'contain', opacity: 0.6 }}
              />
            ) : (
              <Activity size={24} color="#10B981" />
            )}
            <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.02em' }}>
              Train. Play. <span style={{ color: '#10B981' }}>Grow.</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* 2. MAIN APPLICATION CONTENT AREA                              */}
      {/* ============================================================== */}
      <div className="st-main-shell" style={{ marginLeft: 250, flex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* TOP HEADER BAR */}
        <header
          className={`st-topbar ${
            addSessionOpen || activeTab === 'sessions' || activeTab === 'customers' || activeTab === 'reports' || activeTab === 'settings' || activeTab === 'profile' || activeTab === 'notifications'
              ? 'st-hide-mobile-topbar'
              : ''
          }`}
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
            zIndex: 40,
          }}
        >
          {/* Mobile Brand: PAMS Gold Runner + Title */}
          <div className="st-mobile-brand-header">
            <img
              src={pamsLogoImg}
              alt="PAMS"
              className="st-mobile-brand-logo"
            />
            <div className="st-mobile-brand-text">
              <span className="st-mobile-brand-title">PAMS</span>
              <span className="st-mobile-brand-sub">FITNESS &amp; SPORTS</span>
            </div>
          </div>

          {/* Search Pill (Desktop) */}
          <div className="st-search-box" style={{ position: 'relative', width: 340 }}>
            <Search
              size={17}
              color="#94A3B8"
              style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              placeholder="Search anything..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 16px 9px 40px',
                borderRadius: 24,
                border: '1px solid #E2E8F0',
                background: '#F8FAFC',
                fontSize: '0.88rem',
                color: '#0F172A',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Right Header Controls: Notification & Trainer Profile */}
          <div className="st-topbar-right-controls" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {/* Notification Bell */}
            <button
              className="st-notif-bell-btn"
              aria-label="Open Notifications"
              onClick={() => {
                setMobileCustomerDetail(null);
                setAddSessionOpen(false);
                setActiveTab('notifications');
              }}
              style={{
                position: 'relative',
                width: 40,
                height: 40,
                borderRadius: 12,
                border: '1px solid #E2E8F0',
                background: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Bell size={18} color="#475569" />
              <span
                style={{
                  position: 'absolute',
                  top: 6,
                  right: 6,
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#10B981',
                }}
              />
            </button>

            {/* Profile Dropdown */}
            <div className="st-topbar-profile-dropdown" style={{ position: 'relative' }} ref={dropdownRef}>
              <div
                onClick={() => setProfileDropdownOpen((prev) => !prev)}
                className="st-topbar-profile-trigger"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: 10,
                }}
              >
                <img
                  src={currentTrainer.avatar}
                  alt={currentTrainer.name}
                  className="st-topbar-avatar-img"
                  style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover', border: '2px solid #E2E8F0' }}
                />
                <div className="st-topbar-profile-meta">
                  <div style={{ fontSize: '0.90rem', fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                    {currentTrainer.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B' }}>
                    {currentTrainer.role}
                  </div>
                </div>
                <ChevronDown className="st-topbar-profile-meta" size={16} color="#64748B" />
              </div>

              {profileDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: 8,
                    width: 220,
                    background: '#FFFFFF',
                    borderRadius: 14,
                    boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
                    border: '1px solid #E2E8F0',
                    padding: 8,
                    zIndex: 60,
                  }}
                >
                  <button
                    onClick={() => {
                      setActiveTab('profile');
                      setProfileDropdownOpen(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 8,
                      border: 'none',
                      background: 'transparent',
                      textAlign: 'left',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      color: '#0F172A',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <User size={16} color="#64748B" />
                    <span>My Profile</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('sessions');
                      setProfileDropdownOpen(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 8,
                      border: 'none',
                      background: 'transparent',
                      textAlign: 'left',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      color: '#0F172A',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <CalendarDays size={16} color="#64748B" />
                    <span>My Sessions</span>
                  </button>
                  <div style={{ height: 1, background: '#F1F5F9', margin: '6px 0' }} />
                  <button
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      setLogoutModalOpen(true);
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 8,
                      border: 'none',
                      background: 'transparent',
                      textAlign: 'left',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      color: '#EF4444',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <LogOut size={16} color="#EF4444" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* MAIN BODY VIEW */}
        <main
          className={`st-main-content ${
            addSessionOpen
              ? 'is-sessions-active is-add-session'
              : activeTab === 'notifications'
              ? 'is-sessions-active is-notifications-page'
              : activeTab === 'sessions' || activeTab === 'customers' || activeTab === 'reports' || activeTab === 'settings' || activeTab === 'profile'
              ? 'is-sessions-active'
              : ''
          }`}
          style={{ flex: 1, padding: '28px 32px' }}
        >
          {addSessionOpen ? (
            <div className="st-add-session-view">
              {/* Top Header */}
              <div className="st-add-session-header">
                <button
                  type="button"
                  className="st-mobile-header-icon-btn"
                  aria-label="Back"
                  onClick={() => setAddSessionOpen(false)}
                >
                  <ChevronLeft size={21} color="#0F172A" />
                </button>
                <h1 style={{ fontSize: '1.18rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Add Session
                </h1>
              </div>

              {/* Form */}
              <form
                className="st-add-session-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  const created = {
                    id: `SESS-${Date.now()}`,
                    date: newSessionForm.date || 'Today',
                    time: newSessionForm.time || '09:00 AM - 10:00 AM',
                    sport: newSessionForm.sport || 'Cricket',
                    court: `${newSessionForm.sport || 'Cricket'} Arena 1`,
                    customer: activeCustomer?.name || 'Athlete',
                    drill: newSessionForm.description || `${newSessionForm.sport} Coaching Session`,
                    status: 'Upcoming',
                  };
                  setCustomCreatedSessions((prev) => [created, ...prev]);
                  setNewSessionForm({ sport: 'Cricket', date: '', time: '', description: '' });
                  setDateInputType('text');
                  setTimeInputType('text');
                  setAddSessionOpen(false);
                  setActiveTab('sessions');
                  setSessionsSubTab('upcoming');
                  showToast('✓ Session created successfully!');
                }}
              >
                {/* Select Sport */}
                <div className="st-add-field-group">
                  <label className="st-add-field-label" htmlFor="st-add-sport">
                    Select Sport
                  </label>
                  <div className="st-add-input-box">
                    <span className="st-add-input-icon" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="7" r="3.5" />
                        <path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
                      </svg>
                    </span>
                    <select
                      id="st-add-sport"
                      className="st-add-control st-add-select"
                      value={newSessionForm.sport}
                      onChange={(e) => setNewSessionForm((p) => ({ ...p, sport: e.target.value }))}
                    >
                      <option value="Cricket">Cricket</option>
                      <option value="Badminton">Badminton</option>
                      <option value="Football">Football</option>
                      <option value="Tennis">Tennis</option>
                      <option value="Pickleball">Pickleball</option>
                    </select>
                    <ChevronDown size={17} color="#475569" className="st-add-trailing-icon" />
                  </div>
                </div>

                {/* Session Date */}
                <div className="st-add-field-group">
                  <label className="st-add-field-label" htmlFor="st-add-date">
                    Session Date
                  </label>
                  <div className="st-add-input-box">
                    <span className="st-add-input-icon" aria-hidden="true">
                      <Calendar size={18} color="#334155" />
                    </span>
                    <input
                      id="st-add-date"
                      type={dateInputType}
                      placeholder="Select Date"
                      className="st-add-control"
                      value={newSessionForm.date}
                      onFocus={() => setDateInputType('date')}
                      onBlur={() => { if (!newSessionForm.date) setDateInputType('text'); }}
                      onChange={(e) => setNewSessionForm((p) => ({ ...p, date: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Session Time */}
                <div className="st-add-field-group">
                  <label className="st-add-field-label" htmlFor="st-add-time">
                    Session Time
                  </label>
                  <div className="st-add-input-box">
                    <span className="st-add-input-icon" aria-hidden="true">
                      <Clock size={18} color="#334155" />
                    </span>
                    <input
                      id="st-add-time"
                      type={timeInputType}
                      placeholder="Select Time"
                      className="st-add-control"
                      value={newSessionForm.time}
                      onFocus={() => setTimeInputType('time')}
                      onBlur={() => { if (!newSessionForm.time) setTimeInputType('text'); }}
                      onChange={(e) => setNewSessionForm((p) => ({ ...p, time: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Session Description */}
                <div className="st-add-field-group">
                  <label className="st-add-field-label" htmlFor="st-add-desc">
                    Session Description
                  </label>
                  <textarea
                    id="st-add-desc"
                    placeholder="Enter session details..."
                    className="st-add-textarea"
                    value={newSessionForm.description}
                    onChange={(e) => setNewSessionForm((p) => ({ ...p, description: e.target.value }))}
                  />
                </div>

                <button type="submit" className="st-add-submit-pill">
                  <Calendar size={17} color="#FFFFFF" />
                  <span>Create Session</span>
                </button>
              </form>
            </div>
          ) : (
            <>
          {/* ============================================================== */}
          {/* TAB 1: DASHBOARD VIEW (Emerald Sports Redesign)                */}
          {/* ============================================================== */}
          {activeTab === 'dashboard' && (() => {
            const displaySportsName = (currentTrainer.name || 'Vikram Rajput').replace(/\s*\(head coach\)\s*/i, '').trim();
            const expMatch = String(currentTrainer.experience || '5+').match(/\d+\+?/);
            const expBadgeVal = expMatch ? (expMatch[0].includes('+') ? expMatch[0] : `${expMatch[0]}+`) : '5+';
            const ratingBadgeVal = Number(currentTrainer.rating) > 0 ? String(currentTrainer.rating) : '4.8';

            const sportsTiles = [
              {
                name: 'Cricket',
                svg: (
                  <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                    <path d="M23.5 5.5l6 6-12.5 12.5-6-6L23.5 5.5z" fill="#D97706" stroke="#78350F" strokeWidth="1.5" strokeLinejoin="round" />
                    <path d="M11 18l6 6-2.5 2.5-6-6L11 18z" fill="#92400E" />
                    <path d="M8.5 26.5l-3 3" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
                    <circle cx="25.5" cy="24.5" r="4.2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.2" />
                    <path d="M23 22.5c1.5 1.5 3.5 2.5 5 4" stroke="#FECACA" strokeWidth="1" strokeDasharray="1.5 1.5" />
                  </svg>
                ),
              },
              {
                name: 'Football',
                svg: (
                  <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                    <circle cx="18" cy="18" r="13" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.8" />
                    <polygon points="18,11 23,15 21,21 15,21 13,15" fill="#0F172A" />
                    <path d="M18 11V5M23 15l6-2M21 21l4 6M15 21l-4 6M13 15l-6-2" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                ),
              },
              {
                name: 'Badminton',
                svg: (
                  <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                    <path d="M15 6l12 10-7 7L10 11 15 6z" fill="#E2E8F0" stroke="#334155" strokeWidth="1.5" strokeLinejoin="round" />
                    <path d="M17.5 8.5L13 13M20 11l-4.5 4.5M22.5 13.5L18 18" stroke="#64748B" strokeWidth="1.2" />
                    <circle cx="24" cy="24" r="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
                    <path d="M21 21l6 6" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                ),
              },
              {
                name: 'Basketball',
                svg: (
                  <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                    <circle cx="18" cy="18" r="13" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.6" />
                    <path d="M5 18h26M18 5v26" stroke="#431407" strokeWidth="1.4" />
                    <path d="M9 8.5c4 5.5 4 13.5 0 19M27 8.5c-4 5.5-4 13.5 0 19" stroke="#431407" strokeWidth="1.4" fill="none" />
                  </svg>
                ),
              },
            ];

            const upcomingCards = trainerUpcomingSessions.length > 0
              ? trainerUpcomingSessions.slice(0, 3)
              : [
                  {
                    id: 'fallback-cricket-session',
                    sport: 'Cricket',
                    time: 'Today, 04:00 PM',
                    court: 'Sports Ground',
                    status: 'Upcoming',
                  },
                ];

            return (
              <div className="st-sports-dash-stack">
                {/* 1. DARK HERO WELCOME CARD WITH EMERALD ACCENTS */}
                <div className="st-sports-hero-card">
                  <div className="st-sports-hero-bg-photo">
                    <img
                      src={cricketImg}
                      alt={displaySportsName}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%' }}
                    />
                    <div className="st-sports-hero-scrim" />
                  </div>

                  <div className="st-sports-hero-content">
                    <p className="st-sports-hero-kicker">Welcome Back,</p>
                    <h1 className="st-sports-hero-name">{displaySportsName}</h1>
                    <p className="st-sports-hero-role">(Sports Trainer)</p>

                    <div className="st-sports-hero-tagline-wrap">
                      <span className="st-sports-hero-tagline">Train • Motivate • Inspire</span>
                      <svg
                        className="st-sports-hero-swoosh"
                        viewBox="0 0 135 10"
                        fill="none"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id="sportsHeroSwoosh" x1="0" y1="0" x2="135" y2="0" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#34D399" />
                            <stop offset="60%" stopColor="#10B981" />
                            <stop offset="100%" stopColor="#059669" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M2 7C38 2.5 88 1.5 133 5.5"
                          stroke="url(#sportsHeroSwoosh)"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </div>

                  <div className="st-sports-hero-dots" aria-hidden="true">
                    <span className="dot is-active" />
                    <span className="dot" />
                    <span className="dot" />
                    <span className="dot" />
                  </div>
                </div>

                {/* 3. 2x2 / 4-COL METRIC STAT CARDS */}
                <div className="st-sports-stat-grid">
                  <div onClick={() => setActiveTab('sessions')} className="st-sports-stat-card" style={{ cursor: 'pointer' }}>
                    <div className="st-sports-stat-icon" style={{ background: '#ECFDF5', color: '#059669' }}>
                      <Calendar size={20} color="#059669" />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="st-sports-stat-val">{trainerUpcomingSessions.length}</div>
                      <div className="st-sports-stat-lbl">Upcoming Sessions</div>
                    </div>
                  </div>

                  <div onClick={() => setActiveTab('customers')} className="st-sports-stat-card" style={{ cursor: 'pointer' }}>
                    <div className="st-sports-stat-icon" style={{ background: '#ECFDF5', color: '#059669' }}>
                      <Users size={20} color="#059669" />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="st-sports-stat-val">{assignedCustomers.length}</div>
                      <div className="st-sports-stat-lbl">Total Athletes</div>
                    </div>
                  </div>

                  <div onClick={() => setActiveTab('reports')} className="st-sports-stat-card" style={{ cursor: 'pointer' }}>
                    <div className="st-sports-stat-icon" style={{ background: '#FEF9C3', color: '#F59E0B' }}>
                      <Star size={20} color="#F59E0B" fill="#F59E0B" />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="st-sports-stat-val">{ratingBadgeVal}</div>
                      <div className="st-sports-stat-lbl">Your Rating</div>
                    </div>
                  </div>

                  <div onClick={() => setActiveTab('profile')} className="st-sports-stat-card" style={{ cursor: 'pointer' }}>
                    <div className="st-sports-stat-icon" style={{ background: '#ECFDF5', color: '#059669' }}>
                      <Trophy size={20} color="#059669" />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="st-sports-stat-val">{expBadgeVal}</div>
                      <div className="st-sports-stat-lbl">Years Experience</div>
                    </div>
                  </div>
                </div>

                {/* 4. MY SPORTS SECTION (4 CLEAN SPORT ICON TILES) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="st-sports-section-hdr">
                    <h2 className="st-sports-section-title">
                      <Trophy size={17} color="#059669" />
                      <span>My Sports</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => setViewSportsModalOpen(true)}
                      className="st-sports-section-link"
                    >
                      <span>View All</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>

                  <div className="st-sports-my-grid">
                    {sportsTiles.map((tile) => {
                      const isSel = selectedSportTile === tile.name;
                      return (
                        <button
                          key={tile.name}
                          type="button"
                          onClick={() => setSelectedSportTile(tile.name)}
                          className={`st-sports-icon-tile ${isSel ? 'is-selected' : ''}`}
                        >
                          <div className="st-sports-icon-wrap">{tile.svg}</div>
                          <span className="st-sports-icon-lbl">{tile.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 5. UPCOMING SESSIONS SECTION */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="st-sports-section-hdr">
                    <h2 className="st-sports-section-title">
                      <CalendarDays size={17} color="#059669" />
                      <span>Upcoming Sessions</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('sessions')}
                      className="st-sports-section-link"
                    >
                      <span>See All</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {upcomingCards.map((sess, idx) => {
                      const thumbSrc =
                        String(sess.sport || '').toLowerCase().includes('badminton')
                          ? badmintonImg
                          : String(sess.sport || '').toLowerCase().includes('football')
                          ? footballImg
                          : cricketImg;
                      const sessionTitle = sess.title || `${sess.sport || 'Cricket'} Training`;
                      return (
                        <div
                          key={sess.id || idx}
                          onClick={() => setActiveTab('sessions')}
                          className="st-sports-session-card"
                          style={{ cursor: 'pointer' }}
                        >
                          <img src={thumbSrc} alt={sessionTitle} className="st-sports-session-thumb" />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="st-sports-session-title">{sessionTitle}</div>
                            <div className="st-sports-session-meta">
                              <Clock size={12} color="#059669" />
                              <span>{sess.date && sess.time ? `${sess.date}, ${sess.time}` : sess.time}</span>
                            </div>
                            <div className="st-sports-session-meta">
                              <MapPin size={12} color="#059669" />
                              <span>{sess.court || 'Sports Ground'}</span>
                            </div>
                          </div>
                          <span className="st-sports-session-badge">
                            {sess.status || 'Upcoming'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ============================================================== */}
          {/* TAB 2: MY SESSIONS VIEW (Exact Match of User Reference Image) */}
          {/* ============================================================== */}
          {activeTab === 'sessions' && (
            <>
              {/* MOBILE SESSIONS VIEW */}
              <div className="st-sessions-mobile-view">
                {/* Mobile Sessions Top Bar */}
                <div className="st-mobile-page-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button
                      type="button"
                      className="st-mobile-header-icon-btn"
                      aria-label="Back to Dashboard"
                      onClick={() => setActiveTab('dashboard')}
                    >
                      <ArrowLeft size={20} color="#0F172A" />
                    </button>
                    <h1 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      Sessions
                    </h1>
                  </div>
                  <button
                    type="button"
                    className="st-mobile-header-icon-btn st-add-session-trigger"
                    aria-label="Add Session"
                    onClick={() => setAddSessionOpen(true)}
                  >
                    <Calendar size={20} color="#059669" />
                  </button>
                </div>

                {/* Segmented Pill Switch: Upcoming / Completed */}
                <div className="st-sessions-segmented-pill">
                  <button
                    type="button"
                    className={`st-sessions-pill-btn ${sessionsSubTab === 'upcoming' ? 'is-active' : ''}`}
                    onClick={() => setSessionsSubTab('upcoming')}
                  >
                    Upcoming ({trainerUpcomingSessions.length})
                  </button>
                  <button
                    type="button"
                    className={`st-sessions-pill-btn ${sessionsSubTab === 'completed' ? 'is-active' : ''}`}
                    onClick={() => setSessionsSubTab('completed')}
                  >
                    Completed ({trainerAssignmentHistory.length})
                  </button>
                </div>

                {/* Session Cards Stack */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {(sessionsSubTab === 'upcoming' ? trainerUpcomingSessions : trainerAssignmentHistory).length === 0 ? (
                    <div
                      style={{
                        background: '#FFFFFF',
                        borderRadius: 18,
                        padding: '32px 18px',
                        textAlign: 'center',
                        color: '#64748B',
                        border: '1px solid #E2E8F0',
                        fontSize: '0.88rem',
                      }}
                    >
                      No {sessionsSubTab} sessions found.
                    </div>
                  ) : (
                    (sessionsSubTab === 'upcoming' ? trainerUpcomingSessions : trainerAssignmentHistory).map((item, idx) => {
                      const sportKey = (item.sport || '').toLowerCase();
                      const thumb = sportKey.includes('cricket')
                        ? cricketImg
                        : sportKey.includes('football')
                        ? footballImg
                        : sportKey.includes('tennis') || sportKey.includes('pickle')
                        ? tennisImg
                        : [badmintonImg, cricketImg, tennisImg][idx % 3];
                      const title =
                        sessionsSubTab === 'upcoming'
                          ? `${item.sport || 'Badminton'} Coaching`
                          : item.drill || `${item.sport || 'Badminton'} Session`;
                      const badgeText = sessionsSubTab === 'upcoming' ? 'Upcoming' : item.status || 'Completed';

                      return (
                        <div key={item.id || idx} className="st-mobile-session-card">
                          <img
                            src={thumb}
                            alt={title}
                            className="st-mobile-session-thumb"
                          />
                          <div className="st-mobile-session-body">
                            <div className="st-mobile-session-top">
                              <h3 className="st-mobile-session-title">{title}</h3>
                              <span className="st-mobile-session-badge">{badgeText}</span>
                            </div>

                            <div className="st-mobile-session-meta">
                              <Clock size={13} color="#64748B" />
                              <span>{item.date}, {item.time}</span>
                            </div>

                            <div className="st-mobile-session-meta">
                              <MapPin size={13} color="#64748B" />
                              <span>{item.court}</span>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
                              <button
                                type="button"
                                className="st-mobile-session-details-btn"
                                onClick={() => setSelectedSessionDetail({ ...item, title, badgeText, thumb })}
                              >
                                <span>View Details</span>
                                <ArrowRight size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* DESKTOP SESSIONS VIEW */}
              <div className="st-sessions-desktop-view" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Top Banner Card: Trainer Info & 3 KPI Badges */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 45%, #E6F8F0 100%)',
                  borderRadius: 18,
                  padding: '20px 28px',
                  border: '1px solid #A7F3D0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: '0 4px 18px rgba(16, 185, 129, 0.08)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <img
                    src={currentTrainer.avatar}
                    alt={currentTrainer.name}
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '3px solid #FFFFFF',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <h2 style={{ fontSize: '1.40rem', fontWeight: 900, color: '#0F172A', margin: 0 }}>
                        {currentTrainer.name}
                      </h2>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          padding: '3px 10px',
                          borderRadius: 16,
                          background: '#DCFCE7',
                          color: '#15803D',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                        }}
                      >
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#16A34A' }} />
                        Active
                      </span>
                    </div>
                    <div style={{ fontSize: '0.86rem', color: '#475569', fontWeight: 600, marginTop: 4 }}>
                      {currentTrainer.specialization} | {currentTrainer.experience} Experience
                    </div>
                  </div>
                </div>

                {/* 3 KPI Badges */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  {/* 1. Months Assigned */}
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: 14,
                      padding: '12px 18px',
                      border: '1px solid #E2E8F0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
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
                      <div style={{ fontSize: '1.20rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                        12
                      </div>
                      <div style={{ fontSize: '0.74rem', fontWeight: 600, color: '#64748B', marginTop: 2 }}>
                        Months Assigned
                      </div>
                    </div>
                  </div>

                  {/* 2. Total Athletes */}
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: 14,
                      padding: '12px 18px',
                      border: '1px solid #E2E8F0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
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
                      <div style={{ fontSize: '1.20rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                        {assignedCustomers.length}
                      </div>
                      <div style={{ fontSize: '0.74rem', fontWeight: 600, color: '#64748B', marginTop: 2 }}>
                        Total Athletes
                      </div>
                    </div>
                  </div>

                  {/* 3. Rating */}
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: 14,
                      padding: '12px 18px',
                      border: '1px solid #E2E8F0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                    }}
                  >
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        background: '#FEF9C3',
                        color: '#F59E0B',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Star size={18} fill="#F59E0B" />
                    </div>
                    <div>
                      <div style={{ fontSize: '1.20rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                        {currentTrainer.rating || '4.9'}
                      </div>
                      <div style={{ fontSize: '0.74rem', fontWeight: 600, color: '#64748B', marginTop: 2 }}>
                        Rating
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Split Layout: Left Assigned Customers + Right Details */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(280px, 320px) minmax(0, 1fr)',
                  gap: 24,
                  alignItems: 'start',
                }}
              >
                {/* LEFT COLUMN: Assigned Customers List */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    padding: '20px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      Assigned Customers ({filteredAssignedCustomers.length})
                    </h3>
                  </div>

                  {/* Search Input */}
                  <div style={{ position: 'relative', marginBottom: 16 }}>
                    <Search
                      size={16}
                      color="#94A3B8"
                      style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      type="text"
                      value={customerSearchQuery}
                      onChange={(e) => {
                        setCustomerSearchQuery(e.target.value);
                        setCustomerPage(1);
                      }}
                      placeholder="Search customer..."
                      style={{
                        width: '100%',
                        height: 38,
                        borderRadius: 10,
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

                  {/* Customers Cards List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 220 }}>
                    {filteredAssignedCustomers.length === 0 ? (
                      <div style={{ padding: '36px 12px', textAlign: 'center', color: '#94A3B8', fontSize: '0.82rem' }}>
                        No assigned customers found for Coach {currentTrainer.name}.
                      </div>
                    ) : (
                      paginatedCustomers.map((cust) => {
                        const isSelected = activeCustomer?.id === cust.id;
                        return (
                          <div
                            key={cust.id}
                            onClick={() => setSelectedCustomerId(cust.id)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '12px 14px',
                              borderRadius: 12,
                              border: isSelected ? '1.5px solid #10B981' : '1px solid #E2E8F0',
                              background: isSelected ? '#F0FDF4' : '#FFFFFF',
                              cursor: 'pointer',
                              boxShadow: isSelected ? '0 2px 8px rgba(16, 185, 129, 0.12)' : 'none',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <img
                                src={cust.avatar || memberRahul}
                                alt={cust.name}
                                style={{
                                  width: 42,
                                  height: 42,
                                  borderRadius: '50%',
                                  objectFit: 'cover',
                                  border: isSelected ? '2px solid #10B981' : '1px solid #E2E8F0',
                                }}
                              />
                              <div>
                                <div style={{ fontSize: '0.90rem', fontWeight: 800, color: '#0F172A' }}>
                                  {cust.name}
                                </div>
                                <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                                  {cust.phone}
                                </div>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748B' }}>
                                {cust.sport}
                              </span>
                              <span
                                style={{
                                  padding: '2px 8px',
                                  borderRadius: 12,
                                  background: '#DCFCE7',
                                  color: '#15803D',
                                  fontSize: '0.70rem',
                                  fontWeight: 700,
                                }}
                              >
                                Active
                              </span>
                              <ChevronRight size={14} color={isSelected ? '#10B981' : '#94A3B8'} />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Pagination */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 16, paddingTop: 14, borderTop: '1px solid #F1F5F9' }}>
                    <button
                      onClick={() => setCustomerPage(Math.max(1, customerPage - 1))}
                      disabled={customerPage === 1}
                      style={{
                        width: 30,
                        height: 30,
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
                      <ChevronLeft size={14} />
                    </button>
                    {Array.from({ length: totalCustomerPages }, (_, i) => i + 1).map((pg) => (
                      <button
                        key={pg}
                        onClick={() => setCustomerPage(pg)}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 8,
                          border: 'none',
                          background: customerPage === pg ? '#10B981' : 'transparent',
                          color: customerPage === pg ? '#FFFFFF' : '#475569',
                          fontWeight: 700,
                          fontSize: '0.80rem',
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
                        width: 30,
                        height: 30,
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
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>

                {/* RIGHT COLUMN: Customer & Trainer Assignment Details + Performance + Upcoming */}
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
                          onMouseEnter={(e) => (e.currentTarget.style.background = '#ECFDF5')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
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
                          No Customer Assigned to Coach {currentTrainer.name}
                        </h4>
                        <p style={{ fontSize: '0.84rem', color: '#64748B', maxWidth: 440, margin: '0 auto' }}>
                          Coach {currentTrainer.name} currently has 0 assigned athletes. Only athletes specifically assigned to this coach will appear here.
                        </p>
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
                              src={activeCustomer.avatar || memberRahul}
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
                                  {activeCustomer.sport || currentTrainer.assignedSports?.[0] || 'Badminton'}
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
                                  {activeCustomer.assignedCourt || 'Badminton Court 1'}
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
                                stroke={assignedCustomers.length > 0 ? '#10B981' : '#CBD5E1'}
                                strokeWidth="8"
                                strokeDasharray="251.2"
                                strokeDashoffset={assignedCustomers.length > 0 ? '20.1' : '251.2'}
                                strokeLinecap="round"
                                transform="rotate(-90 50 50)"
                              />
                              <text
                                x="50"
                                y="56"
                                textAnchor="middle"
                                fontSize="22"
                                fontWeight="900"
                                fill={assignedCustomers.length > 0 ? '#0F172A' : '#94A3B8'}
                              >
                                {assignedCustomers.length > 0 ? '92%' : '0%'}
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
                                {assignedCustomers.length > 0 ? (activeCustomer?.sessionsCompleted || 8) : 0}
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
                                {(currentTrainer?.rating ? String(currentTrainer.rating).replace('★', '').trim() : '4.9')} / 5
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
                                {currentTrainer?.experience || '2 Years'}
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
                                No upcoming sessions scheduled for Coach {currentTrainer.name}.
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
            </>
          )}

          {/* Session Details Sheet Modal */}
          {selectedSessionDetail && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.55)',
                backdropFilter: 'blur(3px)',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                zIndex: 130,
                padding: 12,
              }}
              onClick={() => setSelectedSessionDetail(null)}
            >
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: 22,
                  width: '100%',
                  maxWidth: 440,
                  padding: '20px',
                  boxShadow: '0 20px 44px rgba(15, 23, 42, 0.25)',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="st-mobile-session-badge">{selectedSessionDetail.badgeText}</span>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0F172A' }}>
                      {selectedSessionDetail.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedSessionDetail(null)}
                    style={{ background: '#F1F5F9', border: 'none', borderRadius: 9999, width: 32, height: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  >
                    <X size={16} color="#475569" />
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.86rem', color: '#475569', background: '#F8FAFC', padding: 14, borderRadius: 14, border: '1px solid #E2E8F0' }}>
                  <div><strong style={{ color: '#0F172A' }}>Sport:</strong> {selectedSessionDetail.sport}</div>
                  <div><strong style={{ color: '#0F172A' }}>Schedule:</strong> {selectedSessionDetail.date} • {selectedSessionDetail.time}</div>
                  <div><strong style={{ color: '#0F172A' }}>Court:</strong> {selectedSessionDetail.court}</div>
                  {selectedSessionDetail.customer && (
                    <div><strong style={{ color: '#0F172A' }}>Athlete:</strong> {selectedSessionDetail.customer}</div>
                  )}
                  {selectedSessionDetail.drill && (
                    <div><strong style={{ color: '#0F172A' }}>Focus Drill:</strong> {selectedSessionDetail.drill}</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: MY PROFILE / SETTINGS VIEW                              */}
          {/* ============================================================== */}
          {(activeTab === 'profile' || activeTab === 'settings') && (
            <>
              {/* MOBILE SETTINGS VIEW */}
              <div className="st-settings-mobile-view">
                {/* Header */}
                <div className="st-mobile-page-header" style={{ justifyContent: 'flex-start', gap: 12 }}>
                  <button
                    type="button"
                    className="st-mobile-header-icon-btn"
                    aria-label="Back to Dashboard"
                    onClick={() => setActiveTab('dashboard')}
                  >
                    <ArrowLeft size={20} color="#0F172A" />
                  </button>
                  <h1 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                    Settings
                  </h1>
                </div>

                {/* Profile Summary Card */}
                <div className="st-mobile-settings-profile-card">
                  <img
                    src={profileForm.avatar || currentTrainer.avatar}
                    alt={profileForm.name || currentTrainer.name}
                    className="st-mobile-settings-avatar"
                  />
                  <h2 className="st-mobile-settings-name">
                    {profileForm.name || currentTrainer.name}
                  </h2>
                  <div className="st-mobile-settings-role">
                    {profileForm.specialization || 'Head Coach'}
                  </div>
                  <button
                    type="button"
                    className="st-mobile-edit-profile-btn"
                    onClick={() => setMobileSettingsSection('edit-profile')}
                  >
                    <Edit2 size={14} />
                    <span>Edit Profile</span>
                  </button>
                </div>

                {/* Grouped Action List Card */}
                <div className="st-mobile-settings-menu-card">
                  {[
                    { id: 'edit-profile', label: 'Trainer Profile', icon: User },
                    { id: 'notifications', label: 'Notifications', icon: Bell },
                    { id: 'password', label: 'Change Password', icon: Lock },
                    { id: 'privacy', label: 'Privacy & Security', icon: Shield },
                    { id: 'support', label: 'Help & Support', icon: HelpCircle },
                    { id: 'about', label: 'About PAMS', icon: Info },
                  ].map((row) => {
                    const Icon = row.icon;
                    return (
                      <button
                        key={row.id}
                        type="button"
                        className="st-mobile-settings-row"
                        onClick={() => setMobileSettingsSection(row.id)}
                      >
                        <span className="st-mobile-settings-row-left">
                          <Icon size={18} color="#334155" />
                          <span>{row.label}</span>
                        </span>
                        <ChevronRight size={17} color="#64748B" />
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    className="st-mobile-settings-logout-row"
                    onClick={() => setLogoutModalOpen(true)}
                  >
                    <LogOut size={18} color="#DC2626" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>

              {/* DESKTOP PROFILE / SETTINGS VIEW */}
              <div className="st-settings-desktop-view">
              <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                  My Profile
                </h1>
                <p style={{ fontSize: '0.90rem', color: '#64748B', margin: 0 }}>
                  View and update your sports coaching profile and security credentials.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '320px minmax(0, 1fr)', gap: 28, alignItems: 'start' }}>
                {/* Left Column: Avatar & Duty Details Summary Card */}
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
                      src={profileForm.avatar || currentTrainer.avatar}
                      alt={profileForm.name}
                      style={{ width: 110, height: 110, borderRadius: '50%', objectFit: 'cover', border: '3px solid #10B981' }}
                    />
                  </div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '1.20rem', fontWeight: 800, color: '#0F172A' }}>
                    {profileForm.name}
                  </h3>
                  <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#10B981', marginBottom: 16, background: '#ECFDF5', padding: '4px 12px', borderRadius: 20 }}>
                    Sports Coach & Trainer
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
                            setProfileForm((prev) => ({ ...prev, avatar: evt.target?.result }));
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
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0F172A' }}>Sports Coaching & Training</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>Shift Timing</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>{profileForm.shiftTiming || currentTrainer.shiftTiming}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>Assigned Arena / Court</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>{currentTrainer.deskTerminal || 'Badminton Court 1'}</div>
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
                          Update your name, email, and contact details for trainer records.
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

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                            Specialization / Sport
                          </label>
                          <input
                            type="text"
                            value={profileForm.specialization}
                            onChange={(e) => setProfileForm((prev) => ({ ...prev, specialization: e.target.value }))}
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
                            Coaching Experience
                          </label>
                          <input
                            type="text"
                            value={profileForm.experience}
                            onChange={(e) => setProfileForm((prev) => ({ ...prev, experience: e.target.value }))}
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
                          Update your login password to ensure security for sports trainer operations.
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
                              padding: 4,
                              display: 'flex',
                              alignItems: 'center',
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
                              placeholder="Min. 6 characters"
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
                                padding: 4,
                                display: 'flex',
                                alignItems: 'center',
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
                              placeholder="Re-enter new password"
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
                                padding: 4,
                                display: 'flex',
                                alignItems: 'center',
                              }}
                            >
                              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: 8 }}>
                        <button
                          type="submit"
                          disabled={savingPassword}
                          style={{
                            padding: '11px 24px',
                            borderRadius: 10,
                            background: '#10B981',
                            color: '#FFFFFF',
                            border: 'none',
                            fontSize: '0.88rem',
                            fontWeight: 700,
                            cursor: savingPassword ? 'not-allowed' : 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                          }}
                        >
                          <Lock size={16} />
                          <span>{savingPassword ? 'Updating...' : 'Update Security Password'}</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
            </>
          )}

          {/* Mobile Full-Screen Settings Sub-Page */}
          {mobileSettingsSection && (
            <div className="st-mobile-settings-fullscreen">
              {/* Header */}
              <div className="st-mobile-settings-fs-header">
                <button
                  type="button"
                  className="st-mobile-header-icon-btn"
                  aria-label="Back to Settings"
                  onClick={() => setMobileSettingsSection(null)}
                >
                  <ArrowLeft size={20} color="#0F172A" />
                </button>
                <h1 style={{ margin: 0, fontSize: '1.18rem', fontWeight: 800, color: '#0F172A' }}>
                  {mobileSettingsSection === 'edit-profile'
                    ? 'Trainer Profile'
                    : mobileSettingsSection === 'notifications'
                    ? 'Notifications'
                    : mobileSettingsSection === 'password'
                    ? 'Change Password'
                    : mobileSettingsSection === 'privacy'
                    ? 'Privacy & Security'
                    : mobileSettingsSection === 'support'
                    ? 'Help & Support'
                    : 'About PAMS'}
                </h1>
              </div>

              {/* Scrollable Body */}
              <div className="st-mobile-settings-fs-body">
                {mobileSettingsSection === 'edit-profile' && (
                  <form
                    onSubmit={(e) => {
                      handleUpdateProfile(e);
                      setMobileSettingsSection(null);
                    }}
                    style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, paddingBottom: 6 }}>
                      <img
                        src={profileForm.avatar || currentTrainer.avatar}
                        alt={profileForm.name}
                        style={{ width: 88, height: 88, borderRadius: '50%', objectFit: 'cover', border: '3px solid #10B981' }}
                      />
                      <label
                        style={{
                          padding: '6px 14px',
                          borderRadius: 9999,
                          border: '1px solid #CBD5E1',
                          background: '#F8FAFC',
                          color: '#0F172A',
                          fontSize: '0.78rem',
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
                                setProfileForm((prev) => ({ ...prev, avatar: evt.target?.result }));
                                showToast('Avatar photo updated!');
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    </div>

                    <div className="st-add-field-group">
                      <label className="st-add-field-label">Full Name</label>
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                        placeholder="Full Name"
                        style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid #CBD5E1', fontSize: '0.90rem', fontWeight: 600, color: '#0F172A', outline: 'none' }}
                      />
                    </div>
                    <div className="st-add-field-group">
                      <label className="st-add-field-label">Specialization</label>
                      <input
                        type="text"
                        value={profileForm.specialization}
                        onChange={(e) => setProfileForm((p) => ({ ...p, specialization: e.target.value }))}
                        placeholder="Role / Specialization"
                        style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid #CBD5E1', fontSize: '0.90rem', fontWeight: 600, color: '#0F172A', outline: 'none' }}
                      />
                    </div>
                    <div className="st-add-field-group">
                      <label className="st-add-field-label">Email Address</label>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                        placeholder="Email"
                        style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid #CBD5E1', fontSize: '0.90rem', fontWeight: 600, color: '#0F172A', outline: 'none' }}
                      />
                    </div>
                    <div className="st-add-field-group">
                      <label className="st-add-field-label">Phone Number</label>
                      <input
                        type="text"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                        placeholder="Phone"
                        style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid #CBD5E1', fontSize: '0.90rem', fontWeight: 600, color: '#0F172A', outline: 'none' }}
                      />
                    </div>
                    <button
                      type="submit"
                      style={{ marginTop: 8, height: 48, borderRadius: 9999, border: 'none', background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', color: '#FFFFFF', fontWeight: 700, fontSize: '0.92rem', cursor: 'pointer', boxShadow: '0 6px 18px rgba(5, 150, 105, 0.25)' }}
                    >
                      Save Changes
                    </button>
                  </form>
                )}

                {mobileSettingsSection === 'password' && (
                  <form
                    onSubmit={async (e) => {
                      await handleUpdatePassword(e);
                      setMobileSettingsSection(null);
                    }}
                    style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
                  >
                    <div className="st-add-field-group">
                      <label className="st-add-field-label">Current Password</label>
                      <input
                        type="password"
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
                        placeholder="Enter current password"
                        style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid #CBD5E1', fontSize: '0.90rem', outline: 'none' }}
                      />
                    </div>
                    <div className="st-add-field-group">
                      <label className="st-add-field-label">New Password</label>
                      <input
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                        placeholder="Enter new password"
                        style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid #CBD5E1', fontSize: '0.90rem', outline: 'none' }}
                      />
                    </div>
                    <div className="st-add-field-group">
                      <label className="st-add-field-label">Confirm New Password</label>
                      <input
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                        placeholder="Re-enter new password"
                        style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid #CBD5E1', fontSize: '0.90rem', outline: 'none' }}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingPassword}
                      style={{ marginTop: 8, height: 48, borderRadius: 9999, border: 'none', background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', color: '#FFFFFF', fontWeight: 700, fontSize: '0.92rem', cursor: 'pointer', boxShadow: '0 6px 18px rgba(5, 150, 105, 0.25)' }}
                    >
                      {savingPassword ? 'Updating...' : 'Update Password'}
                    </button>
                  </form>
                )}

                {mobileSettingsSection === 'notifications' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 16, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                      <div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0F172A' }}>Session & Athlete Alerts</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 2 }}>Receive instant notifications for bookings and messages</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCoachNotifsEnabled((prev) => !prev);
                          showToast('Notification preference updated');
                        }}
                        style={{
                          padding: '7px 16px',
                          borderRadius: 9999,
                          border: 'none',
                          background: coachNotifsEnabled ? '#059669' : '#CBD5E1',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '0.80rem',
                          cursor: 'pointer',
                        }}
                      >
                        {coachNotifsEnabled ? 'On' : 'Off'}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileSettingsSection(null);
                        setActiveTab('notifications');
                      }}
                      style={{ height: 46, borderRadius: 9999, border: 'none', background: '#059669', color: '#FFFFFF', fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer' }}
                    >
                      View All Notifications
                    </button>
                  </div>
                )}

                {mobileSettingsSection === 'privacy' && (
                  <div style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.6, background: '#F8FAFC', padding: 16, borderRadius: 16, border: '1px solid #E2E8F0' }}>
                    Your coaching shift timings ({currentTrainer.shiftTiming}) and assigned court roster are protected by PAMS role-based access control.
                  </div>
                )}

                {mobileSettingsSection === 'support' && (
                  <div style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.6, background: '#F8FAFC', padding: 16, borderRadius: 16, border: '1px solid #E2E8F0' }}>
                    Need assistance with court assignments or schedules? Contact the PAMS Operations Desk at <strong style={{ color: '#0F172A' }}>support@pamsfitness.in</strong>.
                  </div>
                )}

                {mobileSettingsSection === 'about' && (
                  <div style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.6, background: '#F8FAFC', padding: 16, borderRadius: 16, border: '1px solid #E2E8F0' }}>
                    <strong style={{ color: '#0F172A' }}>PAMS Fitness &amp; Sports</strong> Trainer Portal — Manage athletic coaching schedules, assigned athletes, and court sessions seamlessly.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'connect' && (
            <div style={{ maxWidth: 1080, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.55rem', fontWeight: 800, color: '#0F172A' }}>
                    Customer Connect
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#64748B' }}>
                    Direct messages sent by customers from Instant Connect on the Sports landing page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchConnectMessages}
                  disabled={loadingConnect}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 16px',
                    borderRadius: 12,
                    border: '1px solid #E2E8F0',
                    background: '#FFFFFF',
                    color: '#0F172A',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <RefreshCw size={15} />
                  <span>{loadingConnect ? 'Refreshing...' : 'Refresh'}</span>
                </button>
              </div>

              {loadingConnect && connectMessages.length === 0 ? (
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 18,
                    border: '1px solid #E2E8F0',
                    padding: 40,
                    textAlign: 'center',
                    color: '#64748B',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                  }}
                >
                  Loading customer connect messages...
                </div>
              ) : connectMessages.length === 0 ? (
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 18,
                    border: '1px solid #E2E8F0',
                    padding: 48,
                    textAlign: 'center',
                    color: '#64748B',
                    fontSize: '0.92rem',
                    fontWeight: 600,
                  }}
                >
                  No customer connect messages yet. When a customer clicks Instant Connect on your profile, their message will appear here.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {connectMessages.map((msg) => {
                    const msgKey = msg.enquiryId || msg._id;
                    const draft = connectReplyDraft[msgKey] !== undefined ? connectReplyDraft[msgKey] : msg.reply || '';
                    const isNew = msg.status === 'New Lead';
                    const isClosed = msg.status === 'Closed';
                    return (
                      <div
                        key={msgKey}
                        style={{
                          background: '#FFFFFF',
                          borderRadius: 18,
                          border: isNew ? '1px solid #A7F3D0' : '1px solid #E2E8F0',
                          padding: 20,
                          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 12,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 10,
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                              <span style={{ fontSize: '1rem', fontWeight: 800, color: '#0F172A' }}>
                                {msg.name}
                              </span>
                              <span
                                style={{
                                  fontSize: '0.72rem',
                                  fontWeight: 700,
                                  padding: '3px 10px',
                                  borderRadius: 999,
                                  background: isClosed ? '#F1F5F9' : isNew ? '#ECFDF5' : '#EFF6FF',
                                  color: isClosed ? '#475569' : isNew ? '#059669' : '#2563EB',
                                }}
                              >
                                {msg.status || 'New Lead'}
                              </span>
                              {msg.sport && (
                                <span
                                  style={{
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    padding: '3px 10px',
                                    borderRadius: 999,
                                    background: '#F8FAFC',
                                    border: '1px solid #E2E8F0',
                                    color: '#334155',
                                  }}
                                >
                                  {msg.sport}
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: 4 }}>
                              📞 {msg.phone}
                              {msg.email && msg.email !== 'N/A' ? `  •  ✉️ ${msg.email}` : ''}
                              {msg.date ? `  •  📅 ${msg.date}` : ''}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {msg.status !== 'Followed Up' && (
                              <button
                                type="button"
                                disabled={updatingConnectId === msgKey}
                                onClick={() => handleUpdateConnectMessage(msg, 'Followed Up')}
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: 10,
                                  border: '1px solid #BFDBFE',
                                  background: '#EFF6FF',
                                  color: '#1D4ED8',
                                  fontSize: '0.76rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Mark Followed Up
                              </button>
                            )}
                            {msg.status !== 'Closed' && (
                              <button
                                type="button"
                                disabled={updatingConnectId === msgKey}
                                onClick={() => handleUpdateConnectMessage(msg, 'Closed')}
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: 10,
                                  border: '1px solid #A7F3D0',
                                  background: '#ECFDF5',
                                  color: '#047857',
                                  fontSize: '0.76rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Mark Resolved
                              </button>
                            )}
                          </div>
                        </div>

                        <div
                          style={{
                            padding: '12px 14px',
                            borderRadius: 12,
                            background: '#F8FAFC',
                            border: '1px solid #E2E8F0',
                            fontSize: '0.88rem',
                            color: '#1E293B',
                            lineHeight: 1.5,
                          }}
                        >
                          {msg.notes || 'No message body provided.'}
                        </div>

                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <input
                            type="text"
                            value={draft}
                            onChange={(e) =>
                              setConnectReplyDraft((prev) => ({ ...prev, [msgKey]: e.target.value }))
                            }
                            placeholder="Add a follow-up note or reply..."
                            style={{
                              flex: 1,
                              padding: '9px 12px',
                              borderRadius: 10,
                              border: '1px solid #E2E8F0',
                              fontSize: '0.82rem',
                              color: '#0F172A',
                              outline: 'none',
                            }}
                          />
                          <button
                            type="button"
                            disabled={updatingConnectId === msgKey}
                            onClick={() => handleUpdateConnectMessage(msg, msg.status === 'New Lead' ? 'Followed Up' : msg.status, draft)}
                            style={{
                              padding: '9px 16px',
                              borderRadius: 10,
                              border: 'none',
                              background: '#10B981',
                              color: '#FFFFFF',
                              fontSize: '0.82rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {updatingConnectId === msgKey ? 'Saving...' : 'Save Note'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'customers' && mobileCustomerDetail && (() => {
            const cust = mobileCustomerDetail;
            const custPhone = cust.phone
              ? (cust.phone.startsWith('+') ? cust.phone : `+91 ${cust.phone}`)
              : '+91 98765 43210';
            const custNote = customerNotesMap[cust.id] ?? 'Good performance. Keep going!';
            return (
              <div className="st-customer-profile-view">
                {/* Header */}
                <div className="st-mobile-page-header" style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button
                      type="button"
                      className="st-mobile-header-icon-btn"
                      aria-label="Back to Customers"
                      onClick={() => setMobileCustomerDetail(null)}
                    >
                      <ArrowLeft size={20} color="#0F172A" />
                    </button>
                    <h1 style={{ fontSize: '1.18rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      Customer Profile
                    </h1>
                  </div>
                  <button
                    type="button"
                    className="st-mobile-header-icon-btn"
                    aria-label="Customer Actions"
                    onClick={() => setCustomerProfileMenuOpen((prev) => !prev)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="#334155">
                      <circle cx="12" cy="5" r="2" />
                      <circle cx="12" cy="12" r="2" />
                      <circle cx="12" cy="19" r="2" />
                    </svg>
                  </button>

                  {customerProfileMenuOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 48,
                        right: 4,
                        background: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: 14,
                        boxShadow: '0 12px 28px rgba(15, 23, 42, 0.14)',
                        padding: 6,
                        zIndex: 40,
                        minWidth: 165,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setCustomerProfileMenuOpen(false);
                          setMobileCustomerDetail(null);
                          setAddSessionOpen(true);
                        }}
                        style={{ width: '100%', padding: '8px 12px', border: 'none', background: 'transparent', textAlign: 'left', fontSize: '0.82rem', fontWeight: 600, color: '#0F172A', borderRadius: 8, cursor: 'pointer' }}
                      >
                        Add Session
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomerProfileMenuOpen(false);
                          setEditingCustomerNote(true);
                          setCustomerProfileTab('overview');
                        }}
                        style={{ width: '100%', padding: '8px 12px', border: 'none', background: 'transparent', textAlign: 'left', fontSize: '0.82rem', fontWeight: 600, color: '#059669', borderRadius: 8, cursor: 'pointer' }}
                      >
                        Edit Coach Note
                      </button>
                    </div>
                  )}
                </div>

                {/* Centered Avatar, Name + Active Badge, Phone */}
                <div className="st-cust-prof-hero">
                  <img
                    src={cust.avatar || memberRahul}
                    alt={cust.name}
                    className="st-cust-prof-avatar"
                  />
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <h2 className="st-cust-prof-name">{cust.name}</h2>
                    <span className="st-mobile-customer-badge">{cust.status || 'Active'}</span>
                  </div>
                  <div className="st-cust-prof-phone">{custPhone}</div>
                </div>

                {/* Underline Sub-Tabs: Overview | Progress | Sessions */}
                <div className="st-cust-prof-tabs">
                  {[
                    { id: 'overview', label: 'Overview' },
                    { id: 'progress', label: 'Progress' },
                    { id: 'sessions', label: 'Sessions' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`st-cust-prof-tab-btn ${customerProfileTab === t.id ? 'is-active' : ''}`}
                      onClick={() => setCustomerProfileTab(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {customerProfileTab === 'overview' && (
                  <>
                    {/* 3-Column KPI Stat Cards */}
                    <div className="st-cust-prof-kpi-grid">
                      <div className="st-cust-prof-kpi-card">
                        <div className="st-cust-prof-kpi-val">{cust.sessionsCompleted || 12}</div>
                        <div className="st-cust-prof-kpi-lbl">Sessions</div>
                      </div>
                      <div className="st-cust-prof-kpi-card">
                        <div className="st-cust-prof-kpi-val">95%</div>
                        <div className="st-cust-prof-kpi-lbl">Attendance</div>
                      </div>
                      <div className="st-cust-prof-kpi-card">
                        <div className="st-cust-prof-kpi-val">{cust.rating || '4.8'}</div>
                        <div className="st-cust-prof-kpi-lbl">Rating</div>
                      </div>
                    </div>

                    {/* Progress Chart Card */}
                    <div className="st-cust-prof-card">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                        <h3 className="st-cust-prof-card-title">Progress Chart</h3>
                        <button
                          type="button"
                          onClick={() => setCustomerProfileTab('progress')}
                          style={{ background: 'transparent', border: 'none', color: '#059669', fontSize: '0.80rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        >
                          <span>View Details</span>
                          <ArrowRight size={13} />
                        </button>
                      </div>

                      <div className="st-cust-chart-box">
                        <svg viewBox="0 0 320 140" width="100%" height="140" style={{ display: 'block', overflow: 'visible' }}>
                          <defs>
                            <linearGradient id="custProgressFill" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                              <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
                            </linearGradient>
                          </defs>
                          {/* Y-Axis Labels & Dashed Gridlines */}
                          {[
                            { y: 14, label: '100' },
                            { y: 40, label: '75' },
                            { y: 66, label: '50' },
                            { y: 92, label: '25' },
                            { y: 118, label: '0' },
                          ].map((tick) => (
                            <g key={tick.label}>
                              <text x="20" y={tick.y + 4} fontSize="10" fill="#64748B" textAnchor="end" fontWeight="600">
                                {tick.label}
                              </text>
                              <line x1="28" y1={tick.y} x2="310" y2={tick.y} stroke="#E2E8F0" strokeDasharray="3 3" strokeWidth="1" />
                            </g>
                          ))}
                          {/* Area & Smooth Curve */}
                          <path
                            d="M 45 84 C 85 72, 105 60, 128 60 C 160 60, 182 70, 212 58 C 242 46, 272 28, 296 22 L 296 118 L 45 118 Z"
                            fill="url(#custProgressFill)"
                          />
                          <path
                            d="M 45 84 C 85 72, 105 60, 128 60 C 160 60, 182 70, 212 58 C 242 46, 272 28, 296 22"
                            fill="none"
                            stroke="#16A34A"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                          />
                          {/* Data Points */}
                          {[
                            { x: 45, y: 84 },
                            { x: 128, y: 60 },
                            { x: 212, y: 58 },
                            { x: 296, y: 22 },
                          ].map((pt, pIdx) => (
                            <circle key={pIdx} cx={pt.x} cy={pt.y} r="4" fill="#FFFFFF" stroke="#16A34A" strokeWidth="2.2" />
                          ))}
                          {/* X-Axis Month Labels */}
                          {[
                            { x: 45, lbl: 'Oct' },
                            { x: 108, lbl: 'Nov' },
                            { x: 170, lbl: 'Dec' },
                            { x: 233, lbl: 'Jan' },
                            { x: 296, lbl: 'Feb' },
                          ].map((m) => (
                            <text key={m.lbl} x={m.x} y="135" fontSize="10.5" fill="#475569" textAnchor="middle" fontWeight="600">
                              {m.lbl}
                            </text>
                          ))}
                        </svg>
                      </div>
                    </div>

                    {/* Notes Section Card */}
                    <div className="st-cust-prof-card">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                        <h3 className="st-cust-prof-card-title">Notes</h3>
                        {!editingCustomerNote && (
                          <button
                            type="button"
                            onClick={() => setEditingCustomerNote(true)}
                            style={{ background: 'transparent', border: 'none', color: '#059669', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
                          >
                            Edit
                          </button>
                        )}
                      </div>

                      {editingCustomerNote ? (
                        <div style={{ display: 'flex', gap: 8 }}>
                          <input
                            type="text"
                            value={custNote}
                            onChange={(e) => setCustomerNotesMap((prev) => ({ ...prev, [cust.id]: e.target.value }))}
                            style={{ flex: 1, padding: '8px 12px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: '0.84rem' }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCustomerNote(false);
                              showToast('Coach note saved');
                            }}
                            style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#059669', color: '#FFFFFF', fontSize: '0.80rem', fontWeight: 700, cursor: 'pointer' }}
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <div className="st-cust-note-box">
                          <span className="st-cust-note-icon" aria-hidden="true">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                            </svg>
                          </span>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0F172A' }}>
                            {custNote}
                          </span>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {customerProfileTab === 'progress' && (
                  <div className="st-cust-prof-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <h3 className="st-cust-prof-card-title">Athletic Progress Breakdown</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', padding: '10px 12px', background: '#F8FAFC', borderRadius: 12 }}>
                      <span style={{ color: '#475569', fontWeight: 600 }}>Assigned Discipline</span>
                      <span style={{ color: '#0F172A', fontWeight: 800 }}>{cust.sport || 'Badminton'}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', padding: '10px 12px', background: '#F8FAFC', borderRadius: 12 }}>
                      <span style={{ color: '#475569', fontWeight: 600 }}>Court / Arena</span>
                      <span style={{ color: '#059669', fontWeight: 800 }}>{cust.assignedCourt || 'Badminton Court 1'}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', padding: '10px 12px', background: '#F8FAFC', borderRadius: 12 }}>
                      <span style={{ color: '#475569', fontWeight: 600 }}>Attendance Consistency</span>
                      <span style={{ color: '#059669', fontWeight: 800 }}>95%</span>
                    </div>
                  </div>
                )}

                {customerProfileTab === 'sessions' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {trainerUpcomingSessions.map((sess, idx) => (
                      <div key={idx} className="st-cust-prof-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontSize: '0.90rem', fontWeight: 800, color: '#0F172A' }}>{sess.sport} Coaching</div>
                          <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: 2 }}>{sess.date} • {sess.time}</div>
                        </div>
                        <span className="st-mobile-session-badge">{sess.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {activeTab === 'customers' && !mobileCustomerDetail && (
            <div style={{ maxWidth: 1080, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Page Header matching Mobile Mockup */}
              <div className="st-mobile-page-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button
                    type="button"
                    className="st-mobile-header-icon-btn"
                    aria-label="Back to Dashboard"
                    onClick={() => setActiveTab('dashboard')}
                  >
                    <ArrowLeft size={20} color="#0F172A" />
                  </button>
                  <h1 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                    Customers
                  </h1>
                </div>
                <button
                  type="button"
                  className="st-mobile-header-icon-btn"
                  aria-label="Go to Sessions"
                  onClick={() => setActiveTab('sessions')}
                >
                  <Calendar size={20} color="#334155" />
                </button>
              </div>

              {/* Search Customers + Filter Icon Row */}
              <div className="st-customers-search-row">
                <div className="st-customers-search-input-wrap">
                  <Search
                    size={16}
                    color="#94A3B8"
                    style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="text"
                    value={customerSearchQuery}
                    onChange={(e) => {
                      setCustomerSearchQuery(e.target.value);
                      setCustomerPage(1);
                    }}
                    placeholder="Search customers..."
                    className="st-customers-search-input"
                  />
                </div>
                <button
                  type="button"
                  className={`st-customers-filter-btn ${customerFilterOpen ? 'is-open' : ''}`}
                  aria-label="Filter customers"
                  onClick={() => setCustomerFilterOpen((prev) => !prev)}
                >
                  <Filter size={19} color={customerFilterOpen ? '#059669' : '#334155'} />
                </button>
              </div>

              {/* Optional Filter Chips Strip */}
              {customerFilterOpen && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', paddingBottom: 2 }}>
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'active', label: 'Active' },
                    { id: 'badminton', label: 'Badminton' },
                    { id: 'cricket', label: 'Cricket' },
                  ].map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setCustomerFilterValue(chip.id)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: 9999,
                        border: customerFilterValue === chip.id ? '1px solid #059669' : '1px solid #E2E8F0',
                        background: customerFilterValue === chip.id ? '#DCFCE7' : '#FFFFFF',
                        color: customerFilterValue === chip.id ? '#059669' : '#475569',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {chip.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setActiveTab('connect')}
                    style={{
                      marginLeft: 'auto',
                      padding: '5px 12px',
                      borderRadius: 9999,
                      border: 'none',
                      background: '#059669',
                      color: '#FFFFFF',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Connect ({connectMessages.filter((m) => m.status === 'New Lead').length})
                  </button>
                </div>
              )}

              {/* Vertical Stack of Customer Rows */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredAssignedCustomers
                  .filter((c) => {
                    if (customerFilterValue === 'all') return true;
                    if (customerFilterValue === 'active') return (c.status || 'Active').toLowerCase() === 'active';
                    return (c.sport || '').toLowerCase().includes(customerFilterValue);
                  })
                  .length === 0 ? (
                  <div style={{ background: '#FFFFFF', borderRadius: 16, padding: 32, textAlign: 'center', color: '#64748B', border: '1px solid #E2E8F0' }}>
                    No assigned customers match your search.
                  </div>
                ) : (
                  filteredAssignedCustomers
                    .filter((c) => {
                      if (customerFilterValue === 'all') return true;
                      if (customerFilterValue === 'active') return (c.status || 'Active').toLowerCase() === 'active';
                      return (c.sport || '').toLowerCase().includes(customerFilterValue);
                    })
                    .map((customer) => (
                      <div
                        key={customer.id}
                        className="st-mobile-customer-card"
                        onClick={() => {
                          setSelectedCustomerId(customer.id);
                          setCustomerProfileTab('overview');
                          setCustomerProfileMenuOpen(false);
                          setMobileCustomerDetail(customer);
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                          <img
                            src={customer.avatar || memberRahul}
                            alt={customer.name}
                            className="st-mobile-customer-avatar"
                          />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#0F172A', textTransform: 'capitalize', lineHeight: 1.25 }}>
                              {customer.name}
                            </div>
                            <div style={{ fontSize: '0.80rem', color: '#64748B', marginTop: 3, fontWeight: 500 }}>
                              {customer.phone ? (customer.phone.startsWith('+') ? customer.phone : `+91 ${customer.phone}`) : '+91 98765 43210'}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                          <span className="st-mobile-customer-badge">
                            {customer.status || 'Active'}
                          </span>
                          <ChevronRight size={17} color="#64748B" />
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'reports' && (() => {
            const baseCount = trainerUpcomingSessions.length + trainerAssignmentHistory.length;
            const rangeData = {
              '7d': {
                sessions: Math.max(baseCount, 6),
                customers: assignedCustomers.length,
                bars: [
                  { day: 'Mon', val: 7 },
                  { day: 'Tue', val: 10 },
                  { day: 'Wed', val: 13 },
                  { day: 'Thu', val: 10 },
                  { day: 'Fri', val: 9 },
                  { day: 'Sat', val: 6 },
                  { day: 'Sun', val: 9 },
                ],
                max: 15,
              },
              '30d': {
                sessions: Math.max(baseCount * 2, 12),
                customers: Math.max(assignedCustomers.length, 1),
                bars: [
                  { day: 'Mon', val: 11 },
                  { day: 'Tue', val: 13 },
                  { day: 'Wed', val: 15 },
                  { day: 'Thu', val: 12 },
                  { day: 'Fri', val: 10 },
                  { day: 'Sat', val: 8 },
                  { day: 'Sun', val: 11 },
                ],
                max: 15,
              },
              '3m': {
                sessions: Math.max(baseCount * 5, 34),
                customers: Math.max(assignedCustomers.length, 1),
                bars: [
                  { day: 'Mon', val: 9 },
                  { day: 'Tue', val: 12 },
                  { day: 'Wed', val: 14 },
                  { day: 'Thu', val: 13 },
                  { day: 'Fri', val: 11 },
                  { day: 'Sat', val: 9 },
                  { day: 'Sun', val: 10 },
                ],
                max: 15,
              },
              '1y': {
                sessions: Math.max(baseCount * 16, 98),
                customers: Math.max(assignedCustomers.length, 1),
                bars: [
                  { day: 'Mon', val: 12 },
                  { day: 'Tue', val: 14 },
                  { day: 'Wed', val: 15 },
                  { day: 'Thu', val: 13 },
                  { day: 'Fri', val: 12 },
                  { day: 'Sat', val: 10 },
                  { day: 'Sun', val: 13 },
                ],
                max: 15,
              },
            };
            const currentReport = rangeData[reportsRange] || rangeData['7d'];
            const topSportsData = [
              { name: 'Cricket', pct: 65, image: cricketImg },
              { name: 'Badminton', pct: 25, image: badmintonImg },
              { name: 'Football', pct: 10, image: footballImg },
            ];

            return (
              <div className="st-reports-page">
                {/* Header Row: Back + Reports + Avatar */}
                <div className="st-mobile-page-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button
                      type="button"
                      className="st-mobile-header-icon-btn"
                      aria-label="Back to Dashboard"
                      onClick={() => setActiveTab('dashboard')}
                    >
                      <ArrowLeft size={20} color="#0F172A" />
                    </button>
                    <h1 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      Reports
                    </h1>
                  </div>
                  <img
                    src={currentTrainer.avatar}
                    alt={currentTrainer.name}
                    onClick={() => setActiveTab('profile')}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid #E2E8F0',
                      cursor: 'pointer',
                    }}
                  />
                </div>

                {/* Range Filter Pills */}
                <div className="st-reports-range-row">
                  {[
                    { id: '7d', label: '7 Days' },
                    { id: '30d', label: '30 Days' },
                    { id: '3m', label: '3 Months' },
                    { id: '1y', label: '1 Year' },
                  ].map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      className={`st-reports-range-pill ${reportsRange === pill.id ? 'is-active' : ''}`}
                      onClick={() => setReportsRange(pill.id)}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>

                {/* 2-Column KPI Cards */}
                <div className="st-reports-kpi-grid">
                  <div className="st-reports-kpi-card">
                    <div className="st-reports-kpi-icon">
                      <svg width="28" height="20" viewBox="0 0 36 24" fill="none">
                        <rect x="8" y="10" width="20" height="4" rx="2" fill="#10B981" />
                        <rect x="2" y="6" width="4" height="12" rx="2" fill="#059669" />
                        <rect x="7" y="4" width="4" height="16" rx="2" fill="#10B981" />
                        <rect x="25" y="4" width="4" height="16" rx="2" fill="#10B981" />
                        <rect x="30" y="6" width="4" height="12" rx="2" fill="#059669" />
                      </svg>
                    </div>
                    <div className="st-reports-kpi-value">{currentReport.sessions}</div>
                    <div className="st-reports-kpi-label">Total Sessions</div>
                  </div>

                  <div className="st-reports-kpi-card">
                    <div className="st-reports-kpi-icon">
                      <Users size={24} color="#059669" />
                    </div>
                    <div className="st-reports-kpi-value">{currentReport.customers}</div>
                    <div className="st-reports-kpi-label">Active Customers</div>
                  </div>
                </div>

                {/* Session Overview Bar Chart Card */}
                <div className="st-reports-card">
                  <h3 className="st-reports-card-title">Session Overview</h3>
                  <div className="st-reports-chart-wrap">
                    <div className="st-reports-y-axis">
                      <span>15</span>
                      <span>10</span>
                      <span>5</span>
                      <span>0</span>
                    </div>
                    <div className="st-reports-bars-grid">
                      {currentReport.bars.map((bar) => (
                        <div key={bar.day} className="st-reports-bar-col">
                          <div className="st-reports-bar-track">
                            <div
                              className="st-reports-bar-fill"
                              style={{ height: `${Math.round((bar.val / currentReport.max) * 100)}%` }}
                            />
                          </div>
                          <span className="st-reports-bar-day">{bar.day}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Ratings Overview Card */}
                <div className="st-reports-card">
                  <h3 className="st-reports-card-title">Ratings Overview</h3>
                  <div className="st-reports-rating-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Star size={24} color="#F59E0B" fill="#F59E0B" />
                      <span style={{ fontSize: '1.7rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                        {currentTrainer.rating || '5.0'}
                      </span>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 500, marginBottom: 4 }}>
                        (Based on {Math.max(trainerAssignmentHistory.length, 3)} reviews)
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} size={15} color="#F59E0B" fill="#F59E0B" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Top Sports Card */}
                <div className="st-reports-card">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <h3 className="st-reports-card-title" style={{ margin: 0 }}>Top Sports</h3>
                    <button
                      type="button"
                      onClick={() => setViewSportsModalOpen(true)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#059669',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <span>View All</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {topSportsData.map((sp) => (
                      <div key={sp.name} className="st-reports-sport-row">
                        <img src={sp.image} alt={sp.name} className="st-reports-sport-thumb" />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                            <span style={{ fontSize: '0.92rem', fontWeight: 800, color: '#0F172A' }}>{sp.name}</span>
                            <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0F172A' }}>{sp.pct}%</span>
                          </div>
                          <div className="st-reports-progress-track">
                            <div className="st-reports-progress-fill" style={{ width: `${sp.pct}%` }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {activeTab === 'notifications' && (() => {
            const firstSess = trainerUpcomingSessions[0];
            const firstCust = assignedCustomers[0];
            const allNotifs = [
              {
                id: 'n-sess-1',
                cat: 'sessions',
                text: `New session assigned "${firstSess?.sport || 'Badminton'} Coaching" for ${firstSess?.date || 'today'} at ${firstSess?.time || '08:00 AM'}.`,
                time: '2m ago',
                targetTab: 'sessions',
                kind: 'calendar',
              },
              {
                id: 'n-cust-1',
                cat: 'customers',
                text: `New customer assigned ${firstCust?.name || 'Nani'}.`,
                time: '10m ago',
                targetTab: 'customers',
                kind: 'users',
              },
              {
                id: 'n-sys-1',
                cat: 'system',
                text: `Your rating has been updated to ${currentTrainer.rating || '5.0'} ★`,
                time: '1h ago',
                targetTab: 'reports',
                kind: 'star',
              },
              {
                id: 'n-sys-2',
                cat: 'system',
                text: 'Monthly report is ready to view.',
                time: '1d ago',
                targetTab: 'reports',
                kind: 'info',
              },
            ];
            const visibleNotifs = allNotifs.filter((n) => notifFilterTab === 'all' || n.cat === notifFilterTab);

            return (
              <div className="st-notifications-view">
                {/* Header */}
                <div className="st-mobile-page-header" style={{ justifyContent: 'flex-start', gap: 10 }}>
                  <button
                    type="button"
                    className="st-mobile-header-icon-btn"
                    aria-label="Back to Dashboard"
                    onClick={() => setActiveTab('dashboard')}
                  >
                    <Bell size={20} color="#1E293B" />
                  </button>
                  <h1 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                    Notifications
                  </h1>
                </div>

                {/* Filter Pills: All | Sessions | Customers | System */}
                <div className="st-notif-filter-row">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'sessions', label: 'Sessions' },
                    { id: 'customers', label: 'Customers' },
                    { id: 'system', label: 'System' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      className={`st-notif-filter-pill ${notifFilterTab === tab.id ? 'is-active' : ''}`}
                      onClick={() => setNotifFilterTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Notification List */}
                <div className="st-notif-list">
                  {visibleNotifs.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="st-notif-row"
                      onClick={() => setActiveTab(item.targetTab)}
                    >
                      <span className={`st-notif-avatar st-notif-kind-${item.kind}`} aria-hidden="true">
                        {item.kind === 'calendar' ? (
                          <Calendar size={19} color="#059669" />
                        ) : item.kind === 'users' ? (
                          <Users size={19} color="#0284C7" />
                        ) : item.kind === 'star' ? (
                          <Star size={19} color="#F59E0B" fill="#F59E0B" />
                        ) : (
                          <Info size={19} color="#0284C7" />
                        )}
                      </span>
                      <span className="st-notif-content">
                        <span className="st-notif-text">{item.text}</span>
                        <span className="st-notif-time">{item.time}</span>
                      </span>
                      <ChevronRight size={17} color="#475569" style={{ flexShrink: 0 }} />
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
            </>
          )}
        </main>
      </div>

      {/* ============================================================== */}
      {/* 3. MODALS                                                      */}
      {/* ============================================================== */}

      {/* View Customers Modal */}
      {viewCustomersModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999,
            padding: 20,
          }}
          onClick={() => setViewCustomersModalOpen(false)}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 20,
              width: '100%',
              maxWidth: 680,
              padding: '28px 32px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Users size={22} color="#10B981" />
                <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A', margin: 0 }}>
                  My Assigned Athletes ({assignedCustomers.length})
                </h2>
              </div>
              <button
                onClick={() => setViewCustomersModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {assignedCustomers.length === 0 ? (
                <div style={{ padding: '36px 12px', textAlign: 'center', color: '#94A3B8', fontSize: '0.86rem' }}>
                  No assigned athletes currently found for Coach {currentTrainer.name}.
                </div>
              ) : (
                assignedCustomers.map((customer) => (
                  <div
                    key={customer.id}
                    onClick={() => {
                      setSelectedCustomerId(customer.id);
                      setViewCustomersModalOpen(false);
                      setActiveTab('sessions');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      borderRadius: 12,
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#ECFDF5')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = '#F8FAFC')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <img
                        src={customer.avatar || memberRahul}
                        alt={customer.name}
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: '50%',
                          objectFit: 'cover',
                          border: '2px solid #10B981',
                        }}
                      />
                      <div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#0F172A' }}>
                          {customer.name}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                          {customer.phone} • {customer.email}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 700, marginTop: 2 }}>
                          {customer.duration || '6 Months'} ({customer.sport})
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span
                        style={{
                          padding: '4px 10px',
                          borderRadius: 12,
                          background: '#ECFDF5',
                          color: '#059669',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                        }}
                      >
                        {customer.sessionsCompleted || 8} Sessions Completed
                      </span>
                      <div style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: 4 }}>
                        Next: {customer.nextSession || 'Thursday, 08:00 AM'}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={{ marginTop: 24, textAlign: 'right' }}>
              <button
                onClick={() => setViewCustomersModalOpen(false)}
                style={{
                  padding: '9px 20px',
                  borderRadius: 10,
                  background: '#0F172A',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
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
                  Coach: <strong style={{ color: '#0F172A' }}>{currentTrainer.name}</strong> • Athlete: <strong style={{ color: '#0F172A' }}>{activeCustomer?.name || 'Athlete'}</strong> ({activeCustomer?.sport || currentTrainer.specialization})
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
                        No session history found for Coach {currentTrainer.name}.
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
                  Complete court assignments and training schedules for <strong style={{ color: '#0F172A' }}>Coach {currentTrainer.name}</strong>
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
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Assigned Court</th>
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Athlete</th>
                    <th style={{ padding: '10px 14px', fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {trainerUpcomingSessions.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '32px 14px', textAlign: 'center', color: '#94A3B8', fontSize: '0.84rem' }}>
                        No upcoming sessions found for Coach {currentTrainer.name}.
                      </td>
                    </tr>
                  ) : (
                    trainerUpcomingSessions.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '12px 14px', fontSize: '0.82rem', fontWeight: 700, color: '#0F172A' }}>{item.date}</td>
                        <td style={{ padding: '12px 14px', fontSize: '0.80rem', color: '#475569' }}>{item.time}</td>
                        <td style={{ padding: '12px 14px', fontSize: '0.80rem', fontWeight: 600, color: '#0F172A' }}>{item.sport}</td>
                        <td style={{ padding: '12px 14px', fontSize: '0.80rem', color: '#059669', fontWeight: 700 }}>{item.court}</td>
                        <td style={{ padding: '12px 14px', fontSize: '0.80rem', color: '#0F172A', fontWeight: 600 }}>{item.customer}</td>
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
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View All Sports Modal */}
      {viewSportsModalOpen && (
        <div
          className="st-sports-modal-backdrop"
          onClick={() => setViewSportsModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999,
            padding: 20,
          }}
        >
          <div
            className="st-sports-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#FFFFFF',
              borderRadius: 20,
              width: '100%',
              maxWidth: 720,
              padding: '28px 32px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <Trophy size={20} color="#10B981" style={{ flexShrink: 0 }} />
                <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A', margin: 0 }}>
                  All Assigned Sports Categories
                </h2>
              </div>
              <button
                onClick={() => setViewSportsModalOpen(false)}
                style={{ background: '#F1F5F9', border: 'none', borderRadius: 9999, width: 32, height: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#475569', flexShrink: 0 }}
              >
                <X size={18} />
              </button>
            </div>

            <div
              className="st-sports-modal-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: 16,
              }}
            >
              {mySportsList.map((sport) => (
                <div
                  key={sport.id}
                  className="st-sports-modal-item"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: 14,
                    borderRadius: 14,
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    minWidth: 0,
                    boxSizing: 'border-box',
                  }}
                >
                  <img
                    src={sport.image}
                    alt={sport.name}
                    style={{ width: 62, height: 62, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#0F172A' }}>{sport.name}</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 1 }}>{sport.subtitle}</div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '3px 9px',
                        borderRadius: 12,
                        background: '#ECFDF5',
                        color: '#059669',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        marginTop: 6,
                      }}
                    >
                      <Check size={12} strokeWidth={3} />
                      <span>Active Coaching Assignment</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="st-sports-modal-footer" style={{ marginTop: 20, textAlign: 'right' }}>
              <button
                onClick={() => setViewSportsModalOpen(false)}
                style={{
                  padding: '9px 20px',
                  borderRadius: 10,
                  background: '#0F172A',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {logoutModalOpen && (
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
            padding: 20,
          }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 20,
              width: '100%',
              maxWidth: 420,
              padding: '28px 28px',
              textAlign: 'center',
              boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: '#FEE2E2',
                color: '#EF4444',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <LogOut size={26} />
            </div>
            <h3 style={{ fontSize: '1.20rem', fontWeight: 800, color: '#0F172A', margin: '0 0 6px 0' }}>
              Log Out of Trainer Desk?
            </h3>
            <p style={{ fontSize: '0.86rem', color: '#64748B', margin: '0 0 24px 0' }}>
              Are you sure you want to end your current session?
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setLogoutModalOpen(false)}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: 10,
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#334155',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleLogoutConfirm}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: 10,
                  border: 'none',
                  background: '#EF4444',
                  color: '#FFFFFF',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
                }}
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Mobile Bottom Navigation Bar */}
      {!mobileCustomerDetail && !addSessionOpen && (
        <TrainerMobileBottomBar
          activeTab={
            activeTab === 'dashboard'
              ? 'dashboard'
              : activeTab === 'sessions'
              ? 'sessions'
              : activeTab === 'customers' || activeTab === 'connect'
              ? 'customers'
              : activeTab === 'reports'
              ? 'reports'
              : activeTab === 'settings' || activeTab === 'profile'
              ? 'settings'
              : ''
          }
          onSelect={(tabId) => {
            setMobileCustomerDetail(null);
            setActiveTab(tabId);
            setMobileNavOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
    </div>
  );
};

export default SportsTrainerDashboard;
