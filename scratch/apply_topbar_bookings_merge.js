const fs = require('fs');

// 1. Update SportsSuperAdminDashboard.css
const cssPath = 'client/src/components/sports/SportsSuperAdminDashboard.css';
let css = fs.readFileSync(cssPath, 'utf8');

const mergedTopbarCSS = `
/* ==========================================================================
   MERGED TOPBAR (MATCHING USER REFERENCE IMAGE)
   ========================================================================== */
.sports-dashboard-outer .pams-merged-topbar {
  height: 64px;
  min-height: 64px;
  background: #0B132B;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  z-index: 100;
  flex-shrink: 0;
  gap: 16px;
}

.sports-topbar-brand-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  user-select: none;
}

.sports-topbar-logo-icon {
  width: 36px;
  height: 36px;
  background: #10B981;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  font-size: 1.15rem;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.35);
  flex-shrink: 0;
}

.sports-topbar-brand-text {
  display: flex;
  flex-direction: column;
}

.sports-brand-title {
  color: #FFFFFF;
  font-size: 1.2rem;
  font-weight: 800;
  letter-spacing: 0.5px;
  line-height: 1.1;
}

.sports-brand-sub {
  color: #64748B;
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  margin-top: 1px;
}

/* Navbar Links: SPORTS in Green */
.sports-dashboard-outer .topbar-nav-link.sports-green-active {
  color: #10B981 !important;
  font-weight: 800;
  position: relative;
}

.sports-dashboard-outer .topbar-nav-link.sports-green-active::after {
  content: '';
  position: absolute;
  bottom: 0px;
  left: 14px;
  right: 14px;
  height: 2.5px;
  background: #10B981 !important;
  border-radius: 2px 2px 0 0;
}

/* Search bar in topbar */
.sports-topbar-search {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #F1F5F9;
  border: 1px solid #CBD5E1;
  border-radius: 20px;
  padding: 7px 16px;
  width: 250px;
  max-width: 300px;
  transition: all 0.2s ease;
}

.sports-topbar-search i {
  color: #64748B;
  font-size: 0.85rem;
}

.sports-topbar-search input {
  background: transparent;
  border: none;
  outline: none;
  font-size: 0.84rem;
  color: #0F172A;
  width: 100%;
}

.sports-topbar-search input::placeholder {
  color: #94A3B8;
}

/* Topbar right elements */
.sports-dashboard-outer .topbar-actions-section {
  display: flex;
  align-items: center;
  gap: 14px;
}

.sports-dashboard-outer .sports-workspace-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #F1F5F9;
  border: 1px solid #E2E8F0;
  border-radius: 20px;
  padding: 6px 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sports-dashboard-outer .sports-workspace-pill:hover {
  background: #E2E8F0;
}

.sports-dashboard-outer .sports-user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 10px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  transition: all 0.2s ease;
}

.sports-dashboard-outer .sports-user-profile:hover {
  background: rgba(255, 255, 255, 0.16);
}

.sports-dashboard-outer .sports-user-name {
  color: #FFFFFF;
  font-size: 0.85rem;
  font-weight: 700;
}

.sports-profile-dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: #FFFFFF;
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.12);
  border: 1px solid #E2E8F0;
  min-width: 200px;
  padding: 6px 0;
  z-index: 200;
}
`;

if (!css.includes('.pams-merged-topbar')) {
  css += '\n' + mergedTopbarCSS;
  fs.writeFileSync(cssPath, css, 'utf8');
  console.log('Updated SportsSuperAdminDashboard.css with merged topbar styles.');
}

// 2. Update SportsSuperAdminDashboard.jsx
const jsxPath = 'client/src/components/sports/SportsSuperAdminDashboard.jsx';
let jsx = fs.readFileSync(jsxPath, 'utf8');
jsx = jsx.replace(/\r\n/g, '\n');

// A. Import fetchAdminBookings
if (!jsx.includes('fetchAdminBookings')) {
  jsx = jsx.replace(
    'deleteAdminUser,',
    'deleteAdminUser,\n  fetchAdminBookings,'
  );
  console.log('Imported fetchAdminBookings.');
}

// B. Remove INITIAL_RECENT_BOOKINGS dummy array
const dummyBookingsRegex = /const INITIAL_RECENT_BOOKINGS = \[[\s\S]*?\];/;
if (dummyBookingsRegex.test(jsx)) {
  jsx = jsx.replace(dummyBookingsRegex, 'const INITIAL_RECENT_BOOKINGS = [];');
  console.log('Cleared INITIAL_RECENT_BOOKINGS dummy array to [].');
}

// C. Replace bookings state initialization
jsx = jsx.replace(
  'const [bookingsList, setBookingsList] = useState(INITIAL_RECENT_BOOKINGS);',
  'const [bookingsList, setBookingsList] = useState([]);'
);

