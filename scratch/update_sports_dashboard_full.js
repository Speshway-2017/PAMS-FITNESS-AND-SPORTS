const fs = require('fs');

const filePath = 'client/src/components/sports/SportsSuperAdminDashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Update initial membersSubView to 'admin'
content = content.replace(
  "const [membersSubView, setMembersSubView] = useState('all');",
  "const [membersSubView, setMembersSubView] = useState('admin');"
);

// 2. Wrap return statement with sports-dashboard-outer and insert modern topbar
const oldReturnStart = `  return (
    <div className="sports-admin-root">`;

const newReturnStart = `  return (
    <div className="sports-dashboard-outer">
      {/* ===================================================================
          1. TOP NAVIGATION BAR (SLEEK DARK BAR WITH CATEGORY SWITCHER)
          =================================================================== */}
      <header className="pams-modern-topbar">
        <div className="topbar-brand-section">
          <div className="pams-brand-badge" onClick={onBackToHome} style={{ cursor: 'pointer' }}>
            <div className="brand-gem-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5" />
                <line x1="12" y1="22" x2="12" y2="15.5" />
                <polyline points="22 8.5 12 15.5 2 8.5" />
              </svg>
            </div>
            <div className="brand-text-block">
              <span className="brand-name">PAMS<span className="brand-accent-dot" style={{ color: '#10B981' }}>.</span>ARENA</span>
              <span className="brand-role-tag" style={{ color: '#10B981' }}>
                SUPER ADMIN STUDIO
              </span>
            </div>
          </div>
        </div>

        {/* Center Navigation: HOME | FITNESS | SPORTS */}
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
            className="topbar-nav-link active"
            onClick={() => onSwitchCategory && onSwitchCategory('sports')}
            style={{ color: '#10B981' }}
          >
            SPORTS
          </button>
        </nav>

        <div className="topbar-actions-section">
          {/* Profile Avatar */}
          <div
            className="topbar-user-avatar"
            title={currentUser?.email || 'Super Admin'}
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            style={{ cursor: 'pointer' }}
          >
            <i className="fa-solid fa-user" style={{ fontSize: '1rem', color: '#FFFFFF' }}></i>
          </div>
        </div>
      </header>

      {/* Main Body with Fixed Sidebar & Scrollable Canvas */}
      <div className="sports-admin-root">`;

if (content.includes(oldReturnStart)) {
  content = content.replace(oldReturnStart, newReturnStart);
  console.log('2. Inserted modern topbar and sports-dashboard-outer.');
} else {
  console.warn('2. Could not find oldReturnStart!');
}

// 3. Update the closing tag at the end of the component
// The last line before '}' is '</div>' for sports-admin-root. We need an extra '</div>' for sports-dashboard-outer
const oldReturnEnd = `      {showAddAdminModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(5px)'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: 14,
            padding: 26,
            width: '92%',
            maxWidth: 500,
            boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
            border: '1px solid #E2E8F0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: '#D1FAE5', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="fa-solid fa-shield-halved"></i>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0F172A' }}>
                    Add Sports Administrator
                  </h3>
                  <span style={{ fontSize: '0.76rem', color: '#64748B' }}>Assign administrator authority for Sports Arenas</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddAdminModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#94A3B8' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAdminSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Administrator Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Varma"
                  value={newAdminForm.name}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, name: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Official Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ramesh.sports@pams.in"
                  value={newAdminForm.email}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, email: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Contact Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={newAdminForm.phone}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, phone: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Auto-Generated Secure Password
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    required
                    value={newAdminForm.password}
                    onChange={(e) => setNewAdminForm({ ...newAdminForm, password: e.target.value })}
                    style={{ flex: 1, padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem', fontFamily: 'monospace', fontWeight: 700, letterSpacing: 1 }}
                  />
                  <button
                    type="button"
                    onClick={() => setNewAdminForm({ ...newAdminForm, password: generateAutoPassword() })}
                    title="Generate New Password"
                    style={{ padding: '9px 14px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#F1F5F9', cursor: 'pointer', color: '#475569' }}
                  >
                    <i className="fa-solid fa-arrows-rotate"></i>
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                <input
                  type="checkbox"
                  id="sendCredsEmail"
                  checked={newAdminForm.sendEmail}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, sendEmail: e.target.checked })}
                  style={{ width: 16, height: 16, accentColor: '#10B981' }}
                />
                <label htmlFor="sendCredsEmail" style={{ fontSize: '0.8rem', color: '#475569', cursor: 'pointer' }}>
                  Dispatch credentials email to administrator via SMTP
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                <button
                  type="button"
                  onClick={() => setShowAddAdminModal(false)}
                  style={{ padding: '9px 16px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: 'pointer', fontWeight: 600, color: '#475569' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adminCreating}
                  className="sports-btn-primary"
                  style={{ padding: '9px 20px' }}
                >
                  {adminCreating ? 'Creating Admin...' : 'Create Sports Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}`;

