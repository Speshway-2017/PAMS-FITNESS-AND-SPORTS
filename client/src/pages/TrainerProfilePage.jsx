import React, { useState, useEffect } from 'react';

const TrainerProfilePage = ({ trainer, onBackToTrainers, onProceedToLogin }) => {
  const [selectedSlot, setSelectedSlot] = useState(trainer?.slots ? trainer.slots[0] : '06:00 AM - 07:30 AM');
  const [trainingGoal, setTrainingGoal] = useState('Technique & Form');
  const [bookingFormData, setBookingFormData] = useState({
    name: '',
    phone: '',
  });
  const [bookingSubmitted, setBookingSubmitted] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (trainer?.slots && trainer.slots.length > 0) {
      setSelectedSlot(trainer.slots[0]);
    }
  }, [trainer]);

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

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (onProceedToLogin) {
      onProceedToLogin({
        trainerId: trainer.id,
        trainerName: trainer.name,
        trainerRole: trainer.role,
        trainerImage: trainer.image,
        selectedSlot,
        trainingGoal,
        name: bookingFormData.name,
        phone: bookingFormData.phone,
      });
    } else {
      setBookingSubmitted(true);
      setTimeout(() => {
        setBookingSubmitted(false);
        setBookingFormData({ name: '', phone: '' });
      }, 3500);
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
                <p className="sub-msg">Our front desk will contact you to confirm.</p>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="booking-page-form">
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
                      {trainer.slots.map((slot, idx) => (
                        <button
                          type="button"
                          key={idx}
                          className={`slot-select-btn ${selectedSlot === slot ? 'active' : ''}`}
                          onClick={() => setSelectedSlot(slot)}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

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

                <button type="submit" className="btn-confirm-page-booking">
                  Confirm Booking →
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
