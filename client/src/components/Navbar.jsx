import React, { useState } from 'react';
import { useLandingContent } from '../utils/landingContent';
import ServicesMenuDropdown from './ServicesMenuDropdown';

const Navbar = ({ onOpenJoin, onOpenSuperAdmin, onOpenDashboard, activeTab, setActiveTab, currentUser, onLogout }) => {
  const landingContent = useLandingContent();
  const announcement = landingContent?.announcement || {};

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const userRole = (currentUser?.role || '').toLowerCase();
  const isSuperAdmin = userRole === 'superadmin' || userRole === 'super_admin';
  const isAdmin = userRole === 'admin';
  const isReceptionist = userRole === 'receptionist';
  const isTrainer = userRole === 'trainer';
  const isCustomer = userRole === 'customer' || userRole === 'member';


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

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'gyms', label: 'Gyms' },
    { id: 'sports', label: 'Sports' },
    { id: 'trainers', label: 'Trainers' },
    { id: 'membership', label: 'Membership' },
    { id: 'about', label: 'About' },
  ];

  return (
    <>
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
            <div className="nav-user-logged-wrap">
              <button
                type="button"
                className="btn-nav-user-profile"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              >
                <span className="user-avatar-circle" style={{ background: isSuperAdmin ? '#FF202B' : undefined }}>
                  {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                </span>
                <span className="user-name-label">{currentUser.name}</span>
              </button>

              {userDropdownOpen && (
                <div className="nav-user-dropdown-menu">
                  <div className="dropdown-user-header">
                    <strong>{currentUser.name}</strong>
                    <small>{currentUser.emailOrPhone || currentUser.email}</small>
                    {isSuperAdmin && (
                      <span style={{ fontSize: '0.68rem', color: '#FF202B', fontWeight: 800, marginTop: 4, display: 'block' }}>
                        ⚡ SUPER ADMIN
                      </span>
                    )}
                  </div>
                  <div className="dropdown-divider" />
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
                  <button
                    type="button"
                    className="dropdown-item-btn"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      if (onOpenDashboard) onOpenDashboard('customer-dashboard');
                    }}
                  >
                    🏃 My Athlete Portal
                  </button>
                  <div className="dropdown-divider" />
                  <button
                    type="button"
                    className="dropdown-item-btn"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      if (onLogout) onLogout();
                    }}
                  >
                    Log Out
                  </button>
                </div>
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
          <button
            className="btn-join-now mobile-join"
            onClick={() => {
              onOpenJoin();
              setMobileMenuOpen(false);
            }}
          >
            Join Now
          </button>
        </div>
      )}
    </header>
    </>
  );
};

export default Navbar;