const newReturnEnd = `      {showAddAdminModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(5px)'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: 14,
            padding: 26,
            width: '92%',
            maxWidth: 500,
            boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
            border: '1px solid #E2E8F0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: '#D1FAE5', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="fa-solid fa-shield-halved"></i>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0F172A' }}>
                    Add Sports Administrator
                  </h3>
                  <span style={{ fontSize: '0.76rem', color: '#64748B' }}>Assign administrator authority for Sports Arenas</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddAdminModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#94A3B8' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAdminSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Administrator Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Varma"
                  value={newAdminForm.name}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, name: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Official Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ramesh.sports@pams.in"
                  value={newAdminForm.email}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, email: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Contact Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={newAdminForm.phone}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, phone: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Auto-Generated Secure Password
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    required
                    value={newAdminForm.password}
                    onChange={(e) => setNewAdminForm({ ...newAdminForm, password: e.target.value })}
                    style={{ flex: 1, padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem', fontFamily: 'monospace', fontWeight: 700, letterSpacing: 1 }}
                  />
                  <button
                    type="button"
                    onClick={() => setNewAdminForm({ ...newAdminForm, password: generateAutoPassword() })}
                    title="Generate New Password"
                    style={{ padding: '9px 14px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#F1F5F9', cursor: 'pointer', color: '#475569' }}
                  >
                    <i className="fa-solid fa-arrows-rotate"></i>
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                <input
                  type="checkbox"
                  id="sendCredsEmail"
                  checked={newAdminForm.sendEmail}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, sendEmail: e.target.checked })}
                  style={{ width: 16, height: 16, accentColor: '#10B981' }}
                />
                <label htmlFor="sendCredsEmail" style={{ fontSize: '0.8rem', color: '#475569', cursor: 'pointer' }}>
                  Dispatch credentials email to administrator via SMTP
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                <button
                  type="button"
                  onClick={() => setShowAddAdminModal(false)}
                  style={{ padding: '9px 16px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: 'pointer', fontWeight: 600, color: '#475569' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adminCreating}
                  className="sports-btn-primary"
                  style={{ padding: '9px 20px' }}
                >
                  {adminCreating ? 'Creating Admin...' : 'Create Sports Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  </div>
  );
}`;

if (content.includes(oldReturnEnd)) {
  content = content.replace(oldReturnEnd, newReturnEnd);
  console.log('3. Updated return closing tags for sports-dashboard-outer.');
} else {
  console.warn('3. Could not find oldReturnEnd!');
}

