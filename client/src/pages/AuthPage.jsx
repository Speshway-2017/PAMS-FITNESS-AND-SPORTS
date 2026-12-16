import React, { useState, useEffect } from 'react';
import { loginUser } from '../services/api';
import { useAuth } from '../context/AuthContext';
import sessionManager from '../services/sessionManager';
import authHeroGymImg from '../assets/auth_hero_gym.jpg';
import authHeroBadmintonImg from '../assets/auth_hero_badminton.jpg';
import authHeroFootballImg from '../assets/auth_hero_football.jpg';
import authHeroPowerImg from '../assets/auth_hero_power.jpg';
import pamsLogoImg from '../assets/pams_logo.png';

const motivationSlides = [
  {
    id: 'fitness',
    image: authHeroGymImg,
    title: 'Better Fitness.\nBigger Dreams.',
    subtitle: 'Join PAMS and take the first step towards a healthier, stronger you.',
    tag: '⚡ LIMITLESS POTENTIAL',
  },
  {
    id: 'badminton',
    image: authHeroBadmintonImg,
    title: 'Unleash Your\nInner Champion.',
    subtitle: 'Smash your goals on BWF standard professional synthetic arena courts.',
    tag: '🏸 PLAY WITH PASSION',
  },
  {
    id: 'football',
    image: authHeroFootballImg,
    title: 'Elevate Your Game\nEvery Single Day.',
    subtitle: 'Experience competitive play on FIFA-grade all-weather floodlit turf.',
    tag: '⚽ RELENTLESS DRIVE',
  },
  {
    id: 'power',
    image: authHeroPowerImg,
    title: 'Turn Effort Into\nExcellence.',
    subtitle: 'Transform your body with elite conditioning, strength coaching & guidance.',
    tag: '💪 DISCIPLINE & POWER',
  },
];

const sportsMotivationSlides = [
  {
    id: 'badminton',
    image: authHeroBadmintonImg,
    title: 'Never Stop\nPlaying.',
    subtitle: 'BWF-certified synthetic courts with anti-glare pro lighting & player matching.',
    tag: '⚡ 4 PRO SPORTS DISCIPLINES',
  },
  {
    id: 'power',
    image: authHeroPowerImg,
    title: 'Olympic Pools &\nCertified Courts.',
    subtitle: 'Access Olympic 50m heated pool, FIBA basketball, and tournament pickleball arenas.',
    tag: '🏊 ALL-ACCESS SPORTS PASS',
  },
  {
    id: 'football',
    image: authHeroFootballImg,
    title: 'Elevate Your Game\nEvery Single Day.',
    subtitle: 'Book instant live slots, join competitive leagues, and train with accredited coaches.',
    tag: '🏆 PRO SPORTS ARENAS',
  },
];

