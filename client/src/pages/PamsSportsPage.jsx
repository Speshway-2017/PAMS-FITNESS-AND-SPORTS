import React, { useState, useEffect } from 'react';
import PamsSportsBento from '../components/PamsSportsBento';
import PamsSportsInteractiveHero from '../components/PamsSportsInteractiveHero';
import court3dImg from '../assets/bento_sports_court.jpg';
import swimming3dImg from '../assets/bento_swimming_3d.jpg';
import basketball3dImg from '../assets/bento_basketball_3d.jpg';
import pickleball3dImg from '../assets/bento_pickleball_3d.jpg';
import sportsHeroImg from '../assets/sports_banner_soccer.jpg';

const SPORTS_ARENAS_DATA = [
  {
    id: 'shuttle',
    name: 'Shuttle Badminton Arena',
    category: 'Shuttle Arena',
    description: 'BWF-certified wooden synthetic courts with anti-glare pro lighting.',
    image: court3dImg,
    badge: 'BWF Certified',
    pricePerHour: 500,
    slots: ['06:00 AM', '07:00 AM', '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'],
  },
  {
    id: 'swimming',
    name: 'Olympic Heated Pool',
    category: 'Heated Aquatics',
    description: '50m 8-lane heated pool with 27°C constant temp & ozone filtration.',
    image: swimming3dImg,
    badge: 'FINA 50m Pool',
    pricePerHour: 400,
    slots: ['06:00 AM', '07:00 AM', '08:00 AM', '05:00 PM', '06:00 PM', '07:00 PM'],
  },
  {
    id: 'basketball',
    name: 'FIBA Basketball Arena',
    category: 'Hardwood Court',
    description: 'Spring-loaded hardwood maple court with breakaway pro rims.',
    image: basketball3dImg,
    badge: 'FIBA Regulation',
    pricePerHour: 800,
    slots: ['06:00 AM', '07:00 AM', '05:00 PM', '06:30 PM', '08:00 PM'],
  },
  {
    id: 'pickleball',
    name: 'Indoor Pickleball Arena',
    category: 'Pickleball Court',
    description: 'Official tournament cushioned courts with gear rental included.',
    image: pickleball3dImg,
    badge: 'Tournament Spec',
    pricePerHour: 600,
    slots: ['07:00 AM', '08:00 AM', '05:00 PM', '06:30 PM', '08:00 PM'],
  },
];

const SPORTS_PASS_PLANS = [
  {
    id: 'sports-12m',
    title: 'PAMS SPORTS PASS (12 MONTHS)',
    months: 12,
    tag: 'BEST VALUE • SAVE 55%',
    monthlyEquivalent: '₹1,249',
    totalPrice: '14,990',
    originalPrice: '32,990',
    benefits: [
      'Unlimited court bookings across Shuttle, Swimming, Basketball & Pickleball',
      'Guaranteed playing partner matching anytime',
      'Free Olympic pool & heated swim sessions',
      '12 Complimentary 1-on-1 coach sessions',
      'Free tournament entry passes & gear rental',
      '45 Days membership pause flexibility',
    ],
    popular: true,
  },
  {
    id: 'sports-6m',
    title: 'PAMS SPORTS PASS (6 MONTHS)',
    months: 6,
    tag: 'MOST POPULAR',
    monthlyEquivalent: '₹1,499',
    totalPrice: '8,990',
    originalPrice: '17,990',
    benefits: [
      'Unlimited court bookings across Shuttle, Swimming, Basketball & Pickleball',
      'Guaranteed playing partner matching',
      'Olympic heated pool access',
      '6 Complimentary coach guidance sessions',
      '20 Days membership pause flexibility',
    ],
    popular: false,
  },
  {
    id: 'sports-3m',
    title: 'PAMS SPORTS PASS (3 MONTHS)',
    months: 3,
    tag: 'FLEXIBLE QUARTER',
    monthlyEquivalent: '₹1,899',
    totalPrice: '5,690',
    originalPrice: '9,990',
    benefits: [
      'Unlimited access across Shuttle, Swimming, Basketball & Pickleball',
      'Guaranteed playing partner matchmaking',
      'Full equipment, paddles & racket access',
      '2 Complimentary coach clinics',
    ],
    popular: false,
  },
];

