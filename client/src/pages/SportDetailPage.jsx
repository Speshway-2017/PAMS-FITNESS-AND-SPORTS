import React, { useState, useEffect, useMemo } from 'react';
import './SportDetailPage.css';
import {
  resolveArenaImage,
  DEFAULT_SPORTS_ARENAS,
  getStandardDefaultSlots,
} from '../services/sportsConfigService';
import api from '../lib/api';

const MONTHLY_PLANS = [
  {
    id: 'month-1',
    months: 1,
    title: '1 Month Pass',
    price: 2499,
    tag: 'FLEXIBLE',
    equivalent: '₹2,499/mo',
  },
  {
    id: 'month-3',
    months: 3,
    title: '3 Months Pass',
    price: 5690,
    tag: 'SAVE 35%',
    equivalent: '₹1,896/mo',
  },
  {
    id: 'month-6',
    months: 6,
    title: '6 Months Pass',
    price: 8990,
    tag: 'POPULAR',
    equivalent: '₹1,498/mo',
  },
  {
    id: 'month-12',
    months: 12,
    title: '12 Months Pass',
    price: 14990,
    tag: 'BEST VALUE',
    equivalent: '₹1,249/mo',
  },
];

const DURATION_OPTIONS = [
  { id: '1hr', hours: 1, label: '1 Hr', sub: 'Standard', multiplier: 1.0, discount: 0 },
  { id: '2hr', hours: 2, label: '2 Hrs', sub: 'Save 10%', multiplier: 1.8, discount: 10 },
  { id: '3hr', hours: 3, label: '3 Hrs', sub: 'Save 15%', multiplier: 2.55, discount: 15 },
  { id: '4hr', hours: 4, label: '4 Hrs', sub: 'Save 20%', multiplier: 3.2, discount: 20 },
  { id: 'fullday', hours: 8, label: 'Full Day', sub: 'Save 25%', multiplier: 6.0, discount: 25 },
];

