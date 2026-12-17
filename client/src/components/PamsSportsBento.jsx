import React from 'react';
import court3dImg from '../assets/bento_sports_court.jpg';
import poolImg from '../assets/bento_swimming_pool.jpg';
import badmintonImg from '../assets/badminton_smash_exact.jpg';
import basketballImg from '../assets/basketball_action.jpg';
import pickleballImg from '../assets/pickleball_action.jpg';
import swimmingImg from '../assets/swimming_action.jpg';
import partnerImg from '../assets/bento_playing_partner.jpg';
import proTrainingImg from '../assets/pams_pro_training.jpg';

const PamsSportsBento = ({ onExplorePass, onBookCourt, onFindPartner }) => {
  const handleCoachesClick = () => {
    const levelUpEl = document.getElementById('sports-level-up');
    if (levelUpEl) {
      levelUpEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (onBookCourt) {
      onBookCourt();
    }
  };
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

        {/* 3-Column Bento Grid Layout */}
        <div className="sports-bento-grid">
          {/* LEFT COLUMN */}
          <div className="bento-col bento-col-left">
            {/* CARD 1: UNLIMITED PLAY SESSIONS */}
            <div
              className="bento-card bento-card-photo-feature bento-card-play-sessions"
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
              <img
                src={court3dImg}
                alt="3D Synthetic Sports Court"
                className="bento-feature-bg-img"
                loading="lazy"
              />
              <div className="bento-feature-scrim" />

              <div className="bento-feature-top-row">
                <span className="bento-glass-pill">ALL COURTS</span>
                <span className="bento-corner-arrow" aria-hidden="true">→</span>
              </div>

              <div className="bento-feature-bottom">
                <span className="bento-card-kicker light-kicker">UNLIMITED</span>
                <h3 className="bento-card-heading light-heading">PLAY Sessions</h3>
                <p className="bento-feature-sub">Multi-sport synthetic turf &amp; indoor courts</p>
              </div>
            </div>

            {/* CARD 2: PREMIUM HEATED POOLS */}
            <div
              className="bento-card bento-card-photo-feature bento-card-heated-pools"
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
              <img
                src={poolImg}
                alt="Olympic Heated Swimming Pool"
                className="bento-feature-bg-img"
                loading="lazy"
              />
              <div className="bento-feature-scrim" />

              <div className="bento-feature-top-row">
                <span className="bento-glass-pill">27°C OLYMPIC 50M</span>
                <span className="bento-corner-arrow" aria-hidden="true">→</span>
              </div>

              <div className="bento-feature-bottom">
                <span className="bento-card-kicker light-kicker">PREMIUM</span>
                <h3 className="bento-card-heading light-heading">Heated Pools</h3>
                <p className="bento-feature-sub">8 temperature-controlled competition lanes</p>
              </div>
            </div>
          </div>

          {/* CENTER COLUMN (Tall Feature Card: One Pass For All Your Sports Needs) */}
          <div className="bento-col bento-col-center">
            <div
              className="bento-card bento-card-center-tall"
              onClick={onExplorePass}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (onExplorePass) onExplorePass();
                }
              }}
              role="button"
              tabIndex={0}
            >
              <div className="bento-center-ambient-glow" aria-hidden="true" />

              <div className="bento-card-text-header center-align">
                <span className="bento-center-eyebrow">
                  <span className="bento-eyebrow-dot" />
                  PAMS ALL-ACCESS PASS
                </span>
                <h3 className="bento-center-main-title">
                  One pass for all your{' '}
                  <span className="bento-center-title-accent">sports needs</span>
                </h3>
              </div>

              {/* Clean 2x2 Quad Sport Showcase */}
              <div className="bento-mosaic-grid">
                <div className="bento-mosaic-quad">
                  <div className="bento-mosaic-tile">
                    <img src={badmintonImg} alt="Shuttle Badminton" className="bento-mosaic-img" loading="lazy" />
                    <div className="bento-mosaic-scrim" />
                    <span className="bento-mosaic-tag">Shuttle</span>
                  </div>
                  <div className="bento-mosaic-tile">
                    <img src={pickleballImg} alt="Pickleball Arena" className="bento-mosaic-img" loading="lazy" />
                    <div className="bento-mosaic-scrim" />
                    <span className="bento-mosaic-tag">Pickleball</span>
                  </div>
                  <div className="bento-mosaic-tile">
                    <img src={basketballImg} alt="FIBA Basketball" className="bento-mosaic-img" loading="lazy" />
                    <div className="bento-mosaic-scrim" />
                    <span className="bento-mosaic-tag">Basketball</span>
                  </div>
                  <div className="bento-mosaic-tile">
                    <img src={swimmingImg} alt="Olympic Aquatics" className="bento-mosaic-img" loading="lazy" />
                    <div className="bento-mosaic-scrim" />
                    <span className="bento-mosaic-tag">Aquatics</span>
                  </div>
                </div>
              </div>

              {/* Bottom Pass Perks & CTA */}
              <div className="bento-center-footer">
                <div className="bento-center-stats-row">
                  <span className="bento-center-stat-chip">50+ Courts</span>
                  <span className="bento-center-stat-chip">4 Sports</span>
                  <span className="bento-center-stat-chip">Priority Slot</span>
                </div>
                <button
                  type="button"
                  className="bento-center-cta-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onExplorePass) onExplorePass();
                  }}
                >
                  <span>Explore Sports Pass</span>
                  <span className="bento-cta-arrow" aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="bento-col bento-col-right">
            {/* CARD 4: GUIDED SESSIONS WITH EXPERT COACHES */}
            <div
              className="bento-card bento-card-photo-feature bento-card-coaches-photo"
              onClick={handleCoachesClick}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCoachesClick();
                }
              }}
              role="button"
              tabIndex={0}
            >
              <img
                src={proTrainingImg}
                alt="Guided Sessions with Expert Coaches"
                className="bento-feature-bg-img"
                loading="lazy"
              />
              <div className="bento-feature-scrim" />

              <div className="bento-feature-top-row">
                <span className="bento-glass-pill">ACCREDITED PROS</span>
                <span className="bento-corner-arrow" aria-hidden="true">→</span>
              </div>

              <div className="bento-feature-bottom">
                <span className="bento-card-kicker light-kicker">GUIDED SESSIONS WITH</span>
                <h3 className="bento-card-heading light-heading">Expert Coaches</h3>
                <p className="bento-feature-sub">BWF Shuttle • FINA Aquatics • FIBA Hardwood</p>
              </div>
            </div>

            {/* CARD 5: GUARANTEED PLAYING PARTNER */}
            <div
              className="bento-card bento-card-photo-feature bento-card-partner"
              onClick={onFindPartner}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (onFindPartner) onFindPartner();
                }
              }}
              role="button"
              tabIndex={0}
            >
              <img
                src={partnerImg}
                alt="Guaranteed Playing Partner"
                className="bento-feature-bg-img"
                loading="lazy"
              />
              <div className="bento-feature-scrim partner-scrim" />

              <div className="bento-feature-top-row">
                <span className="bento-glass-pill">SKILL MATCHMAKING</span>
                <span className="bento-corner-arrow" aria-hidden="true">→</span>
              </div>

              <div className="bento-feature-bottom">
                <span className="bento-card-kicker light-kicker">GUARANTEED</span>
                <h3 className="bento-card-heading light-heading">Playing Partner</h3>
                <p className="bento-feature-sub">Matched by skill level &amp; preferred court slot</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PamsSportsBento;