// 4. Update the sidebar navigation:
// - Sports: remove Categories!
// - Members: remove All Members!
// - Remove Trainers!
const oldSidebarNavBlock = `          {/* Sports Dropdown (All Sports & Categories - NO Add Sport!) */}
          <div className="sports-submenu-group">
            <button
              type="button"
              className={\`sports-nav-btn \${activeNav === 'sports' ? 'active' : ''}\`}
              onClick={() => {
                setActiveNav('sports');
                setSportsSubmenuOpen(!sportsSubmenuOpen);
              }}
            >
              <div className="sports-nav-btn-left">
                <i className="fa-solid fa-trophy nav-icon"></i>
                <span>Sports</span>
              </div>
              <i className={\`fa-solid fa-chevron-down submenu-caret \${sportsSubmenuOpen ? 'open' : ''}\`}></i>
            </button>

            {sportsSubmenuOpen && (
              <div className="sports-submenu-items">
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'sports' && sportsSubView === 'all' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('sports');
                    setSportsSubView('all');
                    setSelectedSportCategory('All');
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>All Sports</span>
                </button>
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'sports' && sportsSubView === 'categories' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('sports');
                    setSportsSubView('categories');
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Categories</span>
                </button>
              </div>
            )}
          </div>

          {/* Bookings */}
          <button
            type="button"
            className={\`sports-nav-btn \${activeNav === 'bookings' ? 'active' : ''}\`}
            onClick={() => setActiveNav('bookings')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-calendar-days nav-icon"></i>
              <span>Bookings</span>
            </div>
            <span className="sports-nav-badge">3,210</span>
          </button>

          {/* Members Dropdown (Admin, Receptionist, Coach, Athletes) */}
          <div className="sports-submenu-group">
            <button
              type="button"
              className={\`sports-nav-btn \${activeNav === 'members' ? 'active' : ''}\`}
              onClick={() => {
                setActiveNav('members');
                setMembersSubmenuOpen(!membersSubmenuOpen);
              }}
            >
              <div className="sports-nav-btn-left">
                <i className="fa-solid fa-users nav-icon"></i>
                <span>Members</span>
              </div>
              <i className={\`fa-solid fa-chevron-down submenu-caret \${membersSubmenuOpen ? 'open' : ''}\`}></i>
            </button>

            {membersSubmenuOpen && (
              <div className="sports-submenu-items">
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'all' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('all');
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>All Members</span>
                </button>
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'admin' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('admin');
                    setAccordionOpen((prev) => ({ ...prev, admin: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Admin</span>
                </button>
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'receptionist' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('receptionist');
                    setAccordionOpen((prev) => ({ ...prev, receptionist: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Receptionist</span>
                </button>
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'coach' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('coach');
                    setAccordionOpen((prev) => ({ ...prev, coach: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Coach</span>
                </button>
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'athletes' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('athletes');
                    setAccordionOpen((prev) => ({ ...prev, athletes: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Athletes</span>
                </button>
              </div>
            )}
          </div>

          {/* Trainers */}
          <button
            type="button"
            className={\`sports-nav-btn \${activeNav === 'trainers' ? 'active' : ''}\`}
            onClick={() => setActiveNav('trainers')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-dumbbell nav-icon"></i>
              <span>Trainers</span>
            </div>
          </button>`;

const newSidebarNavBlock = `          {/* Sports Dropdown (All Sports - NO Categories) */}
          <div className="sports-submenu-group">
            <button
              type="button"
              className={\`sports-nav-btn \${activeNav === 'sports' ? 'active' : ''}\`}
              onClick={() => {
                setActiveNav('sports');
                setSportsSubView('all');
                setSelectedSportCategory('All');
                setSportsSubmenuOpen(!sportsSubmenuOpen);
              }}
            >
              <div className="sports-nav-btn-left">
                <i className="fa-solid fa-trophy nav-icon"></i>
                <span>Sports</span>
              </div>
              <i className={\`fa-solid fa-chevron-down submenu-caret \${sportsSubmenuOpen ? 'open' : ''}\`}></i>
            </button>

            {sportsSubmenuOpen && (
              <div className="sports-submenu-items">
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'sports' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('sports');
                    setSportsSubView('all');
                    setSelectedSportCategory('All');
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>All Sports</span>
                </button>
              </div>
            )}
          </div>

          {/* Bookings */}
          <button
            type="button"
            className={\`sports-nav-btn \${activeNav === 'bookings' ? 'active' : ''}\`}
            onClick={() => setActiveNav('bookings')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-calendar-days nav-icon"></i>
              <span>Bookings</span>
            </div>
            <span className="sports-nav-badge">3,210</span>
          </button>

          {/* Members Dropdown (Admin, Receptionist, Coach, Athletes - NO All Members) */}
          <div className="sports-submenu-group">
            <button
              type="button"
              className={\`sports-nav-btn \${activeNav === 'members' ? 'active' : ''}\`}
              onClick={() => {
                setActiveNav('members');
                if (membersSubView === 'all') setMembersSubView('admin');
                setMembersSubmenuOpen(!membersSubmenuOpen);
              }}
            >
              <div className="sports-nav-btn-left">
                <i className="fa-solid fa-users nav-icon"></i>
                <span>Members</span>
              </div>
              <i className={\`fa-solid fa-chevron-down submenu-caret \${membersSubmenuOpen ? 'open' : ''}\`}></i>
            </button>

            {membersSubmenuOpen && (
              <div className="sports-submenu-items">
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'admin' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('admin');
                    setAccordionOpen((prev) => ({ ...prev, admin: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Admin</span>
                </button>
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'receptionist' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('receptionist');
                    setAccordionOpen((prev) => ({ ...prev, receptionist: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Receptionist</span>
                </button>
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'coach' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('coach');
                    setAccordionOpen((prev) => ({ ...prev, coach: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Coach</span>
                </button>
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'athletes' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('athletes');
                    setAccordionOpen((prev) => ({ ...prev, athletes: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Athletes</span>
                </button>
              </div>
            )}
          </div>`;

