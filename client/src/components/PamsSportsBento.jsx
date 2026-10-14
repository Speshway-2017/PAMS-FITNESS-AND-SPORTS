import React from 'react';
import court3dImg from '../assets/bento_sports_court.jpg';
import poolImg from '../assets/bento_swimming_pool.jpg';
import badmintonImg from '../assets/badminton_smash_exact.jpg';
import basketballImg from '../assets/basketball_action.jpg';
import pickleballImg from '../assets/pickleball_action.jpg';
import partnerImg from '../assets/bento_playing_partner.jpg';

const PamsSportsBento = ({ onExplorePass, onBookCourt, onFindPartner }) => {
  return (
    <section className="pams-sports-bento-section" id="sports-bento">
      <div className="sports-bento-container">
        {/* Section Header */}
        <div className="sports-bento-header">
          <div className="bento-badge-pill">
            <span className="bento-badge-dot" />
            <span>ALL-ACCESS SPORTS PASS</span>
          </div>
          <h2 className="sports-bento-title">
            ONE PASS. <span className="text-emerald-glow">UNLIMITED ARENA PLAY.</span>
          </h2>
          <p className="sports-bento-subtitle">
            Play, train, and compete across certified synthetic shuttle courts, heated Olympic pools, FIBA hardwood basketball, and indoor pickleball.
          </p>
        </div>

        {/* 3-Column Bento Grid Layout matching Reference Design */}
        <div className="sports-bento-grid">
          {/* ============================================================
              LEFT COLUMN (2 Cards: Unlimited Play Sessions & Heated Pools)
              ============================================================ */}
          <div className="bento-col bento-col-left">
            {/* CARD 1: UNLIMITED PLAY SESSIONS */}
            <div 
              className="bento-card bento-card-play-sessions"
              onClick={onBookCourt}
              role="button"
              tabIndex={0}
            >
              <div className="bento-card-text-header center-align">
                <span className="bento-card-kicker">UNLIMITED</span>
                <h3 className="bento-card-heading emerald-text">PLAY Sessions</h3>
              </div>

              <div className="court-visual-wrapper">
                <img
                  src={court3dImg}
                  alt="3D Synthetic Sports Court"
                  className="bento-court-3d-img"
                  loading="lazy"
                />
              </div>
            </div>

            {/* CARD 2: PREMIUM HEATED POOLS */}
            <div 
              className="bento-card bento-card-heated-pools"
              onClick={onBookCourt}
              role="button"
              tabIndex={0}
            >
              <div className="bento-pool-icon-center">
                <svg className="bento-swimmer-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor">
                  {/* Swimmer head & arm */}
                  <circle cx="32" cy="18" r="4.5" stroke="currentColor" strokeWidth="2.5" />
                  <path d="M22 28L32 23L44 26L50 20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  {/* Ripples / Waves */}
                  <path d="M14 36C18 33 22 33 26 36C30 39 34 39 38 36C42 33 46 33 50 36" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M14 43C18 40 22 40 26 43C30 46 34 46 38 43C42 40 46 40 50 43" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M14 50C18 47 22 47 26 50C30 53 34 53 38 50C42 47 46 47 50 50" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </div>

              <div className="bento-card-text-header center-align mt-auto">
                <span className="bento-card-kicker">PREMIUM</span>
                <h3 className="bento-card-heading emerald-text">Heated Pools</h3>
              </div>
            </div>
          </div>

          {/* ============================================================
              CENTER COLUMN (Tall Feature Card: One Pass For All Your Sports Needs)
              ============================================================ */}
          <div className="bento-col bento-col-center">
            <div 
              className="bento-card bento-card-center-tall"
              onClick={onExplorePass}
              role="button"
              tabIndex={0}
            >
              <div className="bento-card-text-header center-align">
                <h3 className="bento-center-main-title emerald-text">
                  One pass for all your sports needs
                </h3>
              </div>

              {/* Crosshair Frame with Corner Accent Blocks */}
              <div className="bento-crosshair-container">
                {/* 4 Colored Corner Blocks */}
                <div className="crosshair-corner corner-tl" />
                <div className="crosshair-corner corner-tr" />
                <div className="crosshair-corner corner-bl" />
                <div className="crosshair-corner corner-br" />

                {/* Inner Grid with Sports Photos */}
                <div className="crosshair-inner-content">
                  {/* Top Row: 2 Sports (Shuttle Badminton & Pickleball/Basketball) */}
                  <div className="crosshair-top-row">
                    <div className="crosshair-photo-box">
                      <img src={badmintonImg} alt="Shuttle Badminton" className="crosshair-photo" />
                    </div>
                    <div className="crosshair-photo-box">
                      <img src={pickleballImg} alt="Pickleball" className="crosshair-photo" />
                    </div>
                  </div>

                  {/* Bottom Row: Full width Swimming Pool */}
                  <div className="crosshair-bottom-row">
                    <div className="crosshair-photo-box full-width">
                      <img src={poolImg} alt="Olympic Swimming Pool" className="crosshair-photo" />
                    </div>
                  </div>

                  {/* Minimalist NEVER STOP PLAYING Ticker with Pink Toggle */}
                  <div className="crosshair-brand-row">
                    <div className="brand-ticker-text">
                      <span className="ticker-sub">N E V E R &nbsp; S T O P</span>
                      <span className="ticker-main">P L A Y I N G</span>
                    </div>
                    <div className="ticker-pill-toggle">
                      <div className="ticker-pill-knob" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================
              RIGHT COLUMN (2 Cards: Expert Coaches & Guaranteed Playing Partner)
              ============================================================ */}
          <div className="bento-col bento-col-right">
            {/* CARD 4: GUIDED SESSIONS WITH EXPERT COACHES */}
            <div 
              className="bento-card bento-card-coaches"
              onClick={onBookCourt}
              role="button"
              tabIndex={0}
            >
              <div className="bento-card-text-header center-align">
                <span className="bento-card-kicker">Guided sessions with</span>
                <h3 className="bento-card-heading emerald-text">EXPERT COACHES</h3>
              </div>

              <div className="bento-coach-icon-center">
                <div className="coach-cap-sparkles-wrap">
                  <svg className="bento-coach-cap-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor">
                    {/* Cap profile outline */}
                    <path 
                      d="M18 36C18 24.9543 26.9543 16 38 16C46.8366 16 54.341 21.7252 56.9647 29.7424L58 33H48C46 33 44 35 44 37V40C44 44.4183 40.4183 48 36 48C30.4772 48 26 43.5228 26 38" 
                      stroke="currentColor" 
                      strokeWidth="2.6" 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                    />
                    {/* Visor curve */}
                    <path 
                      d="M26 32C18 32 10 35 6 39L14 41C18 41 22 39 26 36V32Z" 
                      stroke="currentColor" 
                      strokeWidth="2.6" 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                    />
                    {/* Chin / neck curve */}
                    <path 
                      d="M32 48C32 53 36 56 41 56C46 56 49 52 49 46" 
                      stroke="currentColor" 
                      strokeWidth="2.6" 
                      strokeLinecap="round" 
                    />
                  </svg>
                  {/* Sparkle Stars */}
                  <div className="coach-cap-stars">
                    <span className="cap-star star-1">✦</span>
                    <span className="cap-star star-2">✦</span>
                    <span className="cap-star star-3">✦</span>
                  </div>
                </div>
              </div>
            </div>

            {/* CARD 5: GUARANTEED PLAYING PARTNER */}
            <div 
              className="bento-card bento-card-partner"
              onClick={onFindPartner}
              role="button"
              tabIndex={0}
            >
              <div className="bento-card-visual-bg">
                <img
                  src={partnerImg}
                  alt="Guaranteed Playing Partner"
                  className="bento-partner-bg-img"
                  loading="lazy"
                />
                <div className="bento-partner-overlay-gradient" />
              </div>

              <div className="bento-partner-content center-align">
                <span className="bento-card-kicker partner-kicker">GUARANTEED</span>
                <h3 className="bento-card-heading emerald-text partner-heading">Playing partner</h3>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PamsSportsBento;
