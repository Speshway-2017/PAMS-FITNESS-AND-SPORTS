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
  const activePack = ALL_PACKS.find((p) => p.id === selectedPackId) || currentPack;

  // Checkout modal form states
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [startDateOption, setStartDateOption] = useState('today'); // 'today' | 'custom'
  const [customStartDate, setCustomStartDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking' | 'emi'
  const [buyerName, setBuyerName] = useState(authenticatedUser?.name || '');
  const [buyerPhone, setBuyerPhone] = useState(authenticatedUser?.phone || '');
  const [buyerEmail, setBuyerEmail] = useState(authenticatedUser?.email || '');
  const [orderConfirmed, setOrderConfirmed] = useState(false);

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

  const handleGetPackClick = () => {
    if (onProceedToLogin) {
      onProceedToLogin(activePack);
    } else {
      setShowCheckoutModal(true);
      setOrderConfirmed(false);
    }
  };

  const handleOpenCheckout = () => {
    handleGetPackClick();
  };

  const handleCompleteOrder = (e) => {
    e.preventDefault();
    setOrderConfirmed(true);
    setTimeout(() => {
      if (onProceedToCheckout) {
        onProceedToCheckout({
          packId: activePack.id,
          title: activePack.title,
          price: parseInt(activePack.discountedPrice.replace(/,/g, ''), 10),
          tier: activePack.tier,
          months: activePack.months,
          userName: buyerName,
          userPhone: buyerPhone,
          userEmail: buyerEmail,
        });
      }
    }, 2500);
  };

  const siblingPacks = ALL_PACKS.filter((p) => p.tier === (activePack.tier || 'ELITE'));

  return (
    <div className="pack-detail-page">
      {/* Main 2-Column Split Content */}
      <div className="pack-page-container pack-main-container">
        {/* Sleek, Clean Back Button */}
        <div className="pack-back-bar">
          <button
            type="button"
            className="btn-pack-back-clean"
            onClick={onBackToHome}
            aria-label="Back to Previous Screen"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            <span>Back to Packs</span>
          </button>
        </div>

        <div className="pack-split-grid">
          {/* Left Column: Big Workout Hero Card */}
          <div className="pack-hero-col">
            <div className="pack-hero-img-box">
              <img
                src={activePack.heroImage || eliteLoungeImg}
                alt={activePack.title}
                className="pack-hero-img"
              />
              {/* Overlay Brand Logo */}
              <div className="pack-hero-brand-tag">
                <span className="brand-prefix">pams pass</span>
                <span className="brand-elite">{activePack.tier || 'ELITE'}</span>
              </div>
              <div className="pack-hero-gradient-overlay" />
            </div>

            {/* Duration Switcher Pills below image */}
            <div className="pack-duration-selector-row">
              <span className="selector-label">SELECT DURATION:</span>
              <div className="duration-pills-wrap">
                {siblingPacks.map((pack) => (
                  <button
                    key={pack.id}
                    type="button"
                    className={`pack-duration-pill ${selectedPackId === pack.id ? 'active' : ''}`}
                    onClick={() => handleSwitchPack(pack)}
                  >
                    {pack.months} Months
                    {pack.months === 12 && (
                      <span className="mini-save-tag">
                        {pack.tier === 'PRO' ? '40% OFF' : '35% OFF'}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Title, Price, Offers & About Pack */}
          <div className="pack-info-col">
            {/* Title & Price Header Strip */}
            <div className="pack-header-block">
              <div className="pack-title-and-price-row">
                <h1 className="pack-main-title">{activePack.title}</h1>

                <div className="pack-price-action-box">
                  <div className="pack-price-display">
                    <span className="pack-original-strike">₹{activePack.originalPrice}</span>
                    <span className="pack-discounted-price">₹{activePack.discountedPrice}</span>
                  </div>
                  <button
                    type="button"
                    className="btn-get-pack-primary"
                    onClick={handleOpenCheckout}
                  >
                    Get Pack
                  </button>
                </div>
              </div>
            </div>

            {/* Divider Line */}
            <div className="pack-section-divider" />

            {/* 1. Offers Section */}
            <div className="pack-section-block">
              <h2 className="pack-block-heading">Offer</h2>
              <div className="pack-offers-list">
                {activePack.offers.map((offer, idx) => (
                  <div key={idx} className="pack-offer-item">
                    <div className="offer-tag-icon">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58s1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41s-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z" />
                      </svg>
                    </div>
                    <span className="offer-text-span">
                      {offer.text} <span className="tc-link">{offer.highlight}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. About this pack Section */}
            <div className="pack-section-block">
              <h2 className="pack-block-heading">About this pack</h2>
              <ul className="pack-about-bullets-list">
                {activePack.aboutPack.map((bullet, idx) => (
                  <li key={idx} className="pack-about-bullet-item">
                    <div className="bullet-shield-icon">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm-1 14.5l-4-4 1.41-1.41L11 13.67l6.59-6.59L19 8.5l-8 8z" />
                      </svg>
                    </div>
                    <span className="bullet-text-span">{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3. Included Amenities Strip */}
            <div className="pack-amenities-strip">
              <div className="amenities-title">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span>{activePack.centresCount}</span>
              </div>
              <div className="amenities-pills">
                {activePack.amenities.map((item, idx) => (
                  <span key={idx} className="amenity-pill-tag">✓ {item}</span>
                ))}
              </div>
            </div>

            {/* Bottom Buy Floating Bar on Mobile */}
            <div className="pack-mobile-bottom-buy">
              <div className="mobile-price-box">
                <span className="mobile-strike">₹{activePack.originalPrice}</span>
                <span className="mobile-final">₹{activePack.discountedPrice}</span>
              </div>
              <button
                type="button"
                className="btn-get-pack-mobile"
                onClick={handleOpenCheckout}
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Checkout Modal */}
      {showCheckoutModal && (
        <div className="pack-checkout-modal-overlay" onClick={() => setShowCheckoutModal(false)}>
          <div className="pack-checkout-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="btn-close-modal"
              onClick={() => setShowCheckoutModal(false)}
            >
              ✕
            </button>

            {!orderConfirmed ? (
              <form onSubmit={handleCompleteOrder} className="checkout-form">
                <div className="checkout-modal-header">
                  <span className="checkout-tier-badge">PAMS PASS ELITE</span>
                  <h3 className="checkout-pack-title">{activePack.title}</h3>
                  <div className="checkout-price-row">
                    <span className="checkout-strike">₹{activePack.originalPrice}</span>
                    <span className="checkout-final-price">₹{activePack.discountedPrice}</span>
                    <span className="checkout-savings-pill">Save ₹{activePack.savings}</span>
                  </div>
                </div>

                <div className="checkout-divider" />

                {/* Step 1: Activation Date */}
                <div className="checkout-form-group">
                  <label className="checkout-label">1. Start Membership On</label>
                  <div className="start-date-radio-grid">
                    <button
                      type="button"
                      className={`date-opt-btn ${startDateOption === 'today' ? 'active' : ''}`}
                      onClick={() => setStartDateOption('today')}
                    >
                      <span>⚡ Starts Today</span>
                      <small>Instant app activation</small>
                    </button>
                    <button
                      type="button"
                      className={`date-opt-btn ${startDateOption === 'custom' ? 'active' : ''}`}
                      onClick={() => setStartDateOption('custom')}
                    >
                      <span>📅 Pick Date</span>
                      <small>Up to 30 days ahead</small>
                    </button>
                  </div>
                  {startDateOption === 'custom' && (
                    <input
                      type="date"
                      className="checkout-input date-picker-input"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      required
                    />
                  )}
                </div>

                {/* Step 2: Member Info */}
                <div className="checkout-form-group">
                  <label className="checkout-label">2. Member Details</label>
                  <div className="checkout-inputs-row">
                    <input
                      type="text"
                      className="checkout-input"
                      placeholder="Full Name"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      required
                    />
                    <input
                      type="tel"
                      className="checkout-input"
                      placeholder="Phone Number (10 digits)"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      required
                    />
                  </div>
                  <input
                    type="email"
                    className="checkout-input mt-2"
                    placeholder="Email for Digital Pass Invoice"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    required
                  />
                </div>

                {/* Step 3: Payment Method */}
                <div className="checkout-form-group">
                  <label className="checkout-label">3. Payment Mode</label>
                  <div className="payment-modes-grid">
                    <button
                      type="button"
                      className={`pay-mode-btn ${paymentMethod === 'upi' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('upi')}
                    >
                      <span className="pay-icon">📱</span> UPI / GPay / PhonePe
                    </button>
                    <button
                      type="button"
                      className={`pay-mode-btn ${paymentMethod === 'card' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('card')}
                    >
                      <span className="pay-icon">💳</span> Credit / Debit Card
                    </button>
                    <button
                      type="button"
                      className={`pay-mode-btn ${paymentMethod === 'emi' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('emi')}
                    >
                      <span className="pay-icon">🏦</span> No-Cost EMI (from ₹{activePack.perMonth}/mo)
                    </button>
                  </div>
                </div>

                {/* Order Summary & Pay CTA */}
                <div className="checkout-summary-box">
                  <div className="summary-line">
                    <span>Base Amount ({activePack.months} Months)</span>
                    <span>₹{activePack.originalPrice}</span>
                  </div>
                  <div className="summary-line discount-line">
                    <span>Special Promo Discount</span>
                    <span>- ₹{activePack.savings}</span>
                  </div>
                  <div className="summary-total-line">
                    <span>Total Payable</span>
                    <span className="total-val">₹{activePack.discountedPrice}</span>
                  </div>
                </div>

                <button type="submit" className="btn-confirm-pay">
                  Pay ₹{activePack.discountedPrice} & Activate Pass
                </button>
                <p className="checkout-security-note">
                  🔒 256-Bit SSL Encrypted • 7-Day Money-Back Guarantee
                </p>
              </form>
            ) : (
              <div className="checkout-success-view">
                <div className="success-icon-circle">✓</div>
                <h3 className="success-title">Pass Activated Successfully!</h3>
                <p className="success-desc">
                  Welcome to <strong>{activePack.title}</strong>. Your digital QR pass, free trainer onboarding slot, and receipt have been issued.
                </p>
                <div className="success-pass-card">
                  <div className="pass-card-brand">PAMS PASS ELITE</div>
                  <div className="pass-card-holder">{buyerName || 'Valued Athlete'}</div>
                  <div className="pass-card-validity">Valid for {activePack.months} Months • Nationwide All-Access</div>
                </div>
                <button
                  type="button"
                  className="btn-success-home"
                  onClick={() => {
                    setShowCheckoutModal(false);
                    onBackToHome();
                  }}
                >
                  Return to Home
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
