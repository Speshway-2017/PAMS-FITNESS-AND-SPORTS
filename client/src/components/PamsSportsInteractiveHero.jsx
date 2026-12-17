import React, { useState } from 'react';
import badmintonSmashImg from '../assets/badminton_smash_exact.jpg';
import swimmingActionImg from '../assets/swimming_action.jpg';
import basketballActionImg from '../assets/basketball_action.jpg';
import pickleballActionImg from '../assets/pickleball_action.jpg';

const ShuttleIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L15 8L12 11L9 8L12 2Z" />
    <path d="M12 11V22" />
    <path d="M7 16L12 22L17 16" />
    <circle cx="12" cy="5" r="1.5" fill="currentColor" />
  </svg>
);

const SwimmingIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="7" cy="6" r="2.5" />
    <path d="M2 12h20" />
    <path d="M2 16c2 1 4 1 6 0s4-1 6 0 4 1 6 0" />
    <path d="M2 20c2 1 4 1 6 0s4-1 6 0 4 1 6 0" />
    <path d="M9 12l2-4 3 2 4-2" />
  </svg>
);

const BasketballIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3v18" />
    <path d="M3 12h18" />
    <path d="M5.5 5.5c4.5 4.5 4.5 8.5 0 13" />
    <path d="M18.5 5.5c-4.5 4.5-4.5 8.5 0 13" />
  </svg>
);

const PickleballIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 4H10C7.79086 4 6 5.79086 6 8V12C6 14.2091 7.79086 16 10 16H14C16.2091 16 18 14.2091 18 12V8C18 5.79086 16.2091 4 14 4Z" />
    <path d="M12 16V21" />
    <circle cx="10" cy="8" r="1" fill="currentColor" />
    <circle cx="14" cy="8" r="1" fill="currentColor" />
    <circle cx="12" cy="11" r="1" fill="currentColor" />
  </svg>
);

const SPORTS_HERO_FORMATS = [
  {
    id: 'shuttle',
    label: 'Shuttle',
    shortTag: '6 Courts Live',
    name: 'BWF Badminton Arena',
    calories: '880 kcal/h',
    exertion: 88,
    speed: '342 km/h',
    speedLabel: 'Smash Velocity',
    metric: 'AI Form: 98.4%',
    courtsAvailable: '6 Courts Live',
    weeklyTargetCal: '6,800',
    weeklyGoalPct: 84,
    image: badmintonSmashImg,
    badge: 'BWF Grade 1',
    icon: <ShuttleIcon />,
  },
  {
    id: 'swimming',
    label: 'Swimming',
    shortTag: '8 Lanes Open',
    name: 'Olympic Heated 50m Pool',
    calories: '780 kcal/h',
    exertion: 82,
    speed: '27°C Heated',
    speedLabel: 'Constant Temp',
    metric: 'Stroke Form: 99.1%',
    courtsAvailable: '8 Lanes Open',
    weeklyTargetCal: '6,200',
    weeklyGoalPct: 79,
    image: swimmingActionImg,
    badge: 'FINA Certified',
    icon: <SwimmingIcon />,
  },
  {
    id: 'basketball',
    label: 'Basketball',
    shortTag: 'Full & 3v3',
    name: 'FIBA Hardwood Arena',
    calories: '920 kcal/h',
    exertion: 94,
    speed: '10ft Pro Rim',
    speedLabel: 'Spring Hardwood',
    metric: 'Shot Arc: 96.8%',
    courtsAvailable: 'Full & 3v3 Config',
    weeklyTargetCal: '7,400',
    weeklyGoalPct: 86,
    image: basketballActionImg,
    badge: 'FIBA Regulation',
    icon: <BasketballIcon />,
  },
  {
    id: 'pickleball',
    label: 'Pickleball',
    shortTag: '3 Courts Active',
    name: 'Tournament Pickleball Arena',
    calories: '650 kcal/h',
    exertion: 74,
    speed: '110 km/h',
    speedLabel: 'Dink & Drive Pace',
    metric: 'Kitchen AI: 97.5%',
    courtsAvailable: '3 Courts Active',
    weeklyTargetCal: '5,400',
    weeklyGoalPct: 91,
    image: pickleballActionImg,
    badge: 'USA Pickleball',
    icon: <PickleballIcon />,
  },
];

