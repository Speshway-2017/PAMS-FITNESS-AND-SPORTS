import React, { useState, useEffect, useMemo } from 'react';
import PamsSportsBento from '../components/PamsSportsBento';
import PamsSportsInteractiveHero from '../components/PamsSportsInteractiveHero';
import sportsDealBannerImg from '../assets/pams_sports_deal_banner.jpg';
import {
  fetchSportsArenas,
  fetchSportsPassPlans,
  resolveArenaImage,
  DEFAULT_SPORTS_ARENAS,
  DEFAULT_SPORTS_PASS_PLANS,
} from '../services/sportsConfigService';

const PamsSportsPage = ({
  onBackToHome,
  onBookCourtSlot,
  onBuySportsPass,
  onOpenLogin,
  onSelectArena,
  currentUser,
}) => {
  // Live Arenas state initialized from cached storage or defaults
  const [arenas, setArenas] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_sports_arenas_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return DEFAULT_SPORTS_ARENAS;
  });

  // Live Sports Pass Plans initialized from cached storage or defaults
  const [passPlans, setPassPlans] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_sports_passes_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return DEFAULT_SPORTS_PASS_PLANS;
  });

  const [selectedSportFilter, setSelectedSportFilter] = useState('all');
  const [selectedCourtSlot, setSelectedCourtSlot] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDiscoveryTab, setActiveDiscoveryTab] = useState('venues');

  // Load latest sports arenas and passes on mount, and subscribe to real-time sports admin events
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const loadLiveSportsData = async () => {
      const liveArenas = await fetchSportsArenas();
      if (liveArenas && Array.isArray(liveArenas) && liveArenas.length > 0) {
        setArenas(liveArenas);
      }
      const livePasses = fetchSportsPassPlans();
      if (livePasses && Array.isArray(livePasses) && livePasses.length > 0) {
        setPassPlans(livePasses);
      }
    };

    loadLiveSportsData();

    // Event listener for instantaneous updates from Sports Admin Dashboard
    const handleSportsAdminSync = () => {
      loadLiveSportsData();
    };

    window.addEventListener('pams:sports_data_updated', handleSportsAdminSync);
    return () => window.removeEventListener('pams:sports_data_updated', handleSportsAdminSync);
  }, []);

  // Compute dynamic sport filter tabs from available arenas configured by sports admin
  const availableSportTabs = useMemo(() => {
    const sportsMap = new Map();
    arenas.forEach((arena) => {
      const sportName = arena.sport || arena.name || 'Sports';
      const sKey = (arena.sport || arena.id || '').toLowerCase().trim();
      if (!sportsMap.has(sKey)) {
        let emoji = '⚡';
        if (sKey.includes('badminton') || sKey.includes('shuttle')) emoji = '🏸';
        else if (sKey.includes('swim') || sKey.includes('pool') || sKey.includes('aquatic')) emoji = '🏊';
        else if (sKey.includes('basketball')) emoji = '🏀';
        else if (sKey.includes('pickleball')) emoji = '🏓';
        else if (sKey.includes('cricket')) emoji = '🏏';
        else if (sKey.includes('football') || sKey.includes('soccer')) emoji = '⚽';
        else if (sKey.includes('tennis')) emoji = '🎾';
        else if (sKey.includes('table tennis') || sKey.includes('ping pong')) emoji = '🏓';

        sportsMap.set(sKey, {
          id: sKey,
          label: `${emoji} ${sportName}`,
          sportName,
        });
      }
    });

    return [
      { id: 'all', label: `All ${arenas.length} Sports` },
      ...Array.from(sportsMap.values()),
    ];
  }, [arenas]);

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
    const arenaSlots = Array.isArray(sport.slots) && sport.slots.length > 0
      ? sport.slots
      : ['06:00 AM', '07:00 AM', '05:00 PM', '06:00 PM', '07:00 PM'];
    const chosenSlot = selectedCourtSlot[sport.id || sport._id] || arenaSlots[0];
    const arenaDetails = {
      ...sport,
      selectedSlot: chosenSlot,
      image: resolveArenaImage(sport),
    };

    // Open in dedicated Sport Detail & Pass Booking page
    if (onSelectArena) {
      onSelectArena(arenaDetails);
      return;
    }

    const bookingDetails = {
      id: sport.id || sport._id,
      name: sport.name,
      title: `${sport.name} Slot Booking`,
      activity: `Sports Arena: ${sport.name}`,
      category: 'sports',
      selectedSlot: chosenSlot,
      pricePerHour: sport.pricePerHour,
      amount: sport.pricePerHour,
      price: sport.pricePerHour,
      image: resolveArenaImage(sport),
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
    const rawPrice = String(plan.totalPrice || '').replace(/,/g, '');
    const priceNumber = parseInt(rawPrice, 10) || 5000;
    const passDetails = {
      id: plan.id,
      title: plan.title,
      price: priceNumber,
      amount: priceNumber,
      months: plan.months || 1,
      bookingType: 'membership',
      category: 'sports',
      membershipTier: 'Sports Pass',
      tier: 'SPORTS_PASS',
      membershipCycle: plan.months === 12 ? 'yearly' : plan.months === 6 ? 'halfYearly' : plan.months === 3 ? 'quarterly' : 'monthly',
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

  const filteredArenas = arenas.filter((arena) => {
    const arenaSportKey = (arena.sport || arena.id || '').toLowerCase();
    const arenaCatKey = (arena.category || '').toLowerCase();
    const filterKey = selectedSportFilter.toLowerCase();

    const matchesSport =
      selectedSportFilter === 'all' ||
      arenaSportKey.includes(filterKey) ||
      arenaCatKey.includes(filterKey) ||
      (arena.id && arena.id.toLowerCase().includes(filterKey));

    const matchesSearch =
      !searchQuery.trim() ||
      arena.name?.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      arena.sport?.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      arena.category?.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      arena.description?.toLowerCase().includes(searchQuery.toLowerCase().trim());

    return matchesSport && matchesSearch;
  });

  return (
    <div className="pams-sports-page">
      {/* Top Nav Bar: Back to Home + Search Bar + Dropdown in ONE Single Line */}
      <div className="sports-page-top-nav">
        <div className="sports-page-container">
          <div className="sports-nav-unified-row">
            {/* Left: Back to Home button & Breadcrumbs */}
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

            {/* Right: Search Bar & Dynamic Sports Dropdown in the same line */}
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

              {/* Dynamic Sports Dropdown Picker controlled by Sports Admin */}
              <div className="playo-sports-dropdown-wrap">
                <select
                  value={selectedSportFilter}
                  onChange={(e) => setSelectedSportFilter(e.target.value)}
                  className="playo-sports-select"
                  aria-label="Filter by sport"
                >
                  <option value="all">⚡ All Sports ({arenas.length})</option>
                  {availableSportTabs.filter((t) => t.id !== 'all').map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          CLEAN WHITE DISCOVERY HEADER & TABS
          ============================================================ */}
      <div className="playo-discovery-header-bar">
        <div className="sports-page-container">
          {/* Category Tabs with Dynamic Live Counts */}
          <div className="playo-category-tabs-bar">
            <button
              type="button"
              className={`playo-cat-tab-btn ${activeDiscoveryTab === 'venues' ? 'active' : ''}`}
              onClick={() => handleDiscoveryTabClick('venues')}
            >
              <span>Venues</span>
              <span className="tab-count-tag">({arenas.length})</span>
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
              <span className="tab-count-tag">({passPlans.length})</span>
            </button>
          </div>

          {/* Animated Panoramic Sports Deal Banner */}
          <div 
            className="playo-promo-banner animated-sports-panoramic-banner" 
            onClick={() => scrollToSection('sports-pricing')} 
            role="button" 
            tabIndex={0}
            aria-label="Great Deals on All-Access Sports Passes - Explore Plans"
          >
            <img 
              src={sportsDealBannerImg} 
              alt="PAMS Sports Pass Sale - Great Deals on Sports Arenas & Equipment" 
              className="banner-panoramic-img"
              loading="eager"
            />
            <div className="banner-laser-sweep" />
            <div className="banner-ambient-glow glow-left" />
            <div className="banner-ambient-glow glow-right" />
            <div className="banner-ambient-glow glow-center" />
          </div>
        </div>
      </div>

      {/* Dynamic Interactive Hero Showcase */}
      <div id="sports-hero-showcase">
        <PamsSportsInteractiveHero
          onExplorePass={() => scrollToSection('sports-pricing')}
          onBookCourt={() => scrollToSection('sports-arenas-grid')}
        />
      </div>

      {/* Flagship Bento Grid Interface */}
      <PamsSportsBento
        onExplorePass={() => scrollToSection('sports-pricing')}
        onBookCourt={() => scrollToSection('sports-arenas-grid')}
        onFindPartner={() => scrollToSection('sports-arenas-grid')}
      />

      {/* ============================================================
          INTERACTIVE PRO SPORTS ARENAS & LIVE SLOT BOOKING
          (CONTROLLED LIVE FROM SPORTS ADMIN DASHBOARD)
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

          {/* Dynamic Filter Pills - Controlled from Sports Admin */}
          <div className="sports-filter-scroll-row">
            {availableSportTabs.map((tab) => (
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

          {/* Arenas Grid */}
          {filteredArenas.length === 0 ? (
            <div className="no-arenas-found-box">
              <span className="no-arenas-icon">🏸</span>
              <h3 className="no-arenas-title">No venues found matching your search</h3>
              <p className="no-arenas-desc">Try searching for another sport or reset filters to view all arenas.</p>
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
                const arenaKey = arena.id || arena._id;
                const arenaImage = resolveArenaImage(arena);
                const arenaSlots = Array.isArray(arena.slots) && arena.slots.length > 0
                  ? arena.slots
                  : ['06:00 AM', '07:00 AM', '05:00 PM', '06:00 PM', '07:00 PM'];
                const activeSlot = selectedCourtSlot[arenaKey] || arenaSlots[0];
                const isMaintenance = arena.status === 'Maintenance';
                const isClosed = arena.status === 'Closed';

                return (
                  <div
                    key={arenaKey}
                    className="sports-arena-detail-card"
                    onClick={() => handleBookArena(arena)}
                    role="button"
                    tabIndex={0}
                    aria-label={`View details and book slots for ${arena.name}`}
                    style={{ cursor: isMaintenance || isClosed ? 'default' : 'pointer' }}
                  >
                    <div className="arena-card-image-wrap">
                      <img src={arenaImage} alt={arena.name} className="arena-card-img" loading="lazy" />
                      <span className="arena-cert-badge">{arena.badge || `${arena.sport || 'Pro'} Certified`}</span>
                      <span className="arena-price-badge">₹{arena.pricePerHour}/hr</span>
                      {isMaintenance && (
                        <span
                          style={{
                            position: 'absolute',
                            bottom: 10,
                            left: 10,
                            background: '#FEF3C7',
                            color: '#92400E',
                            fontWeight: 800,
                            fontSize: '0.72rem',
                            padding: '3px 8px',
                            borderRadius: 4,
                            border: '1px solid #FCD34D',
                          }}
                        >
                          🟡 Under Maintenance
                        </span>
                      )}
                    </div>

                    <div className="arena-card-body">
                      <h3 className="arena-name-text">{arena.name}</h3>
                      <p className="arena-court-spec-line">
                        {arena.description || arena.surface || 'High-performance sports court with professional lighting and equipment.'}
                      </p>

                      {/* Clean Slot Picker - Driven from Sports Admin */}
                      <div className="arena-slot-picker-wrap">
                        <span className="slot-picker-label">Select Slot:</span>
                        <div className="arena-slots-row">
                          {arenaSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              className={`arena-slot-btn ${activeSlot === slot ? 'active' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSlotSelect(arenaKey, slot);
                              }}
                              disabled={isMaintenance || isClosed}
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
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBookArena(arena);
                        }}
                        disabled={isMaintenance || isClosed}
                        style={{
                          opacity: isMaintenance || isClosed ? 0.75 : 1,
                          cursor: isMaintenance || isClosed ? 'not-allowed' : 'pointer',
                          background: isMaintenance ? '#D97706' : isClosed ? '#DC2626' : undefined,
                        }}
                      >
                        <span>
                          {isMaintenance
                            ? 'Temporarily Under Maintenance'
                            : isClosed
                            ? 'Closed for Season'
                            : `Book Slot (${activeSlot})`}
                        </span>
                        {!isMaintenance && !isClosed && (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                            <polyline points="12 5 19 12 12 19"></polyline>
                          </svg>
                        )}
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
          (CONTROLLED LIVE FROM SPORTS ADMIN DASHBOARD)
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
            {passPlans.map((plan) => (
              <div 
                key={plan.id} 
                className={`sports-pricing-card ${plan.popular ? 'popular-card' : ''}`}
              >
                {plan.popular && <div className="popular-badge-ribbon">⭐ MOST POPULAR SPORTS PASS</div>}

                <div className="pricing-header">
                  <span className="plan-tag-pill">{plan.tag || 'ALL ACCESS PASS'}</span>
                  <h3 className="plan-name-title">{plan.title}</h3>
                  <div className="price-number-block">
                    <span className="price-effective">{plan.monthlyEquivalent || `₹${plan.totalPrice}`}</span>
                    <span className="price-period">/ month*</span>
                  </div>
                  <div className="price-total-line">
                    <span className="price-actual">₹{plan.totalPrice}</span>
                    {plan.originalPrice && <span className="price-slashed">₹{plan.originalPrice}</span>}
                    <span className="price-total-note">
                      billed upfront for {plan.months || 1} {plan.months === 1 ? 'month' : 'months'}
                    </span>
                  </div>
                </div>

                <div className="pricing-divider" />

                <ul className="sports-benefits-list">
                  {(plan.benefits || []).map((benefit, i) => (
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
