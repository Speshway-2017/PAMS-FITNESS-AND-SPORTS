import React, { useState } from 'react';
import './AthleteMemberProfilePage.css';

export default function AthleteMemberProfilePage({
  user,
  disciplineConfig,
  currentDiscipline = 'gym',
  onBack,
  onEdit,
  onCheckIn,
  showToast = (msg) => console.log(msg),
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [copiedId, setCopiedId] = useState(false);

  if (!user) return null;

  const isSports = (currentDiscipline || '').toLowerCase() === 'sports';
  const config = disciplineConfig || {
    name: 'Gym & Strength Operations',
    shortName: 'Gym',
    tagline: 'Hypertrophy, Powerlifting & Cardio Zone',
    accentColor: '#FF3278',
    accentClass: 'gym',
  };

  const initials = (user.name || 'A')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  // Determine plan pricing and perks display
  const planName = user.membershipPlan || user.plan || 'No Active Plan';
  const isFreePlan = (planName || '').toLowerCase().includes('free') || planName === 'No Active Plan';
  const planPrice = user.amountPaid && Number(user.amountPaid) > 0
    ? `₹ ${Number(user.amountPaid).toLocaleString('en-IN')}`
    : (isFreePlan ? '₹ 0.00' : 'Included');

  const joinDateFormatted = user.membershipStartDate || user.joinDate || (user.createdAt ? new Date(user.createdAt).toISOString().split('T')[0] : '--');
  const validUntilDate = user.expiry || user.membershipExpiry || '--';

  const bioTagCode =
    user.bioTag ||
    (user.id || user._id ? `RFID-${String(user.id || user._id).replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase()}` : 'Not Assigned');

  // Live payments only (No dummy invoices)
  const paymentsList =
    Array.isArray(user.payments) && user.payments.length > 0
      ? user.payments
      : (user.amountPaid && Number(user.amountPaid) > 0
        ? [
            {
              id: `INV-MEM-${String(user._id || user.id || '101').replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase()}`,
              desc: `${planName} Subscription`,
              date: joinDateFormatted !== '--' ? joinDateFormatted : 'Recent',
              method: user.paymentMethod || 'Online Payment',
              status: user.membershipStatus === 'Active' || user.status === 'Active' ? 'Paid' : (user.status || 'Paid'),
              amount: `₹ ${Number(user.amountPaid).toLocaleString('en-IN')}`,
            },
          ]
        : []);

  const totalSpend = user.amountPaid && Number(user.amountPaid) > 0
    ? `₹ ${Number(user.amountPaid).toLocaleString('en-IN')}`
    : (paymentsList.length > 0
        ? `₹ ${paymentsList.reduce((sum, p) => {
            const num = Number(String(p.amount || 0).replace(/[^0-9.-]+/g, '')) || 0;
            return sum + num;
          }, 0).toLocaleString('en-IN')}`
        : '₹ 0.00');

  // Live attendance only (No dummy logs)
  const attendanceLogs =
    Array.isArray(user.attendanceLogs) && user.attendanceLogs.length > 0
      ? user.attendanceLogs
      : (Array.isArray(user.attendance) && user.attendance.length > 0 ? user.attendance : []);

  // Live bookings only (No dummy bookings)
  const bookingsHistory = Array.isArray(user.bookings) ? user.bookings : [];

  const handleCopyId = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(user.id || user._id || '');
      setCopiedId(true);
      showToast(`Copied ID ${user.id || user._id} to clipboard!`);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const handleExportPDF = () => {
    showToast(`Generating comprehensive 360° Athlete Dossier PDF for ${user.name}...`);
    setTimeout(() => {
      window.print();
    }, 400);
  };

  return (
    <div className={`pams-athlete-profile-page-root ${isSports ? 'sports' : ''}`}>
      {/* 1. TOP BREADCRUMBS & NAVIGATION ACTION BAR */}
      <div className="profile-page-top-bar">
        <div className="profile-page-nav-left">
          <button
            type="button"
            className="btn-profile-back"
            onClick={onBack}
            title="Return to Athletes Directory"
          >
            <i className="fa-solid fa-arrow-left"></i>
            <span>Back to Members</span>
          </button>

          <div className="profile-breadcrumbs">
            <span className="breadcrumb-item" onClick={onBack}>
              {config.name || 'Discipline'}
            </span>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-item" onClick={onBack}>
              Athletes & Members
            </span>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-current">{user.name}</span>
          </div>
        </div>

        <div className="profile-page-nav-right">
          <button
            type="button"
            className="btn-profile-top-action"
            onClick={handleExportPDF}
          >
            <i className="fa-solid fa-file-arrow-down"></i>
            <span>Export Dossier</span>
          </button>
          <button
            type="button"
            className="btn-profile-top-action highlight"
            onClick={() => onEdit && onEdit(user)}
          >
            <i className="fa-solid fa-pen-to-square"></i>
            <span>Edit Profile</span>
          </button>
        </div>
      </div>

      {/* 2. MAIN PROFILE DOSSIER CONTAINER */}
      <div className="profile-page-card">
        {/* 2a. HERO BANNER HEADER */}
        <div className="profile-hero-header">
          <div className="profile-hero-top">
            <div className="profile-hero-left">
              <div className={`profile-avatar-large ${isSports ? 'sports' : ''}`}>
                {initials}
              </div>
              <div className="profile-hero-title">
                <div className="profile-name-row">
                  <h2>{user.name}</h2>
                  <span className="profile-status-badge">
                    <span className="profile-status-dot"></span>
                    {user.status || 'Active'}
                  </span>
                </div>

                <div className="profile-hero-meta">
                  <span
                    className="profile-id-pill"
                    onClick={handleCopyId}
                    title="Click to copy ID"
                  >
                    <i className="fa-solid fa-fingerprint" style={{ marginRight: 4 }}></i>
                    ID: {user.id || user._id}
                    <i
                      className={`fa-solid ${copiedId ? 'fa-check text-green' : 'fa-copy'}`}
                      style={{ marginLeft: 6, fontSize: '0.7rem' }}
                    ></i>
                  </span>

                  <span className={`profile-plan-pill ${isSports ? 'sports' : ''}`}>
                    <i className="fa-solid fa-crown" style={{ marginRight: 4 }}></i>
                    {planName}
                  </span>

                  <span className="profile-discipline-pill">
                    <i className="fa-solid fa-dumbbell" style={{ marginRight: 4 }}></i>
                    {config.shortName || 'Fitness'}
                  </span>
                </div>
              </div>
            </div>

            <div className="profile-hero-actions-right">
              <button
                type="button"
                className="profile-quick-action-btn"
                onClick={() => {
                  if (onCheckIn) {
                    onCheckIn(user);
                  } else {
                    showToast(`✓ Check-in recorded for ${user.name}!`);
                  }
                }}
              >
                <i className="fa-solid fa-qrcode"></i>
                <span>Log Check-in</span>
              </button>
              <button
                type="button"
                className="profile-quick-action-btn close"
                onClick={onBack}
                title="Close and return to list"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>

          {/* 2b. QUICK 4-CARD KPI METRICS STRIP */}
          <div className="profile-hero-kpis">
            <div className="profile-kpi-chip">
              <span className="kpi-label">MEMBERSHIP TIER</span>
              <span className="kpi-number">{planName}</span>
              <span className="kpi-subtext">{user.status === 'Active' ? 'Active Membership' : 'No Active Pass'}</span>
            </div>
            <div className="profile-kpi-chip">
              <span className="kpi-label">TOTAL SPENT</span>
              <span className="kpi-number">{totalSpend}</span>
              <span className="kpi-subtext">Invoices Settled</span>
            </div>
            <div className="profile-kpi-chip">
              <span className="kpi-label">ATTENDANCE</span>
              <span className="kpi-number">{attendanceLogs.length} Sessions</span>
              <span className="kpi-subtext">{attendanceLogs.length > 0 ? `${attendanceLogs.length} Verified Entries` : 'No check-in logs'}</span>
            </div>
            <div className="profile-kpi-chip">
              <span className="kpi-label">BOOKED PASSES</span>
              <span className="kpi-number">{bookingsHistory.length} Passes</span>
              <span className="kpi-subtext">{bookingsHistory.length > 0 ? 'Arena & Training' : 'No bookings'}</span>
            </div>
          </div>
        </div>

        {/* 2c. SUB-NAV TABS */}
        <div className="profile-page-nav-bar no-scrollbar" role="tablist">
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === 'overview' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('overview')}
            title="Profile Overview"
          >
            <i className="fa-solid fa-address-card"></i>
            <span>Profile Overview</span>
          </button>
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === 'membership' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('membership')}
            title="Membership Plan & Perks"
          >
            <i className="fa-solid fa-crown"></i>
            <span>Membership Plan</span>
          </button>
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === 'payments' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('payments')}
            title="Payments & Invoices"
          >
            <i className="fa-solid fa-receipt"></i>
            <span>Payments</span>
            <span className="profile-tab-badge">{paymentsList.length}</span>
          </button>
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === 'attendance' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('attendance')}
            title="Attendance History"
          >
            <i className="fa-solid fa-calendar-check"></i>
            <span>Attendance</span>
            <span className="profile-tab-badge">{attendanceLogs.length}</span>
          </button>
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === 'bookings' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('bookings')}
            title={isSports ? 'Court Bookings' : 'Activity & Bookings'}
          >
            <i className="fa-solid fa-ticket"></i>
            <span>{isSports ? 'Court Bookings' : 'Bookings'}</span>
            <span className="profile-tab-badge">{bookingsHistory.length}</span>
          </button>
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === 'telemetry' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('telemetry')}
            title="Body Scan & Metrics"
          >
            <i className="fa-solid fa-chart-line"></i>
            <span>Body Metrics</span>
          </button>
        </div>

        {/* 2d. SCROLLABLE TAB CONTENT */}
        <div className="profile-page-body">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="profile-bento-grid">
              <div className="profile-info-card">
                <span className="profile-card-header-label">
                  <i className="fa-solid fa-phone" style={{ color: '#3B82F6' }}></i> Contact Phone
                </span>
                <span className="profile-card-value">{user.phone && user.phone !== 'N/A' ? user.phone : 'Not Provided'}</span>
                <span className="profile-card-sub">Mobile Contact</span>
              </div>

              <div className="profile-info-card">
                <span className="profile-card-header-label">
                  <i className="fa-solid fa-envelope" style={{ color: '#8B5CF6' }}></i> Email Address
                </span>
                <span className="profile-card-value">{user.email || 'Not Provided'}</span>
                <span className="profile-card-sub">Primary Dispatch & Invoices</span>
              </div>

              <div className="profile-info-card">
                <span className="profile-card-header-label">
                  <i className="fa-solid fa-calendar" style={{ color: '#F59E0B' }}></i> Enrollment Date
                </span>
                <span className="profile-card-value">{joinDateFormatted}</span>
                <span className="profile-card-sub">Initial Registration Date</span>
              </div>

              <div className="profile-info-card">
                <span className="profile-card-header-label">
                  <i className="fa-solid fa-fingerprint" style={{ color: '#10B981' }}></i> Biometric RFID Tag
                </span>
                <span className="profile-card-value">{bioTagCode}</span>
                <span className="profile-card-sub">Gate Turnstile RFID</span>
              </div>

              <div className="profile-info-card">
                <span className="profile-card-header-label">
                  <i className="fa-solid fa-dumbbell" style={{ color: '#EC4899' }}></i> Assigned Discipline
                </span>
                <span className="profile-card-value">{config.name}</span>
                <span className="profile-card-sub">{config.tagline}</span>
              </div>

              <div className="profile-info-card">
                <span className="profile-card-header-label">
                  <i className="fa-solid fa-heart-pulse" style={{ color: '#EF4444' }}></i> Emergency Contact
                </span>
                <span className="profile-card-value">
                  {user.emergencyContact || 'Not Provided'}
                </span>
                <span className="profile-card-sub">Emergency Dispatch</span>
              </div>

              <div className="profile-info-card">
                <span className="profile-card-header-label">
                  <i className="fa-solid fa-bullseye" style={{ color: '#06B6D4' }}></i> Fitness Goal
                </span>
                <span className="profile-card-value">{user.goal || (user.workoutPlan?.split || 'General Fitness & Health')}</span>
                <span className="profile-card-sub">Target Plan Track</span>
              </div>

              <div className="profile-info-card">
                <span className="profile-card-header-label">
                  <i className="fa-solid fa-lock" style={{ color: '#F97316' }}></i> Smart Locker
                </span>
                <span className="profile-card-value">{user.smartLocker || user.locker || 'Not Assigned'}</span>
                <span className="profile-card-sub">Facility Locker</span>
              </div>
            </div>
          )}

          {/* TAB 2: MEMBERSHIP & PERKS */}
          {activeTab === 'membership' && (
            <div className="profile-tab-section">
              <div className={`profile-plan-highlight-box ${isSports ? 'sports' : ''}`}>
                <div className="profile-plan-box-top">
                  <div>
                    <span className="profile-plan-box-sub">Active Membership Tier</span>
                    <h3 className="profile-plan-box-title">{planName}</h3>
                  </div>
                  <div className="profile-plan-price-tag">
                    {planPrice}
                    <span className="profile-plan-price-freq">{isFreePlan ? '' : '/month'}</span>
                  </div>
                </div>

                <div className="profile-plan-meta-strip">
                  <span><strong>Billing Cycle:</strong> {isFreePlan ? 'Free Tier' : (user.membershipDuration || 'Monthly')}</span>
                  <span><strong>Valid Until:</strong> {validUntilDate}</span>
                  <span>
                    <strong>Status:</strong>{' '}
                    <span style={{ color: user.status === 'Active' ? '#10B981' : '#F59E0B', fontWeight: 800 }}>
                      {user.status === 'Active' ? '✓ Active & Verified' : (user.status || 'No Membership')}
                    </span>
                  </span>
                </div>

                <div className="profile-perks-list">
                  <div className="profile-perk-item">
                    <i className="fa-solid fa-circle-check"></i> Unlimited access to {config.shortName} facility
                  </div>
                  <div className="profile-perk-item">
                    <i className="fa-solid fa-circle-check"></i> Digital RFID turnstile pass & Smart locker access
                  </div>
                  <div className="profile-perk-item">
                    <i className="fa-solid fa-circle-check"></i> Personal Training coaching assistance
                  </div>
                  <div className="profile-perk-item">
                    <i className="fa-solid fa-circle-check"></i> Hydration lounge & shower suite
                  </div>
                  <div className="profile-perk-item">
                    <i className="fa-solid fa-circle-check"></i> Complimentary Body Composition Scan (InBody)
                  </div>
                  <div className="profile-perk-item">
                    <i className="fa-solid fa-circle-check"></i> Member discount on PAMS Sports gear & store
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PAYMENTS & INVOICES */}
          {activeTab === 'payments' && (
            <div className="profile-tab-section">
              <div className="profile-section-subhead">
                <h4>Invoice Settlement Ledger</h4>
                <span className="profile-subhead-count">{paymentsList.length} Transactions</span>
              </div>

              <table className="profile-data-table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Description</th>
                    <th>Date</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                    <th style={{ textAlign: 'right' }}>Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentsList.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '40px 20px', color: '#64748B' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                          <i className="fa-solid fa-receipt" style={{ fontSize: '28px', color: '#CBD5E1' }}></i>
                          <span style={{ fontWeight: 600, fontSize: '13px' }}>No invoice settlement records found</span>
                          <span style={{ fontSize: '11px', color: '#94A3B8' }}>Transactions and payment receipts will appear here once recorded in database.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paymentsList.map((p, idx) => (
                      <tr key={p.id || p.invoiceId || idx}>
                        <td><strong>{p.id || p.invoiceId}</strong></td>
                        <td>{p.desc || p.planOrItem || p.type || 'Membership Fee'}</td>
                        <td>{p.date || '--'}</td>
                        <td>{p.method || p.paymentMethod || 'Online'}</td>
                        <td>
                          <span className="profile-badge-paid">
                            <i className="fa-solid fa-check"></i> {p.status || 'Paid'}
                          </span>
                        </td>
                        <td
                          style={{
                            textAlign: 'right',
                            fontWeight: 800,
                            color: String(p.amount).includes('0.00') ? '#10B981' : '#1E293B',
                          }}
                        >
                          {typeof p.amount === 'number' ? `₹ ${p.amount.toLocaleString('en-IN')}` : p.amount}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="btn-profile-receipt-download"
                            onClick={() => showToast(`Downloading PDF receipt for ${p.id || p.invoiceId}...`)}
                          >
                            <i className="fa-solid fa-download"></i> PDF
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 4: ATTENDANCE HISTORY */}
          {activeTab === 'attendance' && (
            <div className="profile-tab-section">
              <div className="profile-section-subhead">
                <h4>Gate Logs & Biometric Verification History</h4>
                <span className="profile-attendance-rate">
                  ● {attendanceLogs.length} Verified Entries
                </span>
              </div>

              <table className="profile-data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Access Point</th>
                    <th>Facility Zone</th>
                    <th>Verification</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceLogs.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '40px 20px', color: '#64748B' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                          <i className="fa-solid fa-calendar-check" style={{ fontSize: '28px', color: '#CBD5E1' }}></i>
                          <span style={{ fontWeight: 600, fontSize: '13px' }}>No turnstile gate attendance logs recorded</span>
                          <span style={{ fontSize: '11px', color: '#94A3B8' }}>Biometric check-ins and NFC turnstile entries will appear here.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    attendanceLogs.map((a, idx) => (
                      <tr key={a.id || a.logId || idx}>
                        <td><strong>{a.date || 'Today'}</strong></td>
                        <td><code className="profile-time-code">{a.time || a.timeIn || '--'}</code></td>
                        <td>{a.gate || a.terminal || 'Main Gate'}</td>
                        <td>{a.zone || (isSports ? 'Sports Floor' : 'Weight Floor')}</td>
                        <td>{a.method || a.verification || 'Biometric'}</td>
                        <td>
                          <span className="profile-badge-present">
                            <i className="fa-solid fa-check"></i> {a.status || 'Present'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 5: BOOKINGS & PASSES */}
          {activeTab === 'bookings' && (
            <div className="profile-tab-section">
              <div className="profile-section-subhead">
                <h4>Reserved Court Sessions & Training Passes</h4>
                <span className="profile-subhead-count">{bookingsHistory.length} Passes</span>
              </div>

              <table className="profile-data-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Activity / Court</th>
                    <th>Date & Time</th>
                    <th>Slot</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {bookingsHistory.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '40px 20px', color: '#64748B' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                          <i className="fa-solid fa-ticket" style={{ fontSize: '28px', color: '#CBD5E1' }}></i>
                          <span style={{ fontWeight: 600, fontSize: '13px' }}>No reserved passes or court bookings found</span>
                          <span style={{ fontSize: '11px', color: '#94A3B8' }}>Booked activities and training slots will be listed here.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    bookingsHistory.map((b, idx) => (
                      <tr key={b.id || idx}>
                        <td><strong>{b.id}</strong></td>
                        <td>{b.activity}</td>
                        <td>{b.date}</td>
                        <td>{b.slot}</td>
                        <td>
                          <span className="profile-badge-paid">
                            <i className="fa-solid fa-circle-check"></i> {b.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 800 }}>{b.amount}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 6: BODY METRICS & SCAN */}
          {activeTab === 'telemetry' && (
            <div className="profile-tab-section">
              <div className="profile-section-subhead">
                <h4>InBody Composition Assessment & Body Metrics</h4>
                <span className="profile-subhead-count">
                  {user.weight || user.bodyFat ? `Recorded: ${joinDateFormatted}` : 'Assessment Pending'}
                </span>
              </div>

              <div className="profile-telemetry-grid">
                <div className="athlete-telemetry-card telemetry-card">
                  <span className="telemetry-lbl">
                    <i className="fa-solid fa-weight-scale" style={{ color: '#3B82F6' }}></i>
                    Weight
                  </span>
                  <span className="telemetry-val">{user.weight ? `${user.weight} kg` : '--'}</span>
                  <span className="telemetry-sub">{user.weight ? 'Body Weight' : 'Not Recorded'}</span>
                </div>
                <div className="athlete-telemetry-card telemetry-card">
                  <span className="telemetry-lbl">
                    <i className="fa-solid fa-percent" style={{ color: '#F59E0B' }}></i>
                    Body Fat %
                  </span>
                  <span className="telemetry-val">{user.bodyFat ? `${user.bodyFat}%` : '--'}</span>
                  <span className="telemetry-sub">{user.bodyFat ? 'Body Composition' : 'Not Recorded'}</span>
                </div>
                <div className="athlete-telemetry-card telemetry-card">
                  <span className="telemetry-lbl">
                    <i className="fa-solid fa-ruler-vertical" style={{ color: '#8B5CF6' }}></i>
                    Height
                  </span>
                  <span className="telemetry-val">{user.height ? `${user.height} cm` : '--'}</span>
                  <span className="telemetry-sub">{user.height ? 'Stature Measurement' : 'Not Recorded'}</span>
                </div>
                <div className="athlete-telemetry-card telemetry-card">
                  <span className="telemetry-lbl">
                    <i className="fa-solid fa-droplet" style={{ color: '#EF4444' }}></i>
                    Blood Group
                  </span>
                  <span className="telemetry-val">{user.bloodGroup || '--'}</span>
                  <span className="telemetry-sub">{user.bloodGroup ? 'Medical Record' : 'Not Recorded'}</span>
                </div>
                <div className="athlete-telemetry-card telemetry-card">
                  <span className="telemetry-lbl">
                    <i className="fa-solid fa-dumbbell" style={{ color: '#10B981' }}></i>
                    Strength PR (Bench)
                  </span>
                  <span className="telemetry-val">{user.progress?.benchPressPR ? `${user.progress.benchPressPR} kg` : '--'}</span>
                  <span className="telemetry-sub">{user.progress?.benchPressPR ? 'Personal Record' : 'Not Logged'}</span>
                </div>
                <div className="athlete-telemetry-card telemetry-card">
                  <span className="telemetry-lbl">
                    <i className="fa-solid fa-bullseye" style={{ color: '#EC4899' }}></i>
                    Target Weight
                  </span>
                  <span className="telemetry-val">{user.progress?.targetWeight ? `${user.progress.targetWeight} kg` : '--'}</span>
                  <span className="telemetry-sub">{user.progress?.targetWeight ? 'Coaching Goal' : 'Not Set'}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2e. FOOTER ACTIONS */}
        <div className="profile-page-footer">
          <div className="profile-footer-left">
            <button
              type="button"
              className="btn-profile-secondary"
              onClick={handleExportPDF}
            >
              <i className="fa-solid fa-file-arrow-down"></i> Export Member PDF
            </button>
            <button
              type="button"
              className="btn-profile-secondary"
              onClick={onBack}
            >
              <i className="fa-solid fa-arrow-left"></i> Back to Directory
            </button>
          </div>

          <div className="profile-footer-right">
            <button
              type="button"
              className="btn-profile-secondary"
              onClick={() => onEdit && onEdit(user)}
            >
              <i className="fa-solid fa-pen-to-square"></i> Edit Athlete
            </button>
            <button
              type="button"
              className={`btn-profile-primary ${isSports ? 'sports' : ''}`}
              onClick={onBack}
            >
              ✓ Close Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
