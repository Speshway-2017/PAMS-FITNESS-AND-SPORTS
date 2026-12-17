import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  MapPin,
  Sparkles,
  Trophy,
  Calendar,
  ChevronLeft,
  ChevronRight,
  User,
  Phone,
  ShieldCheck,
  CreditCard,
  Star,
  Check,
} from 'lucide-react';
import api from '../lib/api';
import {
  fetchAdminSportsCatalog,
  ORIGINAL_FOOTBALL_SPORT,
  resolveArenaImage,
  getStandardDefaultSlots,
  sanitizeSportsStorage,
  isDummySport,
  updateCourtAvailabilityAPI,
} from '../services/sportsConfigService';
import { useSports, useCourts } from '../hooks/useSportsRealtime';
import badmintonImg from '../assets/badminton_smash_exact.jpg';
import cricketImg from '../assets/cricket_action.jpg';
import footballImg from '../assets/football_action.jpg';
import tennisImg from '../assets/bento_sports_court.jpg';
import basketballImg from '../assets/basketball_action.jpg';
import tableTennisImg from '../assets/bento_table_tennis.jpg';
import { AVAILABLE_MONTH_OPTIONS } from '../pages/SportDetailPage';

// Preset durations matching reference image
const DURATION_OPTIONS = [
  { id: '1hr', hours: 1, label: '1 Hr', sub: 'Standard', multiplier: 1.0 },
  { id: '2hr', hours: 2, label: '2 Hrs', sub: 'Save 10%', multiplier: 1.8 },
  { id: '3hr', hours: 3, label: '3 Hrs', sub: 'Save 16%', multiplier: 2.52 },
  { id: '4hr', hours: 4, label: '4 Hrs', sub: 'Save 20%', multiplier: 3.2 },
  { id: 'fullday', hours: 8, label: 'Full Day', sub: 'Save 25%', multiplier: 6.0 },
];

// Dynamic 7-day dates starting from today (never allow previous dates)
const PRESET_DATES = Array.from({ length: 7 }, (_, i) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + i);
  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  return {
    dayName: i === 0 ? 'TODAY' : i === 1 ? 'TMRW' : dayNames[d.getDay()],
    dayNum: d.getDate(),
    fullText: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
  };
});

// Slots matching reference image (8 standard slots)
const REFERENCE_TIME_SLOTS = [
  '06:00 AM',
  '07:00 AM',
  '08:00 AM',
  '09:00 AM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
];

