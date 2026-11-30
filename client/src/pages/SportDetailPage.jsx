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
  Mail,
  AlertCircle,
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

const buildDateObj = (dateInput) => {
  const d = new Date(dateInput);
  d.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
  const dayNum = d.getDate();
  const month = d.toLocaleDateString('en-US', { month: 'short' });
  const year = d.getFullYear();

  let dayName = weekday.toUpperCase();
  if (d.getTime() === today.getTime()) dayName = 'TODAY';
  else if (d.getTime() === tomorrow.getTime()) dayName = 'TMRW';

  const isoDate = `${year}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
  return {
    dayName,
    dayNum,
    month,
    year,
    isoDate,
    fullDate: `${weekday}, ${dayNum} ${month} ${year}`,
  };
};

const generate7DayStrip = (startDate) => {
  const base = new Date(startDate);
  base.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    return buildDateObj(d);
  });
};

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

// Available months for Multi-Month Pass booking starting from current schedule month (November 2026)
export const AVAILABLE_MONTH_OPTIONS = [
  { id: '2026-11', label: 'Nov 2026', name: 'November', year: '2026', monthNum: 11 },
  { id: '2026-12', label: 'Dec 2026', name: 'December', year: '2026', monthNum: 12 },
  { id: '2027-01', label: 'Jan 2027', name: 'January', year: '2027', monthNum: 1 },
  { id: '2027-02', label: 'Feb 2027', name: 'February', year: '2027', monthNum: 2 },
  { id: '2027-03', label: 'Mar 2027', name: 'March', year: '2027', monthNum: 3 },
  { id: '2027-04', label: 'Apr 2027', name: 'April', year: '2027', monthNum: 4 },
  { id: '2027-05', label: 'May 2027', name: 'May', year: '2027', monthNum: 5 },
  { id: '2027-06', label: 'Jun 2027', name: 'June', year: '2027', monthNum: 6 },
  { id: '2027-07', label: 'Jul 2027', name: 'July', year: '2027', monthNum: 7 },
  { id: '2027-08', label: 'Aug 2027', name: 'August', year: '2027', monthNum: 8 },
  { id: '2027-09', label: 'Sep 2027', name: 'September', year: '2027', monthNum: 9 },
  { id: '2027-10', label: 'Oct 2027', name: 'October', year: '2027', monthNum: 10 },
];

// Normalizes any time representation to standard 12-hour start time "hh:mm AM/PM"
export const normalizeSlotTime = (slotStr) => {
  if (!slotStr) return "";
  const s = String(slotStr).trim();
  const match = s.match(/(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)?/i);
  if (!match) return s.toLowerCase().trim();
  let hour = parseInt(match[1], 10);
  const minute = match[2];
  let meridiem = (match[3] || '').toUpperCase();
  if (!meridiem) {
    if (hour >= 12) meridiem = 'PM';
    else if (hour < 5) meridiem = 'PM';
    else meridiem = 'AM';
  }
  const hourStr = String(hour).padStart(2, '0');
  return `${hourStr}:${minute} ${meridiem}`;
};

export const areSlotsMatching = (slotA, slotB) => {
  if (!slotA || !slotB) return false;
  const strA = String(slotA).trim();
  const strB = String(slotB).trim();
  if (strA === strB) return true;
  const normA = normalizeSlotTime(strA);
  const normB = normalizeSlotTime(strB);
  if (normA && normB && normA === normB) return true;
  if (normA && strB.includes(normA)) return true;
  if (normB && strA.includes(normB)) return true;
  return false;
};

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

  // Pass type state: 'day' | 'monthly'
  const [passType, setPassType] = useState('day');

  // Selected months for Monthly Pass (Multi-month selection)
  const [selectedMonths, setSelectedMonths] = useState(['2026-11']);

  const handleToggleMonth = (monthId) => {
    setSelectedMonths((prev) => {
      if (prev.includes(monthId)) {
        if (prev.length === 1) return prev; // Keep at least one month selected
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

  // Dynamic 7-day strip start & selected date (never allow previous dates)
  const todayStart = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const todayIso = useMemo(
    () =>
      `${todayStart.getFullYear()}-${String(todayStart.getMonth() + 1).padStart(2, '0')}-${String(
        todayStart.getDate()
      ).padStart(2, '0')}`,
    [todayStart]
  );

  const [dateStripStart, setDateStripStart] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const visibleDates = useMemo(() => generate7DayStrip(dateStripStart), [dateStripStart]);
  const [selectedDate, setSelectedDate] = useState(() => buildDateObj(new Date()));

  const handleShiftDateStrip = (deltaDays) => {
    const nextStart = new Date(dateStripStart);
    nextStart.setDate(nextStart.getDate() + deltaDays);
    nextStart.setHours(0, 0, 0, 0);
    if (nextStart < todayStart) {
      setDateStripStart(new Date(todayStart));
      setSelectedDate(buildDateObj(todayStart));
      return;
    }
    setDateStripStart(nextStart);
    setSelectedDate(buildDateObj(nextStart));
  };

  const handleFilterDateChange = (isoStr) => {
    if (!isoStr) return;
    const [y, m, d] = isoStr.split('-').map(Number);
    if (!y || !m || !d) return;
    const picked = new Date(y, m - 1, d);
    picked.setHours(0, 0, 0, 0);
    const clamped = picked < todayStart ? new Date(todayStart) : picked;
    setDateStripStart(clamped);
    setSelectedDate(buildDateObj(clamped));
  };

  const isSlotPast = (slot) => {
    if (!selectedDate?.isoDate || selectedDate.isoDate !== todayIso) return false;
    const m = String(slot || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!m) return false;
    let hours = parseInt(m[1], 10);
    const mins = parseInt(m[2], 10);
    const mer = (m[3] || '').toUpperCase();
    if (mer === 'PM' && hours < 12) hours += 12;
    if (mer === 'AM' && hours === 12) hours = 0;
    const now = new Date();
    const slotTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, mins);
    return slotTime <= now;
  };

  // Active time slot selection (defaults to first non-past slot)
  const [selectedSlot, setSelectedSlot] = useState('08:00 AM');

  useEffect(() => {
    if (isSlotPast(selectedSlot)) {
      const nextAvailable = REFERENCE_TIME_SLOTS.find((s) => !isSlotPast(s));
      if (nextAvailable) setSelectedSlot(nextAvailable);
    }
  }, [selectedDate?.isoDate]);

  // Contact inputs
  const [userName, setUserName] = useState(() => authenticatedUser?.name || '');
  const [userPhone, setUserPhone] = useState(() => authenticatedUser?.phone || '');
  const [userEmail, setUserEmail] = useState(() => authenticatedUser?.email || '');

  // Booking states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingConflictError, setBookingConflictError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [confirmedBookingData, setConfirmedBookingData] = useState(null);

  // Clean legacy sport-wide keys to prevent slot bleeding across different courts
  const cleanLegacySportKeys = (map) => {
    if (!map || typeof map !== 'object') return {};
    const sanitized = {};
    const sportNames = ['badminton', 'cricket', 'football', 'tennis', 'basketball', 'volleyball'];
    for (const [k, v] of Object.entries(map)) {
      const kLower = k.toLowerCase();
      const isSportOnlyKey = sportNames.some(
        (sp) => kLower.startsWith(`${sp}_`) || kLower.startsWith(`turf_${sp}_`)
      ) && !kLower.includes('court') && !kLower.match(/[0-9a-f]{24}/);
      if (!isSportOnlyKey) {
        sanitized[k] = v;
      }
    }
    return sanitized;
  };

  // Live booked slots from admin dashboard & past bookings
  const [bookedCourtSlots, setBookedCourtSlots] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_booked_court_slots');
      if (saved) {
        const parsed = JSON.parse(saved);
        const cleaned = cleanLegacySportKeys(parsed);
        if (Object.keys(cleaned).length !== Object.keys(parsed).length) {
          localStorage.setItem('pams_booked_court_slots', JSON.stringify(cleaned));
        }
        return cleaned;
      }
    } catch (e) {}
    return {};
  });

  // Live availability query from MongoDB for the selected court & date
  const [liveServerAvailability, setLiveServerAvailability] = useState({});

  useEffect(() => {
    let isMounted = true;
    setLiveServerAvailability({});
    const fetchAvail = async () => {
      const targetCourtId = selectedCourt?._id || selectedCourt?.id;
      if (!targetCourtId) {
        setLiveServerAvailability({});
        return;
      }
      try {
        const dateStr = selectedDate?.fullDate || `Nov ${selectedDate?.dayNum}`;
        const res = await api.get(`/api/bookings/availability?courtId=${targetCourtId}&date=${encodeURIComponent(dateStr)}`);
        if (isMounted && res.data?.data?.slots) {
          const map = {};
          res.data.data.slots.forEach((s) => {
            if (s.status === 'booked' || s.status === 'pending_reservation') {
              map[s.slot] = s.status;
            }
          });
          setLiveServerAvailability(map);
        }
      } catch (e) {}
    };

    fetchAvail();
    const handleRefresh = () => fetchAvail();
    window.addEventListener('pams:realtime_availability_updated', handleRefresh);
    window.addEventListener('pams:realtime_booking_confirmed', handleRefresh);
    window.addEventListener('pams:realtime_booking_created', handleRefresh);
    window.addEventListener('pams:realtime_booking_cancelled', handleRefresh);
    window.addEventListener('pams:slot_booking_updated', handleRefresh);

    return () => {
      isMounted = false;
      window.removeEventListener('pams:realtime_availability_updated', handleRefresh);
      window.removeEventListener('pams:realtime_booking_confirmed', handleRefresh);
      window.removeEventListener('pams:realtime_booking_created', handleRefresh);
      window.removeEventListener('pams:realtime_booking_cancelled', handleRefresh);
      window.removeEventListener('pams:slot_booking_updated', handleRefresh);
    };
  }, [selectedCourt, selectedDate]);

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
  const monthlyBaseRate = Number(activeArena?.monthlyPrice) || (isCricket ? 4500 : 3500);
  const monthsCount = Math.max(1, selectedMonths.length);
  const monthlyGrossTotal = monthlyBaseRate * monthsCount;

  // Multi-Month Savings Tier:
  // 1 Month: 0%, 2 Months: 5%, 3-5 Months: 10%, 6-11 Months: 15%, 12 Months: 20%
  let monthlyDiscountPercent = 0;
  if (monthsCount >= 12) monthlyDiscountPercent = 20;
  else if (monthsCount >= 6) monthlyDiscountPercent = 15;
  else if (monthsCount >= 3) monthlyDiscountPercent = 10;
  else if (monthsCount >= 2) monthlyDiscountPercent = 5;

  const monthlyDiscountAmount = Math.round((monthlyGrossTotal * monthlyDiscountPercent) / 100);
  const monthlyCalculatedTotal = monthlyGrossTotal - monthlyDiscountAmount;

  const finalAmount = passType === 'day' ? dayPassTotal : monthlyCalculatedTotal;

  // Formatted string of selected months (e.g. "Nov 2026, Dec 2026")
  const selectedMonthsLabels = selectedMonths
    .map((id) => AVAILABLE_MONTH_OPTIONS.find((m) => m.id === id)?.label || id)
    .join(', ');

  // Check if slot was booked by admin or another customer (STRICT COURT-LEVEL ISOLATION)
  const isSlotBooked = (slot, courtParam = null, dayNumParam = null) => {
    if (!slot) return false;
    const cleanSlot = String(slot).trim();
    const dateNum = dayNumParam !== null && dayNumParam !== undefined ? dayNumParam : selectedDate.dayNum;
    const dateStr = selectedDate?.fullDate || `Nov ${dateNum}`;
    const targetCourt = courtParam || selectedCourt;
    if (!targetCourt) return false;

    const targetCourtId = String(targetCourt._id || targetCourt.id || '');
    const courtName = String(targetCourt.name || '').trim();
    const courtNameLower = courtName.toLowerCase();

    // 0. Check live MongoDB availability state for the selected court
    const isSelectedCourt = selectedCourt && (
      (targetCourt._id && String(selectedCourt._id) === String(targetCourt._id)) ||
      (targetCourt.id && String(selectedCourt.id) === String(targetCourt.id)) ||
      (courtName && selectedCourt.name && selectedCourt.name.toLowerCase() === courtNameLower)
    );

    if (isSelectedCourt && liveServerAvailability) {
      for (const [sKey, sVal] of Object.entries(liveServerAvailability)) {
        if ((sVal === 'booked' || sVal === 'pending_reservation') && areSlotsMatching(sKey, cleanSlot)) {
          return true;
        }
      }
    }

    // 1. Check MongoDB court slotAvailability map if present on this court
    if (targetCourt?.slotAvailability) {
      const avail = targetCourt.slotAvailability instanceof Map
        ? Object.fromEntries(targetCourt.slotAvailability)
        : (typeof targetCourt.slotAvailability === 'object' ? targetCourt.slotAvailability : {});

      for (const [k, v] of Object.entries(avail)) {
        if (v === 'booked' || v === 'unavailable' || v === true) {
          const kDay = parseInt(k.match(/\b0?(\d{1,2})\b/)?.[1] || '0', 10);
          if ((kDay === dateNum || k.toLowerCase().includes(`nov ${dateNum}`) || k.includes(`_${dateNum}_`)) && areSlotsMatching(k, cleanSlot)) {
            return true;
          }
        }
      }
    }

    // 2. Check local bookedCourtSlots (strictly for THIS court ID or exact court name)
    const specificKeys = [
      `${targetCourtId}_${dateNum}_${cleanSlot}`,
      `${targetCourtId}_Nov ${dateNum}_${cleanSlot}`,
      `${targetCourtId}_${dateStr}_${cleanSlot}`,
      `${courtName}_${dateNum}_${cleanSlot}`,
      `${courtName}_Nov ${dateNum}_${cleanSlot}`,
      `${courtName}_${dateStr}_${cleanSlot}`,
    ];

    for (const k of specificKeys) {
      if (bookedCourtSlots[k]) return true;
    }

    // 3. Scan bookedCourtSlots for exact court identifier match only (NEVER match sport name alone)
    for (const [k, val] of Object.entries(bookedCourtSlots)) {
      if (val) {
        const kDay = parseInt(k.match(/\b0?(\d{1,2})\b/)?.[1] || '0', 10);
        if (kDay === dateNum || k.toLowerCase().includes(`nov ${dateNum}`) || k.includes(`_${dateNum}_`)) {
          const kLower = k.toLowerCase();
          // Match strictly targetCourtId or exact court name prefix
          if (
            (targetCourtId && kLower.includes(targetCourtId.toLowerCase())) ||
            (courtNameLower && kLower.startsWith(`${courtNameLower}_`))
          ) {
            if (areSlotsMatching(k, cleanSlot)) {
              return true;
            }
          }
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
    setLiveServerAvailability({});
    setTimeout(() => {
      const el = document.getElementById('booking-console-anchor');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
  };

  // Finalize confirmed booking state and trigger success modal
  const finalizeConfirmedBooking = (confirmedBooking, effName, effPhone, effEmail) => {
    const bookingId = confirmedBooking.bookingId || `PAMS-SPT-${Math.floor(100000 + Math.random() * 900000)}`;
    const dateNum = selectedDate.dayNum;
    const targetCourtId = String(selectedCourt?._id || selectedCourt?.id || '');
    const courtName = selectedCourt?.name || 'Court 1';
    const cleanSlot = selectedSlot.trim();

    // Mark slot as booked in local storage and state strictly under court-specific keys
    const updatedBooked = {
      ...bookedCourtSlots,
      [`${targetCourtId}_${dateNum}_${cleanSlot}`]: true,
      [`${targetCourtId}_Nov ${dateNum}_${cleanSlot}`]: true,
      [`${targetCourtId}_${selectedDate.fullDate}_${cleanSlot}`]: true,
      [`${courtName}_${dateNum}_${cleanSlot}`]: true,
      [`${courtName}_Nov ${dateNum}_${cleanSlot}`]: true,
      [`${courtName}_${selectedDate.fullDate}_${cleanSlot}`]: true,
    };

    // Clean up any old polluted sport-wide keys
    delete updatedBooked[`${sportName.toLowerCase()}_${dateNum}_${cleanSlot}`];
    delete updatedBooked[`turf_${sportName.toLowerCase()}_${dateNum}_${cleanSlot}`];

    setBookedCourtSlots(updatedBooked);
    try {
      localStorage.setItem('pams_booked_court_slots', JSON.stringify(updatedBooked));
    } catch (err) {}

    const bookingPayload = {
      bookingId,
      bookingType: passType === 'day' ? 'sports-slot' : 'membership',
      passType: passType,
      courtId: targetCourtId,
      arenaId: targetCourtId,
      arenaName: courtName,
      courtName: courtName,
      facilityCourt: courtName,
      sport: sportName,
      title: `${courtName} Pass (${selectedDuration.label})`,
      selectedSlot: selectedSlot,
      timeSlot: `${selectedSlot} – ${endTime}`,
      startTime: selectedSlot,
      endTime: endTime,
      date: selectedDate.fullDate,
      duration: selectedDuration.label,
      durationHours: selectedDuration.hours,
      amount: finalAmount,
      price: finalAmount,
      userName: effName,
      userPhone: effPhone,
      userEmail: effEmail,
      image: heroImage,
      surface: selectedCourt?.surface || surfaceType,
      badge: 'BWF Certified',
      status: 'Confirmed',
      paymentStatus: 'paid',
    };

    // Persist to user sports bookings local history
    try {
      const existingBookings = JSON.parse(localStorage.getItem('pams_user_sports_bookings') || '[]');
      localStorage.setItem(
        'pams_user_sports_bookings',
        JSON.stringify([bookingPayload, ...existingBookings])
      );
    } catch (e) {}

    // Dispatch real-time events to all tabs and windows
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

    if (onBookingSuccess) {
      onBookingSuccess(bookingPayload);
    }

    setConfirmedBookingData(bookingPayload);
    setShowSuccessModal(true);
  };

  // Handle booking submission with backend conflict check, Razorpay checkout, and verification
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

    const effName = (userName || authenticatedUser?.name || 'Athlete').trim();
    const effPhone = (userPhone || authenticatedUser?.phone || '+91 98765 43210').trim();
    const effEmail = (userEmail || authenticatedUser?.email || `${effName.toLowerCase().replace(/\s+/g, '')}@pamsfitness.in`).trim();

    const targetCourtId = selectedCourt?._id || selectedCourt?.id;
    const courtName = selectedCourt?.name || arenaTitle;
    const cleanSlot = selectedSlot.trim();
    const fullDate = selectedDate.fullDate;

    setIsSubmitting(true);
    setBookingConflictError('');

    try {
      // Step 4, 5, 6: Backend checks court availability & customer overlap, creates temporary reservation + Razorpay order
      const reserveRes = await api.post('/api/bookings/reserve', {
        sportName: sportName,
        courtId: targetCourtId,
        courtName: courtName,
        date: fullDate,
        bookingDate: fullDate,
        slot: cleanSlot,
        timeSlot: `${cleanSlot} – ${endTime}`,
        durationHours: selectedDuration.hours,
        customerName: effName,
        customerEmail: effEmail,
        customerPhone: effPhone,
        amount: finalAmount,
        passType: passType,
      });

      const { booking, order, razorpayKey } = reserveRes.data.data;
      const orderId = order?.id;

      // Sanitize contact number for Razorpay Standard Checkout (strictly 10 digits without spaces or symbols)
      const rawDigits = (effPhone || '').replace(/\D/g, '');
      const cleanContact = rawDigits.length >= 10 ? rawDigits.slice(-10) : '9876543210';
      const cleanEmail = effEmail && effEmail.includes('@') ? effEmail : 'athlete@pamsfitness.in';

      // Step 7: Open Razorpay checkout modal
      if (typeof window !== 'undefined' && window.Razorpay && orderId && !orderId.startsWith('order_sim_')) {
        const rzp = new window.Razorpay({
          key: razorpayKey,
          amount: Math.round(finalAmount * 100),
          currency: 'INR',
          name: 'PAMS Fitness & Sports',
          description: `${courtName} - ${cleanSlot} (${fullDate})`,
          order_id: orderId,
          prefill: {
            name: effName,
            email: cleanEmail,
            contact: cleanContact,
          },
          theme: { color: '#10B981' },
          modal: {
            ondismiss: () => {
              console.log('Payment modal closed by user');
              setIsSubmitting(false);
            },
          },
          handler: async (paymentResponse) => {
            try {
              setIsSubmitting(true);
              // Step 9: Server-side cryptographic signature verification
              const verifyRes = await api.post('/api/bookings/verify-payment', {
                bookingId: booking.bookingId,
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
              });

              const confirmedBooking = verifyRes.data?.data || booking;
              finalizeConfirmedBooking(confirmedBooking, effName, effPhone, effEmail);
            } catch (vErr) {
              console.error('Payment verification failed:', vErr);
              const errMsg = vErr.response?.data?.message || 'Payment verification failed. Please contact support.';
              setBookingConflictError(`Verification Failed: ${errMsg}`);
              alert(errMsg);
            } finally {
              setIsSubmitting(false);
            }
          },
        });

        rzp.on('payment.failed', (response) => {
          console.warn('Razorpay payment failed:', response.error);
          setIsSubmitting(false);
          const errDesc = response.error?.description || response.error?.reason || 'Payment transaction failed or was cancelled.';
          setBookingConflictError(`Payment Notice: ${errDesc}`);
        });

        rzp.open();
        setIsSubmitting(false);
        return;
      } else {
        // Direct / Simulated verification (handles offline, test sandbox, or direct demo environment)
        const verifyRes = await api.post('/api/bookings/verify-payment', {
          bookingId: booking.bookingId,
          razorpay_order_id: orderId || `order_${Date.now()}`,
          razorpay_payment_id: `pay_sim_${Date.now()}`,
          razorpay_signature: 'test_signature_verified',
        });

        const confirmedBooking = verifyRes.data?.data || booking;
        finalizeConfirmedBooking(confirmedBooking, effName, effPhone, effEmail);
      }
    } catch (err) {
      console.error('Booking conflict or reservation error:', err);
      const conflictMsg = err.response?.data?.message || err.message || 'Unable to reserve court. Please try again.';
      setBookingConflictError(conflictMsg);
      alert(conflictMsg);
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
                const courtImg = isBadminton ? badmintonImg : isCricket ? cricketImg : court3dImg;

                return (
                  <div
                    key={courtId}
                    className={`sport-court-ref-card ${isSelected ? 'is-selected-court' : ''}`}
                    onClick={() => handleSelectCourt(court)}
                    style={{
                      background: isSelected ? '#F0FDF4' : '#FFFFFF',
                      border: isSelected ? '2px solid #10B981' : '1px solid #E2E8F0',
                      borderRadius: 16,
                      padding: '20px 24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 24,
                      boxShadow: isSelected
                        ? '0 10px 30px rgba(16, 185, 129, 0.12)'
                        : '0 2px 10px rgba(15, 23, 42, 0.03)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      flexWrap: 'wrap',
                    }}
                  >
                    {/* Left: Court Thumbnail Image & Details */}
                    <div style={{ display: 'flex', gap: 20, alignItems: 'center', flex: 1, minWidth: 280 }}>
                      {/* Court Thumbnail Image with Active badge */}
                      <div
                        style={{
                          position: 'relative',
                          width: 160,
                          height: 120,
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
                            padding: '3px 8px',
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
                      <div style={{ flex: 1, minWidth: 0 }}>
                        {/* Title and Sport Pill */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                          <h3 style={{ margin: 0, fontSize: '1.22rem', fontWeight: 800, color: '#0F172A' }}>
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
                          {court.courtType && (
                            <span
                              style={{
                                background: '#F1F5F9',
                                color: '#475569',
                                padding: '2px 8px',
                                borderRadius: 10,
                                fontSize: '0.70rem',
                                fontWeight: 700,
                              }}
                            >
                              {court.courtType}
                            </span>
                          )}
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
                        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 8 }}>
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
                              Operating Hours
                            </div>
                            <div style={{ fontSize: '0.78rem', color: '#1E293B', fontWeight: 700 }}>
                              {court.timings || timings}
                            </div>
                          </div>
                        </div>

                        {/* Description */}
                        <p style={{ margin: 0, fontSize: '0.76rem', color: '#64748B', lineHeight: 1.4 }}>
                          {court.description || `Professional tournament-grade ${sportName} court equipped for live match play.`}
                        </p>
                      </div>
                    </div>

                    {/* Right: Price & Select Court Action Button */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                        gap: 10,
                        flexShrink: 0,
                        borderLeft: '1px solid #E2E8F0',
                        paddingLeft: 24,
                        minWidth: 160,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.66rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase', textAlign: 'right' }}>
                          Rate per Hour
                        </div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#0F172A', textAlign: 'right' }}>
                          ₹{court.pricePerHour || baseRate}
                          <span style={{ fontSize: '0.74rem', fontWeight: 600, color: '#64748B' }}> / hr</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectCourt(court);
                        }}
                        style={{
                          background: isSelected ? '#10B981' : '#0F172A',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '10px 20px',
                          borderRadius: 8,
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          transition: 'all 0.15s ease',
                          boxShadow: isSelected ? '0 4px 12px rgba(16, 185, 129, 0.3)' : 'none',
                        }}
                      >
                        {isSelected ? (
                          <>
                            <Check size={15} />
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

                    {/* 5 Duration Tabs Row for Day Pass */}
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

                    {/* Multi-Month Selector for Monthly Pass */}
                    {passType === 'monthly' && (
                      <div
                        style={{
                          background: '#F8FAFC',
                          border: '1.5px solid #E2E8F0',
                          borderRadius: 16,
                          padding: '18px 20px',
                        }}
                      >
                        {/* Title & Help Text */}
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

                        {/* Quick Presets (1 Mo, 2 Mos, 3 Mos, 6 Mos, 12 Mos) */}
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

                        {/* Calculation Summary Box */}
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
                  <div className="console-section">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                      <div className="console-section-header" style={{ marginBottom: 0 }}>
                        <div className="console-step-num">2</div>
                        <span className="console-step-title">Select Date & Playing Slot</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        {/* Date Picker Filter */}
                        <label
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            background: '#F8FAFC',
                            border: '1px solid #CBD5E1',
                            borderRadius: 8,
                            padding: '5px 10px',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: '#0F172A',
                            cursor: 'pointer',
                          }}
                          title="Filter / Jump to any date"
                        >
                          <Calendar size={14} color="#10B981" />
                          <span>Date Filter:</span>
                          <input
                            type="date"
                            min={todayIso}
                            value={selectedDate.isoDate || todayIso}
                            onChange={(e) => handleFilterDateChange(e.target.value)}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              color: '#059669',
                              outline: 'none',
                              cursor: 'pointer',
                              fontFamily: 'inherit',
                            }}
                          />
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.80rem', color: '#059669', fontWeight: 700 }}>
                          <span>{selectedDate.fullDate} • {selectedSlot}</span>
                        </div>
                      </div>
                    </div>

                    {/* Horizontal Date Selector */}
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
                        disabled={dateStripStart <= todayStart}
                        onClick={() => handleShiftDateStrip(-7)}
                        title="Previous 7 days"
                        aria-label="Previous dates"
                        style={{
                          background: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          borderRadius: 8,
                          width: 32,
                          height: 52,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: dateStripStart <= todayStart ? 'not-allowed' : 'pointer',
                          opacity: dateStripStart <= todayStart ? 0.4 : 1,
                          color: '#0F172A',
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
                        {visibleDates.map((pd) => {
                          const isSel = selectedDate.fullDate === pd.fullDate;
                          return (
                            <button
                              key={pd.isoDate || pd.fullDate}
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
                        onClick={() => handleShiftDateStrip(7)}
                        title="Next 7 days"
                        aria-label="Next dates"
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
                          color: '#0F172A',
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
                        const pastSlot = isSlotPast(slot);
                        const unavailable = booked || pastSlot;
                        const isSelected = !unavailable && selectedSlot === slot;

                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={unavailable}
                            onClick={() => !unavailable && setSelectedSlot(slot)}
                            style={{
                              background: booked
                                ? '#FEF2F2'
                                : pastSlot
                                ? '#F8FAFC'
                                : isSelected
                                ? '#F0FDF4'
                                : '#FFFFFF',
                              border: booked
                                ? '1px solid #FECACA'
                                : pastSlot
                                ? '1px solid #E2E8F0'
                                : isSelected
                                ? '2px solid #10B981'
                                : '1px solid #E2E8F0',
                              borderRadius: 10,
                              padding: '12px 8px',
                              textAlign: 'center',
                              cursor: unavailable ? 'not-allowed' : 'pointer',
                              position: 'relative',
                              transition: 'all 0.15s ease',
                              opacity: unavailable ? 0.6 : 1,
                            }}
                          >
                            <div
                              style={{
                                fontSize: '0.88rem',
                                fontWeight: 800,
                                color: booked
                                  ? '#991B1B'
                                  : pastSlot
                                  ? '#94A3B8'
                                  : isSelected
                                  ? '#059669'
                                  : '#0F172A',
                              }}
                            >
                              {slot}
                            </div>
                            <div
                              style={{
                                fontSize: '0.70rem',
                                fontWeight: 700,
                                marginTop: 4,
                                color: booked
                                  ? '#DC2626'
                                  : pastSlot
                                  ? '#94A3B8'
                                  : isSelected
                                  ? '#059669'
                                  : '#64748B',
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
                              ) : pastSlot ? (
                                <span>Unavailable</span>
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

                    <div style={{ position: 'relative', marginTop: 12 }}>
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
                        <Mail size={16} />
                      </div>
                      <input
                        type="email"
                        value={userEmail}
                        onChange={(e) => setUserEmail(e.target.value)}
                        placeholder="Email Address (for instant digital pass & receipt)"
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

                    {bookingConflictError && (
                      <div
                        style={{
                          marginTop: 12,
                          padding: '12px 14px',
                          background: '#FEF2F2',
                          border: '1px solid #FCA5A5',
                          borderRadius: 10,
                          color: '#B91C1C',
                          fontSize: '0.84rem',
                          fontWeight: 600,
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 8,
                          lineHeight: 1.4,
                        }}
                      >
                        <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{bookingConflictError}</span>
                      </div>
                    )}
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
                        <Calendar size={14} color="#64748B" /> {passType === 'monthly' ? 'Pass Type' : 'Date'}
                      </span>
                      <strong style={{ color: '#0F172A' }}>
                        {passType === 'monthly' ? 'Monthly Pass (Unlimited Access)' : selectedDate.fullDate}
                      </strong>
                    </div>

                    {passType === 'monthly' ? (
                      <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                          <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span>🗓️</span> Selected Months
                          </span>
                          <strong style={{ color: '#059669', textAlign: 'right', maxWidth: '60%' }}>
                            {selectedMonthsLabels} ({monthsCount} {monthsCount === 1 ? 'Mo' : 'Mos'})
                          </strong>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                          <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span>⏱</span> Duration
                          </span>
                          <strong style={{ color: '#0F172A' }}>
                            {monthsCount} {monthsCount === 1 ? 'Month Unlimited' : 'Months Unlimited'}
                          </strong>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                          <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Clock size={14} color="#64748B" /> Daily Access
                          </span>
                          <strong style={{ color: '#0F172A' }}>All Operational Hours</strong>
                        </div>
                      </>
                    ) : (
                      <>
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
                      </>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                      <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>🏟</span> Arena
                      </span>
                      <strong style={{ color: '#059669', fontWeight: 800 }}>{selectedCourt?.name || 'Arena 1'}</strong>
                    </div>

                    {/* Pricing Breakdown Box for Monthly Pass */}
                    {passType === 'monthly' && (
                      <div
                        style={{
                          background: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          borderRadius: 10,
                          padding: '10px 12px',
                          marginTop: 6,
                        }}
                      >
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
                            <span>Multi-Month Savings ({monthlyDiscountPercent}% Off)</span>
                            <span>-₹{monthlyDiscountAmount.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                      </div>
                    )}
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