const PamsSportsPage = ({
  onBackToHome,
  onBookCourtSlot,
  onBuySportsPass,
  onOpenLogin,
  currentUser,
}) => {
  const [selectedSportFilter, setSelectedSportFilter] = useState('all');
  const [selectedCourtSlot, setSelectedCourtSlot] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('Uppal Kalan');
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [activeDiscoveryTab, setActiveDiscoveryTab] = useState('venues');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDiscoveryTabClick = (tabKey) => {
    setActiveDiscoveryTab(tabKey);
    if (tabKey === 'venues') {
      scrollToSection('sports-arenas-grid');
    } else if (tabKey === 'coaching') {
      scrollToSection('sports-bento');
    } else if (tabKey === 'events') {
      scrollToSection('sports-hero-showcase');
    } else if (tabKey === 'memberships') {
      scrollToSection('sports-pricing');
    }
  };

  const handleSlotSelect = (sportId, slot) => {
    setSelectedCourtSlot((prev) => ({
      ...prev,
      [sportId]: slot,
    }));
  };

  const handleBookArena = (sport) => {
    const chosenSlot = selectedCourtSlot[sport.id] || sport.slots[0];
    const bookingDetails = {
      id: sport.id,
      name: sport.name,
      title: `${sport.name} Slot Booking`,
      activity: `Sports Arena: ${sport.name}`,
      category: 'sports',
      selectedSlot: chosenSlot,
      pricePerHour: sport.pricePerHour,
      amount: sport.pricePerHour,
      price: sport.pricePerHour,
      image: sport.image,
    };

    if (!currentUser && onOpenLogin) {
      onOpenLogin(bookingDetails);
      return;
    }

    if (onBookCourtSlot) {
      onBookCourtSlot(bookingDetails);
    }
  };

  const handleBuyPass = (plan) => {
    const passDetails = {
      id: plan.id,
      title: plan.title,
      price: parseInt(plan.totalPrice.replace(/,/g, ''), 10),
      amount: parseInt(plan.totalPrice.replace(/,/g, ''), 10),
      months: plan.months,
      bookingType: 'membership',
      category: 'sports',
      membershipTier: 'Sports Pass',
      tier: 'SPORTS_PASS',
      membershipCycle: plan.months === 12 ? 'yearly' : plan.months === 6 ? 'halfYearly' : 'quarterly',
      activity: `PAMS Sports Membership: ${plan.title}`,
    };

    if (!currentUser && onOpenLogin) {
      onOpenLogin(passDetails);
      return;
    }

    if (onBuySportsPass) {
      onBuySportsPass(plan);
    } else if (onBookCourtSlot) {
      onBookCourtSlot(passDetails);
    }
  };

  const filteredArenas = SPORTS_ARENAS_DATA.filter((arena) => {
    const matchesSport =
      selectedSportFilter === 'all' ||
      arena.id === selectedSportFilter ||
      arena.category.toLowerCase().includes(selectedSportFilter.toLowerCase());

    const matchesSearch =
      !searchQuery.trim() ||
      arena.name.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      arena.category.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      arena.description.toLowerCase().includes(searchQuery.toLowerCase().trim());

    return matchesSport && matchesSearch;
  });

  return (
    <div className="pams-sports-page">
      {/* Top Breadcrumb & Nav Bar */}
      <div className="sports-page-top-nav">
        <div className="sports-page-container">
          <div className="sports-nav-breadcrumb-wrap">
            <button 
              type="button" 
              className="btn-back-nav"
              onClick={onBackToHome}
              aria-label="Back to Home"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Back to Home</span>
            </button>
            <div className="sports-breadcrumb">
              <span>Home</span>
              <span className="sep">/</span>
              <span className="current">PAMS SPORTS ARENAS & PASS</span>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          PLAYO REFERENCE: CLEAN WHITE DISCOVERY HEADER & SEARCH BAR
          ============================================================ */}
      <div className="playo-discovery-header-bar">
        <div className="sports-page-container">
          {/* Top Title & Search / Filter Controls */}
          <div className="playo-header-top-row">
            <div className="playo-title-location-group">
              <h1 className="playo-venue-title">
                Sports Venues in <span className="location-name">{selectedLocation}</span>: Discover and Book
              </h1>
              {/* Location Pill Selector */}
              <div className="playo-location-pill-wrap">
                <button
                  type="button"
                  className="playo-location-pill-btn"
                  onClick={() => setIsLocationDropdownOpen(!isLocationDropdownOpen)}
                  aria-label="Choose Sports Location"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  <span>{selectedLocation}</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>

                {isLocationDropdownOpen && (
                  <div className="location-dropdown-menu">
                    {['Uppal Kalan', 'Gachibowli', 'Madhapur', 'Jubilee Hills', 'Banjara Hills'].map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        className={`location-dropdown-item ${selectedLocation === loc ? 'active' : ''}`}
                        onClick={() => {
                          setSelectedLocation(loc);
                          setIsLocationDropdownOpen(false);
                        }}
                      >
                        📍 {loc}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Search Box & Sports Dropdown */}
            <div className="playo-search-filter-controls">
              <div className="playo-search-input-wrap">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input
                  type="text"
                  placeholder="Search by venue name or sport..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="playo-search-input"
                  aria-label="Search venues"
                />
                {searchQuery && (
                  <button 
                    type="button" 
                    className="btn-clear-search"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* All Sports Dropdown Picker */}
              <div className="playo-sports-dropdown-wrap">
                <select
                  value={selectedSportFilter}
                  onChange={(e) => setSelectedSportFilter(e.target.value)}
                  className="playo-sports-select"
                  aria-label="Filter by sport"
                >
                  <option value="all">⚡ All Sports</option>
                  <option value="shuttle">🏸 Badminton / Shuttle</option>
                  <option value="swimming">🏊 Heated Swimming</option>
                  <option value="basketball">🏀 Basketball Arena</option>
                  <option value="pickleball">🏓 Pickleball Court</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Tabs with Counts (Venues, Coaching, Events, Memberships) */}
          <div className="playo-category-tabs-bar">
            <button
              type="button"
              className={`playo-cat-tab-btn ${activeDiscoveryTab === 'venues' ? 'active' : ''}`}
              onClick={() => handleDiscoveryTabClick('venues')}
            >
              <span>Venues</span>
              <span className="tab-count-tag">({filteredArenas.length})</span>
            </button>

            <button
              type="button"
              className={`playo-cat-tab-btn ${activeDiscoveryTab === 'coaching' ? 'active' : ''}`}
              onClick={() => handleDiscoveryTabClick('coaching')}
            >
              <span>Coaching & Academies</span>
              <span className="tab-count-tag">(12)</span>
            </button>

            <button
              type="button"
              className={`playo-cat-tab-btn ${activeDiscoveryTab === 'events' ? 'active' : ''}`}
              onClick={() => handleDiscoveryTabClick('events')}
            >
              <span>Tournaments & Events</span>
              <span className="tab-count-tag">(8)</span>
            </button>

            <button
              type="button"
              className={`playo-cat-tab-btn ${activeDiscoveryTab === 'memberships' ? 'active' : ''}`}
              onClick={() => handleDiscoveryTabClick('memberships')}
            >
              <span>Sports Passes</span>
              <span className="tab-count-tag">(3)</span>
            </button>
          </div>

          {/* Promotional Banner (Inspired by 2nd Reference Image) */}
          <div className="playo-promo-banner" onClick={() => scrollToSection('sports-pricing')} role="button" tabIndex={0}>
            <div className="promo-banner-badge">PAMS SPORTS PASS SALE IS LIVE</div>
            <div className="promo-banner-content">
              <div className="promo-icon-col left-icons">
                <span className="promo-athlete-badge">🏸 Badminton</span>
                <span className="promo-athlete-badge">🏀 Basketball</span>
              </div>
              <div className="promo-center-text">
                <h3 className="promo-main-heading">Great Deals on All-Access Sports Passes</h3>
                <p className="promo-sub-heading">Unlimited Court Bookings across Shuttle, Heated Pool, Basketball & Pickleball • <strong>Save up to 55% Off</strong></p>
                <div className="promo-cta-pill">
                  <span>Explore Pass Plans</span>
                  <span className="arrow-icon">→</span>
                </div>
              </div>
              <div className="promo-icon-col right-icons">
                <span className="promo-athlete-badge">🏊 Olympic Pool</span>
                <span className="promo-athlete-badge">🏓 Pickleball</span>
              </div>
            </div>
            <span className="promo-disclaimer">*T&C Apply • Instant Slot Access</span>
          </div>
        </div>
      </div>

      {/* Dynamic Interactive Hero Showcase (Ref: 2nd Image Aesthetics) */}
      <div id="sports-hero-showcase">
        <PamsSportsInteractiveHero
          onExplorePass={() => scrollToSection('sports-pricing')}
          onBookCourt={() => scrollToSection('sports-arenas-grid')}
        />
      </div>

      {/* ============================================================
          FLAGSHIP BENTO GRID INTERFACE (From User Reference Image)
          ============================================================ */}
      <PamsSportsBento
        onExplorePass={() => scrollToSection('sports-pricing')}
        onBookCourt={() => scrollToSection('sports-arenas-grid')}
        onFindPartner={() => scrollToSection('sports-arenas-grid')}
      />

      {/* ============================================================
          INTERACTIVE PRO SPORTS ARENAS & LIVE SLOT BOOKING
          ============================================================ */}
      <section className="sports-arenas-hub-section" id="sports-arenas-grid">
        <div className="sports-page-container">
          <div className="sports-section-title-wrap">
            <span className="sports-sub-pill">LIVE COURT INVENTORY</span>
            <h2 className="sports-section-title">
              EXPLORE PRO <span className="sports-highlight-emerald">SPORTS ARENAS</span>
            </h2>
            <p className="sports-section-description">
              Select your favorite sport, choose a live time slot, and book your court or training session instantly.
            </p>
          </div>

          {/* Filter Pills - Strictly Basketball, Swimming, Shuttle, Pickleball */}
          <div className="sports-filter-scroll-row">
            {[
              { id: 'all', label: 'All 4 Sports' },
              { id: 'shuttle', label: '🏸 Shuttle / Badminton' },
              { id: 'swimming', label: '🏊 Heated Swimming' },
              { id: 'basketball', label: '🏀 Basketball' },
              { id: 'pickleball', label: '🏓 Pickleball' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`sports-category-pill ${selectedSportFilter === tab.id ? 'active' : ''}`}
                onClick={() => setSelectedSportFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Arenas Grid - Simple & Neat */}
          {filteredArenas.length === 0 ? (
            <div className="no-arenas-found-box">
              <span className="no-arenas-icon">🏸</span>
              <h3 className="no-arenas-title">No venues found matching your search</h3>
              <p className="no-arenas-desc">Try searching for badminton, swimming, basketball, or reset filters to see all arenas.</p>
              <button
                type="button"
                className="btn-reset-filters"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSportFilter('all');
                }}
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="sports-arenas-cards-matrix">
              {filteredArenas.map((arena) => {
                const activeSlot = selectedCourtSlot[arena.id] || arena.slots[0];
                return (
                  <div key={arena.id} className="sports-arena-detail-card">
                  <div className="arena-card-image-wrap">
                    <img src={arena.image} alt={arena.name} className="arena-card-img" loading="lazy" />
                    <span className="arena-cert-badge">{arena.badge}</span>
                    <span className="arena-price-badge">₹{arena.pricePerHour}/hr</span>
                  </div>

                  <div className="arena-card-body">
                    <h3 className="arena-name-text">{arena.name}</h3>
                    <p className="arena-court-spec-line">{arena.description}</p>

                    {/* Clean Slot Picker */}
                    <div className="arena-slot-picker-wrap">
                      <span className="slot-picker-label">Select Slot:</span>
                      <div className="arena-slots-row">
                        {arena.slots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            className={`arena-slot-btn ${activeSlot === slot ? 'active' : ''}`}
                            onClick={() => handleSlotSelect(arena.id, slot)}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Action Button */}
                    <button
                      type="button"
                      className="btn-arena-book-now"
                      onClick={() => handleBookArena(arena)}
                    >
                      <span>Book Slot ({activeSlot})</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>

      {/* ============================================================
          SPORTS PASS PRICING & MEMBERSHIP TIERS
          ============================================================ */}
      <section className="sports-pass-pricing-section" id="sports-pricing">
        <div className="sports-page-container">
          <div className="sports-section-title-wrap">
            <span className="sports-sub-pill">UNLIMITED MEMBERSHIP</span>
            <h2 className="sports-section-title">
              PAMS SPORTS PASS <span className="sports-highlight-emerald">DURATION & PRICING</span>
            </h2>
            <p className="sports-section-description">
              One all-inclusive pass for Shuttle, Swimming, Basketball & Pickleball arenas, equipment rentals, and coaching clinics.
            </p>
          </div>

          <div className="sports-pricing-cards-grid">
            {SPORTS_PASS_PLANS.map((plan) => (
              <div 
                key={plan.id} 
                className={`sports-pricing-card ${plan.popular ? 'popular-card' : ''}`}
              >
                {plan.popular && <div className="popular-badge-ribbon">⭐ MOST POPULAR SPORTS PASS</div>}

                <div className="pricing-header">
                  <span className="plan-tag-pill">{plan.tag}</span>
                  <h3 className="plan-name-title">{plan.title}</h3>
                  <div className="price-number-block">
                    <span className="price-effective">{plan.monthlyEquivalent}</span>
                    <span className="price-period">/ month*</span>
                  </div>
                  <div className="price-total-line">
                    <span className="price-actual">₹{plan.totalPrice}</span>
                    <span className="price-slashed">₹{plan.originalPrice}</span>
                    <span className="price-total-note">billed upfront for {plan.months} months</span>
                  </div>
                </div>

                <div className="pricing-divider" />

                <ul className="sports-benefits-list">
                  {plan.benefits.map((benefit, i) => (
                    <li key={i} className="sports-benefit-bullet">
                      <span className="bullet-check">✓</span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className="btn-sports-buy-pass"
                  onClick={() => handleBuyPass(plan)}
                >
                  <span>GET THIS PASS</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default PamsSportsPage;
