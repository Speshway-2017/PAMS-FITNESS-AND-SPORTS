import React, { useState, useEffect, useMemo } from 'react';
import PamsSportsBento from '../components/PamsSportsBento';
import PamsSportsInteractiveHero from '../components/PamsSportsInteractiveHero';
import PamsCustomerSportsSection from '../components/PamsCustomerSportsSection';
import { useCourts } from '../hooks/useSportsRealtime';
import api from '../lib/api';
import pamsSportsHeroBannerImg from '../assets/pams_sports_hero_banner.jpg';
import pamsSportsHeroBannerWideImg from '../assets/pams_sports_hero_banner_wide.jpg';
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
  const [connectModalTrainer, setConnectModalTrainer] = useState(null);
  const [connectForm, setConnectForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [sendingConnect, setSendingConnect] = useState(false);

  const openInstantConnectModal = (trainer) => {
    setConnectForm({
      name: currentUser?.name || '',
      phone: currentUser?.phone || '',
      email: currentUser?.email || '',
      message: '',
    });
    setConnectModalTrainer(trainer);
  };

  const handleSendInstantConnect = async (e) => {
    e.preventDefault();
    if (!connectModalTrainer || !connectForm.name.trim() || !connectForm.phone.trim() || !connectForm.message.trim()) {
      return;
    }
    setSendingConnect(true);
    try {
      const rawName = (connectModalTrainer.name || 'Trainer').trim();
      const titled = rawName.replace(/\b\w/g, (c) => c.toUpperCase());
      const displayCoach = /^coach\b/i.test(titled) ? titled : `Coach ${titled}`;

      await api.post('/api/enquiries', {
        name: connectForm.name.trim(),
        phone: connectForm.phone.trim(),
        email: connectForm.email.trim() || 'N/A',
        goal: `${selectedTrainerCategory?.label || connectModalTrainer.specialization || 'Sports'} Coaching`,
        source: 'Instant Connect',
        notes: connectForm.message.trim(),
        capturedBy: 'Sports Landing Page',
        category: 'sports-trainer-connect',
        trainerId: String(connectModalTrainer._id || connectModalTrainer.id || ''),
        trainerName: connectModalTrainer.name || '',
        trainerEmail: connectModalTrainer.email || '',
        sport:
          connectModalTrainer.specialization ||
          connectModalTrainer.spec ||
          selectedTrainerCategory?.label ||
          '',
      });

      setConnectModalTrainer(null);
      setConnectToast(`✓ Direct message sent to ${displayCoach}!`);
      setTimeout(() => setConnectToast(''), 3500);
    } catch (err) {
      setConnectToast(err?.response?.data?.message || 'Could not send message. Please try again.');
      setTimeout(() => setConnectToast(''), 3500);
    } finally {
      setSendingConnect(false);
    }
  };

  useEffect(() => {
    setSelectedTrainerCategory(null);
  }, [sectionMode]);

  useEffect(() => {
    if (sectionMode !== 'trainers' && sectionMode !== 'overview') return;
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
    { id: 'badminton', label: 'BADMINTON', tag: 'RACKET PRO', subtitle: 'Footwork & Smash Drills', img: badmintonActionImg },
    { id: 'football', label: 'FOOTBALL', tag: 'TURF', subtitle: 'Match Tactics & Agility', img: footballActionImg },
    { id: 'cricket', label: 'CRICKET', tag: 'NETS & PACE', subtitle: 'Batting & Bowling Lab', img: cricketActionImg },
    { id: 'swimming', label: 'SWIMMING', tag: 'AQUATICS', subtitle: 'Stroke & Endurance', img: swimmingActionImg },
    { id: 'tennis', label: 'TENNIS', tag: 'COURT', subtitle: 'Serve & Rally Coaching', img: tennisCourtImg },
    { id: 'physio', label: 'PHYSIO', tag: 'RECOVERY', subtitle: 'Rehab & Mobility Care', img: heroAthleteImg },
    { id: 'nutrition', label: 'NUTRITION', tag: 'FUEL', subtitle: 'Sports Meal Plans', img: nutritionImg },
    { id: 'pickleball', label: 'PICKLEBALL', tag: 'RACKET', subtitle: 'Doubles & Kitchen Play', img: pickleballActionImg },
    { id: 'yoga', label: 'YOGA', tag: 'FLEXIBILITY', subtitle: 'Breathwork & Balance', img: yogaImg },
    { id: 'fitness', label: 'FITNESS', tag: 'STRENGTH', subtitle: 'Athletic Conditioning', img: gymPushupsImg },
  ];

  const SportsEssentialsBanner = ({
    headline = 'Find Your',
    highlight = 'Game!',
    subtitle = 'Play • Train • Achieve',
    ctaLabel = 'Book Now',
    targetId = 'sports-arenas-grid',
  }) => (
    <div className="w-full px-3 sm:px-6 pt-4">
      <div
        onClick={() => scrollToSection(targetId)}
        role="button"
        tabIndex={0}
        className="relative w-full rounded-2xl overflow-hidden border border-emerald-200/90 shadow-sm hover:shadow-md transition-all cursor-pointer bg-gradient-to-r from-[#064E3B] via-[#059669] to-[#F8FAFC]"
      >
        <div className="relative flex flex-col md:flex-row items-stretch justify-between min-h-[132px]">
          {/* Left Diagonal Sports Showcase Strip */}
          <div className="hidden md:flex flex-1 items-center justify-evenly gap-3.5 pl-6 pr-8 py-3.5 relative z-10">
            {[
              { label: 'Badminton', icon: '🏸', bg: 'from-emerald-500/90 to-teal-600/90' },
              { label: 'Football', icon: '⚽', bg: 'from-green-500/90 to-emerald-600/90' },
              { label: 'Tennis', icon: '🎾', bg: 'from-lime-500/90 to-green-600/90' },
              { label: 'Basketball', icon: '🏀', bg: 'from-teal-500/90 to-emerald-700/90' },
              { label: 'Cricket', icon: '🏏', bg: 'from-emerald-600/90 to-green-700/90' },
              { label: 'Swimming', icon: '🏊', bg: 'from-cyan-500/90 to-teal-600/90' },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex-1 max-w-[138px] h-24 -skew-x-12 rounded-xl bg-gradient-to-br ${item.bg} border border-white/25 shadow-md flex flex-col items-center justify-center text-white transition-transform hover:-translate-y-0.5`}
              >
                <div className="skew-x-12 flex flex-col items-center gap-1 px-2">
                  <span className="text-2xl drop-shadow-xs">{item.icon}</span>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-white/95">
                    {item.label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Right White Slanted CTA Panel */}
          <div className="w-full md:w-auto md:min-w-[360px] bg-white/95 md:bg-white px-6 py-4 md:py-5 md:pl-12 md:pr-10 flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-3 md:gap-2 relative z-10 md:[clip-path:polygon(8%_0,100%_0,100%_100%,0%_100%)]">
            <div className="text-left md:text-right">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 leading-none">
                {headline} <span className="text-[#059669]">{highlight}</span>
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">
                {subtitle}
              </p>
            </div>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#059669] hover:bg-[#047857] text-white text-xs font-extrabold tracking-wide shadow-xs transition-colors shrink-0">
              <span className="w-4 h-4 rounded-full bg-white text-[#059669] flex items-center justify-center text-[10px] font-black">
                →
              </span>
              <span>{ctaLabel}</span>
            </span>
          </div>
        </div>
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

  const renderTrainerLevelUpSection = () => (
    <section id="sports-level-up" className="py-8 md:py-16 px-3.5 md:px-8 max-w-6xl mx-auto space-y-5 md:space-y-8">
      {!selectedTrainerCategory ? (
        <div className="space-y-5 md:space-y-8">
          <div className="sports-section-title-wrap !mb-4 md:!mb-8">
            <span className="sports-sub-pill">PRO COACHING & SPECIALISTS</span>
            <h2 className="sports-section-title uppercase">
              HEY! WHAT’RE YOU LOOKING <span className="sports-highlight-emerald">TO LEVEL UP ON?</span>
            </h2>
            <p className="sports-section-description hidden md:block">
              Select a sport or wellness discipline to explore verified coaches and tailored 1-on-1 training.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 md:gap-5">
            {TRAINER_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedTrainerCategory(cat)}
                className="group relative h-28 md:h-56 rounded-xl md:rounded-2xl overflow-hidden border border-slate-200/80 hover:border-emerald-500/80 bg-slate-900 text-left shadow-sm hover:shadow-[0_14px_30px_rgba(5,150,105,0.18)] hover:-translate-y-1 transition-all duration-300 cursor-pointer"
              >
                <img
                  src={cat.img}
                  alt={cat.label}
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/40 to-slate-950/15" />

                <div className="relative z-10 h-full p-2.5 md:p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1.5 md:gap-2">
                    <span className="inline-flex items-center px-2 md:px-2.5 py-0.5 rounded-full bg-slate-950/55 backdrop-blur-xs border border-white/15 text-[8.5px] md:text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
                      {cat.tag}
                    </span>
                    <span className="w-5 h-5 md:w-7 md:h-7 rounded-full bg-white/15 backdrop-blur-xs border border-white/20 flex items-center justify-center text-white text-[10px] md:text-xs font-bold group-hover:bg-emerald-500 group-hover:border-emerald-400 transition-colors">
                      →
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xs md:text-base font-black tracking-wide text-white uppercase leading-tight">
                      {cat.label}
                    </h3>
                    <p className="hidden md:block text-[11px] font-medium text-slate-200/90 mt-0.5 line-clamp-1">
                      {cat.subtitle}
                    </p>
                  </div>
                </div>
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
                      <div className="relative h-44 rounded-xl overflow-hidden bg-slate-100">
                        <img
                          src={t.avatar || selectedTrainerCategory.img}
                          alt={t.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded bg-white/95 text-[10px] font-extrabold text-slate-900 shadow-xs">
                          TRAINER
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base font-extrabold text-slate-900 truncate">
                          {(() => {
                            const raw = (t.name || 'Trainer').trim();
                            const titled = raw.replace(/\b\w/g, (c) => c.toUpperCase());
                            return /^coach\b/i.test(titled) ? titled : `Coach ${titled}`;
                          })()}
                        </h3>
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
                        onClick={() => openInstantConnectModal(t)}
                        className="w-full py-2.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-xs font-extrabold text-slate-900 tracking-wide transition-all cursor-pointer"
                      >
                        INSTANT CONNECT 🚀
                      </button>
                      <div className="text-center text-[11px] text-slate-400 font-medium">
                        Verified PAMS Coach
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
  );

  return (
    <div className="pams-sports-page">
      {connectToast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-lg">
          {connectToast}
        </div>
      )}

      {connectModalTrainer && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider">
                  INSTANT CONNECT
                </span>
                <h3 className="text-base font-extrabold text-slate-900 mt-1">
                  Message{' '}
                  {(() => {
                    const raw = (connectModalTrainer.name || 'Trainer').trim();
                    const titled = raw.replace(/\b\w/g, (c) => c.toUpperCase());
                    return /^coach\b/i.test(titled) ? titled : `Coach ${titled}`;
                  })()}
                </h3>
                <p className="text-xs text-slate-500">
                  {connectModalTrainer.specialization || connectModalTrainer.spec || selectedTrainerCategory?.label || 'Sports Coach'} •{' '}
                  {connectModalTrainer.shift || 'PAMS Sports Arena'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConnectModalTrainer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer text-sm font-bold"
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSendInstantConnect} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={connectForm.name}
                  onChange={(e) => setConnectForm({ ...connectForm, name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none focus:border-emerald-500"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={connectForm.phone}
                    onChange={(e) => setConnectForm({ ...connectForm, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    value={connectForm.email}
                    onChange={(e) => setConnectForm({ ...connectForm, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Direct Message to Coach *</label>
                <textarea
                  rows={3}
                  required
                  value={connectForm.message}
                  onChange={(e) => setConnectForm({ ...connectForm, message: e.target.value })}
                  placeholder="Ask about coaching slots, skill level, trial session, or timings..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none focus:border-emerald-500 resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConnectModalTrainer(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingConnect}
                  className="px-5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  {sendingConnect ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {sectionMode === 'games' ? (
        /* SEPARATE GAMES SECTION: HEADING ON TOP OF BANNER + ARENAS */
        <div>
          <div className="pt-6 pb-1 text-center px-4">
            <h2 className="sports-section-title">
              EXPLORE PRO <span className="sports-highlight-emerald">SPORTS ARENAS</span>
            </h2>
          </div>
          <SportsEssentialsBanner />
          <PamsCustomerSportsSection
            hideSectionTitle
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
        /* SEPARATE TRAINERS SECTION: LEVEL UP GRID + REAL TRAINERS LIST */
        renderTrainerLevelUpSection()
      ) : (
        <>

      {/* ============================================================
          CLEAN WHITE DISCOVERY HEADER BANNER
          ============================================================ */}
      <div className="playo-discovery-header-bar">
        <div className="sports-page-container">
          {/* Animated Panoramic Sports Hero Banner */}
          <div 
            className="playo-promo-banner animated-sports-panoramic-banner sports-hero-panoramic-banner" 
            onClick={() => scrollToSection('sports-arenas-grid')} 
            role="button" 
            tabIndex={0}
            aria-label="PAMS Sports - Play, Compete, Win"
          >
            <picture className="banner-panoramic-picture">
              <source media="(min-width: 769px)" srcSet={pamsSportsHeroBannerWideImg} />
              <img 
                src={pamsSportsHeroBannerImg} 
                alt="PAMS Sports - Play, Compete, Win" 
                className="banner-panoramic-img"
                loading="eager"
              />
            </picture>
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

      {/* Sports & Coaching Category Discovery Grid */}
      {renderTrainerLevelUpSection()}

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
