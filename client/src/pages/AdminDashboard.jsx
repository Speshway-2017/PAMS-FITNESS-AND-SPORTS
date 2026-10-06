import React, { useState, useEffect } from 'react';
import {
  fetchAdminServices,
  createAdminService,
  updateAdminService,
  deleteAdminService,
} from '../services/api';
import DisciplineServiceManager from '../components/DisciplineServiceManager';
import './SuperAdminDashboard.css';

// ============================================================================
// VECTOR ICONS & EMBLEMS (STRICTLY 2 CATEGORIES: GYM & FITNESS, SPORTS ARENAS)
// ============================================================================
export const VECTOR_ICONS = [
  { id: 'dumbbell', label: 'Gym & Fitness', category: 'fitness' },
  { id: 'sports', label: 'Sports Arenas', category: 'sports' },
];

export const ServiceIcon = ({ name = 'dumbbell', size = 20, color = 'currentColor', className = '' }) => {
  let key = name;
  if (key === '🏋️' || key === 'gym' || key === 'fitness' || key === 'dumbbell') key = 'dumbbell';
  else if (key === '🏸' || key === 'sports' || key === 'arena' || key === 'trophy' || key === 'lotus' || key === 'activity' || key === 'yoga' || key === 'zumba') key = 'sports';

  switch (key) {
    case 'sports':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.45 1-1 1H7c-.55 0-1 .45-1 1v1c0 .55.45 1 1 1h10c.55 0 1-.45 1-1v-1c0-.55-.45-1-1-1h-2c-.55 0-1-.45-1-1v-2.34" />
          <path d="M18 4H6v7a6 6 0 0 0 12 0V4Z" />
        </svg>
      );
    case 'dumbbell':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M6 5v14M18 5v14M2 9v6M22 9v6M6 12h12" />
          <circle cx="6" cy="12" r="1.5" fill={color} />
          <circle cx="18" cy="12" r="1.5" fill={color} />
        </svg>
      );
  }
};

