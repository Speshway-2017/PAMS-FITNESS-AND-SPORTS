import React, { useState, useEffect } from 'react';
import transformBannerImg from '../assets/pams_transform_banner.jpg';
import memberRahulImg from '../assets/pams_member_rahul.jpg';
import memberAnanyaImg from '../assets/pams_member_ananya.jpg';
import gymPushupsImg from '../assets/gym_pushups.jpg';
import danceImg from '../assets/group_class_dance.jpg';
import hrxImg from '../assets/group_class_hrx.jpg';
import yogaImg from '../assets/group_class_yoga.jpg';
import customWorkoutHomeImg from '../assets/custom_workout_home.jpg';
import habitSquatsManImg from '../assets/habit_squats_man.jpg';
import coachChatWomanImg from '../assets/coach_chat_woman.jpg';
import tailoredMealPrepImg from '../assets/tailored_meal_prep.jpg';

const TRANSFORM_STATS = [
  {
    id: 'stat-weight',
    stat: '~6KG',
    label: 'Average Fat Loss',
    desc: 'Sustainable fat drop within 12 weeks with zero crash dieting.',
    image: gymPushupsImg,
    badge: 'FAT LOSS',
  },
  {
    id: 'stat-sizes',
    stat: '>3',
    label: 'Sizes Dropped',
    desc: 'Inches lost around waist and hips with lean muscle preservation.',
    image: danceImg,
    badge: 'BODY RECOMP',
  },
  {
    id: 'stat-adherence',
    stat: '90%+',
    label: 'Habit Adherence',
    desc: 'Members maintain their healthy weight & routine 12+ months later.',
    image: hrxImg,
    badge: 'SUSTAINABLE',
  },
  {
    id: 'stat-recovery',
    stat: '92%+',
    label: 'Energy & Sleep Boost',
    desc: 'Reported deeper restorative sleep and higher daytime vigor.',
    image: yogaImg,
    badge: 'VITALITY',
  },
];

export const TRANSFORM_PLANS = [
  {
    id: 'transform-3m',
    title: '3-Month Kickstart',
    months: 3,
    originalPrice: '12,990',
    discountedPrice: '8,490',
    perMonth: '2,830',
    badge: 'MOST POPULAR',
    popular: true,
    perks: [
      '1 Dedicated Clinical Nutritionist',
      'Custom Macronutrient & Meal Blueprint',
      'Weekly 1-on-1 Habit & Progress Calls',
      'InBody 360 Scan & Biometric Tracking',
      'Daily WhatsApp Coach Accountability',
      'Access to 5K+ On-Demand Workouts',
    ],
  },
  {
    id: 'transform-6m',
    title: '6-Month Full Recomp',
    months: 6,
    originalPrice: '21,990',
    discountedPrice: '14,990',
    perMonth: '2,498',
    badge: 'BEST VALUE',
    popular: false,
    perks: [
      'Dedicated Senior Nutritionist & CSCS Coach',
      'Phase-wise Periodized Metabolic Mesocycle',
      'Bi-weekly Video Consultations & Form Review',
      'Quarterly DEXA Body Composition Audits',
      'Dining Out & Travel Nutrition Support',
      'Complimentary Gym Floor & Class Pass',
    ],
  },
  {
    id: 'transform-12m',
    title: '12-Month Mastery',
    months: 12,
    originalPrice: '34,990',
    discountedPrice: '22,990',
    perMonth: '1,915',
    badge: 'COMPLETE LIFESTYLE',
    popular: false,
    perks: [
      'VIP Lifetime Habit & Longevity Protocols',
      'Unlimited Nutritionist & Coach Access',
      'Bloodwork & Metabolic Rate Consultations',
      'Family Meal & Grocery Blueprint',
      'Priority Gym & Championship Court Access',
      'Free Membership Pause up to 60 Days',
    ],
  },
];

