import React, { useRef } from 'react';

const ELITE_PLANS = [
  {
    id: 'elite-12m',
    months: 12,
    popular: true,
    badgeText: 'BEST VALUE • SAVE 35%',
    originalPrice: '21,390',
    discountedPrice: '17,850',
    perMonth: '1,488',
    savings: '3,540',
    perks: [
      'Extra ₹3,540 OFF applied instantly',
      'Free Kickstart Onboarding Pack (Two 1:1 Trainer Sessions)',
      '60 days of free membership pause',
      'Access 60 sessions in other cities & partner centres',
      '5 Complimentary Olympic swimming & arena sessions',
      'Free membership transfer within 90 days',
      '2 Exclusive partner offers (Nutrition & Gear voucher)',
    ],
  },
  {
    id: 'elite-6m',
    months: 6,
    popular: false,
    badgeText: 'MOST FLEXIBLE',
    originalPrice: '17,450',
    discountedPrice: '14,690',
    perMonth: '2,448',
    savings: '2,760',
    perks: [
      'Extra ₹2,760 OFF applied instantly',
      'Free Kickstart Onboarding Pack (Two 1:1 Trainer Sessions)',
      '30 days of free membership pause',
      'Access 30 sessions in other cities & partner centres',
      '2 Complimentary Olympic swimming & arena sessions',
      'Free membership transfer within 45 days',
      '2 Exclusive partner offers',
    ],
  },
  {
    id: 'elite-3m',
    months: 3,
    popular: false,
    badgeText: 'STARTER TRIAL',
    originalPrice: '12,050',
    discountedPrice: '10,849',
    perMonth: '3,616',
    savings: '2,100',
    perks: [
      'Extra ₹2,100 OFF applied instantly',
      'Free Kickstart Onboarding Pack (Two 1:1 Trainer Sessions)',
      '10 days of free membership pause',
      'Access 15 sessions in other cities & partner centres',
      '1,000+ On-demand HD workout & posture videos',
      '₹500 OFF* on PAMS Activewear collection',
      '1 Exclusive partner offer',
    ],
  },
];

const PamsPassPricingSection = ({ onSelectPlan, onBuyNow }) => {
  const carouselRef = useRef(null);

  const scroll = (direction) => {
    if (carouselRef.current) {
      const scrollAmount = direction === 'left' ? -380 : 380;
      carouselRef.current.scrollBy({
        left: scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handlePlanBuy = (plan) => {
    const payload = {
      id: plan.id,
      tier: 'ELITE',
      months: plan.months,
      price: parseInt(plan.discountedPrice.replace(/,/g, ''), 10),
      title: `PAMS PASS ELITE (${plan.months} Months)`,
      bookingType: 'membership',
      category: 'gym',
    };

    if (onBuyNow) {
      onBuyNow(payload);
    } else if (onSelectPlan) {
      onSelectPlan(payload);
    }
  };

  return (
    <section className="pams-section pams-pass-pricing-section" id="pass-pricing" aria-label="PAMS Pass Elite Pricing Plans">
      <div className="pams-section-container">
        {/* Clean Center-Aligned Header for Elite Pass */}
        <div className="pass-pricing-header-row center-header">
          <div className="pass-pricing-header-left">
            <span className="pams-badge-pill">✦ PAMS PASS ELITE</span>
            <h2 className="pass-pricing-main-title">
              CHOOSE YOUR <span className="title-highlight">PASS DURATION & SAVE</span>
            </h2>
            <p className="pass-pricing-subhead">
              Unlimited access to at-centre group classes, all ELITE & PRO gyms, swimming pools, sports arenas, and 1-on-1 trainer guidance.
            </p>
          </div>
        </div>

        {/* Pricing Cards Track with Carousel Nav Arrows */}
        <div className="pass-pricing-carousel-wrap">
          {/* Left Arrow */}
          <button
            type="button"
            className="pass-pricing-nav-btn nav-btn-left"
            onClick={() => scroll('left')}
            aria-label="Previous plans"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* Cards Track (3 Duration Cards matching reference screenshot) */}
          <div className="pass-pricing-cards-track" ref={carouselRef}>
            {ELITE_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`pass-pricing-card ${plan.popular ? 'highlight-card' : ''}`}
              >
                {/* Popular / Best Value Ribbon */}
                {plan.popular && (
                  <div className="pass-popular-ribbon">
                    {plan.badgeText}
                  </div>
                )}

                {/* Top Duration & Price Header Row */}
                <div className="pricing-card-top-row">
                  {/* Left: Duration Big Number */}
                  <div className="pricing-duration-box">
                    <span className="pricing-months-number">{plan.months}</span>
                    <span className="pricing-months-label">MONTHS</span>
                  </div>

                  {/* Right: Pricing Details */}
                  <div className="pricing-cost-box">
                    <div className="pricing-strikethrough-row">
                      <span className="pricing-original-strike">{plan.originalPrice}</span>
                    </div>
                    <div className="pricing-final-row">
                      <span className="currency-symbol">₹</span>
                      <span className="final-price-text">{plan.discountedPrice}</span>
                    </div>
                    <div className="pricing-per-month-text">
                      {plan.perMonth} per month*
                    </div>
                  </div>
                </div>

                {/* Divider Line */}
                <div className="pricing-card-divider" />

                {/* Perk Bullet Points with + sign matching screenshot */}
                <ul className="pricing-perks-list">
                  {plan.perks.map((perk, idx) => (
                    <li key={idx} className="pricing-perk-item">
                      <span className="perk-plus-icon">+</span>
                      <span className="perk-text-content">{perk}</span>
                    </li>
                  ))}
                </ul>

                {/* Bottom CTA Button */}
                <div className="pricing-card-cta-row">
                  <button
                    type="button"
                    className="btn-pricing-buy-now"
                    onClick={() => handlePlanBuy(plan)}
                  >
                    BUY NOW
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right Arrow */}
          <button
            type="button"
            className="pass-pricing-nav-btn nav-btn-right"
            onClick={() => scroll('right')}
            aria-label="Next plans"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        {/* Pricing Footnote & Guarantee */}
        <div className="pass-pricing-bottom-note">
          <span>*Effective monthly pricing calculated on full duration pass. Taxes applicable at checkout. Instant activation on PAMS App.</span>
        </div>
      </div>
    </section>
  );
};

export default PamsPassPricingSection;