const PamsCustomerSportsSection = ({
  onSelectArena,
  onBookCourtSlot,
  currentUser,
  onOpenLogin,
  hideSectionTitle = false,
}) => {
  // Live Sports Catalog & Courts from MongoDB via TanStack Query and Socket.IO
  const {
    data: serverSports,
    isLoading: sportsLoading,
    isError: sportsError,
    refetch: refetchSports,
  } = useSports();
  const { data: allCourts = [] } = useCourts('all');

  // Compute sports list from MongoDB data, excluding dummy data
  const sportsList = useMemo(() => {
    const baseList = Array.isArray(serverSports)
      ? serverSports.filter((s) => !isDummySport(s)).map((s) => ({
          id: s._id || s.id,
          _id: s._id || s.id,
          name: s.name || s.sport,
          sport: s.sport || s.name,
          category: s.category || 'Indoor Courts',
          image: s.image,
          pricePerHour: Number(s.pricePerHour) || 500,
          status: s.status || 'Active',
          facilities: typeof s.courts !== 'undefined' ? Number(s.courts) : 0,
          courts: typeof s.courts !== 'undefined' ? Number(s.courts) : 0,
          timings: s.timings || '05:30 AM – 11:00 PM',
          capacity: Number(s.capacity) || 16,
          description: s.description || s.desc || '',
          slots: Array.isArray(s.slots) && s.slots.length > 0 ? s.slots : getStandardDefaultSlots(),
        }))
      : fetchAdminSportsCatalog();

    if (
      baseList.length > 0 &&
      baseList.length < 3 &&
      !baseList.some((s) => String(s.name || s.sport || '').toLowerCase() === 'football')
    ) {
      return [...baseList, ORIGINAL_FOOTBALL_SPORT];
    }
    return baseList;
  }, [serverSports]);

  // Selected Sport for Court Booking Console (View 2)
  const [selectedSportForCourt, setSelectedSportForCourt] = useState(null);

  // Pass type: 'day' | 'monthly'
  const [passType, setPassType] = useState('day');

  // Selected months for Multi-Month Pass
  const [selectedMonths, setSelectedMonths] = useState(['2026-11']);

  const handleToggleMonth = (monthId) => {
    setSelectedMonths((prev) => {
      if (prev.includes(monthId)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== monthId);
      } else {
        const next = [...prev, monthId];
        next.sort((a, b) => {
          const idxA = AVAILABLE_MONTH_OPTIONS.findIndex((m) => m.id === a);
          const idxB = AVAILABLE_MONTH_OPTIONS.findIndex((m) => m.id === b);
          return idxA - idxB;
        });
        return next;
      }
    });
  };

  // Selected duration
  const [selectedDuration, setSelectedDuration] = useState(DURATION_OPTIONS[0]);

  // Selected date (defaults to THU 5 from reference image)
  const [selectedDate, setSelectedDate] = useState(PRESET_DATES[2]);

  // Selected slot (defaults to 08:00 AM from reference image)
  const [selectedSlot, setSelectedSlot] = useState('08:00 AM');

  // Athlete contact inputs
  const [athleteName, setAthleteName] = useState(() => currentUser?.name || '');
  const [athletePhone, setAthletePhone] = useState(() => currentUser?.phone || '');

  // Booking success modal state
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Live booked slots map (synchronized from Admin Dashboard & Customer bookings)
  const [bookedCourtSlots, setBookedCourtSlots] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_booked_court_slots');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {};
  });

  // Real-time synchronization event listener
  useEffect(() => {
    const handleSync = () => {
      try {
        const savedSlots = localStorage.getItem('pams_booked_court_slots');
        if (savedSlots) setBookedCourtSlots(JSON.parse(savedSlots));
      } catch (e) {}
    };

    window.addEventListener('pams:slot_booking_updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('pams:slot_booking_updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  // Helper to resolve card image
  const getSportCardImage = (sp) => {
    if (sp?.image && (sp.image.startsWith('http') || sp.image.startsWith('data:') || sp.image.startsWith('/'))) {
      return sp.image;
    }
    const nameLower = (sp?.name || sp?.sport || '').toLowerCase();
    if (nameLower.includes('cricket')) return cricketImg;
    if (nameLower.includes('football') || nameLower.includes('soccer')) return footballImg;
    if (nameLower.includes('badminton') || nameLower.includes('shuttle')) return badmintonImg;
    if (nameLower.includes('tennis')) return tennisImg;
    if (nameLower.includes('basketball')) return basketballImg;
    if (nameLower.includes('table tennis') || nameLower.includes('ping pong')) return tableTennisImg;
    return resolveArenaImage(sp);
  };

  // Check if slot was booked by admin or customer
  const isSlotBooked = (slot) => {
    if (!slot || !selectedSportForCourt) return false;
    const sportName = (selectedSportForCourt.name || '').toLowerCase().trim();
    const dateNum = selectedDate.dayNum;

    // Check direct keys
    if (bookedCourtSlots[`${selectedSportForCourt.id}_${dateNum}_${slot}`]) return true;
    if (bookedCourtSlots[`${sportName}_${dateNum}_${slot}`]) return true;
    if (bookedCourtSlots[`turf_${sportName}_${dateNum}_${slot}`]) return true;

    // Check all booked slots keys
    for (const [k, val] of Object.entries(bookedCourtSlots)) {
      if (val && k.includes(slot) && k.includes(`_${dateNum}_`)) {
        const kLower = k.toLowerCase();
        if (kLower.includes(sportName) || (selectedSportForCourt.id && kLower.includes(selectedSportForCourt.id.toLowerCase()))) {
          return true;
        }
      }
    }
    return false;
  };

  // Pricing calculations
  const baseRate = Number(selectedSportForCourt?.pricePerHour) || 1400;
  const dayPassTotal = Math.round(baseRate * selectedDuration.multiplier);
  const isCricket = String(selectedSportForCourt?.name || '').toLowerCase().includes('cricket');
  const monthlyBaseRate = isCricket ? 4500 : 3500;
  const monthsCount = Math.max(1, selectedMonths.length);
  const monthlyGrossTotal = monthlyBaseRate * monthsCount;

  let monthlyDiscountPercent = 0;
  if (monthsCount >= 12) monthlyDiscountPercent = 20;
  else if (monthsCount >= 6) monthlyDiscountPercent = 15;
  else if (monthsCount >= 3) monthlyDiscountPercent = 10;
  else if (monthsCount >= 2) monthlyDiscountPercent = 5;

  const monthlyDiscountAmount = Math.round((monthlyGrossTotal * monthlyDiscountPercent) / 100);
  const monthlyCalculatedTotal = monthlyGrossTotal - monthlyDiscountAmount;

  const totalAmount = passType === 'day' ? dayPassTotal : monthlyCalculatedTotal;

  const selectedMonthsLabels = selectedMonths
    .map((id) => AVAILABLE_MONTH_OPTIONS.find((m) => m.id === id)?.label || id)
    .join(', ');

  // Calculate end time
  const calculateEndTime = (startSlot, durationHours) => {
    try {
      const [time, modifier] = startSlot.split(' ');
      let [hours, minutes] = time.split(':').map(Number);
      if (modifier === 'PM' && hours < 12) hours += 12;
      if (modifier === 'AM' && hours === 12) hours = 0;

      hours += durationHours;
      const newMod = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      if (hours === 0) hours = 12;
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${newMod}`;
    } catch (e) {
      return '09:00 AM';
    }
  };

  const endTime = calculateEndTime(selectedSlot, selectedDuration.hours);

  // Handle booking confirmation
  const handleConfirmBooking = async (e) => {
    if (e) e.preventDefault();

    if (passType === 'day' && isSlotBooked(selectedSlot)) {
      alert(`Slot "${selectedSlot}" is already booked! Please select another available time slot.`);
      return;
    }

    const bookingId = `PAMS-SPT-${Math.floor(100000 + Math.random() * 900000)}`;
    const dateNum = selectedDate.dayNum;
    const courtId = selectedSportForCourt.id || selectedSportForCourt._id;
    const sportName = selectedSportForCourt.name || 'Sports';
    const cleanSlot = selectedSlot.trim();
    const key = `${sportName.toLowerCase()}_${dateNum}_${cleanSlot}`;

    // Mark slot as booked in local storage so both admin & landing pages sync
    const updated = {
      ...bookedCourtSlots,
      [key]: true,
      [`${courtId}_${dateNum}_${cleanSlot}`]: true,
      [`${courtId}_Nov ${dateNum}_${cleanSlot}`]: true,
      [`${sportName}_${dateNum}_${cleanSlot}`]: true,
      [`${sportName}_Nov ${dateNum}_${cleanSlot}`]: true,
      [`turf_${sportName.toLowerCase()}_${dateNum}_${cleanSlot}`]: true,
    };
    setBookedCourtSlots(updated);
    try {
      localStorage.setItem('pams_booked_court_slots', JSON.stringify(updated));
    } catch (err) {}

    // Persist court availability to MongoDB
    if (courtId && passType === 'day') {
      try {
        await updateCourtAvailabilityAPI(courtId, {
          dateStr: selectedDate.fullText || `Nov ${dateNum}`,
          slot: cleanSlot,
          status: 'booked',
        });
      } catch (err) {
        console.warn('Backend court availability update notice:', err);
      }
    }

    window.dispatchEvent(new CustomEvent('pams:slot_booking_updated', {
      detail: { courtId, courtName: sportName, sportName, dateNum, dateStr: selectedDate.fullText, slot: cleanSlot, booked: true }
    }));
    window.dispatchEvent(new Event('pams:sports_data_updated'));

    const bookingData = {
      bookingId,
      bookingType: passType === 'day' ? 'sports-slot' : 'membership',
      passType: passType,
      sport: selectedSportForCourt.name,
      arenaName: `TURF ${selectedSportForCourt.name}`,
      arenaTitle: `Arena 1`,
      courtName: `Arena 1`,
      date: passType === 'monthly' ? selectedMonthsLabels : selectedDate.fullText,
      selectedMonths: selectedMonths,
      selectedMonthsLabels: selectedMonthsLabels,
      monthsCount: monthsCount,
      timeSlot: passType === 'monthly' ? 'All Day Unlimited Access' : `${selectedSlot} – ${endTime}`,
      selectedSlot: selectedSlot,
      duration:
        passType === 'monthly'
          ? `${monthsCount} ${monthsCount === 1 ? 'Month' : 'Months'} (${selectedMonthsLabels})`
          : selectedDuration.label,
      price: totalAmount,
      amount: totalAmount,
      customerName: athleteName || 'Guest Athlete',
      customerPhone: athletePhone || '+91 98765 43210',
      status: 'confirmed',
      image: getSportCardImage(selectedSportForCourt),
    };

    setConfirmedBooking(bookingData);

    // Save into pams_user bookings
    try {
      const userStr = localStorage.getItem('titan_user') || localStorage.getItem('pams_user');
      if (userStr) {
        const u = JSON.parse(userStr);
        u.bookings = [bookingData, ...(u.bookings || [])];
        localStorage.setItem('pams_user', JSON.stringify(u));
        localStorage.setItem('titan_user', JSON.stringify(u));
      }
    } catch (e) {}

    if (onBookCourtSlot) {
      onBookCourtSlot(bookingData);
    }
  };

  return (
    <section className="sports-arenas-hub-section" id="sports-arenas-grid">
      <div className="sports-page-container">
        {/* ============================================================
            VIEW 1: SPORTS CARD GRID (MATCHING 1ST IMAGE)
            Only sports added by admin are displayed here
            ============================================================ */}
        {!selectedSportForCourt ? (
          <>
            {!hideSectionTitle && (
              <div className="sports-section-title-wrap">
                <h2 className="sports-section-title">
                  EXPLORE PRO <span className="sports-highlight-emerald">SPORTS ARENAS</span>
                </h2>
              </div>
            )}

            {sportsLoading && sportsList.length === 0 ? (
              <div className="no-arenas-found-box" style={{ padding: '60px 20px', border: '1px dashed rgba(16, 185, 129, 0.3)' }}>
                <div style={{ width: 36, height: 36, border: '3px solid rgba(16, 185, 129, 0.2)', borderTop: '3px solid #10b981', borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 0.8s linear infinite' }} />
                <h3 className="no-arenas-title" style={{ fontSize: 16 }}>Connecting to Real-Time Sports Database...</h3>
                <p className="no-arenas-desc">Fetching live sports arenas and courts.</p>
              </div>
            ) : sportsError && sportsList.length === 0 ? (
              <div className="no-arenas-found-box" style={{ borderColor: 'rgba(239, 68, 68, 0.3)' }}>
                <span className="no-arenas-icon">⚠️</span>
                <h3 className="no-arenas-title">Unable to Load Sports Arenas</h3>
                <p className="no-arenas-desc">Could not synchronize sports data from backend.</p>
                <button
                  type="button"
                  onClick={() => refetchSports()}
                  style={{ marginTop: 12, padding: '8px 18px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}
                >
                  Retry
                </button>
              </div>
            ) : sportsList.length === 0 ? (
              <div className="no-arenas-found-box">
                <span className="no-arenas-icon">🏸</span>
                <h3 className="no-arenas-title">No Sports Published Yet</h3>
                <p className="no-arenas-desc">
                  Sports registered by admin in the Sports Admin Dashboard will immediately appear here.
                </p>
              </div>
            ) : (
              <div className="sports-showcase-grid-ref">
                {sportsList.map((sp) => {
                  const cardImg = getSportCardImage(sp);
                  const isBadminton = (sp.name || sp.sport || '').toLowerCase().includes('badminton');
                  const isCricket = (sp.name || sp.sport || '').toLowerCase().includes('cricket');
                  const facilitiesCount = (() => {
                    if (Array.isArray(allCourts) && allCourts.length > 0) {
                      const match = allCourts.filter(
                        (c) =>
                          c &&
                          c.name &&
                          ((c.sport && c.sport.toLowerCase() === sp.name.toLowerCase()) ||
                           (c.facility && c.facility.toLowerCase() === sp.name.toLowerCase()))
                      );
                      if (match.length > 0) return match.length;
                    }
                    try {
                      const savedCourts = localStorage.getItem('pams_admin_sports_courts');
                      if (savedCourts) {
                        const parsed = JSON.parse(savedCourts);
                        if (Array.isArray(parsed)) {
                          const match = parsed.filter(
                            (c) =>
                              c &&
                              c.name &&
                              ((c.sport && c.sport.toLowerCase() === sp.name.toLowerCase()) ||
                               (c.facility && c.facility.toLowerCase() === sp.name.toLowerCase()))
                          );
                          return match.length;
                        }
                      }
                    } catch (e) {}
                    return Number(sp.courts) || Number(sp.facilities) || 0;
                  })();

                  return (
                    <div
                      key={sp.id || sp._id || sp.name}
                      className="sports-showcase-card-ref"
                      onClick={() => {
                        if (onSelectArena) {
                          onSelectArena({
                            ...sp,
                            id: sp.id || sp._id,
                            name: sp.name.startsWith('TURF') ? sp.name : `TURF ${sp.name}`,
                            sport: sp.name,
                            selectedSlot: '08:00 AM',
                            pricePerHour: sp.pricePerHour || 500,
                            image: cardImg,
                            facilities: facilitiesCount,
                            courts: facilitiesCount,
                            surface: isBadminton
                              ? 'BWF Synthetic Cushion Floor'
                              : 'Synthetic Turf Pitch',
                            capacity: isBadminton ? 16 : 22,
                            timings: sp.timings || '05:30 AM – 11:00 PM',
                          });
                          return;
                        }
                        setSelectedSportForCourt(sp);
                        setSelectedSlot('08:00 AM');
                        window.scrollTo({
                          top: document.getElementById('sports-arenas-grid')?.offsetTop - 40 || 0,
                          behavior: 'smooth',
                        });
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Open booking console for ${sp.name}`}
                    >
                      <img
                        src={cardImg}
                        alt={sp.name}
                        className="sports-showcase-card-img"
                        loading="lazy"
                      />
                      <div className="sports-showcase-card-overlay">
                        <div className="sports-showcase-card-top-row">
                          <h3 className="sports-showcase-card-title">{sp.name}</h3>
                          <span className="sports-showcase-card-badge">
                            {sp.status || 'Active'}
                          </span>
                        </div>
                        <div className="sports-showcase-card-bottom-row">
                          <p className="sports-showcase-card-sub">
                            {facilitiesCount} {facilitiesCount === 1 ? 'Facility' : 'Facilities'}
                          </p>
                          <span className="sports-showcase-book-hint">
                            {facilitiesCount > 0 ? 'Book Court →' : 'View Arena →'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* ============================================================
             VIEW 2: DEDICATED BOOKING CONSOLE (EXACT REPLICATION OF 2ND IMAGE)
             Shown when customer clicks on any sport
             ============================================================ */
          <div className="sports-exact-console-view">
            {/* Back Button */}
            <div style={{ marginBottom: 16 }}>
              <button
                type="button"
                className="sports-back-btn"
                onClick={() => {
                  setSelectedSportForCourt(null);
                  setConfirmedBooking(null);
                }}
              >
                <ArrowLeft size={16} />
                <span>← Back to All Sports</span>
              </button>
            </div>

            {/* Top Banner (Exact Replica from Image) */}
            <div className="sports-exact-banner-hero">
              <div className="sports-exact-banner-left">
                {/* Badges Row */}
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                  <span className="sports-banner-pill-dark">
                    ⚔ {selectedSportForCourt.name}
                  </span>
                  <span className="sports-banner-pill-dark">
                    📍 {selectedSportForCourt.badge || 'BWF Certified'}
                  </span>
                </div>

                {/* Title */}
                <h1 className="sports-banner-hero-title">
                  TURF <span className="sports-highlight-emerald">{selectedSportForCourt.name}</span>
                </h1>

                {/* Subtitle */}
                <p className="sports-banner-hero-subtitle">
                  {selectedSportForCourt.description ||
                    'Tournament grade sports facility with LED lighting and locker access.'}
                </p>

                {/* Specs Strip */}
                <div className="sports-banner-specs-strip">
                  <div className="sports-banner-spec-item">
                    <Trophy size={14} color="#CBD5E1" />
                    <span>{Number(selectedSportForCourt.courts) || 0} Dedicated Courts</span>
                  </div>
                  <div className="sports-banner-spec-item">
                    <Sparkles size={14} color="#CBD5E1" />
                    <span>{selectedSportForCourt.surface || 'BWF Certified Synthetic Floor'}</span>
                  </div>
                  <div className="sports-banner-spec-item">
                    <Clock size={14} color="#CBD5E1" />
                    <span>{selectedSportForCourt.timings || '05:00 AM – 11:00 PM'}</span>
                  </div>
                  <div className="sports-banner-spec-item">
                    <Users size={14} color="#CBD5E1" />
                    <span>Up to {selectedSportForCourt.capacity || 18} Players</span>
                  </div>
                </div>
              </div>

              {/* Rate pill & visual */}
              <div className="sports-exact-banner-right">
                <div className="sports-banner-rate-badge">
                  <Clock size={13} color="#0F172A" />
                  <span>₹{baseRate}/hr</span>
                </div>
                <img
                  src={getSportCardImage(selectedSportForCourt)}
                  alt={selectedSportForCourt.name}
                  className="sports-banner-action-bg-img"
                />
              </div>
            </div>

            {/* Main 2-Column Split Console */}
            <div className="sports-exact-console-grid">
              {/* ========================================================
                  LEFT COLUMN: BOOKING STEPS
                  ======================================================== */}
              <div className="sports-exact-left-column">
                {/* STEP 1: CHOOSE PASS & DURATION */}
                <div className="sports-console-step-card">
                  <div className="sports-console-step-header">
                    <div className="sports-step-num-circle">1</div>
                    <h3 className="sports-step-title">Choose Pass & Duration</h3>
                  </div>

                  {/* Pass Type Toggle Cards */}
                  <div className="sports-pass-type-grid">
                    <button
                      type="button"
                      className={`sports-pass-type-card ${passType === 'day' ? 'active' : ''}`}
                      onClick={() => setPassType('day')}
                    >
                      <div className="pass-card-text">
                        <strong className="pass-card-name">⚡ Day Pass</strong>
                        <span className="pass-card-sub">Single Session (From 7:00 AM)</span>
                      </div>
                      {passType === 'day' && (
                        <div className="pass-card-check-circle">
                          <Check size={14} color="#FFFFFF" strokeWidth={3} />
                        </div>
                      )}
                    </button>

                    <button
                      type="button"
                      className={`sports-pass-type-card ${passType === 'monthly' ? 'active' : ''}`}
                      onClick={() => setPassType('monthly')}
                    >
                      <div className="pass-card-text">
                        <strong className="pass-card-name">📅 Monthly Pass</strong>
                        <span className="pass-card-sub">Unlimited Access (Best Value)</span>
                      </div>
                      {passType === 'monthly' && (
                        <div className="pass-card-check-circle">
                          <Check size={14} color="#FFFFFF" strokeWidth={3} />
                        </div>
                      )}
                    </button>
                  </div>

                  {/* Duration Options */}
                  {passType === 'day' ? (
                    <div className="sports-durations-row">
                      {DURATION_OPTIONS.map((opt) => {
                        const isSelected = selectedDuration.id === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            className={`sports-duration-btn ${isSelected ? 'active' : ''}`}
                            onClick={() => setSelectedDuration(opt)}
                          >
                            <span className="dur-label">{opt.label}</span>
                            <span className="dur-sub">{opt.sub}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div
                      style={{
                        background: '#F8FAFC',
                        border: '1.5px solid #E2E8F0',
                        borderRadius: 16,
                        padding: '18px 20px',
                        marginTop: 14,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.95rem', fontWeight: 800, color: '#0F172A' }}>
                            <span>📅</span>
                            <span>Select Months for Unlimited Playing Access</span>
                          </div>
                          <p style={{ margin: '3px 0 0 0', fontSize: '0.78rem', color: '#64748B' }}>
                            Select one or multiple months. Unlimited daily playing access across all selected months.
                          </p>
                        </div>

                        <div
                          style={{
                            background: '#ECFDF5',
                            color: '#059669',
                            border: '1px solid #A7F3D0',
                            padding: '4px 12px',
                            borderRadius: 20,
                            fontSize: '0.78rem',
                            fontWeight: 800,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                          }}
                        >
                          <span>✓</span>
                          <span>{monthsCount} {monthsCount === 1 ? 'Month' : 'Months'} Selected</span>
                        </div>
                      </div>

                      {/* Quick Presets */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          Quick Presets:
                        </span>
                        {[
                          { count: 1, label: '1 Month' },
                          { count: 2, label: '2 Months (Save 5%)' },
                          { count: 3, label: '3 Months (Save 10%)' },
                          { count: 6, label: '6 Months (Save 15%)' },
                          { count: 12, label: '1 Year (Save 20%)' },
                        ].map((preset) => {
                          const isPresetActive = selectedMonths.length === preset.count;
                          return (
                            <button
                              key={preset.count}
                              type="button"
                              onClick={() => {
                                const newMonths = AVAILABLE_MONTH_OPTIONS.slice(0, preset.count).map((m) => m.id);
                                setSelectedMonths(newMonths);
                              }}
                              style={{
                                background: isPresetActive ? '#10B981' : '#FFFFFF',
                                color: isPresetActive ? '#FFFFFF' : '#334155',
                                border: isPresetActive ? '1px solid #10B981' : '1px solid #CBD5E1',
                                borderRadius: 20,
                                padding: '5px 12px',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                              }}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* Selectable Months Grid */}
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
                          gap: 10,
                          marginBottom: 14,
                        }}
                      >
                        {AVAILABLE_MONTH_OPTIONS.map((m) => {
                          const isSelected = selectedMonths.includes(m.id);
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => handleToggleMonth(m.id)}
                              style={{
                                background: isSelected ? '#F0FDF4' : '#FFFFFF',
                                border: isSelected ? '2px solid #10B981' : '1px solid #E2E8F0',
                                borderRadius: 12,
                                padding: '10px 6px',
                                textAlign: 'center',
                                cursor: 'pointer',
                                position: 'relative',
                                transition: 'all 0.15s ease',
                                boxShadow: isSelected ? '0 2px 8px rgba(16, 185, 129, 0.15)' : 'none',
                              }}
                            >
                              {isSelected && (
                                <div style={{ position: 'absolute', top: 5, right: 5 }}>
                                  <CheckCircle2 size={13} color="#10B981" />
                                </div>
                              )}
                              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: isSelected ? '#059669' : '#0F172A' }}>
                                {m.label}
                              </div>
                              <div style={{ fontSize: '0.70rem', color: isSelected ? '#047857' : '#64748B', fontWeight: 600, marginTop: 2 }}>
                                ₹{monthlyBaseRate.toLocaleString('en-IN')}/mo
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Calculations Breakdown */}
                      <div
                        style={{
                          background: '#FFFFFF',
                          border: '1px solid #D1FAE5',
                          borderRadius: 12,
                          padding: '12px 16px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: 12,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F172A' }}>
                            <span>Selected: </span>
                            <span style={{ color: '#059669' }}>
                              {selectedMonthsLabels} ({monthsCount} {monthsCount === 1 ? 'Month' : 'Months'})
                            </span>
                          </div>
                          <div style={{ fontSize: '0.74rem', color: '#64748B', marginTop: 2 }}>
                            ₹{monthlyBaseRate.toLocaleString('en-IN')} × {monthsCount} {monthsCount === 1 ? 'Month' : 'Months'}
                            {monthlyDiscountAmount > 0 && (
                              <span style={{ color: '#059669', fontWeight: 700, marginLeft: 6 }}>
                                — Save ₹{monthlyDiscountAmount.toLocaleString('en-IN')} ({monthlyDiscountPercent}% Off)
                              </span>
                            )}
                          </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '0.70rem', color: '#64748B', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>
                            Pass Total
                          </span>
                          <span style={{ fontSize: '1.25rem', fontWeight: 900, color: '#059669' }}>
                            ₹{monthlyCalculatedTotal.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* STEP 2: SELECT DATE & PLAYING SLOT */}
                <div className="sports-console-step-card">
                  <div className="sports-console-step-header" style={{ justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="sports-step-num-circle">2</div>
                      <h3 className="sports-step-title">Select Date & Playing Slot</h3>
                    </div>
                    <div className="sports-date-preview-pill">
                      <Calendar size={13} color="#059669" />
                      <span>{selectedDate.dayNum} Nov 2026 • {selectedSlot}</span>
                    </div>
                  </div>

                  {/* Date Scroll Row */}
                  <div className="sports-exact-dates-row">
                    <button type="button" className="sports-date-nav-arrow" aria-label="Previous date">
                      <ChevronLeft size={16} />
                    </button>

                    <div className="sports-exact-dates-strip">
                      {PRESET_DATES.map((item) => {
                        const isSelected = selectedDate.dayNum === item.dayNum;
                        return (
                          <button
                            key={item.dayNum}
                            type="button"
                            className={`sports-exact-date-pill ${isSelected ? 'active' : ''}`}
                            onClick={() => setSelectedDate(item)}
                          >
                            <span className="date-name">{item.dayName}</span>
                            <span className="date-num">{item.dayNum}</span>
                          </button>
                        );
                      })}
                    </div>

                    <button type="button" className="sports-date-nav-arrow" aria-label="Next date">
                      <ChevronRight size={16} />
                    </button>
                  </div>

                  {/* Time Slots Matrix with Live Admin Booking Sync */}
                  <div className="sports-exact-slots-matrix">
                    {REFERENCE_TIME_SLOTS.map((slot) => {
                      const booked = isSlotBooked(slot);
                      const isSelected = selectedSlot === slot && !booked;

                      return (
                        <button
                          key={slot}
                          type="button"
                          className={`sports-exact-slot-btn ${booked ? 'booked' : isSelected ? 'selected' : ''}`}
                          onClick={() => {
                            if (!booked) setSelectedSlot(slot);
                          }}
                          disabled={booked}
                          title={booked ? 'This slot is booked by admin/system' : `Select ${slot}`}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                            <strong className="slot-time-text">{slot}</strong>
                            {isSelected && (
                              <div className="slot-check-icon-circle">
                                <Check size={11} color="#FFFFFF" strokeWidth={3} />
                              </div>
                            )}
                            {booked && (
                              <XCircle size={14} color="#EF4444" />
                            )}
                          </div>
                          <span className={`slot-state-text ${booked ? 'booked' : isSelected ? 'selected' : 'avail'}`}>
                            {booked ? 'Booked' : isSelected ? 'Selected' : 'Available'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* STEP 3: ATHLETE CONTACT */}
                <div className="sports-console-step-card">
                  <div className="sports-console-step-header">
                    <div className="sports-step-num-circle">3</div>
                    <h3 className="sports-step-title">Athlete Contact</h3>
                  </div>

                  <div className="sports-exact-contact-grid">
                    <div className="sports-input-wrap">
                      <User size={16} className="sports-input-icon" />
                      <input
                        type="text"
                        placeholder="Full Name"
                        value={athleteName}
                        onChange={(e) => setAthleteName(e.target.value)}
                        className="sports-exact-input"
                      />
                    </div>

                    <div className="sports-input-wrap">
                      <Phone size={16} className="sports-input-icon" />
                      <input
                        type="tel"
                        placeholder="Mobile Number"
                        value={athletePhone}
                        onChange={(e) => setAthletePhone(e.target.value)}
                        className="sports-exact-input"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* ========================================================
                  RIGHT COLUMN: BOOKING SUMMARY (EXACT REPLICA)
                  ======================================================== */}
              <div className="sports-exact-right-column">
                <div className="sports-summary-card">
                  {/* Summary Header */}
                  <h3 className="sports-summary-title">
                    ⚡ Booking Summary
                  </h3>

                  {/* Sport Thumbnail Card */}
                  <div className="sports-summary-thumb-card">
                    <img
                      src={getSportCardImage(selectedSportForCourt)}
                      alt={selectedSportForCourt.name}
                      className="sports-summary-thumb-img"
                    />
                    <div className="sports-summary-thumb-body">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <h4 className="sports-summary-arena-name">
                          TURF {selectedSportForCourt.name}
                        </h4>
                        <span className="sports-summary-rating">
                          <Star size={11} fill="#10B981" color="#10B981" /> 4.8
                        </span>
                      </div>
                      <span className="sports-summary-cert">
                        📍 BWF Certified Turf
                      </span>
                      <span className="sports-summary-indoor-pill">
                        Indoor Facility
                      </span>
                    </div>
                  </div>

                  {/* Summary Details Rows */}
                  <div className="sports-summary-meta-list">
                    <div className="summary-meta-row">
                      <span className="meta-row-label">📅 {passType === 'monthly' ? 'Pass Type' : 'Date'}</span>
                      <strong className="meta-row-val">
                        {passType === 'monthly' ? 'Monthly Pass (Unlimited)' : selectedDate.fullText}
                      </strong>
                    </div>

                    {passType === 'monthly' ? (
                      <>
                        <div className="summary-meta-row">
                          <span className="meta-row-label">🗓️ Months</span>
                          <strong className="meta-row-val" style={{ color: '#059669', maxWidth: '60%', textAlign: 'right' }}>
                            {selectedMonthsLabels} ({monthsCount} {monthsCount === 1 ? 'Mo' : 'Mos'})
                          </strong>
                        </div>
                        <div className="summary-meta-row">
                          <span className="meta-row-label">⏱ Duration</span>
                          <strong className="meta-row-val">{monthsCount} Months Unlimited Access</strong>
                        </div>
                        <div className="summary-meta-row">
                          <span className="meta-row-label">🕒 Hours</span>
                          <strong className="meta-row-val">All Operational Hours</strong>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="summary-meta-row">
                          <span className="meta-row-label">🕒 Time</span>
                          <strong className="meta-row-val">{selectedSlot} – {endTime}</strong>
                        </div>
                        <div className="summary-meta-row">
                          <span className="meta-row-label">⏱ Duration</span>
                          <strong className="meta-row-val">{selectedDuration.label}</strong>
                        </div>
                      </>
                    )}

                    <div className="summary-meta-row">
                      <span className="meta-row-label">🏟 Arena</span>
                      <strong className="meta-row-val">Arena 1</strong>
                    </div>

                    {passType === 'monthly' && (
                      <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8, padding: '10px 12px', marginTop: 6 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748B', marginBottom: 4 }}>
                          <span>Monthly Rate</span>
                          <span>₹{monthlyBaseRate.toLocaleString('en-IN')} × {monthsCount}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748B', marginBottom: monthlyDiscountAmount > 0 ? 4 : 0 }}>
                          <span>Subtotal</span>
                          <span>₹{monthlyGrossTotal.toLocaleString('en-IN')}</span>
                        </div>
                        {monthlyDiscountAmount > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#059669', fontWeight: 700 }}>
                            <span>Savings ({monthlyDiscountPercent}% Off)</span>
                            <span>-₹{monthlyDiscountAmount.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Total Payable Row */}
                  <div className="sports-summary-total-row">
                    <span className="total-label">Total Payable</span>
                    <span className="total-amount-val">₹{totalAmount.toLocaleString('en-IN')}</span>
                  </div>

                  {/* Confirm Button */}
                  <button
                    type="button"
                    className="sports-btn-confirm-pass"
                    onClick={handleConfirmBooking}
                  >
                    <span>💳 Confirm & Book Pass →</span>
                  </button>

                  {/* Footer Security Badge */}
                  <div className="sports-summary-security-line">
                    <ShieldCheck size={14} color="#64748B" />
                    <span>Instant Digital Pass • 100% Secure Payment</span>
                  </div>

                  {/* Success banner if booked */}
                  {confirmedBooking && (
                    <div className="sports-booking-success-box">
                      <CheckCircle2 size={18} color="#059669" />
                      <div>
                        <strong>Pass Confirmed!</strong>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem' }}>
                          Ref #{confirmedBooking.bookingId} • Active for {confirmedBooking.date}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default PamsCustomerSportsSection;
