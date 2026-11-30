const fs = require('fs');

const filePath = 'client/src/components/sports/SportsSuperAdminDashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Normalize all newlines to \n for consistent matching
const isCrlf = content.includes('\r\n');
content = content.replace(/\r\n/g, '\n');

// 1. Update initial membersSubView to 'admin'
content = content.replace(
  "const [membersSubView, setMembersSubView] = useState('all');",
  "const [membersSubView, setMembersSubView] = useState('admin');"
);

// 2. Return statement start:
const returnTarget = "  return (\n    <div className=\"sports-admin-root\">";
const returnReplacement = `  return (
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

if (content.includes(returnTarget)) {
  content = content.replace(returnTarget, returnReplacement);
  console.log('2. Inserted modern topbar.');
} else {
  console.log('2. Return start search failed, searching index...');
  const idx = content.indexOf('return (\n    <div className="sports-admin-root">');
  console.log('idx:', idx);
}

// 3. Return statement end:
const endTarget = "    </div>\n  );\n}";
const endReplacement = "    </div>\n  </div>\n  );\n}";

if (content.includes(endTarget)) {
  content = content.replace(endTarget, endReplacement);
  console.log('3. Added closing div for sports-dashboard-outer.');
} else {
  console.log('3. endTarget not found, checking last 100 chars:');
  console.log(content.slice(-100));
}

// 4. Sidebar Nav: replace sports and members dropdowns and remove trainers
const sportsNavStart = content.indexOf('{/* Sports Dropdown');
const trainersNavEnd = content.indexOf('{/* Courts (Changed from Facilities');

console.log('sportsNavStart:', sportsNavStart, 'trainersNavEnd:', trainersNavEnd);

if (sportsNavStart !== -1 && trainersNavEnd !== -1) {
  const newSidebarSection = `{/* Sports Dropdown (All Sports - NO Categories) */}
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
          </div>

          `;

  content = content.substring(0, sportsNavStart) + newSidebarSection + content.substring(trainersNavEnd);
  console.log('4. Replaced sidebar navigation successfully.');
}

// 5. In Members subview: replace tabs to remove All Personnel
const membersTabsStart = content.indexOf('{/* Category Pills Switcher */}');
const accordionGroupStart = content.indexOf('{/* Accordion Group */}', membersTabsStart);

console.log('membersTabsStart:', membersTabsStart, 'accordionGroupStart:', accordionGroupStart);

if (membersTabsStart !== -1 && accordionGroupStart !== -1) {
  const newMembersTabsBlock = `{/* Personnel Type Pills Switcher (Admin, Receptionist, Coach, Athletes) */}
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
                        }}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 20,
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          border: membersSubView === tab.key ? 'none' : '1px solid #CBD5E1',
                          background: membersSubView === tab.key ? '#10B981' : '#FFFFFF',
                          color: membersSubView === tab.key ? '#FFFFFF' : '#475569',
                          transition: 'all 0.18s ease'
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* + Add Admin Button in Header */}
                  {membersSubView === 'admin' && (
                    <button
                      type="button"
                      className="sports-btn-primary"
                      onClick={() => setShowAddAdminModal(true)}
                    >
                      <i className="fa-solid fa-user-plus"></i>
                      + Add Admin
                    </button>
                  )}
                </div>
              </div>

              `;

  content = content.substring(0, membersTabsStart) + newMembersTabsBlock + content.substring(accordionGroupStart);
  console.log('5. Replaced Members tabs successfully.');
}

// 6. In Sports subview: remove Category Pills Switcher if present
const catSwitcherStart = content.indexOf('{/* Category Pills Switcher */}');
if (catSwitcherStart !== -1) {
  const catSwitcherEnd = content.indexOf('</div>\n                )}', catSwitcherStart);
  if (catSwitcherEnd !== -1) {
    content = content.substring(0, catSwitcherStart) + content.substring(catSwitcherEnd + '</div>\n                )}'.length);
    console.log('6. Removed sports category switcher.');
  }
}

// Write back with original or standard CRLF/LF
if (isCrlf) content = content.replace(/\n/g, '\r\n');
fs.writeFileSync(filePath, content, 'utf8');
console.log('All changes applied cleanly to SportsSuperAdminDashboard.jsx!');

