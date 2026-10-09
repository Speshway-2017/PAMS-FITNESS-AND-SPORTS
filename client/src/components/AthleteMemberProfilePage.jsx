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
  const planName = user.plan || user.membershipPlan || 'Standard Athlete Pass';
  const isFreePlan = planName.toLowerCase().includes('free');
  const planPrice = isFreePlan
    ? '₹ 0.00'
    : planName.toLowerCase().includes('annual')
    ? '₹ 18,999.00'
    : planName.toLowerCase().includes('3-month')
    ? '₹ 5,999.00'
    : '₹ 2,499.00';

  const totalSpend = isFreePlan
    ? '₹ 0.00'
    : planName.toLowerCase().includes('annual')
    ? '₹ 18,999.00'
    : planName.toLowerCase().includes('3-month')
    ? '₹ 6,499.00'
    : '₹ 2,999.00';

  const joinDateFormatted = user.joinDate || '2026-10-08';
  const validUntilDate =
    user.expiry ||
    user.membershipExpiry ||
    new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const bioTagCode =
    user.bioTag ||
    `PAMS-BIO-${(user.name || 'USR').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase()}-941`;

  // Dynamic or fallback payments
  const paymentsList =
    user.payments && user.payments.length > 0
      ? user.payments
      : [
          {
            id: 'INV-2026-9810',
            desc: `${planName} Subscription Renewal`,
            date: joinDateFormatted,
            method: isFreePlan ? 'Complimentary Onboarding' : 'UPI (PhonePe)',
            status: 'Paid',
            amount: planPrice,
          },
          {
            id: 'INV-2026-9520',
            desc: 'Smart Locker & Biometric Key Tag Allocation',
            date: joinDateFormatted,
            method: 'GooglePay UPI',
            status: 'Paid',
            amount: '₹ 500.00',
          },
          {
            id: 'INV-2026-9214',
            desc: 'Initial Onboarding Assessment & Body Scan (InBody 570)',
            date: joinDateFormatted,
            method: 'Complimentary',
            status: 'Zero Fee',
            amount: '₹ 0.00',
          },
        ];

  // Dynamic or fallback attendance
  const attendanceLogs =
    user.attendance && user.attendance.length > 0
      ? user.attendance
      : [
          {
            date: 'Today',
            time: '06:30 AM',
            gate: 'Main Turnstile Gate 1',
            zone: isSports ? 'Badminton Court Floor' : 'Weight Floor & Cardio Area',
            method: 'Biometric Fingerprint',
            status: 'Present',
          },
          {
            date: 'Yesterday',
            time: '06:45 AM',
            gate: 'Main Turnstile Gate 1',
            zone: isSports ? 'Turf Arena & Practice Nets' : 'Functional Cross-Training',
            method: 'Biometric Fingerprint',
            status: 'Present',
          },
          {
            date: '2 Days Ago',
            time: '07:15 AM',
            gate: 'Turnstile Gate 2',
            zone: isSports ? 'Indoor Sports Hall' : 'Cardio & Recovery Zone',
            method: 'RFID Smart Tag',
            status: 'Present',
          },
          {
            date: '4 Days Ago',
            time: '06:30 AM',
            gate: 'Main Turnstile Gate 1',
            zone: isSports ? 'Badminton Court 2' : 'Powerlifting & Free Weights',
            method: 'Biometric Fingerprint',
            status: 'Present',
          },
          {
            date: '5 Days Ago',
            time: '06:40 AM',
            gate: 'Main Turnstile Gate 1',
            zone: isSports ? 'Sports Recovery Lounge' : 'HIIT & Stretching Zone',
            method: 'Biometric Fingerprint',
            status: 'Present',
          },
        ];

  // Dynamic or fallback bookings
  const bookingsHistory =
    user.bookings && user.bookings.length > 0
      ? user.bookings
      : [
          {
            id: '#BK-3891402',
            activity: isSports
              ? 'Badminton Synthetic Court 3'
              : 'Hypertrophy Strength & Conditioning',
            date: 'Tomorrow',
            slot: '06:30 AM - 07:30 AM',
            status: 'Confirmed',
            amount: isSports ? '₹ 499.00' : 'Included in Plan',
          },
          {
            id: '#BK-3890214',
            activity: isSports
              ? 'Turf Box Cricket Nets'
              : 'Coach 1-on-1 Fitness Assessment',
            date: '3 Days Ago',
            slot: '07:00 PM - 08:00 PM',
            status: 'Completed',
            amount: 'Included in Plan',
          },
        ];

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
              <span className="kpi-subtext">Active All-Access • Auto-renews</span>
            </div>
            <div className="profile-kpi-chip">
              <span className="kpi-label">TOTAL SPENT</span>
              <span className="kpi-number">{totalSpend}</span>
              <span className="kpi-subtext">Invoices Settled</span>
            </div>
            <div className="profile-kpi-chip">
              <span className="kpi-label">ATTENDANCE</span>
              <span className="kpi-number">18 Sessions</span>
              <span className="kpi-subtext">88% Consistency</span>
            </div>
            <div className="profile-kpi-chip">
              <span className="kpi-label">BOOKED PASSES</span>
              <span className="kpi-number">{bookingsHistory.length} Passes</span>
              <span className="kpi-subtext">Arena & Training</span>
            </div>
          </div>
        </div>

        {/* 2c. SUB-NAV TABS */}
        <div className="profile-page-nav-bar">
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === 'overview' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <i className="fa-solid fa-address-card"></i>
            <span>Profile Overview</span>
          </button>
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === 'membership' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('membership')}
          >
            <i className="fa-solid fa-crown"></i>
            <span>Membership Plan & Perks</span>
          </button>
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === 'payments' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('payments')}
          >
            <i className="fa-solid fa-receipt"></i>
            <span>Payments & Invoices</span>
            <span className="profile-tab-badge">{paymentsList.length}</span>
          </button>
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === 'attendance' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('attendance')}
          >
            <i className="fa-solid fa-calendar-check"></i>
            <span>Attendance History</span>
            <span className="profile-tab-badge">{attendanceLogs.length}</span>
          </button>
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === 'bookings' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            <i className="fa-solid fa-ticket"></i>
            <span>Court & Activity Bookings</span>
            <span className="profile-tab-badge">{bookingsHistory.length}</span>
          </button>
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === 'telemetry' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('telemetry')}
          >
            <i className="fa-solid fa-chart-line"></i>
            <span>Body Scan & Metrics</span>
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
                <span className="profile-card-value">{user.phone || '+91 98765 43210'}</span>
                <span className="profile-card-sub">Verified Mobile Number</span>
              </div>

              <div className="profile-info-card">
                <span className="profile-card-header-label">
                  <i className="fa-solid fa-envelope" style={{ color: '#8B5CF6' }}></i> Email Address
                </span>
                <span className="profile-card-value">{user.email || 'customer@pamsfitness.com'}</span>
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
                <span className="profile-card-sub">Gate Turnstile RFID Synchronized</span>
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
                  {user.emergencyContact || '+91 94401 88992 (Family Contact)'}
                </span>
                <span className="profile-card-sub">Medical & Emergency Dispatch</span>
              </div>

              <div className="profile-info-card">
                <span className="profile-card-header-label">
                  <i className="fa-solid fa-bullseye" style={{ color: '#06B6D4' }}></i> Fitness Goal
                </span>
                <span className="profile-card-value">{user.goal || 'Muscle Hypertrophy & Athletic Endurance'}</span>
                <span className="profile-card-sub">Customized Workout Track</span>
              </div>

              <div className="profile-info-card">
                <span className="profile-card-header-label">
                  <i className="fa-solid fa-lock" style={{ color: '#F97316' }}></i> Smart Locker
                </span>
                <span className="profile-card-value">Locker #B-24 (Cardio Wing)</span>
                <span className="profile-card-sub">RFID Key Synchronized</span>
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
                  <span><strong>Billing Cycle:</strong> {isFreePlan ? 'Free Tier' : 'Monthly Auto-Debit'}</span>
                  <span><strong>Valid Until:</strong> {validUntilDate}</span>
                  <span>
                    <strong>Status:</strong>{' '}
                    <span style={{ color: '#10B981', fontWeight: 800 }}>✓ Active & Verified</span>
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
                    <i className="fa-solid fa-circle-check"></i> 2 Free Personal Training assessments / month
                  </div>
                  <div className="profile-perk-item">
                    <i className="fa-solid fa-circle-check"></i> Hydration lounge & hydrotherapy shower suite
                  </div>
                  <div className="profile-perk-item">
                    <i className="fa-solid fa-circle-check"></i> Complimentary Body Composition Scan (InBody 570)
                  </div>
                  <div className="profile-perk-item">
                    <i className="fa-solid fa-circle-check"></i> 10% discount on PAMS Sports gear & nutrition store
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
                  {paymentsList.map((p, idx) => (
                    <tr key={p.id || idx}>
                      <td><strong>{p.id}</strong></td>
                      <td>{p.desc}</td>
                      <td>{p.date}</td>
                      <td>{p.method}</td>
                      <td>
                        <span className="profile-badge-paid">
                          <i className="fa-solid fa-check"></i> {p.status}
                        </span>
                      </td>
                      <td
                        style={{
                          textAlign: 'right',
                          fontWeight: 800,
                          color: p.amount === '₹ 0.00' ? '#10B981' : '#1E293B',
                        }}
                      >
                        {p.amount}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn-profile-receipt-download"
                          onClick={() => showToast(`Downloading PDF receipt for ${p.id}...`)}
                        >
                          <i className="fa-solid fa-download"></i> PDF
                        </button>
                      </td>
                    </tr>
                  ))}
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
                  ● 88% Monthly Consistency ({attendanceLogs.length} Verified Entries)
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
                  {attendanceLogs.map((a, idx) => (
                    <tr key={idx}>
                      <td><strong>{a.date}</strong></td>
                      <td><code className="profile-time-code">{a.time}</code></td>
                      <td>{a.gate}</td>
                      <td>{a.zone}</td>
                      <td>{a.method}</td>
                      <td>
                        <span className="profile-badge-present">
                          <i className="fa-solid fa-check"></i> {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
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
                  {bookingsHistory.map((b, idx) => (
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
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 6: BODY METRICS & SCAN */}
          {activeTab === 'telemetry' && (
            <div className="profile-tab-section">
              <div className="profile-section-subhead">
                <h4>InBody 570 Composition Assessment</h4>
                <span className="profile-subhead-count">Latest Scan: {joinDateFormatted}</span>
              </div>

              <div className="profile-telemetry-grid">
                <div className="telemetry-card">
                  <span className="telemetry-lbl">Weight</span>
                  <span className="telemetry-val">74.2 kg</span>
                  <span className="telemetry-sub">Optimal Range</span>
                </div>
                <div className="telemetry-card">
                  <span className="telemetry-lbl">Body Fat %</span>
                  <span className="telemetry-val">14.8 %</span>
                  <span className="telemetry-sub">Athletic Category</span>
                </div>
                <div className="telemetry-card">
                  <span className="telemetry-lbl">Skeletal Muscle</span>
                  <span className="telemetry-val">37.6 kg</span>
                  <span className="telemetry-sub">+1.2 kg this month</span>
                </div>
                <div className="telemetry-card">
                  <span className="telemetry-lbl">BMI Score</span>
                  <span className="telemetry-val">22.6</span>
                  <span className="telemetry-sub">Normal (18.5 - 24.9)</span>
                </div>
                <div className="telemetry-card">
                  <span className="telemetry-lbl">Basal Metabolic Rate</span>
                  <span className="telemetry-val">1,820 kcal</span>
                  <span className="telemetry-sub">Daily Caloric Burn</span>
                </div>
                <div className="telemetry-card">
                  <span className="telemetry-lbl">Visceral Fat Level</span>
                  <span className="telemetry-val">Level 4</span>
                  <span className="telemetry-sub">Excellent (Level 1-9)</span>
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