// D. Add loadRealSportsBookings effect
const sportsSyncEffectIdx = jsx.indexOf('// Synchronize Live Sports added by Administrators');
if (sportsSyncEffectIdx !== -1 && !jsx.includes('loadRealSportsBookings')) {
  const bookingsSyncEffect = `  // Synchronize Live Original Sports Bookings (Strictly Original Data - No Mock Data)
  useEffect(() => {
    let isMounted = true;
    const loadRealSportsBookings = async () => {
      try {
        const authToken = token || sessionStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || '';
        let liveBookings = [];

        // 1. Fetch from backend API
        try {
          const res = await fetchAdminBookings(authToken);
          if (res?.data && Array.isArray(res.data)) {
            liveBookings = [...res.data];
          }
        } catch (e) {}

        // 2. Fetch from localStorage pams_user_sports_bookings
        try {
          const local = JSON.parse(localStorage.getItem('pams_user_sports_bookings') || '[]');
          if (Array.isArray(local)) {
            local.forEach((item) => {
              liveBookings.push({
                id: item.bookingId || item.id || \`BK-\${Date.now()}\`,
                member: item.userName || item.name || item.customerName || 'Sports Member',
                phone: item.userPhone || item.phone || '--',
                email: item.userEmail || item.email || '--',
                sport: item.sport || item.category || item.title || item.activity || 'Sports Court',
                dateTime: item.date ? \`\${item.date} \${item.selectedSlot || item.timeSlot || ''}\`.trim() : (item.dateTime || 'Scheduled'),
                amount: Number(item.amount || item.price || 0),
                status: item.status || 'Confirmed',
                serviceName: item.serviceName || item.arenaName || item.sport,
                facilityCourt: item.facilityCourt || item.arenaName || item.court,
              });
            });
          }
        } catch (e) {}

        // 3. Filter strictly for original sports bookings
        const sportsOnly = liveBookings
          .filter((b) => {
            if (!b) return false;
            const text = \`\${b.sport || ''} \${b.activity || ''} \${b.serviceName || ''} \${b.facilityCourt || ''} \${b.category || ''} \${b.title || ''}\`.toLowerCase();
            return (
              text.includes('sport') ||
              text.includes('badminton') ||
              text.includes('cricket') ||
              text.includes('football') ||
              text.includes('turf') ||
              text.includes('court') ||
              text.includes('tennis') ||
              text.includes('basketball') ||
              text.includes('swimming') ||
              text.includes('pickleball') ||
              text.includes('arena')
            );
          })
          .map((b, idx) => ({
            id: b.id || b.bookingId || b._id || \`BK-\${idx + 100}\`,
            member: b.member || b.customerName || b.userName || b.name || b.user?.name || 'Sports Athlete',
            phone: b.phone || b.customerPhone || b.userPhone || '--',
            email: b.email || b.customerEmail || b.userEmail || '--',
            sport: b.sport || b.activity || b.serviceName || b.facilityCourt || 'Sports Arena',
            dateTime: b.dateTime || (b.date ? \`\${b.date} \${b.timeSlot || b.selectedSlot || ''}\`.trim() : 'Scheduled'),
            amount: Number(b.amount || b.price || b.fee || 0),
            status: b.status ? (b.status.charAt(0).toUpperCase() + b.status.slice(1).toLowerCase()) : 'Confirmed',
          }));

        if (isMounted) {
          setBookingsList(sportsOnly);
        }
      } catch (err) {
        console.warn('Error loading live sports bookings:', err);
      }
    };

    loadRealSportsBookings();

    const handleSync = () => loadRealSportsBookings();
    window.addEventListener('pams:sports_data_updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      isMounted = false;
      window.removeEventListener('pams:sports_data_updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [token]);\n\n`;

  jsx = jsx.substring(0, sportsSyncEffectIdx) + bookingsSyncEffect + jsx.substring(sportsSyncEffectIdx);
  console.log('Added bookings synchronization effect.');
}

// E. Replace topbar with merged topbar (Left: PAMS Fitness & Sports, Center: HOME | FITNESS | SPORTS (in GREEN), Right: Search + Workspace Pill + Bell + Super Admin Profile)
const topbarStart = jsx.indexOf('<header className="pams-modern-topbar">');
const topbarEnd = jsx.indexOf('</header>', topbarStart);

