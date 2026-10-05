import React from 'react';
import proTrainingImg from '../assets/pams_pro_training.jpg';

const PRO_PASS = {
  brandPrefix: 'pams pass',
  tierName: 'PRO',
  tierColor: '#F59E0B',
  startingPrice: '890',
  image: proTrainingImg,
  benefits: [
    'Unlimited access to all PRO gym workout floors',
    'Advanced strength, hypertrophy & functional equipment',
    '1 Free 1-on-1 Master Trainer fitness assessment',
    'Smart workout telemetry & performance tracking on app',
    'Full locker room, shower & steam amenities access',
  ],
  priceNote: '*Effective monthly pricing including extension & multi-month options',
};

const PRO_PILLARS = [
  {
    icon: <i className="fa-solid fa-bolt anim-icon-glow" style={{ color: '#F59E0B' }}></i>,
    title: 'Advanced Training Protocols',
    desc: 'Velocity-based training, post-activation potentiation (PAP), and explosive rate of force development conditioning.',
  },
  {
    icon: <i className="fa-solid fa-chart-line anim-icon-float" style={{ color: '#10B981' }}></i>,
    title: 'Biometric Performance Tracking',
    desc: 'Real-time telemetry, jump flight mats, VO2 max endurance testing, and algorithmic recovery readiness tracking.',
  },
  {
    icon: <i className="fa-solid fa-user-ninja anim-icon-pulse" style={{ color: '#8B5CF6' }}></i>,
    title: 'Professional Sports Coaches',
    desc: 'Led by certified Strength & Conditioning Specialists (CSCS) and biomechanics performance coaches.',
  },
  {
    icon: <i className="fa-solid fa-calendar-check anim-icon-bounce" style={{ color: '#0284C7' }}></i>,
    title: 'Structured Periodization Plans',
    desc: '12-week progressive mesocycles engineered for continuous strength peaks, muscle hypertrophy, and speed endurance.',
  },
  {
    icon: <i className="fa-solid fa-medal anim-icon-sparkle" style={{ color: '#EC4899' }}></i>,
    title: 'Sport-Specific Conditioning',
    desc: 'Tailored athletic movement prep for court speed in badminton & basketball, swimming stamina, and sprint acceleration.',
  },
  {
    icon: <i className="fa-solid fa-shield-halved anim-icon-pulse" style={{ color: '#FF3278' }}></i>,
    title: 'Injury Prevention & Prehab',
    desc: 'Joint mobility checkpoints, dynamic rotator cuff and ACL resilience protocols, and active athletic recovery sessions.',
  },
];

const PamsProSection = ({ onScrollToPricing }) => {
  const scrollToPricing = () => {
    if (onScrollToPricing) {
      onScrollToPricing();
    } else {
      const el = document.getElementById('pro-pricing');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="pams-section pams-pro-section" id="pams-pro" aria-label="PAMS Pro Section">
      <div className="pams-section-container">
        {/* Split Screen Card (Matching PAMS PASS ELITE format) */}
        <div className="hero-split-screen-card pro-split-card">
          {/* Left Column: Pass Info & Benefits */}
          <div className="hero-left-pass-col">
            <div className="hero-pass-title-group">
              <span className="pass-prefix-text">{PRO_PASS.brandPrefix}</span>
              <span className="pass-tier-text pro-tier-text">
                {PRO_PASS.tierName}
              </span>
            </div>

            {/* Clean Checkmark Bullet Benefits */}
            <ul className="hero-pass-benefits-list">
              {PRO_PASS.benefits.map((benefit, idx) => (
                <li key={idx} className="pass-benefit-item">
                  <div className="benefit-check-icon">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <span className="benefit-text">{benefit}</span>
                </li>
              ))}
            </ul>

            {/* Starting Price Line */}
            <div className="hero-price-line">
              <span className="price-label">Starting at</span>
              <span className="price-amount">₹{PRO_PASS.startingPrice}</span>
              <span className="price-period">/ month*</span>
            </div>

            {/* Action Buttons Row */}
            <div className="hero-action-buttons-row">
              <button
                type="button"
                className="btn-try-free"
                onClick={scrollToPricing}
              >
                TRY FOR FREE
              </button>
              <button
                type="button"
                className="btn-buy-now"
                onClick={scrollToPricing}
              >
                BUY NOW
              </button>
            </div>

            {/* Asterisk Disclaimer Note */}
            <p className="hero-disclaimer-note">
              {PRO_PASS.priceNote}
            </p>
          </div>

          {/* Right Column: Premium Photographic Banner */}
          <div className="hero-right-promo-col">
            <div className="hero-promo-banner-wrapper">
              <img
                src={PRO_PASS.image}
                alt="PAMS Pass Pro Experience"
                className="hero-promo-img"
              />
              <div className="promo-overlay-gradient" />
            </div>
          </div>
        </div>

        {/* Pro 6 Pillars Grid */}
        <div className="pro-pillars-grid">
          {PRO_PILLARS.map((pillar, i) => (
            <div key={i} className="pro-pillar-card">
              <div className="pillar-icon-wrap">{pillar.icon}</div>
              <h4 className="pillar-title">{pillar.title}</h4>
              <p className="pillar-desc">{pillar.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PamsProSection;