const TRANSFORM_STORIES = [
  {
    id: 'rahul',
    name: 'Rahul Mehta',
    age: 29,
    profession: 'Software Architect',
    program: '12-Week Recomp & Fat Loss',
    image: memberRahulImg,
    stats: [
      { label: 'Weight Loss', value: '-14 kg' },
      { label: 'Muscle Gain', value: '+5.2 kg' },
      { label: 'Body Fat', value: '25% → 12%' },
    ],
    quote:
      'PAMS completely transformed my lifestyle. Having dedicated nutritionist guidance and structured progressive workouts took away all the guesswork. My energy levels are at an all-time high!',
    coach: 'Coach Rohit Sharma & Dr. Priya (Nutritionist)',
  },
  {
    id: 'ananya',
    name: 'Ananya Deshmukh',
    age: 27,
    profession: 'Product Designer',
    program: '8-Week Shred & Tone',
    image: memberAnanyaImg,
    stats: [
      { label: 'Fat Loss', value: '-11.5 kg' },
      { label: 'Core Strength', value: '+45%' },
      { label: 'Body Fat', value: '28% → 16%' },
    ],
    quote:
      'The holistic focus on sleep, hydration, protein targets, and habit compounding made the process effortless. It never felt like a restrictive diet.',
    coach: 'Coach Sneha Verma & Dr. Priya (Nutritionist)',
  },
];

