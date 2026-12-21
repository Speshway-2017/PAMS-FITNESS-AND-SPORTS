import React, { useEffect } from 'react';
import proTrainingImg from '../assets/pams_pro_training.jpg';
import PamsProTelemetryBento from '../components/PamsProTelemetryBento';
import PamsProPricingSection, { PRO_PLANS } from '../components/PamsProPricingSection';
import PamsPassComparisonSection from '../components/PamsPassComparisonSection';
import PamsTrainersLineupSection from '../components/PamsTrainersLineupSection';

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

const PamsProPage = ({
  onBackToHome,
  onSelectPlan,
  onBuyNow,
  onSelectTrainer,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToPricing = () => {
    const el = document.getElementById('pro-pricing');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="pams-pro-page">
      {/* Top Breadcrumb & Navigation Bar */}
      <div className="trainer-page-top-nav">
        <div className="trainer-page-container">
          <div className="trainer-nav-breadcrumb-wrap">
            <button 
              type="button" 
              className="btn-back-nav"
              onClick={onBackToHome}
              aria-label="Back to Home"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Back to Home</span>
            </button>
            <div className="trainer-breadcrumb">
              <button
                type="button"
                className="breadcrumb-link-btn"
                onClick={onBackToHome}
              >
                Home
              </button>
              <span className="sep">/</span>
              <button
                type="button"
                className="breadcrumb-link-btn"
                onClick={scrollToPricing}
              >
                Memberships
              </button>
              <span className="sep">/</span>
              <span className="current">PAMS PRO</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Hero Split-Screen Banner */}
      <section className="pams-main-hero-banner pro-page-hero">
        <div className="hero-screen-container">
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
                  onClick={() => {
                    if (onBuyNow) {
                      onBuyNow({ id: 'pro-12m', months: 12, tier: 'PRO' });
                    } else if (onSelectPlan) {
                      onSelectPlan({ id: 'pro-12m', months: 12, tier: 'PRO' });
                    } else {
                      scrollToPricing();
                    }
                  }}
                >
                  BUY NOW
                </button>
              </div>

              {/* Asterisk Disclaimer Note */}
              <p className="hero-disclaimer-note">
                {PRO_PASS.priceNote}
              </p>
            </div>

            {/* Right Column: High-Res Photo Banner */}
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
        </div>
      </section>

      {/* PAMS PRO Smart Telemetry & App Ecosystem Bento Grid (PAMS Smart App Reference) */}
      <PamsProTelemetryBento
        onExplorePrograms={scrollToPricing}
        onOpenPricing={scrollToPricing}
      />

      {/* PAMS PASS PRO Duration & Pricing Section */}
      <PamsProPricingSection
        onSelectPlan={onSelectPlan}
        onBuyNow={onBuyNow}
      />

      {/* PAMS PASS COMPARISON MATRIX (ELITE VS PRO) */}
      <PamsPassComparisonSection
        onSelectElite={() => {
          if (onSelectPlan) {
            onSelectPlan({ id: 'elite-12m', months: 12, tier: 'ELITE' });
          }
        }}
        onSelectPro={() => {
          if (onBuyNow) {
            onBuyNow({ id: 'pro-12m', months: 12, tier: 'PRO' });
          } else if (onSelectPlan) {
            onSelectPlan({ id: 'pro-12m', months: 12, tier: 'PRO' });
          } else {
            scrollToPricing();
          }
        }}
      />

      {/* Trainers Lineup Section on Pro Page */}
      <PamsTrainersLineupSection
        onSelectTrainer={onSelectTrainer}
      />
    </div>
  );
};

export default PamsProPage;
