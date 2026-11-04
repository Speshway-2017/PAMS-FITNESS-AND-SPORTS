const fs = require('fs');

const filePath = 'client/src/components/sports/SportsSuperAdminDashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Target the header from <header className="pams-merged-topbar"> to </header>
const headerRegex = /<header className="pams-merged-topbar">[\s\S]*?<\/header>/;

const newHeader = `<header className="pams-modern-topbar">
        {/* Brand Section (Left): PAMS.ARENA / SPORTS ARENA STUDIO */}
        <div className="topbar-brand-section">
          <div className="pams-brand-badge" onClick={onBackToHome}>
            <div className="brand-gem-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
                <line x1="12" y1="22" x2="12" y2="15.5" />
                <polyline points="22 8.5 12 15.5 2 8.5" />
              </svg>
            </div>
            <div className="brand-text-block">
              <span className="brand-name">PAMS<span className="brand-accent-dot" style={{ color: '#10B981' }}>.</span>ARENA</span>
              <span className="brand-role-tag" style={{ color: '#10B981' }}>
                SPORTS ARENA STUDIO
              </span>
            </div>
          </div>
        </div>

        {/* Center Navbar: HOME | FITNESS | SPORTS (SPORTS in GREEN) */}
        <nav className="topbar-center-nav" aria-label="Category Navigation">
          <button
            type="button"
            className="topbar-nav-link"
            onClick={onBackToHome}
          >
            HOME
          </button>
          <button
            type="button"
            className="topbar-nav-link"
            onClick={() => onSwitchCategory && onSwitchCategory('fitness')}
          >
            FITNESS
          </button>
          <button
            type="button"
            className="topbar-nav-link sports-green-active"
            onClick={() => onSwitchCategory && onSwitchCategory('sports')}
            style={{ color: '#10B981', fontWeight: 800 }}
          >
            SPORTS
          </button>
        </nav>

        {/* Right Actions: Clean Profile Avatar Circle (Search bar, Arena button, Super Admin text removed) */}
        <div className="topbar-actions-section">
          <div
            className="topbar-user-avatar"
            title={currentUser?.email || 'Super Admin'}
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            style={{ position: 'relative', cursor: 'pointer' }}
          >
            <i className="fa-solid fa-user" style={{ fontSize: '1rem', color: '#FFFFFF' }}></i>

            {showProfileMenu && (
              <div className="sports-profile-dropdown-menu">
                <div style={{ padding: '10px 16px', borderBottom: '1px solid #F1F5F9' }}>
                  <strong style={{ display: 'block', fontSize: '0.85rem', color: '#0F172A' }}>
                    {currentUser?.name || 'Super Admin'}
                  </strong>
                  <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                    {currentUser?.email || 'abhigangamolla@gmail.com'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSwitchCategory && onSwitchCategory('fitness')}
                  style={{ width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '0.82rem', color: '#334155', display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <i className="fa-solid fa-dumbbell" style={{ color: '#FF3278' }}></i>
                  Switch to Gym & Fitness
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  style={{ width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '0.82rem', color: '#EF4444', display: 'flex', alignItems: 'center', gap: 8, borderTop: '1px solid #F1F5F9' }}
                >
                  <i className="fa-solid fa-arrow-right-from-bracket"></i>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>`;

if (headerRegex.test(content)) {
  content = content.replace(headerRegex, newHeader);
  fs.writeFileSync(filePath, content);
  console.log('Successfully updated SportsSuperAdminDashboard.jsx with clean topbar');
} else {
  console.error('Header regex did not match');
}

