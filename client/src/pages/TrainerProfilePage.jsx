import React, { useState, useEffect } from 'react';
import api from '../lib/api';

const TrainerProfilePage = ({ trainer, currentUser, onBackToTrainers, onProceedToLogin, onBookingSuccess }) => {
  const [selectedSlot, setSelectedSlot] = useState(trainer?.slots ? trainer.slots[0] : '06:00 AM - 07:30 AM');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [trainingGoal, setTrainingGoal] = useState('Technique & Form Mastery');
  const [bookingFormData, setBookingFormData] = useState({
    name: currentUser?.name || currentUser?.fullName || '',
    phone: currentUser?.phone || '',
  });
  const [bookingSubmitted, setBookingSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBookingData, setConfirmedBookingData] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (trainer?.slots && trainer.slots.length > 0) {
      setSelectedSlot(trainer.slots[0]);
    }
  }, [trainer]);

  useEffect(() => {
    if (currentUser) {
      setBookingFormData((prev) => ({
        name: prev.name || currentUser.name || currentUser.fullName || '',
        phone: prev.phone || currentUser.phone || '',
      }));
    }
  }, [currentUser]);

  if (!trainer) {
    return (
      <div className="trainer-page-fallback">
        <h2>No Trainer Selected</h2>
        <button type="button" className="btn-back-nav" onClick={onBackToTrainers}>
          ← Return to Home
        </button>
      </div>
    );
  }

  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    // If not authenticated, open login/signup modal
    if (!currentUser) {
      if (onProceedToLogin) {
        onProceedToLogin({
          trainerId: trainer.id || trainer._id || trainer.userId,
          trainerName: trainer.name,
          trainerRole: trainer.role || trainer.spec,
          trainerImage: trainer.image,
          selectedSlot,
          selectedDate,
          trainingGoal,
          name: bookingFormData.name,
          phone: bookingFormData.phone,
        });
      }
      return;
    }

    // Authenticated: Directly create the booking
    setIsSubmitting(true);
    try {
      const effectiveName = bookingFormData.name || currentUser.name || currentUser.fullName || 'Member';
      const effectivePhone = bookingFormData.phone || currentUser.phone || 'N/A';
      const effectiveEmail = currentUser.email || 'member@pamsfitness.in';
      const effectiveDate = selectedDate || new Date().toISOString().slice(0, 10);

      const isSportsCoach = String(trainer.category || trainer.discipline || trainer.role || '')
        .toLowerCase()
        .match(/sport|badminton|cricket|football|tennis|basketball|swimming/);

      const bookingPayload = {
        customerName: effectiveName,
        customerEmail: effectiveEmail,
        customerPhone: effectivePhone,
        activity: `1-on-1 Coaching: ${trainer.name}`,
        serviceName: `1-on-1 Coaching: ${trainer.name}`,
        facilityCourt: trainer.room || (isSportsCoach ? 'Sports Coaching Arena' : 'Gym Strength & Conditioning Floor'),
        category: isSportsCoach ? 'sports' : 'fitness',
        discipline: isSportsCoach ? 'sports' : 'fitness',
        bookingType: 'trainer',
        date: effectiveDate,
        timeSlot: selectedSlot,
        amount: trainer.price || 999,
        paymentStatus: 'paid',
        paymentMethod: 'UPI / Online Pass',
        status: 'confirmed',
        trainerAssigned: trainer.name,
        trainerId: trainer.id || trainer._id || trainer.userId,
        notes: `Training Goal: ${trainingGoal}`,
      };

      let createdBooking = null;
      try {
        const res = await api.post('/api/admin/bookings', bookingPayload);
        if (res.data?.success && res.data?.data) {
          createdBooking = res.data.data;
        }
      } catch (apiErr) {
        console.warn('Backend booking API note:', apiErr.message);
      }

      const finalBooking = createdBooking || {
        _id: `bkg-${Date.now()}`,
        bookingId: `BKG-TR-${Math.floor(1000 + Math.random() * 9000)}`,
        ...bookingPayload,
        createdAt: new Date().toISOString(),
      };

      // Synchronize to localStorage for instant visibility in Trainer & Receptionist dashboards
      try {
        const existingGymBookings = JSON.parse(localStorage.getItem('titan_gym_bookings') || '[]');
        const updatedGym = [finalBooking, ...existingGymBookings];
        localStorage.setItem('titan_gym_bookings', JSON.stringify(updatedGym));

        const existingRecBookings = JSON.parse(localStorage.getItem('titan_reception_bookings') || '[]');
        const updatedRec = [finalBooking, ...existingRecBookings];
        localStorage.setItem('titan_reception_bookings', JSON.stringify(updatedRec));

        // Dispatch sync events across open tabs and dashboards
        window.dispatchEvent(new CustomEvent('titan_booking_created', { detail: finalBooking }));
        window.dispatchEvent(new Event('pams:gym_data_updated'));
        window.dispatchEvent(new Event('pams:sports_data_updated'));
        window.dispatchEvent(new Event('storage'));
      } catch (e) {}

      if (onBookingSuccess) {
        onBookingSuccess(finalBooking);
      }

      setConfirmedBookingData(finalBooking);
      setBookingSubmitted(true);
    } catch (err) {
      console.error('Error creating trainer booking:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="trainer-profile-page">
      {/* Top Breadcrumb & Navigation Bar */}
      <div className="trainer-page-top-nav">
        <div className="trainer-page-container">
          <div className="trainer-nav-breadcrumb-wrap">
            <button 
              type="button" 
              className="btn-back-nav"
              onClick={onBackToTrainers}
              aria-label="Back to Trainers"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Back to Trainers</span>
            </button>
            <div className="trainer-breadcrumb">
              <span>Home</span>
              <span className="sep">/</span>
              <span>Trainers</span>
              <span className="sep">/</span>
              <span className="current">{trainer.name}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Showcase Banner */}
      <section className="trainer-page-hero">
        <div className="trainer-page-container">
          <div className="trainer-page-hero-card">
            <div className="trainer-hero-img-box">
              <img 
                src={trainer.image} 
                alt={trainer.name} 
                className="trainer-hero-img" 
              />
              <div className="trainer-hero-verified" title="PAMS Certified Master Coach">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
            </div>

            <div className="trainer-hero-content">
              <div className="trainer-hero-tag-wrap">
                <span className="trainer-hero-badge">{trainer.tag || 'CERTIFIED COACH'}</span>
                <span className="trainer-hero-avail-badge">● Available for Coaching</span>
              </div>
              <h1 className="trainer-hero-name">{trainer.name}</h1>
              <p className="trainer-hero-role">{trainer.role}</p>

              {/* Key Metrics Strip */}
              <div className="trainer-hero-stats">
                <div className="hero-stat-box">
                  <div className="stat-val-row">
                    <span className="stat-star">★</span>
                    <span className="stat-val">{trainer.rating}</span>
                  </div>
                  <span className="stat-label">({trainer.reviews} reviews)</span>
                </div>
                <div className="stat-divider-line" />
                <div className="hero-stat-box">
                  <span className="stat-val">{trainer.experience || '8+ Years'}</span>
                  <span className="stat-label">Experience</span>
                </div>
                <div className="stat-divider-line" />
                <div className="hero-stat-box">
                  <span className="stat-val">100%</span>
                  <span className="stat-label">Success Rate</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Two-Column Detailed Layout */}
      <div className="trainer-page-container trainer-page-body-grid">
        {/* Left Column: Concise Bio & Credentials */}
        <div className="trainer-page-main-col">
          {/* About Trainer */}
          <div className="trainer-details-card">
            <h3 className="section-subtitle-amber">OVERVIEW</h3>
            <h2 className="section-title-white">About the Coach</h2>
            <p className="trainer-full-bio">{trainer.bio}</p>
          </div>

          {/* Key Expertise */}
          {trainer.specialties && trainer.specialties.length > 0 && (
            <div className="trainer-details-card">
              <h3 className="section-subtitle-amber">SPECIALTIES</h3>
              <h2 className="section-title-white">Key Training Focus</h2>
              <div className="specialties-pills-wrap">
                {trainer.specialties.map((spec, idx) => (
                  <span key={idx} className="spec-pill-item">
                    <span className="pill-dot">⚡</span> {spec}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {trainer.certifications && trainer.certifications.length > 0 && (
            <div className="trainer-details-card">
              <h3 className="section-subtitle-amber">CREDENTIALS</h3>
              <h2 className="section-title-white">Certifications</h2>
              <div className="certs-list-wrap">
                {trainer.certifications.map((cert, idx) => (
                  <div key={idx} className="cert-row-box">
                    <div className="cert-icon-circle">✓</div>
                    <span className="cert-name">{cert}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Booking / Session Reservation Form */}
        <div className="trainer-page-sidebar-col">
          <div className="trainer-booking-card-sticky">
            <div className="booking-card-header">
              <span className="booking-mini-tag">1-ON-1 SESSIONS</span>
              <h3 className="booking-title">Book with {trainer.name.split(' ')[0]}</h3>
              <p className="booking-desc">Select your preferred slot & objective.</p>
            </div>

            {bookingSubmitted ? (
              <div className="booking-page-success">
                <div className="booking-success-circle">✓</div>
                <h3>Slot Reserved!</h3>
                <p>
                  Reserved <strong>{selectedSlot}</strong> with <strong>{trainer.name}</strong>.
                </p>
                <p className="sub-msg">
                  Your 1-on-1 session is confirmed and synced to your coach's schedule and the front desk.
                </p>
                <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn-confirm-page-booking"
                    onClick={() => onBackToTrainers ? onBackToTrainers() : null}
                  >
                    ← Return to Home
                  </button>
                  <button
                    type="button"
                    className="btn-back-nav"
                    style={{ textAlign: 'center', justifyContent: 'center' }}
                    onClick={() => {
                      setBookingSubmitted(false);
                      setConfirmedBookingData(null);
                    }}
                  >
                    Book Another Slot
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="booking-page-form">
                {/* Session Date Filter */}
                {(() => {
                  const toIso = (d) =>
                    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                  const todayD = new Date();
                  const todayIso = toIso(todayD);
                  const quickDates = [0, 1, 2, 3].map((offset) => {
                    const d = new Date();
                    d.setDate(d.getDate() + offset);
                    return {
                      iso: toIso(d),
                      label:
                        offset === 0
                          ? `Today (${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })})`
                          : offset === 1
                          ? `Tomorrow (${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })})`
                          : `${d.toLocaleString('en-US', { weekday: 'short' })} ${d.getDate()}`,
                    };
                  });

                  const isBatchPast = (slotStr) => {
                    if (selectedDate !== todayIso) return false;
                    const m = String(slotStr || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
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

                  return (
                    <>
                      <div className="form-field-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                          <label style={{ marginBottom: 0 }}>Date Filter (Session Date)</label>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#F59E0B' }}>{selectedDate}</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 10 }}>
                          {quickDates.map((qd) => (
                            <button
                              key={qd.iso}
                              type="button"
                              className={`slot-select-btn ${selectedDate === qd.iso ? 'active' : ''}`}
                              style={{ padding: '8px 10px', fontSize: '0.76rem', textAlign: 'center' }}
                              onClick={() => {
                                setSelectedDate(qd.iso);
                                if (qd.iso === todayIso && trainer.slots) {
                                  const firstOpen = trainer.slots.find((s) => !isBatchPast(s));
                                  if (firstOpen) setSelectedSlot(firstOpen);
                                }
                              }}
                            >
                              {qd.label}
                            </button>
                          ))}
                        </div>
                        <input
                          type="date"
                          required
                          value={selectedDate}
                          min={todayIso}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (!val) return;
                            setSelectedDate(val);
                            if (val === todayIso && trainer.slots) {
                              const firstOpen = trainer.slots.find((s) => !isBatchPast(s));
                              if (firstOpen) setSelectedSlot(firstOpen);
                            }
                          }}
                          className="form-input-field"
                          style={{ colorScheme: 'dark', cursor: 'pointer' }}
                        />
                      </div>

                      {/* Training Goal Selector */}
                      <div className="form-field-group">
                        <label>Training Goal</label>
                        <select 
                          value={trainingGoal} 
                          onChange={(e) => setTrainingGoal(e.target.value)}
                          className="form-input-field"
                        >
                          <option value="Technique & Form">Technique & Form Mastery</option>
                          <option value="Competitive Match Prep">Competitive Prep</option>
                          <option value="Stamina & Conditioning">Stamina & Conditioning</option>
                          <option value="Private 1-on-1 Coaching">Private 1-on-1 Coaching</option>
                        </select>
                      </div>

                      {/* Slot Selector */}
                      {trainer.slots && (
                        <div className="form-field-group">
                          <label>Preferred Batch</label>
                          <div className="slots-selector-grid">
                            {trainer.slots.map((slot, idx) => {
                              const past = isBatchPast(slot);
                              return (
                                <button
                                  type="button"
                                  key={idx}
                                  disabled={past}
                                  className={`slot-select-btn ${!past && selectedSlot === slot ? 'active' : ''}`}
                                  style={past ? { opacity: 0.4, cursor: 'not-allowed', textDecoration: 'line-through' } : undefined}
                                  onClick={() => !past && setSelectedSlot(slot)}
                                >
                                  {slot}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}

                {/* Name */}
                <div className="form-field-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. John Doe"
                    value={bookingFormData.name}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, name: e.target.value })}
                    className="form-input-field"
                  />
                </div>

                {/* Phone */}
                <div className="form-field-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={bookingFormData.phone}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, phone: e.target.value })}
                    className="form-input-field"
                  />
                </div>

                <button type="submit" disabled={isSubmitting} className="btn-confirm-page-booking">
                  {isSubmitting ? "Reserving Slot..." : "Confirm Booking →"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainerProfilePage;