const SportDetailPage = ({
  arenaData,
  allArenas = [],
  onBackToSports,
  onSelectOtherArena,
  onProceedToLogin,
  onBookingSuccess,
  authenticatedUser,
}) => {
  // Current active arena
  const activeArena = arenaData || DEFAULT_SPORTS_ARENAS[0];

  // All available slots for this arena
  const availableSlots = useMemo(() => {
    if (Array.isArray(activeArena?.slots) && activeArena.slots.length > 0) {
      return activeArena.slots;
    }
    return getStandardDefaultSlots();
  }, [activeArena]);

  // Pass type state: 'day' | 'monthly'
  const [passType, setPassType] = useState('day');

  // Day pass duration selection (1 hr, 2 hrs, 3 hrs, 4 hrs, 8 hrs)
  const [selectedDuration, setSelectedDuration] = useState(DURATION_OPTIONS[0]);

  // Monthly pass plan selection (1m, 3m, 6m, 12m)
  const [selectedMonthlyPlan, setSelectedMonthlyPlan] = useState(MONTHLY_PLANS[2]); // Default 6 Months

  // Active time slot selection
  const [selectedSlot, setSelectedSlot] = useState(() => {
    return activeArena?.selectedSlot || (availableSlots[0] || '06:00 AM');
  });

  // Date selection (7-day window)
  const dateOptions = useMemo(() => {
    const list = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();

    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      list.push({
        dayName: i === 0 ? 'Today' : i === 1 ? 'Tmrw' : days[d.getDay()],
        dayNum: d.getDate(),
        fullDate: `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`,
        iso: d.toISOString().split('T')[0],
      });
    }
    return list;
  }, []);

  const [selectedDate, setSelectedDate] = useState(dateOptions[0]);

  // Contact inputs
  const [userName, setUserName] = useState(() => authenticatedUser?.name || '');
  const [userPhone, setUserPhone] = useState(() => authenticatedUser?.phone || '');
  const [userEmail, setUserEmail] = useState(() => authenticatedUser?.email || '');

  // Booking states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [confirmedBookingData, setConfirmedBookingData] = useState(null);

  // Sync state if active arena changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (activeArena?.selectedSlot) {
      setSelectedSlot(activeArena.selectedSlot);
    } else if (availableSlots.length > 0) {
      setSelectedSlot(availableSlots[0]);
    }
  }, [activeArena, availableSlots]);

  // Pricing calculations
  const baseRate = Number(activeArena?.pricePerHour) || 500;

  // Day pass price with duration discount
  const dayPassTotal = Math.round(baseRate * selectedDuration.multiplier);
  const dayPassOriginal = baseRate * selectedDuration.hours;
  const dayPassDiscount = dayPassOriginal - dayPassTotal;

  // Monthly pass price
  const monthlyTotal = selectedMonthlyPlan.price;

  // Final payable amount
  const finalAmount = passType === 'day' ? dayPassTotal : monthlyTotal;

  // Handle booking submission
  const handleProceedBooking = async (e) => {
    if (e) e.preventDefault();

    const bookingId = `PAMS-SPT-${Math.floor(100000 + Math.random() * 900000)}`;
    const passTitle =
      passType === 'day'
        ? `${activeArena.name} Day Pass (${selectedDuration.label})`
        : `PAMS Sports Pass - ${selectedMonthlyPlan.title}`;

    const bookingPayload = {
      bookingId,
      bookingType: passType === 'day' ? 'sports-slot' : 'membership',
      passType: passType, // 'day' | 'monthly'
      arenaId: activeArena.id || activeArena._id,
      arenaName: activeArena.name,
      sport: activeArena.sport || activeArena.name,
      category: 'sports',
      title: passTitle,
      activity: `Sports Arena: ${activeArena.name}`,
      selectedSlot: selectedSlot,
      date: selectedDate.fullDate,
      dateIso: selectedDate.iso,
      durationHours: selectedDuration.hours,
      months: passType === 'monthly' ? selectedMonthlyPlan.months : null,
      price: finalAmount,
      amount: finalAmount,
      pricePerHour: baseRate,
      userName: userName || authenticatedUser?.name || 'Valued Athlete',
      userPhone: userPhone || authenticatedUser?.phone || '',
      userEmail: userEmail || authenticatedUser?.email || '',
      image: resolveArenaImage(activeArena),
      surface: activeArena.surface || 'Pro Court',
      badge: activeArena.badge || `${activeArena.sport || 'Pro'} Certified`,
      status: 'Confirmed',
      paymentMethod: 'Online / UPI',
      createdAt: new Date().toISOString(),
    };

    // If not logged in, prompt Auth Page with pre-filled booking details
    if (!authenticatedUser) {
      if (onProceedToLogin) {
        onProceedToLogin(bookingPayload);
      }
      return;
    }

    // If logged in, execute booking
    setIsSubmitting(true);

    try {
      // 1. Post to backend booking endpoint if reachable
      try {
        await api.post('/api/admin/bookings', {
          customerName: bookingPayload.userName,
          customerPhone: bookingPayload.userPhone,
          serviceName: bookingPayload.arenaName,
          category: 'sports',
          timeSlot: bookingPayload.selectedSlot,
          bookingDate: bookingPayload.dateIso,
          amount: bookingPayload.amount,
          passType: bookingPayload.passType,
          status: 'Confirmed',
          notes: `${bookingPayload.passType.toUpperCase()} PASS: ${bookingPayload.title}`,
        });
      } catch (apiErr) {
        console.warn('Backend booking API notice (saved to local cache):', apiErr.message);
      }

      // 2. Persist booking to user's local bookings list & enrolled members registry
      try {
        const existingBookings = JSON.parse(localStorage.getItem('pams_user_sports_bookings') || '[]');
        localStorage.setItem(
          'pams_user_sports_bookings',
          JSON.stringify([bookingPayload, ...existingBookings])
        );

        // Also persist as an active enrolled member (Day Pass / Membership)
        const isDayPass = bookingPayload.passType === 'day';
        const memberRecord = {
          id: bookingPayload.bookingId || `ATH-${Date.now()}`,
          name: bookingPayload.userName,
          email: bookingPayload.userEmail || '--',
          phone: bookingPayload.userPhone || '--',
          primarySport: bookingPayload.sport || bookingPayload.arenaName || 'Sports Arena',
          plan: bookingPayload.title || (isDayPass ? `${bookingPayload.arenaName} Day Pass` : 'Sports Membership'),
          membershipType: isDayPass ? 'Day Pass' : 'Membership Pass',
          rfidTag: `RFID-SPT-${String(bookingPayload.bookingId || Date.now()).slice(-4).toUpperCase()}`,
          amount: Number(bookingPayload.amount || 0),
          date: bookingPayload.date || new Date().toISOString().split('T')[0],
          status: 'Active',
        };
        const existingMembers = JSON.parse(localStorage.getItem('pams_sports_members') || '[]');
        const updatedMembers = [
          memberRecord,
          ...existingMembers.filter(m => (m.email && m.email !== memberRecord.email) || (m.phone && m.phone !== memberRecord.phone))
        ];
        localStorage.setItem('pams_sports_members', JSON.stringify(updatedMembers));

        window.dispatchEvent(new Event('pams:sports_data_updated'));
      } catch (e) {}

      // 3. Trigger success callback in App.jsx to update user membership / state
      if (onBookingSuccess) {
        onBookingSuccess(bookingPayload);
      }

      setConfirmedBookingData(bookingPayload);
      setShowSuccessModal(true);
    } catch (err) {
      console.error('Error confirming booking:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const arenaImage = resolveArenaImage(activeArena);
  const otherArenasFiltered = allArenas.filter(
    (a) => (a.id || a._id) !== (activeArena.id || activeArena._id)
  );

  return (
    <div className="sport-detail-page-root">
      {/* Top Header / Breadcrumbs */}
      <nav className="sport-detail-nav-bar" aria-label="Breadcrumb Navigation">
        <div className="sport-detail-container">
          <div className="sport-detail-nav-row">
            <button
              type="button"
              className="btn-detail-back"
              onClick={onBackToSports}
              aria-label="Back to Sports Arenas"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Back to Sports Arenas</span>
            </button>

            <div className="sport-detail-breadcrumb">
              <span>Home</span>
              <span className="bc-sep">/</span>
              <span>Sports Arenas</span>
              <span className="bc-sep">/</span>
              <span className="bc-active">{activeArena.name}</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Compact Main Layout: Minimal Scroll & Streamlined Process */}
      <main className="sport-detail-container">
        {/* Compact Arena Hero Banner */}
        <div className="compact-arena-hero-banner">
          <img src={arenaImage} alt={activeArena.name} className="compact-hero-bg-img" />
          <div className="compact-hero-overlay" />

          <div className="compact-hero-content">
            <div className="compact-hero-top-line">
              <div className="compact-hero-badges">
                <span className="compact-badge-sport">
                  {activeArena.sport || activeArena.category || 'Sports Arena'}
                </span>
                <span className="compact-badge-cert">
                  ✓ {activeArena.badge || `${activeArena.sport || 'Pro'} Certified`}
                </span>
              </div>
              <div className="compact-hero-rate">
                ₹{activeArena.pricePerHour}/hr
              </div>
            </div>

            <div className="compact-hero-mid-line">
              <h1 className="compact-hero-title">{activeArena.name}</h1>
              <p className="compact-hero-desc">
                {activeArena.description || 'Tournament-grade facility with professional surface, illumination, and locker access.'}
              </p>
            </div>

            <div className="compact-hero-specs-strip">
              <div className="compact-spec-item">
                <span className="spec-icon">🏟️</span>
                <span>{activeArena.courts || 4} Dedicated Courts</span>
              </div>
              <div className="compact-spec-item">
                <span className="spec-icon">⚡</span>
                <span>{activeArena.surface || 'Pro Synthetic'}</span>
              </div>
              <div className="compact-spec-item">
                <span className="spec-icon">🕒</span>
                <span>{activeArena.timings || '05:00 AM – 11:00 PM'}</span>
              </div>
              <div className="compact-spec-item">
                <span className="spec-icon">👥</span>
                <span>Up to {activeArena.capacity || 20} Players</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2-Column Split: Unified Booking Console (Left) + Compact Fast Checkout (Right) */}
        <div className="sport-detail-main-grid compact-booking-grid">
          {/* ============================================================
              LEFT COLUMN: UNIFIED STREAMLINED BOOKING CONSOLE
              ============================================================ */}
          <div className="sport-detail-left-col">
            <div className="sport-booking-console-card">
              {/* SECTION 1: PASS TYPE & DURATION */}
              <div className="console-section">
                <div className="console-section-header">
                  <div className="console-step-num">1</div>
                  <span className="console-step-title">Choose Pass & Duration</span>
                </div>

                <div className="pass-type-toggle-grid compact-toggle">
                  <button
                    type="button"
                    className={`pass-type-btn ${passType === 'day' ? 'active' : ''}`}
                    onClick={() => setPassType('day')}
                  >
                    <span className="pass-name">⚡ Day Pass</span>
                    <span className="pass-subtag">Single Session (From ₹{baseRate})</span>
                  </button>

                  <button
                    type="button"
                    className={`pass-type-btn ${passType === 'monthly' ? 'active' : ''}`}
                    onClick={() => setPassType('monthly')}
                  >
                    <span className="pass-name">🏆 Monthly Pass</span>
                    <span className="pass-subtag">Unlimited Access (Best Value)</span>
                  </button>
                </div>

                {passType === 'day' ? (
                  <div className="duration-pills-row compact-duration-row">
                    {DURATION_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`duration-pill-btn ${selectedDuration.id === opt.id ? 'active' : ''}`}
                        onClick={() => setSelectedDuration(opt)}
                      >
                        <span className="dur-label">{opt.label}</span>
                        <span className="dur-sub">{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="monthly-cycle-grid compact-monthly-grid">
                    {MONTHLY_PLANS.map((plan) => (
                      <div
                        key={plan.id}
                        className={`monthly-cycle-card ${selectedMonthlyPlan.id === plan.id ? 'active' : ''}`}
                        onClick={() => setSelectedMonthlyPlan(plan)}
                      >
                        <span className="cycle-tag-flag">{plan.tag}</span>
                        <div className="cycle-title">{plan.title}</div>
                        <div className="cycle-price">₹{plan.price.toLocaleString('en-IN')}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* SECTION 2: DATE & TIME SLOT */}
              <div className="console-section">
                <div className="console-section-header">
                  <div className="console-step-num">2</div>
                  <div className="console-header-flex">
                    <span className="console-step-title">Select Date & Playing Slot</span>
                    <span className="console-step-hint">{selectedDate.fullDate} • {selectedSlot}</span>
                  </div>
                </div>

                {/* Date Pills Row */}
                <div className="date-scroll-row compact-dates">
                  {dateOptions.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`date-pill-btn compact-date-pill ${selectedDate.fullDate === item.fullDate ? 'active' : ''}`}
                      onClick={() => setSelectedDate(item)}
                    >
                      <span className="date-pill-day">{item.dayName}</span>
                      <span className="date-pill-num">{item.dayNum}</span>
                    </button>
                  ))}
                </div>

                {/* Available Slots Chips Matrix */}
                <div className="available-slots-matrix compact-slots">
                  {availableSlots.map((slot) => {
                    const isSelected = selectedSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        className={`available-slot-card compact-slot-card ${isSelected ? 'active' : ''}`}
                        onClick={() => setSelectedSlot(slot)}
                      >
                        <span className="slot-time-text">{slot}</span>
                        <span className="slot-status-tag">{isSelected ? 'Selected' : 'Available'}</span>
                      </button>
                    );
                  })}
                </div>

                {passType === 'monthly' && (
                  <div className="monthly-pass-perks-box compact-perks">
                    <span>👑 Monthly Pass Includes: Unlimited bookings across all arenas, free gear rental & member matchmaking.</span>
                  </div>
                )}
              </div>

              {/* SECTION 3: ATHLETE CONTACT */}
              <div className="console-section">
                <div className="console-section-header">
                  <div className="console-step-num">3</div>
                  <span className="console-step-title">Athlete Contact</span>
                </div>

                <div className="contact-inputs-grid compact-contacts">
                  <div className="contact-field-wrap">
                    <label className="contact-field-label">Full Name</label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="Enter athlete name"
                      className="contact-input"
                      required
                    />
                  </div>
                  <div className="contact-field-wrap">
                    <label className="contact-field-label">Mobile Number</label>
                    <input
                      type="tel"
                      value={userPhone}
                      onChange={(e) => setUserPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="contact-input"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================
              RIGHT COLUMN: COMPACT STICKY FAST CHECKOUT
              ============================================================ */}
          <div className="sport-detail-right-col">
            <div className="booking-checkout-panel compact-checkout-panel">
              <div className="booking-panel-header compact-checkout-header">
                <div className="summary-badge-pill">FAST CHECKOUT</div>
                <h2 className="booking-panel-title">Order Summary</h2>
              </div>

              {/* Summary Chips */}
              <div className="checkout-summary-chips">
                <div className="summary-chip-row">
                  <span className="chip-label">Arena</span>
                  <strong className="chip-val">{activeArena.name}</strong>
                </div>
                <div className="summary-chip-row">
                  <span className="chip-label">Pass</span>
                  <span className="chip-val">
                    {passType === 'day' ? `Day Pass (${selectedDuration.label})` : `Monthly Pass (${selectedMonthlyPlan.title})`}
                  </span>
                </div>
                <div className="summary-chip-row">
                  <span className="chip-label">When</span>
                  <span className="chip-val">{selectedDate.dayName}, {selectedDate.dayNum} • {selectedSlot}</span>
                </div>
                <div className="summary-chip-row">
                  <span className="chip-label">Player</span>
                  <span className="chip-val">{userName.trim() || authenticatedUser?.name || 'Guest Athlete'}</span>
                </div>
              </div>

              {/* Real-time Bill Breakdown */}
              <div className="checkout-bill-summary compact-bill">
                <div className="bill-row">
                  <span>Court Rate</span>
                  <strong>
                    ₹{passType === 'day' ? (baseRate * selectedDuration.hours).toLocaleString('en-IN') : selectedMonthlyPlan.price.toLocaleString('en-IN')}
                  </strong>
                </div>

                {passType === 'day' && dayPassDiscount > 0 && (
                  <div className="bill-row discount">
                    <span>Duration Discount</span>
                    <span>-₹{dayPassDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="bill-divider" />

                <div className="bill-row total">
                  <span>Total Payable</span>
                  <span className="total-price-val">₹{finalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Primary Action Button */}
              <button
                type="button"
                className="btn-proceed-booking"
                onClick={handleProceedBooking}
                disabled={isSubmitting}
              >
                <span>
                  {isSubmitting
                    ? 'Confirming Slot...'
                    : authenticatedUser
                    ? `Confirm & Book Pass (₹${finalAmount.toLocaleString('en-IN')})`
                    : `Proceed to Book (₹${finalAmount.toLocaleString('en-IN')})`}
                </span>
                {!isSubmitting && (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                )}
              </button>

              <div className="booking-guarantee-note">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
                <span>Instant Digital Pass • 100% Guaranteed Slot</span>
              </div>
            </div>
          </div>
        </div>

        {/* Explore Other Arenas - Clean Full Width Bottom Section */}
        {otherArenasFiltered.length > 0 && (
          <section className="sport-detail-content-box other-arenas-full-section compact-other-section">
            <div className="other-arenas-heading-wrap">
              <h2 className="detail-box-heading">
                <span>🎾</span> Explore Other Sports Arenas
              </h2>
              <p className="other-arenas-sub">
                Switch court discipline across Badminton, Swimming, Basketball, Turf Cricket & Pickleball
              </p>
            </div>
            <div className="other-arenas-row">
              {otherArenasFiltered.slice(0, 4).map((other) => {
                const otherKey = other.id || other._id;
                const otherImg = resolveArenaImage(other);
                return (
                  <div
                    key={otherKey}
                    className="other-arena-mini-card"
                    onClick={() => {
                      if (onSelectOtherArena) onSelectOtherArena(other);
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`View ${other.name}`}
                  >
                    <img src={otherImg} alt={other.name} className="other-arena-img" loading="lazy" />
                    <div className="other-arena-body">
                      <h3 className="other-arena-name">{other.name}</h3>
                      <span className="other-arena-price">₹{other.pricePerHour}/hr</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* ============================================================
          CELEBRATION SUCCESS MODAL
          ============================================================ */}
      {showSuccessModal && confirmedBookingData && (
        <div className="booking-success-modal-backdrop" role="dialog" aria-modal="true">
          <div className="booking-success-card">
            <div className="success-icon-ring">✓</div>
            <h2 className="success-title">Booking Confirmed!</h2>
            <p className="success-subtitle">
              Your <strong>{confirmedBookingData.passType === 'day' ? 'Day Pass' : 'Monthly Pass'}</strong> has been
              successfully reserved at <strong>{confirmedBookingData.arenaName}</strong>.
            </p>

            <div className="success-details-box">
              <div className="success-detail-row">
                <span className="success-detail-label">Booking Reference:</span>
                <span className="success-detail-val">{confirmedBookingData.bookingId}</span>
              </div>
              <div className="success-detail-row">
                <span className="success-detail-label">Pass Type:</span>
                <span className="success-detail-val">{confirmedBookingData.title}</span>
              </div>
              <div className="success-detail-row">
                <span className="success-detail-label">Reserved Slot:</span>
                <span className="success-detail-val">
                  {confirmedBookingData.date} @ {confirmedBookingData.selectedSlot}
                </span>
              </div>
              <div className="success-detail-row">
                <span className="success-detail-label">Amount Paid:</span>
                <span className="success-detail-val">₹{confirmedBookingData.amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="success-detail-row">
                <span className="success-detail-label">Status:</span>
                <span className="success-detail-val" style={{ color: '#059669' }}>● Active & Confirmed</span>
              </div>
            </div>

            <div className="success-action-buttons">
              <button
                type="button"
                className="btn-success-primary"
                onClick={() => {
                  setShowSuccessModal(false);
                  if (onBackToSports) onBackToSports();
                }}
              >
                Back to Sports Arenas
              </button>
              <button
                type="button"
                className="btn-success-secondary"
                onClick={() => {
                  setShowSuccessModal(false);
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SportDetailPage;
