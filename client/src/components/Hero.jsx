import React from 'react';
import eliteGymHeroImg from '../assets/pams_elite_gym_hero.jpg';

const ELITE_PASS = {
  brandPrefix: 'pams pass',
  tierName: 'ELITE',
  tierColor: '#F59E0B',
  startingPrice: '1,162',
  image: eliteGymHeroImg,
  benefits: [
    'Unlimited access to at-centre group classes',
    'All ELITE & PRO gyms and sports arenas',
    'At-home live workouts & digital coaching plans',
    '1-on-1 Trainer guidance & InBody composition scans',
    'Olympic swimming pool & tournament badminton courts',
  ],
  priceNote: '*Effective monthly pricing including extension & multi-month options',
};

const Hero = ({ onOpenJoin, onExplorePrograms, onScrollToPricing }) => {
  const scrollToPricingSection = () => {
    if (onScrollToPricing) {
      onScrollToPricing();
    } else {
      const el = document.getElementById('pass-pricing');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleBuyNow = () => {
    scrollToPricingSection();
  };

  const handleTryFree = () => {
    scrollToPricingSection();
  };

  return (
    <section className="pams-main-hero-banner" id="home">
      <div className="hero-screen-container">
        {/* Clean, Premium Split Screen Card (100% Dedicated to PAMS PASS ELITE) */}
        <div className="hero-split-screen-card">
          {/* Left Column: Pass Info & Benefits */}
          <div className="hero-left-pass-col">
            {/* Tier Title */}
            <div className="hero-pass-title-group">
              <span className="pass-prefix-text">{ELITE_PASS.brandPrefix}</span>
              <span className="pass-tier-text" style={{ color: ELITE_PASS.tierColor }}>
                {ELITE_PASS.tierName}
              </span>
            </div>

            {/* Clean Checkmark Bullet Benefits */}
            <ul className="hero-pass-benefits-list">
              {ELITE_PASS.benefits.map((benefit, idx) => (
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
              <span className="price-amount">₹{ELITE_PASS.startingPrice}</span>
              <span className="price-period">/ month*</span>
            </div>

            {/* Action Buttons Row */}
            <div className="hero-action-buttons-row">
              <button
                type="button"
                className="btn-try-free"
                onClick={handleTryFree}
              >
                TRY FOR FREE
              </button>
              <button
                type="button"
                className="btn-buy-now"
                onClick={handleBuyNow}
              >
                BUY NOW
              </button>
            </div>

            {/* Asterisk Disclaimer Note */}
            <p className="hero-disclaimer-note">
              {ELITE_PASS.priceNote}
            </p>
          </div>

          {/* Right Column: Clean, Premium Photographic Banner */}
          <div className="hero-right-promo-col">
            <div className="hero-promo-banner-wrapper">
              <img
                src={ELITE_PASS.image}
                alt="PAMS Pass Elite Experience"
                className="hero-promo-img"
              />
              <div className="promo-overlay-gradient" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
