import React from 'react';
import trainerRohitImg from '../assets/trainer_rohit_exact.jpg';
import trainerSnehaImg from '../assets/trainer_sneha_exact.jpg';
import coachShuttleImg from '../assets/coach_shuttle.jpg';

const TESTIMONIALS_DATA = [
  {
    id: 'test-1',
    name: 'Vikramaditya Roy',
    role: 'Corporate VP & Marathon Runner',
    location: 'Hitech City Arena',
    tier: 'PAMS Elite Member',
    rating: 5,
    quote:
      'The facilities at PAMS are unmatched in the city. The recovery cold plunge and private coaching took 15 minutes off my half-marathon timing. Truly an international standard platform.',
    avatar: '👨‍💼',
    achievement: '15 Mins Off Marathon PR',
  },
  {
    id: 'test-2',
    name: 'Pooja Kashyap',
    role: 'State Level Badminton Player',
    location: 'Gachibowli Sports Hub',
    tier: 'PAMS Pro Member',
    rating: 5,
    quote:
      'The BWF standard synthetic courts and multi-shuttle coaching by Priya Ma’am have sharpened my smash power and footwork immensely. The arena lighting is crystal clear with zero glare.',
    avatar: '👩‍🦰',
    achievement: 'Tournament Gold Medalist',
  },
  {
    id: 'test-3',
    name: 'Karthik Raman',
    role: 'Tech Lead & Powerlifter',
    location: 'Jubilee Hills Elite Club',
    tier: 'PAMS Pro Member',
    rating: 5,
    quote:
      'From calibrated Olympic barbells to heavy dumbbells up to 60kg and dedicated deadlift platforms — PAMS is heaven for anyone serious about hypertrophy and raw strength.',
    avatar: '👨‍💻',
    achievement: '+45kg Deadlift Increase',
  },
];

const TestimonialsSection = () => {
  return (
    <section className="pams-section testimonials-showcase-section" id="testimonials">
      <div className="pams-section-container">
        {/* Section Header */}
        <div className="pams-section-header">
          <div className="header-badge-wrap">
            <span className="pams-badge-pill">COMMUNITY & ATHLETE VOICES</span>
          </div>
          <h2 className="pams-section-title">
            LOVED BY <span className="title-highlight">25,000+ ATHLETES</span>
          </h2>
          <p className="pams-section-subtitle">
            Hear from members who transformed their health, broke personal records, and found their athletic community at PAMS.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="testimonials-cards-grid">
          {TESTIMONIALS_DATA.map((item) => (
            <div key={item.id} className="testimonial-modern-card">
              <div className="testimonial-card-top">
                <div className="testimonial-avatar-wrap">
                  <span className="avatar-emoji">{item.avatar}</span>
                </div>
                <div className="testimonial-author-meta">
                  <h4 className="author-name">{item.name}</h4>
                  <p className="author-role">{item.role}</p>
                  <span className="author-loc">
                    <i className="fa-solid fa-location-dot anim-icon-pulse" style={{ color: '#FF3278', marginRight: 5 }}></i>
                    {item.location}
                  </span>
                </div>
                <span className="testimonial-tier-badge">{item.tier}</span>
              </div>

              <div className="testimonial-stars-row">
                {[...Array(item.rating)].map((_, i) => (
                  <span key={i} className="star-icon anim-icon-sparkle" style={{ animationDelay: `${i * 0.15}s` }}>
                    <i className="fa-solid fa-star" style={{ color: '#F59E0B' }}></i>
                  </span>
                ))}
              </div>

              <blockquote className="testimonial-text">
                "{item.quote}"
              </blockquote>

              <div className="testimonial-achievement-pill">
                <span className="trophy-icon anim-icon-float">
                  <i className="fa-solid fa-trophy" style={{ color: '#F59E0B', marginRight: 6 }}></i>
                </span>
                <span>{item.achievement}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
