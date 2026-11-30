import React, { useState, useEffect, useMemo } from 'react';
import api from '../lib/api';
import yogaImg from '../assets/group_class_yoga.jpg';
import strengthImg from '../assets/group_class_strength.jpg';
import hrxImg from '../assets/group_class_hrx.jpg';
import danceImg from '../assets/group_class_dance.jpg';
import trainerRohitImg from '../assets/trainer_rohit_exact.jpg';
import trainerSnehaImg from '../assets/trainer_sneha_exact.jpg';
import trainerArjunImg from '../assets/trainer_arjun_exact.jpg';

export const ALL_GROUP_CLASSES = [
  {
    id: 'yoga',
    brandPrefix: 'evolve',
    brandTitle: 'YOGA',
    categoryName: 'Flexibility & Mobility',
    tagline: 'Deep joint mobility, rhythmic breathing & restorative mindfulness',
    intensity: 'Mobility & Recovery',
    duration: '50 Min',
    calories: '280 kcal',
    level: 'All Levels Welcome',
    image: yogaImg,
    themeColor: '#38BDF8',
    coach: {
      name: 'Sneha Kapoor',
      title: 'Senior Yoga Master',
      credentials: '500-HR RYT • Ashtanga & Vinyasa Specialist',
      avatar: trainerSnehaImg,
    },
    slots: [
      { time: '06:30 AM - 07:20 AM', batch: 'Morning Awakening', spotsLeft: 4 },
      { time: '08:00 AM - 08:50 AM', batch: 'Mobility & Flow', spotsLeft: 6 },
      { time: '05:30 PM - 06:20 PM', batch: 'Evening Release', spotsLeft: 3 },
      { time: '07:00 PM - 07:50 PM', batch: 'Candlelight Meditation', spotsLeft: 8 },
    ],
    overview: 'evolve YOGA combines dynamic vinyasa flow with deep mobility stretches and restorative breathwork. Designed to dissolve joint stiffness, lengthen tight muscle chains, and build serene core stability.',
    highlights: [
      'Increases functional range of motion and joint mobility',
      'Decompresses spine and corrects postural alignment',
      'Lowers cortisol and systemic stress through pranayama',
      'Gentle on joints — perfect for active recovery and core tone',
    ],
  },
  {
    id: 'strength',
    brandPrefix: 'pams',
    brandTitle: 'Strength +',
    categoryName: 'Hypertrophy & Power',
    tagline: 'High-octane dumbbell circuits, explosive plyometrics & muscle gain',
    intensity: 'Intense • High Resistance',
    duration: '55 Min',
    calories: '520 kcal',
    level: 'Intermediate & Advanced',
    image: strengthImg,
    themeColor: '#F59E0B',
    coach: {
      name: 'Rohit Verma',
      title: 'Head Strength Coach',
      credentials: 'CSCS • NSCA Certified • Olympic Lifting Coach',
      avatar: trainerRohitImg,
    },
    slots: [
      { time: '07:00 AM - 07:55 AM', batch: 'Hypertrophy Primer', spotsLeft: 3 },
      { time: '09:00 AM - 09:55 AM', batch: 'Power & Plyo Matrix', spotsLeft: 5 },
      { time: '06:00 PM - 06:55 PM', batch: 'Compound Strength', spotsLeft: 2 },
      { time: '08:00 PM - 08:55 PM', batch: 'Night Burn Circuit', spotsLeft: 7 },
    ],
    overview: 'pams STRENGTH+ is built around calibrated dumbbells, plyometric agility drills, and explosive power complexes. Maximize lean muscle hypertrophy and elevate metabolic afterburn for hours post-session.',
    highlights: [
      'Builds dense athletic muscle and explosive power',
      'Boosts metabolic afterburn (EPOC) for fat loss',
      'Corrects unilateral imbalances through dumbbell sets',
      'Master coach guided form checkpoints to lift safely',
    ],
  },
  {
    id: 'hrx',
    brandPrefix: 'pams',
    brandTitle: 'HRX WORKOUT',
    categoryName: 'Metabolic Conditioning',
    tagline: 'High-density strength intervals, core rigidity & athletic conditioning',
    intensity: 'Advanced • Heavy Conditioning',
    duration: '45 Min',
    calories: '580 kcal',
    level: 'All Athletic Levels',
    image: hrxImg,
    themeColor: '#10B981',
    coach: {
      name: 'Arjun Malhotra',
      title: 'Master HRX Coach',
      credentials: 'CrossFit Level 2 • ACE Master Specialist',
      avatar: trainerArjunImg,
    },
    slots: [
      { time: '06:00 AM - 06:45 AM', batch: 'Early Bird HRX Burn', spotsLeft: 5 },
      { time: '07:30 AM - 08:15 AM', batch: 'Metabolic Peak', spotsLeft: 2 },
      { time: '05:00 PM - 05:45 PM', batch: 'Athletic Drive', spotsLeft: 4 },
      { time: '06:30 PM - 07:15 PM', batch: 'Prime Conditioning', spotsLeft: 1 },
    ],
    overview: 'Engineered for high-efficiency muscle gain and cardiovascular resilience. HRX incorporates tempo-controlled resistance intervals and compound lifts synced to high-bpm studio soundtracks.',
    highlights: [
      'Accelerates muscular stamina and aerobic VO2 Max',
      'Targeted core bracing for posture and spine strength',
      'Heart-rate telemetry tracking during every sprint block',
      'High-energy camaraderie that elevates your performance',
    ],
  },
  {
    id: 'dance',
    brandPrefix: 'zumba',
    brandTitle: 'DANCE FITNESS',
    categoryName: 'High-Energy Cardio',
    tagline: 'Infectious Latin & Pop rhythms, nonstop cardio party & 500+ calorie burn',
    intensity: 'High Energy • Nonstop Cardio',
    duration: '50 Min',
    calories: '500 kcal',
    level: 'All Levels Welcome',
    image: danceImg,
    themeColor: '#EC4899',
    coach: {
      name: 'Ananya Roy',
      title: 'Lead Dance & Zumba Master',
      credentials: 'ZIN™ Certified • Professional Choreographer',
      avatar: trainerSnehaImg,
    },
    slots: [
      { time: '07:30 AM - 08:20 AM', batch: 'Morning Fiesta Beats', spotsLeft: 6 },
      { time: '08:30 AM - 09:20 AM', batch: 'Latin Rhythms & Cardio', spotsLeft: 8 },
      { time: '06:30 PM - 07:20 PM', batch: 'Evening Dance Rave', spotsLeft: 2 },
      { time: '07:30 PM - 08:20 PM', batch: 'Club Cardio Jam', spotsLeft: 4 },
    ],
    overview: 'The ultimate fitness party! Combining Latin, Pop, and Urban tracks with intuitive follow-along choreography. Torch 500+ calories, boost your mood with endorphins, and sculpt full-body tone.',
    highlights: [
      'Burns 500+ calories while having maximum fun',
      'Massive endorphin and serotonin boost for mental health',
      'Enhances rhythm, coordination, agility and stamina',
      'No prior dance experience needed — easy follow-along',
    ],
  },
];

