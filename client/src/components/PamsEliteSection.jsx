import React from 'react';
import eliteLoungeImg from '../assets/pams_elite_lounge.jpg';

const ELITE_BENEFITS = [
  {
    icon: '🏛️',
    title: 'Premium VIP Facilities',
    desc: 'Access private executive lifting lounges, infrared saunas, contrast cryo plunge pools, and luxury grooming suites.',
  },
  {
    icon: '🎯',
    title: 'Personalised 1-on-1 Training',
    desc: 'Custom movement screening, biomechanics optimization, and dedicated master coach programming for every workout.',
  },
  {
    icon: '🥇',
    title: 'Top-Tier Expert Trainers',
    desc: 'Train directly with NSCA-CSCS, BWF Level 2, and FINA master trainers with elite international pedigree.',
  },
  {
    icon: '👑',
    title: 'Exclusive Member Privileges',
    desc: 'Private lounge access, complimentary sports nutrition smoothies, valet parking, and member-only masterclasses.',
  },
  {
    icon: '⚡',
    title: 'Guaranteed Priority Booking',
    desc: '7-day advance booking for all championship sports courts, private trainers, and peak-hour sessions.',
  },
  {
    icon: '📊',
    title: 'Premium Bio-Tracking & Nutrition',
    desc: 'Quarterly DEXA body scans, metabolic rate testing, and customized clinical nutrition meal plans.',
  },
];

const PamsEliteSection = ({ onExploreElite }) => {
  const handleCta = () => {
    if (onExploreElite) {
      onExploreElite('PAMS Elite');
    } else {
      const el = document.getElementById('membership');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="pams-section pams-elite-section" id="pams-elite">
      <div className="pams-elite-ambient-glow" />

      <div className="pams-section-container">
        {/* Luxury Hero Banner */}
        <div className="elite-hero-card">
          <div className="elite-hero-bg-wrapper">
            <img
              src={eliteLoungeImg}
              alt="PAMS Elite Luxury Lounge"
              className="elite-hero-bg-img"
            />
            <div className="elite-hero-overlay" />
          </div>

          <div className="elite-hero-content">
            <div className="elite-tag-pill">
              <span className="gold-star">✦</span>
              <span>THE PINNACLE MEMBERSHIP EXPERIENCE</span>
            </div>

            <h2 className="elite-main-headline">
              PAMS <span className="gold-highlight">ELITE</span>
            </h2>

            <p className="elite-hero-tagline">
              Unrivaled luxury, world-class athletic facilities, and bespoke 1-on-1 coaching crafted for high performers.
            </p>

            <div className="elite-stats-strip">
              <div className="elite-stat-unit">
                <strong>1-on-1</strong>
                <small>Dedicated Coach</small>
              </div>
              <div className="elite-stat-sep" />
              <div className="elite-stat-unit">
                <strong>100%</strong>
                <small>Private VIP Access</small>
              </div>
              <div className="elite-stat-sep" />
              <div className="elite-stat-unit">
                <strong>Priority</strong>
                <small>Court & Arena Booking</small>
              </div>
            </div>

            <div className="elite-hero-actions">
              <button
                type="button"
                className="btn-pams-elite-cta"
                onClick={handleCta}
              >
                EXPLORE PAMS ELITE <span className="arrow-icon">→</span>
              </button>
            </div>
          </div>
        </div>

        {/* 6 Luxury Feature Highlights */}
        <div className="elite-benefits-grid">
          {ELITE_BENEFITS.map((item, index) => (
            <div key={index} className="elite-benefit-card">
              <div className="benefit-icon-box">{item.icon}</div>
              <div className="benefit-text-group">
                <h4 className="benefit-title">{item.title}</h4>
                <p className="benefit-desc">{item.desc}</p>
              </div>
              <div className="benefit-gold-line" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PamsEliteSection;
