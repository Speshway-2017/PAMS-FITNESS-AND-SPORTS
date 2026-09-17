import React, { useState } from 'react';

const pricingPlansData = {
  gym: {
    title: 'Gym & Fitness',
    plans: [
      {
        id: 'gym-basic',
        name: 'Basic',
        subtitle: 'For beginners',
        popular: false,
        prices: {
          monthly: '1,499',
          quarterly: '3,999',
          yearly: '13,999',
        },
        features: [
          'Gym Access',
          'Group Classes',
          'Locker Facility',
        ],
      },
      {
        id: 'gym-standard',
        name: 'Standard',
        subtitle: 'For regulars',
        popular: true,
        prices: {
          monthly: '2,499',
          quarterly: '6,499',
          yearly: '22,999',
        },
        features: [
          'Gym Access',
          'Group Classes',
          'Sports Access',
          'Locker Facility',
        ],
      },
      {
        id: 'gym-premium',
        name: 'Premium',
        subtitle: 'For athletes',
        popular: false,
        prices: {
          monthly: '3,999',
          quarterly: '10,499',
          yearly: '36,999',
        },
        features: [
          'Gym Access',
          'All Classes',
          'Sports Access',
          'Personal Training',
          'Locker Facility',
        ],
      },
    ],
  },
  sports: {
    title: 'Sports Pass',
    plans: [
      {
        id: 'sports-basic',
        name: 'Basic',
        subtitle: 'Single Sport',
        popular: false,
        prices: {
          monthly: '1,299',
          quarterly: '3,499',
          yearly: '11,999',
        },
        features: [
          '1 Selected Sport Access',
          '2 Practice Sessions / Week',
          'Locker Facility',
        ],
      },
      {
        id: 'sports-standard',
        name: 'Standard',
        subtitle: 'Multi-Sport',
        popular: true,
        prices: {
          monthly: '2,299',
          quarterly: '5,999',
          yearly: '20,999',
        },
        features: [
          '2 Sports Courts Access',
          'Group Coaching Drills',
          'Tournament Entry Pass',
          'Locker Facility',
        ],
      },
      {
        id: 'sports-premium',
        name: 'Premium',
        subtitle: 'All Sports Pass',
        popular: false,
        prices: {
          monthly: '3,699',
          quarterly: '9,699',
          yearly: '33,999',
        },
        features: [
          'All 6 Sports Unlimited Access',
          'Weekend Match Leagues',
          'Personal Coaching Sessions',
          'Sports Recovery Zone',
          'Locker Facility',
        ],
      },
    ],
  },
};

const MembershipSection = ({ onSelectPlan }) => {
  const [category, setCategory] = useState('gym'); // 'gym' | 'sports'
  const [duration, setDuration] = useState('monthly'); // 'monthly' | 'quarterly' | 'yearly'
  const [selectedPlanName, setSelectedPlanName] = useState('Standard');

  // Safe fallback to 'gym' if category is anything unexpected or stale in HMR
  const activeCategory = pricingPlansData[category] ? category : 'gym';
  const currentCategoryData = pricingPlansData[activeCategory] || pricingPlansData.gym;
  const plans = currentCategoryData?.plans || pricingPlansData.gym.plans;

  const getDurationSuffix = () => {
    if (duration === 'quarterly') return '/ quarter';
    if (duration === 'yearly') return '/ year';
    return '/ month';
  };

  return (
    <section className="pricing-section" id="membership">
      <div className="pricing-container">
        {/* Section Heading */}
        <div className="pricing-header">
          <h2 className="pricing-title">CHOOSE YOUR PLAN</h2>
          <p className="pricing-subtitle">
            Flexible plans for every fitness goal.
          </p>

          {/* Top Category Filter: Gym vs Sports */}
          <div className="pricing-category-tabs">
            <button
              type="button"
              className={`category-pill-btn ${activeCategory === 'gym' ? 'active' : ''}`}
              onClick={() => setCategory('gym')}
            >
              🏋️ Gym & Fitness
            </button>
            <button
              type="button"
              className={`category-pill-btn ${activeCategory === 'sports' ? 'active' : ''}`}
              onClick={() => setCategory('sports')}
            >
              🏸 Sports Pass
            </button>
          </div>

          {/* Duration Toggle: Monthly | Quarterly | Yearly */}
          <div className="pricing-duration-toggle-bar">
            <button
              type="button"
              className={`duration-toggle-pill ${duration === 'monthly' ? 'active' : ''}`}
              onClick={() => setDuration('monthly')}
            >
              Monthly
            </button>
            <button
              type="button"
              className={`duration-toggle-pill ${duration === 'quarterly' ? 'active' : ''}`}
              onClick={() => setDuration('quarterly')}
            >
              Quarterly <span className="discount-tag">Save 15%</span>
            </button>
            <button
              type="button"
              className={`duration-toggle-pill ${duration === 'yearly' ? 'active' : ''}`}
              onClick={() => setDuration('yearly')}
            >
              Yearly <span className="discount-tag">Save 30%</span>
            </button>
          </div>
        </div>

        {/* 3 Pricing Plan Cards Grid */}
        <div className="pricing-cards-grid" key={`${activeCategory}-${duration}`}>
          {plans.map((plan) => {
            const price = plan.prices?.[duration] || plan.prices?.monthly || '1,499';
            const isSelected = selectedPlanName.toLowerCase() === plan.name.toLowerCase();

            return (
              <div
                key={plan.id}
                className={`pricing-card ${isSelected ? 'active-selected' : ''}`}
                onClick={() => setSelectedPlanName(plan.name)}
              >
                {/* Most Popular Badge on Standard or Selected */}
                {plan.popular && (
                  <div className="popular-badge-ribbon">
                    Most Popular
                  </div>
                )}

                {/* Card Header */}
                <div className="plan-card-header">
                  <h3 className="plan-name">{plan.name}</h3>
                  <p className="plan-subtitle">{plan.subtitle}</p>
                </div>

                {/* Price Row */}
                <div className="plan-price-row">
                  <span className="currency-symbol">₹</span>
                  <span className="price-amount">{price}</span>
                  <span className="price-period">{getDurationSuffix()}</span>
                </div>

                {/* Features List */}
                <ul className="plan-features-list">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="feature-item">
                      <span className="feature-check-icon">✓</span>
                      <span className="feature-text">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Get Started Action Button */}
                <button
                  type="button"
                  className={`btn-plan-action ${isSelected ? 'btn-plan-primary' : 'btn-plan-outline'}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPlanName(plan.name);
                    onSelectPlan({
                      title: `${plan.name} Plan (${currentCategoryData.title})`,
                      program: `${plan.name} - ₹${price} ${getDurationSuffix()}`,
                    });
                  }}
                >
                  Get Started
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default MembershipSection;
