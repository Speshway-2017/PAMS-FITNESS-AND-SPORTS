import React, { useState } from 'react';
import { useLandingContent, DEFAULT_LANDING_CONTENT } from '../utils/landingContent';

const MembershipSection = ({ onSelectPlan }) => {
  const landingContent = useLandingContent();
  const cmsMemberships = landingContent?.memberships || {};

  const [category, setCategory] = useState('gym'); // 'gym' | 'sports'
  const [duration, setDuration] = useState('monthly'); // 'monthly' | 'quarterly' | 'yearly'
  const [selectedPlanName, setSelectedPlanName] = useState('Standard');

  const activeCategory = category === 'sports' ? 'sports' : 'gym';
  const plans = (Array.isArray(cmsMemberships[activeCategory]) && cmsMemberships[activeCategory].length > 0)
    ? cmsMemberships[activeCategory]
    : (DEFAULT_LANDING_CONTENT.memberships[activeCategory] || []);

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
          <h2 className="pricing-title">{cmsMemberships.sectionTitle || 'CHOOSE YOUR PLAN'}</h2>
          <p className="pricing-subtitle">
            {cmsMemberships.sectionSubtitle || 'Flexible plans for every fitness goal.'}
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
            const price = plan[`${duration}Price`] || plan.prices?.[duration] || plan.monthlyPrice || '1,499';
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
                  {(plan.features || []).map((feature, idx) => (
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
                      title: `${plan.name} Plan (${activeCategory === 'gym' ? 'Gym & Fitness' : 'Sports Arena'})`,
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