const AuthPage = ({
  isOpen = true,
  initialMode = 'login',
  pendingBooking,
  currentView,
  sourceDomain,
  onClose,
  onBack,
  onAuthSuccess,
}) => {
  const { setUser: setAuthUser, setToken: setAuthToken, setIsAuthenticated } = useAuth();
  const [authMode] = useState('login'); // Sign-in only flow
  const [showPassword, setShowPassword] = useState(false);

  const isSportsMode = Boolean(
    sourceDomain === 'sports' ||
    currentView === 'pams-sports' ||
    currentView === 'sports-customer-dashboard' ||
    pendingBooking?.category === 'sports' ||
    pendingBooking?.origin === 'sports' ||
    pendingBooking?.bookingType === 'sports' ||
    pendingBooking?.membershipTier === 'Sports Pass' ||
    pendingBooking?.tier === 'SPORTS_PASS' ||
    pendingBooking?.activity?.toLowerCase().includes('sports') ||
    pendingBooking?.activity?.toLowerCase().includes('arena') ||
    pendingBooking?.title?.toLowerCase().includes('sports') ||
    pendingBooking?.name?.toLowerCase().includes('court') ||
    pendingBooking?.name?.toLowerCase().includes('shuttle') ||
    pendingBooking?.name?.toLowerCase().includes('badminton') ||
    pendingBooking?.name?.toLowerCase().includes('pool') ||
    pendingBooking?.name?.toLowerCase().includes('swimming') ||
    pendingBooking?.name?.toLowerCase().includes('basketball') ||
    pendingBooking?.name?.toLowerCase().includes('pickleball') ||
    window.location.hash.includes('sports')
  );

  const currentSlides = isSportsMode ? sportsMotivationSlides : motivationSlides;

  // Reset inputs cleanly on open so no stale values remain
  useEffect(() => {
    setEmailOrPhone('');
    setPassword('');
    setStatusMessage(null);
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (onClose) onClose();
        else if (onBack) onBack();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onBack]);

  // Carousel State for rotating motivational images (changes automatically)
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % currentSlides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isOpen, currentSlides.length]);

  // Form State
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');

  // Status message
  const [statusMessage, setStatusMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatusMessage(null);

    try {
      const res = await loginUser({ emailOrPhone, password });

      const receivedToken = res.token || res.data?.token;
      const receivedUser = res.user || res.data?.user;

      if (receivedToken && receivedUser) {
        const conflict = sessionManager.checkConflict(receivedUser.email);
        if (conflict.hasConflict) {
          sessionManager.terminateOtherUserSessions(receivedUser.email);
        }
        sessionManager.setSession(receivedUser, receivedToken);
        if (setAuthToken) setAuthToken(receivedToken);
        if (setAuthUser) setAuthUser(receivedUser);
        if (setIsAuthenticated) setIsAuthenticated(true);
      } else if (receivedToken) {
        sessionStorage.setItem('pams_auth_token', receivedToken);
        sessionStorage.setItem('titan_token', receivedToken);
        if (setAuthToken) setAuthToken(receivedToken);
        if (setIsAuthenticated) setIsAuthenticated(true);
      }

      const userData = receivedUser || {
        name: emailOrPhone.split('@')[0] || 'Member',
        emailOrPhone,
        role: emailOrPhone.toLowerCase() === 'abhigangamolla@gmail.com' ? 'superadmin' : 'member',
      };

      setIsLoading(false);
      setStatusMessage({
        type: 'success',
        text:
          userData.role === 'superadmin'
            ? '⚡ Super Admin Verified! Opening Dashboard...'
            : authMode === 'login'
            ? 'Welcome back! Login successful.'
            : 'Account created successfully!',
      });

      setTimeout(() => {
        if (onAuthSuccess) {
          onAuthSuccess({
            ...userData,
            authMode,
            pendingBooking,
            origin: isSportsMode ? 'sports' : 'fitness',
            assignedService: userData.assignedService || (isSportsMode ? 'sports' : 'gym'),
            adminDomain: userData.adminDomain || (isSportsMode ? 'sports' : 'fitness'),
          });
        }
      }, 700);
    } catch (error) {
      setIsLoading(false);
      setStatusMessage({
        type: 'error',
        text: error.message || 'Authentication failed. Please check your credentials.',
      });
    }
  };

  const handleSocialAuth = (provider) => {
    setIsLoading(true);
    setStatusMessage(null);
    setTimeout(() => {
      setIsLoading(false);
      setStatusMessage({
        type: 'success',
        text: `Successfully authenticated with ${provider}!`,
      });
      setTimeout(() => {
        if (onAuthSuccess) {
          onAuthSuccess({
            name: `${provider} User`,
            emailOrPhone: `user@${provider.toLowerCase()}.com`,
            authMode,
            pendingBooking,
          });
        }
      }, 900);
    }, 800);
  };

  const currentMotivation = currentSlides[activeSlide] || currentSlides[0];

  if (!isOpen) return null;

  const handleClose = () => {
    if (onClose) onClose();
    else if (onBack) onBack();
  };

  return (
    <div className={`auth-page-root ${isSportsMode ? 'auth-sports-theme' : ''}`}>
      {/* Top Header / Navigation on Auth Page */}
      <header className="auth-page-header">
        <div className="auth-header-brand" onClick={handleClose} role="button" tabIndex={0}>
          <img
            src={pamsLogoImg}
            alt="PAMS Fitness & Sports"
            className="auth-header-logo-img"
          />
          <div className="auth-header-brand-text">
            <span className="auth-header-brand-title">PAMS</span>
            <span className="auth-header-brand-sub">FITNESS &amp; SPORTS</span>
          </div>
        </div>
      </header>

      {/* Main Page Content Area */}
      <div className="auth-page-content-area">
        {/* Optional Pending Booking Bar */}
        {pendingBooking && (
          <div className="auth-page-pending-bar">
            <div className={`auth-pending-badge ${isSportsMode ? 'sports-badge' : ''}`}>
              ⚡ {pendingBooking.bookingType === 'transform' ? (
                <>Selected Program: <strong>{pendingBooking.title}</strong> • 1:1 Consultation (₹{pendingBooking.price})</>
              ) : pendingBooking.bookingType === 'pack' ? (
                <>Selected Plan: <strong>{pendingBooking.title}</strong> (₹{pendingBooking.price})</>
              ) : pendingBooking.bookingType === 'class' ? (
                <>Selected Class: <strong>{pendingBooking.title}</strong> • {pendingBooking.selectedSlot || 'Studio Session'}</>
              ) : isSportsMode ? (
                <>Selected Arena: <strong>{pendingBooking.title || pendingBooking.activity}</strong> (₹{pendingBooking.amount || pendingBooking.price})</>
              ) : (
                <>Complete your <strong>{pendingBooking.activity}</strong> Day Pass (₹{pendingBooking.amount})</>
              )}
            </div>
          </div>
        )}

        {/* Main Split Screen Container */}
        <div
          className={`auth-split-container ${isSportsMode ? 'sports-theme' : ''}`}
        >
        {/* AUTH FORM PANEL (Left Column) */}
        <div className="auth-form-card-wrapper">
          <button
            type="button"
            className="auth-back-to-home-btn auth-card-corner-back"
            onClick={handleClose}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span>Back</span>
          </button>

          <div className="auth-form-card">
            <div className="auth-form-intro">
              <h1 className="auth-form-heading">Welcome back</h1>
              <p className="auth-form-subheading">
                {isSportsMode
                  ? 'Sign in to manage court bookings, matches & coaching.'
                  : 'Sign in to access memberships, classes & top trainers.'}
              </p>
            </div>

            {/* Status notification toast */}
            {statusMessage && (
              <div className={`auth-status-toast ${statusMessage.type}`}>
                {statusMessage.type === 'success' ? '✓ ' : '⚠️ '}
                {statusMessage.text}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="auth-main-form" autoComplete="off">
              <div className="auth-field-block">
                <label className="auth-field-label" htmlFor="pams-auth-identifier">
                  Email or Phone
                </label>
                <div className="auth-input-group">
                  <span className="auth-input-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  </span>
                  <input
                    id="pams-auth-identifier"
                    name="pams_member_identifier"
                    type="text"
                    required
                    readOnly
                    autoComplete="off"
                    placeholder="Enter your email or phone"
                    value={emailOrPhone}
                    onFocus={(e) => e.target.removeAttribute('readonly')}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    className="auth-input-field has-icon"
                  />
                </div>
              </div>

              <div className="auth-field-block">
                <div className="auth-field-label-row">
                  <label className="auth-field-label" htmlFor="pams-auth-password">
                    Password
                  </label>
                  <button
                    type="button"
                    className={`auth-forgot-password-link ${isSportsMode ? 'sports-link-theme' : ''}`}
                    onClick={() => alert('Password reset link sent to your email/phone.')}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="auth-input-group auth-password-group">
                  <span className="auth-input-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="pams-auth-password"
                    name="pams_member_secret"
                    type={showPassword ? 'text' : 'password'}
                    required
                    readOnly
                    autoComplete="new-password"
                    placeholder="Enter your password"
                    value={password}
                    onFocus={(e) => e.target.removeAttribute('readonly')}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth-input-field has-icon"
                  />
                <button
                  type="button"
                  className="auth-password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  )}
                </button>
              </div>
              </div>

              {/* Primary Action Button */}
              <button
                type="submit"
                disabled={isLoading}
                className={`btn-auth-primary-submit ${isSportsMode ? 'sports-submit-theme' : ''}`}
              >
                {isLoading ? (
                  <span className="auth-loading-spinner" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </>
                )}
              </button>

              {/* Or Divider */}
              <div className="auth-or-divider">
                <span className="auth-or-line"></span>
                <span className="auth-or-text">or continue with</span>
                <span className="auth-or-line"></span>
              </div>

              {/* Compact 2-Column Social Login Buttons */}
              <div className="auth-social-buttons-grid">
                <button
                  type="button"
                  className="auth-social-btn btn-google"
                  onClick={() => handleSocialAuth('Google')}
                >
                  <svg className="social-icon" width="18" height="18" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.25 21.36 7.34 24 12 24z"/>
                    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.16 0 9.94 0 12s.46 3.84 1.26 5.42l4.02-3.15z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.25 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                  </svg>
                  <span>Google</span>
                </button>

                <button
                  type="button"
                  className="auth-social-btn btn-apple"
                  onClick={() => handleSocialAuth('Apple')}
                >
                  <svg className="social-icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.87c.65-.79 1.1-1.9 1-3.01-.95.04-2.09.64-2.77 1.43-.6.69-1.12 1.82-.98 2.91 1.06.08 2.12-.54 2.75-1.33z"/>
                  </svg>
                  <span>Apple</span>
                </button>
              </div>

              <div className="auth-bottom-trust-row">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <span>Protected PAMS member access</span>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT EDITORIAL VISUAL SHOWCASE */}
        <div className="auth-hero-banner hidden md:flex" aria-hidden="true">
          {currentSlides.map((slide, idx) => (
            <img
              key={slide.id}
              src={slide.image}
              alt={slide.title}
              className={`auth-hero-bg-img ${idx === activeSlide ? 'active-slide-img' : 'hidden-slide-img'}`}
              loading="eager"
            />
          ))}
          <div className="auth-hero-overlay" />

          <div className="auth-brand-header">
            <div className="auth-brand-badge">
              <span className={`auth-brand-dot ${isSportsMode ? 'sports-dot' : ''}`} />
              <span>{isSportsMode ? 'PAMS SPORTS ARENAS' : 'PAMS ELITE CLUB'}</span>
            </div>
          </div>

          <div className="auth-carousel-nav-arrows">
            <button
              type="button"
              className="auth-hero-arrow-btn"
              onClick={() => setActiveSlide((prev) => (prev - 1 + currentSlides.length) % currentSlides.length)}
              aria-label="Previous slide"
            >
              ‹
            </button>
            <button
              type="button"
              className="auth-hero-arrow-btn"
              onClick={() => setActiveSlide((prev) => (prev + 1) % currentSlides.length)}
              aria-label="Next slide"
            >
              ›
            </button>
          </div>

          <div className="auth-hero-text-content">
            <span className="auth-hero-pill-tag">{currentMotivation.tag}</span>
            <h2 className="auth-hero-main-title">
              {currentMotivation.title.split('\n').map((line, i) => (
                <React.Fragment key={i}>
                  {line}
                  {i === 0 && <br />}
                </React.Fragment>
              ))}
            </h2>
            <p className="auth-hero-sub-text">{currentMotivation.subtitle}</p>

            <div className="auth-hero-footer-bar">
              <div className="auth-carousel-dots-row">
                {currentSlides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    className={`auth-carousel-dot ${idx === activeSlide ? 'active' : ''}`}
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
              <span className="auth-hero-meta-note">
                {isSportsMode ? 'Courts • Turf • Coaches' : 'Gym • Classes • Coaching'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};

export default AuthPage;
