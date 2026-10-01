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
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const isSportsActive = currentView === 'pams-sports' || activeTab === 'sports' || activeTab === 'pams-sports';

  const userRole = (currentUser?.role || '').toLowerCase();
  const isSuperAdmin = userRole === 'superadmin' || userRole === 'super_admin';
  const isAdmin = userRole === 'admin';
  const isReceptionist = userRole === 'receptionist';
  const isTrainer = userRole === 'trainer';
  const isStaff = isSuperAdmin || isAdmin || isReceptionist || isTrainer;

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
    setUserDropdownOpen(false);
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

            {/* Center Navigation: ONLY FITNESS & SPORTS */}
            <nav className="main-center-nav" aria-label="Main Navigation">
              <button
                type="button"
                className={`main-nav-tab ${!isSportsActive ? 'active' : ''}`}
                onClick={() => handleScrollTo('fitness')}
              >
                FITNESS
                {!isSportsActive && <span className="tab-active-glow" />}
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

            {/* Right Side: Join Now / User Profile / Super Admin */}
            <div className="main-right-actions">
              {/* Super Admin Shortcut (for super admin users) */}
              {isSuperAdmin && (
                <button
                  type="button"
                  onClick={onOpenSuperAdmin}
                  className="super-admin-pill-btn"
                >
                  ⚡ SUPER ADMIN
                </button>
              )}

              {/* User Account / Profile / Join Button */}
              {currentUser ? (
                <div className="nav-profile-wrapper">
                  <button
                    type="button"
                    className={`pams-profile-trigger ${isSportsActive ? 'sports-profile-theme' : ''}`}
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    aria-label="User Account Menu"
                  >
                    <span className="user-avatar-badge">
                      {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                    </span>
                    <span className="user-display-name">{currentUser.name?.split(' ')[0]}</span>
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      style={{
                        transform: userDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                      }}
                    >
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </button>

                  {/* Profile Dropdown */}
                  {userDropdownOpen && (
                    <>
                      <div className="dropdown-overlay-scrim" onClick={() => setUserDropdownOpen(false)} />
                      <div className="pams-user-menu-dropdown">
                        <div className="pams-menu-user-header">
                          <div className="user-header-avatar">
                            {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <div className="user-header-details">
                            <strong>{currentUser.name}</strong>
                            <small>{currentUser.emailOrPhone || currentUser.email}</small>
                          </div>
                          {isSuperAdmin ? (
                            <span className="role-tag superadmin">SUPER ADMIN</span>
                          ) : isStaff ? (
                            <span className="role-tag staff">{(currentUser?.role || 'STAFF').toUpperCase()}</span>
                          ) : hasActiveMembership ? (
                            <span className="role-tag member">ACTIVE MEMBER</span>
                          ) : (
                            <span className="role-tag no-plan">NO PASS</span>
                          )}
                        </div>

                        <div className="pams-dropdown-divider" />

                        {/* Customer Dashboard Link */}
                        {hasActiveMembership && (
                          <button
                            type="button"
                            className="pams-menu-item-btn highlight"
                            onClick={() => {
                              setUserDropdownOpen(false);
                              if (onOpenDashboard) onOpenDashboard('customer-dashboard');
                            }}
                          >
                            <span className="menu-icon">🏋️</span>
                            <div>
                              <strong>Open Fitness Dashboard</strong>
                              <small>Workouts, diet, attendance & pass</small>
                            </div>
                          </button>
                        )}

                        {/* Membership booking / manage */}
                        <button
                          type="button"
                          className="pams-menu-item-btn"
                          onClick={() => {
                            setUserDropdownOpen(false);
                            if (onBookMembership) {
                              onBookMembership();
                            } else {
                              handleScrollTo('membership');
                            }
                          }}
                        >
                          <span className="menu-icon">💎</span>
                          <div>
                            <strong>{hasActiveMembership ? 'Manage Membership' : 'Explore Membership Passes'}</strong>
                            <small>PAMS Elite, Pro & Basic plans</small>
                          </div>
                        </button>

                        {/* Staff / Admin Hubs */}
                        {(isSuperAdmin || isAdmin || isReceptionist || isTrainer) && (
                          <>
                            <div className="pams-dropdown-divider" />
                            <div className="pams-dropdown-subheading">Staff Hubs</div>
                            {isSuperAdmin && (
                              <button
                                type="button"
                                className="pams-menu-item-btn text-accent"
                                onClick={() => {
                                  setUserDropdownOpen(false);
                                  if (onOpenSuperAdmin) onOpenSuperAdmin();
                                }}
                              >
                                ⚡ Super Admin Center
                              </button>
                            )}
                            {(isSuperAdmin || isAdmin) && (
                              <button
                                type="button"
                                className="pams-menu-item-btn"
                                onClick={() => {
                                  setUserDropdownOpen(false);
                                  if (onOpenDashboard) onOpenDashboard('gym-admin');
                                }}
                              >
                                🏢 Gym Admin Terminal
                              </button>
                            )}
                            {(isSuperAdmin || isAdmin || isReceptionist) && (
                              <button
                                type="button"
                                className="pams-menu-item-btn"
                                onClick={() => {
                                  setUserDropdownOpen(false);
                                  if (onOpenDashboard) onOpenDashboard('receptionist-dashboard');
                                }}
                              >
                                🛎️ Reception Desk & Turnstile
                              </button>
                            )}
                            {(isSuperAdmin || isAdmin || isTrainer) && (
                              <button
                                type="button"
                                className="pams-menu-item-btn"
                                onClick={() => {
                                  setUserDropdownOpen(false);
                                  if (onOpenDashboard) onOpenDashboard('trainer-dashboard');
                                }}
                              >
                                💪 Trainer & Coach Hub
                              </button>
                            )}
                          </>
                        )}

                        <div className="pams-dropdown-divider" />
                        <div className="pams-menu-footer-row">
                          <span className="club-indicator">📍 {currentUser?.location || 'PAMS Arena'}</span>
                          <button
                            type="button"
                            className="pams-btn-logout"
                            onClick={() => {
                              setUserDropdownOpen(false);
                              if (onLogout) onLogout();
                            }}
                          >
                            Log Out 🚪
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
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
                    JOIN NOW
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
                {hasActiveMembership && (
                  <button
                    type="button"
                    className={`pams-btn-join-primary ${isSportsActive ? 'sports-btn-theme' : ''}`}
                    style={{ width: '100%', marginBottom: 8 }}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (onOpenDashboard) onOpenDashboard('customer-dashboard');
                    }}
                  >
                    Open Dashboard 🏋️
                  </button>
                )}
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
