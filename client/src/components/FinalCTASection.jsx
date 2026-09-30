import React from 'react';

const FinalCTASection = ({ onJoinNow, onExplorePrograms }) => {
  return (
    <section className="pams-final-cta-section">
      <div className="final-cta-ambient-glow" />
      <div className="final-cta-container">
        <div className="final-cta-card">
          <div className="final-cta-content">
            <span className="final-cta-badge">⚡ START YOUR JOURNEY TODAY</span>
            <h2 className="final-cta-title">
              READY TO ELEVATE YOUR <span className="title-highlight">FITNESS & GAME?</span>
            </h2>
            <p className="final-cta-subtitle">
              Join thousands of members crushing their fitness goals, mastering new sports, and transforming their lives with PAMS Fitness & Sports.
            </p>

            <div className="final-cta-buttons">
              <button
                type="button"
                className="btn-final-join"
                onClick={onJoinNow}
              >
                JOIN NOW <span className="arrow-icon">→</span>
              </button>
              <button
                type="button"
                className="btn-final-explore"
                onClick={() => {
                  if (onExplorePrograms) {
                    onExplorePrograms();
                  } else {
                    const el = document.getElementById('programs');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
              >
                EXPLORE ALL PASSES
              </button>
            </div>

            <div className="final-cta-perks">
              <span>✓ Instant Club Pass Activation</span>
              <span>✓ 100% Free Initial Assessment</span>
              <span>✓ Cancel Anytime</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTASection;
