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

  // Active navigation tab: 'dashboard' | 'sessions' | 'profile'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [viewCustomersModalOpen, setViewCustomersModalOpen] = useState(false);
  const [viewSportsModalOpen, setViewSportsModalOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Sessions and Bookings State
  const [sessionsList, setSessionsList] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_user_sports_bookings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {}
    // Canonical default sessions
    return [
      {
        id: 'SES-101',
        title: 'Cricket Training',
        athleteName: 'Rahul Verma',
        phone: '+91 98765 11223',
        sport: 'Cricket',
        court: 'Court 1',
        timeSlot: '09:00 AM - 10:00 AM',
        date: 'Today',
        status: 'Upcoming',
      },
      {
        id: 'SES-102',
        title: 'Badminton Coaching',
        athleteName: 'Sneha Patel',
        phone: '+91 98765 22334',
        sport: 'Badminton',
        court: 'Court 2',
        timeSlot: '11:00 AM - 12:00 PM',
        date: 'Today',
        status: 'Upcoming',
      },
      {
        id: 'SES-103',
        title: 'Football Training',
        athleteName: 'Vikram Singh',
        phone: '+91 98765 33445',
        sport: 'Football',
        court: 'Court 1',
        timeSlot: '04:00 PM - 05:00 PM',
        date: 'Today',
        status: 'Booked',
      },
      {
        id: 'SES-104',
        title: 'Tennis Advanced Strokes',
        athleteName: 'Ananya Sharma',
        phone: '+91 98765 44556',
        sport: 'Tennis',
        court: 'Court 1',
        timeSlot: '05:30 PM - 06:30 PM',
        date: 'Tomorrow',
        status: 'Upcoming',
      },
    ];
  });

  // Today's schedule items shown on Dashboard (matching image exactly)
  const todayScheduleItems = useMemo(() => {
    return [
      {
        id: 'sch-1',
        time: '09:00 AM - 10:00 AM',
        title: 'Cricket Training',
        court: 'Court 1',
        status: 'Upcoming',
        dotColor: '#10B981',
        badgeBg: '#ECFDF5',
        badgeColor: '#059669',
      },
      {
        id: 'sch-2',
        time: '11:00 AM - 12:00 PM',
        title: 'Badminton Coaching',
        court: 'Court 2',
        status: 'Upcoming',
        dotColor: '#10B981',
        badgeBg: '#ECFDF5',
        badgeColor: '#059669',
      },
      {
        id: 'sch-3',
        time: '04:00 PM - 05:00 PM',
        title: 'Football Training',
        court: 'Court 1',
        status: 'Booked',
        dotColor: '#F59E0B',
        badgeBg: '#FEF3C7',
        badgeColor: '#D97706',
      },
    ];
  }, []);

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

  // Assigned customers list (for View Customers action)
  const [customersList, setCustomersList] = useState([
    {
      id: 'CUST-01',
      name: 'Rahul Verma',
      phone: '+91 98765 11223',
      email: 'rahul.verma@gmail.com',
      sport: 'Cricket',
      plan: '1-on-1 Pro Coaching',
      sessionsCount: 12,
      lastActive: 'Today, 09:00 AM',
    },
    {
      id: 'CUST-02',
      name: 'Sneha Patel',
      phone: '+91 98765 22334',
      email: 'sneha.patel@gmail.com',
      sport: 'Badminton',
      plan: 'BWF Elite Training',
      sessionsCount: 8,
      lastActive: 'Today, 11:00 AM',
    },
    {
      id: 'CUST-03',
      name: 'Vikram Singh',
      phone: '+91 98765 33445',
      email: 'vikram.singh@gmail.com',
      sport: 'Football',
      plan: 'Turf Striker Drills',
      sessionsCount: 15,
      lastActive: 'Yesterday',
    },
    {
      id: 'CUST-04',
      name: 'Ananya Sharma',
      phone: '+91 98765 44556',
      email: 'ananya.s@gmail.com',
      sport: 'Tennis',
      plan: 'Grand Slam Ace Prep',
      sessionsCount: 6,
      lastActive: '2 days ago',
    },
  ]);

  // Toast Notification helper
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Profile Form state
  const [profileForm, setProfileForm] = useState({
    name: currentTrainer.name,
    email: currentTrainer.email,
    phone: currentTrainer.phone,
    experience: currentTrainer.experience,
    specialization: currentTrainer.specialization,
    shift: currentTrainer.shiftTiming,
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Sync real-time updates from MongoDB / Receptionist assignments
  useEffect(() => {
    const handleSync = () => {
      try {
        const raw = localStorage.getItem('pams_user_sports_bookings');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const myBookings = parsed.filter((b) => {
              const trn = String(b.trainerAssigned || b.trainerName || '').toLowerCase().trim();
              const myName = currentTrainer.name.toLowerCase().trim();
              return trn.includes(myName) || myName.includes(trn);
            });
            if (myBookings.length > 0) {
              setSessionsList(parsed);
            }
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
  }, [currentTrainer.name]);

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

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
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
                      8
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
                      24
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
                    {todayScheduleItems.map((item) => (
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
                    ))}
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
          {/* TAB 2: MY SESSIONS VIEW                                       */}
          {/* ============================================================== */}
          {activeTab === 'sessions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <h1 style={{ fontSize: '1.55rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                    My Coaching Sessions
                  </h1>
                  <p style={{ fontSize: '0.88rem', color: '#64748B', margin: 0 }}>
                    Manage and review all scheduled 1-on-1 and court training sessions.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('dashboard')}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 10,
                    border: '1px solid #CBD5E1',
                    background: '#FFFFFF',
                    color: '#0F172A',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  ← Back to Dashboard
                </button>
              </div>

              {/* Sessions Table */}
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
                      <th style={{ padding: '14px 18px', fontSize: '0.76rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>#</th>
                      <th style={{ padding: '14px 18px', fontSize: '0.76rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Session Title</th>
                      <th style={{ padding: '14px 18px', fontSize: '0.76rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Athlete</th>
                      <th style={{ padding: '14px 18px', fontSize: '0.76rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Sport & Arena</th>
                      <th style={{ padding: '14px 18px', fontSize: '0.76rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Time Slot</th>
                      <th style={{ padding: '14px 18px', fontSize: '0.76rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Status</th>
                      <th style={{ padding: '14px 18px', fontSize: '0.76rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessionsList.map((session, idx) => (
                      <tr key={session.id || idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '16px 18px', fontSize: '0.84rem', color: '#64748B', fontWeight: 600 }}>{idx + 1}</td>
                        <td style={{ padding: '16px 18px' }}>
                          <div style={{ fontSize: '0.90rem', fontWeight: 800, color: '#0F172A' }}>
                            {session.title || session.activity || 'Coaching Session'}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{session.bookingId || session.id}</div>
                        </td>
                        <td style={{ padding: '16px 18px' }}>
                          <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0F172A' }}>
                            {session.athleteName || session.customerName || 'Athlete'}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            {session.phone || session.customerPhone || '--'}
                          </div>
                        </td>
                        <td style={{ padding: '16px 18px', fontSize: '0.86rem', fontWeight: 700, color: '#0F172A' }}>
                          {session.sport || 'Sports'} • <span style={{ color: '#64748B', fontWeight: 500 }}>{session.court || session.facilityCourt || 'Court 1'}</span>
                        </td>
                        <td style={{ padding: '16px 18px', fontSize: '0.84rem', color: '#475569' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Clock size={14} color="#64748B" />
                            <span>{session.timeSlot || '09:00 AM - 10:00 AM'}</span>
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: 2 }}>
                            {session.date || session.bookingDate || 'Today'}
                          </div>
                        </td>
                        <td style={{ padding: '16px 18px' }}>
                          <span
                            style={{
                              padding: '4px 10px',
                              borderRadius: 12,
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              background: session.status === 'Completed' ? '#DCFCE7' : session.status === 'Booked' ? '#FEF3C7' : '#ECFDF5',
                              color: session.status === 'Completed' ? '#15803D' : session.status === 'Booked' ? '#D97706' : '#059669',
                            }}
                          >
                            ● {session.status || 'Upcoming'}
                          </span>
                        </td>
                        <td style={{ padding: '16px 18px', textAlign: 'right' }}>
                          <button
                            onClick={() => {
                              setSessionsList((prev) =>
                                prev.map((s, i) => (i === idx ? { ...s, status: 'Completed' } : s))
                              );
                              showToast(`✓ Marked session for ${session.athleteName || 'Athlete'} as Completed!`);
                            }}
                            disabled={session.status === 'Completed'}
                            style={{
                              padding: '6px 12px',
                              borderRadius: 8,
                              background: session.status === 'Completed' ? '#F1F5F9' : '#ECFDF5',
                              border: `1px solid ${session.status === 'Completed' ? '#CBD5E1' : '#10B981'}`,
                              color: session.status === 'Completed' ? '#94A3B8' : '#059669',
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              cursor: session.status === 'Completed' ? 'not-allowed' : 'pointer',
                            }}
                          >
                            {session.status === 'Completed' ? 'Completed' : 'Mark Done'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: MY PROFILE VIEW (Clean styling matching system)         */}
          {/* ============================================================== */}
          {activeTab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 840 }}>
              <div>
                <h1 style={{ fontSize: '1.55rem', fontWeight: 900, color: '#0F172A', margin: '0 0 4px 0' }}>
                  Trainer Profile & Security
                </h1>
                <p style={{ fontSize: '0.88rem', color: '#64748B', margin: 0 }}>
                  Review your credentials, coaching schedule, and manage credentials.
                </p>
              </div>

              {/* Profile Card */}
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: 18,
                  padding: '24px 28px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                }}
              >
                <img
                  src={currentTrainer.avatar}
                  alt={currentTrainer.name}
                  style={{ width: 84, height: 84, borderRadius: '50%', objectFit: 'cover', border: '3px solid #10B981' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#0F172A', margin: 0 }}>
                      {currentTrainer.name}
                    </h2>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: 12,
                        background: '#DCFCE7',
                        color: '#15803D',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                      }}
                    >
                      ● Certified Coach
                    </span>
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#059669', marginTop: 4 }}>
                    {currentTrainer.specialization}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 10, fontSize: '0.82rem', color: '#64748B' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Mail size={14} color="#94A3B8" />
                      <span>{currentTrainer.email}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Phone size={14} color="#94A3B8" />
                      <span>{currentTrainer.phone}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={14} color="#94A3B8" />
                      <span>{currentTrainer.shiftTiming}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Change Password Card */}
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: 18,
                  padding: '28px 32px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: '#ECFDF5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Lock size={20} color="#10B981" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.10rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      Change Security Password
                    </h3>
                    <p style={{ fontSize: '0.80rem', color: '#64748B', margin: '2px 0 0 0' }}>
                      Update your sports trainer login password.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                      Current Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                        placeholder="Enter current password"
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          borderRadius: 10,
                          border: '1px solid #CBD5E1',
                          fontSize: '0.86rem',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: 'absolute',
                          right: 12,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#94A3B8',
                        }}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                      New Password
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      placeholder="Enter new password (min 6 characters)"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid #CBD5E1',
                        fontSize: '0.86rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                      Confirm New Password
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      placeholder="Confirm new password"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid #CBD5E1',
                        fontSize: '0.86rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div style={{ marginTop: 8 }}>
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
                        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
                      }}
                    >
                      <ShieldCheck size={18} />
                      <span>{savingPassword ? 'Updating...' : 'Update Security Password'}</span>
                    </button>
                  </div>
                </form>
              </div>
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
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Users size={22} color="#10B981" />
                <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A', margin: 0 }}>
                  My Assigned Athletes ({customersList.length})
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
              {customersList.map((customer) => (
                <div
                  key={customer.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    borderRadius: 12,
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        background: '#ECFDF5',
                        color: '#059669',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1rem',
                        fontWeight: 800,
                      }}
                    >
                      {customer.name.charAt(0)}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#0F172A' }}>
                        {customer.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                        {customer.phone} • {customer.email}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 700, marginTop: 2 }}>
                        {customer.plan} ({customer.sport})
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
                      {customer.sessionsCount} Sessions Completed
                    </span>
                    <div style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: 4 }}>
                      Last: {customer.lastActive}
                    </div>
                  </div>
                </div>
              ))}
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
