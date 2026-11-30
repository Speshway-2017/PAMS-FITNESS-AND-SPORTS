import React, { useState, useEffect } from 'react';
import transformBannerImg from '../assets/pams_transform_banner.jpg';
import memberRahulImg from '../assets/pams_member_rahul.jpg';
import { TRANSFORM_PLANS } from './PamsTransformPage';

const CONSULTATION_SLOTS = [
  '08:00 AM - 09:00 AM',
  '10:30 AM - 11:30 AM',
  '02:00 PM - 03:00 PM',
  '05:30 PM - 06:30 PM',
  '07:30 PM - 08:30 PM',
];

const TransformBookingPage = ({
  initialPlan,
  onBackToTransform,
  onProceedToLogin,
  onProceedToCheckout,
  authenticatedUser,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const defaultPlan = (initialPlan && (TRANSFORM_PLANS.find(p => p.id === initialPlan.id || p.title === initialPlan.title || p.title === initialPlan) || (initialPlan.months ? initialPlan : null))) || TRANSFORM_PLANS[0];
  const [selectedPlanId, setSelectedPlanId] = useState(defaultPlan.id);
  const activePlan = TRANSFORM_PLANS.find((p) => p.id === selectedPlanId) || defaultPlan;

  const [consultationMode] = useState('in-centre');
  const todayIso = new Date().toISOString().slice(0, 10);
  const tomorrowIso = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  })();
  const saturdayIso = (() => {
    const d = new Date();
    const day = d.getDay();
    const diff = (6 - day + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
    return d.toISOString().slice(0, 10);
  })();
  const [selectedDate, setSelectedDate] = useState(tomorrowIso);
  const [selectedSlot, setSelectedSlot] = useState(CONSULTATION_SLOTS[1]);
  const [clientGoal, setClientGoal] = useState('Fat Loss & Recomposition');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const handlePlanSelect = (plan) => {
    setSelectedPlanId(plan.id);
  };

  const handleBookClick = () => {
    if (!authenticatedUser) {
      if (onProceedToLogin) {
        onProceedToLogin(activePlan, {
          mode: consultationMode,
          date: selectedDate,
          slot: selectedSlot,
          goal: clientGoal,
        });
      }
      return;
    }

    // User is logged in
    setBookingConfirmed(true);
    setTimeout(() => {
      if (onProceedToCheckout) {
        onProceedToCheckout({
          packId: activePlan.id,
          title: `PAMS Transform (${activePlan.title})`,
          price: parseInt(activePlan.discountedPrice.replace(/,/g, ''), 10),
          tier: 'TRANSFORM',
          months: activePlan.months,
          mode: consultationMode,
          date: selectedDate,
          slot: selectedSlot,
          goal: clientGoal,
          userName: authenticatedUser?.name || 'Valued Member',
          userPhone: authenticatedUser?.phone || '',
          userEmail: authenticatedUser?.email || '',
        });
      }
    }, 900);
  };

  return (
    <div className="pams-transform-booking-page">
      {/* Top Breadcrumb & Navigation Bar */}
      <div className="trainer-page-top-nav">
        <div className="trainer-page-container">
          <div className="trainer-nav-breadcrumb-wrap">
            <button
              type="button"
              className="btn-back-nav"
              onClick={onBackToTransform}
              aria-label="Back to Transform"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Back to Transform</span>
            </button>
            <div className="trainer-breadcrumb">
              <span>Home</span>
              <span className="sep">/</span>
              <span>Programs</span>
              <span className="sep">/</span>
              <span>PAMS TRANSFORM</span>
              <span className="sep">/</span>
              <span className="current">Consultation Booking</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="transform-booking-content-wrap">
        <div className="pams-section-container">
          {/* Header */}
          <div className="transform-booking-header">
            <span className="pams-badge-pill transform-pill">✦ 1-ON-1 METABOLIC CONSULTATION</span>
            <h1 className="transform-booking-title">
              Book Your <span className="title-highlight">Transformation Consultation</span>
            </h1>
            <p className="transform-booking-subhead">
              Meet with your dedicated Clinical Nutritionist &amp; CSCS Coach to align your biometric blueprint.
            </p>
          </div>

          {/* Clean 2-Column Split */}
          <div className="transform-booking-grid">
            {/* LEFT COLUMN: Plan Selection & Perks */}
            <div className="transform-booking-col-left">
              {/* Plan Switcher Pills */}
              <div className="transform-plan-switch-row">
                {TRANSFORM_PLANS.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    className={`btn-transform-switch-pill ${selectedPlanId === plan.id ? 'active' : ''}`}
                    onClick={() => handlePlanSelect(plan)}
                  >
                    <span className="switch-pill-duration">{plan.months}M</span>
                    <span className="switch-pill-name">{plan.title}</span>
                    <span className="switch-pill-price">₹{plan.discountedPrice}</span>
                  </button>
                ))}
              </div>

              {/* Active Plan Overview Card */}
              <div className="transform-selected-plan-card">
                <div className="plan-card-top-badge-row">
                  <span className="plan-tag-gold">{activePlan.badge}</span>
                  <span className="plan-tag-duration">{activePlan.months} MONTHS DEDICATED PROGRAM</span>
                </div>

                <h3 className="plan-card-hero-title">{activePlan.title}</h3>

                <div className="plan-card-hero-pricing">
                  <div className="pricing-strike-group">
                    <span className="pricing-strike">₹{activePlan.originalPrice}</span>
                    <span className="pricing-current">₹{activePlan.discountedPrice}</span>
                  </div>
                  <span className="pricing-per-month">₹{activePlan.perMonth} / month</span>
                </div>

                <div className="plan-features-divider" />

                <div className="plan-consultation-highlights">
                  <h4 className="highlights-title">What Happens In Your Consultation:</h4>
                  <ul className="consultation-perks-list">
                    <li className="consultation-perk-item">
                      <span className="perk-icon">🧬</span>
                      <div>
                        <strong>InBody 360 Biometric Scan</strong>
                        <p>Complete muscle mass, body fat percentage &amp; basal metabolic rate calculation.</p>
                      </div>
                    </li>
                    <li className="consultation-perk-item">
                      <span className="perk-icon">🥗</span>
                      <div>
                        <strong>Custom Macronutrient Blueprint</strong>
                        <p>Tailored daily protein, carb, fat &amp; hydration targets customized to your palate.</p>
                      </div>
                    </li>
                    <li className="consultation-perk-item">
                      <span className="perk-icon">🏋️‍♂️</span>
                      <div>
                        <strong>1:1 CSCS Movement &amp; Strength Audit</strong>
                        <p>Joint mobility &amp; progressive training schedule designed around your calendar.</p>
                      </div>
                    </li>
                    <li className="consultation-perk-item">
                      <span className="perk-icon">📱</span>
                      <div>
                        <strong>Daily WhatsApp Accountability Sync</strong>
                        <p>Instant coach chat, meal feedback, and weekly progress check-in schedule.</p>
                      </div>
                    </li>
                  </ul>
                </div>

                <div className="plan-guarantee-strip">
                  <span>🛡️ <strong>PAMS Promise:</strong> 100% Habit Adherence Guarantee • Free Membership Pause up to {activePlan.months * 10} Days</span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Slot Picker & Confirm Action */}
            <div className="transform-booking-col-right">
              <div className="transform-booking-form-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 8 }}>
                  <h3 className="form-card-title" style={{ margin: 0 }}>Consultation Slot &amp; Details</h3>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      background: 'rgba(16, 185, 129, 0.14)',
                      border: '1px solid rgba(16, 185, 129, 0.35)',
                      color: '#34D399',
                      padding: '5px 11px',
                      borderRadius: 999,
                      fontSize: '0.74rem',
                      fontWeight: 700,
                    }}
                  >
                    🏢 In-Centre Lounge
                  </span>
                </div>

                {/* 1. Primary Goal */}
                <div className="form-group-block">
                  <label className="form-label">Primary Fitness Goal</label>
                  <select
                    className="form-select-custom"
                    value={clientGoal}
                    onChange={(e) => setClientGoal(e.target.value)}
                  >
                    <option value="Fat Loss & Recomposition">Fat Loss &amp; Body Recomposition</option>
                    <option value="Muscle Hypertrophy & Strength">Lean Muscle Gain &amp; Strength</option>
                    <option value="Metabolic & Posture Health">Metabolic Health &amp; Posture Correction</option>
                    <option value="Athletic Conditioning">Endurance &amp; Athletic Conditioning</option>
                  </select>
                </div>

                {/* 2. Preferred Date & Date Filter */}
                <div className="form-group-block">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>Preferred Date</label>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#FBBF24' }}>{selectedDate}</span>
                  </div>
                  <div className="date-pills-row" style={{ marginBottom: 10 }}>
                    {[
                      { label: 'Today', value: todayIso },
                      { label: 'Tomorrow', value: tomorrowIso },
                      { label: 'This Saturday', value: saturdayIso },
                    ].map((d) => (
                      <button
                        key={d.label}
                        type="button"
                        className={`btn-date-pill ${selectedDate === d.value ? 'active' : ''}`}
                        onClick={() => setSelectedDate(d.value)}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="date"
                    value={selectedDate}
                    min={todayIso}
                    onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      background: '#F8FAFC',
                      border: '1.5px solid #E2E8F0',
                      borderRadius: 12,
                      padding: '10px 14px',
                      color: '#0F172A',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      outline: 'none',
                      cursor: 'pointer',
                      colorScheme: 'light',
                    }}
                  />
                </div>

                {/* 4. Preferred Time Slot */}
                <div className="form-group-block">
                  <label className="form-label">Preferred Time Slot</label>
                  <div className="slots-grid">
                    {CONSULTATION_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        className={`btn-slot-pill ${selectedSlot === slot ? 'active' : ''}`}
                        onClick={() => setSelectedSlot(slot)}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 5. Summary Breakdown */}
                <div className="booking-order-summary-box">
                  <div className="summary-line">
                    <span className="summary-label">{activePlan.title}</span>
                    <span className="summary-value">₹{activePlan.discountedPrice}</span>
                  </div>
                  <div className="summary-line">
                    <span className="summary-label">1:1 Clinical Nutritionist Fee</span>
                    <span className="summary-value text-free">FREE (Included)</span>
                  </div>
                  <div className="summary-line">
                    <span className="summary-label">InBody 360 Body Scan</span>
                    <span className="summary-value text-free">FREE (Included)</span>
                  </div>
                  <div className="summary-divider" />
                  <div className="summary-total-line">
                    <span>Total Amount</span>
                    <span className="summary-total-price">₹{activePlan.discountedPrice}</span>
                  </div>
                </div>

                {/* Action CTA Button */}
                <button
                  type="button"
                  className={`btn-confirm-transform-booking ${bookingConfirmed ? 'confirmed' : ''}`}
                  onClick={handleBookClick}
                >
                  {bookingConfirmed ? (
                    <span>✓ Consultation Booked! Redirecting...</span>
                  ) : authenticatedUser ? (
                    <span>CONFIRM &amp; BOOK CONSULTATION →</span>
                  ) : (
                    <span>PROCEED TO LOGIN &amp; BOOK →</span>
                  )}
                </button>

                <p className="booking-secure-note">
                  🔒 {authenticatedUser ? 'Instant booking confirmation sent to your account.' : 'You will be directed to login / sign in to lock your dedicated coach.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransformBookingPage;
