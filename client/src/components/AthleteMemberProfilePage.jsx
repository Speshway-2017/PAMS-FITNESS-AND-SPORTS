import React, { useState } from 'react';
import { Check } from 'lucide-react';
import RenewalSuccessSplashModal from './RenewalSuccessSplashModal';
import './AthleteMemberProfilePage.css';

export default function AthleteMemberProfilePage({
  user,
  disciplineConfig,
  currentDiscipline = 'gym',
  onBack,
  onEdit,
  onCheckIn,
  showToast = (msg) => console.log(msg),
  hideTopBar = true,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [copiedId, setCopiedId] = useState(false);
  const [renewalPeriod, setRenewalPeriod] = useState("12_MONTHS");
  const [renewalPaymentMode, setRenewalPaymentMode] = useState("UPI / GPay (Instant Verification)");
  const [renewalSplashOpen, setRenewalSplashOpen] = useState(false);
  const [renewalSuccessData, setRenewalSuccessData] = useState(null);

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

  // Live payments from database records
  const paymentsList =
    Array.isArray(user.payments) && user.payments.length > 0
      ? user.payments.map((p, idx) => ({
          id: p.paymentId || p.razorpay_payment_id || p.orderId || p._id || `TXN-${idx + 1}`,
          desc: p.planName || p.description || p.plan || `${planName} Subscription`,
          date: p.date || p.paymentDate || (p.createdAt ? new Date(p.createdAt).toISOString().split('T')[0] : joinDateFormatted),
          method: p.method || p.paymentMethod || user.paymentMethod || 'Online / UPI',
          status: p.status || 'Paid',
          amount: p.amount
            ? (String(p.amount).includes('₹') ? p.amount : `₹ ${Number(p.amount).toLocaleString('en-IN')}`)
            : '₹ 0.00',
        }))
      : (user.amountPaid && Number(user.amountPaid) > 0
        ? [
            {
              id: `INV-MEM-${String(user._id || user.id || '101').replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase()}`,
              desc: `${planName} Subscription`,
              date: joinDateFormatted !== '--' ? joinDateFormatted : 'Recent',
              method: user.paymentMethod || 'Online / UPI',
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

  // Live attendance from database records
  const attendanceLogs =
    Array.isArray(user.attendanceLogs) && user.attendanceLogs.length > 0
      ? user.attendanceLogs
      : (Array.isArray(user.attendance) && user.attendance.length > 0
          ? user.attendance.map((a, idx) => ({
              id: a.logId || a.id || a._id || `ATT-${idx + 1}`,
              date: a.date || (a.createdAt ? new Date(a.createdAt).toISOString().split('T')[0] : 'Recent'),
              time: a.time || a.timeIn || a.in || '--',
              timeIn: a.timeIn || a.in || '--',
              timeOut: a.timeOut || a.out || '--',
              accessPoint: a.gate || a.terminal || 'Turnstile Gate Alpha-1',
              zone: isSports ? 'Sports Arena Floor' : 'Main Strength Floor',
              verification: a.verification || a.method || 'Biometric / QR Scan',
              status: a.status || 'Present',
            }))
          : []);

  // Live bookings from database records (strictly separated by Gym vs Sports)
  const isSportsBookingRecord = (b) => {
    const id = String(b.bookingId || b.id || b._id || '').toUpperCase();
    const cat = String(b.category || '').toLowerCase();
    const text = `${b.activity || ''} ${b.courtName || ''} ${b.arenaName || ''} ${b.service || ''} ${b.sport || ''} ${b.title || ''} ${b.plan || ''}`.toLowerCase();
    if (id.startsWith('BKG-SP') || id.startsWith('PAMS-SPT') || cat === 'sports') return true;
    if (cat === 'gym' || cat === 'fitness') return false;
    return (
      text.includes('badminton') ||
      text.includes('cricket') ||
      text.includes('football') ||
      text.includes('swimming') ||
      text.includes('tennis') ||
      text.includes('pickleball') ||
      text.includes('basketball') ||
      text.includes('turf') ||
      text.includes('court') ||
      text.includes('sports')
    );
  };

  const bookingsHistory = Array.isArray(user.bookings) && user.bookings.length > 0
    ? user.bookings
        .filter((b) => (isSports ? isSportsBookingRecord(b) : !isSportsBookingRecord(b)))
        .map((b, idx) => ({
          id: b.bookingId || b.id || b._id || `BK-${idx + 1}`,
          activity: b.activity || b.courtName || b.service || (isSports ? 'Arena Session' : 'Gym Training'),
          date: b.date || (b.createdAt ? new Date(b.createdAt).toISOString().split('T')[0] : 'Recent'),
          slot: b.slot || b.timeSlot || '06:00 AM - 07:00 AM',
          status: b.status || 'Confirmed',
          amount: b.amount
            ? (String(b.amount).includes('₹') ? b.amount : `₹ ${Number(b.amount).toLocaleString('en-IN')}`)
            : '₹ 0.00',
        }))
    : [];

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

  const RENEWAL_PACKAGES = [
    { id: "1_MONTH", tag: "STANDARD MONTHLY", label: "+1 Month Extension", price: 2499, months: 1 },
    { id: "3_MONTHS", tag: "QUARTERLY PASS", label: "+3 Months Extension", price: 6499, months: 3 },
    { id: "6_MONTHS", tag: "HALF-YEARLY PRO", label: "+6 Months Extension", price: 11546, months: 6 },
    { id: "12_MONTHS", tag: "ANNUAL ELITE (BEST VALUE)", label: "+12 Months Extension", price: 17850, months: 12 },
  ];

  const getPackageMonths = (pId) => {
    const pkg = RENEWAL_PACKAGES.find((p) => p.id === pId);
    return pkg ? pkg.months : 12;
  };

  const getSelectedPackagePrice = (pId) => {
    const pkg = RENEWAL_PACKAGES.find((p) => p.id === pId);
    return pkg ? pkg.price : 17850;
  };

  const calculateNewExpiryDate = (currExpiry, monthsToAdd) => {
    try {
      const base = currExpiry && currExpiry !== "--" ? new Date(currExpiry) : new Date("2027-10-08");
      if (isNaN(base.getTime())) return "2028-10-08";
      const extended = new Date(base);
      extended.setMonth(extended.getMonth() + monthsToAdd);
      return extended.toISOString().split("T")[0];
    } catch (e) {
      return "2028-10-08";
    }
  };

  const handleConfirmRenewal = () => {
    const pkg = RENEWAL_PACKAGES.find((p) => p.id === renewalPeriod) || RENEWAL_PACKAGES[3];
    const newExp = calculateNewExpiryDate(validUntilDate, pkg.months);
    const invoiceId = `INV-REN-${Date.now().toString().slice(-4)}`;

    const renewalInfo = {
      member: user,
      package: pkg,
      newExpiry: newExp,
      startDate: joinDateFormatted !== '--' ? joinDateFormatted : '2026-10-08',
      paidAmount: `₹ ${pkg.price.toLocaleString("en-IN")}`,
      paymentMode: renewalPaymentMode,
      invoiceId,
    };

    setRenewalSuccessData(renewalInfo);
    setRenewalSplashOpen(true);
    showToast(`✓ Successfully renewed membership for ${user.name} until ${newExp}!`);
  };

  return (
    <div className={`pams-athlete-profile-page-root ${isSports ? 'sports' : ''}`}>
      {/* 1. TOP BREADCRUMBS & NAVIGATION ACTION BAR */}
      {!hideTopBar && (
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
      )}

      {/* 2. MAIN PROFILE DOSSIER CONTAINER */}
      <div className="profile-page-card">
        {/* 2a. HERO BANNER HEADER */}
        <div className="profile-hero-header">
          <div className="profile-hero-top">
            <div className="profile-hero-left">
              {onBack && (
                <button
                  type="button"
                  className="profile-hero-back-btn"
                  onClick={onBack}
                  title="Back to Members"
                  aria-label="Back to Members"
                >
                  <i className="fa-solid fa-arrow-left"></i>
                </button>
              )}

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
              {!hideTopBar && onBack && (
                <button
                  type="button"
                  className="profile-quick-action-btn close"
                  onClick={onBack}
                  title="Close and return to list"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              )}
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
            className={`profile-nav-tab ${activeTab === 'renewal' ? 'active' : ''} ${isSports ? 'sports' : ''}`}
            onClick={() => setActiveTab('renewal')}
            title="Membership Renewal"
          >
            <i className="fa-solid fa-arrows-rotate"></i>
            <span>Renewal</span>
          </button>
        </div>

        {/* 2d. SCROLLABLE TAB CONTENT */}
        <div className="profile-page-body">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="profile-bento-grid">
              <div className="profile-info-card">
                <div className="profile-info-card-top">
                  <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                    <i className="fa-solid fa-phone"></i>
                  </div>
                  <span className="profile-card-arrow-badge text-slate-400">
                    <i className="fa-solid fa-chevron-right"></i>
                  </span>
                </div>
                <span className="profile-card-header-label text-slate-500">
                  Contact Phone
                </span>
                <span className="profile-card-value text-slate-900 font-bold">{user.phone && user.phone !== 'N/A' ? user.phone : 'Not Provided'}</span>
                <span className="profile-card-sub text-slate-400">Mobile Contact</span>
              </div>

              <div className="profile-info-card">
                <div className="profile-info-card-top">
                  <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                    <i className="fa-solid fa-envelope"></i>
                  </div>
                  <span className="profile-card-arrow-badge text-slate-400">
                    <i className="fa-solid fa-chevron-right"></i>
                  </span>
                </div>
                <span className="profile-card-header-label text-slate-500">
                  Email Address
                </span>
                <span className="profile-card-value text-slate-900 font-bold">{user.email || 'Not Provided'}</span>
                <span className="profile-card-sub text-slate-400">Primary Dispatch & Invoices</span>
              </div>

              <div className="profile-info-card">
                <div className="profile-info-card-top">
                  <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                    <i className="fa-solid fa-calendar"></i>
                  </div>
                  <span className="profile-card-arrow-badge text-slate-400">
                    <i className="fa-solid fa-chevron-right"></i>
                  </span>
                </div>
                <span className="profile-card-header-label text-slate-500">
                  Enrollment Date
                </span>
                <span className="profile-card-value text-slate-900 font-bold">{joinDateFormatted}</span>
                <span className="profile-card-sub text-slate-400">Initial Registration Date</span>
              </div>

              <div className="profile-info-card">
                <div className="profile-info-card-top">
                  <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                    <i className="fa-solid fa-fingerprint"></i>
                  </div>
                  <span className="profile-card-arrow-badge text-slate-400">
                    <i className="fa-solid fa-chevron-right"></i>
                  </span>
                </div>
                <span className="profile-card-header-label text-slate-500">
                  Biometric RFID Tag
                </span>
                <span className="profile-card-value text-slate-900 font-bold">{bioTagCode}</span>
                <span className="profile-card-sub text-slate-400">Gate Turnstile RFID</span>
              </div>

              <div className="profile-info-card">
                <div className="profile-info-card-top">
                  <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                    <i className="fa-solid fa-dumbbell"></i>
                  </div>
                  <span className="profile-card-arrow-badge text-slate-400">
                    <i className="fa-solid fa-chevron-right"></i>
                  </span>
                </div>
                <span className="profile-card-header-label text-slate-500">
                  Assigned Discipline
                </span>
                <span className="profile-card-value text-slate-900 font-bold">{config.name}</span>
                <span className="profile-card-sub text-slate-400">{config.tagline}</span>
              </div>

              <div className="profile-info-card">
                <div className="profile-info-card-top">
                  <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                    <i className="fa-solid fa-heart-pulse"></i>
                  </div>
                  <span className="profile-card-arrow-badge text-slate-400">
                    <i className="fa-solid fa-chevron-right"></i>
                  </span>
                </div>
                <span className="profile-card-header-label text-slate-500">
                  Emergency Contact
                </span>
                <span className="profile-card-value text-slate-900 font-bold">
                  {user.emergencyContact || 'Not Provided'}
                </span>
                <span className="profile-card-sub text-slate-400">Emergency Dispatch</span>
              </div>

              <div className="profile-info-card">
                <div className="profile-info-card-top">
                  <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                    <i className="fa-solid fa-bullseye"></i>
                  </div>
                  <span className="profile-card-arrow-badge text-slate-400">
                    <i className="fa-solid fa-chevron-right"></i>
                  </span>
                </div>
                <span className="profile-card-header-label text-slate-500">
                  Fitness Goal
                </span>
                <span className="profile-card-value text-slate-900 font-bold">{user.goal || (user.workoutPlan?.split || 'General Fitness & Health')}</span>
                <span className="profile-card-sub text-slate-400">Target Plan Track</span>
              </div>

              <div className="profile-info-card">
                <div className="profile-info-card-top">
                  <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                    <i className="fa-solid fa-lock"></i>
                  </div>
                  <span className="profile-card-arrow-badge text-slate-400">
                    <i className="fa-solid fa-chevron-right"></i>
                  </span>
                </div>
                <span className="profile-card-header-label text-slate-500">
                  Smart Locker
                </span>
                <span className="profile-card-value text-slate-900 font-bold">{user.smartLocker || user.locker || 'Not Assigned'}</span>
                <span className="profile-card-sub text-slate-400">Facility Locker</span>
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

          {/* TAB 6: MEMBERSHIP RENEWAL (EXACT MATCH TO IMAGE 2) */}
          {activeTab === 'renewal' && (
            <div className="profile-tab-section bg-white rounded-2xl p-6 sm:p-7 border border-[#ECEEF2] shadow-xs space-y-6">
              <div>
                <h3
                  className="text-lg sm:text-xl font-bold text-[#0F172A]"
                  style={{ fontFamily: "'Outfit', 'Inter', sans-serif" }}
                >
                  Select Renewal Extension Package
                </h3>
                <p className="text-xs text-[#64748B] mt-1">
                  Choose the duration to extend {user.name}'s gym membership.
                </p>
              </div>

              {/* 4 Extension Package Cards in a row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {RENEWAL_PACKAGES.map((pkg) => {
                  const isSelected = pkg.id === renewalPeriod;
                  return (
                    <div
                      key={pkg.id}
                      onClick={() => setRenewalPeriod(pkg.id)}
                      className={`rounded-xl p-4 border transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? "border-[#FA2D64] bg-[#FFF0F5]/50 shadow-xs ring-1 ring-[#FA2D64]"
                          : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                          {pkg.tag}
                        </span>
                        <h4 className="text-sm font-bold text-[#0F172A] mt-1">
                          {pkg.label}
                        </h4>
                      </div>

                      <div className="pt-3 mt-3 border-t border-[#ECEEF2] flex items-center justify-between">
                        <span className="text-base font-bold text-[#0F172A]">
                          ₹ {pkg.price.toLocaleString("en-IN")}
                        </span>
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                            isSelected
                              ? "bg-[#FA2D64] text-white"
                              : "border-2 border-[#CBD5E1] bg-white"
                          }`}
                        >
                          {isSelected && <Check size={12} strokeWidth={3} />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Date Breakdown Rows (Matching Image 2) */}
              <div className="rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] p-4.5 text-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#ECEEF2]">
                  <span className="text-[#64748B]">Starting Registration Date</span>
                  <span className="font-mono font-bold text-[#0F172A]">{joinDateFormatted !== '--' ? joinDateFormatted : '2026-10-08'}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#ECEEF2]">
                  <span className="text-[#64748B]">Current Expiry Date</span>
                  <span className="font-mono font-bold text-[#D97706]">{validUntilDate !== '--' ? validUntilDate : '2027-10-08'}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-[#0F172A]">New Extended Ending Date</span>
                  <span
                    className="font-mono font-black text-[#10B981] text-base"
                    style={{ fontFamily: "'Outfit', 'Inter', sans-serif" }}
                  >
                    {calculateNewExpiryDate(validUntilDate, getPackageMonths(renewalPeriod))}
                  </span>
                </div>
              </div>

              {/* Payment Method Selector & Confirm Button (Matching Image 2) */}
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="text-xs font-bold text-[#475569] block mb-1.5">
                    Payment Method
                  </label>
                  <select
                    value={renewalPaymentMode}
                    onChange={(e) => setRenewalPaymentMode(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FA2D64] bg-white cursor-pointer shadow-xs"
                  >
                    <option value="UPI / GPay (Instant Verification)">UPI / GPay (Instant Verification)</option>
                    <option value="Credit / Debit Card POS">Credit / Debit Card POS</option>
                    <option value="Cash at Front Desk">Cash at Front Desk</option>
                    <option value="Net Banking">Net Banking Transfer</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmRenewal}
                  className="btn-confirm-renewal w-full h-12 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md"
                  style={{
                    backgroundColor: "#0F172A",
                    color: "#FFFFFF",
                    border: "1px solid #1E293B",
                    fontFamily: "'Outfit', 'Inter', sans-serif",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#1E293B";
                    e.currentTarget.style.borderColor = "#334155";
                    e.currentTarget.style.color = "#FFFFFF";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#0F172A";
                    e.currentTarget.style.borderColor = "#1E293B";
                    e.currentTarget.style.color = "#FFFFFF";
                  }}
                >
                  <Check size={16} color="#FFFFFF" />
                  <span style={{ color: "#FFFFFF" }}>
                    Confirm & Process Renewal (₹ {getSelectedPackagePrice(renewalPeriod).toLocaleString("en-IN")})
                  </span>
                </button>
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

        {/* RENEWAL SUCCESS SPLASH SCREEN MODAL (COMBINING IMAGE 3 & IMAGE 4) */}
        <RenewalSuccessSplashModal
          isOpen={renewalSplashOpen}
          onClose={() => setRenewalSplashOpen(false)}
          renewalData={renewalSuccessData}
        />
      </div>
    </div>
  );
}
