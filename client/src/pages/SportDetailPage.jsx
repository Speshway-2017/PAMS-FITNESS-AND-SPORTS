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

      // 2. Persist booking to user's local bookings list
      try {
        const existingBookings = JSON.parse(localStorage.getItem('pams_user_sports_bookings') || '[]');
        localStorage.setItem(
          'pams_user_sports_bookings',
          JSON.stringify([bookingPayload, ...existingBookings])
        );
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

      {/* Main 2-Column Responsive Layout */}
      <main className="sport-detail-container">
        <div className="sport-detail-main-grid">
          {/* ============================================================
              LEFT COLUMN: ARENA MEDIA, SPECS, OVERVIEW & AMENITIES
              ============================================================ */}
          <div className="sport-detail-left-col">
            {/* High-Resolution Hero Visual Card */}
            <div className="sport-detail-photo-card">
              <img
                src={arenaImage}
                alt={activeArena.name}
                className="sport-detail-photo-img"
              />
              <div className="sport-detail-photo-overlay" />

              <div className="sport-detail-photo-badges">
                <span className="detail-pill-badge cert">
                  ✓ {activeArena.badge || `${activeArena.sport || 'Pro'} Certified`}
                </span>
                <span className="detail-pill-badge rate">
                  ₹{activeArena.pricePerHour}/hr
                </span>
              </div>

              <div className="sport-detail-photo-title-wrap">
                <span className="sport-detail-sport-tag">
                  {activeArena.sport || activeArena.category || 'Sports Arena'}
                </span>
                <h1 className="sport-detail-title">{activeArena.name}</h1>
                <p className="sport-detail-subtitle">
                  {activeArena.description ||
                    'Tournament-grade multi-court sports facility equipped with professional surface, anti-glare illumination, and locker access.'}
                </p>
              </div>
            </div>

            {/* Quick Metrics Strip */}
            <div className="sport-metrics-bar">
              <div className="metric-item">
                <span className="metric-label">Courts Available</span>
                <span className="metric-value">{activeArena.courts || 4} Dedicated Courts</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Surface Type</span>
                <span className="metric-value">{activeArena.surface || 'Pro Synthetic'}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Operating Hours</span>
                <span className="metric-value">{activeArena.timings || '05:00 AM – 11:00 PM'}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Player Capacity</span>
                <span className="metric-value">Up to {activeArena.capacity || 20} Players</span>
              </div>
            </div>

            {/* About This Arena */}
            <section className="sport-detail-content-box">
              <h2 className="detail-box-heading">
                <span>🏟️</span> About This Arena & Facility
              </h2>
              <p className="detail-box-desc">
                PAMS {activeArena.name} is engineered to global tournament standards. Featuring professional-grade
                shock-absorbent flooring that minimizes joint impact, high-lux anti-glare LED illumination, and calibrated court
                acoustics. Whether you are reserving a casual day match or enrolling in our all-access monthly sports membership, you get
                access to championship amenities.
              </p>
            </section>

            {/* World-Class Amenities Grid */}
            <section className="sport-detail-content-box">
              <h2 className="detail-box-heading">
                <span>⚡</span> Arena Amenities & Inclusions
              </h2>
              <div className="detail-amenities-grid">
                <div className="detail-amenity-card">
                  <div className="amenity-icon-wrap">💡</div>
                  <div className="amenity-text-wrap">
                    <span className="amenity-title">Anti-Glare LED Floodlights</span>
                    <span className="amenity-sub">500+ Lux tournament visibility</span>
                  </div>
                </div>

                <div className="detail-amenity-card">
                  <div className="amenity-icon-wrap">🚿</div>
                  <div className="amenity-text-wrap">
                    <span className="amenity-title">Locker Rooms & Showers</span>
                    <span className="amenity-sub">Secure digital lockers & hot water</span>
                  </div>
                </div>

                <div className="detail-amenity-card">
                  <div className="amenity-icon-wrap">🏸</div>
                  <div className="amenity-text-wrap">
                    <span className="amenity-title">Equipment & Gear Rentals</span>
                    <span className="amenity-sub">Pro racquets, bats & balls at desk</span>
                  </div>
                </div>

                <div className="detail-amenity-card">
                  <div className="amenity-icon-wrap">🚗</div>
                  <div className="amenity-text-wrap">
                    <span className="amenity-title">Free Dedicated Parking</span>
                    <span className="amenity-sub">Covered parking for 2 & 4 wheelers</span>
                  </div>
                </div>

                <div className="detail-amenity-card">
                  <div className="amenity-icon-wrap">🥤</div>
                  <div className="amenity-text-wrap">
                    <span className="amenity-title">Hydration & Beverage Bar</span>
                    <span className="amenity-sub">Chilled electrolytes & energy snacks</span>
                  </div>
                </div>

                <div className="detail-amenity-card">
                  <div className="amenity-icon-wrap">👨‍🏫</div>
                  <div className="amenity-text-wrap">
                    <span className="amenity-title">Certified Coaches on Deck</span>
                    <span className="amenity-sub">Form checkpoints & match analysis</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Court Guidelines */}
            <section className="sport-detail-content-box">
              <h2 className="detail-box-heading">
                <span>📋</span> Court Guidelines & Rules
              </h2>
              <div className="detail-guidelines-list">
                <div className="guideline-item">
                  <span className="guideline-bullet">•</span>
                  <span><strong>Footwear:</strong> Non-marking gum-sole sports shoes are mandatory on wooden and synthetic courts.</span>
                </div>
                <div className="guideline-item">
                  <span className="guideline-bullet">•</span>
                  <span><strong>Arrival:</strong> Please check in at the reception 10 minutes prior to your reserved slot start time.</span>
                </div>
                <div className="guideline-item">
                  <span className="guideline-bullet">•</span>
                  <span><strong>Cancellation:</strong> 100% free cancellation or slot rescheduling up to 2 hours before the start time.</span>
                </div>
                <div className="guideline-item">
                  <span className="guideline-bullet">•</span>
                  <span><strong>Guests:</strong> Day pass covers court reservation; extra guest passes can be booked simultaneously.</span>
                </div>
              </div>
            </section>

            {/* Explore Other Arenas */}
            {otherArenasFiltered.length > 0 && (
              <section className="sport-detail-content-box">
                <h2 className="detail-box-heading">
                  <span>🎾</span> Explore Other Sports Arenas
                </h2>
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
          </div>

          {/* ============================================================
              RIGHT COLUMN: PASS TYPE SELECTOR (DAY vs MONTHLY) & SLOTS
              ============================================================ */}
          <div className="sport-detail-right-col">
            <div className="booking-checkout-panel">
              <div className="booking-panel-header">
                <h2 className="booking-panel-title">Choose Your Pass & Slot</h2>
                <p className="booking-panel-subtitle">
                  Select whether you want a single Day Pass or an all-access Monthly Sports Pass.
                </p>
              </div>

              {/* CORE REQUIREMENT: DAY PASS vs MONTHLY PASS SELECTOR */}
              <div className="pass-type-selector-box">
                <label className="pass-selector-label">Select Pass Type:</label>
                <div className="pass-type-toggle-grid">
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
              </div>

              {/* 1. IF DAY PASS: DURATION SELECTOR (1 hr, 2 hrs, 3 hrs, 4 hrs, Full Day) */}
              {passType === 'day' ? (
                <div className="day-pass-config-section">
                  <div className="config-section-title">
                    <span className="config-title-text">Session Duration:</span>
                    {selectedDuration.discount > 0 && (
                      <span className="duration-discount-badge">{selectedDuration.sub}</span>
                    )}
                  </div>
                  <div className="duration-pills-row">
                    {DURATION_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`duration-pill-btn ${selectedDuration.id === opt.id ? 'active' : ''}`}
                        onClick={() => setSelectedDuration(opt)}
                      >
                        <span>{opt.label}</span>
                        <span className="pill-sub">{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* 2. IF MONTHLY PASS: DURATION / TIER SELECTOR (1m, 3m, 6m, 12m) */
                <div className="monthly-pass-config-section">
                  <div className="config-section-title">
                    <span className="config-title-text">Select Pass Duration:</span>
                  </div>
                  <div className="monthly-cycle-grid">
                    {MONTHLY_PLANS.map((plan) => (
                      <div
                        key={plan.id}
                        className={`monthly-cycle-card ${selectedMonthlyPlan.id === plan.id ? 'active' : ''}`}
                        onClick={() => setSelectedMonthlyPlan(plan)}
                      >
                        <span className="cycle-tag-flag">{plan.tag}</span>
                        <div className="cycle-title">{plan.title}</div>
                        <div className="cycle-price">₹{plan.price.toLocaleString('en-IN')}</div>
                        <div className="cycle-equiv">{plan.equivalent}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* DATE PICKER (7 DAYS SCROLLER) */}
              <div className="booking-section-wrap">
                <div className="booking-section-label">
                  <span>{passType === 'day' ? 'Select Match Date' : 'Membership Start Date'}</span>
                  <span className="label-sub">{selectedDate.fullDate}</span>
                </div>
                <div className="date-scroll-row">
                  {dateOptions.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`date-pill-btn ${selectedDate.fullDate === item.fullDate ? 'active' : ''}`}
                      onClick={() => setSelectedDate(item)}
                    >
                      <span className="date-pill-day">{item.dayName}</span>
                      <span className="date-pill-num">{item.dayNum}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* AVAILABLE SLOTS MATRIX */}
              <div className="booking-section-wrap">
                <div className="booking-section-label">
                  <span>
                    {passType === 'day' ? 'Available Time Slots' : 'Preferred Daily Slot'}
                  </span>
                  <span className="label-sub">
                    {availableSlots.length} Slots Available
                  </span>
                </div>

                <div className="available-slots-matrix">
                  {availableSlots.map((slot) => {
                    const isSelected = selectedSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        className={`available-slot-card ${isSelected ? 'active' : ''}`}
                        onClick={() => setSelectedSlot(slot)}
                      >
                        <span className="slot-time-text">{slot}</span>
                        <span className="slot-status-tag">
                          {isSelected ? 'Selected' : 'Available'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Monthly Pass Perks Inclusions Highlight */}
              {passType === 'monthly' && (
                <div className="monthly-pass-perks-box">
                  <div className="perks-box-title">
                    <span>👑</span> Monthly Pass Benefits Included:
                  </div>
                  <ul className="perks-list">
                    <li>✓ Unlimited court bookings across this sport & all PAMS arenas</li>
                    <li>✓ Zero hourly court rental charges</li>
                    <li>✓ Free racquet, paddle & equipment rentals</li>
                    <li>✓ Guaranteed playing partner matchmaking</li>
                    <li>✓ Up to 45 days membership pause flexibility</li>
                  </ul>
                </div>
              )}

              {/* User Contact Inputs */}
              <div className="contact-inputs-grid">
                <div className="contact-field-wrap">
                  <label className="contact-field-label">Your Name</label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Enter full name"
                    className="contact-input"
                    required
                  />
                </div>
                <div className="contact-field-wrap">
                  <label className="contact-field-label">Phone Number</label>
                  <input
                    type="tel"
                    value={userPhone}
                    onChange={(e) => setUserPhone(e.target.value)}
                    placeholder="Mobile number"
                    className="contact-input"
                    required
                  />
                </div>
              </div>

              {/* Real-time Bill Breakdown */}
              <div className="checkout-bill-summary">
                <div className="bill-row">
                  <span>Arena & Sport</span>
                  <strong>{activeArena.name}</strong>
                </div>

                <div className="bill-row">
                  <span>Pass Type</span>
                  <span>
                    {passType === 'day'
                      ? `Day Pass (${selectedDuration.label})`
                      : `Monthly Pass (${selectedMonthlyPlan.title})`}
                  </span>
                </div>

                <div className="bill-row">
                  <span>Date & Slot</span>
                  <span>{selectedDate.fullDate} • {selectedSlot}</span>
                </div>

                {passType === 'day' && dayPassDiscount > 0 && (
                  <div className="bill-row discount">
                    <span>Duration Discount ({selectedDuration.sub})</span>
                    <span>-₹{dayPassDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="bill-divider" />

                <div className="bill-row total">
                  <span>Total Amount Payable</span>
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
                    ? 'Processing Reservation...'
                    : authenticatedUser
                    ? `Confirm & Book ${passType === 'day' ? 'Day Pass' : 'Monthly Pass'} (₹${finalAmount.toLocaleString('en-IN')})`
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
                <span>100% Guaranteed Slot Allocation • Instant Confirmation</span>
              </div>
            </div>
          </div>
        </div>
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
