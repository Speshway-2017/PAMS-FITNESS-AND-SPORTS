import React, { useState, useEffect, useMemo } from 'react';
import { useLandingPageCMS } from '../context/LandingPageCMSContext';

const MEMBERSHIP_PLANS = [
  {
    id: 'plan-basic',
    name: 'PAMS BASIC',
    tier: 'Basic',
    subtitle: 'Essential gym & fitness floor access',
    badge: 'Starter Pass',
    prices: {
      monthly: '1,499',
      quarterly: '3,899', // ~1299/mo (Save 15%)
      halfYearly: '6,749', // ~1124/mo (Save 25%)
      yearly: '11,699', // ~974/mo (Save 35%)
    },
    popular: false,
    access: 'Single Club Access • Gym Strength & Cardio Floor',
    classes: '2 Complimentary Group Classes / month',
    trainerSupport: 'Gym Floor Coach Assistance & Machine Orientation',
    facilities: ['Strength & Free Weights Floor', 'High-Intensity Cardio Deck', 'Locker & Shower Access', 'PAMS Mobile Pass'],
    features: [
      'Unlimited Gym Floor Access',
      'Free Weights & Machine Matrix',
      'Locker & Shower Facilities',
      'Complimentary InBody Baseline Scan',
      'PAMS App Workout Log',
    ],
  },
  {
    id: 'plan-pro',
    name: 'PAMS PRO',
    tier: 'Pro',
    subtitle: 'All-access Gym, Sports Arenas & Group Classes',
    badge: 'Most Popular',
    prices: {
      monthly: '2,499',
      quarterly: '6,370', // ~2123/mo (Save 15%)
      halfYearly: '11,245', // ~1874/mo (Save 25%)
      yearly: '19,490', // ~1624/mo (Save 35%)
    },
    popular: true,
    access: 'Multi-Club Access • Unlimited Gym + Sports Arenas',
    classes: 'Unlimited Group Classes (Yoga, Zumba, HIIT, Spin)',
    trainerSupport: 'Monthly 1-on-1 Coach Assessment & Workout Plan',
    facilities: ['All Gym Facilities', 'Basketball & Badminton Courts', 'Olympic Swimming Pool Access', 'IoT Telemetry Tracking'],
    features: [
      'All Gym & Sports Arena Access',
      'Unlimited Group & Fitness Classes',
      'Badminton & Basketball Court Bookings',
      'Olympic Swimming Access (50m Pool)',
      'Monthly 1-on-1 Fitness Assessment',
      'IoT Heart Rate & Performance Telemetry',
      'Complimentary Sports Kit & Towel Service',
    ],
  },
  {
    id: 'plan-elite',
    name: 'PAMS ELITE',
    tier: 'Elite',
    subtitle: 'VIP luxury experience, private coaching & recovery spa',
    badge: 'VIP All-Inclusive',
    prices: {
      monthly: '4,499',
      quarterly: '11,470', // ~3823/mo (Save 15%)
      halfYearly: '20,245', // ~3374/mo (Save 25%)
      yearly: '35,090', // ~2924/mo (Save 35%)
    },
    popular: false,
    access: 'Nationwide All-Access • Private Executive VIP Studio',
    classes: 'Unlimited VIP Masterclasses & Specialty Workshops',
    trainerSupport: 'Dedicated Master Coach (8 1-on-1 PT Sessions/mo) + Bespoke Nutritionist',
    facilities: ['Private VIP Studios', 'Infrared Saunas & Cryo Plunge', 'Luxury Grooming Lounge', '7-Day Priority Court Booking'],
    features: [
      'Unlimited 24/7 Nationwide Access',
      'Private Executive VIP Lifting Lounge',
      '8 Dedicated 1-on-1 Master Coach Sessions / month',
      'Bespoke Clinical Nutrition & Meal Planning',
      'Infrared Sauna & Contrast Cryo Plunge Recovery',
      '7-Day Advance Priority Court Booking',
      'Valet Parking & Executive Lounge Access',
      'Quarterly DEXA Body Composition Scans',
    ],
  },
];

