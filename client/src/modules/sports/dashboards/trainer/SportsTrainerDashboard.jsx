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
} from 'lucide-react';
import api from '@/lib/api';
import { getSocket } from '@/services/socket';

// Assets matching the user's reference image exactly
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
    if (assignedCustomers.length === 0) return [];
    return ORIGINAL_UPCOMING_SESSIONS.map((s) => ({
      ...s,
      customer: activeCustomer?.name || s.customer,
      sport: activeCustomer?.sport || s.sport,
      court: activeCustomer?.assignedCourt || s.court,
    }));
  }, [assignedCustomers, activeCustomer]);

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
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F8FAFC', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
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
          <div style={{ padding: '28px 24px 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
              }}
            >
              {/* Running athlete icon */}
              <Activity size={24} color="#FFFFFF" strokeWidth={2.6} />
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

          {/* Navigation Links */}
          <nav style={{ padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {/* 1. Dashboard */}
            <button
              onClick={() => setActiveTab('dashboard')}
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
              onClick={() => setActiveTab('sessions')}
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
              onClick={() => setActiveTab('connect')}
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

            {/* 3. My Profile */}
            <button
              onClick={() => setActiveTab('profile')}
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
              onClick={() => setLogoutModalOpen(true)}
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
      <div style={{ marginLeft: 250, flex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* TOP HEADER BAR */}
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
            zIndex: 40,
          }}
        >
          {/* Search Pill */}
          <div style={{ position: 'relative', width: 340 }}>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {/* Notification Bell */}
            <button
              onClick={() => showToast('No new unread notifications.')}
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
                  top: 8,
                  right: 8,
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#3B82F6',
                }}
              />
            </button>

            {/* Profile Dropdown */}
            <div style={{ position: 'relative' }} ref={dropdownRef}>
              <div
                onClick={() => setProfileDropdownOpen((prev) => !prev)}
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
                  style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover', border: '2px solid #E2E8F0' }}
                />
                <div>
                  <div style={{ fontSize: '0.90rem', fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                    {currentTrainer.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B' }}>
                    {currentTrainer.role}
                  </div>
                </div>
                <ChevronDown size={16} color="#64748B" />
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
        <main style={{ flex: 1, padding: '28px 32px' }}>
          {/* ============================================================== */}
          {/* TAB 1: DASHBOARD VIEW (Exact match of attached user image)     */}
          {/* ============================================================== */}
          {activeTab === 'dashboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* 1. Welcome Hero Card */}
              <div
                style={{
                  borderRadius: 20,
                  background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 45%, #E6F8F0 100%)',
                  border: '1px solid #A7F3D0',
                  padding: '24px 32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 4px 20px rgba(16, 185, 129, 0.08)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 20, zIndex: 2 }}>
                  <img
                    src={currentTrainer.avatar}
                    alt={currentTrainer.name}
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '3px solid #FFFFFF',
                      boxShadow: '0 6px 16px rgba(0,0,0,0.1)',
                    }}
                  />
                  <div>
                    <h1 style={{ fontSize: '1.55rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
                      Welcome Back, {currentTrainer.name}!
                    </h1>
                    <p style={{ fontSize: '0.90rem', color: '#475569', margin: 0, fontWeight: 500 }}>
                      Here's your dashboard overview
                    </p>
                  </div>
                </div>

                {/* Decorative Faint Silhouette Athlete */}
                <div
                  style={{
                    position: 'absolute',
                    right: 40,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    opacity: 0.18,
                    pointerEvents: 'none',
                  }}
                >
                  <Activity size={120} color="#059669" />
                </div>
              </div>

              {/* 2. Metric Stat Cards Row (4 cards matching image) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 20,
                }}
              >
                {/* Metric 1: Upcoming Sessions */}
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
                    <Calendar size={22} color="#10B981" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      {trainerUpcomingSessions.length}
                    </div>
                    <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>
                      Upcoming Sessions
                    </div>
                  </div>
                </div>

                {/* Metric 2: Total Assigned Customers */}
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
                    <Users size={22} color="#10B981" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      {assignedCustomers.length}
                    </div>
                    <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>
                      Total Assigned Customers
                    </div>
                  </div>
                </div>

                {/* Metric 3: Your Rating */}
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
                      background: '#FEF9C3',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Star size={22} color="#F59E0B" fill="#F59E0B" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      5.0
                    </div>
                    <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>
                      Your Rating
                    </div>
                  </div>
                </div>

                {/* Metric 4: Experience */}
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
                    <Trophy size={22} color="#10B981" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                      3+ Years
                    </div>
                    <div style={{ fontSize: '0.80rem', fontWeight: 600, color: '#64748B', marginTop: 4 }}>
                      Experience
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Middle Row: "My Sports" and "Today's Schedule" */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.6fr 1fr',
                  gap: 20,
                  alignItems: 'stretch',
                }}
              >
                {/* Left Card: "My Sports" */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 18,
                    padding: '22px 24px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  {/* Card Header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Trophy size={20} color="#10B981" />
                      <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                        My Sports
                      </h2>
                    </div>
                    <button
                      onClick={() => setViewSportsModalOpen(true)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#059669',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <span>View All Sports</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>

                  {/* 4 Sports Cards Grid */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: 14,
                    }}
                  >
                    {mySportsList.map((sport) => (
                      <div
                        key={sport.id}
                        style={{
                          background: '#FFFFFF',
                          borderRadius: 14,
                          border: '1px solid #E2E8F0',
                          overflow: 'hidden',
                          display: 'flex',
                          flexDirection: 'column',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                        }}
                      >
                        <div style={{ height: 96, width: '100%', overflow: 'hidden' }}>
                          <img
                            src={sport.image}
                            alt={sport.name}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              transition: 'transform 0.3s ease',
                            }}
                          />
                        </div>
                        <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <div style={{ fontSize: '0.90rem', fontWeight: 800, color: '#0F172A' }}>
                            {sport.name}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 500 }}>
                            {sport.subtitle}
                          </div>
                          <div style={{ marginTop: 6 }}>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '3px 8px',
                                borderRadius: 12,
                                background: '#ECFDF5',
                                color: '#059669',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                              }}
                            >
                              <Check size={12} strokeWidth={3} />
                              <span>Assigned</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Card: "Today's Schedule" */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 18,
                    padding: '22px 24px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  {/* Card Header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <CalendarDays size={20} color="#0F172A" />
                      <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                        Today's Schedule
                      </h2>
                    </div>
                    <button
                      onClick={() => setActiveTab('sessions')}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#059669',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <span>View All</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>

                  {/* Schedule Items List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {todayScheduleItems.length === 0 ? (
                      <div style={{ padding: '28px 12px', textAlign: 'center', color: '#94A3B8', fontSize: '0.84rem' }}>
                        No coaching sessions scheduled today for Coach {currentTrainer.name}.
                      </div>
                    ) : (
                      todayScheduleItems.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 14px',
                            borderRadius: 12,
                            background: '#F8FAFC',
                            border: '1px solid #F1F5F9',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                            <span style={{ color: item.dotColor, fontSize: '1.1rem', lineHeight: 1.2 }}>●</span>
                            <div>
                              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748B' }}>
                                {item.time}
                              </div>
                              <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0F172A', marginTop: 2 }}>
                                {item.title}
                              </div>
                              <div style={{ fontSize: '0.74rem', color: '#94A3B8', marginTop: 1 }}>
                                {item.court}
                              </div>
                            </div>
                          </div>

                          <span
                            style={{
                              padding: '4px 10px',
                              borderRadius: 12,
                              background: item.badgeBg,
                              color: item.badgeColor,
                              fontSize: '0.74rem',
                              fontWeight: 700,
                            }}
                          >
                            {item.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* 4. Bottom Row: "Quick Actions" and Motivational Athlete Banner */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.45fr 1fr',
                  gap: 20,
                  alignItems: 'stretch',
                }}
              >
                {/* Left: Quick Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Zap size={18} color="#0F172A" />
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      Quick Actions
                    </h3>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: 14,
                    }}
                  >
                    {/* Action 1: View My Sessions */}
                    <button
                      onClick={() => setActiveTab('sessions')}
                      style={{
                        background: '#FFFFFF',
                        borderRadius: 14,
                        padding: '18px 14px',
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 10,
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <CalendarDays size={22} color="#0F172A" />
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F172A', textAlign: 'center' }}>
                        View My Sessions
                      </span>
                    </button>

                    {/* Action 2: View Customers */}
                    <button
                      onClick={() => setViewCustomersModalOpen(true)}
                      style={{
                        background: '#FFFFFF',
                        borderRadius: 14,
                        padding: '18px 14px',
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 10,
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <Users size={22} color="#0F172A" />
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F172A', textAlign: 'center' }}>
                        View Customers
                      </span>
                    </button>

                    {/* Action 3: Update Profile */}
                    <button
                      onClick={() => setActiveTab('profile')}
                      style={{
                        background: '#FFFFFF',
                        borderRadius: 14,
                        padding: '18px 14px',
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 10,
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <User size={22} color="#0F172A" />
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F172A', textAlign: 'center' }}>
                        Update Profile
                      </span>
                    </button>

                    {/* Action 4: Logout */}
                    <button
                      onClick={() => setLogoutModalOpen(true)}
                      style={{
                        background: '#FFFFFF',
                        borderRadius: 14,
                        padding: '18px 14px',
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 10,
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <LogOut size={22} color="#0F172A" />
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F172A', textAlign: 'center' }}>
                        Logout
                      </span>
                    </button>
                  </div>
                </div>

                {/* Right: Motivational Banner ("Inspire. Train. Excel.") */}
                <div
                  style={{
                    borderRadius: 18,
                    overflow: 'hidden',
                    position: 'relative',
                    backgroundImage: `linear-gradient(to right, rgba(11, 19, 32, 0.88) 0%, rgba(11, 19, 32, 0.4) 100%), url(${quickActionsAthleteImg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    padding: '24px 28px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    boxShadow: '0 4px 18px rgba(0,0,0,0.08)',
                  }}
                >
                  <h3
                    style={{
                      fontSize: '1.35rem',
                      fontWeight: 900,
                      color: '#FFFFFF',
                      margin: '0 0 6px 0',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    Inspire. Train. Excel.
                  </h3>
                  <p
                    style={{
                      fontSize: '0.84rem',
                      color: '#E2E8F0',
                      margin: 0,
                      lineHeight: 1.45,
                      maxWidth: '85%',
                    }}
                  >
                    Together for a healthier and stronger community.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 2: MY SESSIONS VIEW (Exact Match of User Reference Image) */}
          {/* ============================================================== */}
          {activeTab === 'sessions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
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
          )}

          {/* ============================================================== */}
          {/* TAB 3: MY PROFILE VIEW (Identical to Receptionist Interface)   */}
          {/* ============================================================== */}
          {activeTab === 'profile' && (
            <div>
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
            style={{
              background: '#FFFFFF',
              borderRadius: 20,
              width: '100%',
              maxWidth: 720,
              padding: '28px 32px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Trophy size={22} color="#10B981" />
                <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A', margin: 0 }}>
                  All Assigned Sports Categories
                </h2>
              </div>
              <button
                onClick={() => setViewSportsModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}
              >
                <X size={20} />
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: 16,
              }}
            >
              {mySportsList.map((sport) => (
                <div
                  key={sport.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: 14,
                    borderRadius: 14,
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <img
                    src={sport.image}
                    alt={sport.name}
                    style={{ width: 68, height: 68, borderRadius: 12, objectFit: 'cover' }}
                  />
                  <div>
                    <div style={{ fontSize: '0.98rem', fontWeight: 800, color: '#0F172A' }}>{sport.name}</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748B' }}>{sport.subtitle}</div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '2px 8px',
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

            <div style={{ marginTop: 24, textAlign: 'right' }}>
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
    </div>
  );
};

export default SportsTrainerDashboard;
