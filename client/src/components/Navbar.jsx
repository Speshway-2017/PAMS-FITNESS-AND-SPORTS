import React, { useState } from 'react';
import { useLandingContent } from '../utils/landingContent';
import ServicesMenuDropdown from './ServicesMenuDropdown';

const Navbar = ({
  onOpenJoin,
  onOpenSuperAdmin,
  onOpenDashboard,
  onBookMembership,
  activeTab,
  setActiveTab,
  currentUser,
  onLogout,
}) => {
  const landingContent = useLandingContent();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const userRole = (currentUser?.role || '').toLowerCase();
  const isSuperAdmin = userRole === 'superadmin' || userRole === 'super_admin';
  const isAdmin = userRole === 'admin';
  const isReceptionist = userRole === 'receptionist';
  const isTrainer = userRole === 'trainer';
  const isStaff = isSuperAdmin || isAdmin || isReceptionist || isTrainer;
  const isCustomer = !isStaff;

  const hasActiveMembership = isStaff || Boolean(
    currentUser?.hasActiveMembership === true ||
    (currentUser?.membershipStatus && currentUser.membershipStatus.toLowerCase() === 'active') ||
    (currentUser?.membership?.status && currentUser.membership?.status.toLowerCase() === 'active') ||
    (Boolean(currentUser?.membershipPlan) &&
      currentUser.membershipPlan !== 'No Active Plan' &&
      currentUser.membershipPlan !== 'No Membership' &&
      currentUser.membershipPlan.trim() !== '')
  );

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'gyms', label: 'Gyms' },
    { id: 'sports', label: 'Sports' },
    { id: 'trainers', label: 'Trainers' },
    { id: 'membership', label: 'Membership' },
    { id: 'about', label: 'About' },
  ];

  const handleSelectService = (serviceKey) => {
    if (isSuperAdmin && onOpenSuperAdmin) {
      onOpenSuperAdmin(serviceKey);
    } else {
      if (serviceKey === 'fitness' || serviceKey.startsWith('discipline-')) {
        setActiveTab('gyms');
        const el = document.getElementById('gyms');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (serviceKey === 'sports' || serviceKey.startsWith('sports')) {
        setActiveTab('sports');
        const el = document.getElementById('sports');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (serviceKey === 'landing' || serviceKey.startsWith('landing')) {
        setActiveTab('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleJumpToGymSection = (sectionId) => {
    setUserDropdownOpen(false);
    if (activeTab !== sectionId) {
      setActiveTab(sectionId);
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="navbar-header">
      <div className="navbar-container">
        {/* Brand Logo */}
        <div className="brand-logo" onClick={() => setActiveTab('home')}>
          <div className="logo-icon-wrap">
            <svg className="logo-svg" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M8 32V8L22 8C27.5228 8 32 12.4772 32 18C32 23.5228 27.5228 28 22 28H14"
                stroke="#FF202B"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 20L25 32"
                stroke="#FF202B"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="logo-text-group">
            <span className="logo-title">PAMS</span>
            <span className="logo-subtitle">FITNESS & SPORTS</span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav">
          {navLinks.map((link) => (
            <button
              key={link.id}
              className={`nav-link ${activeTab === link.id ? 'active' : ''}`}
              onClick={() => setActiveTab(link.id)}
            >
              {link.label}
              {activeTab === link.id && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="navbar-actions">
          {/* Quick Super Admin Hub Button for authenticated admins */}
          {isSuperAdmin && (
            <button
              type="button"
              onClick={onOpenSuperAdmin}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                background: 'linear-gradient(135deg, rgba(255, 32, 43, 0.2), rgba(255, 32, 43, 0.08))',
                border: '1px solid rgba(255, 32, 43, 0.6)',
                borderRadius: 999,
                padding: '6px 14px',
                color: '#FF4D58',
                fontSize: '0.8rem',
                fontWeight: 800,
                letterSpacing: '0.5px',
                cursor: 'pointer',
                boxShadow: '0 0 16px rgba(255, 32, 43, 0.3)',
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)';
                e.currentTarget.style.boxShadow = '0 0 24px rgba(255, 32, 43, 0.6)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = '0 0 16px rgba(255, 32, 43, 0.3)';
              }}
            >
              ⚡ SUPER ADMIN HUB
            </button>
          )}

          {/* Services Menu Dropdown (Only visible for Super Admin) */}
          {isSuperAdmin && (
            <ServicesMenuDropdown onSelectService={handleSelectService} />
          )}

          {/* Search Toggle */}
          <div className="search-wrapper">
            {isSearchOpen && (
              <input
                type="text"
                className="search-input"
                placeholder="Search sports, gyms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
            )}
            <button
              className="icon-btn"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Search"
              title="Search"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>
          </div>

          {/* User Account / Profile / Login */}
          {currentUser ? (
            <div className="nav-user-logged-wrap" style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>

              {/* User Avatar Pill with Dropdown Toggle */}
              <button
                type="button"
                className="btn-nav-user-profile"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  cursor: 'pointer',
                  borderColor: userDropdownOpen ? '#FF202B' : undefined,
                  boxShadow: userDropdownOpen ? '0 0 16px rgba(255, 32, 43, 0.35)' : undefined,
                }}
              >
                <span className="user-avatar-circle" style={{ background: isSuperAdmin ? '#FF202B' : undefined }}>
                  {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                </span>
                <span className="user-name-label">{currentUser.name}</span>
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  style={{
                    transition: 'transform 0.2s ease',
                    transform: userDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    opacity: 0.8,
                  }}
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>

              {/* Profile Dropdown Menu */}
              {userDropdownOpen && (
                <>
                  <div
                    style={{ position: 'fixed', inset: 0, zIndex: 998 }}
                    onClick={() => setUserDropdownOpen(false)}
                  />
                  <div className="nav-user-dropdown-menu" style={{ width: 330, padding: 14 }}>
                    {/* User Identity Header */}
                    <div className="dropdown-user-header" style={{ paddingBottom: 10 }}>
                      <div>
                        <strong>{currentUser.name}</strong>
                        <small>{currentUser.emailOrPhone || currentUser.email}</small>
                      </div>
                      {isSuperAdmin ? (
                        <span style={{ fontSize: '0.68rem', color: '#FF202B', fontWeight: 800, padding: '3px 8px', background: 'rgba(255,32,43,0.15)', borderRadius: 6, border: '1px solid rgba(255,32,43,0.3)' }}>
                          ⚡ SUPER ADMIN
                        </span>
                      ) : isStaff ? (
                        <span style={{ fontSize: '0.68rem', color: '#3B82F6', fontWeight: 800, padding: '3px 8px', background: 'rgba(59,130,246,0.15)', borderRadius: 6, border: '1px solid rgba(59,130,246,0.3)' }}>
                          ⚡ {(currentUser?.role || 'STAFF').toUpperCase()}
                        </span>
                      ) : hasActiveMembership ? (
                        <span style={{ fontSize: '0.68rem', color: '#10B981', fontWeight: 700, padding: '3px 8px', background: 'rgba(16,185,129,0.12)', borderRadius: 6, border: '1px solid rgba(16,185,129,0.3)' }}>
                          ✓ ACTIVE MEMBER
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.68rem', color: '#F59E0B', fontWeight: 700, padding: '3px 8px', background: 'rgba(245,158,11,0.12)', borderRadius: 6, border: '1px solid rgba(245,158,11,0.3)' }}>
                          🔒 NO ACTIVE PLAN
                        </span>
                      )}
                    </div>

                    <div className="dropdown-divider" />

                    {/* Primary Action 1: Book / Manage Gym Membership */}
                    <button
                      type="button"
                      className="dropdown-item-card"
                      style={{
                        background: hasActiveMembership
                          ? 'rgba(16, 185, 129, 0.08)'
                          : 'linear-gradient(135deg, rgba(255, 32, 43, 0.18), rgba(255, 32, 43, 0.06))',
                        border: hasActiveMembership
                          ? '1px solid rgba(16, 185, 129, 0.3)'
                          : '1px solid rgba(255, 32, 43, 0.4)',
                        marginBottom: 6,
                      }}
                      onClick={() => {
                        setUserDropdownOpen(false);
                        if (onBookMembership) {
                          onBookMembership();
                        } else {
                          const el = document.getElementById('membership');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                    >
                      <div className="dropdown-item-icon-box" style={{ background: hasActiveMembership ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 32, 43, 0.3)', borderColor: hasActiveMembership ? '#10B981' : '#FF202B', color: hasActiveMembership ? '#34D399' : '#FF4D58' }}>
                        💳
                      </div>
                      <div className="dropdown-item-info">
                        <div className="dropdown-item-name" style={{ color: hasActiveMembership ? '#34D399' : '#FF4D58', fontWeight: 800 }}>
                          {hasActiveMembership ? 'Gym Membership Active' : 'Book Gym Membership'}
                        </div>
                        <div className="dropdown-item-desc" style={{ color: hasActiveMembership ? '#a7f3d0' : '#ffadb2' }}>
                          {hasActiveMembership ? 'View or renew your membership pass' : 'Choose plan to unlock gym dashboard'}
                        </div>
                      </div>
                      <span className="dropdown-item-badge" style={{ background: hasActiveMembership ? '#10B981' : '#FF202B', color: '#FFF', border: 'none' }}>
                        {hasActiveMembership ? 'Active' : 'Required'}
                      </span>
                    </button>

                    {/* Primary Action 2: Open Gym Dashboard (Only displayed when user has active membership) */}
                    {hasActiveMembership && (
                      <button
                        type="button"
                        className="dropdown-item-card"
                        style={{
                          background: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          marginBottom: 8,
                        }}
                        onClick={() => {
                          setUserDropdownOpen(false);
                          if (onOpenDashboard) {
                            onOpenDashboard('customer-dashboard');
                          }
                        }}
                      >
                        <div className="dropdown-item-icon-box">
                          🏋️
                        </div>
                        <div className="dropdown-item-info">
                          <div className="dropdown-item-name" style={{ color: '#FFF' }}>
                            Open Gym Dashboard
                          </div>
                          <div className="dropdown-item-desc">
                            Workout routines, diet, pass & logs
                          </div>
                        </div>
                        <span className="dropdown-item-badge" style={{ background: 'rgba(255,255,255,0.1)', color: '#FFF' }}>
                          Dashboard
                        </span>
                      </button>
                    )}

                    <div className="dropdown-divider" />
                    <div className="dropdown-section-title">
                      <span>🏟️ Gym Facilities & Sections</span>
                    </div>

                    <div className="dropdown-items-grid">
                      <button
                        type="button"
                        className="dropdown-item-card"
                        onClick={() => handleJumpToGymSection('gyms')}
                      >
                        <div className="dropdown-item-icon-box">🏋️</div>
                        <div className="dropdown-item-info">
                          <div className="dropdown-item-name">Gym & Fitness Areas</div>
                          <div className="dropdown-item-desc">Weights, Cardio, Yoga & Zumba</div>
                        </div>
                        <span className="dropdown-item-badge">Gym</span>
                      </button>

                      <button
                        type="button"
                        className="dropdown-item-card"
                        onClick={() => handleJumpToGymSection('sports')}
                      >
                        <div className="dropdown-item-icon-box">🏸</div>
                        <div className="dropdown-item-info">
                          <div className="dropdown-item-name">Sports Arenas & Courts</div>
                          <div className="dropdown-item-desc">Cricket, Badminton, Swimming, Basketball</div>
                        </div>
                        <span className="dropdown-item-badge">Sports</span>
                      </button>

                      <button
                        type="button"
                        className="dropdown-item-card"
                        onClick={() => handleJumpToGymSection('trainers')}
                      >
                        <div className="dropdown-item-icon-box">🥇</div>
                        <div className="dropdown-item-info">
                          <div className="dropdown-item-name">Meet Our Trainers</div>
                          <div className="dropdown-item-desc">Master coaches & personal trainers</div>
                        </div>
                        <span className="dropdown-item-badge">Coaches</span>
                      </button>

                      <button
                        type="button"
                        className="dropdown-item-card"
                        onClick={() => handleJumpToGymSection('membership')}
                      >
                        <div className="dropdown-item-icon-box">💎</div>
                        <div className="dropdown-item-info">
                          <div className="dropdown-item-name">Membership Pricing</div>
                          <div className="dropdown-item-desc">Monthly, quarterly & annual packages</div>
                        </div>
                        <span className="dropdown-item-badge">Passes</span>
                      </button>
                    </div>

                    {/* Staff Dashboards Section (if user is staff) */}
                    {(isSuperAdmin || isAdmin || isReceptionist || isTrainer) && (
                      <>
                        <div className="dropdown-divider" />
                        <div className="dropdown-section-title">
                          <span>⚡ Management Hubs</span>
                        </div>
                        <div className="dropdown-items-grid">
                          {isSuperAdmin && (
                            <button
                              type="button"
                              className="dropdown-item-btn"
                              style={{ color: '#FF4D58', fontWeight: 700 }}
                              onClick={() => {
                                setUserDropdownOpen(false);
                                if (onOpenSuperAdmin) onOpenSuperAdmin();
                              }}
                            >
                              ⚡ Super Admin Dashboard
                            </button>
                          )}
                          {(isSuperAdmin || isAdmin) && (
                            <button
                              type="button"
                              className="dropdown-item-btn"
                              style={{ fontWeight: 600 }}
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
                              className="dropdown-item-btn"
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
                              className="dropdown-item-btn"
                              onClick={() => {
                                setUserDropdownOpen(false);
                                if (onOpenDashboard) onOpenDashboard('trainer-dashboard');
                              }}
                            >
                              💪 Trainer & Coach Hub
                            </button>
                          )}
                        </div>
                      </>
                    )}

                    {/* Dropdown Footer with Location & Logout */}
                    <div className="dropdown-divider" />
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 4px 2px' }}>
                      <div style={{ fontSize: '10px', color: '#64748b' }}>
                        📍 PAMS Gym & Arena
                      </div>
                      <button
                        type="button"
                        style={{
                          background: 'rgba(255, 32, 43, 0.12)',
                          border: '1px solid rgba(255, 32, 43, 0.3)',
                          color: '#FF4D58',
                          padding: '4px 12px',
                          borderRadius: 6,
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          transition: 'all 0.18s ease',
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.background = '#FF202B';
                          e.currentTarget.style.color = '#FFFFFF';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 32, 43, 0.12)';
                          e.currentTarget.style.color = '#FF4D58';
                        }}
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
            <>
              <button
                className="icon-btn"
                onClick={onOpenJoin}
                aria-label="User account"
                title="Login or Signup"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </button>

              {/* Join Now CTA */}
              <button className="btn-join-now" onClick={onOpenJoin}>
                Join Now
              </button>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          {currentUser && (
            <div style={{ padding: '14px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: 12, marginBottom: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span className="user-avatar-circle" style={{ width: 34, height: 34, fontSize: '0.9rem' }}>
                  {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                </span>
                <div>
                  <div style={{ color: '#FFF', fontWeight: 700, fontSize: '0.9rem' }}>{currentUser.name}</div>
                  <div style={{ color: '#888', fontSize: '0.75rem' }}>{currentUser.emailOrPhone || currentUser.email}</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {hasActiveMembership ? (
                  <button
                    type="button"
                    className="btn-hero-secondary"
                    style={{ width: '100%', padding: '9px 14px', fontSize: '0.82rem', justifyContent: 'center', borderRadius: 8, background: 'rgba(255,255,255,0.08)' }}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (onOpenDashboard) onOpenDashboard('customer-dashboard');
                    }}
                  >
                    🏋️ Open Gym Dashboard
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-hero-primary"
                    style={{ width: '100%', padding: '9px 14px', fontSize: '0.82rem', justifyContent: 'center', borderRadius: 8 }}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (onBookMembership) {
                        onBookMembership();
                      } else {
                        const el = document.getElementById('membership');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                  >
                    💳 Book Gym Membership
                  </button>
                )}
              </div>
            </div>
          )}

          {navLinks.map((link) => (
            <button
              key={link.id}
              className={`mobile-nav-link ${activeTab === link.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(link.id);
                setMobileMenuOpen(false);
              }}
            >
              {link.label}
            </button>
          ))}

          {!currentUser ? (
            <button
              className="btn-join-now mobile-join"
              onClick={() => {
                onOpenJoin();
                setMobileMenuOpen(false);
              }}
            >
              Join Now
            </button>
          ) : (
            <button
              type="button"
              className="mobile-nav-link"
              style={{ color: '#FF4D58', marginTop: 10, textAlign: 'left' }}
              onClick={() => {
                setMobileMenuOpen(false);
                if (onLogout) onLogout();
              }}
            >
              Log Out 🚪
            </button>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
