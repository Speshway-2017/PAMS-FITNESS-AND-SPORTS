import React, { useState, useEffect } from 'react';
import {
  fetchAdminStats,
  fetchAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  fetchAdminBookings,
  updateAdminBookingStatus,
  fetchAdminTrainers,
  createAdminTrainer,
  deleteAdminTrainer,
  fetchAdminLogs,
} from '../services/api';
import AgentBentoGrid from '../components/AgentBentoGrid';
import LandingPageCMSManager from '../components/LandingPageCMSManager';
import ServicesMenuDropdown from '../components/ServicesMenuDropdown';
import DisciplineServiceManager from '../components/DisciplineServiceManager';
import './SuperAdminDashboard.css';

const SuperAdminDashboard = ({ currentUser, onBackToHome, onLogout, initialServiceKey, initialSubModule }) => {
  const [activeServiceMode, setActiveServiceMode] = useState('overview'); // 'overview' | 'fitness' | 'landing' | 'sports'
  const [activeTab, setActiveTab] = useState('overview'); // overview | users | bookings | trainers | plans | revenue | logs | landing | discipline
  const [activeDiscipline, setActiveDiscipline] = useState('gym'); // 'gym' | 'yoga' | 'zumba'
  const [disciplineAccordion, setDisciplineAccordion] = useState('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusNotification, setStatusNotification] = useState(null);

  useEffect(() => {
    if (initialServiceKey) {
      handleSelectService(initialServiceKey, initialSubModule);
    }
  }, [initialServiceKey, initialSubModule]);

  const handleSelectService = (serviceKey, subModule) => {
    if (serviceKey === 'fitness' || serviceKey.startsWith('discipline-')) {
      setActiveServiceMode('fitness');
      const disc = serviceKey.startsWith('discipline-') ? serviceKey.replace('discipline-', '') : 'gym';
      setActiveDiscipline(disc);
      if (subModule) {
        setDisciplineAccordion(subModule);
      }
      setActiveTab('discipline');
    } else if (serviceKey === 'landing' || serviceKey.startsWith('landing-')) {
      setActiveServiceMode('landing');
      if (serviceKey === 'landing-users') {
        setActiveTab('users');
        setUserRoleFilter('all');
      } else if (serviceKey === 'landing-admin') {
        setActiveTab('users');
        setUserRoleFilter('admin');
      } else {
        setActiveTab('landing');
      }
    } else if (serviceKey === 'sports' || serviceKey.startsWith('sports-')) {
      setActiveServiceMode('sports');
      setActiveTab('bookings');
    } else {
      setActiveServiceMode('overview');
      setActiveTab('overview');
    }
  };

  // Core Data States
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [bookings, setBookings] = useState([]);
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [trainers, setTrainers] = useState([]);
  const [logs, setLogs] = useState([]);

  // Modals State
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'member',
    membershipStatus: 'active',
    currentPlan: 'Monthly Pro Athlete Membership',
  });

  const [isAddTrainerModalOpen, setIsAddTrainerModalOpen] = useState(false);
  const [newTrainerForm, setNewTrainerForm] = useState({
    name: '',
    specialty: 'Badminton Coach',
    experience: '5+ Years',
    hourlyRate: 1500,
    activeClients: 20,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=60',
    bio: 'Professional certified coach at PAMS Fitness & Sports Arena.',
  });

  const token = localStorage.getItem('pams_auth_token') || 'token';

  // Load Initial Dashboard Data
  useEffect(() => {
    loadAllAdminData();
  }, []);

  const showToast = (message, type = 'success') => {
    setStatusNotification({ message, type });
    setTimeout(() => setStatusNotification(null), 3500);
  };

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, bookingsRes, trainersRes, logsRes] = await Promise.all([
        fetchAdminStats(token),
        fetchAdminUsers(token),
        fetchAdminBookings(token),
        fetchAdminTrainers(token),
        fetchAdminLogs(token),
      ]);

      if (statsRes?.data) setStats(statsRes.data);
      if (usersRes?.data) setUsers(usersRes.data);
      if (bookingsRes?.data) setBookings(bookingsRes.data);
      if (trainersRes?.data) setTrainers(trainersRes.data);
      if (logsRes?.data) setLogs(logsRes.data);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // User Actions
  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await createAdminUser(token, newUserForm);
      if (res.success) {
        showToast(`User ${newUserForm.name} created successfully!`);
        setIsAddUserModalOpen(false);
        setNewUserForm({
          name: '',
          email: '',
          phone: '',
          password: '',
          role: 'member',
          membershipStatus: 'active',
          currentPlan: 'Monthly Pro Athlete Membership',
        });
        loadAllAdminData();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleUserRole = async (user) => {
    const nextRoleMap = {
      member: 'trainer',
      trainer: 'admin',
      admin: 'superadmin',
      superadmin: 'member',
    };
    const nextRole = nextRoleMap[user.role] || 'member';

    if (user.email === 'abhigangamolla@gmail.com') {
      showToast('Master Super Admin role cannot be altered.', 'error');
      return;
    }

    try {
      await updateAdminUser(token, user._id, { role: nextRole });
      showToast(`Updated ${user.name} role to ${nextRole.toUpperCase()}`);
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, role: nextRole } : u))
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleUserStatus = async (user) => {
    if (user.email === 'abhigangamolla@gmail.com') {
      showToast('Master Super Admin cannot be suspended.', 'error');
      return;
    }
    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    try {
      await updateAdminUser(token, user._id, { status: newStatus });
      showToast(`User ${user.name} marked as ${newStatus}`);
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, status: newStatus } : u))
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteUser = async (user) => {
    if (user.email === 'abhigangamolla@gmail.com' || user.email === 'nani@gmail.com') {
      showToast('Super Admin accounts cannot be deleted.', 'error');
      return;
    }
    if (window.confirm(`Are you sure you want to permanently delete ${user.name}?`)) {
      try {
        await deleteAdminUser(token, user._id);
        showToast(`User ${user.name} removed successfully.`);
        setUsers((prev) => prev.filter((u) => u._id !== user._id));
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
  };

  // Booking Actions
  const handleUpdateBookingStatus = async (booking, newStatus) => {
    try {
      await updateAdminBookingStatus(token, booking._id, { status: newStatus });
      showToast(`Booking ${booking.bookingId} marked as ${newStatus.toUpperCase()}`);
      setBookings((prev) =>
        prev.map((b) => (b._id === booking._id ? { ...b, status: newStatus } : b))
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Trainer Actions
  const handleCreateTrainer = async (e) => {
    e.preventDefault();
    try {
      const res = await createAdminTrainer(token, newTrainerForm);
      if (res.success) {
        showToast(`Coach ${newTrainerForm.name} added to PAMS staff!`);
        setIsAddTrainerModalOpen(false);
        setNewTrainerForm({
          name: '',
          specialty: 'Badminton Coach',
          experience: '5+ Years',
          hourlyRate: 1500,
          activeClients: 20,
          rating: 4.9,
          image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=60',
          bio: 'Professional certified coach at PAMS Fitness & Sports Arena.',
        });
        loadAllAdminData();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteTrainer = async (trainer) => {
    if (window.confirm(`Remove ${trainer.name} from trainer roster?`)) {
      try {
        await deleteAdminTrainer(token, trainer._id);
        showToast(`Trainer ${trainer.name} removed.`);
        setTrainers((prev) => prev.filter((t) => t._id !== trainer._id));
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
  };

  // Export Bookings CSV
  const exportBookingsCSV = () => {
    const headers = ['Booking ID', 'Customer', 'Email', 'Activity', 'Court', 'Date', 'Time Slot', 'Amount', 'Status'];
    const rows = bookings.map((b) => [
      b.bookingId,
      b.customerName,
      b.customerEmail,
      b.activity,
      b.facilityCourt,
      b.date,
      b.timeSlot,
      b.amount,
      b.status,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `PAMS_Bookings_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported Bookings Report to CSV!');
  };

  // Filtered Users
  const filteredUsers = users.filter((u) => {
    const matchRole = userRoleFilter === 'all' || u.role === userRoleFilter;
    const matchSearch =
      !searchQuery ||
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.phone?.includes(searchQuery);
    return matchRole && matchSearch;
  });

  // Filtered Bookings
  const filteredBookings = bookings.filter((b) => {
    const matchStatus = bookingStatusFilter === 'all' || b.status === bookingStatusFilter;
    const matchSearch =
      !searchQuery ||
      b.bookingId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.activity?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="superadmin-root">
      {/* Toast Notification */}
      {statusNotification && (
        <div
          style={{
            position: 'fixed',
            top: 24,
            right: 28,
            zIndex: 9999,
            background: statusNotification.type === 'error' ? '#EF4444' : '#10B981',
            color: '#fff',
            padding: '12px 22px',
            borderRadius: 12,
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
            fontWeight: 700,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {statusNotification.type === 'error' ? '⚠️ ' : '✓ '}
          {statusNotification.message}
        </div>
      )}

      {/* ===================================================================
          SIDEBAR NAVIGATION
          =================================================================== */}
      <aside className="admin-sidebar">
        <div>
          <div className="admin-sidebar-brand" onClick={onBackToHome}>
            <div className="brand-icon-box">
              <svg width="24" height="24" viewBox="0 0 40 40" fill="none">
                <path d="M8 32V8L22 8C27.5228 8 32 12.4772 32 18C32 23.5228 27.5228 28 22 28H14" stroke="#FF202B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 20L25 32" stroke="#FF202B" strokeWidth="4.5" strokeLinecap="round" />
              </svg>
            </div>
            <div className="brand-info-titles">
              <span className="brand-super-title">PAMS ARENA</span>
              <span className="brand-super-badge">⚡ SUPER ADMIN HUB</span>
            </div>
          </div>

          <nav className="admin-nav-list">
            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748B', letterSpacing: '1px', textTransform: 'uppercase', padding: '12px 14px 4px' }}>
              Operations & Analytics
            </div>

            <button
              className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              Overview & Analytics
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              User & Role Manager
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => setActiveTab('bookings')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              Arena Bookings & Slots
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'trainers' ? 'active' : ''}`}
              onClick={() => setActiveTab('trainers')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
                <path d="M4 22h16"></path>
                <path d="M10 14.66V17c0 .55-.45 1-1 1H7c-.55 0-1-.45-1-1v-2.34"></path>
                <path d="M18 14.66V17c0 .55-.45 1-1 1h-2c-.55 0-1-.45-1-1v-2.34"></path>
              </svg>
              Trainer Roster
            </button>

            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748B', letterSpacing: '1px', textTransform: 'uppercase', padding: '16px 14px 4px' }}>
              Fitness Service Disciplines
            </div>

            <button
              className={`admin-nav-item ${activeTab === 'discipline' && activeDiscipline === 'gym' ? 'active' : ''}`}
              onClick={() => {
                setActiveDiscipline('gym');
                setActiveTab('discipline');
              }}
            >
              <span style={{ fontSize: '1.1rem', marginRight: 4 }}>🏋️</span>
              Gym Center (7 Modules)
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'discipline' && activeDiscipline === 'yoga' ? 'active' : ''}`}
              onClick={() => {
                setActiveDiscipline('yoga');
                setActiveTab('discipline');
              }}
            >
              <span style={{ fontSize: '1.1rem', marginRight: 4 }}>🧘</span>
              Yoga Sanctuary (7 Modules)
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'discipline' && activeDiscipline === 'zumba' ? 'active' : ''}`}
              onClick={() => {
                setActiveDiscipline('zumba');
                setActiveTab('discipline');
              }}
            >
              <span style={{ fontSize: '1.1rem', marginRight: 4 }}>💃</span>
              Zumba Dance (7 Modules)
            </button>

            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748B', letterSpacing: '1px', textTransform: 'uppercase', padding: '16px 14px 4px' }}>
              CMS & Platform Governance
            </div>

            <button
              className={`admin-nav-item ${activeTab === 'landing' ? 'active' : ''}`}
              onClick={() => setActiveTab('landing')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                <line x1="8" y1="21" x2="16" y2="21"></line>
                <line x1="12" y1="17" x2="12" y2="21"></line>
              </svg>
              Landing Page CMS Studio
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'plans' ? 'active' : ''}`}
              onClick={() => setActiveTab('plans')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                <line x1="1" y1="10" x2="23" y2="10"></line>
              </svg>
              Membership Plans
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'revenue' ? 'active' : ''}`}
              onClick={() => setActiveTab('revenue')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="1" x2="12" y2="23"></line>
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              </svg>
              Revenue & Finance
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'logs' ? 'active' : ''}`}
              onClick={() => setActiveTab('logs')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
              Security & Audit Logs
            </button>
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <button type="button" className="btn-sidebar-website" onClick={onBackToHome}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
            Back to Website
          </button>

          <div className="admin-user-profile-pill">
            <div className="admin-avatar">
              {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="admin-user-info">
              <span className="admin-name">{currentUser?.name || 'Abhishek G'}</span>
              <span className="admin-email">{currentUser?.email || 'abhigangamolla@gmail.com'}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ===================================================================
          MAIN CONTENT WORKSPACE
          =================================================================== */}
      <div className="admin-main-wrapper">
        {/* TOP BAR */}
        <header className="admin-top-navbar">
          <div className="admin-top-left">
            <div className="page-title-group">
              <h1>
                {activeTab === 'overview' && 'Executive Performance Center'}
                {activeTab === 'landing' && 'Landing Page Content Studio & CMS'}
                {activeTab === 'discipline' && `${activeDiscipline === 'gym' ? '🏋️ Gym & Fitness Center' : activeDiscipline === 'yoga' ? '🧘 Yoga & Mindfulness Sanctuary' : '💃 Zumba & Cardio Dance Studio'} Operations`}
                {activeTab === 'users' && 'User & Access Authority'}
                {activeTab === 'bookings' && 'Arena Bookings & Court Schedule'}
                {activeTab === 'trainers' && 'Elite Coaches & Trainer Roster'}
                {activeTab === 'plans' && 'Membership Tiers & Pricing'}
                {activeTab === 'revenue' && 'Financial Intelligence & Revenue'}
                {activeTab === 'logs' && 'Security Audits & Activity Trails'}
              </h1>
              <p>Real-time sports management system & access controls</p>
            </div>
            <div className="admin-live-pulse-badge">
              <span className="pulse-dot" /> LIVE ATLAS MONGODB SYNC
            </div>
          </div>

          <div className="admin-top-right">
            <div className="admin-search-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                className="admin-search-input"
                placeholder="Search users, bookings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {activeTab === 'users' && (
              <button className="btn-admin-cta" onClick={() => setIsAddUserModalOpen(true)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                Add User / Admin
              </button>
            )}

            {activeTab === 'trainers' && (
              <button className="btn-admin-cta" onClick={() => setIsAddTrainerModalOpen(true)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                Add Coach
              </button>
            )}

            {activeTab === 'bookings' && (
              <button className="btn-admin-cta" onClick={exportBookingsCSV}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
                Export CSV
              </button>
            )}

            {/* SERVICES DROPDOWN (BESIDE LOGOUT BUTTON) */}
            <ServicesMenuDropdown
              onSelectService={handleSelectService}
              currentService={activeServiceMode}
            />

            <button className="btn-admin-logout" onClick={onLogout}>
              Log Out
            </button>
          </div>
        </header>

        {/* ===================================================================
            TAB 1: OVERVIEW & KPI ANALYTICS
            =================================================================== */}
        {activeTab === 'overview' && (
          <div className="admin-content-container">
            {/* KPI STATS */}
            <div className="admin-kpi-grid">
              <div className="kpi-stat-card" style={{ '--card-accent': '#FF202B' }}>
                <div className="kpi-stat-header">
                  <span className="kpi-title">Total Monthly Revenue</span>
                  <div className="kpi-icon-wrap">₹</div>
                </div>
                <div className="kpi-number-row">
                  <span className="kpi-value">₹{(stats?.kpis?.totalRevenue || 285400).toLocaleString('en-IN')}</span>
                  <span className="kpi-growth-badge">{stats?.kpis?.monthlyGrowthPercent || '+18.4%'}</span>
                </div>
                <p className="kpi-subtext">Across arena bookings & subscriptions</p>
              </div>

              <div className="kpi-stat-card" style={{ '--card-accent': '#3B82F6' }}>
                <div className="kpi-stat-header">
                  <span className="kpi-title">Active Athlete Members</span>
                  <div className="kpi-icon-wrap">👥</div>
                </div>
                <div className="kpi-number-row">
                  <span className="kpi-value">{stats?.kpis?.activeMembers || 640}</span>
                  <span className="kpi-growth-badge">+32 this week</span>
                </div>
                <p className="kpi-subtext">Total platform registered: {stats?.kpis?.totalUsers || 840}</p>
              </div>

              <div className="kpi-stat-card" style={{ '--card-accent': '#10B981' }}>
                <div className="kpi-stat-header">
                  <span className="kpi-title">Court Slots Reserved</span>
                  <div className="kpi-icon-wrap">🏸</div>
                </div>
                <div className="kpi-number-row">
                  <span className="kpi-value">{stats?.kpis?.totalBookings || 1240}</span>
                  <span className="kpi-growth-badge">88.5% Occupancy</span>
                </div>
                <p className="kpi-subtext">Pending confirmations: {stats?.kpis?.pendingBookings || 5}</p>
              </div>

              <div className="kpi-stat-card" style={{ '--card-accent': '#F59E0B' }}>
                <div className="kpi-stat-header">
                  <span className="kpi-title">Certified Coaches</span>
                  <div className="kpi-icon-wrap">🏆</div>
                </div>
                <div className="kpi-number-row">
                  <span className="kpi-value">{stats?.kpis?.trainersCount || 6}</span>
                  <span className="kpi-growth-badge">★ 4.92 Rating</span>
                </div>
                <p className="kpi-subtext">100% active roster deployment</p>
              </div>
            </div>

            {/* ARENA INTELLIGENCE & AGENT GRAPH BENTO GRID */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.3px', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>⚡ Arena AI Agent Telemetry & Neural Graph</span>
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: '#94A3B8', margin: '3px 0 0 0' }}>
                    Multi-agent task orchestration, real-time token compute, live activity stack, and subsystem inspector
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: 'rgba(16, 185, 129, 0.15)', color: '#34D399', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                    ● 5 Agents Synchronized
                  </span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: 'rgba(255, 32, 43, 0.15)', color: '#FF4D58', border: '1px solid rgba(255, 32, 43, 0.3)' }}>
                    ⚡ 99.8% Neural Uptime
                  </span>
                </div>
              </div>

              <AgentBentoGrid />
            </div>

            {/* CHARTS ROW */}
            <div className="admin-analytics-row">
              {/* REVENUE BARS CHART */}
              <div className="admin-card">
                <div className="card-header-flex">
                  <div>
                    <h3 className="card-heading">Revenue Trajectory (2026)</h3>
                    <p className="card-subheading">Gross monthly income breakdown in INR</p>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: '#10B981', fontWeight: 700 }}>● Trending Upwards</span>
                </div>

                <div className="revenue-bars-container">
                  {(stats?.monthlyRevenue || [
                    { month: 'Apr', revenue: 210000 },
                    { month: 'May', revenue: 245000 },
                    { month: 'Jun', revenue: 290000 },
                    { month: 'Jul', revenue: 330000 },
                    { month: 'Aug', revenue: 368000 },
                    { month: 'Sep', revenue: 391000 },
                  ]).map((item, idx) => {
                    const max = 400000;
                    const heightPercent = Math.min(100, Math.round((item.revenue / max) * 100));
                    return (
                      <div key={idx} className="bar-column-item">
                        <div className="bar-tooltip">₹{item.revenue.toLocaleString('en-IN')}</div>
                        <div className="bar-pill" style={{ height: `${heightPercent}%` }}></div>
                        <span className="bar-month-label">{item.month}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SPORTS OCCUPANCY BREAKDOWN */}
              <div className="admin-card">
                <div className="card-header-flex">
                  <div>
                    <h3 className="card-heading">Arena Court Utilization</h3>
                    <p className="card-subheading">Activity share & bookings volume</p>
                  </div>
                </div>

                <div className="sports-progress-list">
                  {(stats?.sportsDistribution || [
                    { name: 'Badminton Arena (BWF)', percentage: 38, count: 412, color: '#FF202B' },
                    { name: 'Gym & Hypertrophy', percentage: 28, count: 320, color: '#3B82F6' },
                    { name: 'Football Turf (FIFA)', percentage: 18, count: 184, color: '#10B981' },
                    { name: 'Olympic Pool Swimming', percentage: 10, count: 110, color: '#06B6D4' },
                    { name: 'Cricket Nets & Box', percentage: 6, count: 68, color: '#F59E0B' },
                  ]).map((sport, i) => (
                    <div key={i} className="sport-progress-item">
                      <div className="sport-progress-info">
                        <span style={{ color: '#fff' }}>{sport.name}</span>
                        <span style={{ color: sport.color, fontWeight: 700 }}>
                          {sport.percentage}% ({sport.count} slots)
                        </span>
                      </div>
                      <div className="sport-progress-track">
                        <div
                          className="sport-progress-fill"
                          style={{ width: `${sport.percentage}%`, background: sport.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RECENT BOOKINGS MINI TABLE */}
            <div className="admin-card">
              <div className="card-header-flex">
                <div>
                  <h3 className="card-heading">Live Reservations Feed</h3>
                  <p className="card-subheading">Latest member slot bookings & payments</p>
                </div>
                <button
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#FF202B',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                  onClick={() => setActiveTab('bookings')}
                >
                  View All Bookings →
                </button>
              </div>

              <div className="admin-data-table-wrapper">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Booking Ref</th>
                      <th>Customer Name</th>
                      <th>Sport / Activity</th>
                      <th>Court</th>
                      <th>Date & Slot</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.slice(0, 5).map((b) => (
                      <tr key={b._id || b.bookingId}>
                        <td><strong>{b.bookingId}</strong></td>
                        <td>{b.customerName}</td>
                        <td>{b.activity}</td>
                        <td>{b.facilityCourt}</td>
                        <td>{b.date} | {b.timeSlot}</td>
                        <td><strong style={{ color: '#10B981' }}>₹{b.amount}</strong></td>
                        <td>
                          <span className={`badge-status ${b.status}`}>{b.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB: LANDING PAGE CMS STUDIO
            =================================================================== */}
        {activeTab === 'landing' && (
          <div className="admin-content-container">
            <LandingPageCMSManager
              token={token}
              onPreviewSite={onBackToHome}
              showToast={showToast}
            />
          </div>
        )}

        {/* ===================================================================
            TAB 2: USER & ROLE MANAGEMENT
            =================================================================== */}
        {activeTab === 'users' && (
          <div className="admin-content-container">
            <div className="table-toolbar">
              <div className="filter-pills-group">
                {['all', 'superadmin', 'admin', 'trainer', 'member'].map((role) => (
                  <button
                    key={role}
                    className={`filter-pill-btn ${userRoleFilter === role ? 'active' : ''}`}
                    onClick={() => setUserRoleFilter(role)}
                  >
                    {role === 'all' ? 'All Roles' : role.toUpperCase()} ({
                      role === 'all' ? users.length : users.filter((u) => u.role === role).length
                    })
                  </button>
                ))}
              </div>
            </div>

            <div className="admin-data-table-wrapper">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>User / Name</th>
                    <th>Email Address</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Membership Plan</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 8,
                              background: user.role === 'superadmin' ? '#FF202B' : '#3B82F6',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '0.85rem',
                              color: '#fff',
                            }}
                          >
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <strong>{user.name}</strong>
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>{user.phone || 'N/A'}</td>
                      <td>
                        <span className={`badge-role ${user.role}`}>
                          {user.role === 'superadmin' ? '⚡ Super Admin' : user.role}
                        </span>
                      </td>
                      <td>{user.currentPlan || 'Free Explorer'}</td>
                      <td>
                        <span className={`badge-status ${user.status}`}>{user.status}</span>
                      </td>
                      <td>
                        <div className="table-actions-cell">
                          <button
                            className="btn-action-icon"
                            title="Cycle Role (Member -> Trainer -> Admin -> SuperAdmin)"
                            onClick={() => handleToggleUserRole(user)}
                          >
                            🔄
                          </button>
                          <button
                            className="btn-action-icon"
                            title={user.status === 'active' ? 'Suspend Account' : 'Activate Account'}
                            onClick={() => handleToggleUserStatus(user)}
                          >
                            {user.status === 'active' ? '🔒' : '🔓'}
                          </button>
                          {user.email !== 'abhigangamolla@gmail.com' && (
                            <button
                              className="btn-action-icon delete"
                              title="Delete Account"
                              onClick={() => handleDeleteUser(user)}
                            >
                              🗑️
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 3: ARENA BOOKINGS & SLOTS
            =================================================================== */}
        {activeTab === 'bookings' && (
          <div className="admin-content-container">
            <div className="table-toolbar">
              <div className="filter-pills-group">
                {['all', 'confirmed', 'pending', 'completed', 'cancelled'].map((status) => (
                  <button
                    key={status}
                    className={`filter-pill-btn ${bookingStatusFilter === status ? 'active' : ''}`}
                    onClick={() => setBookingStatusFilter(status)}
                  >
                    {status === 'all' ? 'All Statuses' : status.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="admin-data-table-wrapper">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Customer Name</th>
                    <th>Contact</th>
                    <th>Sport Activity</th>
                    <th>Court / Zone</th>
                    <th>Date & Time</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Change Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((b) => (
                    <tr key={b._id || b.bookingId}>
                      <td><strong>{b.bookingId}</strong></td>
                      <td>{b.customerName}</td>
                      <td>
                        <small>{b.customerEmail}</small><br />
                        <small style={{ color: '#94A3B8' }}>{b.customerPhone}</small>
                      </td>
                      <td>{b.activity}</td>
                      <td>{b.facilityCourt}</td>
                      <td>
                        <strong>{b.date}</strong><br />
                        <small style={{ color: '#FF202B' }}>{b.timeSlot}</small>
                      </td>
                      <td>
                        <strong style={{ color: '#10B981' }}>₹{b.amount}</strong><br />
                        <small className={`badge-status ${b.paymentStatus}`}>{b.paymentStatus}</small>
                      </td>
                      <td>
                        <span className={`badge-status ${b.status}`}>{b.status}</span>
                      </td>
                      <td>
                        <select
                          style={{
                            background: '#1E2330',
                            border: '1px solid rgba(255,255,255,0.15)',
                            color: '#fff',
                            borderRadius: 6,
                            padding: '4px 8px',
                            fontSize: '0.78rem',
                          }}
                          value={b.status}
                          onChange={(e) => handleUpdateBookingStatus(b, e.target.value)}
                        >
                          <option value="confirmed">Confirmed</option>
                          <option value="pending">Pending</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 4: TRAINER ROSTER
            =================================================================== */}
        {activeTab === 'trainers' && (
          <div className="admin-content-container">
            <div className="trainers-admin-grid">
              {trainers.map((t) => (
                <div key={t._id} className="admin-trainer-card">
                  <div className="admin-trainer-top">
                    <img src={t.image} alt={t.name} className="admin-trainer-avatar-img" />
                    <div className="admin-trainer-info">
                      <h3>{t.name}</h3>
                      <p>{t.specialty}</p>
                      <span style={{ fontSize: '0.78rem', color: '#F59E0B', fontWeight: 700 }}>
                        ★ {t.rating} ({t.reviewsCount || 40}+ athlete reviews)
                      </span>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.82rem', color: '#94A3B8', margin: 0 }}>{t.bio}</p>

                  <div className="admin-trainer-stats-row">
                    <div className="admin-trainer-stat-item">
                      <span>Rate / Session</span>
                      <span style={{ color: '#10B981' }}>₹{t.hourlyRate}</span>
                    </div>
                    <div className="admin-trainer-stat-item">
                      <span>Active Athletes</span>
                      <span>{t.activeClients || 20} Active</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                    <button
                      className="btn-action-icon delete"
                      title="Remove Coach"
                      onClick={() => handleDeleteTrainer(t)}
                    >
                      🗑️ Remove Coach
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 5: MEMBERSHIP PLANS & PRICING
            =================================================================== */}
        {activeTab === 'plans' && (
          <div className="admin-content-container">
            <div className="trainers-admin-grid">
              <div className="admin-card">
                <span className="badge-role member">Standard Tier</span>
                <h2 style={{ color: '#fff', margin: '12px 0 6px 0' }}>Single Day All-Access Pass</h2>
                <h1 style={{ color: '#FF202B', margin: '0 0 16px 0' }}>₹399 <small style={{ fontSize: '0.85rem', color: '#94A3B8' }}>/ day</small></h1>
                <p style={{ fontSize: '0.85rem', color: '#CBD5E1' }}>Full access to cardio, gym zone & 1 booked sport slot.</p>
                <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <strong style={{ color: '#10B981' }}>142 Active Daily Passes issued</strong>
                </div>
              </div>

              <div className="admin-card" style={{ borderColor: 'rgba(255,32,43,0.5)', background: 'linear-gradient(180deg, rgba(255,32,43,0.08), rgba(18,21,29,0.8))' }}>
                <span className="badge-role superadmin">Most Popular Pro Tier</span>
                <h2 style={{ color: '#fff', margin: '12px 0 6px 0' }}>Monthly Pro Athlete Membership</h2>
                <h1 style={{ color: '#FF202B', margin: '0 0 16px 0' }}>₹2,499 <small style={{ fontSize: '0.85rem', color: '#94A3B8' }}>/ month</small></h1>
                <p style={{ fontSize: '0.85rem', color: '#CBD5E1' }}>Unlimited fitness zone, 4 free arena courts, coach discounts.</p>
                <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <strong style={{ color: '#10B981' }}>384 Active Monthly Subscribers</strong>
                </div>
              </div>

              <div className="admin-card">
                <span className="badge-role admin">Championship VIP Tier</span>
                <h2 style={{ color: '#fff', margin: '12px 0 6px 0' }}>Annual Elite Championship Pass</h2>
                <h1 style={{ color: '#FF202B', margin: '0 0 16px 0' }}>₹22,999 <small style={{ fontSize: '0.85rem', color: '#94A3B8' }}>/ year</small></h1>
                <p style={{ fontSize: '0.85rem', color: '#CBD5E1' }}>365 Days VIP access, personal training sessions, arena passes.</p>
                <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <strong style={{ color: '#10B981' }}>98 VIP Members</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 6: REVENUE & TRANSACTIONS
            =================================================================== */}
        {activeTab === 'revenue' && (
          <div className="admin-content-container">
            <div className="admin-kpi-grid">
              <div className="kpi-stat-card" style={{ '--card-accent': '#10B981' }}>
                <span className="kpi-title">Gross Revenue (YTD)</span>
                <div className="kpi-number-row">
                  <span className="kpi-value">₹24,85,000</span>
                </div>
                <p className="kpi-subtext">All sports, courts & subscriptions</p>
              </div>

              <div className="kpi-stat-card" style={{ '--card-accent': '#3B82F6' }}>
                <span className="kpi-title">Average Daily Bookings</span>
                <div className="kpi-number-row">
                  <span className="kpi-value">₹14,500 / day</span>
                </div>
                <p className="kpi-subtext">UPI, Cards, and On-site check-ins</p>
              </div>

              <div className="kpi-stat-card" style={{ '--card-accent': '#F59E0B' }}>
                <span className="kpi-title">Payment Success Rate</span>
                <div className="kpi-number-row">
                  <span className="kpi-value">99.2%</span>
                </div>
                <p className="kpi-subtext">Integrated secure payment gateway</p>
              </div>
            </div>

            <div className="admin-card">
              <div className="card-header-flex">
                <h3 className="card-heading">Transaction Journal</h3>
                <button className="btn-admin-cta" onClick={exportBookingsCSV}>Export Financial Log</button>
              </div>

              <div className="admin-data-table-wrapper">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Txn ID</th>
                      <th>Customer</th>
                      <th>Service Booked</th>
                      <th>Gateway Method</th>
                      <th>Date</th>
                      <th>Gross Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b._id || b.bookingId}>
                        <td><code>TXN-{b.bookingId}</code></td>
                        <td>{b.customerName}</td>
                        <td>{b.activity}</td>
                        <td>{b.paymentMethod || 'UPI (Instant)'}</td>
                        <td>{b.date}</td>
                        <td><strong style={{ color: '#10B981' }}>₹{b.amount}</strong></td>
                        <td><span className="badge-status paid">PAID</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 7: SECURITY & AUDIT LOGS
            =================================================================== */}
        {activeTab === 'logs' && (
          <div className="admin-content-container">
            <div className="admin-card">
              <div className="card-header-flex">
                <div>
                  <h3 className="card-heading">Administrative Audit Trail</h3>
                  <p className="card-subheading">Immutable system activity logs and authority events</p>
                </div>
              </div>

              <div className="admin-data-table-wrapper">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Event Action</th>
                      <th>Category</th>
                      <th>Performed By</th>
                      <th>Details</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log._id}>
                        <td><strong>{log.action}</strong></td>
                        <td><span className="badge-role member">{log.category}</span></td>
                        <td><span style={{ color: '#FF202B', fontWeight: 700 }}>{log.performedBy}</span></td>
                        <td>{log.details}</td>
                        <td>{new Date(log.createdAt || Date.now()).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB: LANDING PAGE CMS STUDIO
            =================================================================== */}
        {activeTab === 'landing' && (
          <div className="admin-content-container">
            <LandingPageCMSManager />
          </div>
        )}

        {/* ===================================================================
            TAB: FITNESS DISCIPLINE SERVICE & ACCORDION MANAGER (GYM / YOGA / ZUMBA)
            =================================================================== */}
        {activeTab === 'discipline' && (
          <div className="admin-content-container">
            <DisciplineServiceManager
              initialDiscipline={activeDiscipline}
              initialAccordion={disciplineAccordion}
            />
          </div>
        )}
      </div>

      {/* ===================================================================
          MODAL: ADD NEW USER / ADMIN
          =================================================================== */}
      {isAddUserModalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-card">
            <div className="admin-modal-header">
              <h2>Create New User / Administrator</h2>
              <button className="btn-modal-close" onClick={() => setIsAddUserModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleCreateUser} className="admin-form-stack">
              <div className="form-group-admin">
                <label>Full Name</label>
                <input
                  type="text"
                  required
                  className="form-control-admin"
                  placeholder="e.g. Rahul Verma"
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                />
              </div>

              <div className="form-group-admin">
                <label>Email Address</label>
                <input
                  type="email"
                  required
                  className="form-control-admin"
                  placeholder="e.g. rahul@example.com"
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                />
              </div>

              <div className="form-group-admin">
                <label>Phone Number</label>
                <input
                  type="text"
                  className="form-control-admin"
                  placeholder="+91 98765 43210"
                  value={newUserForm.phone}
                  onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                />
              </div>

              <div className="form-group-admin">
                <label>Initial Password</label>
                <input
                  type="password"
                  required
                  className="form-control-admin"
                  placeholder="Minimum 6 characters"
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                />
              </div>

              <div className="form-group-admin">
                <label>System Authority Role</label>
                <select
                  className="form-control-admin"
                  value={newUserForm.role}
                  onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                >
                  <option value="member">Member</option>
                  <option value="trainer">Trainer</option>
                  <option value="admin">Administrator</option>
                  <option value="superadmin">Super Admin</option>
                </select>
              </div>

              <div className="admin-modal-actions">
                <button type="button" className="btn-admin-cancel" onClick={() => setIsAddUserModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-admin-cta">
                  Save & Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL: ADD NEW TRAINER
          =================================================================== */}
      {isAddTrainerModalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-card">
            <div className="admin-modal-header">
              <h2>Add Coach to PAMS Roster</h2>
              <button className="btn-modal-close" onClick={() => setIsAddTrainerModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleCreateTrainer} className="admin-form-stack">
              <div className="form-group-admin">
                <label>Coach Full Name</label>
                <input
                  type="text"
                  required
                  className="form-control-admin"
                  placeholder="e.g. Saina Coach"
                  value={newTrainerForm.name}
                  onChange={(e) => setNewTrainerForm({ ...newTrainerForm, name: e.target.value })}
                />
              </div>

              <div className="form-group-admin">
                <label>Specialty & Arena</label>
                <input
                  type="text"
                  required
                  className="form-control-admin"
                  placeholder="e.g. Badminton Singles & Smash Coach"
                  value={newTrainerForm.specialty}
                  onChange={(e) => setNewTrainerForm({ ...newTrainerForm, specialty: e.target.value })}
                />
              </div>

              <div className="form-group-admin">
                <label>Experience & Credentials</label>
                <input
                  type="text"
                  required
                  className="form-control-admin"
                  placeholder="e.g. 8+ Years (NIS Certified)"
                  value={newTrainerForm.experience}
                  onChange={(e) => setNewTrainerForm({ ...newTrainerForm, experience: e.target.value })}
                />
              </div>

              <div className="form-group-admin">
                <label>Hourly Rate (₹)</label>
                <input
                  type="number"
                  required
                  className="form-control-admin"
                  value={newTrainerForm.hourlyRate}
                  onChange={(e) => setNewTrainerForm({ ...newTrainerForm, hourlyRate: Number(e.target.value) })}
                />
              </div>

              <div className="admin-modal-actions">
                <button type="button" className="btn-admin-cancel" onClick={() => setIsAddTrainerModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-admin-cta">
                  Save Coach
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboard;