const MembershipSection = ({ onSelectPlan }) => {
  const { cmsData } = useLandingPageCMS();
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'quarterly' | 'halfYearly' | 'yearly'
  const [selectedPlanId, setSelectedPlanId] = useState('plan-pro');

  const dynamicPlans = useMemo(() => {
    const cmsList = cmsData?.memberships && Array.isArray(cmsData.memberships) ? cmsData.memberships : [];
    const pro = cmsList.find(p => p.id === 'PLN-1' || (p.tierKey || '').toLowerCase() === 'pro');
    const elite = cmsList.find(p => p.id === 'PLN-2' || (p.tierKey || '').toLowerCase() === 'elite');

    return MEMBERSHIP_PLANS.map((plan) => {
      if (plan.id === 'plan-pro' && pro) {
        const m = Number(pro.price) || 2499;
        const q = Number(pro.quarterlyPrice) || (m * 3 - 500);
        const y = Number(pro.annualPrice) || (m * 10);
        const h = Math.round(y * 0.58);
        return {
          ...plan,
          name: pro.name || plan.name,
          badge: pro.badge || plan.badge,
          prices: {
            monthly: m.toLocaleString('en-IN'),
            quarterly: q.toLocaleString('en-IN'),
            halfYearly: h.toLocaleString('en-IN'),
            yearly: y.toLocaleString('en-IN'),
          },
        };
      }
      if (plan.id === 'plan-elite' && elite) {
        const m = Number(elite.price) || 4499;
        const q = Number(elite.quarterlyPrice) || 12999;
        const y = Number(elite.annualPrice) || 49999;
        const h = Math.round(y * 0.58);
        return {
          ...plan,
          name: elite.name || plan.name,
          badge: elite.badge || plan.badge,
          prices: {
            monthly: m.toLocaleString('en-IN'),
            quarterly: q.toLocaleString('en-IN'),
            halfYearly: h.toLocaleString('en-IN'),
            yearly: y.toLocaleString('en-IN'),
          },
        };
      }
      return plan;
    });
  }, [cmsData?.memberships]);

  const getBillingLabel = () => {
    if (billingCycle === 'quarterly') return '/ 3 months';
    if (billingCycle === 'halfYearly') return '/ 6 months';
    if (billingCycle === 'yearly') return '/ 12 months';
    return '/ month';
  };

  const handleJoin = (plan) => {
    if (onSelectPlan) {
      onSelectPlan({
        id: plan.id,
        bookingType: 'membership',
        category: 'gym',
        title: `${plan.name} (${billingCycle.toUpperCase()})`,
        membershipTier: plan.tier,
        membershipCycle: billingCycle,
        price: parseInt(plan.prices[billingCycle].replace(/,/g, ''), 10),
        activity: `PAMS Membership: ${plan.name}`,
      });
    }
  };

  return (
    <section className="pams-section membership-pricing-section" id="membership">
      <div className="pams-section-container">
        {/* Section Header */}
        <div className="pams-section-header">
          <div className="header-badge-wrap">
            <span className="pams-badge-pill">FLEXIBLE MEMBERSHIP PASSES</span>
          </div>
          <h2 className="pams-section-title">
            CHOOSE YOUR <span className="title-highlight">MEMBERSHIP PLAN</span>
          </h2>
          <p className="pams-section-subtitle">
            Transparent pricing with zero hidden fees. Pick the membership plan that matches your ambition.
          </p>

          {/* Duration Toggle Bar */}
          <div className="billing-cycle-toggle-bar">
            <button
              type="button"
              className={`cycle-toggle-pill ${billingCycle === 'monthly' ? 'active' : ''}`}
              onClick={() => setBillingCycle('monthly')}
            >
              1 Month
            </button>
            <button
              type="button"
              className={`cycle-toggle-pill ${billingCycle === 'quarterly' ? 'active' : ''}`}
              onClick={() => setBillingCycle('quarterly')}
            >
              3 Months <span className="discount-tag">Save 15%</span>
            </button>
            <button
              type="button"
              className={`cycle-toggle-pill ${billingCycle === 'halfYearly' ? 'active' : ''}`}
              onClick={() => setBillingCycle('halfYearly')}
            >
              6 Months <span className="discount-tag">Save 25%</span>
            </button>
            <button
              type="button"
              className={`cycle-toggle-pill ${billingCycle === 'yearly' ? 'active' : ''}`}
              onClick={() => setBillingCycle('yearly')}
            >
              12 Months <span className="discount-tag">Save 35%</span>
            </button>
          </div>
        </div>

        {/* 3 Pricing Cards Grid: PAMS BASIC, PAMS PRO, PAMS ELITE */}
        <div className="membership-cards-grid">
          {dynamicPlans.map((plan) => {
            const isSelected = selectedPlanId === plan.id;
            const price = plan.prices[billingCycle];

            return (
              <div
                key={plan.id}
                className={`pams-pricing-card ${plan.popular ? 'popular' : ''} ${plan.tier === 'Elite' ? 'elite-card' : ''} ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedPlanId(plan.id)}
              >
                {/* Popular / VIP Ribbon */}
                {plan.badge && (
                  <div className={`plan-ribbon ${plan.popular ? 'ribbon-popular' : plan.tier === 'Elite' ? 'ribbon-elite' : 'ribbon-basic'}`}>
                    {plan.badge}
                  </div>
                )}

                <div className="pricing-card-header">
                  <h3 className="plan-title">{plan.name}</h3>
                  <p className="plan-subtitle">{plan.subtitle}</p>
                </div>

                {/* Price Display */}
                <div className="plan-price-block">
                  <span className="currency-prefix">₹</span>
                  <span className="price-number">{price}</span>
                  <span className="price-suffix">{getBillingLabel()}</span>
                </div>

                {/* Key Access & Trainer Summary */}
                <div className="plan-summary-matrix">
                  <div className="summary-item">
                    <span className="summary-label">Access</span>
                    <strong className="summary-value">{plan.access}</strong>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Classes</span>
                    <strong className="summary-value">{plan.classes}</strong>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Trainer Support</span>
                    <strong className="summary-value">{plan.trainerSupport}</strong>
                  </div>
                </div>

                {/* Detailed Features List */}
                <div className="plan-features-block">
                  <span className="features-heading">Plan Includes:</span>
                  <ul className="features-list">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="feature-line">
                        <span className="check-icon">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Join Now CTA Button */}
                <div className="pricing-card-cta">
                  <button
                    type="button"
                    className={`btn-membership-join ${plan.popular ? 'btn-popular' : plan.tier === 'Elite' ? 'btn-elite' : 'btn-basic'}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleJoin(plan);
                    }}
                  >
                    JOIN NOW <span className="arrow-symbol">→</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default MembershipSection;
