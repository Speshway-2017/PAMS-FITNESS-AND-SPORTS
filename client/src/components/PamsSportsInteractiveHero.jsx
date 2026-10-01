import React, { useState } from 'react';
import badmintonSmashImg from '../assets/badminton_smash_exact.jpg';
import swimmingActionImg from '../assets/swimming_action.jpg';
import basketballActionImg from '../assets/basketball_action.jpg';
import pickleballActionImg from '../assets/pickleball_action.jpg';

// Custom Dedicated SVG Icons for Sports Bubbles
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
    label: 'SHUTTLE',
    name: 'BWF Badminton Arena',
    calories: '880 kcal/h',
    exertion: 88,
    speed: '342 km/h',
    speedLabel: 'Smash Velocity',
    metric: 'AI Smash Tracker: 98.4%',
    courtsAvailable: '6 Courts Live',
    image: badmintonSmashImg,
    badge: 'BWF Grade 1',
    icon: <ShuttleIcon />,
    x: 28,
    y: 42,
    size: 78,
  },
  {
    id: 'swimming',
    label: 'SWIMMING',
    name: 'Olympic Heated 50m Pool',
    calories: '780 kcal/h',
    exertion: 82,
    speed: '27°C Heated',
    speedLabel: 'Constant Temp',
    metric: 'Stroke Form: 99.1%',
    courtsAvailable: '8 Lanes Open',
    image: swimmingActionImg,
    badge: 'FINA Certified',
    icon: <SwimmingIcon />,
    x: 64,
    y: 36,
    size: 88,
    isMain: true,
  },
  {
    id: 'basketball',
    label: 'BASKETBALL',
    name: 'FIBA Hardwood Arena',
    calories: '920 kcal/h',
    exertion: 94,
    speed: '10ft Pro Rim',
    speedLabel: 'Spring Hardwood',
    metric: 'Shot Arc AI: 96.8%',
    courtsAvailable: 'Full & 3v3 Config',
    image: basketballActionImg,
    badge: 'FIBA Regulation',
    icon: <BasketballIcon />,
    x: 36,
    y: 68,
    size: 78,
  },
  {
    id: 'pickleball',
    label: 'PICKLEBALL',
    name: 'Tournament Pickleball Arena',
    calories: '650 kcal/h',
    exertion: 74,
    speed: '110 km/h',
    speedLabel: 'Dink & Drive Pace',
    metric: 'Kitchen Zone AI: 97.5%',
    courtsAvailable: '3 Courts Active',
    image: pickleballActionImg,
    badge: 'USA Pickleball',
    icon: <PickleballIcon />,
    x: 72,
    y: 66,
    size: 80,
  },
];

const SPORTS_ACCREDITED_PROGRAMS = [
  { title: 'BWF Smash & Tactical Drills', duration: '4 WEEKS', category: 'High Intensity Rallies' },
  { title: 'Olympic Stroke & Endurance Squad', duration: '8 WEEKS', category: 'Cardio & Lungs Matrix' },
  { title: 'FIBA 3v3 & Shooting Clinics', duration: '12 WEEKS', category: 'Agility & Vertical Jump' },
];

