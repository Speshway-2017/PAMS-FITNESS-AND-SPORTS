import React, { useRef } from 'react';

export const PRO_PLANS = [
  {
    id: 'pro-12m',
    months: 12,
    popular: true,
    tier: 'PRO',
    badgeText: 'BEST VALUE • SAVE 40%',
    originalPrice: '14,990',
    discountedPrice: '10,680',
    perMonth: '890',
    savings: '4,310',
    perks: [
      'Extra ₹4,310 OFF applied instantly',
      '1 Free 1:1 Master Trainer Fitness Assessment',
      '45 days of free membership pause',
      'Access all PAMS PRO gym centres nationwide',
      'Complimentary InBody 360 body composition scan',
      'Free membership transfer within 60 days',
      'Full locker, shower & steam amenities access',
    ],
  },
  {
    id: 'pro-6m',
    months: 6,
    popular: false,
    tier: 'PRO',
    badgeText: 'MOST POPULAR',
    originalPrice: '11,490',
    discountedPrice: '8,990',
    perMonth: '1,498',
    savings: '2,500',
    perks: [
      'Extra ₹2,500 OFF applied instantly',
      '1 Free 1:1 Master Trainer Assessment',
      '20 days of free membership pause',
      'Access all PAMS PRO gym centres nationwide',
      'Smart workout tracking on PAMS mobile app',
      'Free locker room & steam facilities access',
    ],
  },
  {
    id: 'pro-3m',
    months: 3,
    popular: false,
    tier: 'PRO',
    badgeText: 'STARTER PRO',
    originalPrice: '7,990',
    discountedPrice: '5,990',
    perMonth: '1,996',
    savings: '2,000',
    perks: [
      'Extra ₹2,000 OFF applied instantly',
      'Unlimited access to strength & cardio equipment',
      '10 days of free membership pause',
      'Complimentary initial fitness screening',
      'Full locker room & shower access',
    ],
  },
];

const PamsProPricingSection = ({ onSelectPlan, onBuyNow }) => {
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
      tier: 'PRO',
      months: plan.months,
      price: parseInt(plan.discountedPrice.replace(/,/g, ''), 10),
      title: `PAMS PASS PRO (${plan.months} Months)`,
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
    <section className="pams-section pams-pass-pricing-section pams-pro-pricing-section" id="pro-pricing" aria-label="PAMS Pass Pro Pricing Plans">
      <div className="pams-section-container">
        {/* Clean Center-Aligned Header for Pro Pass */}
        <div className="pass-pricing-header-row center-header">
          <div className="pass-pricing-header-left">
            <span className="pams-badge-pill pro-pill">⚡ PAMS PASS PRO</span>
            <h2 className="pass-pricing-main-title">
              CHOOSE YOUR <span className="title-highlight">PRO DURATION & SAVE</span>
            </h2>
            <p className="pass-pricing-subhead">
              Unlimited access to all PRO gym floors, advanced strength zones, cardio decks, and certified trainer support.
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
            aria-label="Previous pro plans"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* Cards Track (3 Duration Cards for PAMS PRO) */}
          <div className="pass-pricing-cards-track" ref={carouselRef}>
            {PRO_PLANS.map((plan) => (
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
                      <span className="pricing-original-strike">₹{plan.originalPrice}</span>
                    </div>
                    <div className="pricing-final-row">
                      <span className="currency-symbol">₹</span>
                      <span className="final-price-text">{plan.discountedPrice}</span>
                    </div>
                    <div className="pricing-per-month-text">
                      ₹{plan.perMonth} per month*
                    </div>
                  </div>
                </div>

                {/* Divider Line */}
                <div className="pricing-card-divider" />

                {/* Perk Bullet Points with + sign */}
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
            aria-label="Next pro plans"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        {/* Pricing Footnote */}
        <div className="pass-pricing-bottom-note">
          <span>*Effective monthly pricing calculated on full duration pass. Taxes applicable at checkout. Instant activation on PAMS App.</span>
        </div>
      </div>
    </section>
  );
};

export default PamsProPricingSection;