if (content.includes(oldSidebarNavBlock)) {
  content = content.replace(oldSidebarNavBlock, newSidebarNavBlock);
  console.log('4. Updated sidebar navigation block.');
} else {
  console.warn('4. Could not find exact oldSidebarNavBlock!');
}

// 5. Clean up redundant "Switch to Gym" workspace pill in sports-topbar (now provided in modern topbar)
const oldWorkspacePill = `            {/* Quick Workspace Switcher to Fitness */}
            <div
              className="sports-workspace-pill"
              onClick={() => onSwitchCategory && onSwitchCategory('fitness')}
              title="Click to switch to Gym & Fitness Super Admin workspace"
            >
              <span className="active-dot"></span>
              <span>Sports Arena</span>
              <span style={{ fontSize: '0.72rem', color: '#64748B', marginLeft: 4 }}>
                (Switch to Gym ↔)
              </span>
            </div>`;

if (content.includes(oldWorkspacePill)) {
  content = content.replace(oldWorkspacePill, '');
  console.log('5. Removed redundant workspace pill in secondary header.');
}

// 6. In Sports subview: remove Category pills switcher
const oldSportsSubviewHeader = `                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-trophy" style={{ color: '#10B981' }}></i>
                    {sportsSubView === 'categories' ? 'Sports Categories & Arenas' : 'All Sports Disciplines'}
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Official sports academies, court capacities, operating schedules, and session rates ({filteredSports.length} active disciplines)
                  </p>
                </div>

                {/* Category Pills Switcher */}
                {sportsSubView === 'categories' && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    {['All', 'Outdoor Arena', 'Indoor Arena', 'Aquatics'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedSportCategory(cat)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 20,
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          border: selectedSportCategory === cat ? 'none' : '1px solid #CBD5E1',
                          background: selectedSportCategory === cat ? '#10B981' : '#FFFFFF',
                          color: selectedSportCategory === cat ? '#FFFFFF' : '#475569',
                          transition: 'all 0.18s ease'
                        }}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}`;

const newSportsSubviewHeader = `                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-trophy" style={{ color: '#10B981' }}></i>
                    All Sports Disciplines
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Official sports academies, court capacities, operating schedules, and session rates ({filteredSports.length} active disciplines)
                  </p>
                </div>`;

if (content.includes(oldSportsSubviewHeader)) {
  content = content.replace(oldSportsSubviewHeader, newSportsSubviewHeader);
  console.log('6. Cleaned up sports subview header.');
}

// 7. In Members subview: remove All Personnel / All Members tab
const oldMembersTabs = `                  {/* Category Pills Switcher */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {[
                      { key: 'all', label: \`All (\${adminUsers.length + receptionistsList.length + coachesList.length + membersList.length})\` },
                      { key: 'admin', label: \`Admin (\${adminUsers.length})\` },
                      { key: 'receptionist', label: \`Receptionist (\${receptionistsList.length})\` },
                      { key: 'coach', label: \`Coach (\${coachesList.length})\` },
                      { key: 'athletes', label: \`Athletes (\${membersList.length})\` },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => {
                          setMembersSubView(tab.key);
                          if (tab.key !== 'all') {
                            setAccordionOpen((prev) => ({ ...prev, [tab.key]: true }));
                          }
                        }}`;

const newMembersTabs = `                  {/* Personnel Type Pills Switcher (Admin, Receptionist, Coach, Athletes) */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {[
                      { key: 'admin', label: \`Admin (\${adminUsers.length})\` },
                      { key: 'receptionist', label: \`Receptionist (\${receptionistsList.length})\` },
                      { key: 'coach', label: \`Coach (\${coachesList.length})\` },
                      { key: 'athletes', label: \`Athletes (\${membersList.length})\` },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => {
                          setMembersSubView(tab.key);
                          setAccordionOpen((prev) => ({ ...prev, [tab.key]: true }));
                        }}`;

if (content.includes(oldMembersTabs)) {
  content = content.replace(oldMembersTabs, newMembersTabs);
  console.log('7. Removed All Personnel tab from Members view.');
} else {
  console.warn('7. Could not find oldMembersTabs!');
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('SportsSuperAdminDashboard.jsx updated successfully!');

