import React, { useState, useEffect } from 'react';
import AgentBentoGrid from '../components/AgentBentoGrid';
import ServicesMenuDropdown from '../components/ServicesMenuDropdown';
import {
  fetchAdminStats,
  fetchAdminBookings,
  updateAdminBookingStatus,
  fetchAdminTrainers,
  createAdminTrainer,
  deleteAdminTrainer,
} from '../services/api';
import './SuperAdminDashboard.css';

export default function SportsDashboard({
  currentUser,
  onBackToHome,
  onLogout,
  onSwitchDashboard,
  initialTab = 'bookings',
}) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'overview' | 'bookings' | 'trainers' | 'plans' | 'revenue'
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [trainers, setTrainers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddTrainerModalOpen, setIsAddTrainerModalOpen] = useState(false);
  const [statusNotification, setStatusNotification] = useState(null);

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

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (message, type = 'success') => {
    setStatusNotification({ message, type });
    setTimeout(() => setStatusNotification(null), 3500);
  };

  const loadData = async () => {
    try {
      const [statsRes, bookingsRes, trainersRes] = await Promise.all([
        fetchAdminStats(token),
        fetchAdminBookings(token),
        fetchAdminTrainers(token),
      ]);
      if (statsRes?.data) setStats(statsRes.data);
      if (bookingsRes?.data) setBookings(bookingsRes.data);
      if (trainersRes?.data) setTrainers(trainersRes.data);
    } catch (err) {
      console.error('Error loading sports dashboard data:', err);
    }
  };

  const handleCreateTrainer = async (e) => {
    e.preventDefault();
    try {
      const res = await createAdminTrainer(token, newTrainerForm);
      if (res.success) {
        showToast(`Coach ${newTrainerForm.name} added to roster!`);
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
        loadData();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteTrainer = async (trainer) => {
    if (!window.confirm(`Are you sure you want to remove coach ${trainer.name}?`)) return;
    try {
      const res = await deleteAdminTrainer(token, trainer._id || trainer.id);
      if (res.success) {
        showToast(`Coach ${trainer.name} removed`);
        loadData();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateBookingStatus = async (booking, newStatus) => {
    try {
      const res = await updateAdminBookingStatus(token, booking._id || booking.bookingId, newStatus);
      if (res.success) {
        showToast(`Booking ${booking.bookingId} set to ${newStatus.toUpperCase()}`);
        loadData();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const exportBookingsCSV = () => {
    if (!bookings.length) {
      showToast('No booking entries available to export', 'error');
      return;
    }
    const headers = ['Booking ID', 'Customer Name', 'Activity', 'Date', 'Time Slot', 'Amount (INR)', 'Status'];
    const csvRows = [headers.join(',')];
    bookings.forEach((b) => {
      csvRows.push([`"${b.bookingId}"`, `"${b.customerName}"`, `"${b.activity}"`, `"${b.date}"`, `"${b.timeSlot}"`, b.amount, `"${b.status}"`].join(','));
    });
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `PAMS_Sports_Bookings_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported sports bookings CSV successfully!');
  };

  const handleSelectService = (serviceKey) => {
    if (serviceKey === 'sports') return;
    if (onSwitchDashboard) {
      onSwitchDashboard(serviceKey);
    }
  };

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
          {statusNotification.type === 'error' ? '⚠️ ' : '✓ '}
          {statusNotification.message}
        </div>
      )}

      {/* ===================================================================
          SPORTS SIDEBAR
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
              <span className="brand-super-title">PAMS ARENAS</span>
              <span className="brand-super-badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34D399', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                Sports Hub
              </span>
            </div>
          </div>

          <nav className="admin-nav-list">
            <div style={{ fontSize: '0.66rem', fontWeight: 700, color: '#64748B', letterSpacing: '0.6px', textTransform: 'uppercase', padding: '10px 12px 4px' }}>
              Arenas & Operations
            </div>

            <button
              className={`admin-nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => setActiveTab('bookings')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <span>Court Bookings</span>
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'trainers' ? 'active' : ''}`}
              onClick={() => setActiveTab('trainers')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="8" r="7"></circle>
                <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
              </svg>
              <span>Coaches & Trainers</span>
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
              </svg>
              <span>Arena AI Telemetry</span>
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'plans' ? 'active' : ''}`}
              onClick={() => setActiveTab('plans')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                <line x1="1" y1="10" x2="23" y2="10"></line>
              </svg>
              <span>Arena Pass Pricing</span>
            </button>

            <button
              className={`admin-nav-item ${activeTab === 'revenue' ? 'active' : ''}`}
              onClick={() => setActiveTab('revenue')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="1" x2="12" y2="23"></line>
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              </svg>
              <span>Revenue & Reports</span>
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
            <div className="admin-avatar" style={{ background: '#10B981' }}>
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
          SPORTS MAIN WORKSPACE
          =================================================================== */}
      <div className="admin-main-wrapper">
        <header className="admin-top-navbar">
          <div className="admin-top-left">
            <div className="page-title-group">
              <h1>
                {activeTab === 'bookings' && 'Arena Court Bookings & Slots'}
                {activeTab === 'trainers' && 'Sports Coaches & Instructors'}
                {activeTab === 'overview' && 'Arena AI Telemetry & Status'}
                {activeTab === 'plans' && 'Arena Passes & Pricing'}
                {activeTab === 'revenue' && 'Revenue & Financial Records'}
              </h1>
              <p>Manage Football, Badminton, Cricket, Basketball, Pool, and Pickleball arenas</p>
            </div>
            <div className="admin-live-pulse-badge">
              <span className="pulse-dot" /> LIVE ARENA SYNC
            </div>
          </div>

          <div className="admin-top-right">
            <div className="admin-search-box">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                className="admin-search-input"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {activeTab === 'bookings' && (
              <button className="btn-admin-cta" onClick={exportBookingsCSV}>
                Export CSV
              </button>
            )}

            {activeTab === 'trainers' && (
              <button className="btn-admin-cta" onClick={() => setIsAddTrainerModalOpen(true)}>
                + Add Coach
              </button>
            )}

            {/* SERVICES DROPDOWN (BESIDE LOGOUT BUTTON) */}
            <ServicesMenuDropdown
              onSelectService={handleSelectService}
              currentService="sports"
            />

            <button className="btn-admin-logout" onClick={onLogout}>
              Log Out
            </button>
          </div>
        </header>

        {/* WORKSPACE CONTENT */}
        <div className="admin-content-container">
          {activeTab === 'bookings' && (
            <div className="admin-card">
              <div className="card-header-flex">
                <div>
                  <h3 className="card-heading">Court Reservations & Schedule</h3>
                  <p className="card-subheading">Active time slots across all 6 sports facilities</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <select
                    className="form-control-admin"
                    style={{ width: 'auto', padding: '6px 10px', height: '36px' }}
                    value={bookingStatusFilter}
                    onChange={(e) => setBookingStatusFilter(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="paid">Paid</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <button className="btn-admin-cta" onClick={exportBookingsCSV}>Export CSV</button>
                </div>
              </div>

              <div className="admin-data-table-wrapper">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Customer</th>
                      <th>Sport / Court</th>
                      <th>Date</th>
                      <th>Slot</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b._id || b.bookingId}>
                        <td><code>{b.bookingId}</code></td>
                        <td>
                          <strong>{b.customerName}</strong>
                          <div style={{ fontSize: '0.72rem', color: '#94A3B8' }}>{b.customerEmail}</div>
                        </td>
                        <td>
                          <span className="badge-role trainer">{b.activity}</span>
                        </td>
                        <td>{b.date}</td>
                        <td>{b.timeSlot}</td>
                        <td><strong style={{ color: '#10B981' }}>₹{b.amount}</strong></td>
                        <td>
                          <span className={`badge-status ${b.status === 'paid' || b.status === 'confirmed' ? 'paid' : b.status === 'pending' ? 'pending' : 'cancelled'}`}>
                            {b.status.toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn-action-icon" title="Mark Confirmed" onClick={() => handleUpdateBookingStatus(b, 'confirmed')}>✓</button>
                            <button className="btn-action-icon delete" title="Cancel Booking" onClick={() => handleUpdateBookingStatus(b, 'cancelled')}>✕</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'trainers' && (
            <div>
              <div className="card-header-flex" style={{ marginBottom: 16 }}>
                <div>
                  <h3 className="card-heading">Arena Coaches & Instructors Roster</h3>
                  <p className="card-subheading">Certified coaches across Badminton, Cricket, Football, Swimming & Basketball</p>
                </div>
                <button className="btn-admin-cta" onClick={() => setIsAddTrainerModalOpen(true)}>
                  + Add Coach
                </button>
              </div>

              <div className="trainers-admin-grid">
                {trainers.map((t) => (
                  <div key={t._id || t.id} className="admin-card">
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 10 }}>
                      <img
                        src={t.image}
                        alt={t.name}
                        style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '2px solid #FF2E3B' }}
                      />
                      <div>
                        <h4 style={{ margin: 0, color: '#fff', fontSize: '0.95rem' }}>{t.name}</h4>
                        <span style={{ color: '#FF5A65', fontSize: '0.78rem', fontWeight: 600 }}>{t.specialty}</span>
                        <div style={{ fontSize: '0.72rem', color: '#94A3B8' }}>{t.experience} • ★ {t.rating || 4.9}</div>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: '#94A3B8', margin: 0 }}>{t.bio}</p>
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
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                      <button className="btn-action-icon delete" title="Remove Coach" onClick={() => handleDeleteTrainer(t)}>
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="admin-kpi-grid">
                <div className="kpi-stat-card" style={{ '--card-accent': '#10B981' }}>
                  <span className="kpi-title">Court Slots Reserved</span>
                  <div className="kpi-number-row">
                    <span className="kpi-value">{stats?.kpis?.totalBookings || 1240}</span>
                    <span className="kpi-growth-badge">88.5% Occupancy</span>
                  </div>
                  <p className="kpi-subtext">Across 6 sports arenas</p>
                </div>

                <div className="kpi-stat-card" style={{ '--card-accent': '#FF2E3B' }}>
                  <span className="kpi-title">Arena Revenue</span>
                  <div className="kpi-number-row">
                    <span className="kpi-value">₹{(stats?.kpis?.totalRevenue || 285400).toLocaleString('en-IN')}</span>
                  </div>
                  <p className="kpi-subtext">Court fees & coach sessions</p>
                </div>

                <div className="kpi-stat-card" style={{ '--card-accent': '#3B82F6' }}>
                  <span className="kpi-title">Certified Coaches</span>
                  <div className="kpi-number-row">
                    <span className="kpi-value">{trainers.length || 6}</span>
                  </div>
                  <p className="kpi-subtext">100% active roster deployment</p>
                </div>
              </div>

              <AgentBentoGrid />
            </div>
          )}

          {activeTab === 'plans' && (
            <div className="trainers-admin-grid">
              <div className="admin-card">
                <span className="badge-role member">Arena Pass</span>
                <h3 style={{ color: '#fff', margin: '10px 0 4px 0' }}>Single Day Arena Pass</h3>
                <h2 style={{ color: '#FF2E3B', margin: '0 0 12px 0' }}>₹399 <small style={{ fontSize: '0.8rem', color: '#94A3B8' }}>/ day</small></h2>
                <p style={{ fontSize: '0.8rem', color: '#CBD5E1' }}>1 reserved court slot & full venue locker room access.</p>
              </div>

              <div className="admin-card" style={{ borderColor: 'rgba(255,46,59,0.4)', background: 'rgba(255,46,59,0.05)' }}>
                <span className="badge-role superadmin">Most Popular</span>
                <h3 style={{ color: '#fff', margin: '10px 0 4px 0' }}>Monthly Sports Athlete Pass</h3>
                <h2 style={{ color: '#FF2E3B', margin: '0 0 12px 0' }}>₹2,499 <small style={{ fontSize: '0.8rem', color: '#94A3B8' }}>/ month</small></h2>
                <p style={{ fontSize: '0.8rem', color: '#CBD5E1' }}>Unlimited access to turf & courts, coach discounts.</p>
              </div>

              <div className="admin-card">
                <span className="badge-role admin">Annual VIP</span>
                <h3 style={{ color: '#fff', margin: '10px 0 4px 0' }}>Annual Championship Pass</h3>
                <h2 style={{ color: '#FF2E3B', margin: '0 0 12px 0' }}>₹22,999 <small style={{ fontSize: '0.8rem', color: '#94A3B8' }}>/ year</small></h2>
                <p style={{ fontSize: '0.8rem', color: '#CBD5E1' }}>365 Days all-access across all 6 arenas & tournaments.</p>
              </div>
            </div>
          )}

          {activeTab === 'revenue' && (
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
                      <th>Payment Method</th>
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
          )}
        </div>
      </div>

      {/* MODAL: ADD COACH */}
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
                  placeholder="e.g. Badminton Singles Coach"
                  value={newTrainerForm.specialty}
                  onChange={(e) => setNewTrainerForm({ ...newTrainerForm, specialty: e.target.value })}
                />
              </div>

              <div className="form-group-admin">
                <label>Experience</label>
                <input
                  type="text"
                  required
                  className="form-control-admin"
                  placeholder="e.g. 6+ Years"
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
}
