import React from 'react';

/**
 * Mobile bottom navigation dock shared by Trainer Dashboards.
 * Layout: Dashboard, Sessions, raised center '+' FAB, Customers, Settings.
 */
const TrainerMobileBottomBar = ({ activeTab = 'dashboard', theme = 'sports', onSelect, onFabClick }) => {
  const isGym = theme === 'gym';
  const activeColor = isGym ? '#EA580C' : '#059669';

  const handleSelect = (id) => {
    if (onSelect) onSelect(id);
  };

  const handleFab = () => {
    if (onFabClick) onFabClick();
    else handleSelect('customers');
  };

  const isDash = activeTab === 'dashboard';
  const isSess = activeTab === 'sessions';
  const isCust = activeTab === 'customers';
  const isRep = activeTab === 'reports';
  const isProf = activeTab === 'profile' || activeTab === 'settings';

  return (
    <nav
      className={`pams-trainer-bottom-bar ${isGym ? 'theme-gym' : ''}`}
      aria-label="Trainer Mobile Navigation"
    >
      {/* 1. Dashboard */}
      <button
        type="button"
        className={`trainer-bottom-tab-btn ${isDash ? 'is-active' : ''}`}
        onClick={() => handleSelect('dashboard')}
        aria-current={isDash ? 'page' : undefined}
      >
        <span className="trainer-bottom-tab-icon" aria-hidden="true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill={isDash ? activeColor : 'none'}
            stroke={isDash ? activeColor : '#334155'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5z" />
          </svg>
        </span>
        <span className="trainer-bottom-tab-label">Dashboard</span>
      </button>

      {/* 2. Sessions */}
      <button
        type="button"
        className={`trainer-bottom-tab-btn ${isSess ? 'is-active' : ''}`}
        onClick={() => handleSelect('sessions')}
        aria-current={isSess ? 'page' : undefined}
      >
        <span className="trainer-bottom-tab-icon" aria-hidden="true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isSess ? activeColor : '#334155'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="17" rx="2.5" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="9.5" x2="21" y2="9.5" />
            <rect x="7" y="13" width="3" height="3" rx="0.6" fill={isSess ? activeColor : '#334155'} />
          </svg>
        </span>
        <span className="trainer-bottom-tab-label">Sessions</span>
      </button>

      {/* 3. Center Raised Green '+' FAB + Customers Label */}
      <button
        type="button"
        className={`trainer-bottom-fab-btn ${isCust ? 'is-active' : ''}`}
        onClick={handleFab}
        aria-label="Customers"
        aria-current={isCust ? 'page' : undefined}
      >
        <span className={`trainer-bottom-fab ${isCust ? 'is-active' : ''}`} aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.7" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </span>
        <span className="trainer-bottom-tab-label">Customers</span>
      </button>

      {/* 4. Reports */}
      <button
        type="button"
        className={`trainer-bottom-tab-btn ${isRep ? 'is-active' : ''}`}
        onClick={() => handleSelect('reports')}
        aria-current={isRep ? 'page' : undefined}
      >
        <span className="trainer-bottom-tab-icon" aria-hidden="true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isRep ? activeColor : '#334155'}
            strokeWidth="2.4"
            strokeLinecap="round"
          >
            <line x1="6" y1="19" x2="6" y2="13" />
            <line x1="12" y1="19" x2="12" y2="8" />
            <line x1="18" y1="19" x2="18" y2="11" />
          </svg>
        </span>
        <span className="trainer-bottom-tab-label">Reports</span>
      </button>

      {/* 5. Profile */}
      <button
        type="button"
        className={`trainer-bottom-tab-btn ${isProf ? 'is-active' : ''}`}
        onClick={() => handleSelect('profile')}
        aria-current={isProf ? 'page' : undefined}
      >
        <span className="trainer-bottom-tab-icon" aria-hidden="true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isProf ? activeColor : '#334155'}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="8" r="4" fill={isProf ? activeColor : 'none'} />
            <path d="M5 20a7 7 0 0 1 14 0" fill={isProf ? activeColor : 'none'} />
          </svg>
        </span>
        <span className="trainer-bottom-tab-label">Profile</span>
      </button>
    </nav>
  );
};

export default TrainerMobileBottomBar;
