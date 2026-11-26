import React, { useState, useRef, useEffect } from 'react';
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
  onOpenSportsHelp,
  sportsSectionMode = 'overview',
  activeTab,
  setActiveTab,
  currentUser,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sportsMenuOpen, setSportsMenuOpen] = useState(false);
  const sportsMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (sportsMenuRef.current && !sportsMenuRef.current.contains(e.target)) {
        setSportsMenuOpen(false);
      }
    };
    if (sportsMenuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [sportsMenuOpen]);

  const isSportsActive =
    currentView === 'pams-sports' ||
    currentView === 'sport-detail' ||
    currentView === 'sports-customer-dashboard' ||
    currentView === 'sports-profile' ||
    activeTab === 'sports' ||
    activeTab === 'pams-sports';

  const userRole = (currentUser?.role || '').toLowerCase();
  const rawSvc = (currentUser?.assignedService || currentUser?.adminDomain || currentUser?.department || '').toLowerCase();
  const isSportsCategory = rawSvc.includes('sport') || rawSvc === 'badminton' || rawSvc === 'cricket' || rawSvc === 'football' || rawSvc === 'swimming';

  let isSportsAdmin = userRole === 'sports-admin' || userRole === 'sports_admin' || (userRole === 'admin' && isSportsCategory);
  if (userRole === 'admin' && !isSportsAdmin && currentUser?.email) {
    try {
      const sportSaved = JSON.parse(localStorage.getItem('pams_sports_admin_users') || '[]');
      if (sportSaved.some((u) => u.email?.toLowerCase().trim() === currentUser.email.toLowerCase().trim())) {
        isSportsAdmin = true;
      }
    } catch (e) {}
  }

  const isSuperAdmin = userRole === 'superadmin' || userRole === 'super_admin';
  const isAdmin = userRole === 'admin' && !isSportsAdmin;
  const isReceptionist = userRole === 'receptionist';
  const isTrainer = userRole === 'trainer';
  const isStaff = isSuperAdmin || isSportsAdmin || isAdmin || isReceptionist || isTrainer;

  const handleProfileRedirect = () => {
    if (isSuperAdmin) {
      if (onOpenSuperAdmin) onOpenSuperAdmin();
      else if (onOpenDashboard) onOpenDashboard('superadmin-dashboard');
    } else if (isSportsAdmin) {
      if (onOpenDashboard) onOpenDashboard('sports-admin');
    } else if (isAdmin) {
      if (onOpenDashboard) onOpenDashboard('gym-admin');
    } else if (isReceptionist) {
      const isSportsReceptionist =
        (currentUser?.adminDomain === 'sports' ||
         currentUser?.assignedService === 'sports' ||
         currentUser?.department === 'sports' ||
         currentUser?.email?.toLowerCase() === 'preethi@gmail.com' ||
         currentUser?.email?.toLowerCase() === 'abhissid4@gmail.com' ||
         currentUser?.email?.toLowerCase() === 'priya.nair@pams.in' ||
         isSportsActive);
      if (onOpenDashboard) onOpenDashboard(isSportsReceptionist ? 'sports-receptionist' : 'receptionist-dashboard');
    } else if (isTrainer) {
      if (onOpenDashboard) onOpenDashboard('trainer-dashboard');
    } else {
      if (isSportsActive) {
        if (onOpenDashboard) onOpenDashboard('sports-customer-dashboard');
      } else {
        if (onOpenDashboard) onOpenDashboard('customer-dashboard');
      }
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

            {/* Center Navigation: Clean Modern Segmented Pill Switcher */}
            <nav className="main-center-nav" aria-label="Main Navigation">
              <button
                type="button"
                className={`main-nav-tab ${!isSportsActive ? 'active' : ''}`}
                onClick={() => {
                  if (currentView === 'sports-customer-dashboard' || currentView === 'sports-profile') {
                    if (onOpenDashboard) onOpenDashboard('customer-dashboard');
                  } else {
                    handleScrollTo('fitness');
                  }
                }}
              >
                {!isSportsActive && <span className="nav-tab-dot fitness-dot" />}
                <span>FITNESS</span>
              </button>

              <button
                type="button"
                className={`main-nav-tab ${isSportsActive ? 'active active-sports' : ''}`}
                onClick={() => {
                  if (currentView === 'customer-dashboard') {
                    if (onOpenDashboard) onOpenDashboard('sports-customer-dashboard');
                  } else if (onOpenSportsPage) {
                    onOpenSportsPage();
                  } else {
                    handleScrollTo('sports');
                  }
                }}
              >
                {isSportsActive && <span className="nav-tab-dot sports-dot" />}
                <span>SPORTS</span>
              </button>
            </nav>

            {/* Right Side: User Profile Icon / Join Button */}
            <div className="main-right-actions relative" ref={sportsMenuRef}>
              {currentUser ? (
                <>
                  <button
                    type="button"
                    className={`pams-profile-circle-btn ${isSportsActive ? 'sports-profile-theme' : ''}`}
                    onClick={() => {
                      if (!isStaff) {
                        setSportsMenuOpen((prev) => !prev);
                      } else {
                        handleProfileRedirect();
                      }
                    }}
                    aria-label="Open Dashboard"
                    title={`Open ${isSuperAdmin ? 'Super Admin' : isAdmin ? 'Admin' : isReceptionist ? 'Receptionist' : isTrainer ? 'Trainer' : 'Customer'} Menu (${currentUser.name || 'User'})`}
                  >
                    {currentUser.avatar && currentUser.avatar.trim() ? (
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name || 'User'}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <span className="user-avatar-badge">
                        {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                      </span>
                    )}
                  </button>

                  {/* Fitness Side Profile Dropdown Menu (Sidebar Options) */}
                  {!isSportsActive && !isStaff && sportsMenuOpen && (
                    <div
                      className="absolute right-0 top-12 w-64 bg-white rounded-2xl border border-slate-900/85 shadow-[0_18px_40px_rgba(15,23,42,0.18)] py-2 z-50 text-left animate-fadeIn"
                    >
                      {[
                        { id: 'orders', label: 'Orders' },
                        { id: 'attendance', label: 'Attendance' },
                        { id: 'payments', label: 'Payments' },
                        { id: 'subscriptions', label: 'Active Packs and Subscription' },
                        { id: 'trainers', label: 'Assigned Trainers' },
                        { id: 'account', label: 'Account' },
                        { id: 'support', label: 'Support' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSportsMenuOpen(false);
                            if (onOpenDashboard) onOpenDashboard('customer-dashboard', item.id);
                          }}
                          className="w-full px-5 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-100 transition-colors text-left cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}

                      <div className="my-1.5 mx-4 h-px bg-slate-100" />

                      <button
                        type="button"
                        onClick={() => {
                          setSportsMenuOpen(false);
                          if (onLogout) onLogout();
                        }}
                        className="w-full px-5 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left cursor-pointer"
                      >
                        Logout
                      </button>
                    </div>
                  )}

                  {/* Sports Side Profile Dropdown Menu (Image 1) */}
                  {isSportsActive && !isStaff && sportsMenuOpen && (
                    <div
                      className="absolute right-0 top-12 w-60 bg-white rounded-2xl border border-slate-900/85 shadow-[0_18px_40px_rgba(15,23,42,0.18)] py-2 z-50 text-left animate-fadeIn"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSportsMenuOpen(false);
                          if (onOpenDashboard) onOpenDashboard('sports-profile', { tab: 'my-games' });
                        }}
                        className="w-full px-5 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-100 transition-colors text-left cursor-pointer"
                      >
                        View Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSportsMenuOpen(false);
                          if (onOpenDashboard) onOpenDashboard('sports-profile', { tab: 'bookings' });
                        }}
                        className="w-full px-5 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-100 transition-colors text-left cursor-pointer"
                      >
                        My Purchases
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSportsMenuOpen(false);
                          if (onOpenDashboard) onOpenDashboard('sports-profile', { tab: 'passbook' });
                        }}
                        className="w-full px-5 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-100 transition-colors text-left cursor-pointer"
                      >
                        Passbook
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSportsMenuOpen(false);
                          if (onOpenSportsPage) onOpenSportsPage();
                        }}
                        className="w-full px-5 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-100 transition-colors text-left cursor-pointer"
                      >
                        Blogs
                      </button>

                      <div className="my-1.5 mx-4 h-px bg-slate-100" />

                      <button
                        type="button"
                        onClick={() => {
                          setSportsMenuOpen(false);
                          if (onOpenDashboard) onOpenDashboard('sports-customer-dashboard', { tab: 'trainers' });
                        }}
                        className="w-full px-5 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-100 transition-colors text-left cursor-pointer"
                      >
                        Trainer Queries
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSportsMenuOpen(false);
                          if (onOpenSportsHelp) onOpenSportsHelp();
                          else if (onOpenDashboard) onOpenDashboard('sports-customer-dashboard', { tab: 'support' });
                        }}
                        className="w-full px-5 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-100 transition-colors text-left cursor-pointer"
                      >
                        Help & Support
                      </button>

                      <div className="my-1.5 mx-4 h-px bg-slate-100" />

                      <button
                        type="button"
                        onClick={() => {
                          setSportsMenuOpen(false);
                          if (onLogout) onLogout();
                        }}
                        className="w-full px-5 py-2.5 text-sm font-medium text-slate-900 hover:bg-rose-50 hover:text-rose-600 transition-colors text-left cursor-pointer"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="auth-action-group">
                  <button
                    type="button"
                    className={`pams-btn-user-icon ${isSportsActive ? 'sports-user-icon' : ''}`}
                    onClick={() => {
                      if (onOpenLogin) onOpenLogin(isSportsActive ? { category: 'sports', origin: 'sports' } : null);
                      else if (onOpenJoin) onOpenJoin(isSportsActive ? { category: 'sports', origin: 'sports' } : null);
                    }}
                    aria-label="User Account"
                    title={isSportsActive ? "Sports Log In / Sign Up" : "Log In / Sign Up"}
                  >
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </button>

                  <button
                    type="button"
                    className={`pams-btn-join-primary ${isSportsActive ? 'sports-btn-theme' : ''}`}
                    onClick={() => {
                      if (onOpenJoin) onOpenJoin(isSportsActive ? { category: 'sports', origin: 'sports' } : null);
                    }}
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

        {/* Secondary Navigation Bar (Fitness vs Sports) */}
        {!isSportsActive ? (
          <SecondaryNavbar
            activeSection={activeTab}
            onNavigate={handleScrollTo}
          />
        ) : (
          <nav className="bg-white border-b border-slate-200/80 px-6 sm:px-10 py-2.5 hidden md:flex items-center justify-end gap-7 text-sm font-medium text-slate-800">
            <button
              type="button"
              onClick={() => {
                if (onOpenSportsPage) onOpenSportsPage('overview');
              }}
              className={`hover:text-[#059669] transition-colors cursor-pointer ${
                currentView === 'pams-sports' && sportsSectionMode === 'overview' ? 'text-[#059669] font-semibold' : ''
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => {
                if (onOpenSportsPage) onOpenSportsPage('games');
              }}
              className={`hover:text-[#059669] transition-colors cursor-pointer ${
                currentView === 'pams-sports' && sportsSectionMode === 'games' ? 'text-[#059669] font-semibold' : ''
              }`}
            >
              Games
            </button>
            <button
              type="button"
              onClick={() => {
                if (onOpenSportsPage) onOpenSportsPage('venues');
              }}
              className={`hover:text-[#059669] transition-colors cursor-pointer ${
                currentView === 'pams-sports' && sportsSectionMode === 'venues' ? 'text-[#059669] font-semibold' : ''
              }`}
            >
              Venues
            </button>
            <button
              type="button"
              onClick={() => {
                if (onOpenSportsPage) onOpenSportsPage('trainers');
              }}
              className={`hover:text-[#059669] transition-colors cursor-pointer ${
                currentView === 'pams-sports' && sportsSectionMode === 'trainers' ? 'text-[#059669] font-semibold' : ''
              }`}
            >
              Trainers
            </button>
          </nav>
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
                      if (onOpenDashboard) onOpenDashboard(isSportsActive ? 'sports-customer-dashboard' : 'customer-dashboard');
                    }}
                  >
                    {isSportsActive ? 'Sports Dashboard 🏸' : 'Open Dashboard 🏋️'}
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
                  if (onOpenJoin) onOpenJoin(isSportsActive ? { category: 'sports', origin: 'sports' } : null);
                }}
              >
                {isSportsActive ? 'JOIN SPORTS' : 'GET STARTED / JOIN NOW'}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