const SPORTS_ACCREDITED_PROGRAMS = [
  { title: 'BWF Smash & Tactical Drills', duration: '4 WKS', category: 'High Intensity Rallies' },
  { title: 'Olympic Stroke & Endurance Squad', duration: '8 WKS', category: 'Cardio & Lungs Matrix' },
  { title: 'FIBA 3v3 & Shooting Clinics', duration: '12 WKS', category: 'Agility & Vertical Jump' },
];

const PamsSportsInteractiveHero = ({ onExplorePass, onBookCourt }) => {
  const [activeSportId, setActiveSportId] = useState('basketball');

  const currentSport =
    SPORTS_HERO_FORMATS.find((s) => s.id === activeSportId) || SPORTS_HERO_FORMATS[0];

  return (
    <section className="sports-interactive-hero-section" aria-label="Interactive Sports Arena Showcase">
      <div className="sports-hero-container">
        {/* Top Kicker Badge */}
        <div className="hero-top-badge-row">
          <div className="hero-badge-pill">
            <span className="badge-pulse-dot" />
            <span>4 PRO SPORTS DISCIPLINES • SHUTTLE • SWIMMING • BASKETBALL • PICKLEBALL</span>
          </div>
        </div>

        {/* Main Title */}
        <div className="hero-main-title-wrap">
          <h1 className="hero-super-title">
            NEVER STOP <span className="sports-text-glow">PLAYING.</span>
          </h1>
          <p className="hero-super-desc">
            Olympic heated pools, BWF synthetic shuttle courts, FIBA hardwood arenas, and tournament pickleball courts with real-time performance telemetry.
          </p>
        </div>

        {/* 3-Column Bento Matrix */}
        <div className="interactive-bento-matrix">
          {/* LEFT COLUMN */}
          <div className="interactive-col col-left">
            {/* Top-Left Card: Court Exertion Telemetry */}
            <div className="interactive-card card-energy-meter">
              <div className="card-header-meta-row">
                <div className="card-header-left-group">
                  <div className="energy-icon-wrap">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="emerald-icon">
                      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="currentColor" fillOpacity="0.22" />
                    </svg>
                  </div>
                  <span className="bento-kicker-label">EXERTION METER</span>
                </div>
                <span className="bento-metric-badge">{currentSport.exertion}% PEAK</span>
              </div>

              <div className="energy-meter-segments" aria-label={`Exertion level ${currentSport.exertion} percent`}>
                {[...Array(12)].map((_, i) => {
                  const filledCount = Math.round((currentSport.exertion / 100) * 12);
                  return (
                    <span
                      key={i}
                      className={`energy-segment ${i < filledCount ? 'filled' : ''}`}
                    />
                  );
                })}
              </div>

              <div className="card-copy-block">
                <h3 className="card-block-title">
                  Track {currentSport.label.toLowerCase()} exertion live
                </h3>
                <p className="card-block-text">
                  Monitor heart rate zones, explosive sprint output, and metabolic burn across every {currentSport.label.toLowerCase()} match.
                </p>
              </div>

              <div className="card-footer-pill">
                <span className="live-mini-dot" />
                <span>Burn Rate: <strong>{currentSport.calories}</strong></span>
              </div>
            </div>

            {/* Bottom-Left Card: Clean Editorial Arena Card */}
            <div
              className="interactive-card card-live-court-cam"
              onClick={onBookCourt}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (onBookCourt) onBookCourt();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`Book ${currentSport.name}`}
            >
              <img
                src={currentSport.image}
                alt={currentSport.name}
                className="live-court-bg-img"
                loading="lazy"
              />
              <div className="live-court-overlay-gradient" />

              <div className="live-court-header-tags">
                <span className="tag-arena-badge">{currentSport.badge}</span>
                <span className="tag-ai-form">{currentSport.metric}</span>
              </div>

              <div className="live-court-footer-row">
                <div className="live-court-footer-label">
                  <span className="court-live-name">{currentSport.name}</span>
                  <span className="court-live-stat">
                    {currentSport.speedLabel}: <strong>{currentSport.speed}</strong>
                  </span>
                </div>
                <span className="court-card-arrow" aria-hidden="true">→</span>
              </div>
            </div>
          </div>

          {/* CENTER COLUMN: Interactive 2x2 Arena Hub */}
          <div className="interactive-col col-center">
            <div className="interactive-card card-smartphone-stage">
              <div className="arena-hub-header">
                <div className="arena-hub-pill">
                  <span className="live-mini-dot" />
                  <span>SELECT SPORT ARENA</span>
                </div>
                <span className="arena-hub-count">50+ Courts &amp; Pools</span>
              </div>

              <div className="arena-selector-grid" role="tablist" aria-label="Choose sport discipline">
                {SPORTS_HERO_FORMATS.map((sport) => {
                  const isActive = activeSportId === sport.id;
                  return (
                    <button
                      key={sport.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`arena-sport-tile ${isActive ? 'active' : ''}`}
                      onMouseEnter={() => setActiveSportId(sport.id)}
                      onClick={() => setActiveSportId(sport.id)}
                    >
                      <span className="arena-tile-icon">{sport.icon}</span>
                      <strong className="arena-tile-label">{sport.label}</strong>
                      <span className="arena-tile-meta">{sport.shortTag}</span>
                    </button>
                  );
                })}
              </div>

              <div className="arena-hub-footer-card">
                <div className="arena-hub-footer-info">
                  <span className="access-lead">ACCESS TO</span>
                  <div className="access-giant-text">
                    4 <span className="sports-gradient-text">PRO ARENAS</span>
                  </div>
                  <span className="access-sub-note">
                    Active: <strong>{currentSport.name}</strong> • {currentSport.courtsAvailable}
                  </span>
                </div>
                <button
                  type="button"
                  className="arena-hub-quick-book"
                  onClick={onBookCourt}
                >
                  Book →
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="interactive-col col-right">
            {/* Top-Right Card: Weekly Progress Tracker */}
            <div className="interactive-card card-progress-tracker">
              <div className="card-header-meta-row">
                <div className="card-header-left-group">
                  <div className="energy-icon-wrap">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className="emerald-icon">
                      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                    </svg>
                  </div>
                  <span className="bento-kicker-label">WEEKLY MILESTONE</span>
                </div>
                <span className="bento-metric-badge">{currentSport.weeklyGoalPct}% GOAL</span>
              </div>

              <div className="progress-stat-header">
                <div className="progress-big-number">
                  {currentSport.weeklyTargetCal} <span className="stat-unit">kcal</span>
                </div>
                <h3 className="card-block-title">
                  Track your Sports Progress
                </h3>
                <p className="card-block-text">
                  Set weekly arena milestones, track match recovery index, and hit new court personal bests.
                </p>
              </div>

              <div className="progress-bar-block">
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${currentSport.weeklyGoalPct}%` }} />
                </div>
                <div className="progress-labels-row">
                  <span className="prog-label">Weekly Arena Goal</span>
                  <span className="prog-val">{currentSport.weeklyGoalPct}% Achieved</span>
                </div>
              </div>
            </div>

            {/* Bottom-Right Card: Pro Accredited Programs */}
            <div className="interactive-card card-accredited-programs">
              <div className="programs-header-row">
                <span className="programs-kicker">TRAINING PROGRAMS</span>
                <span className="pro-accredited-pill">PRO ACCREDITED</span>
              </div>

              <div className="programs-list-rows">
                {SPORTS_ACCREDITED_PROGRAMS.map((prog, idx) => (
                  <div
                    key={idx}
                    className="program-item-row"
                    onClick={onBookCourt}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (onBookCourt) onBookCourt();
                      }
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="program-info-left">
                      <strong className="program-title">{prog.title}</strong>
                      <span className="program-sub-cat">{prog.category}</span>
                    </div>
                    <span className="program-duration-badge">{prog.duration}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Hero Bottom CTA Action Buttons */}
        <div className="hero-bottom-actions-row">
          <button
            type="button"
            className="btn-sports-hero-primary"
            onClick={onExplorePass}
          >
            <span>GET SPORTS PASS</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
          <button
            type="button"
            className="btn-sports-hero-secondary"
            onClick={onBookCourt}
          >
            BOOK A COURT SLOT
          </button>
        </div>
      </div>
    </section>
  );
};

export default PamsSportsInteractiveHero;
