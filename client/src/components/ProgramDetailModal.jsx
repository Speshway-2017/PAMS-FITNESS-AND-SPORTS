import React from 'react';

const ProgramDetailModal = ({ isOpen, onClose, program, onEnroll }) => {
  if (!isOpen || !program) return null;

  return (
    <div className="program-modal-backdrop" onClick={onClose}>
      <div className="program-modal-container" onClick={(e) => e.stopPropagation()}>
        <button className="program-modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        <div className="program-modal-hero" style={{ backgroundImage: `url(${program.image})` }}>
          <div className="program-modal-overlay" />
          <div className="program-modal-hero-content">
            <span className="program-badge-pill">{program.category || 'Fitness Program'}</span>
            <h2>{program.name}</h2>
            <div className="program-meta-chips">
              <span>⏱️ {program.duration}</span>
              <span>⚡ {program.difficulty}</span>
              <span>🔥 {program.caloriesBurn || '550-750 kcal/session'}</span>
            </div>
          </div>
        </div>

        <div className="program-modal-body">
          <div className="program-section-block">
            <h4>Overview & Objective</h4>
            <p>{program.description}</p>
          </div>

          <div className="program-highlights-grid">
            <div className="highlight-item">
              <span className="highlight-icon">🎯</span>
              <div>
                <strong>Primary Goal</strong>
                <p>{program.goal || 'Hypertrophy, Strength & Metabolic Recomposition'}</p>
              </div>
            </div>
            <div className="highlight-item">
              <span className="highlight-icon">📅</span>
              <div>
                <strong>Schedule Frequency</strong>
                <p>{program.frequency || '4 - 5 Days / Week • 45-60 Mins'}</p>
              </div>
            </div>
            <div className="highlight-item">
              <span className="highlight-icon">👨‍🏫</span>
              <div>
                <strong>Lead Coach</strong>
                <p>{program.coach || 'NSCA Master Certified Coach'}</p>
              </div>
            </div>
            <div className="highlight-item">
              <span className="highlight-icon">🥗</span>
              <div>
                <strong>Nutrition Blueprint</strong>
                <p>{program.nutritionIncluded ? 'Bespoke Macro Plan Included' : 'Custom Diet Guidelines'}</p>
              </div>
            </div>
          </div>

          <div className="program-curriculum-block">
            <h4>Program Phase Breakdown</h4>
            <div className="curriculum-phases">
              <div className="phase-card">
                <span className="phase-tag">PHASE 01</span>
                <strong>Foundation & Movement Mechanics</strong>
                <p>Establishing baseline strength, mobility checkpoints, and metabolic conditioning.</p>
              </div>
              <div className="phase-card">
                <span className="phase-tag">PHASE 02</span>
                <strong>Progressive Overload & Intensity</strong>
                <p>Increasing compound load volumes, hypertrophy stimulus, and sports agility drills.</p>
              </div>
              <div className="phase-card">
                <span className="phase-tag">PHASE 03</span>
                <strong>Peak Performance & Body Recomp</strong>
                <p>Consolidating peak strength output, deep conditioning, and body composition transformation.</p>
              </div>
            </div>
          </div>

          <div className="program-modal-footer">
            <div className="program-price-info">
              <span className="price-label">Included with</span>
              <strong className="price-val">PAMS Pro & Elite Passes</strong>
            </div>
            <div className="program-modal-actions">
              <button
                type="button"
                className="btn-program-enroll"
                onClick={() => {
                  onClose();
                  onEnroll(program);
                }}
              >
                Enroll in Program →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgramDetailModal;
