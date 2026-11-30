import React, { useState } from 'react';
import groupWorkoutImg from '../assets/pams_group_workout_card.jpg';
import trainerAvatarImg from '../assets/trainer_rohit_exact.jpg';

// Dedicated SVG Icons for the workout format bubbles matching the screenshot
const YogaIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="5" r="2" fill="currentColor" />
    <path d="M4 19c2-2 4-3 8-3s6 1 8 3" />
    <path d="M7 16l3-6 2 3 2-3 3 6" />
  </svg>
);

const HiitIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="14" cy="4" r="2" fill="currentColor" />
    <path d="M6 19l4-4 2 2 4-6" />
    <path d="M11 11l3-3 4 2" />
    <path d="M6 12l4-2" />
    <path d="M16 15l3 5" />
  </svg>
);

const HrxIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="4" r="2" fill="currentColor" />
    <path d="M12 7v6l4 2" />
    <path d="M8 10l4 2 4-2" />
    <path d="M9 19l3-4 3 4" />
  </svg>
);

const DanceIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="4" r="2" fill="currentColor" />
    <path d="M9 8c2-2 4-2 6 0l2 4-4 2" />
    <path d="M13 14v6l4-2" />
    <path d="M11 14l-3 4" />
  </svg>
);

// Formats excluding boxing as requested
const WORKOUT_FORMATS = [
  { id: 'yoga', label: 'YOGA', icon: <YogaIcon />, x: 22, y: 45, size: 74 },
  { id: 'hiit', label: 'HIIT', icon: <HiitIcon />, x: 50, y: 44, size: 96, isMain: true },
  { id: 'hrx', label: 'HRX', icon: <HrxIcon />, x: 33, y: 68, size: 70 },
  { id: 'dance', label: 'DANCE', icon: <DanceIcon />, x: 67, y: 68, size: 80 },
];

