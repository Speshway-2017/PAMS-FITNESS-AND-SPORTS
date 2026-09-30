import React, { useState } from 'react';
import yogaImg from '../assets/group_class_yoga.jpg';

// Workout format pills for the center phone showcase (Strictly NO Boxing)
const APP_FORMATS = [
  { id: 'yoga', label: 'YOGA', icon: '🧘', x: 22, y: 18, size: 68, color: '#818CF8' },
  { id: 'hiit', label: 'HIIT', icon: '⚡', x: 58, y: 16, size: 84, color: '#C084FC', isMain: true },
  { id: 'strength', label: 'STRENGTH', icon: '🏋️', x: 80, y: 34, size: 64, color: '#F59E0B' },
  { id: 'hrx', label: 'HRX', icon: '🏃', x: 26, y: 38, size: 76, color: '#A855F7' },
  { id: 'dance', label: 'DANCE', icon: '💃', x: 64, y: 44, size: 78, color: '#F43F5E' },
  { id: 'mobility', label: 'MOBILITY', icon: '🤸', x: 38, y: 58, size: 66, color: '#10B981' },
];

const PRO_PROGRAM_TRACKS = [
  {
    id: 'belly-burn',
    title: 'Belly Burn & Core Shred',
    gradientClass: 'grad-pink-magenta',
    duration: '4 WEEKS',
    tag: 'High Intensity',
  },
  {
    id: 'weight-loss',
    title: 'Weight Loss & Lean Tone',
    gradientClass: 'grad-cyan-indigo',
    duration: '8 WEEKS',
    tag: 'Metabolic Matrix',
  },
  {
    id: 'hypertrophy',
    title: 'Hypertrophy Peak',
    gradientClass: 'grad-amber-gold',
    duration: '12 WEEKS',
    tag: 'Muscle Mass',
  },
  {
    id: 'speed-agility',
    title: 'Speed, Power & Agility',
    gradientClass: 'grad-emerald-teal',
    duration: '6 WEEKS',
    tag: 'Athletic Conditioning',
  },
];

