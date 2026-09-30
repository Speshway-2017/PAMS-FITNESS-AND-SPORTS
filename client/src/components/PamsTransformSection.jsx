import React, { useState } from 'react';
import memberRahulImg from '../assets/pams_member_rahul.jpg';
import memberAnanyaImg from '../assets/pams_member_ananya.jpg';
import transformBannerImg from '../assets/pams_transform_banner.jpg';

const TRANSFORMATION_STORIES = [
  {
    id: 'story-rahul',
    name: 'Rahul Mehta',
    age: 29,
    profession: 'Software Architect',
    program: '12 Week Muscle Build & Shred',
    duration: '12 Weeks',
    image: memberRahulImg,
    stats: [
      { label: 'Weight Loss', value: '-14 kg' },
      { label: 'Lean Muscle', value: '+5.2 kg' },
      { label: 'Body Fat', value: '25% → 12%' },
    ],
    testimonial:
      'PAMS completely transformed my lifestyle. Having dedicated trainer guidance on squat mechanics and structured nutrition took away the guesswork. I have more energy and strength than ever!',
    coach: 'Coach Rohit Sharma',
  },
  {
    id: 'story-ananya',
    name: 'Ananya Deshmukh',
    age: 27,
    profession: 'Product Designer',
    program: '8 Week Fat Burn & Toning',
    duration: '8 Weeks',
    image: memberAnanyaImg,
    stats: [
      { label: 'Fat Loss', value: '-11.5 kg' },
      { label: 'Core Strength', value: '+40%' },
      { label: 'Body Fat', value: '28% → 16%' },
    ],
    testimonial:
      'The atmosphere at PAMS is electrifying. Combining HIIT, strength training, and weekend badminton kept me motivated every single day. The before and after speaks for itself!',
    coach: 'Coach Sneha Verma',
  },
];

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Biometric Assessment',
    desc: 'Comprehensive InBody body composition scan, VO2 max endurance test, and orthopedic movement screening.',
    icon: '🔬',
  },
  {
    step: '02',
    title: 'Custom Protocol',
    desc: 'Periodized 12-week workout plan matched with clinical macronutrient diet blueprints for your exact metabolism.',
    icon: '📋',
  },
  {
    step: '03',
    title: 'Coach-Led Execution',
    desc: '1-on-1 coaching sessions, telemetry heart-rate tracking, progressive overload logs, and weekly habit check-ins.',
    icon: '🏋️',
  },
  {
    step: '04',
    title: 'Sustained Mastery',
    desc: 'Measure milestone changes in lean mass, celebrate body transformation, and unlock advanced athletic phases.',
    icon: '🏆',
  },
];

const PamsTransformSection = ({ onStartTransform }) => {
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);

  const handleCta = () => {
    if (onStartTransform) {
      onStartTransform();
    } else {
      const el = document.getElementById('programs');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeStory = TRANSFORMATION_STORIES[activeStoryIdx];

  return (
    <section className="pams-section transform-showcase-section" id="pams-transform">
      <div className="pams-section-container">
        {/* Section Header */}
        <div className="pams-section-header">
          <div className="header-badge-wrap">
            <span className="pams-badge-pill">RESULTS THAT SPEAK</span>
          </div>
          <h2 className="pams-section-title">
            YOUR TRANSFORMATION <span className="title-highlight">STARTS HERE.</span>
          </h2>
          <p className="pams-section-subtitle">
            Science-based nutrition, expert coaching accountability, and structured workouts designed for real, lasting physical changes.
          </p>
        </div>

        {/* Transformation Showcase Card & Stories */}
        <div className="transform-main-showcase">
          {/* Story Selector Bar */}
          <div className="story-selector-tabs">
            {TRANSFORMATION_STORIES.map((story, idx) => (
              <button
                key={story.id}
                type="button"
                className={`story-tab-btn ${idx === activeStoryIdx ? 'active' : ''}`}
                onClick={() => setActiveStoryIdx(idx)}
              >
                <span className="story-avatar-dot">✓</span>
                <span>{story.name} ({story.duration})</span>
                <span className="story-tag-pill">{story.stats[0].value}</span>
              </button>
            ))}
          </div>

          {/* Active Story Spotlight Card */}
          <div className="transform-story-spotlight-card">
            {/* Visual Before/After Split */}
            <div className="story-visual-column">
              <div className="story-image-frame">
                <img
                  src={activeStory.image}
                  alt={`${activeStory.name} Before and After Fitness Transformation`}
                  className="story-before-after-img"
                  loading="lazy"
                />
                <div className="story-image-overlay" />
                <div className="story-pill-badge">
                  <span>✦ VERIFIED PAMS TRANSFORMATION</span>
                </div>
              </div>
            </div>

            {/* Content & Metrics Column */}
            <div className="story-details-column">
              <div className="story-header-info">
                <div className="story-name-group">
                  <h3 className="story-member-name">{activeStory.name}, {activeStory.age}</h3>
                  <span className="story-profession">{activeStory.profession}</span>
                </div>
                <span className="story-program-tag">{activeStory.program}</span>
              </div>

              {/* Big Metrics Grid */}
              <div className="story-metrics-grid">
                {activeStory.stats.map((stat, i) => (
                  <div key={i} className="story-metric-box">
                    <span className="metric-number">{stat.value}</span>
                    <span className="metric-title">{stat.label}</span>
                  </div>
                ))}
              </div>

              {/* Testimonial Quote */}
              <blockquote className="story-quote">
                "{activeStory.testimonial}"
              </blockquote>

              <div className="story-coach-attribution">
                <span>Guided by:</span> <strong>{activeStory.coach}</strong>
              </div>

              {/* Transformation CTA */}
              <div className="story-cta-action">
                <button
                  type="button"
                  className="btn-start-transformation"
                  onClick={handleCta}
                >
                  START YOUR TRANSFORMATION <span className="arrow-icon">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Step Transformation Journey Blueprint */}
        <div className="transform-journey-blueprint">
          <div className="journey-header">
            <h3>THE 4-STEP PAMS TRANSFORMATION BLUEPRINT</h3>
            <p>How we take you from where you are to peak physical condition.</p>
          </div>

          <div className="journey-steps-grid">
            {JOURNEY_STEPS.map((stepItem) => (
              <div key={stepItem.step} className="journey-step-card">
                <div className="step-number-pill">{stepItem.step}</div>
                <div className="step-icon-circle">{stepItem.icon}</div>
                <h4 className="step-card-title">{stepItem.title}</h4>
                <p className="step-card-desc">{stepItem.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PamsTransformSection;