const PamsFeatureBento = ({ onNavigateFitness, onNavigateGyms, onOpenClassDetail }) => {
  const [activeBubble, setActiveBubble] = useState('hiit');

  const handleClick = (targetId = 'fitness') => {
    if (onNavigateFitness) {
      onNavigateFitness(targetId);
    } else {
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBubbleClick = (formatId) => {
    setActiveBubble(formatId);
    if (onOpenClassDetail) {
      onOpenClassDetail(formatId);
    } else {
      handleClick('group-classes');
    }
  };

  return (
    <section className="pams-feature-bento-section" aria-label="PAMS Features and Workout Formats">
      <div className="bento-container">
        <div className="bento-grid-3col">
          {/* ============================================================
              LEFT COLUMN (2 stacked cards)
              ============================================================ */}
          <div className="bento-left-col">
            {/* Top-Left Card: Unlimited access to 300+ ELITE & PRO GYMS */}
            <div
              className="bento-card card-gym-access"
              onClick={() => (onNavigateGyms ? onNavigateGyms() : handleClick('membership'))}
              role="button"
              tabIndex={0}
              aria-label="Unlimited access to 300+ Elite and Pro Gyms"
            >
              <div className="card-access-content">
                <span className="access-lead-text">Unlimited access to</span>
                <div className="access-big-number">300+</div>
                <span className="access-sub-label">ELITE & PRO GYMS</span>
              </div>
              <div className="card-subtle-glow" />
            </div>

            {/* Bottom-Left Card: At center Group Classes */}
            <div
              className="bento-card card-group-classes"
              onClick={() => handleClick('group-classes')}
              role="button"
              tabIndex={0}
              aria-label="At center Group Classes"
            >
              <img
                src={groupWorkoutImg}
                alt="At center Group Classes"
                className="group-classes-bg-img"
                loading="lazy"
              />
              <div className="group-classes-overlay-grad" />
              <div className="group-classes-text-wrap">
                <h3 className="group-classes-title">
                  At center Group<br />Classes
                </h3>
              </div>
            </div>
          </div>

          {/* ============================================================
              MIDDLE TALL CARD: Multiple workout formats
              ============================================================ */}
          <div
            className="bento-card card-workout-formats"
            onClick={() => handleClick('group-classes')}
            role="button"
            tabIndex={0}
            aria-label="Multiple workout formats"
          >
            <div className="formats-header">
              <h3 className="formats-title">
                Multiple workout<br />formats
              </h3>
            </div>

            {/* Constellation of Floating Workout Format Discs matching Screenshot */}
            <div className="formats-bubbles-field">
              {/* Background ambient circular halos */}
              <div className="bubble-ambient-halo halo-1" />
              <div className="bubble-ambient-halo halo-2" />
              <div className="bubble-ambient-halo halo-3" />

              {WORKOUT_FORMATS.map((format) => {
                const isActive = activeBubble === format.id;
                return (
                  <div
                    key={format.id}
                    className={`workout-bubble-pill ${format.isMain ? 'main-bubble' : ''} ${isActive ? 'active' : ''}`}
                    style={{
                      left: `${format.x}%`,
                      top: `${format.y}%`,
                      width: `${format.size}px`,
                      height: `${format.size}px`,
                    }}
                    onMouseEnter={() => setActiveBubble(format.id)}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBubbleClick(format.id);
                    }}
                  >
                    <span className="bubble-icon-wrap">{format.icon}</span>
                    <span className="bubble-label">{format.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ============================================================
              RIGHT COLUMN (2 stacked cards)
              ============================================================ */}
          <div className="bento-right-col">
            {/* Top-Right Card: AT HOME LIVE WORKOUTS */}
            <div
              className="bento-card card-at-home"
              onClick={() => handleClick('programs')}
              role="button"
              tabIndex={0}
              aria-label="At Home Live Workouts"
            >
              <div className="at-home-badge-icon">
                {/* 3D Sparkling Gold Diamond SVG with facet reflections & sparkles */}
                <svg width="60" height="52" viewBox="0 0 60 52" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M17 4L3 20L30 49L57 20L43 4H17Z"
                    fill="url(#diamond-gold-grad)"
                    stroke="#F59E0B"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M17 4L30 20L43 4M30 20V49M3 20H57M17 4L3 20M43 4L57 20"
                    stroke="#FFF2C6"
                    strokeWidth="1.2"
                    strokeOpacity="0.8"
                  />
                  {/* Sparkle 1 */}
                  <path d="M52 3L53.5 7L57.5 8.5L53.5 10L52 14L50.5 10L46.5 8.5L50.5 7L52 3Z" fill="#FFFBEB" />
                  {/* Sparkle 2 */}
                  <path d="M10 8L11 10.5L13.5 11.5L11 12.5L10 15L9 12.5L6.5 11.5L9 10.5L10 8Z" fill="#FFE58F" />
                  <defs>
                    <linearGradient id="diamond-gold-grad" x1="3" y1="4" x2="57" y2="49" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#FCD34D" />
                      <stop offset="0.45" stopColor="#F59E0B" />
                      <stop offset="0.85" stopColor="#D97706" />
                      <stop offset="1" stopColor="#92400E" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              <div className="at-home-content">
                <h3 className="at-home-headline">AT HOME</h3>
                <span className="at-home-sublabel">LIVE WORKOUTS</span>
              </div>
            </div>

            {/* Bottom-Right Card: SMART Workout plans with Animated Audio Soundwave */}
            <div
              className="bento-card card-smart-plans"
              onClick={() => handleClick('programs')}
              role="button"
              tabIndex={0}
              aria-label="Smart Workout Plans"
            >
              <div className="smart-coach-wave-row">
                <div className="soundwave-left" aria-hidden="true">
                  <span className="wave-bar w-1" />
                  <span className="wave-bar w-2" />
                  <span className="wave-bar w-3" />
                  <span className="wave-bar w-4" />
                  <span className="wave-bar w-2" />
                </div>

                <div className="coach-avatar-circle">
                  <img
                    src={trainerAvatarImg}
                    alt="Master Coach"
                    className="coach-avatar-photo"
                  />
                  <div className="coach-ring-glow" />
                </div>

                <div className="soundwave-right" aria-hidden="true">
                  <span className="wave-bar w-2" />
                  <span className="wave-bar w-4" />
                  <span className="wave-bar w-3" />
                  <span className="wave-bar w-2" />
                  <span className="wave-bar w-1" />
                </div>
              </div>

              <div className="smart-plans-content">
                <span className="smart-pill-tag">SMART</span>
                <h3 className="smart-plans-headline">Workout plans</h3>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PamsFeatureBento;
