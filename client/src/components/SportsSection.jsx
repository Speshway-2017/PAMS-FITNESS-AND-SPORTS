import React, { useState } from 'react';
import basketballImg from '../assets/basketball_action.jpg';
import badmintonImg from '../assets/badminton_smash_exact.jpg';
import swimmingImg from '../assets/swimming_action.jpg';
import footballImg from '../assets/football_slide_exact.jpg';
import cricketImg from '../assets/cricket_action.jpg';
import pickleballImg from '../assets/pickleball_action.jpg';

const SPORTS_ACADEMY_DATA = [
  {
    id: 'basketball',
    name: 'BASKETBALL',
    tagline: 'Train. Compete. Improve.',
    description: 'FIBA regulation hardwood indoor court with electronic scoreboards, shooting mechanics clinics, competitive 3v3 / 5v5 leagues, and youth development programs.',
    image: basketballImg,
    badge: 'FIBA Hardwood Court',
    trainingInfo: 'Daily Skill Batches • Shooting & Defense • Coach Arjun Rao (FIBA)',
    specs: ['2 Regulation Courts', 'Hardwood Cushioning', 'Electronic Scoreboards', 'Tournament Lighting'],
    pricePerHour: 800,
  },
  {
    id: 'badminton',
    name: 'BADMINTON',
    tagline: 'Build speed, precision and consistency.',
    description: 'BWF certified wooden synthetic courts engineered with glare-free LED pro lighting, multi-shuttle footwork agility drills, and deceptive tactical coaching.',
    image: badmintonImg,
    badge: 'BWF Certified Arena',
    trainingInfo: 'Beginner to Pro Academy • BWF Level 2 Coach Priya Sen',
    specs: ['6 Synthetic Courts', 'Anti-Glare Arena Lights', 'Racquet & Gear Hub', 'Multi-Shuttle Drills'],
    pricePerHour: 500,
  },
  {
    id: 'swimming',
    name: 'SWIMMING',
    tagline: 'Train your technique. Build endurance.',
    description: 'Olympic 50m temperature-controlled 8-lane aquatic facility with underwater camera stroke analysis, master endurance conditioning, and beginner water confidence coaching.',
    image: swimmingImg,
    badge: 'Olympic 50m Pool',
    trainingInfo: 'Technique, Stamina & Squads • FINA Coach Ryan D\'Souza',
    specs: ['50m 8-Lane Pool', 'Temperature Controlled', 'Lifeguards on Duty', 'Ozone Water Purified'],
    pricePerHour: 400,
  },
  {
    id: 'football',
    name: 'FOOTBALL TURF',
    tagline: 'Speed, teamwork and passion on the pitch.',
    description: 'FIFA standard 7-a-side artificial turf with shock-absorbing infill, professional perimeter netting, and evening floodlit leagues.',
    image: footballImg,
    badge: 'FIFA Grade 7-a-side',
    trainingInfo: 'Youth Academy & Weekend Leagues • Coach Marco',
    specs: ['2 Full Size Turfs', 'LED Floodlights', 'Bibs & Balls Provided', 'Locker Rooms'],
    pricePerHour: 1200,
  },
  {
    id: 'cricket',
    name: 'BOX CRICKET & NETS',
    tagline: 'Unleash your drive and master the crease.',
    description: 'Automated bowling machine net lanes with speed controls and high-walled floodlit box cricket arena for competitive matches.',
    image: cricketImg,
    badge: 'Pro Bowling Nets',
    trainingInfo: 'Batting Mechanics & Fast Bowling Camps • Coach Vikram',
    specs: ['4 Bowling Lanes', 'Programmable Speeds', 'Box Arena', 'Tournament Pitch'],
    pricePerHour: 1500,
  },
  {
    id: 'pickleball',
    name: 'PICKLEBALL',
    tagline: 'Fast-paced, addictive and athletic.',
    description: 'Ultra-responsive cushioned indoor pickleball courts with tournament-grade non-slip surface and open social match play.',
    image: pickleballImg,
    badge: 'Pro Pickleball Court',
    trainingInfo: 'Social Mixers & Skill Clinics • Coach Tina',
    specs: ['3 Indoor Courts', 'Paddles Provided', 'Weekly Tournaments', 'All Skill Levels'],
    pricePerHour: 600,
  },
];

const SportsSection = ({ onBookSport }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const handleBook = (sport) => {
    if (onBookSport) {
      onBookSport({
        id: sport.id,
        name: sport.name,
        title: `${sport.name} Court & Academy`,
        activity: `Sports: ${sport.name}`,
        category: 'sports',
        pricePerHour: sport.pricePerHour,
        image: sport.image,
      });
    }
  };

  const displayedSports = selectedCategory === 'spotlight'
    ? SPORTS_ACADEMY_DATA.slice(0, 3)
    : SPORTS_ACADEMY_DATA;

  return (
    <section className="pams-section sports-academy-section" id="sports">
      <div className="pams-section-container">
        {/* Section Header */}
        <div className="pams-section-header">
          <div className="header-badge-wrap">
            <span className="pams-badge-pill">SPORTS ACADEMY & ARENAS</span>
          </div>
          <h2 className="pams-section-title">
            PRO SPORTS <span className="title-highlight">ARENAS & ACADEMY</span>
          </h2>
          <p className="pams-section-subtitle">
            Train in tournament-certified sports facilities under former national athletes and master coaches.
          </p>

          <div className="sports-filter-pills">
            <button
              type="button"
              className={`filter-pill-btn ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              All Arenas ({SPORTS_ACADEMY_DATA.length})
            </button>
            <button
              type="button"
              className={`filter-pill-btn ${selectedCategory === 'spotlight' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('spotlight')}
            >
              ⭐ Spotlight Academies (Basketball, Badminton, Swimming)
            </button>
          </div>
        </div>

        {/* Featured Big Sports Cards Grid */}
        <div className="sports-academy-cards-grid">
          {displayedSports.map((sport) => (
            <div key={sport.id} className="sport-academy-card">
              <div className="sport-card-visual-header">
                <img
                  src={sport.image}
                  alt={sport.name}
                  className="sport-card-hero-img"
                  loading="lazy"
                />
                <div className="sport-visual-overlay" />
                <span className="sport-cert-badge">{sport.badge}</span>
                <span className="sport-pricing-tag">From ₹{sport.pricePerHour}/hr</span>
              </div>

              <div className="sport-card-main-content">
                <div className="sport-identity-block">
                  <h3 className="sport-title-name">{sport.name}</h3>
                  <p className="sport-tagline-quote">"{sport.tagline}"</p>
                </div>

                <p className="sport-description-text">{sport.description}</p>

                {/* Training Information Bar */}
                <div className="sport-training-info-box">
                  <div className="info-icon">👨‍🏫</div>
                  <div className="info-content">
                    <span className="info-label">Academy & Coaching:</span>
                    <strong className="info-text">{sport.trainingInfo}</strong>
                  </div>
                </div>

                {/* Specifications Checklist */}
                <div className="sport-specs-matrix">
                  {sport.specs.map((spec, i) => (
                    <span key={i} className="spec-chip">
                      <span className="check-dot">✓</span> {spec}
                    </span>
                  ))}
                </div>

                {/* CTA Button */}
                <div className="sport-card-cta-row">
                  <button
                    type="button"
                    className="btn-sport-book-court"
                    onClick={() => handleBook(sport)}
                  >
                    <span>Book Court & Training</span>
                    <span className="btn-arrow">→</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SportsSection;
