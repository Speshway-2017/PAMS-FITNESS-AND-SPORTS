import React, { useState, useEffect } from 'react';
import eliteLoungeImg from '../assets/pams_elite_lounge.jpg';
import proTrainingImg from '../assets/pams_pro_training.jpg';
import groupWorkoutImg from '../assets/pams_group_workout_card.jpg';

export const ALL_PACKS = [
  // ELITE PACKS
  {
    id: 'elite-12m',
    months: 12,
    tier: 'ELITE',
    title: '12 Month PAMS Pass Elite Plus',
    brandBadge: 'pams pass ELITE',
    originalPrice: '21,390',
    discountedPrice: '17,850',
    perMonth: '1,488',
    savings: '3,540',
    tagline: 'All-inclusive multi-centre fitness, sports & recovery pass',
    heroImage: eliteLoungeImg,
    offers: [
      { text: 'FREE 2.5 Months Extension', highlight: 'T&C' },
      { text: 'Extra ₹3,540 OFF applied automatically', highlight: 'T&C' },
      { text: 'Free Kickstart Onboarding Pack (Two 1:1 Trainer Sessions)', highlight: 'T&C' },
      { text: 'Complimentary ₹1,000 PAMS Activewear voucher', highlight: 'T&C' },
    ],
    aboutPack: [
      '60 days of free membership pause (pause and resume anytime)',
      'Access 60 sessions in other cities & partner centres across India',
      'Unlimited access to all trainer-led group fitness classes (Yoga, Dance, Strength+, HRX)',
      'Unlimited access to all ELITE & PRO gym workout floors',
      'Olympic-standard swimming pools & tournament badminton courts',
      'Free membership transfer to family/friend within 90 days',
      'Complimentary quarterly InBody 360 body composition scans',
    ],
    centresCount: '250+ Centres across 22 Cities',
    amenities: ['Keyless Smart Lockers', 'Private Shower & Steam Suites', 'Sanitized Towel Service', 'Electrolyte Stations'],
  },
  {
    id: 'elite-6m',
    months: 6,
    tier: 'ELITE',
    title: '6 Month PAMS Pass Elite Plus',
    brandBadge: 'pams pass ELITE',
    originalPrice: '17,450',
    discountedPrice: '14,690',
    perMonth: '2,448',
    savings: '2,760',
    tagline: 'Flexible semi-annual all-access gym & fitness pass',
    heroImage: eliteLoungeImg,
    offers: [
      { text: 'FREE 1 Month Extension', highlight: 'T&C' },
      { text: 'Extra ₹2,760 OFF applied automatically', highlight: 'T&C' },
      { text: 'Free Kickstart Onboarding Pack (Two 1:1 Trainer Sessions)', highlight: 'T&C' },
    ],
    aboutPack: [
      '30 days of free membership pause',
      'Access 30 sessions in other cities & partner centres',
      'Unlimited access to all trainer-led group fitness classes',
      'All ELITE & PRO gym workout floors nationwide',
      '2 Complimentary Olympic swimming & arena passes',
      'Free membership transfer within 45 days',
      'Complimentary InBody 360 baseline body composition scan',
    ],
    centresCount: '250+ Centres across 22 Cities',
    amenities: ['Keyless Smart Lockers', 'Private Shower & Steam Suites', 'Sanitized Towel Service', 'Electrolyte Stations'],
  },
  {
    id: 'elite-3m',
    months: 3,
    tier: 'ELITE',
    title: '3 Month PAMS Pass Elite Plus',
    brandBadge: 'pams pass ELITE',
    originalPrice: '12,050',
    discountedPrice: '10,849',
    perMonth: '3,616',
    savings: '2,100',
    tagline: 'Quarterly starter pass with full elite privileges',
    heroImage: eliteLoungeImg,
    offers: [
      { text: 'Extra ₹2,100 OFF applied automatically', highlight: 'T&C' },
      { text: 'Free Kickstart Onboarding Pack (Two 1:1 Trainer Sessions)', highlight: 'T&C' },
      { text: '₹500 OFF* on PAMS Activewear collection', highlight: 'T&C' },
    ],
    aboutPack: [
      '10 days of free membership pause',
      'Access 15 sessions in other cities & partner centres',
      'Unlimited access to all trainer-led group fitness classes',
      'All ELITE & PRO gym workout floors',
      '1,000+ On-demand HD workout & posture videos',
      'Full locker, shower & steam amenities access',
    ],
    centresCount: '250+ Centres across 22 Cities',
    amenities: ['Keyless Smart Lockers', 'Private Shower & Steam Suites', 'Sanitized Towel Service', 'Electrolyte Stations'],
  },
  // PRO PACKS
  {
    id: 'pro-12m',
    months: 12,
    tier: 'PRO',
    title: '12 Month PAMS Pass Pro Plus',
    brandBadge: 'pams pass PRO',
    originalPrice: '14,990',
    discountedPrice: '10,680',
    perMonth: '890',
    savings: '4,310',
    tagline: 'Dedicated full-access strength, cardio & functional gym pass',
    heroImage: proTrainingImg,
    offers: [
      { text: 'FREE 1.5 Months Extension', highlight: 'T&C' },
      { text: 'Extra ₹4,310 OFF applied automatically', highlight: 'T&C' },
      { text: '1 Free 1:1 Master Trainer Fitness Assessment', highlight: 'T&C' },
      { text: 'Complimentary ₹500 PAMS Activewear voucher', highlight: 'T&C' },
    ],
    aboutPack: [
      '45 days of free membership pause (pause and resume anytime)',
      'Access all PAMS PRO gym centres nationwide',
      'Unlimited access to strength, cardio & Olympic lifting floors',
      'Advanced biometric & body composition analysis',
      'Free membership transfer within 60 days',
      'Full locker room, shower & steam facilities access',
    ],
    centresCount: '180+ Pro Centres across 18 Cities',
    amenities: ['Keyless Smart Lockers', 'Shower & Steam Suites', 'Sanitized Towels', 'Electrolyte Stations'],
  },
  {
    id: 'pro-6m',
    months: 6,
    tier: 'PRO',
    title: '6 Month PAMS Pass Pro Plus',
    brandBadge: 'pams pass PRO',
    originalPrice: '11,490',
    discountedPrice: '8,990',
    perMonth: '1,498',
    savings: '2,500',
    tagline: 'Semi-annual unlimited PRO gym & workout pass',
    heroImage: proTrainingImg,
    offers: [
      { text: 'FREE 15 Days Extension', highlight: 'T&C' },
      { text: 'Extra ₹2,500 OFF applied automatically', highlight: 'T&C' },
      { text: '1 Free 1:1 Master Trainer Assessment', highlight: 'T&C' },
    ],
    aboutPack: [
      '20 days of free membership pause',
      'Access all PAMS PRO gym centres nationwide',
      'Unlimited access to strength & functional workout floors',
      'Smart workout tracking on PAMS mobile app',
      'Free locker room & steam facilities access',
    ],
    centresCount: '180+ Pro Centres across 18 Cities',
    amenities: ['Keyless Smart Lockers', 'Shower & Steam Suites', 'Sanitized Towels'],
  },
  {
    id: 'pro-3m',
    months: 3,
    tier: 'PRO',
    title: '3 Month PAMS Pass Pro Plus',
    brandBadge: 'pams pass PRO',
    originalPrice: '7,990',
    discountedPrice: '5,990',
    perMonth: '1,996',
    savings: '2,000',
    tagline: 'Quarterly starter pass for dedicated gym training',
    heroImage: proTrainingImg,
    offers: [
      { text: 'Extra ₹2,000 OFF applied automatically', highlight: 'T&C' },
      { text: 'Full workout logging & progress tracking', highlight: 'T&C' },
    ],
    aboutPack: [
      '10 days of free membership pause',
      'Unlimited access to all strength & cardio equipment',
      'Complimentary initial fitness assessment',
      'Full locker room & shower amenities access',
    ],
    centresCount: '180+ Pro Centres across 18 Cities',
    amenities: ['Keyless Smart Lockers', 'Shower & Steam Suites'],
  },
];

