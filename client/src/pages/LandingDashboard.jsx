import React, { useState, useEffect } from 'react';
import LandingPageCMSManager from '../components/LandingPageCMSManager';
import ServicesMenuDropdown from '../components/ServicesMenuDropdown';
import {
  fetchAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  fetchAdminLogs,
} from '../services/api';
import './SuperAdminDashboard.css';

export default function LandingDashboard({
  currentUser,
  onBackToHome,
  onLogout,
  onSwitchDashboard,
  initialTab = 'landing',
}) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'landing' | 'users' | 'admins' | 'logs'
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('admin'); // 'admin' | 'user'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusNotification, setStatusNotification] = useState(null);

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'admin',
    adminDomain: 'fitness', // 'fitness' | 'sports'
    sendEmail: true,
  });

  const token = (sessionStorage.getItem('pams_auth_token') || sessionStorage.getItem('titan_token')) || 'token';

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (message, type = 'success') => {
    setStatusNotification({ message, type });
    setTimeout(() => setStatusNotification(null), 4000);
  };

  const loadData = async () => {
    try {
      const [usersRes, logsRes] = await Promise.all([
        fetchAdminUsers(token),
        fetchAdminLogs(token),
      ]);
      if (usersRes?.data) setUsers(usersRes.data);
      if (logsRes?.data) setLogs(logsRes.data);
    } catch (err) {
      console.error('Error loading landing dashboard data:', err);
    }
  };

  const openCreateModal = (mode = 'admin') => {
    setModalMode(mode);
    setFormState({
      name: '',
      email: '',
      phone: '',
      password: generateSecurePassword(),
      role: mode === 'admin' ? 'admin' : 'member',
      adminDomain: 'fitness',
      sendEmail: true,
    });
    setIsModalOpen(true);
  };

  const generateSecurePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
    let pwd = '';
    for (let i = 0; i < 10; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pwd;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        name: formState.name,
        email: formState.email,
        phone: formState.phone,
        password: formState.password,
        role: formState.role,
        adminDomain: formState.adminDomain,
        sendEmail: formState.sendEmail,
      };

      const res = await createAdminUser(token, payload);
      if (res.success) {
        showToast(
          res.emailSent
            ? `Administrator ${formState.name} created! Credentials sent to ${formState.email}`
            : `User ${formState.name} created successfully!`,
          'success'
        );
        setIsModalOpen(false);
        loadData();
      }
    } catch (err) {
      showToast(err.message || 'Failed to create user/admin', 'error');
    } finally {
      setIsSubmitting(false);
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
    try {
      const res = await updateAdminUser(token, user._id, { role: nextRole });
      if (res.success) {
        showToast(`Updated ${user.name}'s role to ${nextRole.toUpperCase()}`);
        loadData();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Are you sure you want to delete user ${user.name}?`)) return;
    try {
      const res = await deleteAdminUser(token, user._id);
      if (res.success) {
        showToast(`User ${user.name} removed`);
        loadData();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSelectService = (serviceKey) => {
    if (serviceKey === 'landing') return;
    if (onSwitchDashboard) {
      onSwitchDashboard(serviceKey);
    }
  };

  const filteredMembers = users.filter((u) => {
    const isMember = u.role === 'member' || u.role === 'user';
    const matchSearch =
      !searchQuery ||
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.phone?.includes(searchQuery);
    return isMember && matchSearch;
  });

  const filteredAdmins = users.filter((u) => {
    if (!u) return false;
    const roleLower = (u.role || '').toLowerCase().replace(/[\s_-]/g, '');
    if (roleLower === 'superadmin' || u.email === 'abhigangamolla@gmail.com' || (u.name && u.name.toLowerCase().includes('super admin'))) {
      return false;
    }
    const isAdmin = u.role === 'admin' || u.role === 'trainer';
    const matchSearch =
      !searchQuery ||
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.phone?.includes(searchQuery);
    return isAdmin && matchSearch;
  });

  return (
    <div className="superadmin-root">
      {/* Toast Notification */}
      {statusNotification && (
        <div
          style={{
            position: 'fixed',
            top: 20,
            right: 24,
            zIndex: 9999,
            background: statusNotification.type === 'error' ? '#EF4444' : '#10B981',
            color: '#fff',
            padding: '10px 18px',
            borderRadius: 8,
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            fontWeight: 600,
            fontSize: '0.84rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          {statusNotification.type === 'error' ? (
            <i className="fa-solid fa-triangle-exclamation anim-icon-wiggle" style={{ color: '#F59E0B', fontSize: '1.05rem' }}></i>
          ) : (
            <i className="fa-solid fa-circle-check anim-icon-pulse" style={{ color: '#10B981', fontSize: '1.05rem' }}></i>
          )}
          {statusNotification.message}
        </div>
      )}

      {/* ===================================================================
          LANDING PAGE SIDEBAR
          =================================================================== */}
      <aside className="admin-sidebar">
        <div>
          <div className="admin-sidebar-brand" onClick={onBackToHome}>
            <div className="brand-icon-box">
              <svg width="20" height="20" viewBox="0 0 40 40" fill="none">
                <path d="M8 32V8L22 8C27.5228 8 32 12.4772 32 18C32 23.5228 27.5228 28 22 28H14" stroke="#FF2E3B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 20L25 32" stroke="#FF2E3B" strokeWidth="4.5" strokeLinecap="round" />
              </svg>
            </div>
            <div className="brand-info-titles">
              <span className="brand-super-title">PAMS PORTAL</span>
              <span className="brand-super-badge" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60A5FA', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                Landing CMS
              </span>
            </div>
          </div>

          <nav className="admin-nav-list">
            <div style={{ fontSize: '0.66rem', fontWeight: 700, color: '#64748B', letterSpacing: '0.6px', textTransform: 'uppercase', padding: '10px 12px 4px' }}>
              Management
            </div>

            <button
              className={`admin-nav-item ${activeTab === 'landing' ? 'active' : ''}`}
              onClick={() => setActiveTab('landing')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="3" y1="9" x2="21" y2="9"></line>
                <line x1="9" y1="21" x2="9" y2="9"></line>
              </svg>
              <span>Landing Page CMS</span>
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <span>User Information</span>
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'admins' ? 'active' : ''}`}
              onClick={() => setActiveTab('admins')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
              <span>Admin Information</span>
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'logs' ? 'active' : ''}`}
              onClick={() => setActiveTab('logs')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              <span>Security & Audit Trails</span>
            </button>
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <button type="button" className="btn-sidebar-website" onClick={onBackToHome}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
            Back to Website
          </button>

          <div className="admin-user-profile-pill">
            <div className="admin-avatar" style={{ background: '#3B82F6' }}>
              {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="admin-user-info">
              <span className="admin-name">{currentUser?.name || 'Administrator'}</span>
              <span className="admin-email">{currentUser?.email || 'admin@pamsfitness.com'}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ===================================================================
          LANDING PAGE MAIN WORKSPACE
          =================================================================== */}
      <div className="admin-main-wrapper">
        <header className="admin-top-navbar">
          <div className="admin-top-left">
            <div className="page-title-group">
              <h1>
                {activeTab === 'landing' && 'Landing Page CMS Studio'}
                {activeTab === 'users' && 'User Information'}
                {activeTab === 'admins' && 'Admin Information & Access'}
                {activeTab === 'logs' && 'Security & Activity Logs'}
              </h1>
              <p>Customize visuals, live Cloudinary sync, and account privileges</p>
            </div>
            <div className="admin-live-pulse-badge">
              <span className="pulse-dot" /> LIVE ATLAS SYNC
            </div>
          </div>

          <div className="admin-top-right">
            {activeTab === 'users' && (
              <button className="btn-admin-cta" onClick={() => openCreateModal('user')}>
                + Add Member
              </button>
            )}

            {activeTab === 'admins' && (
              <button className="btn-admin-cta" onClick={() => openCreateModal('admin')}>
                + Add Administrator
              </button>
            )}

            {/* SERVICES DROPDOWN (BESIDE LOGOUT BUTTON) */}
            <ServicesMenuDropdown
              onSelectService={handleSelectService}
              currentService="landing"
            />

            <button className="btn-admin-logout" onClick={onLogout}>
              Log Out
            </button>
          </div>
        </header>

        {/* WORKSPACE CONTENT */}
        <div className="admin-content-container">
          {activeTab === 'landing' && <LandingPageCMSManager />}

          {activeTab === 'users' && (
            <div className="admin-card">
              <div className="card-header-flex">
                <div>
                  <h3 className="card-heading">Registered Athletes & Members</h3>
                  <p className="card-subheading">Active members, login credentials, and registration records</p>
                </div>
                <button className="btn-admin-cta" onClick={() => openCreateModal('user')}>
                  + Add Member
                </button>
              </div>

              <div className="admin-data-table-wrapper">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Athlete Profile</th>
                      <th>Email & Phone</th>
                      <th>Role</th>
                      <th>Membership Tier</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMembers.map((u) => (
                      <tr key={u._id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div className="admin-avatar" style={{ background: '#3B82F6' }}>{u.name?.charAt(0).toUpperCase()}</div>
                            <strong>{u.name}</strong>
                          </div>
                        </td>
                        <td>
                          <div>{u.email}</div>
                          <small style={{ color: '#94A3B8' }}>{u.phone || 'N/A'}</small>
                        </td>
                        <td><span className="badge-role member">{u.role}</span></td>
                        <td>{u.currentPlan || 'Monthly Pro Athlete'}</td>
                        <td><span className="badge-status active">ACTIVE</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn-action-icon anim-icon-hover-pop" title="Promote Role" onClick={() => handleToggleUserRole(u)}>
                              <i className="fa-solid fa-bolt anim-icon-glow" style={{ color: '#F59E0B' }}></i>
                            </button>
                            <button className="btn-action-icon delete" title="Delete User" onClick={() => handleDeleteUser(u)}>
                              <i className="fa-solid fa-trash-can"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'admins' && (
            <div className="admin-card">
              <div className="card-header-flex">
                <div>
                  <h3 className="card-heading">System Administrators & Coaches</h3>
                  <p className="card-subheading">Fitness & Sports department administrators with SMTP email onboarding</p>
                </div>
                <button className="btn-admin-cta" onClick={() => openCreateModal('admin')}>
                  + Add Administrator
                </button>
              </div>

              <div className="admin-data-table-wrapper">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Administrator</th>
                      <th>Email & Phone</th>
                      <th>Department Domain</th>
                      <th>Role Level</th>
                      <th>Access Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAdmins.map((u) => {
                      const isFitness = u.adminDomain === 'fitness';
                      const isSports = u.adminDomain === 'sports';
                      return (
                        <tr key={u._id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div className="admin-avatar" style={{ background: isSports ? '#10B981' : '#FF2E3B' }}>
                                {u.name?.charAt(0).toUpperCase()}
                              </div>
                              <strong>{u.name}</strong>
                            </div>
                          </td>
                          <td>
                            <div>{u.email}</div>
                            <small style={{ color: '#94A3B8' }}>{u.phone || 'N/A'}</small>
                          </td>
                          <td>
                            {isSports ? (
                              <span className="badge-role" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34D399', border: '1px solid rgba(16, 185, 129, 0.35)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                <i className="fa-solid fa-table-tennis-paddle-ball anim-icon-pulse"></i> SPORTS ARENAS
                              </span>
                            ) : (
                              <span className="badge-role" style={{ background: 'rgba(255, 46, 59, 0.15)', color: '#FF5A65', border: '1px solid rgba(255, 46, 59, 0.35)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                <i className="fa-solid fa-dumbbell anim-icon-float"></i> FITNESS SERVICES
                              </span>
                            )}
                          </td>
                          <td>
                            <span className={`badge-role ${u.role === 'superadmin' ? 'superadmin' : u.role === 'admin' ? 'admin' : 'trainer'}`}>
                              {u.role.toUpperCase()}
                            </span>
                          </td>
                          <td><span className="badge-status active">VERIFIED</span></td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button className="btn-action-icon anim-icon-hover-pop" title="Change Role" onClick={() => handleToggleUserRole(u)}>
                                <i className="fa-solid fa-bolt anim-icon-glow" style={{ color: '#F59E0B' }}></i>
                              </button>
                              <button className="btn-action-icon delete" title="Remove" onClick={() => handleDeleteUser(u)}>
                                <i className="fa-solid fa-trash-can"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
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
                        <td><span style={{ color: '#FF2E3B', fontWeight: 600 }}>{log.performedBy}</span></td>
                        <td>{log.details}</td>
                        <td>{new Date(log.createdAt || Date.now()).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===================================================================
          MODAL: ADD ADMINISTRATOR (FITNESS / SPORTS) & USER
          =================================================================== */}
      {isModalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-card">
            <div className="admin-modal-header">
              <h2>{modalMode === 'admin' ? 'Add System Administrator' : 'Add New Member'}</h2>
              <button className="btn-modal-close" onClick={() => setIsModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleFormSubmit} className="admin-form-stack">
              {/* 2-OPTION DOMAIN SELECTOR FOR ADMINISTRATOR */}
              {modalMode === 'admin' && (
                <div className="form-group-admin">
                  <label>Select Administrator Department / Domain</label>
                  <div className="admin-domain-selector-grid">
                    <div
                      className={`domain-choice-card fitness ${formState.adminDomain === 'fitness' ? 'selected' : ''}`}
                      onClick={() => setFormState({ ...formState, adminDomain: 'fitness' })}
                    >
                      <div className="domain-card-header">
                        <span className="domain-card-title">
                          <i className="fa-solid fa-dumbbell anim-icon-pulse" style={{ color: '#FF3278', marginRight: 6 }}></i> Fitness
                        </span>
                        <input
                          type="radio"
                          name="adminDomain"
                          checked={formState.adminDomain === 'fitness'}
                          onChange={() => setFormState({ ...formState, adminDomain: 'fitness' })}
                        />
                      </div>
                      <span className="domain-card-desc">Gym, Yoga, Zumba & Fitness Attendance</span>
                    </div>

                    <div
                      className={`domain-choice-card sports ${formState.adminDomain === 'sports' ? 'selected' : ''}`}
                      onClick={() => setFormState({ ...formState, adminDomain: 'sports' })}
                    >
                      <div className="domain-card-header">
                        <span className="domain-card-title">
                          <i className="fa-solid fa-table-tennis-paddle-ball anim-icon-pulse" style={{ color: '#10B981', marginRight: 6 }}></i> Sports
                        </span>
                        <input
                          type="radio"
                          name="adminDomain"
                          checked={formState.adminDomain === 'sports'}
                          onChange={() => setFormState({ ...formState, adminDomain: 'sports' })}
                        />
                      </div>
                      <span className="domain-card-desc">Arenas, Turfs, Court Slots & Coaches</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="form-group-admin">
                <label>Full Name</label>
                <input
                  type="text"
                  required
                  className="form-control-admin"
                  placeholder="e.g. John Doe"
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                />
              </div>

              <div className="form-group-admin">
                <label>Email Address</label>
                <input
                  type="email"
                  required
                  className="form-control-admin"
                  placeholder="e.g. john@example.com"
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                />
              </div>

              <div className="form-group-admin">
                <label>Phone Number (Optional)</label>
                <input
                  type="text"
                  className="form-control-admin"
                  placeholder="e.g. +91 98765 43210"
                  value={formState.phone}
                  onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                />
              </div>

              <div className="form-group-admin">
                <label>Password (Sent to Email)</label>
                <div className="password-input-wrapper">
                  <input
                    type="text"
                    required
                    className="form-control-admin"
                    placeholder="Password"
                    value={formState.password}
                    onChange={(e) => setFormState({ ...formState, password: e.target.value })}
                  />
                  <button
                    type="button"
                    className="btn-generate-password"
                    onClick={() => setFormState({ ...formState, password: generateSecurePassword() })}
                  >
                    🎲 Generate
                  </button>
                </div>
              </div>

              {modalMode === 'admin' && (
                <div className="admin-email-notice-box">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, marginTop: 2 }}>
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                    <polyline points="22,6 12,13 2,6"></polyline>
                  </svg>
                  <div>
                    <strong>Automated SMTP Dispatch Enabled</strong>
                    <div>
                      An official invitation containing this email and password will be sent to <strong>{formState.email || 'the recipient'}</strong> via the SMTP mail server.
                    </div>
                  </div>
                </div>
              )}

              <div className="admin-modal-actions">
                <button type="button" className="btn-admin-cancel" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-admin-cta" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating & Sending Email...' : modalMode === 'admin' ? 'Create Admin & Send Email' : 'Save Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
