import React from 'react';

const SECONDARY_NAV_ITEMS = [
  { id: 'elite', label: 'PAMS Elite', count: '1094', sectionId: 'pams-elite' },
  { id: 'pro', label: 'PAMS Pro', count: '66', sectionId: 'pams-pro' },
  { id: 'programs', label: 'Programs', count: '38', sectionId: 'programs' },
  { id: 'trainers', label: 'Trainers', count: '51', sectionId: 'trainers' },
  { id: 'transform', label: 'PAMS Transform', count: '24', sectionId: 'pams-transform' },
];

const SecondaryNavbar = ({ activeSection, onNavigate }) => {
  const handleTabClick = (sectionId) => {
    if (onNavigate) {
      onNavigate(sectionId);
    }
  };

  return (
    <nav className="secondary-navbar" aria-label="Secondary Navigation">
      <div className="secondary-navbar-container">
        {/* Category Tabs with Underline Bar: PAMS Elite, PAMS Pro, Programs, Trainers, PAMS Transform */}
        <div className="secondary-category-tabs-bar">
          {SECONDARY_NAV_ITEMS.map((item) => {
            const isActive =
              activeSection === item.id ||
              activeSection === item.sectionId ||
              (item.id === 'elite' && (!activeSection || activeSection === 'fitness' || activeSection === 'home'));

            return (
              <button
                key={item.id}
                type="button"
                className={`secondary-cat-tab-btn ${isActive ? 'active' : ''}`}
                onClick={() => handleTabClick(item.sectionId)}
              >
                <span className="cat-tab-label">{item.label}</span>
                <span className="cat-tab-count">({item.count})</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default SecondaryNavbar;
