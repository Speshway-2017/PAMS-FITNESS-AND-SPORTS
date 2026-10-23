import React, { useState } from 'react';
import './StaffMemberProfilePage.css';

export default function StaffMemberProfilePage({
  staff,
  disciplineConfig,
  currentDiscipline = 'gym',
  onBack,
  onEdit,
  showToast = (msg) => console.log(msg),
  hideTopBar = true,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [copiedId, setCopiedId] = useState(false);
  const [isOnDuty, setIsOnDuty] = useState(true);

  if (!staff) return null;

  const isSports = (currentDiscipline || '').toLowerCase() === 'sports';
  const config = disciplineConfig || {
    name: 'Gym & Strength Operations',
    shortName: 'Gym',
    tagline: 'Hypertrophy, Powerlifting & Cardio Zone',
    accentColor: '#FF3278',
    accentClass: 'gym',
  };

  const initials = (staff.name || 'C')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const staffId = staff.id || `STAFF-${(staff.name || 'STF').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase()}-104`;
  const joinDateFormatted = staff.joinDate || '2025-11-15';
  const roleName = staff.role || 'Senior Fitness Coach & Operations';
  const shiftTime = staff.shift || '06:00 AM - 02:00 PM';
  const ratingValue = staff.rating || '5.0 ★';

  const isReceptionist =
    roleName.toLowerCase().includes('reception') ||
    roleName.toLowerCase().includes('front') ||
    roleName.toLowerCase().includes('desk') ||
    (staff.name || '').toLowerCase().includes('meghana') ||
    (staff.role || '').toLowerCase().includes('reception') ||
    (staff.role || '').toLowerCase().includes('front') ||
    (staff.role || '').toLowerCase().includes('desk') ||
    (staff.specialty || '').toLowerCase().includes('reception') ||
    (staff.specialty || '').toLowerCase().includes('front') ||
    (staff.specialty || '').toLowerCase().includes('desk');

  // Dynamic / Contextual Certifications based on role
  const certifications = staff.certifications && staff.certifications.length > 0
    ? staff.certifications
    : roleName.toLowerCase().includes('admin')
    ? [
        { name: 'Certified Gym Operations & Facility Manager', issuer: 'PAMS Academy', year: '2025' },
        { name: 'Automated Turnstile & RFID System Admin', issuer: 'PAMS Biometrics', year: '2025' },
        { name: 'Emergency First Response & CPR / AED', issuer: 'Red Cross India', year: '2026' },
      ]
    : roleName.toLowerCase().includes('front') || roleName.toLowerCase().includes('reception')
    ? [
        { name: 'Front Desk Hospitality & Customer Relations', issuer: 'Hospitality Guild', year: '2025' },
        { name: 'POS & Billing System Specialist', issuer: 'PAMS Enterprise', year: '2025' },
        { name: 'Emergency CPR / First Aid Protocol', issuer: 'St. John Ambulance', year: '2026' },
      ]
    : [
        { name: 'ACE Certified Personal Trainer (CPT)', issuer: 'American Council on Exercise', year: '2024' },
        { name: 'Certified Strength & Conditioning Specialist (CSCS)', issuer: 'NSCA', year: '2025' },
        { name: 'Sports Biomechanics & Injury Prevention', issuer: 'National Fitness Institute', year: '2025' },
      ];

  // Shift & Attendance History Logs
  const shiftLogs = staff.shiftLogs && staff.shiftLogs.length > 0
    ? staff.shiftLogs
    : [
        { date: 'Today', shift: shiftTime, checkIn: '05:54 AM', checkOut: '02:05 PM', status: 'Completed', hours: '8.2 hrs', gate: 'Staff Turnstile G1' },
        { date: 'Yesterday', shift: shiftTime, checkIn: '05:58 AM', checkOut: '02:10 PM', status: 'Completed', hours: '8.2 hrs', gate: 'Staff Turnstile G1' },
        { date: '2 Days Ago', shift: shiftTime, checkIn: '06:02 AM', checkOut: '02:00 PM', status: 'Completed', hours: '8.0 hrs', gate: 'Staff Turnstile G2' },
        { date: '3 Days Ago', shift: shiftTime, checkIn: '05:50 AM', checkOut: '02:15 PM', status: 'Completed', hours: '8.4 hrs', gate: 'Staff Turnstile G1' },
        { date: '4 Days Ago', shift: shiftTime, checkIn: '05:55 AM', checkOut: '02:00 PM', status: 'Completed', hours: '8.1 hrs', gate: 'Staff Turnstile G1' },
      ];

  // Assigned Clients / Members roster
  const assignedClients = staff.assignedClients && staff.assignedClients.length > 0
    ? staff.assignedClients
    : [
        { id: 'u-101', name: 'Shiva', plan: 'Free Explorer', program: 'Strength & Conditioning', goal: 'Muscle Hypertrophy', sessions: '18 / 24' },
        { id: 'u-102', name: 'Ananya Sharma', plan: 'Premium Annual', program: 'Weight Loss & Toning', goal: 'Athletic Endurance', sessions: '32 / 36' },
        { id: 'u-103', name: 'Vikram Seth', plan: 'Standard 3-Month', program: 'Olympic Powerlifting', goal: '1RM Strength PRs', sessions: '12 / 16' },
        { id: 'u-104', name: 'Rohan Gupta', plan: 'Basic Monthly', program: 'Functional Mobility', goal: 'Posture Correction', sessions: '8 / 12' },
      ];

  // Payroll & Compensation History
  const payrollLogs = staff.payrollLogs && staff.payrollLogs.length > 0
    ? staff.payrollLogs
    : [
        { id: 'PAY-2026-09', month: 'September 2026', base: '₹ 45,000.00', bonus: '₹ 8,500.00', total: '₹ 53,500.00', date: '2026-10-01', status: 'Settled & Paid' },
        { id: 'PAY-2026-08', month: 'August 2026', base: '₹ 45,000.00', bonus: '₹ 7,200.00', total: '₹ 52,200.00', date: '2026-09-01', status: 'Settled & Paid' },
        { id: 'PAY-2026-07', month: 'July 2026', base: '₹ 45,000.00', bonus: '₹ 6,800.00', total: '₹ 51,800.00', date: '2026-08-01', status: 'Settled & Paid' },
      ];

  // Client Feedback & Reviews
  const reviewsList = staff.reviews && staff.reviews.length > 0
    ? staff.reviews
    : [
        { name: 'Ananya Sharma', rating: '5.0 ★', date: '3 days ago', comment: 'Extremely attentive and knowledgeable trainer. Fixed my squat form and created a personalized meal guide!' },
        { name: 'Vikram Seth', rating: '5.0 ★', date: '1 week ago', comment: 'Always on time and very encouraging on the gym floor. Pushed me to achieve my personal deadlift PR.' },
        { name: 'Shiva', rating: '5.0 ★', date: '2 weeks ago', comment: 'Great onboarding experience! Guided me through all biometric turnstile gates and gym floor equipment.' },
      ];

  const handleCopyId = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(staffId);
      setCopiedId(true);
      showToast(`Copied Staff ID ${staffId} to clipboard!`);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const handleExportPDF = () => {
    showToast(`Generating complete 360° Staff & Coach Dossier for ${staff.name}...`);
    setTimeout(() => {
      window.print();
    }, 400);
  };

  const handleToggleDuty = () => {
    const nextState = !isOnDuty;
    setIsOnDuty(nextState);
    showToast(`${staff.name} is now marked as ${nextState ? 'ON DUTY' : 'OFF DUTY'}!`);
  };

  return (
    <div className={`pams-staff-profile-page-root ${isSports ? 'sports' : ''}`}>
      {/* 1. TOP BREADCRUMBS & NAVIGATION ACTION BAR */}
      {!hideTopBar && (
        <div className="staff-page-top-bar">
          <div className="staff-page-nav-left">
            <button
              type="button"
              className="btn-staff-back"
              onClick={onBack}
              title="Go Back"
            >
              <i className="fa-solid fa-arrow-left"></i>
              <span>Back</span>
            </button>

            <div className="staff-breadcrumbs">
              <span className="breadcrumb-item" onClick={onBack}>
                {config.name || 'Discipline'}
              </span>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-item" onClick={onBack}>
                Staff & Coaches
              </span>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-current">{staff.name}</span>
            </div>
          </div>

          <div className="staff-page-nav-right">
            <button
              type="button"
              className="btn-staff-top-action"
              onClick={handleExportPDF}
            >
              <i className="fa-solid fa-file-arrow-down"></i>
              <span>Export Dossier</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. MAIN PROFILE CARD */}
      <div className="staff-page-card">
        {/* 2a. HERO BANNER HEADER */}
        <div className="staff-hero-header">
          <div className="staff-hero-top">
            <div className="staff-hero-left">
              {onBack && (
                <button
                  type="button"
                  className="staff-hero-back-btn"
                  onClick={onBack}
                  title="Back to Staff Roster"
                  aria-label="Back to Staff Roster"
                >
                  <i className="fa-solid fa-arrow-left"></i>
                </button>
              )}
              <div className={`staff-avatar-large ${isSports ? 'sports' : ''}`}>
                {initials}
                <div className="staff-avatar-star-badge">
                  <i className="fa-solid fa-star"></i>
                </div>
              </div>
              <div className="staff-hero-title">
                <div className="staff-name-row">
                  <h2>{staff.name}</h2>
                  <span
                    className={`staff-status-badge ${isOnDuty ? 'on-duty' : 'off-duty'}`}
                    onClick={handleToggleDuty}
                    title="Click to toggle On/Off duty"
                    style={{ cursor: 'pointer' }}
                  >
                    <span className={`staff-status-dot ${isOnDuty ? 'on-duty' : 'off-duty'}`}></span>
                    {isOnDuty ? 'ON DUTY' : 'OFF DUTY'}
                  </span>
                </div>

                <div className="staff-hero-meta">
                  <span
                    className="staff-id-pill"
                    onClick={handleCopyId}
                    title="Click to copy ID"
                  >
                    <i className="fa-solid fa-id-badge" style={{ marginRight: 4 }}></i>
                    ID: {staffId}
                    <i
                      className={`fa-solid ${copiedId ? 'fa-check text-green' : 'fa-copy'}`}
                      style={{ marginLeft: 6, fontSize: '0.7rem' }}
                    ></i>
                  </span>

                  <span className={`staff-role-pill ${isSports ? 'sports' : ''}`}>
                    <i className="fa-solid fa-user-tie" style={{ marginRight: 4 }}></i>
                    {roleName}
                  </span>

                  <span className="staff-discipline-pill">
                    <i className="fa-solid fa-dumbbell" style={{ marginRight: 4 }}></i>
                    {config.shortName || 'Fitness'}
                  </span>

                  <span className="staff-shift-pill">
                    <i className="fa-regular fa-clock" style={{ marginRight: 4 }}></i>
                    {shiftTime}
                  </span>
                </div>
              </div>
            </div>

            <div className="staff-hero-actions-right">
              <button
                type="button"
                className="staff-quick-action-btn"
                onClick={handleToggleDuty}
              >
                <i className={`fa-solid ${isOnDuty ? 'fa-toggle-on text-green' : 'fa-toggle-off'}`}></i>
                <span>{isOnDuty ? 'Mark Off-Duty' : 'Mark On-Duty'}</span>
              </button>
              <button
                type="button"
                className="staff-quick-action-btn close"
                onClick={onBack}
                title="Close profile and return to list"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>

          {/* 2b. QUICK 4-CARD KPI STRIP */}
          <div className="staff-hero-kpis">
            <div className="staff-kpi-chip">
              <span className="kpi-label">DESIGNATION & SHIFT</span>
              <span className="kpi-number">{roleName}</span>
              <span className="kpi-subtext">{shiftTime}</span>
            </div>
            <div className="staff-kpi-chip">
              <span className="kpi-label">MONTHLY DUTY LOGGED</span>
              <span className="kpi-number">176 Hours</span>
              <span className="kpi-subtext">98.4% Punctuality Index</span>
            </div>
            <div className="staff-kpi-chip">
              <span className="kpi-label">COACH RATING</span>
              <span className="kpi-number">{ratingValue}</span>
              <span className="kpi-subtext">Verified 24 Client Reviews</span>
            </div>
            {!isReceptionist ? (
              <div className="staff-kpi-chip">
                <span className="kpi-label">ACTIVE TRAINEES</span>
                <span className="kpi-number">{assignedClients.length} Athletes</span>
                <span className="kpi-subtext">Direct Personal Guidance</span>
              </div>
            ) : (
              <div className="staff-kpi-chip">
                <span className="kpi-label">FACILITY & DESK</span>
                <span className="kpi-number">Main Turnstiles</span>
                <span className="kpi-subtext">Visitor Access & RFID Desk</span>
              </div>
            )}
          </div>
        </div>

        {/* 2c. SUB-NAV TABS */}
        <div className="staff-page-nav-bar no-scrollbar" role="tablist">
          <button
            type="button"
            className={`staff-nav-tab ${activeTab === 'overview' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('overview')}
            title="Overview & Bio"
          >
            <i className="fa-solid fa-address-card"></i>
            <span>Overview & Bio</span>
          </button>
          <button
            type="button"
            className={`staff-nav-tab ${activeTab === 'shifts' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('shifts')}
            title="Shift & Attendance Logs"
          >
            <i className="fa-solid fa-calendar-check"></i>
            <span>Shifts & Attendance</span>
            <span className="staff-tab-badge">{shiftLogs.length}</span>
          </button>
          {!isReceptionist && (
            <button
              type="button"
              className={`staff-nav-tab ${activeTab === 'clients' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
              onClick={() => setActiveTab('clients')}
              title="Assigned Athletes & Clients"
            >
              <i className="fa-solid fa-users"></i>
              <span>Assigned Clients</span>
              <span className="staff-tab-badge">{assignedClients.length}</span>
            </button>
          )}
          <button
            type="button"
            className={`staff-nav-tab ${activeTab === 'payroll' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('payroll')}
            title="Payroll & Compensation"
          >
            <i className="fa-solid fa-wallet"></i>
            <span>Payroll</span>
            <span className="staff-tab-badge">{payrollLogs.length}</span>
          </button>
          <button
            type="button"
            className={`staff-nav-tab ${activeTab === 'reviews' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('reviews')}
            title="Client Reviews & Ratings"
          >
            <i className="fa-solid fa-star"></i>
            <span>Reviews</span>
            <span className="staff-tab-badge">{reviewsList.length}</span>
          </button>
        </div>

        {/* 2d. BODY TAB CONTENT */}
        <div className="staff-page-body">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="staff-tab-section">
              <div className="staff-bento-grid">
                <div className="staff-info-card">
                  <span className="staff-card-header-label">
                    <i className="fa-solid fa-phone" style={{ color: '#3B82F6' }}></i> Contact Phone
                  </span>
                  <span className="staff-card-value">{staff.phone || '+91 98929 39293'}</span>
                  <span className="staff-card-sub">Verified Official Mobile Number</span>
                </div>

                <div className="staff-info-card">
                  <span className="staff-card-header-label">
                    <i className="fa-solid fa-envelope" style={{ color: '#8B5CF6' }}></i> Official Email Address
                  </span>
                  <span className="staff-card-value">{staff.email || 'staff@pamsfitness.com'}</span>
                  <span className="staff-card-sub">Primary Communications & Shift Dispatch</span>
                </div>

                <div className="staff-info-card">
                  <span className="staff-card-header-label">
                    <i className="fa-solid fa-calendar" style={{ color: '#F59E0B' }}></i> Joining / Hire Date
                  </span>
                  <span className="staff-card-value">{joinDateFormatted}</span>
                  <span className="staff-card-sub">Active Duty for 11+ Months</span>
                </div>

                <div className="staff-info-card">
                  <span className="staff-card-header-label">
                    <i className="fa-solid fa-clock" style={{ color: '#10B981' }}></i> Shift Timing
                  </span>
                  <span className="staff-card-value">{shiftTime}</span>
                  <span className="staff-card-sub">8 Hours Daily Floor Duty • 6 Days/Week</span>
                </div>

                <div className="staff-info-card">
                  <span className="staff-card-header-label">
                    <i className="fa-solid fa-dumbbell" style={{ color: '#EC4899' }}></i> Assigned Discipline
                  </span>
                  <span className="staff-card-value">{config.name}</span>
                  <span className="staff-card-sub">{config.tagline}</span>
                </div>

                <div className="staff-info-card">
                  <span className="staff-card-header-label">
                    <i className="fa-solid fa-shield-halved" style={{ color: '#06B6D4' }}></i> Security Clearances
                  </span>
                  <span className="staff-card-value">Level 3 Full Facility Access</span>
                  <span className="staff-card-sub">Staff Turnstile, Equipment Suite & Admin Desk</span>
                </div>
              </div>

              {/* Professional Certifications & Qualifications */}
              <div className="staff-credentials-section">
                <div className="staff-section-subhead">
                  <h4>Professional Certifications & Accreditations</h4>
                  <span className="staff-subhead-count">{certifications.length} Credentials Verified</span>
                </div>

                <div className="staff-certifications-grid">
                  {certifications.map((c, idx) => (
                    <div key={idx} className="staff-cert-card">
                      <div className="staff-cert-icon">
                        <i className="fa-solid fa-certificate"></i>
                      </div>
                      <div className="staff-cert-info">
                        <h5>{c.name}</h5>
                        <div className="staff-cert-meta">
                          <span><strong>Issued by:</strong> {c.issuer}</span>
                          <span><strong>Year:</strong> {c.year}</span>
                          <span className="staff-cert-badge">✓ Verified</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SHIFT & ATTENDANCE LOGS */}
          {activeTab === 'shifts' && (
            <div className="staff-tab-section">
              <div className="staff-section-subhead">
                <h4>Turnstile & Duty Attendance Ledger</h4>
                <span className="staff-attendance-rate">
                  ● 98.4% On-Time Record ({shiftLogs.length} Verified Entries)
                </span>
              </div>

              <table className="staff-data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Scheduled Shift</th>
                    <th>Clock-In</th>
                    <th>Clock-Out</th>
                    <th>Total Hours</th>
                    <th>Access Gate</th>
                    <th>Duty Status</th>
                  </tr>
                </thead>
                <tbody>
                  {shiftLogs.map((s, idx) => (
                    <tr key={idx}>
                      <td><strong>{s.date}</strong></td>
                      <td>{s.shift}</td>
                      <td><code className="staff-time-code in">{s.checkIn}</code></td>
                      <td><code className="staff-time-code out">{s.checkOut}</code></td>
                      <td><strong>{s.hours}</strong></td>
                      <td>{s.gate}</td>
                      <td>
                        <span className="staff-badge-completed">
                          <i className="fa-solid fa-check"></i> {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: ASSIGNED ATHLETES & CLIENTS (NOT FOR RECEPTIONISTS) */}
          {!isReceptionist && activeTab === 'clients' && (
            <div className="staff-tab-section">
              <div className="staff-section-subhead">
                <h4>Assigned Athletes & Personal Training Trainees</h4>
                <span className="staff-subhead-count">{assignedClients.length} Active Athletes</span>
              </div>

              <table className="staff-data-table">
                <thead>
                  <tr>
                    <th>Athlete Name</th>
                    <th>Subscription Tier</th>
                    <th>Training Program</th>
                    <th>Fitness Target</th>
                    <th>Sessions Completed</th>
                    <th style={{ textAlign: 'right' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {assignedClients.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="staff-client-avatar">
                            {c.name.charAt(0).toUpperCase()}
                          </div>
                          <strong>{c.name}</strong>
                        </div>
                      </td>
                      <td><span className="staff-plan-badge">{c.plan}</span></td>
                      <td>{c.program}</td>
                      <td>{c.goal}</td>
                      <td><strong style={{ color: '#10B981' }}>{c.sessions}</strong></td>
                      <td style={{ textAlign: 'right' }}>
                        <span className="staff-badge-completed">
                          <i className="fa-solid fa-circle-check"></i> Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 4: PAYROLL & COMPENSATION */}
          {activeTab === 'payroll' && (
            <div className="staff-tab-section">
              <div className="staff-section-subhead">
                <h4>Compensation, Base Stipend & Training Bonus Ledger</h4>
                <span className="staff-subhead-count">{payrollLogs.length} Payout Cycles</span>
              </div>

              <table className="staff-data-table">
                <thead>
                  <tr>
                    <th>Pay Slip #</th>
                    <th>Pay Period</th>
                    <th>Base Stipend</th>
                    <th>Commission / Bonus</th>
                    <th>Total Net Pay</th>
                    <th>Disbursement Date</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {payrollLogs.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.id}</strong></td>
                      <td>{p.month}</td>
                      <td>{p.base}</td>
                      <td style={{ color: '#10B981', fontWeight: 700 }}>+{p.bonus}</td>
                      <td><strong style={{ fontSize: '0.95rem', color: '#1E293B' }}>{p.total}</strong></td>
                      <td>{p.date}</td>
                      <td>
                        <span className="staff-badge-completed">
                          <i className="fa-solid fa-check"></i> {p.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn-staff-receipt-download"
                          onClick={() => showToast(`Downloading Payslip PDF for ${p.id}...`)}
                        >
                          <i className="fa-solid fa-download"></i> Slip
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 5: CLIENT REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="staff-tab-section">
              <div className="staff-section-subhead">
                <h4>Athlete Feedback & Performance Reviews</h4>
                <span className="staff-attendance-rate">★ 5.0 Average Rating (100% Positive)</span>
              </div>

              <div className="staff-reviews-list">
                {reviewsList.map((r, idx) => (
                  <div key={idx} className="staff-review-card">
                    <div className="staff-review-header">
                      <div className="staff-review-author">
                        <div className="staff-client-avatar">{r.name.charAt(0).toUpperCase()}</div>
                        <div>
                          <h6>{r.name}</h6>
                          <span className="staff-review-date">{r.date}</span>
                        </div>
                      </div>
                      <div className="staff-rating-pill">
                        <i className="fa-solid fa-star"></i>
                        <span>{r.rating}</span>
                      </div>
                    </div>
                    <p className="staff-review-text">"{r.comment}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 2e. FOOTER ACTIONS */}
        <div className="staff-page-footer">
          <div className="staff-footer-left">
            <button
              type="button"
              className="btn-staff-secondary"
              onClick={handleExportPDF}
            >
              <i className="fa-solid fa-file-arrow-down"></i> Export Staff PDF
            </button>
            <button
              type="button"
              className="btn-staff-secondary"
              onClick={onBack}
            >
              <i className="fa-solid fa-arrow-left"></i> Back to Coaches
            </button>
          </div>

          <div className="staff-footer-right">
            <button
              type="button"
              className="btn-staff-secondary"
              onClick={() => onEdit && onEdit(staff)}
            >
              <i className="fa-solid fa-pen-to-square"></i> Edit Coach Profile
            </button>
            <button
              type="button"
              className={`btn-staff-primary ${isSports ? 'sports' : ''}`}
              onClick={onBack}
            >
              ✓ Close Staff Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