if (topbarStart !== -1 && topbarEnd !== -1) {
  const mergedTopbarJSX = `<header className="pams-merged-topbar">
        {/* Brand Section (Left): Green Running Logo + PAMS FITNESS & SPORTS */}
        <div className="sports-topbar-brand-wrap" onClick={onBackToHome}>
          <div className="sports-topbar-logo-icon">
            <i className="fa-solid fa-person-running"></i>
          </div>
          <div className="sports-topbar-brand-text">
            <span className="sports-brand-title">PAMS</span>
            <span className="sports-brand-sub">FITNESS & SPORTS</span>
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

        {/* Search Bar */}
        <div className="sports-topbar-search">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            type="text"
            placeholder="Search here..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Right Actions: Workspace Pill + Bell + Super Admin Profile */}
        <div className="topbar-actions-section">
          {/* Workspace Switcher Pill */}
          <div
            className="sports-workspace-pill"
            onClick={() => onSwitchCategory && onSwitchCategory('fitness')}
            title="Click to switch to Gym & Fitness workspace"
          >
            <span className="active-dot"></span>
            <span style={{ fontWeight: 700, color: '#0F172A', fontSize: '0.82rem' }}>Sports Arena</span>
            <span style={{ fontSize: '0.72rem', color: '#64748B' }}>
              (Switch to Gym ↔)
            </span>
          </div>

          {/* Notification Bell */}
          <button type="button" className="sports-notif-btn" aria-label="Notifications">
            <i className="fa-regular fa-bell"></i>
            <span className="sports-notif-dot"></span>
          </button>

          {/* Super Admin User Profile Dropdown */}
          <div
            className="sports-user-profile"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            style={{ position: 'relative', cursor: 'pointer' }}
          >
            <img
              src={rahulAvatar}
              alt="Super Admin"
              className="sports-user-avatar"
            />
            <span className="sports-user-name">Super Admin</span>
            <i className="fa-solid fa-chevron-down" style={{ fontSize: '0.72rem', color: '#94A3B8' }}></i>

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

  jsx = jsx.substring(0, topbarStart) + mergedTopbarJSX + jsx.substring(topbarEnd + '</header>'.length);
  console.log('Replaced topbar with merged topbar.');
}

// F. Remove secondary header sports-topbar in sports-main-content
const secondaryHeaderStart = jsx.indexOf('{/* Top Header Bar */}');
if (secondaryHeaderStart !== -1) {
  const secondaryHeaderEnd = jsx.indexOf('</header>', secondaryHeaderStart);
  if (secondaryHeaderEnd !== -1) {
    jsx = jsx.substring(0, secondaryHeaderStart) + jsx.substring(secondaryHeaderEnd + '</header>'.length);
    console.log('Removed secondary sports-topbar from main content.');
  }
}

// G. Update sidebar Bookings count badge to bookingsList.length
jsx = jsx.replace(
  '<span className="sports-nav-badge">3,210</span>',
  '<span className="sports-nav-badge">{bookingsList.length}</span>'
);

// H. In Dashboard view, update KPI count for Total Bookings to bookingsList.length
jsx = jsx.replace(
  '<span className="sports-kpi-value">3,210</span>',
  '<span className="sports-kpi-value">{bookingsList.length}</span>'
);

// I. In Bookings view, add clean empty state when filteredBookings.length === 0
const bookingsViewTable = `<div className="sports-table-wrapper">
                <table className="sports-data-table">`;

const bookingsViewEmptyAndTable = `{filteredBookings.length === 0 ? (
                <div style={{ padding: '50px 20px', textAlign: 'center', color: '#94A3B8' }}>
                  <i className="fa-solid fa-calendar-xmark" style={{ fontSize: '2.5rem', color: '#CBD5E1', marginBottom: 12, display: 'block' }}></i>
                  <strong style={{ fontSize: '1.05rem', color: '#475569' }}>No sports court bookings found.</strong>
                  <p style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>Real-time reservations booked by athletes will appear here.</p>
                </div>
              ) : (
                <div className="sports-table-wrapper">
                  <table className="sports-data-table">`;

if (jsx.includes(bookingsViewTable)) {
  jsx = jsx.replace(bookingsViewTable, bookingsViewEmptyAndTable);
  // Add closing parenthesis for ternary
  jsx = jsx.replace(
    '</table>\n              </div>\n            </div>\n          )}',
    '</table>\n              </div>\n              )}\n            </div>\n          )}'
  );
  console.log('Added empty state to Bookings view.');
}

// J. In Dashboard Recent Bookings widget, add empty state
const recentBookingsTable = `<div className="sports-table-wrapper">
                    <table className="sports-data-table">
                      <thead>
                        <tr>
                          <th>Member</th>
                          <th>Sport</th>
                          <th>Date & Time</th>
                          <th>Status</th>
                          <th>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBookings.slice(0, 4).map((b) => (`;

const recentBookingsEmptyAndTable = `{filteredBookings.length === 0 ? (
                    <div style={{ padding: '36px 16px', textAlign: 'center', color: '#94A3B8' }}>
                      <i className="fa-solid fa-clipboard-list" style={{ fontSize: '2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                      <strong style={{ fontSize: '0.9rem', color: '#64748B' }}>No recent court bookings.</strong>
                    </div>
                  ) : (
                    <div className="sports-table-wrapper">
                      <table className="sports-data-table">
                        <thead>
                          <tr>
                            <th>Member</th>
                            <th>Sport</th>
                            <th>Date & Time</th>
                            <th>Status</th>
                            <th>Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredBookings.slice(0, 4).map((b) => (`;

if (jsx.includes(recentBookingsTable)) {
  jsx = jsx.replace(recentBookingsTable, recentBookingsEmptyAndTable);
  jsx = jsx.replace(
    '</tbody>\n                    </table>\n                  </div>\n                </div>',
    '</tbody>\n                    </table>\n                  </div>\n                  )}\n                </div>'
  );
  console.log('Added empty state to Dashboard Recent Bookings.');
}

fs.writeFileSync(jsxPath, jsx, 'utf8');
console.log('Successfully updated SportsSuperAdminDashboard.jsx!');