const PamsTransformPage = ({ onBackToHome, onBookConsultation }) => {
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);
  const [habitState, setHabitState] = useState(null); // null | 'done' | 'skipped'

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToPlans = () => {
    const el = document.getElementById('transform-plans');
    if (el) {
      const yOffset = -70; // smooth offset for sticky navbar
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleConsultationClick = (planName = 'PAMS Transform Kickstart') => {
    if (onBookConsultation) {
      onBookConsultation(planName);
    } else {
      scrollToPlans();
    }
  };

  const activeStory = TRANSFORM_STORIES[activeStoryIdx];

  return (
    <div className="pams-transform-page">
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
              <span>Programs</span>
              <span className="sep">/</span>
              <span className="current">PAMS TRANSFORM</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="transform-page-content-wrap">
        {/* ============================================================
            1. HERO HEADLINE & SHOWCASE CARD (PAMS Transform Reference)
            ============================================================ */}
        <section className="transform-hero-showcase-section">
          <div className="pams-section-container">
            {/* Top Eyebrow Headline */}
            <div className="transform-eyebrow-row">
              <h1 className="transform-eyebrow-title">
                Lose weight for good with
              </h1>
            </div>

            {/* Giant PAMS Transform Style Hero Banner Card */}
            <div className="transform-hero-banner-card">
              <div className="transform-hero-bg-wrapper">
                <img
                  src={transformBannerImg}
                  alt="PAMS Transform Lifestyle Experience"
                  className="transform-hero-bg-img"
                />
                <div className="transform-hero-gradient-scrim" />

                {/* Decorative Glowing Organic Waves/Ribbons SVG */}
                <svg className="transform-ambient-ribbons-svg" viewBox="0 0 1200 450" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                  <path
                    d="M-50 280C200 120 450 420 750 200C1000 30 1150 180 1250 140"
                    stroke="url(#ribbon-grad-mint)"
                    strokeWidth="16"
                    strokeLinecap="round"
                    opacity="0.75"
                  />
                  <path
                    d="M-50 340C250 180 500 460 800 260C1050 90 1180 240 1250 200"
                    stroke="url(#ribbon-grad-gold)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    opacity="0.65"
                  />
                  <defs>
                    <linearGradient id="ribbon-grad-mint" x1="0" y1="0" x2="1200" y2="400" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#34D399" />
                      <stop offset="0.5" stopColor="#10B981" />
                      <stop offset="1" stopColor="#06B6D4" />
                    </linearGradient>
                    <linearGradient id="ribbon-grad-gold" x1="0" y1="0" x2="1200" y2="400" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#FDE047" />
                      <stop offset="0.6" stopColor="#F59E0B" />
                      <stop offset="1" stopColor="#EF4444" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              {/* Foreground Hero Center Content (Clean without overlapping buttons) */}
              <div className="transform-hero-center-content">
                <div className="transform-brand-logo-lockup">
                  <span className="brand-pams-lowercase">pams</span>
                  <span className="brand-transform-uppercase">TRANSFORM</span>
                </div>

                <p className="transform-hero-tagline-text">
                  India’s #1 sustainable habit building &amp; medical-grade body transformation program
                </p>
              </div>
            </div>

            {/* Dedicated Action Buttons Bar below the Hero Banner */}
            <div className="transform-hero-actions-bar">
              <button
                type="button"
                className="btn-transform-cta-primary"
                onClick={scrollToPlans}
              >
                BOOK FREE CONSULTATION
              </button>
              <button
                type="button"
                className="btn-transform-cta-secondary"
                onClick={scrollToPlans}
              >
                EXPLORE PLANS
              </button>
            </div>

            {/* ============================================================
                2. FOUR STAT PILLAR CARDS WITH REAL IMAGES (Matching Screenshot)
                ============================================================ */}
            <div className="transform-four-stats-grid">
              {TRANSFORM_STATS.map((item) => (
                <div key={item.id} className="transform-stat-card">
                  <div className="stat-card-img-wrap">
                    <img
                      src={item.image}
                      alt={item.label}
                      className="stat-card-bg-img"
                    />
                    <div className="stat-card-gradient-overlay" />
                  </div>

                  <div className="stat-card-badge">
                    <span>{item.badge}</span>
                  </div>

                  <div className="stat-card-content">
                    <div className="stat-giant-number">{item.stat}</div>
                    <h3 className="stat-card-label">{item.label}</h3>
                    <p className="stat-card-desc">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            3. HOW THE TRANSFORMATION WORKS (BENTO PHOTO SHOWCASE)
            ============================================================ */}
        <section className="pams-section transform-how-it-works-section">
          <div className="pams-section-container">
            <div className="pass-pricing-header-row center-header">
              <div className="pass-pricing-header-left">
                <span className="pams-badge-pill transform-pill">✦ SCIENCE-BACKED PROTOCOL</span>
                <h2 className="pass-pricing-main-title">
                  HOW THE <span className="title-highlight">TRANSFORMATION WORKS</span>
                </h2>
                <p className="pass-pricing-subhead">
                  No starvation. No endless cardio. Just proven biometric data, custom macronutrients, and daily coach accountability.
                </p>
              </div>
            </div>

            {/* Bento Grid layout matching reference screenshot */}
            <div className="transform-bento-grid">
              {/* Column 1: Left Stack */}
              <div className="bento-col bento-col-left">
                {/* Top Card: Custom Workout Plans */}
                <div className="bento-card bento-card-photo bento-card-workout">
                  <img
                    src={customWorkoutHomeImg}
                    alt="Custom Workout Plans"
                    className="bento-card-bg-img"
                  />
                  <div className="bento-card-scrim-dark" />
                  <div className="bento-card-content center-aligned">
                    <h3 className="bento-gold-title">Custom Workout Plans</h3>
                    <p className="bento-body-desc">
                      Your coach creates a routine that fits your travel plans, schedule and goals so you never have to guess what to do next.
                    </p>
                  </div>
                </div>

                {/* Bottom Card: Habit Building with Interactive Micro-Prompt */}
                <div className="bento-card bento-card-photo bento-card-habit">
                  <img
                    src={habitSquatsManImg}
                    alt="Habit Compounding"
                    className="bento-card-bg-img"
                  />
                  <div className="bento-card-scrim-soft" />

                  {/* Floating Glassmorphism Habit Widget */}
                  <div className={`bento-habit-float-widget ${habitState ? `habit-${habitState}` : ''}`}>
                    <div className="habit-prompt-top">After every meeting</div>
                    <div className="habit-prompt-main">
                      {habitState === 'done' ? '✓ Completed 5 Squats!' : habitState === 'skipped' ? 'Rescheduled for later' : 'I will do 5 squats'}
                    </div>
                    <div className="habit-prompt-actions">
                      <button
                        type="button"
                        className={`btn-habit-action btn-habit-cancel ${habitState === 'skipped' ? 'active' : ''}`}
                        onClick={() => setHabitState(habitState === 'skipped' ? null : 'skipped')}
                        title="Skip for now"
                        aria-label="Skip habit"
                      >
                        ✕
                      </button>
                      <button
                        type="button"
                        className={`btn-habit-action btn-habit-check ${habitState === 'done' ? 'active' : ''}`}
                        onClick={() => setHabitState(habitState === 'done' ? null : 'done')}
                        title="Mark as completed"
                        aria-label="Complete habit"
                      >
                        ✓
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 2: Center Tall Card (Daily Coach Support & Accountability) */}
              <div className="bento-col bento-col-center">
                <div className="bento-card bento-card-photo bento-card-coach-tall">
                  <img
                    src={coachChatWomanImg}
                    alt="Dedicated 1-on-1 Coach Support"
                    className="bento-card-bg-img"
                  />
                  <div className="bento-card-scrim-center-tall" />

                  {/* Floating Live Coach Accountability Overlay */}
                  <div className="bento-coach-live-overlay">
                    <div className="coach-live-badge">
                      <span className="live-dot" />
                      <span>1-ON-1 COACH ACCOUNTABILITY</span>
                    </div>

                    <div className="coach-chat-bubble-card">
                      <div className="coach-bubble-sender">
                        <span className="coach-avatar-mini">🧘‍♀️</span>
                        <div className="coach-sender-info">
                          <span className="coach-name">Dr. Priya &amp; Coach Sneha</span>
                          <span className="coach-meta">CSCS &amp; Clinical Nutritionist</span>
                        </div>
                      </div>
                      <p className="coach-bubble-text">
                        “Great consistency this week! Phase-2 metabolic deficit &amp; protein targets are synced. Hydrate well before tonight’s session 💪”
                      </p>
                      <div className="coach-quick-tags">
                        <span className="quick-tag">🥗 Macro Target Hit</span>
                        <span className="quick-tag">💧 3L Hydration</span>
                        <span className="quick-tag">🔥 14-Day Streak</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 3: Right Stack */}
              <div className="bento-col bento-col-right">
                {/* Top Card: Tailored Meal Plans */}
                <div className="bento-card bento-card-photo bento-card-nutrition">
                  <img
                    src={tailoredMealPrepImg}
                    alt="Tailored Meal Plans"
                    className="bento-card-bg-img"
                  />
                  <div className="bento-card-scrim-bottom" />
                  <div className="bento-card-content bottom-aligned">
                    <h3 className="bento-gold-title">Tailored Meal Plans</h3>
                    <p className="bento-body-desc">
                      Scientific approach to nutrition with thousands of delicious options to satisfy your taste buds without compromising on your fitness goals.
                    </p>
                  </div>
                </div>

                {/* Bottom Card: Lifestyle Assessment & Biometric Scan Trigger */}
                <div className="bento-card bento-card-audit-qr">
                  <div className="bento-audit-glow-ring" />
                  <div className="bento-audit-top-row">
                    <span className="bento-audit-eyebrow">BIOMETRIC AUDIT</span>
                    <div className="bento-qr-mini-badge">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                        <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                        <rect x="14" y="14" width="7" height="7" rx="1"></rect>
                        <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                      </svg>
                      <span>SCAN / AUDIT</span>
                    </div>
                  </div>

                  <h4 className="bento-audit-title">Free 2-Min Metabolic Assessment</h4>
                  <p className="bento-audit-desc">
                    Get an instant breakdown of your basal metabolic rate, daily caloric deficit, and tailored macro blueprint.
                  </p>

                  <button
                    type="button"
                    className="btn-bento-audit-cta"
                    onClick={scrollToPlans}
                  >
                    <span>START FREE AUDIT</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            4. TRANSFORMATION STORIES & REAL RESULTS
            ============================================================ */}
        <section className="pams-section transform-stories-section">
          <div className="pams-section-container">
            <div className="pass-pricing-header-row center-header">
              <div className="pass-pricing-header-left">
                <span className="pams-badge-pill transform-pill">✦ REAL MEMBERS. REAL RESULTS.</span>
                <h2 className="pass-pricing-main-title">
                  MEMBER <span className="title-highlight">TRANSFORMATION STORIES</span>
                </h2>
                <p className="pass-pricing-subhead">
                  See how real athletes and busy professionals reshaped their health with PAMS Transform.
                </p>
              </div>
            </div>

            {/* Story Switcher Tabs */}
            <div className="transform-story-tabs-row">
              {TRANSFORM_STORIES.map((story, i) => (
                <button
                  key={story.id}
                  type="button"
                  className={`btn-story-tab ${activeStoryIdx === i ? 'active' : ''}`}
                  onClick={() => setActiveStoryIdx(i)}
                >
                  <span className="story-tab-name">{story.name}</span>
                  <span className="story-tab-metric">{story.stats[0].value}</span>
                </button>
              ))}
            </div>

            {/* Active Story Card */}
            <div className="transform-active-story-card">
              <div className="story-visual-side">
                <img
                  src={activeStory.image}
                  alt={activeStory.name}
                  className="story-member-photo"
                />
                <div className="story-photo-gradient" />
                <span className="story-verified-tag">✓ VERIFIED PAMS TRANSFORMATION</span>
              </div>

              <div className="story-text-side">
                <div className="story-header-details">
                  <div>
                    <h3 className="story-person-name">{activeStory.name}, {activeStory.age}</h3>
                    <span className="story-person-job">{activeStory.profession}</span>
                  </div>
                  <span className="story-plan-chip">{activeStory.program}</span>
                </div>

                <div className="story-stats-trio">
                  {activeStory.stats.map((st, idx) => (
                    <div key={idx} className="story-stat-pill">
                      <span className="stat-pill-val">{st.value}</span>
                      <span className="stat-pill-lbl">{st.label}</span>
                    </div>
                  ))}
                </div>

                <blockquote className="story-quote-block">
                  "{activeStory.quote}"
                </blockquote>

                <div className="story-coach-tag">
                  <span>Guided by:</span> <strong>{activeStory.coach}</strong>
                </div>

                <button
                  type="button"
                  className="btn-story-start"
                  onClick={scrollToPlans}
                >
                  START YOUR JOURNEY →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            5. TRANSFORMATION PLANS & PRICING
            ============================================================ */}
        <section className="pams-section transform-pricing-section" id="transform-plans">
          <div className="pams-section-container">
            <div className="pass-pricing-header-row center-header">
              <div className="pass-pricing-header-left">
                <span className="pams-badge-pill transform-pill">💳 TRANSFORMATION TIERS</span>
                <h2 className="pass-pricing-main-title">
                  CHOOSE YOUR <span className="title-highlight">TRANSFORMATION PLAN</span>
                </h2>
                <p className="pass-pricing-subhead">
                  Every plan includes personalized clinical nutrition, CSCS coach guidance, and full app ecosystem access.
                </p>
              </div>
            </div>

            <div className="transform-plans-grid">
              {TRANSFORM_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className={`transform-pricing-card ${plan.popular ? 'popular-card' : ''}`}
                >
                  {plan.popular && (
                    <div className="transform-popular-ribbon">{plan.badge}</div>
                  )}

                  <div className="plan-card-top">
                    <span className="plan-duration-badge">{plan.months} MONTHS</span>
                    <h3 className="plan-name-title">{plan.title}</h3>
                    <div className="plan-price-row">
                      <span className="plan-original-strike">₹{plan.originalPrice}</span>
                      <span className="plan-final-price">₹{plan.discountedPrice}</span>
                      <span className="plan-monthly-text">₹{plan.perMonth} / month*</span>
                    </div>
                  </div>

                  <div className="plan-card-divider" />

                  <ul className="plan-perks-list">
                    {plan.perks.map((perk, idx) => (
                      <li key={idx} className="plan-perk-item">
                        <span className="perk-check">✓</span>
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    className="btn-transform-buy-plan"
                    onClick={() => handleConsultationClick(plan)}
                  >
                    BOOK TRANSFORMATION
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PamsTransformPage;