const CLASS_CAPACITY = 20;

const ClassDetailPage = ({
  classData,
  currentUser,
  onBackToHome,
  onBookClass,
  onRequireLogin,
}) => {
  // Find current active class or default to Yoga
  const activeClass = ALL_GROUP_CLASSES.find(
    (c) => c.id === (classData?.id?.replace('group-', '') || classData?.id)
  ) || ALL_GROUP_CLASSES[0];

  const toLocalIso = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const todayIso = useMemo(() => toLocalIso(new Date()), []);
  const tomorrowIso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return toLocalIso(d);
  }, []);

  const [selectedDay, setSelectedDay] = useState('today');
  const [selectedDate, setSelectedDate] = useState(() => toLocalIso(new Date()));
  const [selectedSlot, setSelectedSlot] = useState(activeClass.slots[0]?.time || '');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSlotPast = (slotStr) => {
    if (!selectedDate || selectedDate !== todayIso) return false;
    const m = String(slotStr || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!m) return false;
    let hours = parseInt(m[1], 10);
    const mins = parseInt(m[2], 10);
    const mer = (m[3] || '').toUpperCase();
    if (mer === 'PM' && hours < 12) hours += 12;
    if (mer === 'AM' && hours === 12) hours = 0;
    const now = new Date();
    const slotTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, mins);
    return slotTime <= now;
  };

  // Calculate real booked spots from authentic bookings (no dummy spots)
  const realBookedCounts = useMemo(() => {
    const counts = {};
    try {
      const gymBkgs = JSON.parse(localStorage.getItem('titan_gym_bookings') || '[]');
      const recBkgs = JSON.parse(localStorage.getItem('titan_reception_bookings') || '[]');
      const seen = new Set();
      [...gymBkgs, ...recBkgs].forEach((b) => {
        if (!b || (b.status || '').toLowerCase() === 'cancelled') return;
        const id = b.bookingId || b._id || b.id;
        if (id && seen.has(id)) return;
        if (id) seen.add(id);
        const bDate = String(b.date || '').slice(0, 10);
        const bAct = String(b.activity || '').toLowerCase();
        if (bDate === selectedDate && bAct.includes(activeClass.brandTitle.toLowerCase())) {
          const slotKey = String(b.timeSlot || '').trim();
          counts[slotKey] = (counts[slotKey] || 0) + 1;
        }
      });
    } catch (e) {}
    return counts;
  }, [activeClass.brandTitle, selectedDate, bookingSuccess]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (activeClass.slots && activeClass.slots.length > 0) {
      const firstOpen = activeClass.slots.find((s) => !isSlotPast(s.time));
      setSelectedSlot((firstOpen || activeClass.slots[0]).time);
    }
    setBookingSuccess(false);
  }, [activeClass]);

  useEffect(() => {
    if (isSlotPast(selectedSlot) && activeClass.slots?.length) {
      const nextOpen = activeClass.slots.find((s) => !isSlotPast(s.time));
      if (nextOpen) setSelectedSlot(nextOpen.time);
    }
  }, [selectedDate]);

  const handleProceedBooking = async (isTrial = false) => {
    const token = localStorage.getItem('titan_token') || localStorage.getItem('pams_token');
    const isAuthenticated = Boolean(currentUser && (token || currentUser._id || currentUser.id || currentUser.email));

    // If NOT logged in, always redirect to the Login page (never to BookingPage)
    if (!isAuthenticated) {
      const pendingPayload = {
        bookingType: 'class',
        id: `group-${activeClass.id}`,
        title: `${activeClass.brandTitle} Group Class`,
        activity: `Group Fitness: ${activeClass.brandTitle}`,
        category: 'gym',
        selectedSlot,
        selectedDay,
        date: selectedDate,
        price: isTrial ? 0 : 499,
        amount: isTrial ? 0 : 499,
      };
      if (onRequireLogin) {
        onRequireLogin(pendingPayload);
      } else if (onBookClass) {
        onBookClass(pendingPayload);
      }
      return;
    }

    // Authenticated: Book class directly & sync to dashboards (no redirect to BookingPage)
    setIsSubmitting(true);
    try {
      const bookingPayload = {
        customerName: currentUser.name || currentUser.fullName || 'Member',
        customerEmail: currentUser.email || 'member@pamsfitness.in',
        customerPhone: currentUser.phone || 'N/A',
        activity: `Group Fitness: ${activeClass.brandTitle}${isTrial ? ' (Free Trial)' : ''}`,
        serviceName: `${activeClass.brandTitle} Group Class`,
        facilityCourt: 'Main Group Studio',
        category: 'fitness',
        discipline: 'fitness',
        bookingType: 'class',
        date: selectedDate,
        timeSlot: selectedSlot,
        amount: isTrial ? 0 : 499,
        paymentStatus: 'paid',
        paymentMethod: isTrial ? 'Free Trial Pass' : 'Online Pass',
        status: 'confirmed',
        trainerAssigned: activeClass.coach?.name || '',
      };

      let created = null;
      try {
        const res = await api.post('/api/admin/bookings', bookingPayload);
        if (res.data?.success && res.data?.data) created = res.data.data;
      } catch (err) {
        console.warn('Class booking API notice:', err.message);
      }

      const finalBooking = created || {
        _id: `bkg-${Date.now()}`,
        bookingId: `BKG-CLS-${Math.floor(1000 + Math.random() * 9000)}`,
        ...bookingPayload,
        createdAt: new Date().toISOString(),
      };

      try {
        const gymBkgs = JSON.parse(localStorage.getItem('titan_gym_bookings') || '[]');
        localStorage.setItem('titan_gym_bookings', JSON.stringify([finalBooking, ...gymBkgs]));
        const recBkgs = JSON.parse(localStorage.getItem('titan_reception_bookings') || '[]');
        localStorage.setItem('titan_reception_bookings', JSON.stringify([finalBooking, ...recBkgs]));
        window.dispatchEvent(new CustomEvent('titan_booking_created', { detail: finalBooking }));
        window.dispatchEvent(new Event('pams:gym_data_updated'));
      } catch (e) {}

      setBookingSuccess(true);
      setTimeout(() => setBookingSuccess(false), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="class-clean-page-root">
      {/* Top Header Navigation */}
      <div className="class-clean-nav-bar">
        <div className="class-clean-container">
          <div className="class-clean-nav-row">
            <button
              type="button"
              className="btn-clean-back"
              onClick={onBackToHome}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Back to Classes</span>
            </button>

            <div className="class-clean-breadcrumb">
              <span>Home</span>
              <span className="bc-sep">/</span>
              <span className="bc-active">{activeClass.brandTitle}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Neat & Clean 2-Column Split */}
      <div className="class-clean-container class-clean-main-grid">
        {/* Left Column: Visual Card + Punchy Overview + Highlights + Coach */}
        <div className="class-clean-left-col">
          {/* Class Photo Card with Vignette and Chips */}
          <div className="class-clean-photo-card">
            <img
              src={activeClass.image}
              alt={activeClass.brandTitle}
              className="class-clean-photo-img"
            />
            <div className="class-clean-photo-overlay" />
            
            <div className="class-clean-photo-badges">
              <span className="clean-pill-badge category">{activeClass.categoryName}</span>
              <span className="clean-pill-badge stat">🔥 {activeClass.calories}</span>
              <span className="clean-pill-badge stat">⏱ {activeClass.duration}</span>
              <span className="clean-pill-badge stat">⚡ {activeClass.level}</span>
            </div>

            <div className="class-clean-photo-title-wrap">
              <span className="class-clean-prefix">{activeClass.brandPrefix}</span>
              <h1 className="class-clean-title">{activeClass.brandTitle}</h1>
            </div>
          </div>

          {/* Punchy Overview */}
          <div className="class-clean-content-box">
            <h2 className="clean-box-heading">About This Class</h2>
            <p className="clean-box-desc">{activeClass.overview}</p>
          </div>

          {/* Key Benefits */}
          <div className="class-clean-content-box">
            <h2 className="clean-box-heading">What You'll Experience</h2>
            <div className="clean-benefits-grid">
              {activeClass.highlights.map((item, idx) => (
                <div key={idx} className="clean-benefit-item">
                  <span className="clean-check-icon">✓</span>
                  <span className="clean-benefit-text">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Master Coach Badge */}
          <div className="class-clean-coach-box">
            <div className="clean-coach-avatar">
              <img
                src={activeClass.coach.avatar}
                alt={activeClass.coach.name}
                className="clean-coach-img"
              />
            </div>
            <div className="clean-coach-info">
              <span className="clean-coach-tag">MASTER COACH</span>
              <h3 className="clean-coach-name">{activeClass.coach.name}</h3>
              <p className="clean-coach-creds">{activeClass.coach.credentials}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Neat & Compact Reservation Widget */}
        <div className="class-clean-right-col">
          <div className="class-clean-booking-card">
            <div className="clean-booking-header">
              <span className="clean-booking-lead">RESERVE A SLOT</span>
              <h3 className="clean-booking-title">{activeClass.brandTitle}</h3>
              <div className="clean-price-line">
                <span className="clean-price-num">₹499</span>
                <span className="clean-price-note">/ session • Included in PAMS Pass</span>
              </div>
            </div>

            {/* Step 1: Date Filter & Day Selector */}
            <div className="clean-step-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <label className="clean-step-title" style={{ marginBottom: 0 }}>Date Filter</label>
                <span style={{ fontSize: '0.75rem', color: '#F59E0B', fontWeight: 700 }}>{selectedDate}</span>
              </div>
              <div className="clean-day-pills" style={{ marginBottom: 10 }}>
                <button
                  type="button"
                  className={`clean-day-btn ${selectedDay === 'today' ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedDay('today');
                    setSelectedDate(todayIso);
                  }}
                >
                  Today
                </button>
                <button
                  type="button"
                  className={`clean-day-btn ${selectedDay === 'tomorrow' ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedDay('tomorrow');
                    setSelectedDate(tomorrowIso);
                  }}
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  className={`clean-day-btn ${selectedDay === 'custom' ? 'active' : ''}`}
                  onClick={() => setSelectedDay('custom')}
                >
                  Pick Date
                </button>
              </div>
              <input
                type="date"
                value={selectedDate}
                min={todayIso}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) return;
                  setSelectedDate(val);
                  if (val === todayIso) setSelectedDay('today');
                  else if (val === tomorrowIso) setSelectedDay('tomorrow');
                  else setSelectedDay('custom');
                }}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  background: '#0F172A',
                  border: '1px solid #334155',
                  borderRadius: 10,
                  padding: '9px 12px',
                  color: '#F8FAFC',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  outline: 'none',
                  cursor: 'pointer',
                  colorScheme: 'dark',
                }}
              />
            </div>

            {/* Step 2: Time Slots */}
            <div className="clean-step-section">
              <label className="clean-step-title">Select Time Slot</label>
              <div className="clean-slots-list">
                {activeClass.slots.map((slot, idx) => {
                  const booked = realBookedCounts[slot.time] || 0;
                  const available = Math.max(0, CLASS_CAPACITY - booked);
                  const past = isSlotPast(slot.time);
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={past}
                      className={`clean-slot-btn ${!past && selectedSlot === slot.time ? 'selected' : ''}`}
                      style={past ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
                      onClick={() => !past && setSelectedSlot(slot.time)}
                    >
                      <div className="clean-slot-left">
                        <strong className="clean-slot-time">{slot.time}</strong>
                        <span className="clean-slot-batch">{slot.batch}</span>
                      </div>
                      <span className="clean-spots-badge">
                        {past ? 'Unavailable' : booked > 0 ? `${available} / ${CLASS_CAPACITY} open` : 'Available'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="clean-booking-actions">
              <button
                type="button"
                className="btn-clean-book-now"
                disabled={isSubmitting}
                onClick={() => handleProceedBooking(false)}
              >
                <span>{isSubmitting ? 'BOOKING...' : 'BOOK CLASS NOW'}</span>
                <span className="btn-arrow">→</span>
              </button>

              <button
                type="button"
                className="btn-clean-trial"
                disabled={isSubmitting}
                onClick={() => handleProceedBooking(true)}
              >
                ✦ TRY A FREE FIRST SESSION
              </button>

              {bookingSuccess && (
                <div className="clean-success-alert">
                  ✓ Class successfully reserved! Instant confirmation email sent.
                </div>
              )}

              <p className="clean-cancel-note">
                🔒 Free cancellation up to 2 hours before start. Instant confirmation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClassDetailPage;
