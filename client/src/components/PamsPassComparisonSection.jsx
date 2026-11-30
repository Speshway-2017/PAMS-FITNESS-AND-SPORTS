import React from 'react';

const COMPARISON_FEATURES = [
  {
    feature: 'ELITE Gyms & At-Center Group Classes',
    elite: { type: 'unlimited', text: 'Unlimited Access', sub: 'All 300+ Centers' },
    pro: { type: 'limited', text: '02 Sessions / month', sub: 'Complimentary pass' },
  },
  {
    feature: 'PRO Gyms & Strength Zones',
    elite: { type: 'unlimited', text: 'Unlimited Access', sub: 'Priority Entry' },
    pro: { type: 'unlimited', text: 'Unlimited Access', sub: 'All Pro Floors' },
  },
  {
    feature: 'Smart Workout Plans & Telemetry',
    elite: { type: 'unlimited', text: 'Unlimited Access', sub: 'Real-time AI Cues' },
    pro: { type: 'unlimited', text: 'Unlimited Access', sub: 'App Telemetry' },
  },
  {
    feature: 'At-Home Live & On-Demand Workouts',
    elite: { type: 'unlimited', text: 'Unlimited Access', sub: '5K+ HD Classes' },
    pro: { type: 'unlimited', text: 'Unlimited Access', sub: '5K+ HD Classes' },
  },
  {
    feature: '1-on-1 Master Trainer Guidance',
    elite: { type: 'highlight', text: 'Dedicated Coach', sub: 'Quarterly DEXA Scans' },
    pro: { type: 'highlight', text: '1 Assessment Session', sub: 'Initial Movement Screen' },
  },
  {
    feature: 'Recovery Amenities & Lockers',
    elite: { type: 'highlight', text: 'VIP Lounge & Saunas', sub: 'Contrast Plunge & Towels' },
    pro: { type: 'highlight', text: 'Lockers & Steam', sub: 'Standard Amenities' },
  },
];

const PamsPassComparisonSection = ({ onSelectElite, onSelectPro }) => {
  return (
    <section className="pams-section pams-pass-comparison-section" id="compare-passes" aria-label="Compare Elite vs Pro Passes">
      <div className="pams-section-container">
        {/* Section Header */}
        <div className="pass-pricing-header-row center-header">
          <div className="pass-pricing-header-left">
            <span className="pams-badge-pill compare-pill">⚖️ PASS COMPARISON</span>
            <h2 className="pass-pricing-main-title">
              COMPARE <span className="title-highlight">ELITE vs PRO</span>
            </h2>
            <p className="pass-pricing-subhead">
              Simple, transparent comparison of membership tiers so you can choose the right pass for your fitness routine.
            </p>
          </div>
        </div>

        {/* Minimalist Glass Comparison Matrix */}
        <div className="comparison-matrix-card">
          {/* Table Header Row */}
          <div className="comparison-row comparison-header-row">
            <div className="col-feature-title">
              <span className="matrix-heading-label">MEMBERSHIP PRIVILEGES</span>
            </div>

            <div className="col-plan-header col-elite-header">
              <span className="plan-badge-pill elite-badge">PREMIUM VIP</span>
              <h3 className="plan-matrix-title elite-gold-title">ELITE</h3>
              <span className="plan-matrix-price">Starting at ₹1,488 / mo*</span>
            </div>

            <div className="col-plan-header col-pro-header">
              <span className="plan-badge-pill pro-badge">PERFORMANCE</span>
              <h3 className="plan-matrix-title pro-slate-title">PRO</h3>
              <span className="plan-matrix-price">Starting at ₹890 / mo*</span>
            </div>
          </div>

          {/* Feature Rows */}
          <div className="comparison-body-rows">
            {COMPARISON_FEATURES.map((item, index) => (
              <div key={index} className="comparison-row comparison-feature-row">
                <div className="col-feature-title">
                  <span className="feature-row-label">{item.feature}</span>
                </div>

                {/* ELITE Column Value */}
                <div className="col-plan-val col-elite-val">
                  <div className="val-indicator-box">
                    {item.elite.type === 'unlimited' && (
                      <span className="check-indicator cyan-check">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                    )}
                    <span className="val-main-text">{item.elite.text}</span>
                  </div>
                  {item.elite.sub && <small className="val-sub-text">{item.elite.sub}</small>}
                </div>

                {/* PRO Column Value */}
                <div className="col-plan-val col-pro-val">
                  <div className="val-indicator-box">
                    {item.pro.type === 'unlimited' && (
                      <span className="check-indicator cyan-check">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                    )}
                    <span className="val-main-text">{item.pro.text}</span>
                  </div>
                  {item.pro.sub && <small className="val-sub-text">{item.pro.sub}</small>}
                </div>
              </div>
            ))}
          </div>

          {/* Table Bottom Action Row */}
          <div className="comparison-row comparison-footer-row">
            <div className="col-feature-title">
              <span className="footer-callout-text">Flexible 3, 6 &amp; 12 month durations available</span>
            </div>

            <div className="col-plan-val col-elite-val">
              <button
                type="button"
                className="btn-matrix-action btn-matrix-elite"
                onClick={onSelectElite}
              >
                BUY ELITE
              </button>
            </div>

            <div className="col-plan-val col-pro-val">
              <button
                type="button"
                className="btn-matrix-action btn-matrix-pro"
                onClick={onSelectPro}
              >
                BUY PRO
              </button>
            </div>
          </div>
        </div>

        {/* Matrix Disclaimer Note */}
        <div className="comparison-disclaimer-note">
          <span>*Effective monthly pricing calculated on 12-month pass with instant discounts. Access privileges subject to club terms.</span>
        </div>
      </div>
    </section>
  );
};

export default PamsPassComparisonSection;