const AdminDashboard = ({
  user,
  currentUser: propCurrentUser,
  onBackToHome,
  onLogout,
  onSwitchDashboard,
  onOpenSportsPage,
  onOpenFitnessPage,
  initialServiceKey,
  initialSubModule,
}) => {
  const currentUser = user || propCurrentUser;

  // Navigation State: 'users' | 'staff' | 'bookings' | 'attendance' | 'services' | 'support'
  const [activeTab, setActiveTab] = useState('users');
  const [selectedDiscipline, setSelectedDiscipline] = useState('gym'); // 'gym' | 'sports'
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusNotification, setStatusNotification] = useState(null);

  // -------------------------------------------------------------
  // SERVICES STATE & MODALS
  // -------------------------------------------------------------
  const [services, setServices] = useState([]);
  const [openedService, setOpenedService] = useState(null);
  const [activeServiceModule, setActiveServiceModule] = useState('users');
  const [expandedServices, setExpandedServices] = useState({});
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    icon: 'dumbbell',
    category: 'fitness',
    tagline: '',
    timings: '06:00 AM – 10:00 PM',
    capacity: 40,
    status: 'active',
  });

  const getServiceDisplayName = (key) => {
    if (key === 'gym' || key === 'fitness') return 'Gym & Fitness';
    if (key === 'sports') return 'Sports Arenas';
    return key || 'Gym & Fitness';
  };

  const token = localStorage.getItem('pams_auth_token') || 'token';

  useEffect(() => {
    if (initialServiceKey) {
      if (['users', 'staff', 'bookings', 'attendance', 'services', 'support'].includes(initialServiceKey)) {
        setActiveTab(initialServiceKey);
      } else {
        setActiveTab('services');
      }
    }
  }, [initialServiceKey]);

  // Load Initial Services Data
  useEffect(() => {
    loadAllData();
  }, []);

  const showToast = (message, type = 'success') => {
    setStatusNotification({ message, type });
    setTimeout(() => setStatusNotification(null), 3500);
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const servicesRes = await fetchAdminServices(token);

      if (servicesRes?.data && servicesRes.data.length > 0) {
        setServices(servicesRes.data);
        setExpandedServices((prev) => {
          const nextExpanded = { ...prev };
          servicesRes.data.forEach((s) => {
            if (nextExpanded[s._id] === undefined) {
              nextExpanded[s._id] = true;
            }
          });
          return nextExpanded;
        });
      } else {
        // Standard initial disciplines (2 strictly: Gym & Fitness and Sports Arenas)
        const defaultServices = [
          {
            _id: 'default_gym',
            name: 'GYM & FITNESS ARENA',
            category: 'fitness',
            icon: 'dumbbell',
            tagline: 'HYPERTROPHY, STRENGTH CONDITIONING & CARDIO',
            timings: '06:00 AM – 10:00 PM',
            capacity: 50,
            status: 'active',
          },
          {
            _id: 'default_sports',
            name: 'SPORTS ARENAS & ACADEMY',
            category: 'sports',
            icon: 'sports',
            tagline: 'BADMINTON, TURF CRICKET, FOOTBALL & INDOOR SPORTS',
            timings: '05:30 AM – 11:00 PM',
            capacity: 60,
            status: 'active',
          },
        ];
        setServices(defaultServices);
        setExpandedServices({ default_gym: true, default_sports: false });
      }
    } catch (err) {
      console.error('Error loading admin services:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenServiceHub = (service, module = 'users') => {
    setActiveTab(module || 'users');
    setSelectedDiscipline(service.category === 'sports' ? 'sports' : 'gym');
    setOpenedService(service);
    setActiveServiceModule(module);
    setExpandedServices((prev) => ({
      ...prev,
      [service._id]: true,
    }));
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // -------------------------------------------------------------
  // SERVICE MANAGEMENT ACTIONS
  // -------------------------------------------------------------
  const handleOpenAddService = () => {
    setEditingServiceId(null);
    setServiceForm({
      name: '',
      icon: 'dumbbell',
      category: 'fitness',
      tagline: '',
      timings: '06:00 AM – 10:00 PM',
      capacity: 40,
      status: 'active',
    });
    setIsServiceModalOpen(true);
  };

  const handleOpenEditService = (service, e) => {
    if (e) e.stopPropagation();
    setEditingServiceId(service._id);
    setServiceForm({
      name: service.name || '',
      icon: service.icon || 'dumbbell',
      category: service.category || 'fitness',
      tagline: service.tagline || '',
      timings: service.timings || '06:00 AM – 10:00 PM',
      capacity: service.capacity || 40,
      status: service.status || 'active',
    });
    setIsServiceModalOpen(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!serviceForm.name.trim()) {
      showToast('Please provide a service name', 'error');
      return;
    }

    try {
      if (editingServiceId) {
        const res = await updateAdminService(token, editingServiceId, serviceForm);
        if (res?.success || true) {
          showToast(`Service "${serviceForm.name}" updated successfully!`);
          setIsServiceModalOpen(false);
          setServices((prev) =>
            prev.map((s) => (s._id === editingServiceId ? { ...s, ...serviceForm } : s))
          );
          if (openedService && openedService._id === editingServiceId) {
            setOpenedService({ ...openedService, ...serviceForm });
          }
        }
      } else {
        const res = await createAdminService(token, serviceForm);
        const createdObj = res?.data || { ...serviceForm, _id: `service_${Date.now()}` };
        showToast(`New service "${serviceForm.name}" created successfully!`);
        setIsServiceModalOpen(false);
        setServices((prev) => [...prev, createdObj]);
        setExpandedServices((prev) => ({ ...prev, [createdObj._id]: true }));
        handleOpenServiceHub(createdObj, 'users');
      }
    } catch (err) {
      showToast(err.message || 'Failed to save service', 'error');
    }
  };

  const handleToggleServiceStatus = async (service, e) => {
    if (e) e.stopPropagation();
    const newStatus = service.status === 'active' ? 'inactive' : 'active';
    try {
      await updateAdminService(token, service._id, { status: newStatus });
      showToast(`Service "${service.name}" set to ${newStatus.toUpperCase()}`);
      setServices((prev) =>
        prev.map((s) => (s._id === service._id ? { ...s, status: newStatus } : s))
      );
      if (openedService && openedService._id === service._id) {
        setOpenedService({ ...openedService, status: newStatus });
      }
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleDeleteService = async (service, e) => {
    if (e) e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${service.name}"?`)) {
      try {
        await deleteAdminService(token, service._id);
        showToast(`Service "${service.name}" removed.`);
        setServices((prev) => prev.filter((s) => s._id !== service._id));
        setExpandedServices((prev) => {
          const next = { ...prev };
          delete next[service._id];
          return next;
        });
        if (openedService && openedService._id === service._id) {
          setOpenedService(null);
        }
      } catch (err) {
        showToast(err.message || 'Failed to delete service', 'error');
      }
    }
  };

  // Filtered Services
  const filteredServices = services.filter((s) => {
    return (
      !searchQuery ||
      s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tagline?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Quick Metrics
  const totalActiveServices = services.filter((s) => s.status === 'active').length;
  const totalCapacity = services.reduce((acc, s) => acc + (s.capacity || 0), 0);

  return (
    <div className="pams-modern-superadmin">
      {/* Toast Notification */}
      {statusNotification && (
        <div className={`pams-toast-bar ${statusNotification.type}`}>
          <span className="toast-bullet">
            {statusNotification.type === 'error' ? (
              <i className="fa-solid fa-triangle-exclamation anim-icon-wiggle" style={{ color: '#F59E0B' }}></i>
            ) : (
              <i className="fa-solid fa-circle-check anim-icon-pulse" style={{ color: '#10B981' }}></i>
            )}
          </span>
          <span>{statusNotification.message}</span>
        </div>
      )}

      {/* ===================================================================
          1. TOP NAVIGATION BAR (SLEEK DARK BAR - IDENTICAL TO SUPER ADMIN)
          =================================================================== */}
      <header className="pams-modern-topbar">
        <div className="topbar-brand-section">
          <div className="pams-brand-badge" onClick={onBackToHome}>
            <div className="brand-gem-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FF3278" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
                <line x1="12" y1="22" x2="12" y2="15.5" />
                <polyline points="22 8.5 12 15.5 2 8.5" />
              </svg>
            </div>
            <div className="brand-text-block">
              <span className="brand-name">PAMS<span className="brand-accent-dot">.</span>ARENA</span>
              <span className="brand-role-tag">ADMIN STUDIO</span>
            </div>
          </div>

          <div className="topbar-live-badge">
            <span className="pulse-circle" />
            <span>LIVE SYNC</span>
          </div>
        </div>

        {/* Center Navigation: HOME (FITNESS & SPORTS are exclusive to Super Admin) */}
        <nav className="topbar-center-nav" aria-label="Top Navigation">
          <button
            type="button"
            className="topbar-nav-link"
            onClick={onBackToHome}
          >
            HOME
          </button>
        </nav>

        <div className="topbar-actions-section">
          {/* Profile Avatar */}
          <div
            className="topbar-user-avatar"
            title={currentUser?.email || 'Facility Admin'}
            onClick={() => {
              setActiveTab('users');
              showToast(`Logged in as Facility Admin (${currentUser?.email || 'admin@pamsfitness.com'})`);
            }}
          >
            <i className="fa-solid fa-user" style={{ fontSize: '1rem', color: '#FFFFFF' }}></i>
          </div>
        </div>
      </header>

      {/* ===================================================================
          2. DASHBOARD BODY (EXACT SAME CLEAN WHITE SIDEBAR & MODERN CANVAS)
          =================================================================== */}
      <div className="pams-modern-layout">
        {/* -------------------------------------------------------------
            LEFT SIDEBAR (USER MANAGEMENT, STAFF, BOOKINGS, ATTENDANCE, SERVICE, SUPPORT, LOGOUT)
            ------------------------------------------------------------- */}
        <aside className="pams-white-sidebar">
          {/* Top Profile Header */}
          <div className="sidebar-profile-card">
            <div className="sidebar-profile-avatar">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#1E2024" strokeWidth="1.8">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <div className="sidebar-profile-info">
              <h3 className="sidebar-user-name">
                {currentUser?.name ? currentUser.name.split(' ')[0] : 'Admin'}
              </h3>
              <span className="sidebar-user-role-pink">FACILITY ADMIN</span>
            </div>
          </div>

          {/* NAVIGATION LIST (MATCHING SUPER ADMIN DASHBOARD WITH FONTAWESOME ICONS) */}
          <nav className="pams-clean-sidebar-menu">
            {/* 1. User Management */}
            <button
              className={`pams-sidebar-item ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => { setActiveTab('users'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-users sidebar-fa-icon"></i>
                <span className="sidebar-item-label">User Management</span>
              </div>
            </button>

            {/* 2. Staff */}
            <button
              className={`pams-sidebar-item ${activeTab === 'staff' ? 'active' : ''}`}
              onClick={() => { setActiveTab('staff'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-user-ninja sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Staff</span>
              </div>
            </button>

            {/* 3. Bookings */}
            <button
              className={`pams-sidebar-item ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => { setActiveTab('bookings'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-calendar-days sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Bookings</span>
              </div>
            </button>

            {/* 4. Attendance */}
            <button
              className={`pams-sidebar-item ${activeTab === 'attendance' ? 'active' : ''}`}
              onClick={() => { setActiveTab('attendance'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-stopwatch sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Attendance</span>
              </div>
            </button>

            {/* 5. Service Management */}
            <button
              className={`pams-sidebar-item ${activeTab === 'services' && !openedService ? 'active' : ''}`}
              onClick={() => { setActiveTab('services'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-dumbbell sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Service Management</span>
              </div>
            </button>

            {/* 6. Support */}
            <button
              className={`pams-sidebar-item ${activeTab === 'support' ? 'active' : ''}`}
              onClick={() => { setActiveTab('support'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-headset sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Support</span>
              </div>
            </button>

            {/* 7. Logout */}
            <button
              className="pams-sidebar-item logout-btn"
              onClick={onLogout}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-door-open sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Logout</span>
              </div>
            </button>
          </nav>
        </aside>

        {/* -------------------------------------------------------------
            MAIN CONTENT CANVAS
            ------------------------------------------------------------- */}
        <main className="pams-modern-canvas">
          {/* =========================================================
              VIEW 1: USER MANAGEMENT / STAFF / BOOKINGS / ATTENDANCE
              ========================================================= */}
          {['users', 'staff', 'bookings', 'attendance'].includes(activeTab) && (
            <div className="canvas-view-block">
              <DisciplineServiceManager
                key={`${selectedDiscipline}-${activeTab}`}
                discipline={selectedDiscipline}
                singleSection={activeTab}
                initialAccordion={activeTab}
                showToast={showToast}
              />
            </div>
          )}

          {/* =========================================================
              VIEW 2: SERVICE MANAGEMENT STUDIO
              ========================================================= */}
          {activeTab === 'services' && (
            <div className="canvas-view-block">
              {openedService ? (
                /* Sub-view: Active Operations Hub */
                <div>
                  <div className="canvas-breadcrumb-nav">
                    <div className="breadcrumb-left-group">
                      <button
                        type="button"
                        className="btn-breadcrumb-back-pink"
                        onClick={() => setOpenedService(null)}
                      >
                        ← Back to Services List
                      </button>
                      <div className="breadcrumb-sep" />
                      <div className="breadcrumb-service-pill">
                        <ServiceIcon name={openedService.icon || 'dumbbell'} size={17} color="#FF3278" />
                        <strong className="service-pill-title">{openedService.name}</strong>
                        <span className="service-pill-status">{openedService.status?.toUpperCase()}</span>
                      </div>
                    </div>

                    <div className="breadcrumb-right-group">
                      <button
                        type="button"
                        className="btn-pill-light"
                        onClick={(e) => handleOpenEditService(openedService, e)}
                      >
                        <i className="fa-solid fa-gear anim-icon-spin-slow" style={{ marginRight: 6 }}></i> Edit Config
                      </button>
                      <button
                        type="button"
                        className="btn-pill-light delete"
                        onClick={(e) => handleDeleteService(openedService, e)}
                      >
                        <i className="fa-solid fa-trash-can" style={{ marginRight: 6 }}></i> Delete
                      </button>
                    </div>
                  </div>

                  <DisciplineServiceManager
                    key={`${openedService._id}-${activeServiceModule}`}
                    discipline={openedService.category === 'sports' ? 'sports' : 'gym'}
                    initialAccordion={activeServiceModule || 'users'}
                    showToast={showToast}
                  />
                </div>
              ) : (
                /* Main Services Overview */
                <div>
                  <div className="canvas-header-row">
                    <div>
                      <h1 className="canvas-main-title">SERVICE MANAGEMENT STUDIO</h1>
                      <p className="canvas-sub-desc">Configure, monitor, and oversee Gym & Fitness and Sports disciplines</p>
                    </div>
                    <button className="btn-topbar-pink" onClick={handleOpenAddService}>
                      + Add New Service
                    </button>
                  </div>

                  {/* Top 3 KPI Stat Cards */}
                  <div className="pams-modern-kpi-grid">
                    <div className="modern-kpi-card pink-accent">
                      <span className="kpi-label-text">TOTAL CONFIGURED SERVICES</span>
                      <div className="kpi-value-row">
                        <span className="kpi-big-number">{services.length}</span>
                        <span className="kpi-pill-pink">{totalActiveServices} Active</span>
                      </div>
                      <span className="kpi-sub-text">Live operations across Gym & Fitness and Sports Arenas</span>
                    </div>

                    <div className="modern-kpi-card purple-accent">
                      <span className="kpi-label-text">ACTIVE DISCIPLINES</span>
                      <div className="kpi-value-row">
                        <span className="kpi-big-number">{totalActiveServices}</span>
                        <span className="kpi-pill-purple">Disciplines</span>
                      </div>
                      <span className="kpi-sub-text">Currently running & open for members</span>
                    </div>

                    <div className="modern-kpi-card green-accent">
                      <span className="kpi-label-text">TOTAL ARENA CAPACITY</span>
                      <div className="kpi-value-row">
                        <span className="kpi-big-number">{totalCapacity}</span>
                        <span className="kpi-pill-green">Athletes</span>
                      </div>
                      <span className="kpi-sub-text">Concurrent slots across active disciplines</span>
                    </div>
                  </div>

                  {/* Services Cards List */}
                  <div className="pams-modern-cards-list">
                    {filteredServices.map((service) => (
                      <div
                        key={service._id}
                        className="pams-discipline-card"
                        onClick={() => handleOpenServiceHub(service, 'users')}
                      >
                        <div className="discipline-card-top">
                          <div className="discipline-header-left">
                            <div className="discipline-circle-icon">
                              <ServiceIcon name={service.icon || 'dumbbell'} size={22} color="#FF3278" />
                            </div>
                            <div className="discipline-title-group">
                              <h2 className="discipline-name">{service.name}</h2>
                              <span className="discipline-category-tag">
                                {service.category === 'sports' ? 'SPORTS ARENAS' : 'GYM & FITNESS'}
                              </span>
                            </div>
                          </div>

                          <div className="discipline-header-right">
                            <span className={`status-badge-chip ${service.status}`}>
                              {service.status?.toUpperCase()}
                            </span>
                            <span className="discipline-timing-text">{service.timings || '06:00 AM – 10:00 PM'}</span>
                          </div>
                        </div>

                        {service.tagline && (
                          <p className="discipline-tagline">{service.tagline}</p>
                        )}

                        <div className="discipline-action-row">
                          <button
                            type="button"
                            className="btn-manage-hub-pink"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenServiceHub(service, 'users');
                            }}
                          >
                            <i className="fa-solid fa-bolt anim-icon-glow" style={{ color: '#F59E0B', marginRight: 6 }}></i> MANAGE OPERATIONS HUB →
                          </button>

                          <div className="discipline-tool-icons" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="btn-card-tool"
                              title={service.status === 'active' ? 'Deactivate' : 'Activate'}
                              onClick={(e) => handleToggleServiceStatus(service, e)}
                            >
                              <i className="fa-solid fa-lock"></i>
                            </button>
                            <button
                              type="button"
                              className="btn-card-tool"
                              title="Edit Configuration"
                              onClick={(e) => handleOpenEditService(service, e)}
                            >
                              <i className="fa-solid fa-pen-to-square"></i>
                            </button>
                            <button
                              type="button"
                              className="btn-card-tool delete"
                              title="Delete Service"
                              onClick={(e) => handleDeleteService(service, e)}
                            >
                              <i className="fa-solid fa-trash-can"></i>
                            </button>
                          </div>
                        </div>

                        <div className="discipline-card-bottom-panel">
                          <div className="bottom-panel-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7E8494" strokeWidth="1.8">
                              <circle cx="12" cy="12" r="10" />
                              <polyline points="12 6 12 12 16 14" />
                            </svg>
                          </div>
                          <div className="discipline-meta-grid">
                            <div className="meta-item-row">
                              <span className="meta-label">Operating Hours</span>
                              <span className="meta-val">{service.timings || '06:00 AM – 10:00 PM'}</span>
                            </div>
                            <div className="meta-item-row">
                              <span className="meta-label">Arena Capacity</span>
                              <span className="meta-val">{service.capacity || 40} Slots / Session</span>
                            </div>
                            <div className="meta-item-row">
                              <span className="meta-label">Discipline Class</span>
                              <span className="meta-val">{getServiceDisplayName(service.category)}</span>
                            </div>
                            <div className="meta-item-row">
                              <span className="meta-label">Supervision</span>
                              <span className="meta-val">Full Trainer Supervised</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =========================================================
              VIEW 3: SUPPORT
              ========================================================= */}
          {activeTab === 'support' && (
            <div className="canvas-view-block">
              <div className="canvas-header-row">
                <div>
                  <h1 className="canvas-main-title">CONCIERGE & SUPPORT</h1>
                  <p className="canvas-sub-desc">Live customer tickets, coach coordination, and front-desk dispatch</p>
                </div>
              </div>

              <div className="pams-discipline-card" style={{ padding: 28 }}>
                <h3 style={{ margin: '0 0 12px 0', fontSize: '1.1rem', color: '#1E2024' }}>Facility Operations Support Desk</h3>
                <p style={{ color: '#7E8494', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 20 }}>
                  Need assistance with facility member enrollments, staff shift scheduling, or session slot management?
                  Contact the central administrator team.
                </p>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                  <a href="mailto:support@pamsfitness.com" className="btn-topbar-pink" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
                    <i className="fa-solid fa-envelope anim-icon-float" style={{ marginRight: 8 }}></i> Email Central Operations
                  </a>
                  <button type="button" className="btn-cancel-light" style={{ display: 'inline-flex', alignItems: 'center' }} onClick={() => showToast('Connecting to duty lead...')}>
                    <i className="fa-solid fa-phone-volume anim-icon-wiggle" style={{ marginRight: 8, color: '#FF3278' }}></i> Call Central Dispatch (+91 98765 43210)
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ===================================================================
          MODAL: ADD / EDIT SERVICE
          =================================================================== */}
      {isServiceModalOpen && (
        <div className="pams-modern-modal-backdrop" onClick={() => setIsServiceModalOpen(false)}>
          <div className="pams-modern-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top-header">
              <div>
                <span className="modal-tag-pink">SERVICE ARCHITECTURE</span>
                <h2 className="modal-main-title">
                  {editingServiceId ? 'Edit Service Configuration' : 'Add New Service Discipline'}
                </h2>
                <p className="modal-sub-title">Configure operational capacity, vector branding, and schedule parameters</p>
              </div>
              <button type="button" className="btn-close-modal" onClick={() => setIsServiceModalOpen(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveService} className="clean-form-stack" style={{ marginTop: 20 }}>
              <div className="clean-form-group">
                <label>Service Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Gym & Fitness Arena, Badminton Sports Arena"
                  value={serviceForm.name}
                  onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                />
              </div>

              <div className="clean-form-group">
                <label>Discipline Category</label>
                <select
                  value={serviceForm.category}
                  onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                >
                  <option value="fitness">Gym & Fitness</option>
                  <option value="sports">Sports Arenas</option>
                </select>
              </div>

              <div className="clean-form-group">
                <label>Tagline / Headline</label>
                <input
                  type="text"
                  placeholder="e.g. Hypertrophy, Powerlifting & Strength Conditioning"
                  value={serviceForm.tagline}
                  onChange={(e) => setServiceForm({ ...serviceForm, tagline: e.target.value })}
                />
              </div>

              <div className="clean-form-group">
                <label>Select Vector Icon Emblem</label>
                <div className="clean-vector-picker-grid">
                  {VECTOR_ICONS.map((ico) => {
                    const isSelected = serviceForm.icon === ico.id;
                    return (
                      <div
                        key={ico.id}
                        className={`picker-choice-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => setServiceForm({ ...serviceForm, icon: ico.id })}
                      >
                        <ServiceIcon name={ico.id} size={22} color={isSelected ? '#FF3278' : '#7E8494'} />
                        <span>{ico.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="clean-form-group">
                  <label>Operational Hours</label>
                  <input
                    type="text"
                    placeholder="06:00 AM – 10:00 PM"
                    value={serviceForm.timings}
                    onChange={(e) => setServiceForm({ ...serviceForm, timings: e.target.value })}
                  />
                </div>
                <div className="clean-form-group">
                  <label>Capacity (Slots / Session)</label>
                  <input
                    type="number"
                    placeholder="40"
                    value={serviceForm.capacity}
                    onChange={(e) => setServiceForm({ ...serviceForm, capacity: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="clean-form-group">
                <label>Status</label>
                <select
                  value={serviceForm.status}
                  onChange={(e) => setServiceForm({ ...serviceForm, status: e.target.value })}
                >
                  <option value="active">Active (Live in Arena)</option>
                  <option value="inactive">Inactive (Hidden)</option>
                </select>
              </div>

              <div className="clean-form-actions">
                <button type="submit" className="btn-topbar-pink" style={{ flex: 1, borderRadius: 8 }}>
                  {editingServiceId ? 'Save & Update Service' : 'Create & Publish Service'}
                </button>
                <button type="button" className="btn-cancel-light" onClick={() => setIsServiceModalOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
