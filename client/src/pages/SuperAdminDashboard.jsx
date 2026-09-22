import React, { useState, useEffect } from 'react';
import {
  fetchAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  fetchAdminServices,
  createAdminService,
  updateAdminService,
  deleteAdminService,
} from '../services/api';
import ServicesMenuDropdown from '../components/ServicesMenuDropdown';
import DisciplineServiceManager from '../components/DisciplineServiceManager';
import './SuperAdminDashboard.css';

// ============================================================================
// ONLY 3 DISCIPLINES: GYM, YOGA, ZUMBA
// ============================================================================
export const VECTOR_ICONS = [
  { id: 'dumbbell', label: 'Gym & Strength', category: 'fitness' },
  { id: 'lotus', label: 'Yoga & Mindfulness', category: 'yoga' },
  { id: 'activity', label: 'Zumba & Dance', category: 'dance' },
];

export const ServiceIcon = ({ name = 'dumbbell', size = 20, color = 'currentColor', className = '' }) => {
  let key = name;
  if (key === '🏋️' || key === 'gym') key = 'dumbbell';
  else if (key === '🧘' || key === 'yoga') key = 'lotus';
  else if (key === '💃' || key === 'zumba' || key === 'dance') key = 'activity';

  switch (key) {
    case 'dumbbell':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M6 5v14M18 5v14M2 9v6M22 9v6M6 12h12" />
        </svg>
      );
    case 'lotus':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 3c-2.5 4-5 7-5 10a5 5 0 0 0 10 0c0-3-2.5-6-5-10z" />
          <path d="M7 13c-2.5-1-4.5-1-6 1 2 4 5.5 5 8 5" />
          <path d="M17 13c2.5-1 4.5-1 6 1-2 4-5.5 5-8 5" />
        </svg>
      );
    case 'activity':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      );
  }
};

