import React from 'react';

const SECONDARY_NAV_ITEMS = [
  { id: 'elite', label: 'PAMS ELITE', sectionId: 'pams-elite', icon: 'fa-crown', color: '#F59E0B', anim: 'anim-icon-glow' },
  { id: 'pro', label: 'PAMS PRO', sectionId: 'pams-pro', icon: 'fa-bolt', color: '#FF3278', anim: 'anim-icon-pulse' },
  { id: 'programs', label: 'PROGRAMS', sectionId: 'programs', icon: 'fa-dumbbell', color: '#38BDF8', anim: 'anim-icon-float' },
  { id: 'trainers', label: 'TRAINERS', sectionId: 'trainers', icon: 'fa-user-ninja', color: '#10B981', anim: 'anim-icon-pulse' },
  { id: 'transform', label: 'PAMS TRANSFORM', sectionId: 'pams-transform', icon: 'fa-fire', color: '#F43F5E', anim: 'anim-icon-glow' },
];

const SecondaryNavbar = ({ activeSection, onNavigate }) => {
  return (
    <nav className="secondary-navbar" aria-label="Secondary Navigation">
      <div className="secondary-navbar-container">
        <div className="secondary-nav-scroll-wrapper">
          {SECONDARY_NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id || activeSection === item.sectionId;
            return (
              <button
                key={item.id}
                type="button"
                className={`secondary-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => onNavigate(item.sectionId)}
              >
                <span className={`sec-nav-icon ${isActive ? item.anim : ''}`} style={{ color: item.color, fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center' }}>
                  <i className={`fa-solid ${item.icon}`}></i>
                </span>
                <span className="secondary-nav-label">{item.label}</span>
                {isActive && <span className="secondary-nav-indicator" />}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default SecondaryNavbar;