const PamsSportsInteractiveHero = ({ onExplorePass, onBookCourt }) => {
  const [activeSportId, setActiveSportId] = useState('shuttle');
  const [isPlayingRally, setIsPlayingRally] = useState(true);

  const currentSport = SPORTS_HERO_FORMATS.find((s) => s.id === activeSportId) || SPORTS_HERO_FORMATS[0];

  return (
    <section className="sports-interactive-hero-section" aria-label="Interactive Sports Arena Showcase">
      <div className="sports-hero-container">
        {/* Top Kicker Badge */}
        <div className="hero-top-badge-row">
          <div className="hero-badge-pill">
            <span className="badge-pulse-dot" />
            <span>⚡ 4 PRO SPORTS DISCIPLINES: SHUTTLE • SWIMMING • BASKETBALL • PICKLEBALL</span>
          </div>
        </div>

        {/* Main Title */}
        <div className="hero-main-title-wrap">
          <h1 className="hero-super-title">
            NEVER STOP <span className="sports-text-glow">PLAYING.</span>
          </h1>
          <p className="hero-super-desc">
            Experience Olympic heated pools, BWF synthetic shuttle courts, FIBA hardwood basketball arenas, and tournament pickleball courts with live interactive telemetry.
          </p>
        </div>

        {/* 3-Column Interactive Bento Matrix */}
        <div className="interactive-bento-matrix">
          {/* ============================================================
              LEFT COLUMN (2 stacked cards)
              ============================================================ */}
          <div className="interactive-col col-left">
            {/* Top-Left Card: Energy Meter & Calorie Exertion */}
            <div className="interactive-card card-energy-meter">
              <div className="card-top-icon-row">
                <div className="energy-icon-wrap">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="emerald-icon">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="currentColor" fillOpacity="0.25"></polygon>
                  </svg>
                </div>
              </div>

              {/* Clean Single-Palette Segments Meter */}
              <div className="energy-meter-segments">
                {[...Array(12)].map((_, i) => {
                  const filledCount = Math.round((currentSport.exertion / 100) * 12);
                  const isFilled = i < filledCount;
                  return (
                    <span
                      key={i}
                      className={`energy-segment ${isFilled ? 'filled' : ''}`}
                    />
                  );
                })}
              </div>

              <div className="card-copy-block">
                <h3 className="card-block-title">
                  Track court exertion with energy meter
                </h3>
                <p className="card-block-text">
                  Real-time algorithmic match telemetry monitors your heart rate zones, exertion score, and metabolic burn in every {currentSport.label.toLowerCase()} session.
                </p>
              </div>

              <div className="card-footer-pill">
                <span className="live-mini-dot" />
                <span>Active Exertion: <strong>{currentSport.exertion}% Peak ({currentSport.calories})</strong></span>
              </div>
            </div>

            {/* Bottom-Left Card: Live 4K Court Cam & AI Form Tracker */}
            <div 
              className="interactive-card card-live-court-cam"
              onClick={() => setIsPlayingRally(!isPlayingRally)}
              role="button"
              tabIndex={0}
            >
              <img
                src={currentSport.image}
                alt={currentSport.name}
                className={`live-court-bg-img ${isPlayingRally ? 'pulse-motion' : ''}`}
                loading="lazy"
              />
              <div className="live-court-overlay-gradient" />

              <div className="live-court-header-tags">
                <span className="tag-live-red">
                  <span className="live-red-dot" /> LIVE 4K
                </span>
                <span className="tag-ai-form">
                  {currentSport.metric}
                </span>
              </div>

              <div className="live-court-center-play">
                <button type="button" className="btn-play-pause-circle" aria-label="Toggle Live Court Motion">
                  {isPlayingRally ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="6" y="4" width="4" height="16" rx="1.5" />
                      <rect x="14" y="4" width="4" height="16" rx="1.5" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  )}
                </button>
              </div>

              <div className="live-court-footer-label">
                <span className="court-live-name">{currentSport.name}</span>
                <span className="court-live-stat">⚡ {currentSport.speedLabel}: <strong>{currentSport.speed}</strong></span>
              </div>
            </div>
          </div>

          {/* ============================================================
              CENTER COLUMN (Clean Smartphone Stage with Unified Emerald Discs)
              ============================================================ */}
          <div className="interactive-col col-center">
            <div className="interactive-card card-smartphone-stage">
              <div className="stage-device-frame">
                {/* Single Soft Emerald Ambient Halo */}
                <div className="device-ambient-glow-unified" />

                {/* Floating Interactive Sport Discs */}
                <div className="device-bubbles-canvas">
                  {SPORTS_HERO_FORMATS.map((sport) => {
                    const isActive = activeSportId === sport.id;
                    return (
                      <div
                        key={sport.id}
                        className={`sport-interactive-disc ${sport.isMain ? 'main-disc' : ''} ${isActive ? 'active-disc' : ''}`}
                        style={{
                          left: `${sport.x}%`,
                          top: `${sport.y}%`,
                          width: `${sport.size}px`,
                          height: `${sport.size}px`,
                        }}
                        onMouseEnter={() => setActiveSportId(sport.id)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveSportId(sport.id);
                        }}
                        role="button"
                        tabIndex={0}
                      >
                        <span className="disc-icon">{sport.icon}</span>
                        <span className="disc-label">{sport.label}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Device Bottom Hero Counter */}
                <div className="device-bottom-counter">
                  <span className="access-lead">Access to</span>
                  <div className="access-giant-text">
                    4 <span className="sports-gradient-text">PRO ARENAS</span>
                  </div>
                  <span className="access-sub-note">50+ Certified Courts & Olympic Heated Pools</span>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================
              RIGHT COLUMN (2 stacked cards: Progress Tracker & Accredited Programs)
              ============================================================ */}
          <div className="interactive-col col-right">
            {/* Top-Right Card: Calorie & Match Progress Tracker */}
            <div className="interactive-card card-progress-tracker">
              <div className="card-top-icon-row">
                <div className="energy-icon-wrap">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="emerald-icon">
                    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                </div>
              </div>

              <div className="progress-stat-header">
                <div className="progress-big-number">
                  7,400 <span className="stat-unit">Cal</span>
                </div>
                <h3 className="card-block-title">
                  Track your Sports Progress
                </h3>
                <p className="card-block-text">
                  Set dynamic weekly sports milestones, monitor match recovery index, and celebrate court personal bests.
                </p>
              </div>

              {/* Dynamic Clean Emerald Progress Bar */}
              <div className="progress-bar-block">
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: '86%' }} />
                </div>
                <div className="progress-labels-row">
                  <span className="prog-label">Weekly Arena Goal</span>
                  <span className="prog-val">86% Achieved</span>
                </div>
              </div>
            </div>

            {/* Bottom-Right Card: Pro Accredited Programs */}
            <div className="interactive-card card-accredited-programs">
              <div className="programs-header-row">
                <span className="programs-kicker">PROGRAMS</span>
                <span className="pro-accredited-pill">PRO ACCREDITED</span>
              </div>

              <div className="programs-list-rows">
                {SPORTS_ACCREDITED_PROGRAMS.map((prog, idx) => (
                  <div 
                    key={idx} 
                    className="program-item-row"
                    onClick={onBookCourt}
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
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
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