const PamsProTelemetryBento = ({ onExplorePrograms, onOpenPricing }) => {
  const [activeFormat, setActiveFormat] = useState('hiit');
  const [isPlayingDemo, setIsPlayingDemo] = useState(true);

  return (
    <section className="pams-section pams-pro-telemetry-section" aria-label="PAMS Pro Smart Telemetry & Ecosystem">
      <div className="pams-section-container">
        {/* Section Header */}
        <div className="pass-pricing-header-row center-header">
          <div className="pass-pricing-header-left">
            <span className="pams-badge-pill pro-telemetry-pill">📊 SMART TELEMETRY & APP ECOSYSTEM</span>
            <h2 className="pass-pricing-main-title">
              DATA-DRIVEN FITNESS <span className="title-highlight">AT YOUR FINGERTIPS</span>
            </h2>
            <p className="pass-pricing-subhead">
              Track energy expenditure, heart rate intensity, live form feedback, and explore 5K+ on-demand workouts with the PAMS Connected Experience.
            </p>
          </div>
        </div>

        {/* 5-Card Telemetry Bento Grid */}
        <div className="pro-telemetry-bento-grid">
          {/* ============================================================
              LEFT COLUMN (2 stacked cards)
              ============================================================ */}
          <div className="telemetry-col telemetry-left-col">
            {/* Top-Left Card: Energy Meter & Calorie Burn */}
            <div className="telemetry-card card-energy-meter">
              <div className="energy-icon-wrapper">
                <div className="energy-glow-backdrop" />
                <div className="energy-bolt-icon">
                  <svg width="44" height="44" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M13 2L3 14H12L11 22L21 10H12L13 2Z"
                      fill="url(#lightning-grad-pro)"
                      stroke="#E879F9"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <defs>
                      <linearGradient id="lightning-grad-pro" x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#F472B6" />
                        <stop offset="0.5" stopColor="#C084FC" />
                        <stop offset="1" stopColor="#9333EA" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>

              {/* Animated Segmented Energy Meter Bar */}
              <div className="energy-meter-track" aria-label="Energy Output: 88%">
                {[...Array(14)].map((_, i) => {
                  const isActive = i < 11;
                  const isPeak = i >= 8 && i < 11;
                  return (
                    <span
                      key={i}
                      className={`meter-segment ${isActive ? 'active' : ''} ${isPeak ? 'peak' : ''}`}
                      style={{ animationDelay: `${i * 0.08}s` }}
                    />
                  );
                })}
              </div>

              <div className="energy-card-body">
                <h3 className="telemetry-card-title">
                  Track calorie burn with<br />energy meter
                </h3>
                <p className="telemetry-card-desc">
                  Real-time algorithmic biometric telemetry monitors your heart rate zones, exertion score, and metabolic burn in every session.
                </p>
              </div>

              <div className="energy-card-stat-pill">
                <span className="stat-dot-pulse" />
                <span className="stat-text">Active Exertion: <strong>88% Peak</strong></span>
              </div>
            </div>

            {/* Bottom-Left Card: Live 4K Studio Workout View */}
            <div
              className="telemetry-card card-studio-stream"
              onClick={() => setIsPlayingDemo(!isPlayingDemo)}
              role="button"
              tabIndex={0}
              aria-label="Live Studio Workout Stream"
            >
              <div className="studio-stream-img-wrap">
                <img
                  src={yogaImg}
                  alt="Live Studio Stream Workout"
                  className="studio-stream-img"
                  loading="lazy"
                />
                <div className="studio-stream-gradient-overlay" />
              </div>

              {/* Top Stream Badges */}
              <div className="studio-stream-top-bar">
                <span className="stream-live-pill">
                  <span className="red-live-dot" /> LIVE 4K
                </span>
                <span className="stream-ai-pill">AI Form: 98.4%</span>
              </div>

              {/* Center Play Button Overlay */}
              <div className="studio-play-overlay">
                <div className={`stream-play-circle ${isPlayingDemo ? 'playing' : ''}`}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    {isPlayingDemo ? (
                      <>
                        <rect x="6" y="4" width="4" height="16" rx="1" />
                        <rect x="14" y="4" width="4" height="16" rx="1" />
                      </>
                    ) : (
                      <polygon points="5 3 19 12 5 21 5 3" />
                    )}
                  </svg>
                </div>
              </div>

              {/* Bottom Stream Telemetry HUD */}
              <div className="studio-stream-bottom-hud">
                <div className="hud-metric">
                  <span className="hud-label">Heart Rate</span>
                  <span className="hud-val">142 BPM</span>
                </div>
                <div className="hud-metric">
                  <span className="hud-label">Cadence</span>
                  <span className="hud-val">34 Reps</span>
                </div>
                <div className="hud-metric">
                  <span className="hud-label">Burn</span>
                  <span className="hud-val">380 kcal</span>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================
              MIDDLE COLUMN: Tall Phone App Ecosystem Showcase
              ============================================================ */}
          <div className="telemetry-col telemetry-middle-col">
            <div className="telemetry-card card-app-showcase">
              {/* Phone Device Frame */}
              <div className="phone-device-frame">
                {/* Top Speaker / Dynamic Island Notch */}
                <div className="phone-top-notch">
                  <div className="phone-camera-lens" />
                  <div className="phone-speaker-bar" />
                </div>

                {/* Phone Screen Canvas */}
                <div className="phone-screen-canvas">
                  {/* Ambient Background Light Halos */}
                  <div className="phone-ambient-halo halo-purple" />
                  <div className="phone-ambient-halo halo-pink" />
                  <div className="phone-ambient-halo halo-cyan" />

                  {/* Floating Workout Formats Constellation */}
                  <div className="phone-formats-constellation">
                    {APP_FORMATS.map((fmt) => {
                      const isSelected = activeFormat === fmt.id;
                      return (
                        <div
                          key={fmt.id}
                          className={`app-format-disc ${fmt.isMain ? 'main-disc' : ''} ${isSelected ? 'selected' : ''}`}
                          style={{
                            left: `${fmt.x}%`,
                            top: `${fmt.y}%`,
                            width: `${fmt.size}px`,
                            height: `${fmt.size}px`,
                          }}
                          onMouseEnter={() => setActiveFormat(fmt.id)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveFormat(fmt.id);
                          }}
                          role="button"
                          tabIndex={0}
                          aria-label={`Format: ${fmt.label}`}
                        >
                          <span className="format-disc-icon">{fmt.icon}</span>
                          <span className="format-disc-label">{fmt.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom Massive Highlight Typography matching screenshot */}
                  <div className="phone-bottom-focal-typography">
                    <span className="access-lead-text">Access to</span>
                    <div className="access-5k-number">5K+</div>
                    <span className="access-sub-text">
                      On-Demand Workouts, Live Classes &amp; Training Plans
                    </span>
                  </div>

                  {/* Micro App Navigation Dock */}
                  <div className="phone-micro-dock">
                    <span className="dock-item active">🔥 Today</span>
                    <span className="dock-item">📋 Plans</span>
                    <span className="dock-item">📊 Stats</span>
                    <span className="dock-item">👤 Profile</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================
              RIGHT COLUMN (2 stacked cards)
              ============================================================ */}
          <div className="telemetry-col telemetry-right-col">
            {/* Top-Right Card: Calorie Burn Progress Milestone */}
            <div className="telemetry-card card-progress-tracker">
              <div className="progress-flame-circle-wrap">
                <div className="flame-radial-glow" />
                <div className="flame-icon-circle">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M12 2C10.5 5.5 12.5 8 10 11C8.5 7.5 7 9 7 12C7 15.866 10.134 19 14 19C17.866 19 21 15.866 21 12C21 8.5 18 6 16.5 7.5C16.5 4 14.5 2 12 2Z"
                      fill="url(#flame-grad-pro)"
                    />
                    <path
                      d="M11 13C10.5 14 11 15 12 16C13 15 14 14.5 14 13.5C14 12 13 11 12 11.5C11 12 11 12.5 11 13Z"
                      fill="#FFFBEB"
                    />
                    <defs>
                      <linearGradient id="flame-grad-pro" x1="7" y1="2" x2="21" y2="19" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FBBF24" />
                        <stop offset="0.4" stopColor="#F97316" />
                        <stop offset="0.8" stopColor="#EF4444" />
                        <stop offset="1" stopColor="#BE185D" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>

              {/* Calorie Stat Typography */}
              <div className="progress-cal-highlight">
                <span className="cal-big-value">7,400</span>
                <span className="cal-unit-text">Cal</span>
              </div>

              <div className="progress-card-body">
                <h3 className="telemetry-card-title">Track your Progress</h3>
                <p className="telemetry-card-desc">
                  Set dynamic weekly calorie milestones, monitor muscle recovery index, and celebrate personal bests.
                </p>
              </div>

              {/* Progress Bar with milestone ticks */}
              <div className="progress-meter-container">
                <div className="progress-meter-bar">
                  <div className="progress-meter-fill" style={{ width: '86%' }} />
                </div>
                <div className="progress-meter-labels">
                  <span>Weekly Goal</span>
                  <strong className="goal-pct">86% Achieved</strong>
                </div>
              </div>
            </div>

            {/* Bottom-Right Card: Structured Targeted Programs */}
            <div className="telemetry-card card-programs-hub">
              <div className="programs-hub-header">
                <span className="programs-hub-label">Programs</span>
                <span className="programs-pro-badge">PRO ACCREDITED</span>
              </div>

              {/* Vibrant Program Titles matching reference */}
              <div className="programs-tracks-list">
                {PRO_PROGRAM_TRACKS.map((prog) => (
                  <div key={prog.id} className="program-track-item">
                    <div className="program-track-left">
                      <h4 className={`program-track-name ${prog.gradientClass}`}>
                        {prog.title}
                      </h4>
                      <span className="program-track-tag">{prog.tag}</span>
                    </div>
                    <span className="program-track-duration">{prog.duration}</span>
                  </div>
                ))}
              </div>

              {/* Action Link */}
              <button
                type="button"
                className="btn-telemetry-explore-programs"
                onClick={onExplorePrograms || onOpenPricing}
              >
                <span>EXPLORE ALL PROGRAMS</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PamsProTelemetryBento;
