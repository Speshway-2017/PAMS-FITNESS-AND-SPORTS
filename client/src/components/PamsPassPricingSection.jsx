import React, { useRef, useState, useEffect } from 'react';
import { useLandingPageCMS } from '../context/LandingPageCMSContext';

const DEFAULT_ELITE_PLANS = [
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
  const { cmsData } = useLandingPageCMS();

  // Local state for live reactivity from admin panel
  const [localPlans, setLocalPlans] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_membership_plans') || localStorage.getItem('titan_landing_cms');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
        if (parsed.memberships) {
          return Array.isArray(parsed.memberships) ? parsed.memberships : Object.values(parsed.memberships);
        }
      }
    } catch (e) {}
    return null;
  });

  useEffect(() => {
    const handleUpdate = (e) => {
      if (e.detail && Array.isArray(e.detail)) {
        setLocalPlans(e.detail);
      }
    };
    const handleStorage = (e) => {
      if (e.key === 'pams_membership_plans' && e.newValue) {
        try {
          setLocalPlans(JSON.parse(e.newValue));
        } catch (err) {}
      }
    };
    window.addEventListener('pams_memberships_updated', handleUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('pams_memberships_updated', handleUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Determine active plans from CMS context or localStorage
  const membershipPlans = (cmsData?.memberships && Array.isArray(cmsData.memberships) && cmsData.memberships.length > 0)
    ? cmsData.memberships
    : (localPlans && localPlans.length > 0 ? localPlans : []);

  // Selected Tier (default to PLN-2 Elite or first plan)
  const [selectedTierId, setSelectedTierId] = useState('PLN-2');

  // Find currently active tier object
  const activePlan = membershipPlans.find((p) => p.id === selectedTierId) || membershipPlans[0] || null;

  // Build 3 duration cards (12M, 6M, 3M) dynamically using admin-configured prices
  const displayedCards = React.useMemo(() => {
    if (!activePlan) return DEFAULT_ELITE_PLANS;

    const annualNum = Number(activePlan.annualPrice) || (activePlan.price ? activePlan.price * 10 : 17850);
    const quarterlyNum = Number(activePlan.quarterlyPrice) || (activePlan.price ? activePlan.price * 3 - 500 : 10849);
    // 6-month intermediate calculation
    const semiNum = Math.round(annualNum * 0.58) || 14690;

    // Compile enabled amenities or default perks
    const enabledServices = (activePlan.services || [])
      .filter((s) => s.included)
      .map((s) => s.name);

    const basePerks12 = enabledServices.length > 0
      ? enabledServices.slice(0, 7)
      : [
          `Full unrestricted access to ${activePlan.name}`,
          'Free Kickstart Onboarding Pack (Two 1:1 Trainer Sessions)',
          '60 days of free membership pause',
          'Biometric smart locker & sauna lounge access',
          'Free membership transfer within 90 days',
        ];

    const basePerks6 = enabledServices.length > 0
      ? enabledServices.slice(0, 5)
      : [
          `Unrestricted semi-annual access to ${activePlan.name}`,
          'Free Kickstart Onboarding Pack',
          '30 days of free membership pause',
          'Smart workout telemetry & analytics',
        ];

    const basePerks3 = enabledServices.length > 0
      ? enabledServices.slice(0, 4)
      : [
          `Quarterly starter access to ${activePlan.name}`,
          'Complimentary baseline body composition scan',
          '10 days of free membership pause',
        ];

    return [
      {
        id: `${activePlan.tierKey || 'pass'}-12m`,
        months: 12,
        popular: true,
        badgeText: 'BEST VALUE • ANNUAL PASS',
        originalPrice: Math.round(annualNum * 1.25).toLocaleString('en-IN'),
        discountedPrice: annualNum.toLocaleString('en-IN'),
        perMonth: Math.round(annualNum / 12).toLocaleString('en-IN'),
        savings: (Math.round(annualNum * 1.25) - annualNum).toLocaleString('en-IN'),
        perks: basePerks12,
      },
      {
        id: `${activePlan.tierKey || 'pass'}-6m`,
        months: 6,
        popular: false,
        badgeText: 'MOST FLEXIBLE',
        originalPrice: Math.round(semiNum * 1.2).toLocaleString('en-IN'),
        discountedPrice: semiNum.toLocaleString('en-IN'),
        perMonth: Math.round(semiNum / 6).toLocaleString('en-IN'),
        savings: (Math.round(semiNum * 1.2) - semiNum).toLocaleString('en-IN'),
        perks: basePerks6,
      },
      {
        id: `${activePlan.tierKey || 'pass'}-3m`,
        months: 3,
        popular: false,
        badgeText: 'STARTER TRIAL • 3 MONTHS',
        originalPrice: Math.round(quarterlyNum * 1.18).toLocaleString('en-IN'),
        discountedPrice: quarterlyNum.toLocaleString('en-IN'),
        perMonth: Math.round(quarterlyNum / 3).toLocaleString('en-IN'),
        savings: (Math.round(quarterlyNum * 1.18) - quarterlyNum).toLocaleString('en-IN'),
        perks: basePerks3,
      },
    ];
  }, [activePlan]);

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
    const rawPrice = parseInt(plan.discountedPrice.replace(/,/g, ''), 10);
    const tierName = (activePlan?.tierKey || activePlan?.id || 'ELITE').toUpperCase();
    const payload = {
      id: plan.id,
      tier: tierName,
      months: plan.months,
      price: rawPrice,
      title: `${activePlan?.name || 'PAMS Pass'} (${plan.months} Months)`,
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
        {/* Clean Center-Aligned Header */}
        <div className="pass-pricing-header-row center-header">
          <div className="pass-pricing-header-left">
            <span className="pams-badge-pill">
              ✦ {activePlan?.badge || activePlan?.name || 'PAMS MEMBERSHIP PASS'}
            </span>
            <h2 className="pass-pricing-main-title">
              CHOOSE YOUR <span className="title-highlight">PASS DURATION & SAVE</span>
            </h2>
          </div>
        </div>

        {/* Live Admin Tiers Switcher Bar */}
        {membershipPlans.length > 0 && (
          <div className="pass-tier-switcher-wrap">
            <div className="pass-tier-segmented-bar" role="tablist" aria-label="Membership Tiers">
              {membershipPlans.map((plan) => {
                const isSelected = activePlan?.id === plan.id || selectedTierId === plan.id;
                const key = (plan.tierKey || '').toLowerCase();
                const shortTitle =
                  key === 'pro'
                    ? 'Pro Pass'
                    : key === 'elite'
                    ? 'Elite VIP'
                    : key === 'pt'
                    ? '1-on-1 PT'
                    : (plan.badge || plan.name || plan.id);
                const shortSub =
                  key === 'pro'
                    ? 'All-Access'
                    : key === 'elite'
                    ? 'VIP Lounge'
                    : key === 'pt'
                    ? 'Master Coach'
                    : (plan.price ? `₹${Number(plan.price).toLocaleString('en-IN')}/mo` : 'Membership');

                return (
                  <button
                    key={plan.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedTierId(plan.id)}
                    className={`pass-tier-seg-btn ${isSelected ? 'active' : ''}`}
                  >
                    <span className="pass-tier-seg-top">
                      {isSelected && <span className="pass-tier-seg-dot" />}
                      <span>{shortTitle}</span>
                    </span>
                    <span className="pass-tier-seg-sub">{shortSub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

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

          {/* Cards Track (3 Duration Cards dynamically bound to admin rates) */}
          <div className="pass-pricing-cards-track" ref={carouselRef}>
            {displayedCards.map((plan) => (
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
            aria-label="Next plans"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default PamsPassPricingSection;
