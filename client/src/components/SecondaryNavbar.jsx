import React from 'react';

const SECONDARY_NAV_ITEMS = [
  { id: 'elite', label: 'PAMS ELITE', sectionId: 'pams-elite' },
  { id: 'pro', label: 'PAMS PRO', sectionId: 'pams-pro' },
  { id: 'programs', label: 'PROGRAMS', sectionId: 'programs' },
  { id: 'trainers', label: 'TRAINERS', sectionId: 'trainers' },
  { id: 'transform', label: 'PAMS TRANSFORM', sectionId: 'pams-transform' },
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