const PackDetailPage = ({
  packData,
  onBackToHome,
  onSelectOtherPack,
  onProceedToCheckout,
  onProceedToLogin,
  authenticatedUser,
}) => {
  const currentPack = (packData && (ALL_PACKS.find(p => p.id === packData.id) || (packData.months ? packData : null))) || ALL_PACKS[0];
  const [selectedPackId, setSelectedPackId] = useState(currentPack.id);
  const foundPack = ALL_PACKS.find((p) => p.id === selectedPackId) || currentPack;
  const activePack = {
    ...foundPack,
    ...(packData && (packData.id === foundPack.id || packData.months === foundPack.months) && packData.price ? {
      discountedPrice: Number(packData.price).toLocaleString('en-IN'),
      title: packData.title || foundPack.title,
    } : {}),
  };

  // Checkout modal & payment states
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [showDateDropdown, setShowDateDropdown] = useState(false);

  // Formatted date helpers matching PAMS style ("8 Oct")
  const formatDateDisplay = (dateObj) => {
    const day = dateObj.getDate();
    const month = dateObj.toLocaleString('en-US', { month: 'short' });
    return `${day} ${month}`;
  };

  const toLocalIso = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const today = new Date();
  const todayIso = toLocalIso(today);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  const [selectedStartDate, setSelectedStartDate] = useState(formatDateDisplay(today));
  const [customDateValue, setCustomDateValue] = useState(todayIso);

  const handleSelectCustomDate = (val) => {
    if (!val) return;
    const [y, m, day] = val.split('-').map(Number);
    const chosen = new Date(y, m - 1, day);
    if (!isNaN(chosen.getTime())) {
      setCustomDateValue(val);
      setSelectedStartDate(formatDateDisplay(chosen));
      setShowDateDropdown(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedPackId]);

  useEffect(() => {
    if (packData && packData.id) {
      const match = ALL_PACKS.find((p) => p.id === packData.id) || 
                    ALL_PACKS.find((p) => (p.tier || '').toUpperCase() === (packData.tier || '').toUpperCase() && p.months === packData.months);
      if (match) {
        setSelectedPackId(match.id);
      }
    }
  }, [packData]);

  const handleSwitchPack = (pack) => {
    setSelectedPackId(pack.id);
    if (onSelectOtherPack) {
      onSelectOtherPack(pack);
    }
  };

  // Only open login if user is logged out; if already logged in, open How It Works checkout interface
  const handleGetPackClick = () => {
    if (!authenticatedUser) {
      if (onProceedToLogin) {
        onProceedToLogin(activePack);
      }
      return;
    }

    // User is logged in -> open checkout modal with How It Works interface
    setShowCheckoutModal(true);
    setOrderConfirmed(false);
    setPaymentError(null);
  };

  const handleOpenCheckout = () => {
    handleGetPackClick();
  };

  // Normal Instant Payment Integration
  const [confirmedTransactionId, setConfirmedTransactionId] = useState('');

  const handlePayNow = async () => {
    if (!authenticatedUser) {
      if (onProceedToLogin) {
        onProceedToLogin(activePack);
      }
      return;
    }

    setIsProcessingPayment(true);
    setPaymentError(null);

    const rawPrice = activePack.discountedPrice || '10999';
    const priceNum = parseInt(String(rawPrice).replace(/,/g, ''), 10) || 10999;
    const token = (sessionStorage.getItem('pams_auth_token') || sessionStorage.getItem('titan_token')) || localStorage.getItem('titan_token');

    try {
      // 1. Request authentic Razorpay order from backend
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          amount: priceNum,
          planName: activePack.title,
          planId: activePack.id,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.data) {
        throw new Error(orderData.message || 'Could not initiate payment session.');
      }

      const { id: orderId, key: razorpayKey } = orderData.data;

      // 2. If Razorpay modal is available in browser
      if (typeof window !== 'undefined' && window.Razorpay && orderId) {
        const rzp = new window.Razorpay({
          key: razorpayKey,
          amount: Math.round(priceNum * 100),
          currency: 'INR',
          name: 'PAMS Fitness & Sports',
          description: `Subscription - ${activePack.title}`,
          order_id: orderId,
          prefill: {
            name: authenticatedUser?.name || '',
            email: authenticatedUser?.email || '',
            contact: authenticatedUser?.phone || '',
          },
          theme: { color: '#E50914' },
          handler: async (response) => {
            try {
              // 3. Cryptographically verify signature with backend
              const verifyRes = await fetch('/api/payments/verify', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  planName: activePack.title,
                  duration: activePack.tier === 'ANNUAL' ? 'Annual' : 'Monthly',
                  amount: priceNum,
                  userId: authenticatedUser?._id || authenticatedUser?.id,
                }),
              });

              const verifyData = await verifyRes.json();
              if (!verifyRes.ok) {
                throw new Error(verifyData.message || 'Payment signature verification failed.');
              }

              setIsProcessingPayment(false);
              setOrderConfirmed(true);
              setConfirmedTransactionId(response.razorpay_payment_id);

              if (onProceedToCheckout) {
                onProceedToCheckout({
                  packId: activePack.id,
                  title: activePack.title,
                  price: priceNum,
                  tier: activePack.tier,
                  months: activePack.months,
                  userName: authenticatedUser?.name || 'Valued Athlete',
                  userPhone: authenticatedUser?.phone || '',
                  userEmail: authenticatedUser?.email || '',
                  paymentId: response.razorpay_payment_id,
                  orderId: response.razorpay_order_id,
                  startDate: selectedStartDate,
                });
              }
            } catch (vErr) {
              setIsProcessingPayment(false);
              setPaymentError(vErr.message || 'Payment verification failed.');
            }
          },
          modal: {
            ondismiss: () => {
              setIsProcessingPayment(false);
            },
          },
        });

        rzp.open();
      } else {
        throw new Error('Payment gateway SDK not loaded. Please refresh and try again.');
      }
    } catch (error) {
      console.error('Payment initialization error:', error);
      setIsProcessingPayment(false);
      setPaymentError(error.message || 'Payment could not be completed.');
    }
  };

  const siblingPacks = ALL_PACKS.filter((p) => p.tier === (activePack.tier || 'ELITE'));

  return (
    <div className="trainer-profile-page">
      {/* Top Breadcrumb & Navigation Bar */}
      <div className="trainer-page-top-nav">
        <div className="trainer-page-container">
          <div className="trainer-nav-breadcrumb-wrap">
            <button 
              type="button" 
              className="btn-back-nav"
              onClick={onBackToHome}
              aria-label="Back to Packs"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Back to Packs</span>
            </button>
            <div className="trainer-breadcrumb">
              <span>Home</span>
              <span className="sep">/</span>
              <span>Membership Packs</span>
              <span className="sep">/</span>
              <span className="current">{activePack.title}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Showcase Banner */}
      <section className="trainer-page-hero">
        <div className="trainer-page-container">
          <div className="trainer-page-hero-card">
            <div className="trainer-hero-img-box">
              <img 
                src={activePack.heroImage || eliteLoungeImg} 
                alt={activePack.title} 
                className="trainer-hero-img" 
              />
              <div className="trainer-hero-verified" title="PAMS Certified Official Pass">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
            </div>

            <div className="trainer-hero-content">
              <div className="trainer-hero-tag-wrap">
                <span className="trainer-hero-badge">
                  {activePack.brandBadge || `PAMS PASS ${activePack.tier || 'ELITE'}`}
                </span>
                <span className="trainer-hero-avail-badge">● Available for Coaching & Access</span>
              </div>
              <h1 className="trainer-hero-name">{activePack.title.toUpperCase()}</h1>
              <p className="trainer-hero-role">{activePack.tagline}</p>

              {/* Key Metrics Strip */}
              <div className="trainer-hero-stats">
                <div className="hero-stat-box">
                  <div className="stat-val-row">
                    <span className="stat-star">★</span>
                    <span className="stat-val">4.9</span>
                  </div>
                  <span className="stat-label">(1,094 reviews)</span>
                </div>
                <div className="stat-divider-line" />
                <div className="hero-stat-box">
                  <span className="stat-val">{activePack.months} Months</span>
                  <span className="stat-label">Full Validity</span>
                </div>
                <div className="stat-divider-line" />
                <div className="hero-stat-box">
                  <span className="stat-val">₹{activePack.perMonth}/mo</span>
                  <span className="stat-label">Effective Rate</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Two-Column Detailed Layout */}
      <div className="trainer-page-container trainer-page-body-grid">
        {/* Left Column: Details & Benefits */}
        <div className="trainer-page-main-col">
          {/* About Pack */}
          <div className="trainer-details-card">
            <h3 className="section-subtitle-amber">OVERVIEW</h3>
            <h2 className="section-title-white">About the Coach & Pass</h2>
            <div className="certs-list-wrap">
              {activePack.aboutPack.map((bullet, idx) => (
                <div key={idx} className="cert-row-box">
                  <div className="cert-icon-circle">✓</div>
                  <span className="cert-name">{bullet}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Offers & Perks */}
          {activePack.offers && activePack.offers.length > 0 && (
            <div className="trainer-details-card">
              <h3 className="section-subtitle-amber">OFFERS & DISCOUNTS</h3>
              <h2 className="section-title-white">Exclusive Membership Benefits</h2>
              <div className="certs-list-wrap">
                {activePack.offers.map((offer, idx) => (
                  <div key={idx} className="cert-row-box" style={{ background: '#161926' }}>
                    <div className="cert-icon-circle" style={{ background: 'rgba(245, 158, 11, 0.16)', color: '#F59E0B' }}>
                      ⚡
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '12px', flexWrap: 'wrap' }}>
                      <span className="cert-name">{offer.text}</span>
                      <span style={{ fontSize: '11px', fontWeight: 800, color: '#F59E0B', background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '2px 8px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
                        {offer.highlight}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Included Amenities */}
          {activePack.amenities && activePack.amenities.length > 0 && (
            <div className="trainer-details-card">
              <h3 className="section-subtitle-amber">FACILITIES & ACCESS</h3>
              <h2 className="section-title-white">Included Amenities ({activePack.centresCount})</h2>
              <div className="specialties-pills-wrap">
                {activePack.amenities.map((item, idx) => (
                  <span key={idx} className="spec-pill-item">
                    <span className="pill-dot">⚡</span> {item}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Booking & Pricing Card */}
        <div className="trainer-page-sidebar-col">
          <div className="trainer-booking-card-sticky">
            <div className="booking-card-header">
              <span className="booking-mini-tag">1-ON-1 SESSIONS & PASS</span>
              <h3 className="booking-title">Get {activePack.tier} Pass</h3>
              <p className="booking-desc">Select your preferred duration & activation date.</p>
            </div>

            <div className="booking-page-form">
              {/* Duration Switcher */}
              <div className="form-field-group">
                <label>Select Duration</label>
                <div className="slots-selector-grid">
                  {siblingPacks.map((pack) => (
                    <button
                      key={pack.id}
                      type="button"
                      className={`slot-select-btn ${selectedPackId === pack.id ? 'active' : ''}`}
                      onClick={() => handleSwitchPack(pack)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                        <span>
                          {pack.months} Months Pass
                          {pack.months === 12 && (
                            <span style={{ marginLeft: '8px', fontSize: '10.5px', color: '#F59E0B', background: 'rgba(245, 158, 11, 0.15)', padding: '2px 6px', borderRadius: '4px', fontWeight: 800 }}>
                              {pack.tier === 'PRO' ? '40% OFF' : '35% OFF'}
                            </span>
                          )}
                        </span>
                        <span style={{ color: selectedPackId === pack.id ? '#F59E0B' : '#FFFFFF', fontWeight: 800 }}>
                          ₹{pack.discountedPrice}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Details Box */}
              <div className="pack-sidebar-price-card">
                <div className="price-row-top">
                  <span>Total Membership Price</span>
                  <span className="original-strike">₹{activePack.originalPrice}</span>
                </div>
                <div className="price-row-main">
                  <span className="final-price">₹{activePack.discountedPrice}</span>
                  <span className="save-badge">Save ₹{activePack.savings}</span>
                </div>
                <div className="per-month-text">
                  Only ₹{activePack.perMonth}/mo • Zero registration fees
                </div>
              </div>

              {/* Activation Date Selector & Always-Visible Date Filter */}
              <div className="form-field-group">
                <label>Membership Starts On (Date Filter)</label>
                <div
                  className="form-input-field"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                  onClick={() => setShowDateDropdown(!showDateDropdown)}
                >
                  <span style={{ color: '#F8FAFC' }}>📅 Starts: <strong>{selectedStartDate}</strong></span>
                  <span style={{ color: '#F59E0B', fontSize: '12px' }}>{showDateDropdown ? '▲' : '▼'}</span>
                </div>
                <input
                  type="date"
                  min={todayIso}
                  value={customDateValue}
                  onChange={(e) => handleSelectCustomDate(e.target.value)}
                  aria-label="Membership start date filter"
                  style={{
                    width: '100%',
                    marginTop: '8px',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    border: '1px solid rgba(245, 158, 11, 0.35)',
                    background: '#0C0E17',
                    color: '#F8FAFC',
                    fontSize: '13px',
                    fontWeight: 600,
                    colorScheme: 'dark',
                    cursor: 'pointer',
                  }}
                />

                {showDateDropdown && (
                  <div style={{ background: '#0C0E17', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '12px', padding: '8px', display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
                    <button
                      type="button"
                      className={`slot-select-btn ${selectedStartDate === formatDateDisplay(today) ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedStartDate(formatDateDisplay(today));
                        setShowDateDropdown(false);
                      }}
                      style={{ padding: '8px 12px', fontSize: '12px' }}
                    >
                      Starts Today ({formatDateDisplay(today)})
                    </button>
                    <button
                      type="button"
                      className={`slot-select-btn ${selectedStartDate === formatDateDisplay(tomorrow) ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedStartDate(formatDateDisplay(tomorrow));
                        setShowDateDropdown(false);
                      }}
                      style={{ padding: '8px 12px', fontSize: '12px' }}
                    >
                      Starts Tomorrow ({formatDateDisplay(tomorrow)})
                    </button>
                    <button
                      type="button"
                      className={`slot-select-btn ${selectedStartDate === formatDateDisplay(nextWeek) ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedStartDate(formatDateDisplay(nextWeek));
                        setCustomDateValue(toLocalIso(nextWeek));
                        setShowDateDropdown(false);
                      }}
                      style={{ padding: '8px 12px', fontSize: '12px' }}
                    >
                      Next Week ({formatDateDisplay(nextWeek)})
                    </button>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingTop: '4px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                      <label style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>
                        Choose Custom Start Date
                      </label>
                      <input
                        type="date"
                        min={todayIso}
                        value={customDateValue}
                        onChange={(e) => handleSelectCustomDate(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: '1px solid rgba(255,255,255,0.16)',
                          background: '#161A29',
                          color: '#F8FAFC',
                          fontSize: '12px',
                          colorScheme: 'dark',
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Primary CTA Button */}
              <button
                type="button"
                className="btn-confirm-page-booking"
                onClick={handleOpenCheckout}
              >
                Get Pack (₹{activePack.discountedPrice}) →
              </button>

              {/* Trust & Guarantee Notes */}
              <div className="booking-trust-perks">
                <div className="booking-trust-item">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>Instant biometric RFID pass on PAMS App</span>
                </div>
                <div className="booking-trust-item">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>100% Safe Razorpay SSL Checkout</span>
                </div>
                <div className="booking-trust-item">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>Up to 60 days free membership pause</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works & Payment Modal */}
      {showCheckoutModal && (
        <div className="pack-checkout-modal-overlay" onClick={() => setShowCheckoutModal(false)}>
          <div className="pack-checkout-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="btn-close-modal"
              onClick={() => setShowCheckoutModal(false)}
              aria-label="Close Checkout"
            >
              ✕
            </button>

            {!orderConfirmed ? (
              <div className="pack-checkout-content">
                {/* How It Works Section */}
                <h3 className="pack-how-it-works-header">How It Works</h3>

                <div className="pack-how-steps-list">
                  {/* Step 1: Download App */}
                  <div className="pack-how-step-item">
                    <div className="pack-how-icon-box">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                    </div>
                    <p className="pack-how-text">
                      Please download the PAMS app after you make your purchase
                    </p>
                  </div>

                  {/* Step 2: Auto Coach WhatsApp */}
                  <div className="pack-how-step-item">
                    <div className="pack-how-icon-box">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.78 14.07c-.24.67-1.4 1.23-1.93 1.27-.51.04-1.18.06-3.83-1.04-3.39-1.4-5.59-4.83-5.76-5.06-.17-.23-1.38-1.84-1.38-3.51 0-1.67.87-2.49 1.18-2.83.31-.34.68-.43.91-.43.23 0 .46 0 .66.01.21.01.49-.08.77.59.29.69.98 2.39 1.07 2.56.09.17.15.37.03.6-.12.23-.18.37-.36.58-.18.21-.38.47-.54.63-.18.18-.37.38-.16.74.21.36.93 1.54 2 2.49 1.38 1.23 2.54 1.61 2.9 1.79.36.18.57.15.78-.09.21-.24.91-1.06 1.15-1.42.24-.36.48-.3.8-.18.32.12 2.05.97 2.4 1.14.35.17.58.26.66.4.08.14.08.82-.16 1.49z"/>
                      </svg>
                    </div>
                    <p className="pack-how-text">
                      Your coach will be auto allocated to you post purchase and will message you on whatsapp
                    </p>
                  </div>

                  {/* Step 3: Onboarding Assessment */}
                  <div className="pack-how-step-item">
                    <div className="pack-how-icon-box">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                        <polyline points="10 9 9 9 8 9" />
                      </svg>
                    </div>
                    <p className="pack-how-text">
                      Please complete your onboarding and lifestyle assessment on the app to schedule a call with your coach
                    </p>
                  </div>
                </div>

                {/* Divider */}
                <hr className="pack-checkout-hr" />

                {/* Starts On Date Selector */}
                <div
                  className="pack-starts-on-row"
                  onClick={() => setShowDateDropdown(!showDateDropdown)}
                >
                  <div className="pack-starts-left">
                    <div className="pack-calendar-icon-wrap">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="4" ry="4" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                        <circle cx="8" cy="15" r="1" fill="#F59E0B" />
                        <circle cx="12" cy="15" r="1" fill="#F59E0B" />
                        <circle cx="16" cy="15" r="1" fill="#F59E0B" />
                      </svg>
                    </div>
                    <div className="pack-starts-meta">
                      <span className="pack-starts-label">Starts on</span>
                      <span className="pack-starts-date">{selectedStartDate}</span>
                    </div>
                  </div>

                  <div className={`pack-starts-chevron ${showDateDropdown ? 'open' : ''}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </div>
                </div>

                {/* Date Dropdown Quick Selector */}
                {showDateDropdown && (
                  <div className="pack-date-dropdown-menu">
                    <button
                      type="button"
                      className={`pack-date-opt-pill ${selectedStartDate === formatDateDisplay(today) ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedStartDate(formatDateDisplay(today));
                        setShowDateDropdown(false);
                      }}
                    >
                      <span>Starts Today ({formatDateDisplay(today)})</span>
                      {selectedStartDate === formatDateDisplay(today) && <span>✓</span>}
                    </button>
                    <button
                      type="button"
                      className={`pack-date-opt-pill ${selectedStartDate === formatDateDisplay(tomorrow) ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedStartDate(formatDateDisplay(tomorrow));
                        setShowDateDropdown(false);
                      }}
                    >
                      <span>Starts Tomorrow ({formatDateDisplay(tomorrow)})</span>
                      {selectedStartDate === formatDateDisplay(tomorrow) && <span>✓</span>}
                    </button>
                    <button
                      type="button"
                      className={`pack-date-opt-pill ${selectedStartDate === formatDateDisplay(nextWeek) ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedStartDate(formatDateDisplay(nextWeek));
                        setCustomDateValue(toLocalIso(nextWeek));
                        setShowDateDropdown(false);
                      }}
                    >
                      <span>Next Week ({formatDateDisplay(nextWeek)})</span>
                      {selectedStartDate === formatDateDisplay(nextWeek) && <span>✓</span>}
                    </button>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '6px 4px 2px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                      <label style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700 }}>
                        Choose Custom Start Date
                      </label>
                      <input
                        type="date"
                        min={todayIso}
                        value={customDateValue}
                        onChange={(e) => handleSelectCustomDate(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: '1px solid rgba(255,255,255,0.16)',
                          background: '#161A29',
                          color: '#F8FAFC',
                          fontSize: '12px',
                          colorScheme: 'dark',
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Error message if any */}
                {paymentError && (
                  <div className="pack-checkout-error-msg">
                    {paymentError}
                  </div>
                )}

                {/* Pay Button */}
                <button
                  type="button"
                  className="btn-pack-pay-cta"
                  disabled={isProcessingPayment}
                  onClick={handlePayNow}
                >
                  {isProcessingPayment ? (
                    <span className="flex items-center gap-2 justify-center">
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing Secure Payment...
                    </span>
                  ) : (
                    <span>Pay ₹{activePack.discountedPrice || '10999'}</span>
                  )}
                </button>

                <div className="pack-pay-secure-footnote">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <span>100% Safe & 256-Bit SSL Encrypted Payment</span>
                </div>
              </div>
            ) : (
              <div className="checkout-success-view">
                <div className="success-icon-wrapper">
                  <div className="success-pulse-ring" />
                  <div className="success-icon-circle">✓</div>
                </div>

                <h3 className="success-title">Payment Successful! 🎉</h3>
                <div className="success-amount-pill">
                  <span>✓ ₹{activePack.discountedPrice} Paid Securely</span>
                </div>

                <p className="success-desc">
                  Welcome to <strong>{activePack.title}</strong>. Your digital membership pass has been generated and activated!
                </p>

                <div className="success-pass-card">
                  <div className="pass-card-brand">
                    <span>PAMS PASS {activePack.tier || 'ELITE'}</span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full">ACTIVE</span>
                  </div>
                  <div className="pass-card-holder">{authenticatedUser?.name || 'Valued Athlete'}</div>
                  <div className="pass-card-validity">
                    <span>📅 Valid for {activePack.months} Months</span>
                    <span>•</span>
                    <span>Starts {selectedStartDate}</span>
                  </div>
                  {confirmedTransactionId && (
                    <div className="text-[11px] text-slate-400 mt-1 font-mono">
                      Ref: {confirmedTransactionId}
                    </div>
                  )}
                  <div className="pass-card-perks-row">
                    <span className="pass-perk-badge">✓ All Gym Floors</span>
                    <span className="pass-perk-badge">✓ Unlimited Classes</span>
                    <span className="pass-perk-badge">✓ Trainer Onboarding</span>
                    <span className="pass-perk-badge">✓ Digital QR</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-success-home"
                  onClick={() => {
                    setShowCheckoutModal(false);
                    onBackToHome();
                  }}
                >
                  <span>Proceed to Customer Dashboard</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PackDetailPage;
