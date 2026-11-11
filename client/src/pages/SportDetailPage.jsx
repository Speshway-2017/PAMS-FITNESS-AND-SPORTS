import React, { useState, useEffect, useMemo } from 'react';
import './SportDetailPage.css';
import {
  resolveArenaImage,
  DEFAULT_SPORTS_ARENAS,
  fetchCourtsForSport,
  updateCourtAvailabilityAPI,
} from '../services/sportsConfigService';
import { useCourts } from '../hooks/useSportsRealtime';
import api from '../lib/api';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  MapPin,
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
  Zap,
  Layers,
  Sparkles,
} from 'lucide-react';
import cricketImg from '../assets/cricket_action.jpg';
import badmintonImg from '../assets/badminton_smash_exact.jpg';
import court3dImg from '../assets/bento_sports_court.jpg';

const DURATION_OPTIONS = [
  { id: '1hr', hours: 1, label: '1 Hr', sub: 'Standard', multiplier: 1.0 },
  { id: '2hr', hours: 2, label: '2 Hrs', sub: 'Save 10%', multiplier: 1.8 },
  { id: '3hr', hours: 3, label: '3 Hrs', sub: 'Save 16%', multiplier: 2.52 },
  { id: '4hr', hours: 4, label: '4 Hrs', sub: 'Save 20%', multiplier: 3.2 },
  { id: 'fullday', hours: 8, label: 'Full Day', sub: 'Save 25%', multiplier: 6.0 },
];

const PRESET_DATES = [
  { dayName: 'TODAY', dayNum: 3, fullDate: 'Tue, 3 Nov 2026' },
  { dayName: 'TMRW', dayNum: 4, fullDate: 'Wed, 4 Nov 2026' },
  { dayName: 'THU', dayNum: 5, fullDate: 'Thu, 5 Nov 2026' },
  { dayName: 'FRI', dayNum: 6, fullDate: 'Fri, 6 Nov 2026' },
  { dayName: 'SAT', dayNum: 7, fullDate: 'Sat, 7 Nov 2026' },
  { dayName: 'SUN', dayNum: 8, fullDate: 'Sun, 8 Nov 2026' },
  { dayName: 'MON', dayNum: 9, fullDate: 'Mon, 9 Nov 2026' },
];

const REFERENCE_TIME_SLOTS = [
  '05:00 AM',
  '06:00 AM',
  '07:00 AM',
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
  '08:00 PM',
];

// 7 Days for individual court preview cards matching reference Image 3
const COURT_CARD_DATES = [
  { dayNum: 6, dayName: 'Thu', dateStr: 'Nov 6' },
  { dayNum: 7, dayName: 'Fri', dateStr: 'Nov 7' },
  { dayNum: 8, dayName: 'Sat', dateStr: 'Nov 8' },
  { dayNum: 9, dayName: 'Sun', dateStr: 'Nov 9' },
  { dayNum: 10, dayName: 'Mon', dateStr: 'Nov 10' },
  { dayNum: 11, dayName: 'Tue', dateStr: 'Nov 11' },
  { dayNum: 12, dayName: 'Wed', dateStr: 'Nov 12' },
];

// 11 Standard slots for court availability grid matching reference Image 3
const COURT_CARD_SLOTS = [
  '05:00 AM',
  '06:00 AM',
  '07:00 AM',
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
  '08:00 PM',
];

