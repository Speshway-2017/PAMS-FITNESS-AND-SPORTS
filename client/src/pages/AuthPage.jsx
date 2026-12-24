import React, { useState, useEffect } from 'react';
import {
  loginUser,
  signupUser,
  requestPasswordResetOtp,
  resetPasswordWithOtp,
} from '../services/api';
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
  const [authMode, setAuthMode] = useState('login');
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
    setAuthMode('login');
    setResetStep(1);
    setResetIdentifier('');
    setResetOtp('');
    setResetNewPassword('');
    setResetConfirmPassword('');
    setMaskedResetEmail('');
    setFullName('');
    setEmail('');
    setPhone('');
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
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [resetStep, setResetStep] = useState(1);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [maskedResetEmail, setMaskedResetEmail] = useState('');

  const handleToggleAuthMode = (nextMode) => {
    setAuthMode(nextMode);
    setStatusMessage(null);
    setPassword('');
    if (nextMode === 'forgot') {
      setResetStep(1);
      setResetIdentifier(emailOrPhone.trim());
      setResetOtp('');
      setResetNewPassword('');
      setResetConfirmPassword('');
      setMaskedResetEmail('');
    }
  };

  // Status message
  const [statusMessage, setStatusMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendResetOtp = async (identifierValue) => {
    const cleanId = String(identifierValue || resetIdentifier || '').trim();
    if (!cleanId) {
      setStatusMessage({ type: 'error', text: 'Please enter your email or phone number.' });
      return;
    }
    setIsLoading(true);
    setStatusMessage(null);
    try {
      const res = await requestPasswordResetOtp({
        emailOrPhone: cleanId,
        domain: isSportsMode ? 'sports' : 'fitness',
      });
      setIsLoading(false);
      setMaskedResetEmail(res.maskedEmail || cleanId);
      setResetStep(2);
      setStatusMessage({
        type: 'success',
        text: res.message || 'Verification code sent to your email.',
      });
    } catch (err) {
      setIsLoading(false);
      setStatusMessage({
        type: 'error',
        text: err.message || 'Could not send verification code.',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (authMode === 'forgot') {
      if (resetStep === 1) {
        await handleSendResetOtp(resetIdentifier);
        return;
      }
      if (!/^\d{6}$/.test(resetOtp.trim())) {
        setStatusMessage({ type: 'error', text: 'Please enter the 6-digit verification code.' });
        return;
      }
      if (resetNewPassword.trim().length < 6) {
        setStatusMessage({ type: 'error', text: 'New password must be at least 6 characters long.' });
        return;
      }
      if (resetNewPassword.trim() !== resetConfirmPassword.trim()) {
        setStatusMessage({ type: 'error', text: 'Passwords do not match. Please re-enter carefully.' });
        return;
      }

      setIsLoading(true);
      setStatusMessage(null);
      try {
        const res = await resetPasswordWithOtp({
          emailOrPhone: resetIdentifier.trim(),
          otp: resetOtp.trim(),
          newPassword: resetNewPassword.trim(),
        });
        setIsLoading(false);
        setAuthMode('login');
        setEmailOrPhone(resetIdentifier.trim());
        setPassword('');
        setResetStep(1);
        setResetOtp('');
        setResetNewPassword('');
        setResetConfirmPassword('');
        setStatusMessage({
          type: 'success',
          text: res.message || 'Password updated! Please sign in with your new password.',
        });
      } catch (err) {
        setIsLoading(false);
        setStatusMessage({
          type: 'error',
          text: err.message || 'Could not reset password.',
        });
      }
      return;
    }

    setIsLoading(true);
    setStatusMessage(null);

    try {
      const domainKey = isSportsMode ? 'sports' : 'gym';
      const res =
        authMode === 'signup'
          ? await signupUser({
            name: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password,
            assignedService: domainKey,
            adminDomain: isSportsMode ? 'sports' : 'fitness',
            category: isSportsMode ? 'sports' : 'fitness',
            domain: isSportsMode ? 'sports' : 'fitness',
          })
          : await loginUser({ emailOrPhone, password });

      const receivedToken = res.token || res.data?.token;
      const receivedUser = res.user || res.data?.user;

      const resolvedLoginUser =
        receivedUser && authMode === 'login'
          ? {
            ...receivedUser,
            origin: isSportsMode ? 'sports' : 'fitness',
          }
          : receivedUser;

      if (receivedToken && resolvedLoginUser) {
        const conflict = sessionManager.checkConflict(resolvedLoginUser.email);
        if (conflict.hasConflict) {
          sessionManager.terminateOtherUserSessions(resolvedLoginUser.email);
        }
        sessionManager.setSession(resolvedLoginUser, receivedToken);
        if (setAuthToken) setAuthToken(receivedToken);
        if (setAuthUser) setAuthUser(resolvedLoginUser);
        if (setIsAuthenticated) setIsAuthenticated(true);
      } else if (receivedToken) {
        sessionStorage.setItem('pams_auth_token', receivedToken);
        sessionStorage.setItem('titan_token', receivedToken);
        if (setAuthToken) setAuthToken(receivedToken);
        if (setIsAuthenticated) setIsAuthenticated(true);
      }

      const fallbackIdentifier = authMode === 'signup' ? email.trim() : emailOrPhone;
      const userData = resolvedLoginUser || {
        name: (authMode === 'signup' ? fullName.trim() : emailOrPhone.split('@')[0]) || 'Member',
        email: authMode === 'signup' ? email.trim() : undefined,
        phone: authMode === 'signup' ? phone.trim() : undefined,
        emailOrPhone: fallbackIdentifier,
        role: fallbackIdentifier.toLowerCase() === 'abhigangamolla@gmail.com' ? 'superadmin' : 'member',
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
          if (resolvedLoginUser && authMode === 'login') {
            onAuthSuccess({
              ...resolvedLoginUser,
              authMode,
              pendingBooking,
            });
          } else {
            onAuthSuccess({
              ...userData,
              authMode,
              pendingBooking,
              origin: isSportsMode ? 'sports' : 'fitness',
              assignedService: userData.assignedService || (isSportsMode ? 'sports' : 'gym'),
              adminDomain: userData.adminDomain || (isSportsMode ? 'sports' : 'fitness'),
            });
          }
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

  const currentMotivation = currentSlides[activeSlide] || currentSlides[0];

  if (!isOpen) return null;

  const handleClose = () => {
    if (onClose) onClose();
    else if (onBack) onBack();
  };

  return (
    <div
      className={`auth-page-root auth-wave-theme ${isSportsMode ? 'auth-green-wave-theme auth-sports-theme' : 'auth-gym-wave-theme auth-fitness-theme'
        }`}
    >
      {/* Mobile Top Theme Waves & Faint Athlete Watermark */}
      <div className="auth-mobile-top-decor" aria-hidden="true">
        <svg className="auth-top-wave-svg" viewBox="0 0 390 230" preserveAspectRatio="none">
          <defs>
            <linearGradient id={isSportsMode ? 'authTopWaveGradSports' : 'authTopWaveGradGym'} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isSportsMode ? '#16A34A' : '#EA580C'} stopOpacity="0.95" />
              <stop offset="55%" stopColor={isSportsMode ? '#4ADE80' : '#FB923C'} stopOpacity="0.45" />
              <stop offset="100%" stopColor={isSportsMode ? '#DCFCE7' : '#FFEDD5'} stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 L195,0 C130,38 78,62 0,108 Z"
            fill={`url(#${isSportsMode ? 'authTopWaveGradSports' : 'authTopWaveGradGym'})`}
          />
          <path
            d="M0,78 C58,42 128,22 232,0 L282,0 C168,46 86,88 0,148 Z"
            fill={isSportsMode ? '#BBF7D0' : '#FED7AA'}
            fillOpacity="0.44"
          />
          <path
            d="M240,0 L390,0 L390,192 C335,165 288,92 240,0 Z"
            fill={isSportsMode ? '#86EFAC' : '#FDBA74'}
            fillOpacity="0.25"
          />
        </svg>
        <img
          src={isSportsMode ? authHeroBadmintonImg : authHeroGymImg}
          alt=""
          className="auth-top-athlete-watermark"
        />
      </div>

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
        {/* Main Split Screen Container */}
        <div
          className={`auth-split-container ${isSportsMode ? 'sports-theme' : ''}`}
        >
        {/* LEFT EDITORIAL VISUAL SHOWCASE */}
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

          <div className="auth-hero-text-content">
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

        {/* AUTH FORM PANEL (Right Column) */}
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
              <div
                className="auth-center-brand-lockup"
                onClick={handleClose}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClose(); }}
              >
                <img
                  src={pamsLogoImg}
                  alt="PAMS Fitness & Sports"
                  className="auth-center-logo-img"
                />
                <span className="auth-center-logo-title">PAMS</span>
                <div className="auth-center-logo-sub-row">
                  <span className="auth-sub-hairline" aria-hidden="true" />
                  <span className="auth-center-logo-sub">FITNESS &amp; SPORTS</span>
                  <span className="auth-sub-hairline" aria-hidden="true" />
                </div>
              </div>

              <div className="auth-form-intro">
                <h1 className="auth-form-heading">
                  {authMode === 'signup'
                    ? 'Create your account'
                    : authMode === 'forgot'
                      ? resetStep === 1
                        ? 'Reset your password'
                        : 'Verify & set password'
                      : 'Welcome back'}
                </h1>
                <p className="auth-form-subheading">
                  {authMode === 'signup'
                    ? isSportsMode
                      ? 'Join PAMS Sports to book courts, passes & coaches.'
                      : 'Join PAMS to unlock memberships, classes & trainers.'
                    : authMode === 'forgot'
                      ? resetStep === 1
                        ? 'Enter your email or phone to receive a 6-digit SMTP code.'
                        : `Enter the 6-digit code sent to ${maskedResetEmail || 'your email'}.`
                      : 'Sign in to continue your fitness journey'}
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
                {authMode === 'signup' ? (
                  <>
                    <div className="auth-signup-dual-row">
                      <div className="auth-field-block">
                        <label className="auth-field-label" htmlFor="pams-auth-name">
                          Full Name
                        </label>
                        <div className="auth-input-group">
                          <span className="auth-input-icon" aria-hidden="true">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                              <circle cx="12" cy="7" r="4" />
                            </svg>
                          </span>
                          <input
                            id="pams-auth-name"
                            name="pams_member_fullname"
                            type="text"
                            required
                            readOnly
                            autoComplete="off"
                            placeholder="Full name"
                            value={fullName}
                            onFocus={(e) => e.target.removeAttribute('readonly')}
                            onChange={(e) => setFullName(e.target.value)}
                            className="auth-input-field has-icon"
                          />
                        </div>
                      </div>

                      <div className="auth-field-block">
                        <label className="auth-field-label" htmlFor="pams-auth-phone">
                          Phone Number
                        </label>
                        <div className="auth-input-group">
                          <span className="auth-input-icon" aria-hidden="true">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
                            </svg>
                          </span>
                          <input
                            id="pams-auth-phone"
                            name="pams_member_phone"
                            type="tel"
                            required
                            readOnly
                            autoComplete="off"
                            placeholder="10-digit phone"
                            value={phone}
                            onFocus={(e) => e.target.removeAttribute('readonly')}
                            onChange={(e) => setPhone(e.target.value)}
                            className="auth-input-field has-icon"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="auth-field-block">
                      <label className="auth-field-label" htmlFor="pams-auth-email">
                        Email Address
                      </label>
                      <div className="auth-input-group">
                        <span className="auth-input-icon" aria-hidden="true">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                            <polyline points="22,6 12,13 2,6" />
                          </svg>
                        </span>
                        <input
                          id="pams-auth-email"
                          name="pams_member_email"
                          type="email"
                          required
                          readOnly
                          autoComplete="off"
                          placeholder="Enter your email"
                          value={email}
                          onFocus={(e) => e.target.removeAttribute('readonly')}
                          onChange={(e) => setEmail(e.target.value)}
                          className="auth-input-field has-icon"
                        />
                      </div>
                    </div>
                  </>
                ) : authMode === 'forgot' ? (
                  resetStep === 1 ? (
                    <div className="auth-field-block">
                      <label className="auth-field-label" htmlFor="pams-auth-reset-id">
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
                          id="pams-auth-reset-id"
                          name="pams_reset_identifier"
                          type="text"
                          required
                          readOnly
                          autoComplete="off"
                          placeholder="Enter your registered email or phone"
                          value={resetIdentifier}
                          onFocus={(e) => e.target.removeAttribute('readonly')}
                          onChange={(e) => setResetIdentifier(e.target.value)}
                          className="auth-input-field has-icon"
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="auth-field-block">
                        <div className="auth-field-label-row">
                          <label className="auth-field-label" htmlFor="pams-auth-reset-otp">
                            6-Digit Verification Code
                          </label>
                          <button
                            type="button"
                            disabled={isLoading}
                            className={`auth-forgot-password-link ${isSportsMode ? 'sports-link-theme' : ''}`}
                            onClick={() => handleSendResetOtp(resetIdentifier)}
                          >
                            Resend code
                          </button>
                        </div>
                        <div className="auth-input-group">
                          <span className="auth-input-icon" aria-hidden="true">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                            </svg>
                          </span>
                          <input
                            id="pams-auth-reset-otp"
                            name="pams_reset_otp"
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            required
                            autoComplete="one-time-code"
                            placeholder="Enter 6-digit code"
                            value={resetOtp}
                            onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            className="auth-input-field has-icon"
                          />
                        </div>
                      </div>

                      <div className="auth-signup-dual-row">
                        <div className="auth-field-block">
                          <label className="auth-field-label" htmlFor="pams-auth-new-pass">
                            New Password
                          </label>
                          <div className="auth-input-group auth-password-group">
                            <span className="auth-input-icon" aria-hidden="true">
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                            </span>
                            <input
                              id="pams-auth-new-pass"
                              name="pams_new_secret"
                              type={showPassword ? 'text' : 'password'}
                              required
                              readOnly
                              autoComplete="new-password"
                              placeholder="New password"
                              value={resetNewPassword}
                              onFocus={(e) => e.target.removeAttribute('readonly')}
                              onChange={(e) => setResetNewPassword(e.target.value)}
                              className="auth-input-field has-icon"
                            />
                          </div>
                        </div>

                        <div className="auth-field-block">
                          <label className="auth-field-label" htmlFor="pams-auth-confirm-pass">
                            Confirm Password
                          </label>
                          <div className="auth-input-group">
                            <span className="auth-input-icon" aria-hidden="true">
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            </span>
                            <input
                              id="pams-auth-confirm-pass"
                              name="pams_confirm_secret"
                              type={showPassword ? 'text' : 'password'}
                              required
                              readOnly
                              autoComplete="new-password"
                              placeholder="Confirm password"
                              value={resetConfirmPassword}
                              onFocus={(e) => e.target.removeAttribute('readonly')}
                              onChange={(e) => setResetConfirmPassword(e.target.value)}
                              className="auth-input-field has-icon"
                            />
                          </div>
                        </div>
                      </div>
                    </>
                  )
                ) : (
                  <>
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
                  </>
                )}

                {authMode !== 'forgot' && (
                  <div className="auth-field-block">
                    <div className="auth-field-label-row auth-password-label-row">
                      <label className="auth-field-label" htmlFor="pams-auth-password">
                        Password
                      </label>
                      {authMode === 'login' && (
                        <button
                          type="button"
                          className={`auth-forgot-password-link ${isSportsMode ? 'sports-link-theme' : ''}`}
                          onClick={() => handleToggleAuthMode('forgot')}
                        >
                          Forgot password?
                        </button>
                      )}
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
                    {authMode === 'login' && (
                      <div className="auth-forgot-password-row md:hidden flex justify-end">
                        <button
                          type="button"
                          className={`auth-forgot-password-link ${isSportsMode ? 'sports-link-theme' : ''}`}
                          onClick={() => handleToggleAuthMode('forgot')}
                        >
                          Forgot password?
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Primary Action Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`btn-auth-primary-submit auth-pill-submit ${isSportsMode ? 'auth-green-pill-submit sports-submit-theme' : 'auth-gym-pill-submit'
                    }`}
                >
                  {isLoading ? (
                    <span className="auth-loading-spinner" />
                  ) : (
                    <>
                      <span>
                        {authMode === 'signup'
                          ? 'Create Account'
                          : authMode === 'forgot'
                            ? resetStep === 1
                              ? 'Send Verification Code'
                              : 'Update Password'
                            : 'Sign In'}
                      </span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </>
                  )}
                </button>

                {/* Create Account / Back to Sign In Switch */}
                <div className="auth-create-account-footer">
                  {authMode === 'login' ? (
                    <div className="auth-bottom-flanked">
                      <span className="auth-bottom-hairline" aria-hidden="true" />
                      <p className="auth-bottom-text">
                        New to PAMS?{' '}
                        <button
                          type="button"
                          className={`auth-switch-link ${isSportsMode ? 'sports-link-theme' : ''}`}
                          onClick={() => handleToggleAuthMode('signup')}
                        >
                          Create account
                        </button>
                      </p>
                      <span className="auth-bottom-hairline" aria-hidden="true" />
                    </div>
                  ) : authMode === 'forgot' ? (
                    <p className="auth-bottom-text">
                      Remembered your password?{' '}
                      <button
                        type="button"
                        className={`auth-switch-link ${isSportsMode ? 'sports-link-theme' : ''}`}
                        onClick={() => handleToggleAuthMode('login')}
                      >
                        Back to Sign in
                      </button>
                    </p>
                  ) : (
                    <p className="auth-bottom-text">
                      Already have an account?{' '}
                      <button
                        type="button"
                        className={`auth-switch-link ${isSportsMode ? 'sports-link-theme' : ''}`}
                        onClick={() => handleToggleAuthMode('login')}
                      >
                        Sign in
                      </button>
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Theme Wave & Fitness Accent */}
      <div className="auth-mobile-bottom-wave" aria-hidden="true">
        <svg className="auth-bottom-wave-svg" viewBox="0 0 390 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id={isSportsMode ? 'authBotWave1Sports' : 'authBotWave1Gym'} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isSportsMode ? '#4ADE80' : '#FB923C'} />
              <stop offset="55%" stopColor={isSportsMode ? '#16A34A' : '#F97316'} />
              <stop offset="100%" stopColor={isSportsMode ? '#15803D' : '#EA580C'} />
            </linearGradient>
            <linearGradient id={isSportsMode ? 'authBotWave2Sports' : 'authBotWave2Gym'} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isSportsMode ? '#22C55E' : '#F59E0B'} />
              <stop offset="100%" stopColor={isSportsMode ? '#047857' : '#C2410C'} />
            </linearGradient>
          </defs>
          <path
            d="M0,46 C75,18 155,48 232,36 C305,24 345,6 390,0 L390,100 L0,100 Z"
            fill={isSportsMode ? '#86EFAC' : '#FDBA74'}
            fillOpacity="0.6"
          />
          <path
            d="M0,58 C90,26 175,62 260,42 C325,26 360,12 390,18 L390,100 L0,100 Z"
            fill={`url(#${isSportsMode ? 'authBotWave1Sports' : 'authBotWave1Gym'})`}
          />
          <path
            d="M0,74 C105,46 195,84 295,62 C345,50 370,40 390,46 L390,100 L0,100 Z"
            fill={`url(#${isSportsMode ? 'authBotWave2Sports' : 'authBotWave2Gym'})`}
          />
        </svg>
        <svg
          width="116"
          height="54"
          viewBox="0 0 116 54"
          fill="none"
          style={{ position: 'absolute', right: 14, bottom: 16 }}
        >
          {/* Stylized Dumbbell */}
          <g transform="rotate(-10 42 30)">
            <rect x="14" y="25" width="54" height="6" rx="3" fill="#475569" />
            <rect x="8" y="16" width="8" height="24" rx="4" fill="#0F172A" />
            <rect x="18" y="13" width="9" height="30" rx="4" fill="#1E293B" />
            <rect x="57" y="13" width="9" height="30" rx="4" fill="#1E293B" />
            <rect x="68" y="16" width="8" height="24" rx="4" fill="#0F172A" />
          </g>
          {/* Stylized Shaker Bottle */}
          <rect x="86" y="10" width="20" height="36" rx="5" fill="#0F172A" />
          <rect x="84" y="6" width="24" height="6" rx="2.5" fill="#1E293B" />
          <rect x="92" y="2" width="8" height="5" rx="2" fill="#334155" />
          <line x1="91" y1="20" x2="101" y2="20" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="91" y1="27" x2="99" y2="27" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
};

export default AuthPage;
