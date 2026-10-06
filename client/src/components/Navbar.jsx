import React, { useState } from 'react';
import SecondaryNavbar from './SecondaryNavbar';

const Navbar = ({
  currentView,
  onOpenJoin,
  onOpenLogin,
  onOpenSuperAdmin,
  onOpenDashboard,
  onBookMembership,
  onOpenProPage,
  onOpenTransformPage,
  onOpenSportsPage,
  activeTab,
  setActiveTab,
  currentUser,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isSportsActive = currentView === 'pams-sports' || activeTab === 'sports' || activeTab === 'pams-sports';

  const userRole = (currentUser?.role || '').toLowerCase().trim();
  const isSuperAdmin =
    userRole === 'superadmin' ||
    userRole === 'super_admin' ||
    userRole === 'super-admin' ||
    currentUser?.email?.toLowerCase() === 'abhigangamolla@gmail.com' ||
    currentUser?.emailOrPhone?.toLowerCase() === 'abhigangamolla@gmail.com';
  const isAdmin =
    userRole === 'admin' ||
    userRole === 'gymadmin' ||
    userRole === 'gym_admin' ||
    userRole === 'gym-admin';
  const isReceptionist =
    userRole === 'receptionist' ||
    userRole === 'desk';
  const isTrainer =
    userRole === 'trainer' ||
    userRole === 'coach';
  const isStaff = isSuperAdmin || isAdmin || isReceptionist || isTrainer;

  const handleProfileRedirect = () => {
    if (isSuperAdmin) {
      if (onOpenSuperAdmin) onOpenSuperAdmin();
      else if (onOpenDashboard) onOpenDashboard('superadmin-dashboard');
    } else if (isAdmin) {
      if (onOpenDashboard) onOpenDashboard('gym-admin');
    } else if (isReceptionist) {
      if (onOpenDashboard) onOpenDashboard('receptionist-dashboard');
    } else if (isTrainer) {
      if (onOpenDashboard) onOpenDashboard('trainer-dashboard');
    } else {
      if (onOpenDashboard) onOpenDashboard('customer-dashboard');
    }
  };

  const hasActiveMembership = isStaff || Boolean(
    currentUser?.hasActiveMembership === true ||
    (currentUser?.membershipStatus && currentUser.membershipStatus.toLowerCase() === 'active') ||
    (currentUser?.membership?.status && currentUser.membership?.status.toLowerCase() === 'active') ||
    (Boolean(currentUser?.membershipPlan) &&
      currentUser.membershipPlan !== 'No Active Plan' &&
      currentUser.membershipPlan !== 'No Membership' &&
      currentUser.membershipPlan.trim() !== '')
  );

  const handleScrollTo = (sectionId) => {
    setActiveTab(sectionId);
    setMobileMenuOpen(false);
    if (sectionId === 'pams-pro' || sectionId === 'pro') {
      if (onOpenProPage) {
        onOpenProPage();
        return;
      }
    }
    if (sectionId === 'pams-transform' || sectionId === 'transform') {
      if (onOpenTransformPage) {
        onOpenTransformPage();
        return;
      }
    }
    if (sectionId === 'pams-sports' || sectionId === 'sports') {
      if (onOpenSportsPage) {
        onOpenSportsPage();
        return;
      }
    }
    const targetId =
      sectionId === 'pams-elite' || sectionId === 'elite' || sectionId === 'membership'
        ? 'pass-pricing'
        : sectionId === 'fitness' || sectionId === 'programs'
        ? 'group-classes'
        : sectionId;

    const element = document.getElementById(targetId) || document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      <header className={`pams-sticky-header ${isSportsActive ? 'navbar-sports-theme' : 'navbar-fitness-theme'}`}>
        {/* Main Navbar */}
        <div className="main-navbar-bar">
          <div className="main-navbar-container">
            {/* Left: Brand Logo */}
            <div className="pams-brand-logo" onClick={() => handleScrollTo('home')}>
              <div className="pams-logo-mark">
                <svg className="pams-logo-svg" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M6 32V8L22 8C27.5228 8 32 12.4772 32 18C32 23.5228 27.5228 28 22 28H12"
                    stroke={isSportsActive ? "#10B981" : "#F59E0B"}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 20L25 32"
                    stroke={isSportsActive ? "#10B981" : "#F59E0B"}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle cx="32" cy="10" r="3" fill={isSportsActive ? "#10B981" : "#F59E0B"} />
                </svg>
              </div>
              <div className="pams-logo-text">
                <span className="pams-logo-main">PAMS</span>
                <span className={`pams-logo-sub ${isSportsActive ? 'sports-mode' : ''}`}>FITNESS & SPORTS</span>
              </div>
            </div>

            {/* Center Navigation: HOME | FITNESS | SPORTS */}
            <nav className="main-center-nav" aria-label="Main Navigation">
              <button
                type="button"
                className={`main-nav-tab ${!isSportsActive && (activeTab === 'home' || !activeTab) ? 'active' : ''}`}
                onClick={() => handleScrollTo('home')}
              >
                HOME
                {!isSportsActive && (activeTab === 'home' || !activeTab) && <span className="tab-active-glow" />}
              </button>

              <button
                type="button"
                className={`main-nav-tab ${!isSportsActive && activeTab !== 'home' && Boolean(activeTab) ? 'active' : ''}`}
                onClick={() => handleScrollTo('fitness')}
              >
                FITNESS
                {!isSportsActive && activeTab !== 'home' && Boolean(activeTab) && <span className="tab-active-glow" />}
              </button>

              <button
                type="button"
                className={`main-nav-tab ${isSportsActive ? 'active active-sports' : ''}`}
                onClick={() => (onOpenSportsPage ? onOpenSportsPage() : handleScrollTo('sports'))}
              >
                SPORTS
                {isSportsActive && <span className="tab-active-glow sports-glow" />}
              </button>
            </nav>

            {/* Right Side: User Profile Icon / Join Button */}
            <div className="main-right-actions">
              {currentUser ? (
                <button
                  type="button"
                  className={`pams-profile-circle-btn ${isSportsActive ? 'sports-profile-theme' : ''}`}
                  onClick={handleProfileRedirect}
                  aria-label="Open Dashboard"
                  title={`Open ${
                    isSuperAdmin
                      ? 'Super Admin'
                      : isAdmin
                      ? 'Gym Admin'
                      : isReceptionist
                      ? 'Receptionist'
                      : isTrainer
                      ? 'Trainer'
                      : 'Member'
                  } Dashboard (${currentUser.name || 'User'})`}
                >
                  {currentUser.avatar || currentUser.profilePic ? (
                    <img
                      src={currentUser.avatar || currentUser.profilePic}
                      alt={currentUser.name || 'User'}
                      style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                    />
                  ) : (
                    <span className="user-avatar-badge">
                      {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                    </span>
                  )}
                </button>
              ) : (
                <div className="auth-action-group">
                  <button
                    type="button"
                    className={`pams-btn-user-icon ${isSportsActive ? 'sports-user-icon' : ''}`}
                    onClick={onOpenLogin || onOpenJoin}
                    aria-label="User Account"
                    title="Log In / Sign Up"
                  >
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </button>

                  <button
                    type="button"
                    className={`pams-btn-join-primary ${isSportsActive ? 'sports-btn-theme' : ''}`}
                    onClick={onOpenJoin}
                  >
                    {isSportsActive ? 'JOIN SPORTS' : 'JOIN NOW'}
                  </button>
                </div>
              )}

              {/* Mobile Hamburger Toggle */}
              <button
                type="button"
                className="pams-mobile-menu-btn"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation menu"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  {mobileMenuOpen ? (
                    <>
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </>
                  ) : (
                    <>
                      <line x1="3" y1="12" x2="21" y2="12"></line>
                      <line x1="3" y1="6" x2="21" y2="6"></line>
                      <line x1="3" y1="18" x2="21" y2="18"></line>
                    </>
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Secondary Navigation Bar (ONLY FOR FITNESS, HIDDEN ON SPORTS) */}
        {!isSportsActive && (
          <SecondaryNavbar
            activeSection={activeTab}
            onNavigate={handleScrollTo}
          />
        )}
      </header>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="pams-mobile-drawer">
          <div className="mobile-drawer-links">
            <span className="mobile-group-title">MAIN SECTIONS</span>
            <button
              type="button"
              className={`mobile-nav-item ${activeTab === 'home' || !activeTab ? 'active' : ''}`}
              onClick={() => handleScrollTo('home')}
            >
              🏠 HOME
            </button>
            <button
              type="button"
              className={`mobile-nav-item ${activeTab === 'fitness' ? 'active' : ''}`}
              onClick={() => handleScrollTo('fitness')}
            >
              🔥 FITNESS
            </button>
            <button
              type="button"
              className={`mobile-nav-item ${activeTab === 'sports' || activeTab === 'pams-sports' ? 'active' : ''}`}
              onClick={() => handleScrollTo('sports')}
            >
              🏸 SPORTS ACADEMY
            </button>

            <span className="mobile-group-title">EXPERIENCE & PROGRAMS</span>
            <button
              type="button"
              className={`mobile-nav-item ${activeTab === 'pams-elite' ? 'active' : ''}`}
              onClick={() => handleScrollTo('pams-elite')}
            >
              💎 PAMS ELITE (VIP)
            </button>
            <button
              type="button"
              className={`mobile-nav-item ${activeTab === 'pams-pro' ? 'active' : ''}`}
              onClick={() => handleScrollTo('pams-pro')}
            >
              ⚡ PAMS PRO (Performance)
            </button>
            <button
              type="button"
              className={`mobile-nav-item ${activeTab === 'programs' ? 'active' : ''}`}
              onClick={() => handleScrollTo('programs')}
            >
              📋 PROGRAMS
            </button>
            <button
              type="button"
              className={`mobile-nav-item ${activeTab === 'trainers' ? 'active' : ''}`}
              onClick={() => handleScrollTo('trainers')}
            >
              🥇 TRAINERS
            </button>
            <button
              type="button"
              className={`mobile-nav-item ${activeTab === 'pams-transform' ? 'active' : ''}`}
              onClick={() => handleScrollTo('pams-transform')}
            >
              ✨ PAMS TRANSFORM
            </button>
            <button
              type="button"
              className={`mobile-nav-item ${activeTab === 'membership' ? 'active' : ''}`}
              onClick={() => handleScrollTo('membership')}
            >
              💳 MEMBERSHIP PASSES
            </button>
          </div>

          <div className="mobile-drawer-footer">
            {currentUser ? (
              <div className="mobile-user-status">
                <div className="mobile-user-info">
                  <strong>{currentUser.name}</strong>
                  <small>{currentUser.emailOrPhone || currentUser.email}</small>
                </div>
                <button
                  type="button"
                  className={`pams-btn-join-primary ${isSportsActive ? 'sports-btn-theme' : ''}`}
                  style={{ width: '100%', marginBottom: 8 }}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleProfileRedirect();
                  }}
                >
                  {isSuperAdmin
                    ? 'Super Admin Dashboard 👑'
                    : isAdmin
                    ? 'Gym Admin Dashboard 🛡️'
                    : isReceptionist
                    ? 'Front Desk Terminal 📋'
                    : isTrainer
                    ? 'Trainer Dashboard 🏋️'
                    : 'Open Dashboard 🏋️'}
                </button>
                <button
                  type="button"
                  className="mobile-btn-logout"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (onLogout) onLogout();
                  }}
                >
                  Log Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                className={`pams-btn-join-primary full ${isSportsActive ? 'sports-btn-theme' : ''}`}
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenJoin();
                }}
              >
                GET STARTED / JOIN NOW
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
