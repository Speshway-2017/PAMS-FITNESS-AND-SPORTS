import React, { useState, useEffect, useMemo } from 'react';
import PamsSportsBento from '../components/PamsSportsBento';
import PamsSportsInteractiveHero from '../components/PamsSportsInteractiveHero';
import PamsCustomerSportsSection from '../components/PamsCustomerSportsSection';
import { useCourts } from '../hooks/useSportsRealtime';
import api from '../lib/api';
import sportsDealBannerImg from '../assets/pams_sports_deal_banner.jpg';
import findYourGameBannerImg from '../assets/pams_sports_find_game_banner.jpg';
import cricketActionImg from '../assets/cricket_action.jpg';
import badmintonActionImg from '../assets/badminton_smash_exact.jpg';
import footballActionImg from '../assets/football_action.jpg';
import pickleballActionImg from '../assets/pickleball_action.jpg';
import basketballActionImg from '../assets/basketball_action.jpg';
import swimmingActionImg from '../assets/swimming_action.jpg';
import tennisCourtImg from '../assets/bento_playing_partner.jpg';
import yogaImg from '../assets/yoga_meditation.jpg';
import nutritionImg from '../assets/tailored_meal_prep.jpg';
import fitnessImg from '../assets/trainer_arjun_exact.jpg';
import gymPushupsImg from '../assets/gym_pushups.jpg';
import heroAthleteImg from '../assets/hero_athlete.jpg';
import {
  fetchSportsArenas,
  fetchSportsPassPlans,
  resolveArenaImage,
  DEFAULT_SPORTS_ARENAS,
  DEFAULT_SPORTS_PASS_PLANS,
  fetchAdminSportsCatalog,
} from '../services/sportsConfigService';

