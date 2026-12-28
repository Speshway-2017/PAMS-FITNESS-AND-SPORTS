import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import api from '../lib/api';

const BookingCustomSelect = ({ value, options, onChange, ariaLabel }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('touchstart', handleOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [open]);

  const activeOpt = options.find((opt) => opt.value === value) || options[0];

  return (
    <div ref={wrapRef} className="booking-custom-select-wrap">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`booking-select booking-custom-select-btn ${open ? 'is-open' : ''}`}
      >
        <span className="booking-custom-select-value">{activeOpt ? activeOpt.label : value}</span>
        <ChevronDown size={16} className={`booking-custom-chevron ${open ? 'rotated' : ''}`} />
      </button>

      {open && (
        <div className="booking-custom-dropdown" role="listbox">
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`booking-custom-option ${selected ? 'selected' : ''}`}
              >
                <span className="booking-custom-option-label">{opt.label}</span>
                {selected && <Check size={14} className="booking-custom-option-check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const gymActivities = [
  { id: 'strength', name: 'Strength Training', price: 299, icon: '🏋️', desc: 'Free weights, racks & machines' },
  { id: 'cardio-hiit', name: 'Cardio & HIIT', price: 349, icon: '🔥', desc: 'Treadmills, rowers & circuit drills' },
  { id: 'yoga', name: 'Yoga & Flexibility', price: 399, icon: '🧘', desc: 'Vinyasa flow, mobility & breathwork' },
  { id: 'functional', name: 'Functional Training', price: 449, icon: '⚡', desc: 'Kettlebells, battle ropes & agility' },
  { id: 'zumba', name: 'Zumba Dance Fitness', price: 349, icon: '💃', desc: 'Latin beats & high energy cardio' },
  { id: 'crossfit', name: 'CrossFit & Conditioning', price: 499, icon: '💪', desc: 'Olympic lifting & metcon' },
];

const sportsActivities = [
  { id: 'badminton', name: 'Badminton / Shuttle Court', price: 350, icon: '🏸', desc: 'BWF standard wooden synthetic court' },
  { id: 'swimming', name: 'Olympic Swimming Pool', price: 450, icon: '🏊', desc: 'Temperature controlled 50m lanes' },
  { id: 'basketball', name: 'Basketball Court', price: 400, icon: '🏀', desc: 'Full-court maple wood & spring hoops' },
  { id: 'cricket', name: 'Cricket Nets & Pitch', price: 600, icon: '🏏', desc: 'All-weather turf & bowling machines' },
  { id: 'football', name: 'Football Turf Arena', price: 800, icon: '⚽', desc: 'FIFA-grade 5-a-side / 7-a-side astro turf' },
  { id: 'pickleball', name: 'Pickleball Court', price: 350, icon: '🎾', desc: 'Dedicated outdoor/indoor pickleball' },
];

const dayPassDurations = [
  { id: '1hr', label: '1 Hour (1 hr)', shortLabel: '1 hr', hours: 1, multiplier: 1 },
  { id: '2hr', label: '2 Hours (2 hrs)', shortLabel: '2 hrs', hours: 2, multiplier: 1.8, badge: 'Save 10%' },
  { id: '3hr', label: '3 Hours (3 hrs)', shortLabel: '3 hrs', hours: 3, multiplier: 2.5, badge: 'Save 15%' },
  { id: '4hr', label: '4 Hours (4 hrs)', shortLabel: '4 hrs', hours: 4, multiplier: 3.2, badge: 'Save 20%' },
  { id: 'fullday', label: 'Full Day Pass (8 hrs)', shortLabel: 'Full Day', hours: 8, multiplier: 4.2, badge: 'Best Value' },
];

const membershipPlans = {
  gym: {
    Basic: { monthly: 1499, quarterly: 3999, 'half-yearly': 7499, yearly: 13999 },
    Standard: { monthly: 2499, quarterly: 6499, 'half-yearly': 12499, yearly: 22999 },
    Premium: { monthly: 3999, quarterly: 10499, 'half-yearly': 19999, yearly: 36999 },
  },
  sports: {
    Basic: { monthly: 1299, quarterly: 3499, 'half-yearly': 6499, yearly: 11999 },
    Standard: { monthly: 2299, quarterly: 5999, 'half-yearly': 10999, yearly: 20999 },
    Premium: { monthly: 3699, quarterly: 9699, 'half-yearly': 17999, yearly: 33999 },
  },
};

const timeSlots = [
  '06:00 AM',
  '07:00 AM',
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
  '08:00 PM',
  '09:00 PM',
];

// Helper to calculate session end time based on start time and duration hours
const calculateEndTime = (startTimeStr, durationHours) => {
  try {
    const [time, period] = startTimeStr.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;

    const totalMinutes = (hours * 60 + minutes + Math.round(durationHours * 60)) % (24 * 60);
    let endHours = Math.floor(totalMinutes / 60);
    const endMinutes = totalMinutes % 60;
    const endPeriod = endHours >= 12 ? 'PM' : 'AM';
    endHours = endHours % 12;
    if (endHours === 0) endHours = 12;

    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(endHours)}:${pad(endMinutes)} ${endPeriod}`;
  } catch {
    return '';
  }
};

const formatPrice = (amount) => {
  return Number(amount || 0).toLocaleString('en-IN');
};

const BookingPage = ({
  initialService,
  onBackToHome,
  onProceedToAuth,
  onBookingSuccess,
  onOpenGymDashboard,
  authenticatedUser,
  isPreConfirmed = false,
}) => {
  // Category filter: 'gym' vs 'sports'
  const [selectedCategory, setSelectedCategory] = useState(() => {
    if (initialService?.category) return initialService.category;
    if (initialService?.title) {
      const lower = initialService.title.toLowerCase();
      if (
        lower.includes('shuttle') ||
        lower.includes('badminton') ||
        lower.includes('swimming') ||
        lower.includes('basketball') ||
        lower.includes('cricket') ||
        lower.includes('football') ||
        lower.includes('pickleball') ||
        lower.includes('sports')
      ) {
        return 'sports';
      }
    }
    return 'gym';
  });

  // Pass Type: 'day' (Single Day Pass) vs 'membership' (Membership Pass)
  const [bookingType, setBookingType] = useState(() => {
    if (initialService?.bookingType) return initialService.bookingType;
    if (initialService?.title?.toLowerCase().includes('plan') || initialService?.title?.toLowerCase().includes('membership')) {
      return 'membership';
    }
    return 'day';
  });

  // Day Pass Duration in Hours (1 to 8) - Playo style + / -
  const [durationHours, setDurationHours] = useState(() => initialService?.durationHours || 1);

  // Membership Pass Configuration
  const [membershipTier, setMembershipTier] = useState(() => initialService?.membershipTier || 'Standard'); // 'Basic' | 'Standard' | 'Premium'
  const [membershipCycle, setMembershipCycle] = useState(() => initialService?.membershipCycle || 'monthly'); // 'monthly' | 'quarterly' | 'yearly'

  // Activities list based on selectedCategory
  const currentActivities = selectedCategory === 'gym' ? gymActivities : sportsActivities;

  const [selectedActivity, setSelectedActivity] = useState(() => {
    if (initialService?.activity) return initialService.activity;
    if (initialService?.title) {
      const found = [...gymActivities, ...sportsActivities].find(
        (a) => a.name.toLowerCase() === initialService.title.toLowerCase() || initialService.title.toLowerCase().includes(a.name.toLowerCase())
      );
      if (found) return found.name;
    }
    return selectedCategory === 'gym' ? gymActivities[0].name : sportsActivities[0].name;
  });

  const [selectedDate, setSelectedDate] = useState(16); // Day of month
  const [selectedMonth, setSelectedMonth] = useState('September 2026');
  const [selectedTime, setSelectedTime] = useState(() => initialService?.time || '10:00 AM');

  const [userName, setUserName] = useState(() => authenticatedUser?.name || '');
  const [userPhone, setUserPhone] = useState(() => authenticatedUser?.phone || '');
  const [userEmail, setUserEmail] = useState(() => authenticatedUser?.email || '');

  const [bookingConfirmed, setBookingConfirmed] = useState(isPreConfirmed);
  const [bookingId, setBookingId] = useState(() => initialService?.bookingId || 'PAMS-' + Math.floor(100000 + Math.random() * 900000));

  // Handle prefill / domain sync if opened from Membership Pricing, Fitness Bookings, or Sports Events
  useEffect(() => {
    if (!initialService) return;

    if (initialService.category === 'sports' || initialService.category === 'gym') {
      const cat = initialService.category;
      setSelectedCategory(cat);
      const list = cat === 'gym' ? gymActivities : sportsActivities;
      setSelectedActivity((prev) => (list.some((a) => a.name === prev) ? prev : list[0].name));
    }

    if (initialService.bookingType === 'day' || initialService.bookingType === 'membership') {
      setBookingType(initialService.bookingType);
    }

    if (initialService.title) {
      const lower = initialService.title.toLowerCase();
      if (lower.includes('basic')) setMembershipTier('Basic');
      if (lower.includes('standard')) setMembershipTier('Standard');
      if (lower.includes('premium')) setMembershipTier('Premium');

      if (lower.includes('sports pass') || lower.includes('sports')) {
        setSelectedCategory('sports');
      } else if (lower.includes('gym')) {
        setSelectedCategory('gym');
      }

      if (lower.includes('plan') || lower.includes('membership')) {
        setBookingType('membership');
      }
    }
  }, [initialService]);

  // When category changes, if current activity is not in new list, reset to first
  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    const list = cat === 'gym' ? gymActivities : sportsActivities;
    const exists = list.some((a) => a.name === selectedActivity);
    if (!exists) {
      setSelectedActivity(list[0].name);
    }
  };

  // Pricing calculations
  const activeActivityObj = currentActivities.find((a) => a.name === selectedActivity) || currentActivities[0];
  
  // Calculate Day Pass Price with Playo-style dynamic discounts
  const baseHourlyPrice = activeActivityObj?.price || 350;
  const calculateDayPassPrice = (hours) => {
    if (hours <= 1) return baseHourlyPrice;
    if (hours === 2) return Math.round(baseHourlyPrice * 2 * 0.9); // 10% discount
    if (hours === 3) return Math.round(baseHourlyPrice * 3 * 0.85); // 15% discount
    if (hours === 4) return Math.round(baseHourlyPrice * 4 * 0.8); // 20% discount
    return Math.round(baseHourlyPrice * hours * 0.75); // 25% discount for 5+ hrs / Full day
  };

  const calculatedDayPassPrice = calculateDayPassPrice(durationHours);

  // Calculate Membership Price
  const categoryPlans = membershipPlans[selectedCategory] || membershipPlans.gym;
  const currentTierPlans = categoryPlans[membershipTier] || categoryPlans.Standard;
  const calculatedMembershipPrice = currentTierPlans[membershipCycle] || currentTierPlans.monthly;

  // Final Price based on Booking Type
  const finalPayableAmount = bookingType === 'day' ? calculatedDayPassPrice : calculatedMembershipPrice;

  // Formatted calculated session timing
  const sessionEndTime = calculateEndTime(selectedTime, durationHours);
  const formattedSessionWindow = `${selectedTime} - ${sessionEndTime} (${durationHours} ${durationHours === 1 ? 'hr' : 'hrs'})`;

  // Duration helpers for + / - buttons
  const handleDecreaseHour = () => {
    if (durationHours > 1) {
      setDurationHours((prev) => prev - 1);
    }
  };

  const handleIncreaseHour = () => {
    if (durationHours < 8) {
      setDurationHours((prev) => prev + 1);
    }
  };

  const getDurationDiscountLabel = (hours) => {
    if (hours === 2) return 'Save 10%';
    if (hours === 3) return 'Save 15%';
    if (hours === 4) return 'Save 20%';
    if (hours >= 5) return 'Save 25% (Best Value)';
    return null;
  };

  // Calendar dates generation (September 2026 starts on Tuesday, 30 days)
  const calendarDays = [
    { day: null, isCurrentMonth: false }, // Mon (Aug 31)
    ...Array.from({ length: 30 }, (_, i) => ({ day: i + 1, isCurrentMonth: true })),
    { day: 1, isCurrentMonth: false },
    { day: 2, isCurrentMonth: false },
    { day: 3, isCurrentMonth: false },
    { day: 4, isCurrentMonth: false },
  ];

  const handleDateSelect = (dayObj) => {
    if (dayObj.isCurrentMonth && dayObj.day) {
      setSelectedDate(dayObj.day);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const generatedId = (selectedCategory === 'sports' ? 'BKG-SP-' : 'BKG-GYM-') + Math.floor(100000 + Math.random() * 900000);
    setBookingId(generatedId);

    const effName = userName || authenticatedUser?.name || 'Athlete';
    const effEmail = authenticatedUser?.email || userEmail || `${effName.toLowerCase().replace(/\s+/g, '')}@pamsfitness.in`;
    const effPhone = userPhone || authenticatedUser?.phone || '';
    const bookingPayload = {
      bookingId: generatedId,
      bookingType,
      category: selectedCategory === 'sports' ? 'sports' : 'fitness',
      activity: selectedActivity,
      durationHours,
      sessionWindow: formattedSessionWindow,
      date: `${selectedDate} ${selectedMonth}`,
      time: selectedTime,
      timeSlot: formattedSessionWindow || selectedTime,
      membershipTier,
      membershipCycle,
      amount: finalPayableAmount,
      userName: effName,
      userPhone: effPhone,
    };

    // If user is not logged in, route to Login / Signup page as requested
    if (onProceedToAuth && !authenticatedUser) {
      onProceedToAuth(bookingPayload);
      return;
    }

    // Persist authenticated slot/pass booking to MongoDB so Admin dashboards update immediately
    let savedRecord = null;
    try {
      const token = localStorage.getItem('pams_auth_token') || sessionStorage.getItem('pams_auth_token') || localStorage.getItem('titan_token');
      if (token) {
        const res = await api.post('/api/admin/bookings', {
          bookingId: generatedId,
          customerName: effName,
          customerEmail: effEmail,
          customerPhone: effPhone,
          activity: bookingType === 'membership' ? `${membershipTier} Membership (${membershipCycle})` : selectedActivity,
          facilityCourt: selectedCategory === 'sports' ? `${selectedActivity} Court 1` : 'Main Strength Floor',
          date: bookingPayload.date,
          timeSlot: bookingPayload.timeSlot,
          amount: finalPayableAmount,
          bookingType: bookingType === 'membership' ? 'membership' : 'class',
          category: selectedCategory === 'sports' ? 'sports' : 'fitness',
          paymentMethod: 'Online / Card',
          status: 'confirmed',
        });
        if (res.data?.success && res.data?.data) {
          savedRecord = res.data.data;
        }
      }
    } catch (err) {
      console.warn('Booking API persistence notice:', err?.response?.data?.message || err.message);
    }

    const finalPayload = savedRecord ? { ...bookingPayload, ...savedRecord } : bookingPayload;
    try {
      if (selectedCategory === 'sports') {
        const existing = JSON.parse(localStorage.getItem('pams_user_sports_bookings') || '[]');
        localStorage.setItem('pams_user_sports_bookings', JSON.stringify([finalPayload, ...existing]));
        window.dispatchEvent(new CustomEvent('pams:slot_booking_updated', { detail: finalPayload }));
        window.dispatchEvent(new Event('pams:sports_data_updated'));
      } else {
        const existing = JSON.parse(localStorage.getItem('titan_gym_bookings') || '[]');
        localStorage.setItem('titan_gym_bookings', JSON.stringify([finalPayload, ...existing]));
        window.dispatchEvent(new CustomEvent('titan_booking_created', { detail: finalPayload }));
      }
    } catch (err) {}

    setBookingConfirmed(true);

    // Save membership state and trigger success callback
    if (onBookingSuccess) {
      onBookingSuccess(finalPayload);
    }
  };

  const handleCancelBooking = () => {
    setBookingConfirmed(false);
    setUserName('');
    setUserPhone('');
    setUserEmail('');
  };

  return (
    <div className={`booking-page-root ${selectedCategory === 'sports' ? 'booking-sports-theme' : 'booking-fitness-theme'}`}>
      {/* Top Header / Breadcrumb */}
      <div className="booking-page-top-nav">
        <div className="booking-page-container">
          <div className="booking-nav-wrap">
            <button
              type="button"
              className="btn-back-nav"
              onClick={onBackToHome}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              Back to Home
            </button>

            <div className="booking-breadcrumb">
              <span>Home</span>
              <span className="sep">/</span>
              <span>Facility Booking</span>
              <span className="sep">/</span>
              <span className="current">
                {bookingType === 'day' ? 'Day Pass Reservation' : 'Membership Pass Enrollment'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main 3-Column Layout Container */}
      <div className="booking-page-container">
        <div className="booking-3col-layout">
          {/* COLUMN 1: Book Your Slot (Form Controls) */}
          <div className="booking-panel-card booking-form-panel">
            <h2 className="booking-panel-title">Book Your Slot</h2>

            {/* Category Header Badge (adapts cleanly to Gym vs Sports booking context) */}
            <div className="booking-category-header-pills">
              <button
                type="button"
                className="booking-cat-btn active"
                onClick={() => handleCategoryChange(selectedCategory === 'sports' ? 'sports' : 'gym')}
              >
                {selectedCategory === 'sports' ? '🏸 Sports Pass' : '🏋️ Gym & Fitness'}
              </button>
            </div>

            {/* Pass Type Selector: Single Day Pass vs Membership Pass */}
            <div className="booking-type-toggle">
              <button
                type="button"
                className={`type-toggle-btn ${bookingType === 'day' ? 'active' : ''}`}
                onClick={() => setBookingType('day')}
              >
                📅 That Day (Day Pass)
              </button>
              <button
                type="button"
                className={`type-toggle-btn ${bookingType === 'membership' ? 'active' : ''}`}
                onClick={() => setBookingType('membership')}
              >
                💳 Membership Pass
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="slot-booking-form">
              {/* Dynamic Activities Dropdown according to Gym or Sports */}
              <div className="booking-field-group">
                <label className="field-label">
                  Select {selectedCategory === 'gym' ? 'Gym Activity' : 'Sports Activity'}
                </label>
                <BookingCustomSelect
                  ariaLabel={`Select ${selectedCategory === 'gym' ? 'Gym Activity' : 'Sports Activity'}`}
                  value={selectedActivity}
                  onChange={setSelectedActivity}
                  options={currentActivities.map((act) => ({
                    value: act.name,
                    label: `${act.icon} ${act.name} (Base ₹${act.price}/hr)`,
                  }))}
                />
              </div>

              {/* Conditional Controls based on Day Pass vs Membership Pass */}
              {bookingType === 'day' ? (
                <>
                  {/* Playo-Style Session Duration Counter (+ and - Stepper) */}
                  <div className="booking-field-group">
                    <div className="field-label-with-sub">
                      <label className="field-label">Select Session Duration</label>
                      <span className="field-sub-badge">Base ₹{formatPrice(baseHourlyPrice)}/hr</span>
                    </div>

                    <div className="playo-stepper-card">
                      <button
                        type="button"
                        className="playo-stepper-btn btn-decrement"
                        disabled={durationHours <= 1}
                        onClick={handleDecreaseHour}
                        aria-label="Decrease session duration"
                      >
                        <span className="stepper-icon">−</span>
                      </button>

                      <div className="playo-stepper-display">
                        <div className="playo-duration-title">
                          {durationHours} {durationHours === 1 ? 'Hour' : 'Hours'}
                        </div>
                        <div className="playo-duration-meta">
                          {getDurationDiscountLabel(durationHours) ? (
                            <span className="playo-discount-tag">{getDurationDiscountLabel(durationHours)}</span>
                          ) : (
                            <span className="playo-standard-tag">Standard Session</span>
                          )}
                          <span className="playo-price-preview">• ₹{formatPrice(calculatedDayPassPrice)}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="playo-stepper-btn btn-increment"
                        disabled={durationHours >= 8}
                        onClick={handleIncreaseHour}
                        aria-label="Increase session duration"
                      >
                        <span className="stepper-icon">+</span>
                      </button>
                    </div>

                    {/* Quick Hours Presets */}
                    <div className="playo-quick-hours-bar">
                      {[1, 2, 3, 4, 6, 8].map((hrs) => (
                        <button
                          type="button"
                          key={hrs}
                          className={`playo-quick-pill ${durationHours === hrs ? 'active' : ''}`}
                          onClick={() => setDurationHours(hrs)}
                        >
                          {hrs} {hrs === 1 ? 'hr' : hrs === 8 ? 'Full Day' : 'hrs'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Starting Time Slot Select */}
                  <div className="booking-field-group">
                    <label className="field-label">Select Starting Time Slot</label>
                    <BookingCustomSelect
                      ariaLabel="Select Starting Time Slot"
                      value={selectedTime}
                      onChange={setSelectedTime}
                      options={timeSlots.map((time) => ({
                        value: time,
                        label: `${time} — ${calculateEndTime(time, durationHours)} (${durationHours} ${durationHours === 1 ? 'hr' : 'hrs'})`,
                      }))}
                    />
                    <div className="session-window-hint">
                      🕒 Session Window: <strong>{formattedSessionWindow}</strong>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Membership Tier Selector (Basic, Standard, Premium) */}
                  <div className="booking-field-group">
                    <label className="field-label">Select Membership Plan Tier</label>
                    <div className="membership-tier-chips-grid">
                      {['Basic', 'Standard', 'Premium'].map((tier) => {
                        const tierPrice = membershipPlans[selectedCategory][tier][membershipCycle];
                        return (
                          <button
                            type="button"
                            key={tier}
                            className={`tier-chip-btn ${membershipTier === tier ? 'active' : ''}`}
                            onClick={() => setMembershipTier(tier)}
                          >
                            <span className="tier-name">{tier}</span>
                            <span className="tier-price">₹{formatPrice(tierPrice)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Membership Billing Cycle (1 Month, 3 Months, 6 Months, 12 Months) */}
                  <div className="booking-field-group">
                    <label className="field-label">Select Billing Cycle</label>
                    <div className="cycle-chips-grid">
                      <button
                        type="button"
                        className={`cycle-chip-btn ${membershipCycle === 'monthly' ? 'active' : ''}`}
                        onClick={() => setMembershipCycle('monthly')}
                      >
                        1 Month <small>Monthly</small>
                      </button>
                      <button
                        type="button"
                        className={`cycle-chip-btn ${membershipCycle === 'quarterly' ? 'active' : ''}`}
                        onClick={() => setMembershipCycle('quarterly')}
                      >
                        3 Months <small>-15%</small>
                      </button>
                      <button
                        type="button"
                        className={`cycle-chip-btn ${membershipCycle === 'half-yearly' ? 'active' : ''}`}
                        onClick={() => setMembershipCycle('half-yearly')}
                      >
                        6 Months <small>-25%</small>
                      </button>
                      <button
                        type="button"
                        className={`cycle-chip-btn ${membershipCycle === 'yearly' ? 'active' : ''}`}
                        onClick={() => setMembershipCycle('yearly')}
                      >
                        12 Months <small>-35%</small>
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Date Input Sync */}
              <div className="booking-field-group">
                <label className="field-label">
                  {bookingType === 'day' ? 'Reservation Date' : 'Membership Start Date'}
                </label>
                <div className="date-input-wrapper">
                  <input
                    type="text"
                    readOnly
                    className="booking-input-date"
                    value={`${selectedDate} Sep 2026`}
                  />
                  <span className="calendar-field-icon">📅</span>
                </div>
              </div>

              {/* User Details */}
              <div className="booking-field-group">
                <label className="field-label">Your Details</label>
                <div className="dual-inputs-row">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="booking-text-input"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone Number"
                    value={userPhone}
                    onChange={(e) => setUserPhone(e.target.value)}
                    className="booking-text-input"
                  />
                </div>
              </div>

              {/* Book / Join Now CTA Button */}
              <button type="submit" className="btn-book-slot-submit">
                {bookingType === 'day'
                  ? `Book ${durationHours} ${durationHours === 1 ? 'Hour' : 'Hours'} Pass • ₹${formatPrice(finalPayableAmount)}`
                  : `Get ${membershipTier} Membership • ₹${formatPrice(finalPayableAmount)}`}
              </button>
            </form>
          </div>

          {/* COLUMN 2: Interactive Calendar Widget */}
          <div className="booking-panel-card booking-calendar-panel">
            {/* Month & Year Header */}
            <div className="calendar-header-bar">
              <button type="button" className="cal-nav-arrow" aria-label="Previous Month">
                ‹
              </button>
              <h3 className="cal-month-title">{selectedMonth}</h3>
              <button type="button" className="cal-nav-arrow" aria-label="Next Month">
                ›
              </button>
            </div>

            {/* Days of Week Row */}
            <div className="cal-weekdays-row">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>

            {/* Dates Grid */}
            <div className="cal-dates-grid">
              {calendarDays.map((item, idx) => {
                if (!item.day) {
                  return <div key={idx} className="cal-cell empty-cell" />;
                }
                const isSelected = item.isCurrentMonth && item.day === selectedDate;
                const isPast = item.isCurrentMonth && item.day < 14;

                return (
                  <button
                    type="button"
                    key={idx}
                    disabled={!item.isCurrentMonth || isPast}
                    className={`cal-date-btn ${isSelected ? 'selected' : ''} ${!item.isCurrentMonth ? 'other-month' : ''} ${isPast ? 'past-date' : ''}`}
                    onClick={() => handleDateSelect(item)}
                  >
                    {item.day}
                  </button>
                );
              })}
            </div>

            <div className="calendar-footer-hint">
              <span className="hint-dot" /> Click any date to select {bookingType === 'day' ? 'session date' : 'membership start date'}
            </div>
          </div>

          {/* COLUMN 3: Your Booking Summary Card (Dynamic Live Updates) */}
          <div className="booking-panel-card booking-summary-panel">
            <h2 className="booking-panel-title">Your Booking</h2>

            {bookingConfirmed ? (
              <div className="booking-confirmed-card">
                <div className="confirmed-badge-circle">✓</div>
                <h3 className="confirmed-title">
                  {bookingType === 'day' ? 'Day Pass Reserved!' : 'Membership Enrolled!'}
                </h3>
                <span className="booking-ref-tag">Pass ID: {bookingId}</span>

                <div className="confirmed-summary-box">
                  <div className="summary-line">
                    <strong>Type:</strong> {bookingType === 'day' ? `Day Pass (${durationHours} ${durationHours === 1 ? 'Hour' : 'Hours'})` : `${membershipTier} Membership (${membershipCycle.toUpperCase()})`}
                  </div>
                  <div className="summary-line">
                    <strong>Category:</strong> {selectedCategory === 'gym' ? '🏋️ Gym & Fitness' : '🏸 Sports Arena'}
                  </div>
                  <div className="summary-line">
                    <strong>Activity:</strong> {selectedActivity}
                  </div>
                  <div className="summary-line">
                    <strong>Schedule:</strong> {selectedDate} {selectedMonth} {bookingType === 'day' ? `• ${formattedSessionWindow}` : '(Start Date)'}
                  </div>
                  <div className="summary-line highlight-amount">
                    <strong>Total Amount:</strong> ₹{formatPrice(finalPayableAmount)}
                  </div>
                </div>

                <p className="confirmed-desc">
                  🎉 Your {bookingType === 'day' ? 'Day Pass' : `${membershipTier} Membership`} is active! Access your personalized workout routines, diet protocols, coach notes, and RFID pass in your Gym Dashboard.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
                  <button
                    type="button"
                    className="btn-book-slot-submit"
                    style={{
                      background: 'linear-gradient(135deg, #FF3278, #E02467)',
                      color: '#FFFFFF',
                      fontWeight: 800,
                      fontSize: '0.95rem',
                      boxShadow: '0 8px 24px rgba(255, 50, 120, 0.45)',
                      padding: '12px 18px',
                      borderRadius: 10,
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: "'Outfit', sans-serif",
                    }}
                    onClick={() => {
                      if (onOpenGymDashboard) {
                        onOpenGymDashboard();
                      } else if (onBookingSuccess) {
                        onBookingSuccess({
                          bookingId,
                          membershipTier,
                          membershipCycle,
                          amount: finalPayableAmount,
                        });
                      }
                    }}
                  >
                    🚀 Go to My PAMS Dashboard →
                  </button>

                  <button
                    type="button"
                    className="btn-cancel-booking"
                    onClick={handleCancelBooking}
                  >
                    Book Another Session
                  </button>
                </div>
              </div>
            ) : (
              <div className="booking-preview-card">
                {/* Service / Activity Header */}
                <div className="summary-service-row">
                  <div className="service-icon-glyph">{activeActivityObj?.icon || '⚡'}</div>
                  <div className="service-details-wrap">
                    <div className="service-name-text">
                      {bookingType === 'day' ? selectedActivity : `PAMS ${membershipTier} Pass`}
                    </div>
                    <span className="service-cat-pill">
                      {selectedCategory === 'gym' ? 'Gym & Fitness' : 'Sports Arena'}
                    </span>
                  </div>
                </div>

                {/* Date & Time Row */}
                <div className="summary-detail-row">
                  <span className="detail-icon">📅</span>
                  <span>
                    {selectedDate} Sep 2026 {bookingType === 'day' ? `• ${formattedSessionWindow}` : `• Valid for ${membershipCycle}`}
                  </span>
                </div>

                {/* Arena Row */}
                <div className="summary-detail-row">
                  <span className="detail-icon">📍</span>
                  <span>PAMS Fitness & Sports Arena</span>
                </div>

                {/* Dynamic Pass Amount Badge */}
                <div className="summary-pass-type-badge">
                  {bookingType === 'day' ? (
                    <span>🎟️ Single Day Pass — {durationHours} {durationHours === 1 ? 'Hour' : 'Hours'} (₹{formatPrice(finalPayableAmount)})</span>
                  ) : (
                    <span>💳 {membershipTier} Membership Pass (₹{formatPrice(finalPayableAmount)})</span>
                  )}
                </div>

                {/* Price Breakdown Box */}
                <div className="booking-price-breakdown">
                  {bookingType === 'day' ? (
                    <>
                      <div className="price-breakdown-row">
                        <span>Base Rate (1 hr)</span>
                        <strong>₹{formatPrice(activeActivityObj?.price || 350)}</strong>
                      </div>
                      <div className="price-breakdown-row">
                        <span>Selected Duration</span>
                        <strong>{durationHours} {durationHours === 1 ? 'Hour' : 'Hours'}</strong>
                      </div>
                      {getDurationDiscountLabel(durationHours) && (
                        <div className="price-breakdown-row">
                          <span>Discount Applied</span>
                          <span className="free-tag">{getDurationDiscountLabel(durationHours)}</span>
                        </div>
                      )}
                      <div className="price-breakdown-row">
                        <span>Locker & Shower</span>
                        <span className="free-tag">Free Included</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="price-breakdown-row">
                        <span>{membershipTier} Plan Fee</span>
                        <strong>₹{formatPrice(finalPayableAmount)}</strong>
                      </div>
                      <div className="price-breakdown-row">
                        <span>Billing Cycle</span>
                        <strong className="cycle-text">{membershipCycle.toUpperCase()}</strong>
                      </div>
                      <div className="price-breakdown-row">
                        <span>Locker & Shower</span>
                        <span className="free-tag">Free Included</span>
                      </div>
                      <div className="price-breakdown-row">
                        <span>All Facility Access</span>
                        <span className="free-tag">Unlimited</span>
                      </div>
                    </>
                  )}

                  <div className="price-breakdown-divider" />
                  <div className="price-breakdown-total">
                    <span>Total Amount</span>
                    <span className="total-amount-val">₹{formatPrice(finalPayableAmount)}</span>
                  </div>
                </div>

                {/* Cancel / Reset Button */}
                <button
                  type="button"
                  className="btn-cancel-booking"
                  onClick={handleCancelBooking}
                >
                  Reset Selection
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