const SuperAdminDashboard = ({
  currentUser,
  onBackToHome,
  onLogout,
  onSwitchDashboard,
  initialServiceKey,
}) => {
  // Navigation State: 'services' | 'admin'
  const [activeTab, setActiveTab] = useState('services');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusNotification, setStatusNotification] = useState(null);

  // -------------------------------------------------------------
  // SERVICES STATE & MODALS
  // -------------------------------------------------------------
  const [services, setServices] = useState([]);
  const [openedService, setOpenedService] = useState(null); // Active service workspace view
  const [activeServiceModule, setActiveServiceModule] = useState('users'); // 'users' | 'staff' | 'bookings' | 'attendance'
  const [expandedServices, setExpandedServices] = useState({});
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    icon: 'dumbbell',
    category: 'fitness',
    tagline: '',
    timings: '06:00 AM - 10:00 PM',
    capacity: 40,
    status: 'active',
  });

  // -------------------------------------------------------------
  // ADMIN & USER STATE & MODALS
  // -------------------------------------------------------------
  const generateRandomPassword = () => {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const smalls = 'abcdefghijkmnopqrstuvwxyz';
    const nums = '23456789';
    let rand = '';
    for (let i = 0; i < 4; i++) {
      rand += letters.charAt(Math.floor(Math.random() * letters.length));
      rand += nums.charAt(Math.floor(Math.random() * nums.length));
    }
    return `Pams@${rand}`;
  };

  const [users, setUsers] = useState([]);
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: generateRandomPassword(),
    role: 'admin',
    assignedService: 'gym',
    status: 'active',
  });

  const [copiedPassword, setCopiedPassword] = useState(false);

  const handleCopyPassword = () => {
    if (newUserForm.password) {
      navigator.clipboard.writeText(newUserForm.password);
      setCopiedPassword(true);
      setTimeout(() => setCopiedPassword(false), 2000);
    }
  };

  const handleOpenAddAdmin = () => {
    setCopiedPassword(false);
    setNewUserForm({
      name: '',
      email: '',
      phone: '',
      password: generateRandomPassword(),
      role: 'admin',
      assignedService: 'gym',
      status: 'active',
    });
    setActiveTab('add-admin');
    setOpenedService(null);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getServiceDisplayName = (key) => {
    if (key === 'gym' || key === 'fitness') return 'Gym & Strength';
    if (key === 'yoga') return 'Yoga & Mindfulness';
    if (key === 'zumba' || key === 'dance') return 'Zumba & Dance';
    if (key === 'all') return 'All Disciplines';
    return key || 'Gym & Strength';
  };

  const token = localStorage.getItem('pams_auth_token') || 'token';

  useEffect(() => {
    if (initialServiceKey) {
      if (initialServiceKey === 'admin' || initialServiceKey === 'users') {
        setActiveTab('admin');
        setOpenedService(null);
      } else {
        setActiveTab('services');
      }
    }
  }, [initialServiceKey]);

  // Load Initial Data
  useEffect(() => {
    loadAllData();
  }, []);

  const showToast = (message, type = 'success') => {
    setStatusNotification({ message, type });
    setTimeout(() => setStatusNotification(null), 3500);
  };

  const loadAllData = async () => {
    setLoading(true);
    // Purge any legacy dummy admin users cache
    localStorage.removeItem('pams_admin_users');
    try {
      const [servicesRes, usersRes] = await Promise.all([
        fetchAdminServices(token),
        fetchAdminUsers(token),
      ]);

      if (servicesRes?.data) {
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
      }
      if (usersRes?.data) {
        setUsers(usersRes.data);
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenServiceHub = (service, module = 'users') => {
    setActiveTab('services');
    setOpenedService(service);
    setActiveServiceModule(module);
    setExpandedServices((prev) => ({
      ...prev,
      [service._id]: true,
    }));
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectService = (serviceKey) => {
    if (serviceKey === 'fitness' || serviceKey === 'services') {
      setActiveTab('services');
      setOpenedService(null);
      return;
    }
    if (onSwitchDashboard) {
      onSwitchDashboard(serviceKey);
    }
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
      timings: '06:00 AM - 10:00 PM',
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
      timings: service.timings || '06:00 AM - 10:00 PM',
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
        if (res.success) {
          showToast(`Service "${serviceForm.name}" updated successfully!`);
          setIsServiceModalOpen(false);
          loadAllData();
          if (openedService && openedService._id === editingServiceId) {
            setOpenedService({ ...openedService, ...serviceForm });
          }
        }
      } else {
        const res = await createAdminService(token, serviceForm);
        if (res.success) {
          showToast(`New service "${serviceForm.name}" created successfully!`);
          setIsServiceModalOpen(false);
          await loadAllData();
          if (res.data?._id) {
            setExpandedServices((prev) => ({ ...prev, [res.data._id]: true }));
            handleOpenServiceHub(res.data, 'users');
          }
        }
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

  // -------------------------------------------------------------
  // ADMIN & SERVICE ASSIGNMENT ACTIONS
  // -------------------------------------------------------------
  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.email.trim()) {
      showToast('Please provide administrator name and email address', 'error');
      return;
    }

    const currentPwd = newUserForm.password || generateRandomPassword();

    try {
      const res = await createAdminUser(token, {
        ...newUserForm,
        password: currentPwd,
        role: 'admin',
      });
      if (res.success) {
        showToast(`Administrator ${newUserForm.name} created! Credentials sent to ${newUserForm.email}`);
        setActiveTab('admin');
        setNewUserForm({
          name: '',
          email: '',
          phone: '',
          password: generateRandomPassword(),
          role: 'admin',
          assignedService: 'gym',
          status: 'active',
        });
        loadAllData();
      }
    } catch (err) {
      showToast(err.message || 'Failed to create administrator', 'error');
    }
  };

  const handleCycleService = async (user) => {
    const cycleMap = {
      gym: 'yoga',
      fitness: 'yoga',
      yoga: 'zumba',
      zumba: 'all',
      dance: 'all',
      all: 'gym',
    };
    const nextSrv = cycleMap[user.assignedService || 'gym'] || 'gym';

    try {
      await updateAdminUser(token, user._id, { assignedService: nextSrv });
      showToast(`Assigned ${user.name} to ${getServiceDisplayName(nextSrv)}`);
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, assignedService: nextSrv } : u))
      );
    } catch (err) {
      showToast(err.message || 'Failed to update assigned service', 'error');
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
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleDeleteUser = async (user) => {
    if (window.confirm(`Are you sure you want to delete ${user.name}?`)) {
      try {
        await deleteAdminUser(token, user._id);
        showToast(`User ${user.name} removed successfully.`);
        setUsers((prev) => prev.filter((u) => u._id !== user._id));
      } catch (err) {
        showToast(err.message || 'Failed to delete user', 'error');
      }
    }
  };

  // Filtered Services
  const filteredServices = services.filter((s) => {
    const matchSearch =
      !searchQuery ||
      s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tagline?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSearch;
  });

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

  // Quick Metrics
  const totalActiveServices = services.filter((s) => s.status === 'active').length;
  const totalCapacity = services.reduce((acc, s) => acc + (s.capacity || 0), 0);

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
          SIDEBAR NAVIGATION (SERVICE MANAGEMENT & ADMIN MANAGEMENT ONLY)
          =================================================================== */}
      <aside className="admin-sidebar">
        <div>
          <div className="admin-sidebar-brand" onClick={onBackToHome}>
            <div className="brand-icon-box">
              <svg width="22" height="22" viewBox="0 0 40 40" fill="none">
                <path d="M8 32V8L22 8C27.5228 8 32 12.4772 32 18C32 23.5228 27.5228 28 22 28H14" stroke="#FF2E3B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 20L25 32" stroke="#FF2E3B" strokeWidth="4.5" strokeLinecap="round" />
              </svg>
            </div>
            <div className="brand-info-titles">
              <span className="brand-super-title">PAMS ARENA</span>
              <span className="brand-super-badge">SUPER ADMIN HUB</span>
            </div>
          </div>

          <nav className="admin-nav-list" style={{ marginTop: 18 }}>
            {/* 1. SERVICE MANAGEMENT OVERVIEW */}
            <button
              className={`admin-nav-item ${activeTab === 'services' && !openedService ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('services');
                setOpenedService(null);
                setSearchQuery('');
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
              Service Management
            </button>

            {/* FITNESS SERVICES CATEGORY - ONLY SERVICES ADDED BY SUPER ADMIN */}
            <div className="sidebar-services-category" style={{ margin: '6px 0 10px 0' }}>
              <div className="sidebar-category-header">
                <span>Fitness Services</span>
                {services.length > 0 && <span className="sidebar-category-badge">{services.length}</span>}
              </div>

              {services.length === 0 ? (
                <div className="sidebar-empty-hint">
                  No services added yet
                </div>
              ) : (
                services.map((srv) => {
                  const isServiceActive = openedService?._id === srv._id;
                  const isExpanded = expandedServices[srv._id] ?? true;

                  return (
                    <div key={srv._id} className="sidebar-accordion-group">
                      <div
                        className={`sidebar-accordion-header-btn ${isServiceActive ? 'active' : ''} ${isExpanded ? 'expanded' : ''}`}
                        onClick={() => {
                          setExpandedServices((prev) => ({
                            ...prev,
                            [srv._id]: !isExpanded,
                          }));
                          if (!isServiceActive) {
                            handleOpenServiceHub(srv, 'users');
                          }
                        }}
                      >
                        <div className="sidebar-accordion-left">
                          <ServiceIcon name={srv.icon || 'dumbbell'} size={15} color={isServiceActive ? '#FF2E3B' : '#94A3B8'} />
                          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>{srv.name}</span>
                        </div>
                        <span
                          className="sidebar-accordion-toggle-arrow"
                          style={{
                            transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                            transition: 'transform 0.2s ease',
                          }}
                        >
                          ›
                        </span>
                      </div>

                      {/* Accordance Sublinks: User Management, Staff, Bookings, Attendance */}
                      {isExpanded && (
                        <div className="sidebar-accordion-sublinks">
                          <button
                            type="button"
                            className={`sidebar-sublink-btn ${isServiceActive && activeServiceModule === 'users' ? 'active' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenServiceHub(srv, 'users');
                            }}
                          >
                            <span className="sublink-icon">👥</span>
                            <span className="sublink-text">User Management</span>
                          </button>

                          <button
                            type="button"
                            className={`sidebar-sublink-btn ${isServiceActive && activeServiceModule === 'staff' ? 'active' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenServiceHub(srv, 'staff');
                            }}
                          >
                            <span className="sublink-icon">🥋</span>
                            <span className="sublink-text">Staff</span>
                          </button>

                          <button
                            type="button"
                            className={`sidebar-sublink-btn ${isServiceActive && activeServiceModule === 'bookings' ? 'active' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenServiceHub(srv, 'bookings');
                            }}
                          >
                            <span className="sublink-icon">📅</span>
                            <span className="sublink-text">Bookings</span>
                          </button>

                          <button
                            type="button"
                            className={`sidebar-sublink-btn ${isServiceActive && activeServiceModule === 'attendance' ? 'active' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenServiceHub(srv, 'attendance');
                            }}
                          >
                            <span className="sublink-icon">⏱️</span>
                            <span className="sublink-text">Attendance</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* 2. ADMIN MANAGEMENT */}
            <button
              className={`admin-nav-item ${activeTab === 'admin' || activeTab === 'add-admin' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('admin');
                setOpenedService(null);
                setSearchQuery('');
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              Admin Management
            </button>
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <button type="button" className="btn-sidebar-website" onClick={onBackToHome}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
            Back to Website
          </button>

          <div className="admin-user-profile-pill">
            <div className="admin-avatar" style={{ background: '#FF2E3B' }}>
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
                {activeTab === 'services' && (openedService ? `${openedService.name} Operations Hub` : 'Service Management Studio')}
                {activeTab === 'admin' && 'Administrator & User Authority Manager'}
                {activeTab === 'add-admin' && 'Add Administrator & Service Assignment'}
              </h1>
              <p>
                {activeTab === 'services' && (openedService ? `Live operational module suite for ${openedService.name}` : 'Configure, publish and manage Gym, Yoga, and Zumba disciplines')}
                {activeTab === 'admin' && 'Manage system administrators, staff authority, and user permission tiers'}
                {activeTab === 'add-admin' && 'Configure new administrator credentials and assign operational discipline scope'}
              </p>
            </div>
            <div className="admin-live-pulse-badge">
              <span className="pulse-dot" /> LIVE SYNC
            </div>
          </div>

          <div className="admin-top-right">
            {/* Search Box (when on list view) */}
            {!openedService && activeTab !== 'add-admin' && (
              <div className="admin-search-box">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  className="admin-search-input"
                  placeholder={activeTab === 'services' ? 'Search services...' : 'Search users or admins...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            )}

            {/* Primary Action Button */}
            {activeTab === 'services' && (
              <button className="btn-admin-cta" onClick={handleOpenAddService}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add New Service
              </button>
            )}
            {activeTab === 'admin' && (
              <button className="btn-admin-cta" onClick={handleOpenAddAdmin}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                + Add Administrator
              </button>
            )}
            {activeTab === 'add-admin' && (
              <button
                type="button"
                className="btn-admin-cancel"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px' }}
                onClick={() => setActiveTab('admin')}
              >
                ← Back to Administrators
              </button>
            )}

            {/* SERVICES DROPDOWN */}
            <ServicesMenuDropdown
              onSelectService={handleSelectService}
              currentService="fitness"
            />

            <button className="btn-admin-logout" onClick={onLogout}>
              Log Out
            </button>
          </div>
        </header>

        {/* ===================================================================
            VIEW 1: SERVICE MANAGEMENT STUDIO (GYM, YOGA, ZUMBA ONLY)
            =================================================================== */}
        {activeTab === 'services' && (
          <div className="admin-content-container">
            {/* -------------------------------------------------------------
                SUB-VIEW: ACTIVE OPENED SERVICE DRILLDOWN WORKSPACE
                ------------------------------------------------------------- */}
            {openedService ? (
              <div>
                {/* Back Breadcrumb Header Bar */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 20,
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: 12,
                    padding: '12px 18px',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <button
                      type="button"
                      className="btn-admin-cancel"
                      onClick={() => setOpenedService(null)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '7px 14px',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="19" y1="12" x2="5" y2="12" />
                        <polyline points="12 19 5 12 12 5" />
                      </svg>
                      ← Back to Services List
                    </button>

                    <div style={{ height: 20, width: 1, background: 'rgba(255, 255, 255, 0.1)' }} />

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="service-card-icon-wrap" style={{ width: 34, height: 34 }}>
                        <ServiceIcon name={openedService.icon || 'dumbbell'} size={18} color="#FF2E3B" />
                      </div>
                      <div>
                        <strong style={{ color: '#fff', fontSize: '0.98rem' }}>{openedService.name}</strong>
                        <span style={{ color: '#94A3B8', fontSize: '0.75rem', display: 'block' }}>
                          {openedService.timings} • {openedService.capacity} Slots / Session
                        </span>
                      </div>
                      <span className={`badge-status ${openedService.status}`} style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
                        {openedService.status?.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn-action-icon"
                      onClick={(e) => handleOpenEditService(openedService, e)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', padding: '6px 12px' }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                      Edit Config
                    </button>

                    <button
                      type="button"
                      className="btn-action-icon delete"
                      onClick={(e) => handleDeleteService(openedService, e)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', padding: '6px 12px' }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                      Delete
                    </button>
                  </div>
                </div>

                {/* 7-Module Interactive Operations Suite for This Discipline */}
                <DisciplineServiceManager
                  key={`${openedService._id}-${activeServiceModule}`}
                  discipline={openedService.category === 'yoga' ? 'yoga' : openedService.category === 'dance' ? 'zumba' : 'gym'}
                  initialAccordion={activeServiceModule || 'users'}
                  showToast={showToast}
                />
              </div>
            ) : (
              /* -------------------------------------------------------------
                 MAIN LIST VIEW OF CONFIGURED SERVICES
                 ------------------------------------------------------------- */
              <>
                {/* KPI STATS BAR */}
                <div className="admin-kpi-grid" style={{ marginBottom: 24 }}>
                  <div className="kpi-stat-card" style={{ '--card-accent': '#FF2E3B' }}>
                    <div className="kpi-stat-header">
                      <span className="kpi-title">Total Configured Services</span>
                      <div className="kpi-icon-wrap">
                        <ServiceIcon name="dumbbell" size={16} color="#FF2E3B" />
                      </div>
                    </div>
                    <div className="kpi-number-row">
                      <span className="kpi-value">{services.length}</span>
                      <span className="kpi-trend positive">{totalActiveServices} Active</span>
                    </div>
                    <p className="kpi-subtext">Live operations across Gym, Yoga & Zumba</p>
                  </div>

                  <div className="kpi-stat-card" style={{ '--card-accent': '#8B5CF6' }}>
                    <div className="kpi-stat-header">
                      <span className="kpi-title">Active Disciplines</span>
                      <div className="kpi-icon-wrap">
                        <ServiceIcon name="lotus" size={16} color="#8B5CF6" />
                      </div>
                    </div>
                    <div className="kpi-number-row">
                      <span className="kpi-value">{totalActiveServices} Disciplines</span>
                    </div>
                    <p className="kpi-subtext">Currently running & open for members</p>
                  </div>

                  <div className="kpi-stat-card" style={{ '--card-accent': '#10B981' }}>
                    <div className="kpi-stat-header">
                      <span className="kpi-title">Total Arena Capacity</span>
                      <div className="kpi-icon-wrap">
                        <ServiceIcon name="activity" size={16} color="#10B981" />
                      </div>
                    </div>
                    <div className="kpi-number-row">
                      <span className="kpi-value">{totalCapacity} Athletes</span>
                    </div>
                    <p className="kpi-subtext">Concurrent slots across active disciplines</p>
                  </div>
                </div>



                {/* SERVICES CARDS GRID */}
                {filteredServices.length === 0 ? (
                  <div
                    style={{
                      background: 'rgba(20, 24, 33, 0.6)',
                      border: '1px dashed rgba(255, 255, 255, 0.15)',
                      borderRadius: 16,
                      padding: '64px 20px',
                      textAlign: 'center',
                    }}
                  >
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: '50%',
                        background: 'rgba(255, 46, 59, 0.1)',
                        border: '1px solid rgba(255, 46, 59, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 16px auto',
                        color: '#FF2E3B',
                      }}
                    >
                      <ServiceIcon name="dumbbell" size={26} color="#FF2E3B" />
                    </div>
                    <h3 style={{ color: '#fff', margin: '0 0 8px 0', fontSize: '1.15rem' }}>No Services Configured</h3>
                    <p style={{ color: '#94A3B8', maxWidth: 440, margin: '0 auto 20px auto', fontSize: '0.85rem' }}>
                      There are currently no services listed. Click below to add Gym, Yoga, or Zumba.
                    </p>
                    <button className="btn-admin-cta" onClick={handleOpenAddService}>
                      Add New Service Now
                    </button>
                  </div>
                ) : (
                  <div className="trainers-admin-grid">
                    {filteredServices.map((service) => (
                      <div
                        key={service._id}
                        className="admin-card"
                        onClick={() => handleOpenServiceHub(service, 'users')}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 14,
                          position: 'relative',
                          border: service.status === 'active' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(239, 68, 68, 0.3)',
                          cursor: 'pointer',
                          transition: 'all 0.22s ease',
                        }}
                      >
                        {/* Header Row */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div className="service-card-icon-wrap">
                              <ServiceIcon name={service.icon || 'dumbbell'} size={22} color="#FF2E3B" />
                            </div>
                            <div>
                              <h2 style={{ color: '#fff', margin: 0, fontSize: '1.15rem' }}>{service.name}</h2>
                              <span
                                style={{
                                  fontSize: '0.7rem',
                                  fontWeight: 800,
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.8px',
                                  color: '#94A3B8',
                                }}
                              >
                                {service.category === 'fitness' ? 'Gym & Strength' : service.category === 'yoga' ? 'Yoga & Mindfulness' : 'Zumba & Dance'}
                              </span>
                            </div>
                          </div>

                          <span className={`badge-status ${service.status}`}>
                            {service.status?.toUpperCase()}
                          </span>
                        </div>

                        {/* Tagline */}
                        {service.tagline && (
                          <p style={{ margin: 0, fontSize: '0.84rem', color: '#CBD5E1', fontWeight: 600 }}>
                            {service.tagline}
                          </p>
                        )}

                        {/* Specs Row */}
                        <div
                          style={{
                            background: 'rgba(255, 255, 255, 0.03)',
                            borderRadius: 10,
                            padding: '12px 14px',
                            display: 'grid',
                            gridTemplateColumns: 'repeat(2, 1fr)',
                            gap: 12,
                            fontSize: '0.8rem',
                          }}
                        >
                          <div>
                            <span style={{ color: '#64748B', display: 'block', fontSize: '0.68rem', fontWeight: 700 }}>TIMINGS</span>
                            <strong style={{ color: '#F1F5F9' }}>{service.timings || '06:00 AM - 10:00 PM'}</strong>
                          </div>
                          <div>
                            <span style={{ color: '#64748B', display: 'block', fontSize: '0.68rem', fontWeight: 700 }}>CAPACITY</span>
                            <strong style={{ color: '#F1F5F9' }}>{service.capacity || 40} Slots / Session</strong>
                          </div>
                        </div>

                        {/* Open Hub & Actions Footer */}
                        <div
                          style={{
                            marginTop: 'auto',
                            paddingTop: 12,
                            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                            display: 'flex',
                            gap: 8,
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenServiceHub(service, 'users');
                            }}
                            style={{ fontSize: '0.78rem', color: '#FF2E3B', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}
                          >
                            Manage Operations Hub →
                          </span>

                          <div style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="btn-action-icon"
                              title={service.status === 'active' ? 'Deactivate Service' : 'Activate Service'}
                              onClick={(e) => handleToggleServiceStatus(service, e)}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                            </button>

                            <button
                              type="button"
                              className="btn-action-icon"
                              title="Edit Service Configuration"
                              onClick={(e) => handleOpenEditService(service, e)}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 20h9" />
                                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                              </svg>
                            </button>

                            <button
                              type="button"
                              className="btn-action-icon delete"
                              title="Delete Service"
                              onClick={(e) => handleDeleteService(service, e)}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ===================================================================
            VIEW 2: ADMIN & USER AUTHORITY MANAGEMENT
            =================================================================== */}
        {activeTab === 'admin' && (
          <div className="admin-content-container" style={{ maxWidth: 1100 }}>
            {/* Header info row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1rem', color: '#fff', fontWeight: 700 }}>
                  Service Administrators ({filteredUsers.length})
                </h3>
                <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                  Manage administrators and their assigned service disciplines
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="btn-admin-cta"
                  style={{ fontSize: '0.78rem', height: 32, padding: '0 14px' }}
                  onClick={handleOpenAddAdmin}
                >
                  + Add Administrator
                </button>

                {users.length > 0 && (
                  <button
                    type="button"
                    className="btn-admin-cancel"
                    style={{ fontSize: '0.76rem', padding: '5px 12px', color: '#F87171' }}
                    onClick={() => {
                      if (window.confirm('Clear all listed administrator accounts?')) {
                        localStorage.removeItem('pams_admin_users');
                        setUsers([]);
                        showToast('All administrator accounts cleared.');
                      }
                    }}
                  >
                    Clear All Data
                  </button>
                )}
              </div>
            </div>

            <div className="admin-data-table-wrapper simple-compact">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th style={{ width: '24%' }}>Administrator Profile</th>
                    <th style={{ width: '24%' }}>Email & Contact</th>
                    <th style={{ width: '12%' }}>Role</th>
                    <th style={{ width: '20%' }}>Assigned Service</th>
                    <th style={{ width: '10%' }}>Status</th>
                    <th style={{ width: '10%', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '48px 20px', color: '#94A3B8' }}>
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: '50%',
                            background: 'rgba(255, 46, 59, 0.1)',
                            border: '1px solid rgba(255, 46, 59, 0.25)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 12px auto',
                            color: '#FF2E3B',
                          }}
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                          </svg>
                        </div>
                        <h4 style={{ color: '#fff', margin: '0 0 6px 0', fontSize: '0.98rem' }}>No Administrators Configured</h4>
                        <p style={{ color: '#64748B', margin: '0 auto 16px auto', fontSize: '0.8rem', maxWidth: 360 }}>
                          There are currently no administrators listed. Click below to add an administrator and assign them to a service.
                        </p>
                        <button
                          type="button"
                          className="btn-admin-cta"
                          onClick={handleOpenAddAdmin}
                          style={{ fontSize: '0.78rem', height: 32, padding: '0 14px' }}
                        >
                          + Add Administrator
                        </button>
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr key={user._id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div
                              style={{
                                width: 32,
                                height: 32,
                                minWidth: 32,
                                borderRadius: 8,
                                background: '#FF2E3B',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: '0.82rem',
                                color: '#fff',
                              }}
                            >
                              {user.name?.charAt(0).toUpperCase() || 'A'}
                            </div>
                            <div>
                              <strong style={{ display: 'block', color: '#fff', fontSize: '0.85rem' }}>{user.name}</strong>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.8rem', color: '#CBD5E1' }}>{user.email}</div>
                          {user.phone && <div style={{ fontSize: '0.72rem', color: '#64748B' }}>{user.phone}</div>}
                        </td>
                        <td>
                          <span
                            className={`badge-role ${user.role === 'superadmin' ? 'superadmin' : 'admin'}`}
                            style={
                              user.role === 'superadmin'
                                ? {
                                    background: 'rgba(239, 68, 68, 0.15)',
                                    color: '#FF2E3B',
                                    border: '1px solid rgba(255, 46, 59, 0.4)',
                                    fontWeight: 800,
                                    letterSpacing: '0.5px',
                                    padding: '3px 8px',
                                    borderRadius: 6,
                                    fontSize: '0.72rem',
                                    display: 'inline-block',
                                  }
                                : {
                                    background: 'rgba(234, 179, 8, 0.12)',
                                    color: '#EAB308',
                                    border: '1px solid rgba(234, 179, 8, 0.3)',
                                    fontWeight: 700,
                                    padding: '3px 8px',
                                    borderRadius: 6,
                                    fontSize: '0.72rem',
                                    display: 'inline-block',
                                  }
                            }
                          >
                            {user.role === 'superadmin' ? 'SUPER ADMIN' : 'ADMIN'}
                          </span>
                        </td>
                        <td>
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              background: 'rgba(255, 46, 59, 0.08)',
                              padding: '4px 10px',
                              borderRadius: 8,
                              border: '1px solid rgba(255, 46, 59, 0.2)',
                            }}
                          >
                            <ServiceIcon
                              name={user.assignedService === 'yoga' ? 'lotus' : user.assignedService === 'zumba' || user.assignedService === 'dance' ? 'activity' : 'dumbbell'}
                              size={14}
                              color="#FF2E3B"
                            />
                            <strong style={{ fontSize: '0.78rem', color: '#F8FAFC' }}>
                              {getServiceDisplayName(user.assignedService)}
                            </strong>
                          </div>
                        </td>
                        <td>
                          <span className={`badge-status ${user.status}`}>{user.status}</span>
                        </td>
                        <td>
                          <div className="table-actions-cell" style={{ justifyContent: 'flex-end' }}>
                            <button
                              className="btn-action-icon"
                              title="Reassign Service Discipline (Gym -> Yoga -> Zumba -> All)"
                              onClick={() => handleCycleService(user)}
                            >
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="23 4 23 10 17 10" />
                                <polyline points="1 20 1 14 7 14" />
                                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                              </svg>
                            </button>
                            <button
                              className="btn-action-icon"
                              title={user.status === 'active' ? 'Suspend Account' : 'Activate Account'}
                              onClick={() => handleToggleUserStatus(user)}
                            >
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                            </button>
                            <button
                              className="btn-action-icon delete"
                              title="Delete Account"
                              onClick={() => handleDeleteUser(user)}
                            >
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              </svg>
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
        )}

        {/* ===================================================================
            VIEW 3: DEDICATED ADD ADMINISTRATOR PAGE (NATIVE PAGE VIEW)
            =================================================================== */}
        {activeTab === 'add-admin' && (
          <div className="admin-content-container" style={{ maxWidth: 820, margin: '0 auto', paddingBottom: 60 }}>
            {/* Breadcrumb Navigation Strip */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 20,
              }}
            >
              <button
                type="button"
                className="btn-admin-cancel"
                onClick={() => setActiveTab('admin')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.82rem',
                  padding: '8px 16px',
                }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                Back to Administrators
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="admin-modal-badge">
                  <span className="admin-modal-badge-dot" />
                  ACCESS CONTROL PROVISIONING
                </span>
              </div>
            </div>

            {/* Dedicated Page Card */}
            <div className="admin-page-card">
              <div style={{ marginBottom: 26, paddingBottom: 18, borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: '0 0 6px 0', letterSpacing: '-0.01em' }}>
                  Add Administrator & Assign Service
                </h2>
                <p style={{ fontSize: '0.84rem', color: '#94A3B8', margin: 0, lineHeight: 1.5 }}>
                  Configure administrator credentials, automated security dispatch, and assign operational discipline scope.
                </p>
              </div>

              <form onSubmit={handleCreateUser} className="admin-form-stack">
                {/* Full Name */}
                <div className="form-group-admin">
                  <label>Full Name *</label>
                  <div className="admin-input-wrap">
                    <span className="admin-input-icon">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      className="form-control-admin"
                      placeholder="e.g. Vikram Sharma"
                      value={newUserForm.name}
                      onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="form-group-admin">
                  <label>Email Address *</label>
                  <div className="admin-input-wrap">
                    <span className="admin-input-icon">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </span>
                    <input
                      type="email"
                      required
                      autoComplete="off"
                      className="form-control-admin"
                      placeholder="admin@pamsfitness.com"
                      value={newUserForm.email}
                      onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div className="form-group-admin">
                  <label>Phone Number (Optional)</label>
                  <div className="admin-input-wrap">
                    <span className="admin-input-icon">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </span>
                    <input
                      type="tel"
                      autoComplete="off"
                      className="form-control-admin"
                      placeholder="+91 98765 43210"
                      value={newUserForm.phone}
                      onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                    />
                  </div>
                </div>

                {/* Auto-Generated System Password Card */}
                <div className="form-group-admin">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                    <label style={{ margin: 0 }}>Auto-Generated System Password</label>
                    <button
                      type="button"
                      className="btn-admin-regenerate"
                      onClick={() => setNewUserForm({ ...newUserForm, password: generateRandomPassword() })}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                      </svg>
                      Regenerate Key
                    </button>
                  </div>

                  <div className="admin-password-vault">
                    <div className="admin-password-code">
                      {newUserForm.password}
                    </div>
                    <div className="admin-password-actions">
                      <button
                        type="button"
                        className={`btn-admin-copy ${copiedPassword ? 'copied' : ''}`}
                        onClick={handleCopyPassword}
                        title="Copy Key"
                      >
                        {copiedPassword ? '✓ Copied' : '📋 Copy'}
                      </button>
                      <span
                        style={{
                          fontSize: '0.66rem',
                          color: '#34D399',
                          background: 'rgba(16, 185, 129, 0.12)',
                          border: '1px solid rgba(16, 185, 129, 0.25)',
                          padding: '4px 8px',
                          borderRadius: 6,
                          fontWeight: 800,
                          letterSpacing: '0.4px',
                        }}
                      >
                        ✓ AUTO-GENERATED
                      </span>
                    </div>
                  </div>

                  <div className="admin-password-notice">
                    <span>📬</span>
                    <span>
                      This system key will be dispatched automatically to{' '}
                      <strong>{newUserForm.email || 'the user\'s email'}</strong> via secure SMTP.
                    </span>
                  </div>
                </div>

                {/* Assign Service Discipline */}
                <div className="form-group-admin">
                  <label>Assign Service Discipline *</label>
                  <div className="admin-input-wrap">
                    <span className="admin-input-icon">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                      </svg>
                    </span>
                    <select
                      className="form-control-admin"
                      value={newUserForm.assignedService}
                      onChange={(e) => setNewUserForm({ ...newUserForm, assignedService: e.target.value })}
                      style={{
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                    >
                      <option value="gym">🏋️ Gym & Strength Arena</option>
                      <option value="yoga">🧘 Yoga & Mindfulness Studio</option>
                      <option value="zumba">💃 Zumba & Dance Studio</option>
                      <option value="all">⚡ All Disciplines (Master Access)</option>
                      {services
                        .filter((s) => !['gym', 'yoga', 'zumba', 'fitness', 'dance'].includes(s.category))
                        .map((s) => (
                          <option key={s._id} value={s.name}>
                            🏅 {s.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <span style={{ fontSize: '0.74rem', color: '#64748B', marginTop: 2, display: 'block' }}>
                    The new administrator will receive operational access restricted to this assigned service.
                  </span>
                </div>

                {/* Footer Actions */}
                <div className="admin-modal-actions" style={{ marginTop: 20 }}>
                  <button
                    type="submit"
                    className="btn-admin-primary-cta"
                    style={{ flex: 1, padding: '13px 28px' }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="10" cy="7" r="4" />
                      <line x1="19" x2="19" y1="8" y2="14" />
                      <line x1="22" x2="16" y1="11" y2="11" />
                    </svg>
                    Create Admin & Dispatch Credentials
                  </button>
                  <button
                    type="button"
                    className="btn-admin-cancel"
                    onClick={() => setActiveTab('admin')}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================
          MODAL: ADD / EDIT SERVICE (CLEAN: GYM, YOGA, ZUMBA ONLY)
          =================================================================== */}
      {isServiceModalOpen && (
        <div className="admin-modal-overlay" onClick={() => setIsServiceModalOpen(false)}>
          <div className="admin-modal-card" style={{ maxWidth: 640, maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div className="admin-modal-header-info">
                <span className="admin-modal-badge">
                  <span className="admin-modal-badge-dot" />
                  SERVICE ARCHITECTURE
                </span>
                <h2>{editingServiceId ? 'Edit Service Configuration' : 'Add New Service Discipline'}</h2>
                <p className="admin-modal-subtitle">
                  Configure operational capacity, vector branding, and schedule parameters
                </p>
              </div>
              <button
                type="button"
                className="btn-modal-close"
                onClick={() => setIsServiceModalOpen(false)}
                title="Close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveService} className="admin-form-stack">
              {/* SECTION 1: SERVICE IDENTITY */}
              <div className="modal-section-group">
                <div className="modal-section-title">
                  <span className="section-pill-number">01</span>
                  <h4>Service Identification & Category</h4>
                </div>

                <div className="form-row-2">
                  <div className="form-group-admin" style={{ flex: 1 }}>
                    <label>Service Name *</label>
                    <input
                      type="text"
                      required
                      className="form-control-admin"
                      placeholder="e.g. Gym & Strength Arena, Power Yoga"
                      value={serviceForm.name}
                      onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                    />
                  </div>

                  <div className="form-group-admin" style={{ flex: 1 }}>
                    <label>Discipline Category</label>
                    <select
                      className="form-control-admin"
                      value={serviceForm.category}
                      onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                    >
                      <option value="fitness">Gym & Strength</option>
                      <option value="yoga">Yoga & Mindfulness</option>
                      <option value="dance">Zumba & Dance</option>
                    </select>
                  </div>
                </div>

                <div className="form-group-admin" style={{ marginTop: 10 }}>
                  <label>Headline / Tagline</label>
                  <input
                    type="text"
                    className="form-control-admin"
                    placeholder="e.g. Hypertrophy, Powerlifting & Strength Conditioning"
                    value={serviceForm.tagline}
                    onChange={(e) => setServiceForm({ ...serviceForm, tagline: e.target.value })}
                  />
                </div>
              </div>

              {/* SECTION 2: VECTOR ICON SELECTOR (GYM, YOGA, ZUMBA ONLY) */}
              <div className="modal-section-group">
                <div className="modal-section-title">
                  <span className="section-pill-number">02</span>
                  <h4>Select Vector Icon Emblem</h4>
                </div>

                <div className="icon-selector-grid">
                  {VECTOR_ICONS.map((ico) => {
                    const isSelected = serviceForm.icon === ico.id;
                    return (
                      <div
                        key={ico.id}
                        className={`icon-choice-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => setServiceForm({ ...serviceForm, icon: ico.id })}
                      >
                        <ServiceIcon name={ico.id} size={24} color={isSelected ? '#FF2E3B' : '#94A3B8'} />
                        <span className="icon-choice-label">{ico.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SECTION 3: OPERATIONS & SCHEDULE (WITHOUT LEAD COACH) */}
              <div className="modal-section-group">
                <div className="modal-section-title">
                  <span className="section-pill-number">03</span>
                  <h4>Operations & Schedule</h4>
                </div>

                <div className="form-row-2">
                  <div className="form-group-admin">
                    <label>Operational Hours</label>
                    <input
                      type="text"
                      className="form-control-admin"
                      placeholder="06:00 AM - 10:00 PM"
                      value={serviceForm.timings}
                      onChange={(e) => setServiceForm({ ...serviceForm, timings: e.target.value })}
                    />
                  </div>

                  <div className="form-group-admin">
                    <label>Capacity (Slots / Session)</label>
                    <input
                      type="number"
                      className="form-control-admin"
                      placeholder="40"
                      value={serviceForm.capacity}
                      onChange={(e) => setServiceForm({ ...serviceForm, capacity: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="form-group-admin" style={{ marginTop: 10 }}>
                  <label>Operating Status</label>
                  <select
                    className="form-control-admin"
                    value={serviceForm.status}
                    onChange={(e) => setServiceForm({ ...serviceForm, status: e.target.value })}
                  >
                    <option value="active">Active (Live in Arena)</option>
                    <option value="inactive">Inactive (Hidden)</option>
                    <option value="maintenance">Under Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="admin-modal-actions">
                <button type="submit" className="btn-admin-primary-cta" style={{ flex: 1 }}>
                  {editingServiceId ? 'Save & Update Service' : 'Create & Publish Service'}
                </button>
                <button
                  type="button"
                  className="btn-admin-cancel"
                  onClick={() => setIsServiceModalOpen(false)}
                >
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

export default SuperAdminDashboard;