const PamsSportsPage = ({
  sectionMode = 'overview',
  onBackToHome,
  onBookCourtSlot,
  onBuySportsPass,
  onOpenLogin,
  onSelectArena,
  currentUser,
}) => {
  const { data: liveCourts = [] } = useCourts('all');
  const [selectedTrainerCategory, setSelectedTrainerCategory] = useState(null);
  const [liveSportsTrainers, setLiveSportsTrainers] = useState([]);
  const [loadingTrainers, setLoadingTrainers] = useState(false);
  const [connectToast, setConnectToast] = useState('');

  useEffect(() => {
    setSelectedTrainerCategory(null);
  }, [sectionMode]);

  useEffect(() => {
    if (sectionMode !== 'trainers') return;
    const fetchTrainers = async () => {
      setLoadingTrainers(true);
      try {
        const res = await api.get('/api/users/public/trainers?assignedService=sports');
        const list = res.data?.data || res.data?.users || [];
        setLiveSportsTrainers(Array.isArray(list) ? list : []);
      } catch (e) {
        setLiveSportsTrainers([]);
      } finally {
        setLoadingTrainers(false);
      }
    };
    fetchTrainers();
  }, [sectionMode]);

  const TRAINER_CATEGORIES = [
    { id: 'badminton', label: 'BADMINTON', bg: 'bg-purple-100', img: badmintonActionImg },
    { id: 'football', label: 'FOOTBALL', bg: 'bg-lime-100', img: footballActionImg },
    { id: 'cricket', label: 'CRICKET', bg: 'bg-amber-100', img: cricketActionImg },
    { id: 'swimming', label: 'SWIMMING', bg: 'bg-teal-100', img: swimmingActionImg },
    { id: 'tennis', label: 'TENNIS', bg: 'bg-sky-100', img: tennisCourtImg },
    { id: 'physio', label: 'PHYSIO', bg: 'bg-slate-200', img: heroAthleteImg },
    { id: 'nutrition', label: 'NUTRITION', bg: 'bg-emerald-100', img: nutritionImg },
    { id: 'pickleball', label: 'PICKLEBALL', bg: 'bg-cyan-100', img: pickleballActionImg },
    { id: 'yoga', label: 'YOGA', bg: 'bg-rose-100', img: yogaImg },
    { id: 'fitness', label: 'FITNESS', bg: 'bg-orange-100', img: gymPushupsImg },
  ];

  const SportsEssentialsBanner = () => (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-6">
      <div
        onClick={() => scrollToSection('sports-arenas-grid')}
        role="button"
        tabIndex={0}
        className="w-full rounded-2xl overflow-hidden shadow-sm border border-slate-200/80 cursor-pointer hover:shadow-md transition-shadow bg-white"
      >
        <img
          src={findYourGameBannerImg}
          alt="Find Your Game! Play, Train, Achieve - Book Now"
          className="w-full h-auto max-h-40 object-cover block"
        />
      </div>
    </div>
  );
  // Live Arenas state initialized strictly from Admin Sports Catalog
  const [arenas, setArenas] = useState(() => fetchAdminSportsCatalog());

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
      if (Array.isArray(liveArenas)) {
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
      {connectToast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-lg">
          {connectToast}
        </div>
      )}

      {sectionMode === 'games' ? (
        /* SEPARATE GAMES SECTION: BANNER + EXPLORE PRO SPORTS ARENAS */
        <div>
          <SportsEssentialsBanner />
          <PamsCustomerSportsSection
            onSelectArena={onSelectArena}
            onBookCourtSlot={onBookCourtSlot}
            currentUser={currentUser}
            onOpenLogin={onOpenLogin}
          />
        </div>
      ) : sectionMode === 'venues' ? (
        /* SEPARATE VENUES SECTION: BANNER + ALL COURTS */
        <div>
          <SportsEssentialsBanner />
          <section className="py-8 px-4 sm:px-8 max-w-6xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold uppercase tracking-wider">
                LIVE COURTS & VENUES
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                AVAILABLE <span className="text-[#059669]">COURTS & TURFS</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
                Select any court below to view live availability and reserve your slot.
              </p>
            </div>

            {liveCourts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {liveCourts.map((court, idx) => (
                  <div
                    key={court._id || court.id || idx}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                          {court.sport || court.category || 'Sports Court'}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                          {court.status || 'Active'}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        {court.name || court.courtName || `Court ${idx + 1}`}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {court.surface || 'Tournament Grade Surface'} • {court.timings || '06:00 AM – 10:00 PM'}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-sm font-black text-slate-900">
                        ₹{court.pricePerHour || 500}/hr
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (onSelectArena) onSelectArena(court);
                          else scrollToSection('sports-arenas-grid');
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold cursor-pointer transition-colors"
                      >
                        Book Court →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <PamsCustomerSportsSection
                onSelectArena={onSelectArena}
                onBookCourtSlot={onBookCourtSlot}
                currentUser={currentUser}
                onOpenLogin={onOpenLogin}
              />
            )}
          </section>
        </div>
      ) : sectionMode === 'trainers' ? (
        /* SEPARATE TRAINERS SECTION: LEVEL UP GRID (Image 4) + REAL TRAINERS LIST (Image 5) */
        <section className="py-10 px-4 sm:px-8 max-w-6xl mx-auto space-y-8">
          {!selectedTrainerCategory ? (
            <div className="space-y-6">
              <h2 className="text-xl sm:text-2xl font-medium text-slate-900">
                Hey! <strong className="font-extrabold">What’re you looking to level up on?</strong>
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {TRAINER_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedTrainerCategory(cat)}
                    className={`${cat.bg} rounded-2xl p-3 pb-0 overflow-hidden flex flex-col items-center justify-between h-40 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer border border-black/5`}
                  >
                    <span className="text-xs font-extrabold tracking-wider text-slate-800 uppercase pt-1">
                      {cat.label}
                    </span>
                    <img
                      src={cat.img}
                      alt={cat.label}
                      className="w-28 h-28 object-cover rounded-t-xl mt-2"
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedTrainerCategory(null)}
                    className="text-xs font-bold text-slate-600 hover:text-[#059669] cursor-pointer mb-1 inline-block"
                  >
                    ← Back to Categories
                  </button>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    {selectedTrainerCategory.label} Trainers & Coaches
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                  Verified PAMS Coaches
                </span>
              </div>

              {loadingTrainers ? (
                <div className="py-12 text-center text-xs text-slate-500">Loading trainers...</div>
              ) : (() => {
                const catKey = selectedTrainerCategory.id.toLowerCase();
                const displayTrainers = liveSportsTrainers.filter((t) => {
                  const primarySpec = `${t.specialization || ''} ${t.spec || ''} ${t.sport || ''}`.trim().toLowerCase();
                  if (primarySpec) {
                    return primarySpec.includes(catKey);
                  }
                  const actStr = Array.isArray(t.activities) ? t.activities.join(' ').toLowerCase() : '';
                  return actStr.includes(catKey);
                });

                if (displayTrainers.length === 0) {
                  return (
                    <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm font-semibold text-slate-500">
                      No verified {selectedTrainerCategory.label.toLowerCase()} trainers registered yet.
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {displayTrainers.map((t, idx) => (
                      <div
                        key={t._id || t.id || idx}
                        className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-2.5 h-32">
                            <div className="relative rounded-xl overflow-hidden bg-slate-100">
                              <img
                                src={t.avatar || selectedTrainerCategory.img}
                                alt={t.name}
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-white/95 text-[10px] font-extrabold text-slate-900 shadow-xs">
                                TRAINER
                              </span>
                            </div>
                            <div className="rounded-xl overflow-hidden bg-slate-100">
                              <img
                                src={selectedTrainerCategory.img}
                                alt={selectedTrainerCategory.label}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </div>

                          <div>
                            <h3 className="text-base font-extrabold text-slate-900 truncate">{t.name}</h3>
                            <p className="text-xs text-slate-500 truncate mt-0.5">
                              {t.specialization || t.spec || `${selectedTrainerCategory.label} Specialist`} • {t.shift || 'PAMS Sports Arena'}
                            </p>
                            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium mt-2">
                              <span className="text-emerald-600 font-bold">●</span>
                              <span>Adults & Kids</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <button
                            type="button"
                            onClick={() => {
                              setConnectToast(`✓ Instant Connect request sent to Coach ${t.name}!`);
                              setTimeout(() => setConnectToast(''), 3000);
                            }}
                            className="w-full py-2.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-xs font-extrabold text-slate-900 tracking-wide transition-all cursor-pointer"
                          >
                            INSTANT CONNECT 🚀
                          </button>
                          <div className="text-center text-[11px] text-slate-400 font-medium">
                            {t.email || 'PAMS Verified Coach'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}
        </section>
      ) : (
        <>

      {/* ============================================================
          CLEAN WHITE DISCOVERY HEADER BANNER
          ============================================================ */}
      <div className="playo-discovery-header-bar">
        <div className="sports-page-container">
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
          (ONLY ADMIN-ADDED SPORTS DISPLAYED • CLICK TO BOOK COURT)
          ============================================================ */}
      <PamsCustomerSportsSection
        onSelectArena={onSelectArena}
        onBookCourtSlot={onBookCourtSlot}
        currentUser={currentUser}
        onOpenLogin={onOpenLogin}
      />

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
      </>
      )}
    </div>
  );
};

export default PamsSportsPage;