const SportDetailPage = ({
  arenaData,
  allArenas = [],
  onBackToSports,
  onSelectOtherArena,
  onProceedToLogin,
  onBookingSuccess,
  authenticatedUser,
}) => {
  // Current active arena
  const activeArena = useMemo(() => {
    return arenaData || (allArenas && allArenas[0]) || null;
  }, [arenaData, allArenas]);

  const sportName = activeArena?.sport || activeArena?.name?.replace(/^TURF\s+/i, '') || 'Sports Arena';
  const arenaTitle = activeArena?.name?.startsWith('TURF') ? activeArena.name : `TURF ${sportName}`;

  const isBadminton = sportName.toLowerCase().includes('badminton');
  const isCricket = sportName.toLowerCase().includes('cricket');

  // Exact specifications reflecting actual admin/arena data
  const surfaceType = isBadminton
    ? 'BWF Synthetic Cushion Floor'
    : (activeArena?.surface || (isCricket ? 'BWF Certified Synthetic Floor' : 'Synthetic Turf Pitch'));
  const timings = isBadminton ? '05:30 AM – 11:00 PM' : (activeArena?.timings || '05:00 AM – 11:00 PM');
  const capacity = isBadminton ? 16 : (activeArena?.capacity || (isCricket ? 18 : 22));
  const baseRate = isBadminton ? 500 : (Number(activeArena?.pricePerHour) || (isCricket ? 1400 : 500));

  // Live courts query from MongoDB via TanStack Query and Socket.IO
  const { data: serverCourts, isLoading: courtsLoading } = useCourts(sportName);

  // Fetch all available courts for this sport (ONLY courts explicitly created by admin)
  const availableCourts = useMemo(() => {
    if (Array.isArray(serverCourts)) {
      return serverCourts;
    }
    const local = fetchCourtsForSport(sportName);
    if (Array.isArray(local)) {
      return local;
    }
    return [];
  }, [serverCourts, sportName]);

  const courtsCount = availableCourts.length;

  // Selected court state (User must select a court first before the booking console opens)
  const [selectedCourt, setSelectedCourt] = useState(null);

  // Auto-reset selected court if court was deleted by admin or no courts available
  useEffect(() => {
    if (selectedCourt && availableCourts.length > 0) {
      const stillExists = availableCourts.some(
        (c) => (c.id || c._id || c.name) === (selectedCourt.id || selectedCourt._id || selectedCourt.name)
      );
      if (!stillExists) {
        setSelectedCourt(null);
      }
    } else if (availableCourts.length === 0 && selectedCourt) {
      setSelectedCourt(null);
    }
  }, [availableCourts, selectedCourt]);

  // Per-court preview selected date
  const [courtCardSelectedDate, setCourtCardSelectedDate] = useState({});

  // Pass type state: 'day' | 'monthly'
  const [passType, setPassType] = useState('day');

  // Selected duration
  const [selectedDuration, setSelectedDuration] = useState(DURATION_OPTIONS[0]);

  // Selected date (defaults to THU 5 matching reference image)
  const [selectedDate, setSelectedDate] = useState(PRESET_DATES[2]);

  // Active time slot selection (defaults to 08:00 AM matching reference image)
  const [selectedSlot, setSelectedSlot] = useState('08:00 AM');

  // Contact inputs
  const [userName, setUserName] = useState(() => authenticatedUser?.name || '');
  const [userPhone, setUserPhone] = useState(() => authenticatedUser?.phone || '');

  // Booking states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [confirmedBookingData, setConfirmedBookingData] = useState(null);

  // Live booked slots from admin dashboard & past bookings
  const [bookedCourtSlots, setBookedCourtSlots] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_booked_court_slots');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {};
  });

  // Real-time synchronization with Sports Admin Dashboard
  useEffect(() => {
    const handleSync = () => {
      try {
        const savedSlots = localStorage.getItem('pams_booked_court_slots');
        if (savedSlots) setBookedCourtSlots(JSON.parse(savedSlots));
      } catch (e) {}
    };

    window.addEventListener('pams:slot_booking_updated', handleSync);
    window.addEventListener('pams:sports_data_updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('pams:slot_booking_updated', handleSync);
      window.removeEventListener('pams:sports_data_updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  // Sync state if active arena changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSelectedCourt(null);
  }, [activeArena]);

  // Pricing calculations
  const dayPassTotal = Math.round(baseRate * selectedDuration.multiplier);
  const monthlyTotal = Number(activeArena?.monthlyPrice) || (isCricket ? 4500 : 3500);
  const finalAmount = passType === 'day' ? dayPassTotal : monthlyTotal;

  // Check if slot was booked by admin or another customer
  const isSlotBooked = (slot, courtParam = null, dayNumParam = null) => {
    if (!slot) return false;
    const sLower = sportName.toLowerCase().trim();
    const dateNum = dayNumParam !== null && dayNumParam !== undefined ? dayNumParam : selectedDate.dayNum;
    const dateStr = selectedDate?.fullDate || `day_${dateNum}`;
    const targetCourt = courtParam || selectedCourt;
    const courtId = targetCourt?.id || targetCourt?._id || '';
    const arenaId = activeArena?.id || activeArena?._id || '';

    // 1. Check MongoDB court slotAvailability map if present
    if (targetCourt?.slotAvailability && typeof targetCourt.slotAvailability === 'object') {
      const avail = targetCourt.slotAvailability;
      const keyFull = `${dateStr}_${slot}`;
      const keyDay = `day_${dateNum}_${slot}`;
      const keyNum = `${dateNum}_${slot}`;
      if (avail[keyFull] === 'booked' || avail[keyFull] === 'unavailable' || avail[keyFull] === true) return true;
      if (avail[keyDay] === 'booked' || avail[keyDay] === 'unavailable' || avail[keyDay] === true) return true;
      if (avail[keyNum] === 'booked' || avail[keyNum] === 'unavailable' || avail[keyNum] === true) return true;
      if (avail[slot] === 'booked' || avail[slot] === 'unavailable') return true;
    }

    if (courtId && bookedCourtSlots[`${courtId}_${dateNum}_${slot}`]) return true;
    if (courtId && bookedCourtSlots[`${courtId}_${dateStr}_${slot}`]) return true;
    if (arenaId && bookedCourtSlots[`${arenaId}_${dateNum}_${slot}`]) return true;
    if (bookedCourtSlots[`${sLower}_${dateNum}_${slot}`]) return true;
    if (bookedCourtSlots[`turf_${sLower}_${dateNum}_${slot}`]) return true;

    for (const [k, val] of Object.entries(bookedCourtSlots)) {
      if (val && k.includes(slot) && (k.includes(`_${dateNum}_`) || k.includes(`_${dateStr}_`))) {
        const kLower = k.toLowerCase();
        if (
          (courtId && kLower.includes(courtId.toLowerCase())) ||
          kLower.includes(sLower) ||
          (arenaId && kLower.includes(arenaId.toLowerCase()))
        ) {
          return true;
        }
      }
    }
    return false;
  };

  // Compute end time based on selected duration
  const getEndTime = (startSlot, hours) => {
    try {
      const parts = startSlot.split(' ');
      const timeParts = parts[0].split(':');
      let hour = parseInt(timeParts[0], 10);
      const min = timeParts[1] || '00';
      let ampm = parts[1] || 'AM';

      if (ampm === 'PM' && hour !== 12) hour += 12;
      if (ampm === 'AM' && hour === 12) hour = 0;

      hour = (hour + hours) % 24;
      const endAmpm = hour >= 12 ? 'PM' : 'AM';
      let endHour = hour % 12;
      if (endHour === 0) endHour = 12;

      return `${String(endHour).padStart(2, '0')}:${min} ${endAmpm}`;
    } catch (e) {
      return startSlot;
    }
  };

  const endTime = getEndTime(selectedSlot, selectedDuration.hours);

  // Helper to resolve hero image
  const heroImage = useMemo(() => {
    if (isCricket) return cricketImg;
    if (isBadminton) return badmintonImg;
    return resolveArenaImage(activeArena) || court3dImg;
  }, [isCricket, isBadminton, activeArena]);

  // Handle court card selection
  const handleSelectCourt = (court) => {
    setSelectedCourt(court);
    setTimeout(() => {
      const el = document.getElementById('booking-console-anchor');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
  };

  // Handle booking submission
  const handleProceedBooking = async (e) => {
    if (e) e.preventDefault();

    if (!selectedCourt) {
      alert('Please select an available court first!');
      return;
    }

    if (isSlotBooked(selectedSlot)) {
      alert(`Slot "${selectedSlot}" is already booked! Please choose another available time slot.`);
      return;
    }

    const bookingId = `PAMS-SPT-${Math.floor(100000 + Math.random() * 900000)}`;
    const dateNum = selectedDate.dayNum;
    const sLower = sportName.toLowerCase();
    const courtId = selectedCourt?.id || selectedCourt?._id || activeArena?.id || `sp-${sLower}`;
    const targetCourtId = selectedCourt?._id || selectedCourt?.id || courtId;
    const courtName = selectedCourt?.name || arenaTitle;
    const cleanSlot = selectedSlot.trim();

    // Mark slot as booked in localStorage and state under all canonical keys
    const updatedBooked = {
      ...bookedCourtSlots,
      [`${courtId}_${dateNum}_${cleanSlot}`]: true,
      [`${targetCourtId}_${dateNum}_${cleanSlot}`]: true,
      [`${courtName}_${dateNum}_${cleanSlot}`]: true,
      [`${courtId}_Nov ${dateNum}_${cleanSlot}`]: true,
      [`${targetCourtId}_Nov ${dateNum}_${cleanSlot}`]: true,
      [`${courtName}_Nov ${dateNum}_${cleanSlot}`]: true,
      [`${courtName}_${selectedDate.fullDate}_${cleanSlot}`]: true,
      [`${targetCourtId}_${selectedDate.fullDate}_${cleanSlot}`]: true,
      [`${sLower}_${dateNum}_${cleanSlot}`]: true,
      [`turf_${sLower}_${dateNum}_${cleanSlot}`]: true,
    };
    setBookedCourtSlots(updatedBooked);
    try {
      localStorage.setItem('pams_booked_court_slots', JSON.stringify(updatedBooked));
    } catch (err) {}

    // Persist court availability to MongoDB via backend API
    if (targetCourtId) {
      try {
        await updateCourtAvailabilityAPI(targetCourtId, {
          dateStr: selectedDate.fullDate || `Nov ${dateNum}`,
          slot: cleanSlot,
          status: 'booked',
        });
      } catch (e) {
        console.warn('Court availability backend sync warning:', e);
      }
    }

    // Dispatch real-time synchronization events to sports admin dashboard
    window.dispatchEvent(
      new CustomEvent('pams:slot_booking_updated', {
        detail: {
          courtId: targetCourtId,
          courtName,
          sportName,
          dateNum,
          dateStr: selectedDate.fullDate,
          slot: cleanSlot,
          booked: true,
        },
      })
    );
    window.dispatchEvent(new Event('pams:sports_data_updated'));

    const bookingPayload = {
      bookingId,
      bookingType: passType === 'day' ? 'sports-slot' : 'membership',
      passType: passType,
      arenaId: courtId,
      arenaName: courtName,
      sport: sportName,
      title: `${courtName} Pass (${selectedDuration.label})`,
      selectedSlot: selectedSlot,
      timeSlot: `${selectedSlot} – ${endTime}`,
      date: selectedDate.fullDate,
      duration: selectedDuration.label,
      durationHours: selectedDuration.hours,
      amount: finalAmount,
      price: finalAmount,
      userName: userName || authenticatedUser?.name || 'Guest Athlete',
      userPhone: userPhone || authenticatedUser?.phone || '+91 98765 43210',
      image: heroImage,
      surface: selectedCourt?.surface || surfaceType,
      badge: 'BWF Certified',
      status: 'Confirmed',
    };

    // If login is required and user not signed in
    if (!authenticatedUser && onProceedToLogin) {
      onProceedToLogin(bookingPayload);
      return;
    }

    setIsSubmitting(true);

    try {
      try {
        await api.post('/api/admin/bookings', {
          customerName: bookingPayload.userName,
          customerPhone: bookingPayload.userPhone,
          serviceName: bookingPayload.arenaName,
          category: 'sports',
          timeSlot: bookingPayload.timeSlot,
          bookingDate: selectedDate.fullDate,
          amount: bookingPayload.amount,
          passType: bookingPayload.passType,
          status: 'Confirmed',
        });
      } catch (apiErr) {}

      // Persist to user sports bookings
      try {
        const existingBookings = JSON.parse(localStorage.getItem('pams_user_sports_bookings') || '[]');
        localStorage.setItem(
          'pams_user_sports_bookings',
          JSON.stringify([bookingPayload, ...existingBookings])
        );
      } catch (e) {}

      if (onBookingSuccess) {
        onBookingSuccess(bookingPayload);
      }

      setConfirmedBookingData(bookingPayload);
      setShowSuccessModal(true);
    } catch (err) {
      console.error('Error confirming booking:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!activeArena) {
    return (
      <div className="sport-detail-page-root">
        <nav className="sport-detail-nav-bar" aria-label="Breadcrumb Navigation">
          <div className="sport-detail-container">
            <div className="sport-detail-nav-row">
              <button
                type="button"
                className="btn-detail-back"
                onClick={onBackToSports}
                aria-label="Back to Sports Arenas"
              >
                <ArrowLeft size={16} />
                <span>Back to Sports Arenas</span>
              </button>
            </div>
          </div>
        </nav>
        <main className="sport-detail-container" style={{ padding: '80px 24px', textAlign: 'center' }}>
          <Trophy size={48} color="#94A3B8" style={{ marginBottom: 16 }} />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0F172A', margin: '0 0 8px 0' }}>
            No Sport Selected
          </h2>
          <p style={{ color: '#64748B', marginBottom: 24, fontSize: '0.9rem' }}>
            There are currently no active sports published. Please select an active sport from the catalog.
          </p>
          <button type="button" className="btn-detail-back" onClick={onBackToSports}>
            <ArrowLeft size={16} /> <span>Back to Sports Arenas</span>
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="sport-detail-page-root">
      {/* Top Navigation Bar with Back Button */}
      <nav className="sport-detail-nav-bar" aria-label="Breadcrumb Navigation">
        <div className="sport-detail-container">
          <div className="sport-detail-nav-row">
            <button
              type="button"
              className="btn-detail-back"
              onClick={onBackToSports}
              aria-label="Back to Sports Arenas"
            >
              <ArrowLeft size={16} />
              <span>Back to Sports Arenas</span>
            </button>

            <div className="sport-detail-breadcrumb">
              <span>Home</span>
              <span className="bc-sep">/</span>
              <span>Sports Arenas</span>
              <span className="bc-sep">/</span>
              <span className="bc-active">{arenaTitle}</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="sport-detail-container">
        {/* ============================================================
            TOP HERO BANNER
            ============================================================ */}
        <div
          className="sports-ref-hero-banner"
          style={{
            background: 'linear-gradient(135deg, #071E18 0%, #061814 60%, #030D0B 100%)',
            borderRadius: 20,
            padding: '28px 36px',
            color: '#FFFFFF',
            marginTop: 24,
            marginBottom: 32,
            border: '1px solid rgba(16, 185, 129, 0.25)',
            boxShadow: '0 20px 45px rgba(0, 0, 0, 0.2)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 24,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Subtle Ambient Glow */}
          <div
            style={{
              position: 'absolute',
              top: '-40%',
              right: '25%',
              width: 320,
              height: 320,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(16, 185, 129, 0.18) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          {/* Left Content */}
          <div style={{ flex: 1, zIndex: 2 }}>
            {/* Top Badges */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span
                style={{
                  background: 'rgba(255, 255, 255, 0.12)',
                  backdropFilter: 'blur(8px)',
                  color: '#FFFFFF',
                  padding: '4px 12px',
                  borderRadius: 20,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                }}
              >
                <span>{isCricket ? '🏏' : '⚔'}</span>
                <span>{sportName}</span>
              </span>

              <span
                style={{
                  background: 'rgba(255, 255, 255, 0.12)',
                  backdropFilter: 'blur(8px)',
                  color: '#FFFFFF',
                  padding: '4px 12px',
                  borderRadius: 20,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                }}
              >
                <MapPin size={12} color="#10B981" />
                <span>BWF Certified</span>
              </span>
            </div>

            {/* Title */}
            <h1
              style={{
                fontSize: '2.4rem',
                fontWeight: 900,
                letterSpacing: '-0.5px',
                margin: '0 0 10px 0',
                color: '#FFFFFF',
              }}
            >
              {arenaTitle}
            </h1>

            {/* Description */}
            <p
              style={{
                fontSize: '0.90rem',
                color: '#CBD5E1',
                margin: '0 0 20px 0',
                maxWidth: 620,
                lineHeight: 1.5,
              }}
            >
              {isBadminton
                ? 'BWF-certified indoor courts with synthetic cushion flooring, anti-glare illumination, and locker access.'
                : 'Tournament grade sports facility with LED lighting and locker access.'}
            </p>

            {/* 4 Specs Badges */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  padding: '6px 14px',
                  borderRadius: 8,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#E2E8F0',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <Trophy size={14} color="#10B981" />
                <span>{courtsCount} Dedicated {courtsCount === 1 ? 'Court' : 'Courts'}</span>
              </span>

              <span
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  padding: '6px 14px',
                  borderRadius: 8,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#E2E8F0',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <span>⚡</span>
                <span>{surfaceType}</span>
              </span>

              <span
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  padding: '6px 14px',
                  borderRadius: 8,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#E2E8F0',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <Clock size={14} color="#10B981" />
                <span>{timings}</span>
              </span>

              <span
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  padding: '6px 14px',
                  borderRadius: 8,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#E2E8F0',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <Users size={14} color="#10B981" />
                <span>Up to {capacity} Players</span>
              </span>
            </div>
          </div>

          {/* Right Content: Price Badge & Athlete Action Image */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: 14,
              zIndex: 2,
            }}
          >
            {/* Price Pill */}
            <div
              style={{
                background: '#FFFFFF',
                color: '#0F172A',
                padding: '6px 18px',
                borderRadius: 9999,
                fontWeight: 800,
                fontSize: '0.92rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 4px 14px rgba(0, 0, 0, 0.15)',
              }}
            >
              <Clock size={14} color="#64748B" />
              <span>₹{baseRate}/hr</span>
            </div>

            {/* Athlete Action Photo Thumbnail */}
            <div
              style={{
                width: 260,
                height: 125,
                borderRadius: 12,
                overflow: 'hidden',
                boxShadow: '0 8px 20px rgba(0, 0, 0, 0.35)',
                border: '2px solid rgba(255, 255, 255, 0.2)',
              }}
            >
              <img
                src={heroImage}
                alt={arenaTitle}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>

        {/* ============================================================
            AVAILABLE COURTS SELECTION SECTION
            First choose the court -> After selection, booking opens below
            ============================================================ */}
        <section className="sport-courts-selection-block" style={{ marginBottom: 36 }}>
          <div style={{ marginBottom: 20 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#ECFDF5',
                color: '#059669',
                padding: '4px 12px',
                borderRadius: 20,
                fontSize: '0.78rem',
                fontWeight: 800,
                letterSpacing: '0.4px',
                marginBottom: 8,
              }}
            >
              <span>⚡ STEP 1</span>
              <span>•</span>
              <span>SELECT YOUR COURT</span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0F172A', margin: '0 0 6px 0' }}>
              Available Courts ({availableCourts.length} {availableCourts.length === 1 ? 'Facility' : 'Facilities'})
            </h2>
            <p style={{ fontSize: '0.88rem', color: '#64748B', margin: 0 }}>
              {availableCourts.length > 0
                ? 'Choose a court below to check real-time availability and open the booking console.'
                : 'No courts have been added by the admin for this sport yet.'}
            </p>
          </div>

          {/* Cards List of Available Courts */}
          {availableCourts.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '44px 24px',
                background: '#FFFFFF',
                borderRadius: 16,
                border: '1px dashed #CBD5E1',
              }}
            >
              <Trophy size={36} color="#94A3B8" style={{ marginBottom: 12 }} />
              <h3 style={{ margin: '0 0 6px 0', color: '#0F172A', fontSize: '1.2rem', fontWeight: 800 }}>
                No Courts Added Yet
              </h3>
              <p style={{ margin: '0 0 18px 0', color: '#64748B', fontSize: '0.88rem' }}>
                There are currently no courts created under {sportName}. The sports administrator hasn't added courts for this sport yet.
              </p>
              <button
                type="button"
                className="btn-detail-back"
                onClick={onBackToSports}
              >
                <ArrowLeft size={16} /> <span>Back to Sports Arenas</span>
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {availableCourts.map((court) => {
                const courtId = court.id || court._id || court.name;
                const isSelected = selectedCourt?.id === courtId || selectedCourt?.name === court.name;
                const activeDayNum = courtCardSelectedDate[courtId] || 6;
                const courtImg = isBadminton ? badmintonImg : isCricket ? cricketImg : court3dImg;

                return (
                  <div
                    key={courtId}
                    className={`sport-court-ref-card ${isSelected ? 'is-selected-court' : ''}`}
                    style={{
                      background: isSelected ? '#F0FDF4' : '#FFFFFF',
                      border: isSelected ? '2px solid #10B981' : '1px solid #E2E8F0',
                      borderRadius: 16,
                      padding: '20px 24px',
                      display: 'grid',
                      gridTemplateColumns: '1.05fr 1.15fr',
                      gap: 24,
                      boxShadow: isSelected
                        ? '0 10px 30px rgba(16, 185, 129, 0.12)'
                        : '0 2px 10px rgba(15, 23, 42, 0.03)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {/* Left Side: Court Image & Specifications (Exact Match Image 3) */}
                    <div style={{ display: 'flex', gap: 18 }}>
                      {/* Court Thumbnail Image with Active badge */}
                      <div
                        style={{
                          position: 'relative',
                          width: 140,
                          height: 110,
                          borderRadius: 12,
                          overflow: 'hidden',
                          flexShrink: 0,
                          background: '#0F172A',
                        }}
                      >
                        <img
                          src={courtImg}
                          alt={court.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            top: 8,
                            left: 8,
                            background: 'rgba(15, 23, 42, 0.85)',
                            color: '#FFFFFF',
                            padding: '2px 8px',
                            borderRadius: 20,
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <span
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              background: '#10B981',
                              display: 'inline-block',
                            }}
                          />
                          <span>Active</span>
                        </div>
                      </div>

                      {/* Details */}
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          {/* Title and Sport Pill */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                            <h3 style={{ margin: 0, fontSize: '1.18rem', fontWeight: 800, color: '#0F172A' }}>
                              {court.name}
                            </h3>
                            <span
                              style={{
                                background: '#FEF3C7',
                                color: '#B45309',
                                padding: '2px 8px',
                                borderRadius: 12,
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                              }}
                            >
                              <span>{isCricket ? '🏏' : '🏸'}</span>
                              <span>{sportName}</span>
                            </span>
                          </div>

                          {/* Location */}
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: '0.76rem',
                              color: '#64748B',
                              marginBottom: 8,
                            }}
                          >
                            <MapPin size={12} color="#64748B" />
                            <span>{court.location || 'Main Campus'}</span>
                          </div>

                          {/* Specs Row */}
                          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 8 }}>
                            <div>
                              <div style={{ fontSize: '0.64rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                                Capacity
                              </div>
                              <div style={{ fontSize: '0.78rem', color: '#1E293B', fontWeight: 700 }}>
                                Up to {court.capacity || (isBadminton ? 4 : 22)} Players
                              </div>
                            </div>

                            <div>
                              <div style={{ fontSize: '0.64rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                                Surface Type
                              </div>
                              <div style={{ fontSize: '0.78rem', color: '#1E293B', fontWeight: 700 }}>
                                {court.surface || surfaceType}
                              </div>
                            </div>

                            <div>
                              <div style={{ fontSize: '0.64rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                                Court Type
                              </div>
                              <div style={{ fontSize: '0.78rem', color: '#1E293B', fontWeight: 700 }}>
                                {court.courtType || (isBadminton ? 'Indoor' : 'Outdoor')}
                              </div>
                            </div>
                          </div>

                          {/* Description */}
                          <p style={{ margin: '0 0 10px 0', fontSize: '0.76rem', color: '#64748B', lineHeight: 1.4 }}>
                            {court.description || `Professional tournament-grade ${sportName} court equipped for live match play.`}
                          </p>
                        </div>

                        {/* Action Button: Select Court */}
                        <button
                          type="button"
                          onClick={() => handleSelectCourt(court)}
                          style={{
                            background: isSelected ? '#10B981' : '#0F172A',
                            color: '#FFFFFF',
                            border: 'none',
                            padding: '8px 18px',
                            borderRadius: 8,
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            alignSelf: 'flex-start',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {isSelected ? (
                            <>
                              <Check size={14} />
                              <span>Court Selected</span>
                            </>
                          ) : (
                            <>
                              <span>Select Court</span>
                              <span>→</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Right Side: Quick Availability Matrix (Exact Match Image 3) */}
                    <div style={{ borderLeft: '1px solid #E2E8F0', paddingLeft: 22 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem', fontWeight: 800, color: '#0F172A' }}>
                          <Calendar size={14} color="#10B981" />
                          <span>Availability</span>
                        </div>
                        <span style={{ fontSize: '0.76rem', color: '#059669', fontWeight: 700 }}>
                          Live Slots
                        </span>
                      </div>

                      {/* Date Pills Row (Thu Nov 6 ... Wed Nov 12) */}
                      <div style={{ display: 'flex', gap: 6, marginBottom: 12, overflowX: 'auto', paddingBottom: 4 }}>
                        {COURT_CARD_DATES.map((d) => {
                          const isDateActive = activeDayNum === d.dayNum;
                          return (
                            <button
                              key={d.dayNum}
                              type="button"
                              onClick={() =>
                                setCourtCardSelectedDate((prev) => ({
                                  ...prev,
                                  [courtId]: d.dayNum,
                                }))
                              }
                              style={{
                                background: isDateActive ? '#10B981' : '#F8FAFC',
                                color: isDateActive ? '#FFFFFF' : '#475569',
                                border: isDateActive ? '1px solid #10B981' : '1px solid #E2E8F0',
                                borderRadius: 8,
                                padding: '5px 10px',
                                fontSize: '0.74rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                lineHeight: 1.15,
                                minWidth: 46,
                              }}
                            >
                              <span>{d.dayName}</span>
                              <span>{d.dateStr}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Time Slots Matrix (2 rows of 5) */}
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(5, 1fr)',
                          gap: 6,
                          marginBottom: 10,
                        }}
                      >
                        {COURT_CARD_SLOTS.map((slot) => {
                          const booked = isSlotBooked(slot, court, activeDayNum);
                          const isPreviewActive = !booked && slot === '06:00 PM' && activeDayNum === 6;

                          return (
                            <div
                              key={slot}
                              style={{
                                background: booked ? '#EF4444' : isPreviewActive ? '#10B981' : '#FFFFFF',
                                color: booked || isPreviewActive ? '#FFFFFF' : '#0F172A',
                                border: booked ? '1px solid #EF4444' : isPreviewActive ? '1px solid #10B981' : '1px solid #CBD5E1',
                                borderRadius: 6,
                                padding: '6px 2px',
                                fontSize: '0.70rem',
                                fontWeight: 700,
                                textAlign: 'center',
                                userSelect: 'none',
                              }}
                              title={booked ? `${slot} is Booked` : `${slot} is Available`}
                            >
                              {slot}
                            </div>
                          );
                        })}
                      </div>

                      {/* Legend Row */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: '0.72rem', color: '#64748B' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981', display: 'inline-block' }} />
                          <span>Available</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#94A3B8', display: 'inline-block' }} />
                          <span>Booked</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#EF4444', display: 'inline-block' }} />
                          <span>Unavailable</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ============================================================
            COURT-GATED BOOKING CONSOLE
            Revealed only when customer selects a court above!
            ============================================================ */}
        {availableCourts.length > 0 && (!selectedCourt ? (
          /* Guidance Callout when Court is Not Yet Selected */
          <div
            style={{
              background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
              border: '2px dashed #94A3B8',
              borderRadius: 18,
              padding: '42px 24px',
              textAlign: 'center',
              margin: '20px 0 40px 0',
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                background: '#E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 14px auto',
              }}
            >
              <Trophy size={26} color="#0F172A" />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', margin: '0 0 6px 0' }}>
              Please Select a Court Above
            </h3>
            <p style={{ fontSize: '0.90rem', color: '#64748B', maxWidth: 460, margin: '0 auto' }}>
              Click <strong>"Select Court →"</strong> on any available court above to choose playing slots, passes, and complete your reservation.
            </p>
          </div>
        ) : (
          /* Active Booking Split Grid for Selected Court */
          <div id="booking-console-anchor">
            {/* Active Court Banner with Change Court Option */}
            <div
              style={{
                background: 'linear-gradient(135deg, #064E3B 0%, #065F46 100%)',
                color: '#FFFFFF',
                borderRadius: 14,
                padding: '16px 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 24,
                boxShadow: '0 8px 24px rgba(6, 78, 59, 0.22)',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CheckCircle2 size={24} color="#34D399" />
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#A7F3D0', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                    STEP 2 • BOOKING PASS FOR SELECTED COURT
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 900 }}>
                    {selectedCourt.name}{' '}
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#D1FAE5' }}>
                      ({selectedCourt.courtType || (isBadminton ? 'Indoor' : 'Outdoor')} • {selectedCourt.surface || surfaceType})
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedCourt(null);
                  window.scrollTo({ top: 320, behavior: 'smooth' });
                }}
                style={{
                  background: 'rgba(255, 255, 255, 0.15)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: '#FFFFFF',
                  padding: '8px 16px',
                  borderRadius: 8,
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>⇄ Change Court</span>
              </button>
            </div>

            {/* 2-COLUMN BOOKING SPLIT */}
            <div className="sport-detail-main-grid" style={{ marginTop: 0 }}>
              {/* LEFT COLUMN: STEP 1, STEP 2, STEP 3 */}
              <div className="sport-detail-left-col">
                <div className="sport-booking-console-card">
                  {/* STEP 1: CHOOSE PASS & DURATION */}
                  <div className="console-section">
                    <div className="console-section-header">
                      <div className="console-step-num">1</div>
                      <span className="console-step-title">Choose Pass & Duration</span>
                    </div>

                    {/* 2 Big Pass Toggle Cards */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 14,
                        marginBottom: 16,
                      }}
                    >
                      {/* Day Pass Card */}
                      <div
                        onClick={() => setPassType('day')}
                        style={{
                          border: passType === 'day' ? '2px solid #10B981' : '1px solid #E2E8F0',
                          background: passType === 'day' ? '#F0FDF4' : '#FFFFFF',
                          borderRadius: 14,
                          padding: '16px 20px',
                          cursor: 'pointer',
                          position: 'relative',
                          transition: 'all 0.18s ease',
                        }}
                      >
                        {passType === 'day' && (
                          <div style={{ position: 'absolute', top: 12, right: 12 }}>
                            <CheckCircle2 size={18} color="#10B981" />
                          </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                          <span style={{ color: '#F59E0B', fontSize: '1.1rem' }}>⚡</span>
                          <span style={{ fontWeight: 800, fontSize: '1.02rem', color: '#0F172A' }}>Day Pass</span>
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#059669', fontWeight: 600 }}>
                          Single Session (From 7:00 AM)
                        </div>
                      </div>

                      {/* Monthly Pass Card */}
                      <div
                        onClick={() => setPassType('monthly')}
                        style={{
                          border: passType === 'monthly' ? '2px solid #10B981' : '1px solid #E2E8F0',
                          background: passType === 'monthly' ? '#F0FDF4' : '#FFFFFF',
                          borderRadius: 14,
                          padding: '16px 20px',
                          cursor: 'pointer',
                          position: 'relative',
                          transition: 'all 0.18s ease',
                        }}
                      >
                        {passType === 'monthly' && (
                          <div style={{ position: 'absolute', top: 12, right: 12 }}>
                            <CheckCircle2 size={18} color="#10B981" />
                          </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                          <span style={{ fontSize: '1.1rem' }}>📅</span>
                          <span style={{ fontWeight: 800, fontSize: '1.02rem', color: '#0F172A' }}>Monthly Pass</span>
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>
                          Unlimited Access (Best Value)
                        </div>
                      </div>
                    </div>

                    {/* 5 Duration Tabs Row */}
                    {passType === 'day' && (
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(5, 1fr)',
                          gap: 10,
                        }}
                      >
                        {DURATION_OPTIONS.map((dur) => {
                          const isSel = selectedDuration.id === dur.id;
                          return (
                            <button
                              key={dur.id}
                              type="button"
                              onClick={() => setSelectedDuration(dur)}
                              style={{
                                background: isSel ? '#F0FDF4' : '#FFFFFF',
                                border: isSel ? '2px solid #10B981' : '1px solid #E2E8F0',
                                borderRadius: 10,
                                padding: '10px 6px',
                                textAlign: 'center',
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                              }}
                            >
                              <div style={{ fontWeight: 800, fontSize: '0.90rem', color: isSel ? '#059669' : '#0F172A' }}>
                                {dur.label}
                              </div>
                              <div style={{ fontSize: '0.70rem', color: isSel ? '#059669' : '#64748B', fontWeight: 600 }}>
                                {dur.sub}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* STEP 2: SELECT DATE & PLAYING SLOT */}
                  <div className="console-section">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <div className="console-section-header" style={{ marginBottom: 0 }}>
                        <div className="console-step-num">2</div>
                        <span className="console-step-title">Select Date & Playing Slot</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.80rem', color: '#059669', fontWeight: 700 }}>
                        <Calendar size={14} color="#059669" />
                        <span>{selectedDate.fullDate} • {selectedSlot}</span>
                      </div>
                    </div>

                    {/* Horizontal Date Selector (TODAY 3 ... MON 9) */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 16,
                      }}
                    >
                      <button
                        type="button"
                        style={{
                          background: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          borderRadius: 8,
                          width: 32,
                          height: 52,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <ChevronLeft size={16} />
                      </button>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(7, 1fr)',
                          gap: 8,
                          flex: 1,
                        }}
                      >
                        {PRESET_DATES.map((pd) => {
                          const isSel = selectedDate.dayNum === pd.dayNum;
                          return (
                            <button
                              key={pd.dayNum}
                              type="button"
                              onClick={() => setSelectedDate(pd)}
                              style={{
                                background: isSel ? '#10B981' : '#FFFFFF',
                                color: isSel ? '#FFFFFF' : '#0F172A',
                                border: isSel ? '1px solid #10B981' : '1px solid #E2E8F0',
                                borderRadius: 10,
                                padding: '8px 4px',
                                textAlign: 'center',
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                              }}
                            >
                              <div style={{ fontSize: '0.66rem', fontWeight: 700, opacity: isSel ? 0.9 : 0.6 }}>
                                {pd.dayName}
                              </div>
                              <div style={{ fontSize: '1.1rem', fontWeight: 900 }}>
                                {pd.dayNum}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        style={{
                          background: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          borderRadius: 8,
                          width: 32,
                          height: 52,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>

                    {/* Playing Slots Grid (8 Slots in 2 Rows of 4) */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: 12,
                      }}
                    >
                      {REFERENCE_TIME_SLOTS.map((slot) => {
                        const booked = isSlotBooked(slot);
                        const isSelected = !booked && selectedSlot === slot;

                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={booked}
                            onClick={() => !booked && setSelectedSlot(slot)}
                            style={{
                              background: booked ? '#FEF2F2' : isSelected ? '#F0FDF4' : '#FFFFFF',
                              border: booked ? '1px solid #FECACA' : isSelected ? '2px solid #10B981' : '1px solid #E2E8F0',
                              borderRadius: 10,
                              padding: '12px 8px',
                              textAlign: 'center',
                              cursor: booked ? 'not-allowed' : 'pointer',
                              position: 'relative',
                              transition: 'all 0.15s ease',
                              opacity: booked ? 0.7 : 1,
                            }}
                          >
                            <div
                              style={{
                                fontSize: '0.88rem',
                                fontWeight: 800,
                                color: booked ? '#991B1B' : isSelected ? '#059669' : '#0F172A',
                              }}
                            >
                              {slot}
                            </div>
                            <div
                              style={{
                                fontSize: '0.70rem',
                                fontWeight: 700,
                                marginTop: 4,
                                color: booked ? '#DC2626' : isSelected ? '#059669' : '#64748B',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 4,
                              }}
                            >
                              {booked ? (
                                <>
                                  <XCircle size={12} color="#DC2626" />
                                  <span>Booked</span>
                                </>
                              ) : isSelected ? (
                                <>
                                  <CheckCircle2 size={12} color="#10B981" />
                                  <span>Selected</span>
                                </>
                              ) : (
                                <span>Available</span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* STEP 3: ATHLETE CONTACT */}
                  <div className="console-section">
                    <div className="console-section-header">
                      <div className="console-step-num">3</div>
                      <span className="console-step-title">Athlete Contact</span>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 14,
                      }}
                    >
                      <div style={{ position: 'relative' }}>
                        <div
                          style={{
                            position: 'absolute',
                            left: 12,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: '#94A3B8',
                            pointerEvents: 'none',
                          }}
                        >
                          <User size={16} />
                        </div>
                        <input
                          type="text"
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          placeholder="Full Name"
                          style={{
                            width: '100%',
                            padding: '12px 14px 12px 38px',
                            borderRadius: 10,
                            border: '1px solid #CBD5E1',
                            fontSize: '0.86rem',
                            boxSizing: 'border-box',
                            color: '#0F172A',
                          }}
                        />
                      </div>

                      <div style={{ position: 'relative' }}>
                        <div
                          style={{
                            position: 'absolute',
                            left: 12,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: '#94A3B8',
                            pointerEvents: 'none',
                          }}
                        >
                          <Phone size={16} />
                        </div>
                        <input
                          type="tel"
                          value={userPhone}
                          onChange={(e) => setUserPhone(e.target.value)}
                          placeholder="Mobile Number"
                          style={{
                            width: '100%',
                            padding: '12px 14px 12px 38px',
                            borderRadius: 10,
                            border: '1px solid #CBD5E1',
                            fontSize: '0.86rem',
                            boxSizing: 'border-box',
                            color: '#0F172A',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: BOOKING SUMMARY CARD */}
              <div className="sport-detail-right-col">
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 16,
                    border: '1px solid #E2E8F0',
                    padding: '24px',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.05)',
                    position: 'sticky',
                    top: 80,
                  }}
                >
                  {/* Header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                    <span style={{ color: '#10B981', fontSize: '1.2rem' }}>⚡</span>
                    <h2 style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0F172A', margin: 0 }}>
                      Booking Summary
                    </h2>
                  </div>

                  {/* Court Media Card */}
                  <div
                    style={{
                      border: '1px solid #E2E8F0',
                      borderRadius: 14,
                      overflow: 'hidden',
                      marginBottom: 20,
                      background: '#F8FAFC',
                    }}
                  >
                    <div style={{ position: 'relative', height: 130 }}>
                      <img
                        src={heroImage}
                        alt={arenaTitle}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          top: 10,
                          right: 10,
                          background: 'rgba(15, 23, 42, 0.85)',
                          color: '#FFFFFF',
                          backdropFilter: 'blur(4px)',
                          padding: '3px 8px',
                          borderRadius: 12,
                          fontSize: '0.74rem',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <span style={{ color: '#10B981' }}>★</span>
                        <span>4.8</span>
                      </div>
                    </div>

                    <div style={{ padding: '12px 14px' }}>
                      <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0F172A' }}>
                        {arenaTitle}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: '0.78rem',
                          color: '#64748B',
                          marginTop: 3,
                        }}
                      >
                        <MapPin size={12} color="#DC2626" />
                        <span>{selectedCourt?.surface || surfaceType}</span>
                      </div>
                      <span
                        style={{
                          display: 'inline-block',
                          background: '#ECFDF5',
                          color: '#059669',
                          padding: '3px 8px',
                          borderRadius: 6,
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          marginTop: 8,
                        }}
                      >
                        {selectedCourt?.courtType || (isBadminton ? 'Indoor Facility' : 'Outdoor Turf Facility')}
                      </span>
                    </div>
                  </div>

                  {/* Details List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                      <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Calendar size={14} color="#64748B" /> Date
                      </span>
                      <strong style={{ color: '#0F172A' }}>{selectedDate.fullDate}</strong>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                      <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Clock size={14} color="#64748B" /> Time
                      </span>
                      <strong style={{ color: '#0F172A' }}>{selectedSlot} – {endTime}</strong>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                      <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>⏱</span> Duration
                      </span>
                      <strong style={{ color: '#0F172A' }}>{selectedDuration.label}</strong>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                      <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>🏟</span> Arena
                      </span>
                      <strong style={{ color: '#059669', fontWeight: 800 }}>{selectedCourt?.name || 'Arena 1'}</strong>
                    </div>
                  </div>

                  <div style={{ height: 1, background: '#E2E8F0', margin: '16px 0' }} />

                  {/* Total Payable Row */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 18,
                    }}
                  >
                    <span style={{ fontSize: '0.98rem', fontWeight: 800, color: '#0F172A' }}>
                      Total Payable
                    </span>
                    <span style={{ fontSize: '1.45rem', fontWeight: 900, color: '#059669' }}>
                      ₹{finalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* Confirm & Book Button */}
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleProceedBooking}
                    style={{
                      width: '100%',
                      background: '#10B981',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: 10,
                      padding: '14px 20px',
                      fontSize: '0.96rem',
                      fontWeight: 800,
                      cursor: isSubmitting ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
                      transition: 'all 0.18s ease',
                      opacity: isSubmitting ? 0.7 : 1,
                    }}
                  >
                    <CreditCard size={16} />
                    <span>{isSubmitting ? 'Processing Pass...' : 'Confirm & Book Pass →'}</span>
                  </button>

                  {/* Guarantee Note */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      fontSize: '0.72rem',
                      color: '#64748B',
                      marginTop: 14,
                    }}
                  >
                    <ShieldCheck size={14} color="#10B981" />
                    <span>Instant Digital Pass • 100% Secure Payment</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* ============================================================
            BOOKING CONFIRMATION SUCCESS MODAL
            ============================================================ */}
        {showSuccessModal && confirmedBookingData && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.75)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}
          >
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: 20,
                maxWidth: 480,
                width: '100%',
                padding: '32px 28px',
                textAlign: 'center',
                boxShadow: '0 25px 60px rgba(0, 0, 0, 0.3)',
                animation: 'popIn 0.25s ease-out',
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: '#ECFDF5',
                  color: '#10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px auto',
                }}
              >
                <CheckCircle2 size={36} />
              </div>

              <h2 style={{ fontSize: '1.45rem', fontWeight: 900, color: '#0F172A', margin: '0 0 6px 0' }}>
                Booking Confirmed!
              </h2>
              <p style={{ fontSize: '0.86rem', color: '#64748B', margin: '0 0 20px 0' }}>
                Your pass has been generated and slot is confirmed in real-time.
              </p>

              <div
                style={{
                  background: '#F8FAFC',
                  borderRadius: 12,
                  padding: '16px',
                  textAlign: 'left',
                  fontSize: '0.82rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  marginBottom: 24,
                  border: '1px solid #E2E8F0',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Booking ID:</span>
                  <strong style={{ color: '#0F172A' }}>{confirmedBookingData.bookingId}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Selected Court:</span>
                  <strong style={{ color: '#059669' }}>{confirmedBookingData.arenaName}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Date & Slot:</span>
                  <strong style={{ color: '#0F172A' }}>{confirmedBookingData.date} • {confirmedBookingData.selectedSlot}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Duration:</span>
                  <strong style={{ color: '#0F172A' }}>{confirmedBookingData.duration}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Amount Paid:</span>
                  <strong style={{ color: '#059669', fontSize: '0.98rem' }}>₹{confirmedBookingData.amount}</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowSuccessModal(false);
                  if (onBackToSports) onBackToSports();
                }}
                style={{
                  width: '100%',
                  background: '#10B981',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 10,
                  padding: '12px 20px',
                  fontSize: '0.92rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Done
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default SportDetailPage;
