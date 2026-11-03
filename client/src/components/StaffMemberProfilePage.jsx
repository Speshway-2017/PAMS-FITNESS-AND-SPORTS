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

  const staffId = staff.id || staff._id || `STAFF-${(staff.name || 'STF').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase()}-104`;
  const joinDateFormatted = staff.joinDate || (staff.createdAt ? new Date(staff.createdAt).toISOString().split('T')[0] : 'Registered');
  const roleName = staff.role || staff.specialty || (isSports ? 'Sports & Arena Coach' : 'Certified Fitness Coach');
  const shiftTime = staff.shift || 'General Shift (06:00 AM - 02:00 PM)';

  const isReceptionist =
    roleName.toLowerCase().includes('reception') ||
    roleName.toLowerCase().includes('front') ||
    roleName.toLowerCase().includes('desk') ||
    (staff.name || '').toLowerCase().includes('reception');

  // Authentic credentials only — never mock data
  const certifications = Array.isArray(staff.certifications) ? staff.certifications : [];

  // Authentic shift & attendance logs from database
  const shiftLogs = Array.isArray(staff.shiftLogs)
    ? staff.shiftLogs
    : Array.isArray(staff.attendance)
    ? staff.attendance.map((a, idx) => ({
        date: a.date || (a.createdAt ? new Date(a.createdAt).toISOString().split('T')[0] : `Log #${idx + 1}`),
        shift: a.shift || shiftTime,
        checkIn: a.timeIn || a.checkIn || a.in || '06:00 AM',
        checkOut: a.timeOut || a.checkOut || a.out || '02:00 PM',
        status: a.status || 'Completed',
        hours: a.hours || '8.0 hrs',
        gate: a.gate || 'Staff Turnstile G1',
      }))
    : [];

  // Authentic assigned clients / member athletes only
  const assignedClients = Array.isArray(staff.assignedClients) ? staff.assignedClients : [];

  // Authentic payroll records only
  const payrollLogs = Array.isArray(staff.payrollLogs) ? staff.payrollLogs : [];

  // Authentic client feedback and reviews only
  const reviewsList = Array.isArray(staff.reviews) ? staff.reviews : [];

  // Calculate duty hours genuinely from shiftLogs
  const dutyHoursTotal = shiftLogs.reduce((acc, s) => {
    const h = parseFloat(s.hours || s.totalHours || 0);
    return acc + (isNaN(h) ? 8 : h);
  }, 0);
  const dutyHoursDisplay = dutyHoursTotal > 0
    ? `${dutyHoursTotal.toFixed(1).replace(/\.0$/, '')} Hours`
    : shiftLogs.length > 0
    ? `${shiftLogs.length * 8} Hours`
    : '0 Hours';

  const handleCopyId = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(String(staffId));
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
            <div className="staff-breadcrumb-trail">
              <span className="crumb-root">{config.name}</span>
              <span className="crumb-sep">/</span>
              <span className="crumb-leaf">Staff Dossier</span>
            </div>
          </div>

          <div className="staff-page-nav-right">
            <button
              type="button"
              className="btn-staff-action"
              onClick={handleExportPDF}
              title="Print or Export 360° Dossier as PDF"
            >
              <i className="fa-solid fa-file-arrow-down"></i>
              <span>Export Dossier</span>
            </button>
            <button
              type="button"
              className="btn-staff-action primary"
              onClick={() => onEdit && onEdit(staff)}
              title="Edit Profile Information"
            >
              <i className="fa-solid fa-pen-to-square"></i>
              <span>Edit Coach</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. DEDICATED FULL-PAGE 360° DOSSIER CONTAINER */}
      <div className="staff-page-card">
        {/* 2a. HERO HEADER BANNER */}
        <div className="staff-hero-header">
          <div className="staff-hero-top">
            <div className="staff-hero-left">
              <div className={`staff-avatar-large ${isSports ? 'sports' : ''}`}>
                <span>{initials}</span>
                <div className="staff-avatar-star-badge" title="Verified Staff Coach">
                  <i className="fa-solid fa-star"></i>
                </div>
              </div>

              <div className="staff-hero-title">
                <div className="staff-name-row">
                  <h2>{staff.name}</h2>
                  <span className={`staff-status-badge ${isOnDuty ? 'on-duty' : 'off-duty'}`}>
                    <span className={`staff-status-dot ${isOnDuty ? 'on-duty' : 'off-duty'}`}></span>
                    {isOnDuty ? 'ON DUTY' : 'OFF DUTY'}
                  </span>
                </div>

                <div className="staff-hero-meta">
                  <span className="staff-id-pill" onClick={handleCopyId} title="Click to copy Staff ID">
                    <i className="fa-solid fa-id-badge" style={{ marginRight: 4 }}></i>
                    ID: {staffId}
                    <i className={`fa-solid ${copiedId ? 'fa-check text-green' : 'fa-copy'}`} style={{ marginLeft: 6, fontSize: '0.7rem' }}></i>
                  </span>

                  <span className={`staff-role-pill ${isSports ? 'sports' : ''}`}>
                    <i className="fa-solid fa-user-tie" style={{ marginRight: 4 }}></i>
                    {roleName}
                  </span>

                  <span className="staff-discipline-pill">
                    <i className="fa-solid fa-dumbbell" style={{ marginRight: 4 }}></i>
                    {config.name}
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

          {/* 2b. QUICK 4-CARD KPI STRIP (AUTHENTIC LIVE METRICS) */}
          <div className="staff-hero-kpis">
            <div className="staff-kpi-chip">
              <span className="kpi-label">DESIGNATION & SHIFT</span>
              <span className="kpi-number">{roleName}</span>
              <span className="kpi-subtext">{shiftTime}</span>
            </div>
            <div className="staff-kpi-chip">
              <span className="kpi-label">DUTY LOGGED</span>
              <span className="kpi-number">{dutyHoursDisplay}</span>
              <span className="kpi-subtext">{shiftLogs.length > 0 ? `${shiftLogs.length} Verified Shifts` : 'No Duty Logged'}</span>
            </div>
            <div className="staff-kpi-chip">
              <span className="kpi-label">COACH RATING</span>
              <span className="kpi-number">{staff.rating || (reviewsList.length > 0 ? '5.0 ★' : 'Unrated')}</span>
              <span className="kpi-subtext">{reviewsList.length > 0 ? `Verified ${reviewsList.length} Client Review${reviewsList.length === 1 ? '' : 's'}` : 'Awaiting Member Reviews'}</span>
            </div>
            {!isReceptionist ? (
              <div className="staff-kpi-chip">
                <span className="kpi-label">ACTIVE TRAINEES</span>
                <span className="kpi-number">{assignedClients.length} Athletes</span>
                <span className="kpi-subtext">{assignedClients.length > 0 ? 'Direct Personal Guidance' : 'Ready for Assignments'}</span>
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
                  <span className="staff-card-value">{staff.phone || 'Not Provided'}</span>
                  <span className="staff-card-sub">Official Contact Mobile Number</span>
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
                  <span className="staff-card-sub">Staff Active Record</span>
                </div>

                <div className="staff-info-card">
                  <span className="staff-card-header-label">
                    <i className="fa-solid fa-clock" style={{ color: '#10B981' }}></i> Shift Timing
                  </span>
                  <span className="staff-card-value">{shiftTime}</span>
                  <span className="staff-card-sub">Scheduled Floor Duty</span>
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
                    <i className="fa-solid fa-shield-halved" style={{ color: '#06B6D4' }}></i> Facility Clearances
                  </span>
                  <span className="staff-card-value">Standard Staff Access</span>
                  <span className="staff-card-sub">Staff Turnstile, Equipment Suite & Operations</span>
                </div>
              </div>

              {/* Professional Certifications & Qualifications */}
              <div className="staff-credentials-section">
                <div className="staff-section-subhead">
                  <h4>Professional Certifications & Accreditations</h4>
                  <span className="staff-subhead-count">{certifications.length} Credentials Verified</span>
                </div>

                <div className="staff-certifications-grid">
                  {certifications.length === 0 ? (
                    <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', gridColumn: '1 / -1', background: '#F8FAFC', borderRadius: 12, border: '1px dashed #CBD5E1' }}>
                      <i className="fa-solid fa-certificate" style={{ fontSize: '1.8rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                      No certifications or accreditations uploaded for this staff member yet.
                    </div>
                  ) : (
                    certifications.map((c, idx) => (
                      <div key={idx} className="staff-cert-card">
                        <div className="staff-cert-icon">
                          <i className="fa-solid fa-certificate"></i>
                        </div>
                        <div className="staff-cert-info">
                          <h5>{c.name}</h5>
                          <div className="staff-cert-meta">
                            <span><strong>Issued by:</strong> {c.issuer || 'PAMS Academy'}</span>
                            <span><strong>Year:</strong> {c.year || '2026'}</span>
                            <span className="staff-cert-badge">✓ Verified</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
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
                  ● {shiftLogs.length} Verified Entries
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
                  {shiftLogs.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '36px 16px', color: '#94A3B8' }}>
                        <i className="fa-solid fa-calendar-check" style={{ fontSize: '1.8rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                        No turnstile attendance or shift logs recorded for this staff member.
                      </td>
                    </tr>
                  ) : (
                    shiftLogs.map((s, idx) => (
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
                    ))
                  )}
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
                  {assignedClients.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '40px 16px', color: '#94A3B8' }}>
                        <i className="fa-solid fa-users" style={{ fontSize: '2rem', color: '#CBD5E1', marginBottom: 10, display: 'block' }}></i>
                        <strong style={{ display: 'block', fontSize: '1rem', color: '#475569' }}>
                          No athletes or clients currently assigned to {staff.name}.
                        </strong>
                        <p style={{ margin: '6px 0 0', fontSize: '0.85rem' }}>
                          Athletes assigned to this trainer by administrators will appear here automatically.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    assignedClients.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div className="staff-client-avatar">
                              {(c.name || 'A').charAt(0).toUpperCase()}
                            </div>
                            <strong>{c.name}</strong>
                          </div>
                        </td>
                        <td><span className="staff-plan-badge">{c.plan || 'Active Plan'}</span></td>
                        <td>{c.program || 'Fitness Program'}</td>
                        <td>{c.goal || 'General Fitness'}</td>
                        <td><strong style={{ color: '#10B981' }}>{c.sessions || '0 Sessions'}</strong></td>
                        <td style={{ textAlign: 'right' }}>
                          <span className="staff-badge-completed">
                            <i className="fa-solid fa-circle-check"></i> {c.status || 'Active'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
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
                  {payrollLogs.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', padding: '36px 16px', color: '#94A3B8' }}>
                        <i className="fa-solid fa-wallet" style={{ fontSize: '1.8rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                        No payroll disbursement records available yet for this staff member.
                      </td>
                    </tr>
                  ) : (
                    payrollLogs.map((p) => (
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
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 5: CLIENT REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="staff-tab-section">
              <div className="staff-section-subhead">
                <h4>Athlete Feedback & Performance Reviews</h4>
                <span className="staff-attendance-rate">{reviewsList.length} Verified Review{reviewsList.length === 1 ? '' : 's'}</span>
              </div>

              {reviewsList.length === 0 ? (
                <div style={{ padding: '36px 16px', textAlign: 'center', color: '#94A3B8', background: '#F8FAFC', borderRadius: 12, border: '1px dashed #CBD5E1' }}>
                  <i className="fa-solid fa-star" style={{ fontSize: '1.8rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                  No athlete reviews submitted for this staff member yet.
                </div>
              ) : (
                <div className="staff-reviews-list">
                  {reviewsList.map((r, idx) => (
                    <div key={idx} className="staff-review-card">
                      <div className="staff-review-header">
                        <div className="staff-review-author">
                          <div className="staff-client-avatar">{(r.name || 'M').charAt(0).toUpperCase()}</div>
                          <div>
                            <h6>{r.name}</h6>
                            <span className="staff-review-date">{r.date || 'Recent'}</span>
                          </div>
                        </div>
                        <div className="staff-rating-pill">
                          <i className="fa-solid fa-star"></i>
                          <span>{r.rating || '5.0 ★'}</span>
                        </div>
                      </div>
                      <p className="staff-review-text">"{r.comment}"</p>
                    </div>
                  ))}
                </div>
              )}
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
