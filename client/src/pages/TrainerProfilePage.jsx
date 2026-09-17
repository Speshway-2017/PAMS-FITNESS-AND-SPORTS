import React, { useState, useEffect } from 'react';

const TrainerProfilePage = ({ trainer, allTrainers, onBackToTrainers, onSelectOtherTrainer }) => {
  const [selectedSlot, setSelectedSlot] = useState(trainer?.slots ? trainer.slots[0] : '06:00 AM - 07:30 AM');
  const [trainingGoal, setTrainingGoal] = useState('Technique & Form');
  const [bookingFormData, setBookingFormData] = useState({
    name: '',
    email: '',
    phone: '',
    notes: '',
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
    setBookingSubmitted(true);
    setTimeout(() => {
      setBookingSubmitted(false);
      setBookingFormData({ name: '', email: '', phone: '', notes: '' });
    }, 3500);
  };

  const otherTrainers = (allTrainers || []).filter((t) => t.id !== trainer.id);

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
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              Back to Trainers
            </button>
            <div className="trainer-breadcrumb">
              <span>Home</span>
              <span className="sep">/</span>
              <span>Trainers & Coaches</span>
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
              <div className="trainer-hero-verified">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
            </div>

            <div className="trainer-hero-content">
              <div className="trainer-hero-tag-wrap">
                <span className="trainer-hero-badge">{trainer.tag || 'CERTIFIED COACH'}</span>
                <span className="trainer-hero-avail-badge">● Available For Private Coaching</span>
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
                  <span className="stat-label">({trainer.reviews} verified reviews)</span>
                </div>
                <div className="stat-divider-line" />
                <div className="hero-stat-box">
                  <span className="stat-val">{trainer.experience || '8+ Years'}</span>
                  <span className="stat-label">Coaching Experience</span>
                </div>
                <div className="stat-divider-line" />
                <div className="hero-stat-box">
                  <span className="stat-val">100%</span>
                  <span className="stat-label">Goal Completion</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Two-Column Detailed Layout */}
      <div className="trainer-page-container trainer-page-body-grid">
        {/* Left Column: Bio, Specializations, Certifications, Track Record */}
        <div className="trainer-page-main-col">
          {/* Biography */}
          <div className="trainer-details-card">
            <h3 className="section-subtitle-red">COACH PROFILE</h3>
            <h2 className="section-title-white">About {trainer.name}</h2>
            <p className="trainer-full-bio">{trainer.bio}</p>
            <p className="trainer-bio-sub">
              Passionate about pushing athletes and fitness enthusiasts beyond their perceived limits. Every session is structured around science-backed training methodologies, biomechanical efficiency, and tailored individual feedback.
            </p>
          </div>

          {/* Key Specializations */}
          {trainer.specialties && (
            <div className="trainer-details-card">
              <h3 className="section-subtitle-red">EXPERTISE</h3>
              <h2 className="section-title-white">Key Training Focus Areas</h2>
              <div className="specialties-cards-grid">
                {trainer.specialties.map((spec, idx) => (
                  <div key={idx} className="spec-item-box">
                    <div className="spec-icon-badge">⚡</div>
                    <div className="spec-text">
                      <h4>{spec}</h4>
                      <p>Structured drills, tactical adjustments, and biomechanical precision.</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications & Accreditations */}
          {trainer.certifications && (
            <div className="trainer-details-card">
              <h3 className="section-subtitle-red">CREDENTIALS</h3>
              <h2 className="section-title-white">Certifications & Accreditations</h2>
              <div className="certs-list-wrap">
                {trainer.certifications.map((cert, idx) => (
                  <div key={idx} className="cert-row-box">
                    <div className="cert-icon-circle">✓</div>
                    <div className="cert-info">
                      <span className="cert-name">{cert}</span>
                      <span className="cert-auth">Recognized Professional Accreditation</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Testimonial Highlights */}
          <div className="trainer-details-card">
            <h3 className="section-subtitle-red">MEMBER FEEDBACK</h3>
            <h2 className="section-title-white">What Athletes & Clients Say</h2>
            <div className="testimonials-mini-grid">
              <div className="testi-mini-card">
                <div className="testi-stars">★★★★★</div>
                <p>"{trainer.name} transformed my athletic game within 6 weeks. The attention to footwork and form is unmatched!"</p>
                <span className="testi-author">— Vikram K., PAMS Member</span>
              </div>
              <div className="testi-mini-card">
                <div className="testi-stars">★★★★★</div>
                <p>"Best coaching experience at PAMS Fitness & Sports. Highly motivating, patient, and results-driven."</p>
                <span className="testi-author">— Ananya M., Competitive Athlete</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Booking / Session Reservation Form */}
        <div className="trainer-page-sidebar-col">
          <div className="trainer-booking-card-sticky">
            <div className="booking-card-header">
              <span className="booking-mini-tag">1-ON-1 / GROUP SESSIONS</span>
              <h3 className="booking-title">Book Session with {trainer.name.split(' ')[0]}</h3>
              <p className="booking-desc">Reserve your personalized coaching slot today.</p>
            </div>

            {bookingSubmitted ? (
              <div className="booking-page-success">
                <div className="booking-success-circle">✓</div>
                <h3>Reservation Requested!</h3>
                <p>
                  We have reserved your slot for <strong>{selectedSlot}</strong> with <strong>{trainer.name}</strong>.
                </p>
                <p className="sub-msg">Our front desk coordinator will contact you shortly to confirm your booking pass.</p>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="booking-page-form">
                {/* Training Goal Selector */}
                <div className="form-field-group">
                  <label>Training Objective</label>
                  <select 
                    value={trainingGoal} 
                    onChange={(e) => setTrainingGoal(e.target.value)}
                    className="form-input-field"
                  >
                    <option value="Technique & Form">Technique & Form Mastery</option>
                    <option value="Competitive Match Prep">Competitive Match Preparation</option>
                    <option value="Stamina & Conditioning">Stamina & Conditioning</option>
                    <option value="Agility & Speed">Agility & First-Step Quickness</option>
                    <option value="Private 1-on-1 Coaching">Private 1-on-1 Coaching</option>
                  </select>
                </div>

                {/* Slot Selector */}
                {trainer.slots && (
                  <div className="form-field-group">
                    <label>Preferred Batch Timing</label>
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
                  <label>Your Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. John Doe"
                    value={bookingFormData.name}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, name: e.target.value })}
                    className="form-input-field"
                  />
                </div>

                {/* Email */}
                <div className="form-field-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="john@example.com"
                    value={bookingFormData.email}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, email: e.target.value })}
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
                  Confirm Session Booking <span className="arrow-icon">→</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Explore Other Coaches Section */}
      {otherTrainers.length > 0 && (
        <section className="other-coaches-section">
          <div className="trainer-page-container">
            <h3 className="section-subtitle-red">PAMS TEAM</h3>
            <h2 className="section-title-white">Meet Other Coaches & Trainers</h2>
            <div className="other-coaches-grid">
              {otherTrainers.slice(0, 3).map((other) => (
                <div key={other.id} className="other-coach-card">
                  <div className="other-coach-img-box">
                    <img src={other.image} alt={other.name} className="other-coach-img" />
                    <div className="other-coach-tag">{other.category.toUpperCase()}</div>
                  </div>
                  <div className="other-coach-info">
                    <h4>{other.name}</h4>
                    <p>{other.role}</p>
                    <div className="other-coach-rating">
                      <span>★ {other.rating}</span>
                      <span className="rev-cnt">({other.reviews} reviews)</span>
                    </div>
                    <button
                      type="button"
                      className="btn-view-other-coach"
                      onClick={() => onSelectOtherTrainer(other)}
                    >
                      View Profile →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default TrainerProfilePage;
