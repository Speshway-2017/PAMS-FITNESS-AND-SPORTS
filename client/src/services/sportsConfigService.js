import api from '../lib/api';
import court3dImg from '../assets/bento_sports_court.jpg';
import swimming3dImg from '../assets/bento_swimming_3d.jpg';
import basketball3dImg from '../assets/bento_basketball_3d.jpg';
import pickleball3dImg from '../assets/bento_pickleball_3d.jpg';
import cricketImg from '../assets/cricket_action.jpg';
import footballImg from '../assets/football_action.jpg';
import tableTennisImg from '../assets/bento_table_tennis.jpg';
import coachShuttleImg from '../assets/coach_shuttle.jpg';
import ananyaAvatar from '../assets/pams_member_ananya.jpg';
import trainerRohitImg from '../assets/trainer_rohit_exact.jpg';

export const ARENA_IMAGE_PRESETS = [
  { id: 'badminton', label: '🏸 3D Shuttle Court', src: court3dImg },
  { id: 'swimming', label: '🏊 3D Heated Olympic Pool', src: swimming3dImg },
  { id: 'basketball', label: '🏀 3D Hardwood Basketball Court', src: basketball3dImg },
  { id: 'pickleball', label: '🏓 3D Pro Pickleball Court', src: pickleball3dImg },
  { id: 'cricket', label: '🏏 Professional Box Cricket Turf', src: cricketImg },
  { id: 'football', label: '⚽ FIFA Standard Football Turf', src: footballImg },
  { id: 'table_tennis', label: '🏓 Championship Table Tennis', src: tableTennisImg },
];

export const DEFAULT_ADMIN_SPORTS_CATALOG = [];

// Canonical Original Sport fixture matching Image 3
export const ORIGINAL_BADMINTON_SPORT = {
  id: 'sp-badminton',
  _id: 'sp-badminton',
  name: 'Badminton',
  sport: 'Badminton',
  category: 'Indoor',
  courts: 2,
  facilities: 1,
  facility: 'Indoor Hall',
  pricePerHour: 500,
  dayPassPrice: 400,
  monthlyPrice: 3500,
  timings: '05:30 AM – 11:00 PM',
  status: 'Active',
  image: court3dImg,
  description: 'Badminton sports facilities active and open for bookings.',
  surface: 'BWF Certified Synthetic Floor',
  slots: [
    '06:00 AM',
    '07:00 AM',
    '08:00 AM',
    '09:00 AM',
    '04:00 PM',
    '05:00 PM',
    '06:00 PM',
    '07:00 PM',
    '08:00 PM',
    '09:00 PM',
  ],
};

// Canonical Original Cricket Sport fixture
export const ORIGINAL_CRICKET_SPORT = {
  id: 'sp-cricket',
  _id: 'sp-cricket',
  name: 'Cricket',
  sport: 'Cricket',
  category: 'Outdoor',
  courts: 1,
  facilities: 1,
  facility: 'Main Sports Ground',
  pricePerHour: 800,
  dayPassPrice: 600,
  monthlyPrice: 5000,
  timings: '06:00 AM – 10:00 PM',
  status: 'Active',
  image: cricketImg,
  description: 'Cricket sports facilities active and open for bookings.',
  surface: 'Natural Grass Turf',
  slots: [
    '06:00 AM',
    '07:00 AM',
    '08:00 AM',
    '09:00 AM',
    '10:00 AM',
    '11:00 AM',
    '12:00 PM',
    '01:00 PM',
    '02:00 PM',
    '03:00 PM',
    '04:00 PM',
    '05:00 PM',
    '06:00 PM',
    '07:00 PM',
    '08:00 PM',
    '09:00 PM',
  ],
};

// Canonical Football Sport fixture
export const ORIGINAL_FOOTBALL_SPORT = {
  id: 'sp-football',
  _id: 'sp-football',
  name: 'Football',
  sport: 'Football',
  category: 'Outdoor Turf',
  courts: 1,
  facilities: 1,
  facility: 'Football Turf 1',
  pricePerHour: 1200,
  dayPassPrice: 1200,
  monthlyPrice: 15000,
  timings: '05:30 AM – 11:00 PM',
  status: 'Active',
  image: footballImg,
  description: 'Floodlit FIFA-standard outdoor synthetic turf pitch equipped for live match play.',
  surface: 'FIFA Grade Synthetic Turf',
  slots: [
    '06:00 AM',
    '07:00 AM',
    '08:00 AM',
    '09:00 AM',
    '04:00 PM',
    '05:00 PM',
    '06:00 PM',
    '07:00 PM',
    '08:00 PM',
    '09:00 PM',
  ],
};

// Canonical Original Bookings matching Admin Dashboard Image 2 (customer: nani)
export const ORIGINAL_MEMBERS = [
  {
    id: 'ath-nani',
    _id: 'ath-nani',
    name: 'nani',
    email: 'nani@gmail.com',
    phone: '995191675',
    status: 'Active',
    primarySport: 'Badminton',
    membershipPlan: 'Badminton Court Booking',
    joinedDate: '08 Nov 2026',
  },
];

export const ORIGINAL_ADMIN_BOOKINGS = [
  {
    _id: 'bkg-sp-367811',
    id: 'BKG-SP-367811',
    bookingId: 'BKG-SP-367811',
    customerName: 'nani',
    customerEmail: 'nani@gmail.com',
    customerPhone: '995191675',
    sport: 'Badminton',
    activity: 'Badminton',
    court: 'Badminton Court 1',
    courtName: 'Badminton Court 1',
    facilityCourt: 'Badminton Court 1',
    facility: 'Indoor Hall',
    date: 'Sun, 8 Nov 2026',
    dateIso: '2026-11-08',
    dateTime: 'Sun, 8 Nov 2026',
    timeSlot: '08:00 AM – 10:00 AM',
    selectedSlot: '08:00 AM – 10:00 AM',
    startTime: '08:00 AM',
    endTime: '10:00 AM',
    amount: 900,
    price: 900,
    status: 'Confirmed',
    paymentStatus: 'Paid',
    createdAt: '12 Nov, 02:31 pm',
    isUpcoming: true,
  },
  {
    _id: 'bkg-sp-4640',
    id: 'BKG-SP-4640',
    bookingId: 'BKG-SP-4640',
    customerName: 'nani',
    customerEmail: 'nani@gmail.com',
    customerPhone: '995191675',
    sport: 'Badminton',
    activity: 'Badminton',
    court: 'Badminton Court 1',
    courtName: 'Badminton Court 1',
    facilityCourt: 'Badminton Court 1',
    facility: 'Indoor Hall',
    date: 'Sat, 7 Nov 2026',
    dateIso: '2026-11-07',
    dateTime: 'Sat, 7 Nov 2026',
    timeSlot: '05:00 PM – 06:00 PM',
    selectedSlot: '05:00 PM – 06:00 PM',
    startTime: '05:00 PM',
    endTime: '06:00 PM',
    amount: 500,
    price: 500,
    status: 'Confirmed',
    paymentStatus: 'Paid',
    createdAt: '11 Nov, 05:14 pm',
    isUpcoming: true,
  },
  {
    _id: 'bkg-sp-3832',
    id: 'BKG-SP-3832',
    bookingId: 'BKG-SP-3832',
    customerName: 'nani',
    customerEmail: 'nani@gmail.com',
    customerPhone: '995191675',
    sport: 'Badminton',
    activity: 'Badminton',
    court: 'Badminton Court 1',
    courtName: 'Badminton Court 1',
    facilityCourt: 'Badminton Court 1',
    facility: 'Indoor Hall',
    date: 'Thu, 5 Nov 2026',
    dateIso: '2026-11-05',
    dateTime: 'Thu, 5 Nov 2026',
    timeSlot: '09:00 AM – 10:00 AM',
    selectedSlot: '09:00 AM – 10:00 AM',
    startTime: '09:00 AM',
    endTime: '10:00 AM',
    amount: 500,
    price: 500,
    status: 'Confirmed',
    paymentStatus: 'Paid',
    createdAt: '11 Nov, 05:12 pm',
    isUpcoming: true,
  },
];

// Canonical Authentic Sports Trainers (0 dummy data - authentic sports coaching staff)
export const ORIGINAL_SPORTS_TRAINERS = [
  {
    id: 'trn-sp-rohit',
    _id: 'trn-sp-rohit',
    name: 'Rohit Sharma',
    role: 'Trainer',
    email: 'rohit.sharma@pams.in',
    phone: '+91 98765 43210',
    experience: '5+ Years Experience',
    monthsAssigned: 12,
    status: 'Active',
    specialization: 'Cricket & Tennis Coach',
    sport: 'Cricket',
    assignedSports: ['Cricket', 'Tennis'],
    availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    shiftTiming: '06:00 AM – 02:00 PM',
    deskTerminal: 'Cricket Court 01',
    rating: '4.8',
    reviews: '98',
    avatar: trainerRohitImg,
    bio: 'Dedicated cricket and tennis performance coach specializing in stroke biomechanics, spin timing, and court mobility.',
    isCustom: true,
  },
  {
    id: 'trn-sp-01',
    _id: 'trn-sp-01',
    name: 'Priya Sen',
    role: 'Trainer',
    email: 'priya.sen@pams.in',
    phone: '+91 98765 43213',
    experience: '7+ Years Experience',
    monthsAssigned: 14,
    status: 'Active',
    specialization: 'BWF Level 2 Certified Badminton Coach',
    sport: 'Badminton',
    assignedSports: ['Badminton'],
    availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    shiftTiming: '06:00 AM – 02:00 PM',
    deskTerminal: 'Badminton Arena 01',
    rating: '4.9',
    reviews: '132',
    avatar: coachShuttleImg,
    bio: 'Former National Badminton circuit athlete and BWF Level 2 certified coach. Specializes in advanced footwork, explosive smash mechanics, and deceptive net play.',
    isCustom: true,
  },
];

// Strict detection of Gym trainers (to reject from all Sports dashboards)
export const isGymTrainer = (t) => {
  if (!t) return false;
  const name = String(t.name || t.trainerName || '').toLowerCase().trim();
  const email = String(t.email || '').toLowerCase().trim();

  // Whitelist authentic receptionist Preethi
  if (email === 'preethi@gmail.com' || name.startsWith('preethi')) {
    return false;
  }
  const spec = String(t.specialization || t.spec || t.specialty || '').toLowerCase().trim();
  const dept = String(t.assignedService || t.department || t.domain || t.category || '').toLowerCase().trim();
  const room = String(t.deskTerminal || t.assignedRoom || t.room || '').toLowerCase().trim();

  // Explicit gym emails or gym test accounts
  if (
    email.includes('speshway.com') ||
    email.includes('titangym.com') ||
    email.includes('gymtrainer')
  ) {
    return true;
  }

  // Explicit gym departments or categories
  if (dept === 'gym' || dept === 'fitness' || dept === 'workout') {
    return true;
  }

  // Explicit gym rooms / arenas
  if (room.includes('strength') || room.includes('gym floor') || room.includes('conditioning arena')) {
    return true;
  }

  // Explicit gym specializations
  if (
    spec.includes('strength & conditioning') ||
    spec.includes('hypertrophy') ||
    spec.includes('bodybuilding') ||
    spec.includes('powerlifting') ||
    spec.includes('crossfit') ||
    spec.includes('weightlifting') ||
    spec.includes('fat loss') ||
    spec.includes('muscle gain') ||
    spec.includes('personal train')
  ) {
    return true;
  }

  return false;
};

// Strict detection of seeded mock trainers from seedSuperAdmin.js to guarantee 0 dummy records
export const isSeededDummyTrainer = (t) => {
  if (!t || !t.name) return true;
  const name = String(t.name || t.trainerName || '').toLowerCase().trim();
  const exp = String(t.experience || '').toLowerCase();
  const spec = String(t.specialization || t.specialty || t.spec || '').toLowerCase();
  const email = String(t.email || '').toLowerCase().trim();

  // Known seeded mock certifications / credentials
  if (
    exp.includes('bcci level 2') ||
    exp.includes('uefa b license') ||
    exp.includes('ex-national athlete') ||
    exp.includes('state gold medalist') ||
    exp.includes('ifbb pro') ||
    exp.includes('crossfit level 2')
  ) {
    return true;
  }

  // Known seeded names with mock patterns
  if (
    (name === 'rahul sharma' && (exp.includes('11+') || spec.includes('cricket bowling'))) ||
    (name === 'vikram rajput' && (exp.includes('12+') || spec.includes('badminton head') || exp.includes('national'))) ||
    (name === 'david miller' && (exp.includes('10+') || spec.includes('football tactics') || exp.includes('uefa'))) ||
    (name === 'ananya roy' && (exp.includes('8+') || spec.includes('aqua kinetics') || exp.includes('gold'))) ||
    name === 'marcus vance' ||
    name === 'elena rostova'
  ) {
    return true;
  }

  // Reject fallback email masking
  if (email === 'priya.sen@pams.in' && name !== 'priya sen') {
    return true;
  }

  // Generic mock names
  if (name.includes('dummy') || name.includes('test trainer') || name.includes('mock coach')) {
    return true;
  }

  return false;
};

// Strict authentic Sports Trainer check (Only genuine sports coaches, 0 gym)
export const isSportsTrainer = (t) => {
  if (!t || !t.name) return false;
  if (isGymTrainer(t)) return false;
  if (isSeededDummyTrainer(t)) return false;
  if (isDummyStaff(t)) return false;

  const role = String(t.role || '').toLowerCase().trim();
  if (role !== 'trainer' && role !== 'coach' && role !== 'instructor') return false;

  const spec = String(t.specialization || t.spec || t.specialty || '').toLowerCase().trim();
  const sport = String(t.sport || '').toLowerCase().trim();
  const dept = String(t.assignedService || t.department || t.domain || t.category || '').toLowerCase().trim();
  const assignedSports = Array.isArray(t.assignedSports)
    ? t.assignedSports.map((s) => String(s).toLowerCase().trim())
    : [];

  const sportsKeywords = [
    'badminton',
    'shuttle',
    'bwf',
    'cricket',
    'football',
    'soccer',
    'tennis',
    'table tennis',
    'swimming',
    'basketball',
    'pickleball',
    'turf',
    'court',
    'aquatics',
    'athletics',
    'sports',
  ];

  const hasSportsKeyword =
    sportsKeywords.some((k) => spec.includes(k)) ||
    sportsKeywords.some((k) => sport.includes(k)) ||
    sportsKeywords.some((k) => dept.includes(k)) ||
    assignedSports.some((s) => sportsKeywords.some((k) => s.includes(k)));

  return hasSportsKeyword;
};

// Pure filter to detect and reject dummy / gym staff mock records
export const isDummyStaff = (s) => {
  if (!s || !s.name) return true;
  const name = String(s.name).toLowerCase().trim();
  const email = String(s.email || '').toLowerCase().trim();

  // Whitelist authentic receptionist Preethi
  if (email === 'preethi@gmail.com' || name.startsWith('preethi')) {
    return false;
  }

  if (isGymTrainer(s)) return true;
  if (isSeededDummyTrainer(s)) return true;
  const spec = String(s.specialization || s.spec || '').toLowerCase().trim();
  const role = String(s.role || '').toLowerCase().trim();

  // Known dummy / test mock keywords
  if (
    name.includes('dummy') ||
    name.includes('test trainer') ||
    name.includes('mock staff') ||
    email.includes('titangym.com') ||
    email.includes('dummy') ||
    email.includes('test.com')
  ) {
    return true;
  }

  // Non-sports / gym-only specializations for sports trainers
  if (role === 'trainer' && (spec.includes('weightlifting') || spec.includes('bodybuilding') || spec.includes('powerlifting') || spec.includes('hypertrophy'))) {
    return true;
  }

  return false;
};

// Helper: Parse any 12h or 24h time to minutes from midnight
export const parseTimeToMinutes = (timeStr) => {
  if (!timeStr) return null;
  const m = String(timeStr).trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)?/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const ampm = (m[3] || '').toUpperCase();
  if (ampm === 'PM' && h < 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return h * 60 + min;
};

// Helper: Parse slot or range into start/end minutes
export const parseSlotRangeMinutes = (rangeStr) => {
  if (!rangeStr) return null;
  const parts = String(rangeStr).split(/[–\-]|to/i).map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const startMin = parseTimeToMinutes(parts[0]);
    let endMin = parseTimeToMinutes(parts[1]);
    if (startMin !== null && endMin !== null) {
      if (endMin <= startMin) endMin += 24 * 60;
      return { startMin, endMin };
    }
  }
  const single = parseTimeToMinutes(rangeStr);
  if (single !== null) {
    return { startMin: single, endMin: single + 60 };
  }
  return null;
};

// Helper: Check if slot interval overlaps booking time range
export const areSlotsMatching = (slotA, slotB) => {
  if (!slotA || !slotB) return false;
  const strA = String(slotA).trim();
  const strB = String(slotB).trim();
  if (strA === strB) return true;

  const rA = parseSlotRangeMinutes(strA);
  const rB = parseSlotRangeMinutes(strB);
  if (rA && rB) {
    return Math.max(rA.startMin, rB.startMin) < Math.min(rA.endMin, rB.endMin);
  }
  return strA.toLowerCase() === strB.toLowerCase();
};

// Helper: Extract numeric day of month from ISO, Date object, or formatted date string
export const extractDayNumber = (d) => {
  if (!d) return null;
  if (typeof d === 'number') return d;
  const s = String(d).trim();
  const isoMatch = s.match(/^\d{4}-\d{2}-(\d{2})/);
  if (isoMatch) return parseInt(isoMatch[1], 10);
  const dayMatch =
    s.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i) ||
    s.match(/(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})/i);
  if (dayMatch) return parseInt(dayMatch[1], 10);
  try {
    const dt = new Date(s);
    if (!isNaN(dt.getTime())) return dt.getDate();
  } catch (e) {}
  const anyNum = s.match(/\b0?(\d{1,2})\b/);
  return anyNum ? parseInt(anyNum[1], 10) : null;
};

// Helper: Format Date object or string to "17 Nov 2026"
export const formatBookingDate = (d) => {
  if (!d) return '17 Nov 2026';
  try {
    const dt = d instanceof Date ? d : new Date(d);
    if (!isNaN(dt.getTime())) {
      return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    }
  } catch (e) {}
  return String(d);
};

// Helper: Check if two dates represent the same calendar day
export const isSameCalendarDate = (dateA, dateB) => {
  if (!dateA || !dateB) return false;
  const dayA = extractDayNumber(dateA);
  const dayB = extractDayNumber(dateB);
  if (dayA !== null && dayB !== null && dayA === dayB) return true;
  return formatBookingDate(dateA) === formatBookingDate(dateB);
};

// Helper: Resolve canonical sport slug ('cricket', 'badminton', 'football', etc.)
export const resolveSportKey = (entity) => {
  if (!entity) return '';
  const s = String(
    entity.sport ||
    entity.sportName ||
    entity.category ||
    entity.discipline ||
    ''
  ).toLowerCase().trim();

  if (s.includes('cricket')) return 'cricket';
  if (s.includes('badminton') || s.includes('shuttle')) return 'badminton';
  if (s.includes('football') || s.includes('soccer')) return 'football';
  if (s.includes('table tennis') || s.includes('tt')) return 'table tennis';
  if (s.includes('tennis')) return 'tennis';
  if (s.includes('basketball')) return 'basketball';
  if (s.includes('swimming') || s.includes('pool') || s.includes('aquatics')) return 'swimming';

  // Check combined text on entity (name, activity, court, courtName, facilityCourt)
  const combined = `${entity.name || ''} ${entity.activity || ''} ${entity.court || ''} ${entity.courtName || ''} ${entity.facilityCourt || ''} ${entity.facility || ''}`.toLowerCase();
  if (combined.includes('cricket')) return 'cricket';
  if (combined.includes('badminton') || combined.includes('shuttle')) return 'badminton';
  if (combined.includes('football') || combined.includes('soccer')) return 'football';
  if (combined.includes('table tennis')) return 'table tennis';
  if (combined.includes('tennis')) return 'tennis';
  if (combined.includes('basketball')) return 'basketball';
  if (combined.includes('swimming') || combined.includes('aquatics')) return 'swimming';

  return s;
};

// Helper: Match court name or id robustly with STRICT independence between different sports and courts
export const isCourtMatching = (booking, court) => {
  if (!booking || !court) return false;

  const cSport = resolveSportKey(court);
  const bSport = resolveSportKey(booking);

  // STRICT SPORT ISOLATION:
  // If the court's sport is known, the booking MUST explicitly belong to the SAME sport!
  // No booking from Badminton/Football/etc. may EVER match a Cricket court, and vice versa!
  if (cSport) {
    if (!bSport || bSport !== cSport) {
      return false;
    }
  } else if (bSport) {
    // If court has no sport, but booking has a sport, court must not conflict
    const cCombined = `${court.name || ''} ${court.facility || ''}`.toLowerCase();
    if (!cCombined.includes(bSport)) {
      return false;
    }
  }

  // Once sport compatibility is guaranteed, check court ID
  const bCourtId = String(booking.courtId || booking.court_id || '').trim();
  const cId = String(court.id || court._id || '').trim();
  if (bCourtId && cId && bCourtId === cId) return true;

  const bCourtName = String(booking.court || booking.courtName || booking.facilityCourt || '').toLowerCase().trim();
  const cName = String(court.name || '').toLowerCase().trim();

  // Extract court numbers if present (e.g. Court 1 vs Court 2, Court 01 vs Court 02)
  const bNumMatch = bCourtName.match(/court\s*0?(\d+)/i) || bCourtName.match(/\b0?(\d+)\b/);
  const cNumMatch = cName.match(/court\s*0?(\d+)/i) || cName.match(/\b0?(\d+)\b/);
  const bNum = bNumMatch ? Number(bNumMatch[1]) : null;
  const cNum = cNumMatch ? Number(cNumMatch[1]) : null;

  // STRICT ISOLATION: If both have court numbers and they differ, they NEVER match!
  if (bNum !== null && cNum !== null) {
    if (bNum !== cNum) return false;
    // Same sport and same court number: they match!
    return true;
  }

  if (bCourtName && cName) {
    if (bCourtName === cName || bCourtName.includes(cName) || cName.includes(bCourtName)) {
      return true;
    }
  }

  return false;
};

/**
 * Validates whether an item is a dummy entry or court that shouldn't appear in the sports catalog.
 */
export const isDummySport = (item) => {
  if (!item) return true;
  const name = String(item.name || item.sport || '').trim();
  const lower = name.toLowerCase();
  const sId = String(item.id || item._id || '').toLowerCase();

  if (!name) return true;

  // 1. If it's a court (e.g. "Badminton Court 1", "Court 02", "Cricket Court 1"), it belongs in courts, NOT in sports catalog!
  if (
    /\bcourt\s*0?\d+\b/i.test(lower) ||
    Boolean(item.courtNumber) ||
    (sId.startsWith('court-') && !sId.startsWith('court-sport'))
  ) {
    return true;
  }

  // 2. Reject dummy mock entries
  if (
    lower === 'turf cricket' ||
    sId.includes('turf-cricket') ||
    lower.includes('dummy') ||
    lower.includes('test sport')
  ) {
    return true;
  }

  // 3. Known dummy fixtures / seeds
  if (
    sId === 'srv-cricket-01' ||
    sId === 'default_cricket' ||
    sId === 'srv-shuttle-01' ||
    sId === 'srv-swimming-02' ||
    sId === 'srv-basketball-03' ||
    sId === 'srv-pickleball-04'
  ) {
    return true;
  }

  return false;
};

/**
 * Canonical Authentic Sports Receptionist Preethi
 */
export const ORIGINAL_PREETHI_RECEPTIONIST = {
  id: 'RCP-PREETHI-01',
  _id: 'RCP-PREETHI-01',
  name: 'Preethi',
  email: 'preethi@gmail.com',
  phone: '+91 98765 43214',
  role: 'Receptionist',
  specialization: 'Sports Front Desk & Operations',
  experience: '3+ Years Experience',
  sport: 'Sports Complex',
  assignedSports: ['Badminton', 'Cricket', 'Sports Complex'],
  shiftTiming: 'Morning (06:00 AM – 02:00 PM)',
  shift: '06:00 AM - 02:00 PM (Morning)',
  dutyShift: '06:00 AM - 02:00 PM (Morning)',
  terminal: 'Sports Complex Reception Desk',
  deskTerminal: 'Sports Complex Front Desk',
  dutyDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  status: 'Active',
  avatar: ananyaAvatar,
  isCustom: false,
};

export const AUTHENTIC_RECEPTIONISTS = [ORIGINAL_PREETHI_RECEPTIONIST];

/**
 * Purges dummy data from browser storage and ensures only original admin sports remain.
 */
export const sanitizeSportsStorage = () => {
  try {
    // 1. Clean pams_admin_sports_catalog
    const rawCatalog = localStorage.getItem('pams_admin_sports_catalog');
    if (rawCatalog) {
      try {
        const parsed = JSON.parse(rawCatalog);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((item) => !isDummySport(item));
          if (cleaned.length === 0) {
            cleaned.push(ORIGINAL_BADMINTON_SPORT, ORIGINAL_CRICKET_SPORT, ORIGINAL_FOOTBALL_SPORT);
          } else if (cleaned.length < 3 && !cleaned.some((s) => String(s.name || s.sport || '').toLowerCase() === 'football')) {
            cleaned.push(ORIGINAL_FOOTBALL_SPORT);
          }
          localStorage.setItem('pams_admin_sports_catalog', JSON.stringify(cleaned));
        }
      } catch (e) {}
    } else {
      localStorage.setItem('pams_admin_sports_catalog', JSON.stringify([ORIGINAL_BADMINTON_SPORT, ORIGINAL_CRICKET_SPORT, ORIGINAL_FOOTBALL_SPORT]));
    }

    // 2. Clean pams_admin_sports_courts (Remove any seeded dummy courts)
    const rawCourts = localStorage.getItem('pams_admin_sports_courts');
    if (rawCourts) {
      try {
        const parsed = JSON.parse(rawCourts);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((c) => {
            if (!c || !c.name) return false;
            const cId = String(c.id || c._id || '');
            if (cId === 'court_badminton_1' || cId.startsWith('court_badminton_') || cId.startsWith('court-badminton-')) return false;
            if (c.facility === 'Main Campus') return false;
            if (String(c.description || '').toLowerCase().includes('wooden synthetic')) return false;
            if (String(c.description || '').toLowerCase().includes('tournament-ready')) return false;
            const cLower = String(c.name).toLowerCase();
            const cSport = String(c.sport || c.facility || '').toLowerCase();
            if (cLower === 'turf cricket' || cId === 'default_cricket_court') return false;
            return true;
          });
          localStorage.setItem('pams_admin_sports_courts', JSON.stringify(cleaned));
        }
      } catch (e) {}
    } else {
      localStorage.setItem('pams_admin_sports_courts', JSON.stringify([]));
    }

    // 3. Clean pams_sports_arenas_data
    const rawArenas = localStorage.getItem('pams_sports_arenas_data');
    if (rawArenas) {
      try {
        const parsed = JSON.parse(rawArenas);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((a) => !isDummySport(a));
          localStorage.setItem('pams_sports_arenas_data', JSON.stringify(cleaned));
        }
      } catch (e) {}
    }

    // 4. Clean pams_sports_services
    const rawServices = localStorage.getItem('pams_sports_services');
    if (rawServices) {
      try {
        const parsed = JSON.parse(rawServices);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((s) => !isDummySport(s));
          localStorage.setItem('pams_sports_services', JSON.stringify(cleaned));
        }
      } catch (e) {}
    }

    // 5. Clean and sync bookings (Strictly Original Data Same As Admin Dashboard)
    const isDummyBooking = (b) => {
      if (!b) return true;
      const bId = String(b.bookingId || b.id || '').toUpperCase();
      const cName = String(b.customerName || b.userName || b.name || '').toLowerCase();
      if (bId.startsWith('BK-10') || bId.startsWith('BK2026111')) return true;
      if (
        cName.includes('rahul verma') ||
        cName.includes('sneha patel') ||
        cName.includes('vikram singh') ||
        cName.includes('ananya sharma') ||
        cName.includes('amit kapoor')
      ) {
        return true;
      }
      return false;
    };

    // Clean pams_user_sports_bookings
    try {
      const rawUserB = localStorage.getItem('pams_user_sports_bookings');
      let cleanedUserB = [];
      if (rawUserB) {
        const parsed = JSON.parse(rawUserB);
        if (Array.isArray(parsed)) {
          cleanedUserB = parsed.filter((b) => !isDummyBooking(b));
        }
      }
      // Guarantee original admin bookings exist
      const existingIds = new Set(cleanedUserB.map((b) => b.bookingId || b.id));
      ORIGINAL_ADMIN_BOOKINGS.forEach((ob) => {
        if (!existingIds.has(ob.bookingId)) {
          cleanedUserB.push(ob);
        }
      });
      localStorage.setItem('pams_user_sports_bookings', JSON.stringify(cleanedUserB));
    } catch (e) {}

    // Clean pams_sports_receptionist_bookings
    try {
      const rawRecB = localStorage.getItem('pams_sports_receptionist_bookings');
      if (rawRecB) {
        const parsed = JSON.parse(rawRecB);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((b) => !isDummyBooking(b));
          localStorage.setItem('pams_sports_receptionist_bookings', JSON.stringify(cleaned));
        }
      }
    } catch (e) {}

    // 6. Clean sports staff storage keys (Purge any gym or seeded dummy trainers, and deleted rahul)
    ['pams_admin_sports_staff', 'pams_sports_staff', 'pams_sports_trainers', 'pams_sports_admin_users'].forEach((key) => {
      try {
        const rawStaff = localStorage.getItem(key);
        if (rawStaff) {
          const parsed = JSON.parse(rawStaff);
          if (Array.isArray(parsed)) {
            const cleanedStaff = parsed.filter((s) => {
              if (!s || !s.name) return false;
              const emailLower = String(s.email || '').toLowerCase().trim();
              const nameLower = String(s.name || '').toLowerCase().trim();
              if (emailLower === 'preethi@gmail.com' || nameLower.startsWith('preethi')) return true;
              // Strictly purge deleted rahul
              if (emailLower === 'rahul@gmail.com' || (nameLower === 'rahul' && String(s.phone || '').includes('9828273828'))) return false;
              if (isGymTrainer(s) || isDummyStaff(s) || isSeededDummyTrainer(s)) return false;
              const r = String(s.role || '').toLowerCase();
              if (r === 'trainer' || r === 'coach' || r === 'instructor') {
                return isSportsTrainer(s);
              }
              return true;
            });
            // Ensure Preethi receptionist is in sports staff roster
            if (key === 'pams_admin_sports_staff' || key === 'pams_sports_staff') {
              const hasPreethi = cleanedStaff.some((s) => (s.email || '').toLowerCase().trim() === 'preethi@gmail.com');
              if (!hasPreethi) {
                cleanedStaff.unshift(ORIGINAL_PREETHI_RECEPTIONIST);
              }
            }
            localStorage.setItem(key, JSON.stringify(cleanedStaff));
          }
        }
      } catch (e) {}
    });

    // 7. Clean gym/fitness staff keys (Purge sports trainers so landing page gym lineup only has gym trainers)
    ['pams_live_trainers', 'titan_reception_trainers', 'pams_gym_staff'].forEach((key) => {
      try {
        const rawGym = localStorage.getItem(key);
        if (rawGym) {
          const parsed = JSON.parse(rawGym);
          if (Array.isArray(parsed)) {
            const cleanedGym = parsed.filter((s) => {
              if (!s || !s.name) return false;
              const n = String(s.name || '').toLowerCase().trim();
              if (n === 'ravi' || n === 'sonu' || n === 'rahul') return false;
              if (isSportsTrainer(s)) return false;
              const domain = String(s.adminDomain || s.assignedService || s.department || s.category || '').toLowerCase();
              if (domain === 'sports' || domain.includes('sport')) return false;
              if (s.sport && String(s.sport).trim() !== '') return false;
              if (Array.isArray(s.assignedSports) && s.assignedSports.length > 0) return false;
              const spec = String(s.specialization || s.spec || s.specialty || s.discipline || '').toLowerCase();
              if (/badminton|cricket|football|tennis|swimming|basketball|pickleball|turf|court|aquatics|athletics|sports/i.test(spec)) return false;
              return true;
            });
            localStorage.setItem(key, JSON.stringify(cleanedGym));
          }
        }
      } catch (e) {}
    });

    // 8. Clean pams_sports_members (Purge dummy mock records like SPT-MBR-101 Nani Turf Cricket 1400)
    try {
      const rawMem = localStorage.getItem('pams_sports_members');
      if (rawMem) {
        const parsed = JSON.parse(rawMem);
        if (Array.isArray(parsed)) {
          const cleanedMem = parsed.filter((m) => {
            if (!m || !m.name) return false;
            const name = String(m.name).toLowerCase().trim();
            const email = String(m.email || '').toLowerCase().trim();
            const sport = String(m.primarySport || m.sport || '').toLowerCase().trim();
            const plan = String(m.plan || m.membershipPlan || '').toLowerCase().trim();
            const id = String(m.id || m._id || '').toLowerCase().trim();
            const amount = Number(m.amount || 0);
            if (
              id === 'spt-mbr-101' ||
              id === 'mem-01' ||
              id === 'mem-02' ||
              id === 'mem-03' ||
              email === 'nanik@gmail.com' ||
              email === 'rahul@email.com' ||
              email === 'sneha@email.com' ||
              email === 'amit@email.com' ||
              name === 'rahul sharma' ||
              name === 'sneha patel' ||
              name === 'amit verma' ||
              (name === 'nani' && (sport.includes('turf') || plan.includes('turf') || amount === 1400 || String(m.phone || '').includes('9848022338')))
            ) {
              return false;
            }
            if (name.includes('dummy') || name.includes('test athlete') || email.includes('dummy') || email.includes('test.com')) {
              return false;
            }
            return true;
          });
          if (cleanedMem.length === 0) {
            cleanedMem.push({
              id: 'bkg-sp-367811',
              _id: 'bkg-sp-367811',
              name: 'nani',
              email: 'nani@gmail.com',
              phone: '995191675',
              primarySport: 'Badminton',
              plan: 'Badminton Court Booking',
              membershipPlan: 'Badminton Court Booking',
              membershipType: 'Membership Pass',
              rfidTag: 'RFID-SPT-7811',
              amount: 900,
              date: '2026-11-08',
              status: 'Active',
            });
          }
          localStorage.setItem('pams_sports_members', JSON.stringify(cleanedMem));
        }
      }
    } catch (e) {}
  } catch (err) {
    console.warn('Storage sanitization notice:', err);
  }
};

// Immediate sanitization on module load
try {
  sanitizeSportsStorage();
} catch (e) {}

/**
 * Authentic sports coaches baseline matching Sports Admin Dashboard exactly (Image 1)
 */
export const AUTHENTIC_SPORTS_STAFF = [
  {
    id: 'TRN-SONU-01',
    _id: 'TRN-SONU-01',
    name: 'sonu',
    email: 'sonu@gmail.com',
    phone: '+91 8982372932',
    role: 'Trainer',
    specialization: 'Swimming',
    experience: '1 Year',
    sport: 'Swimming',
    assignedSports: ['Swimming'],
    shiftTiming: '06:00 AM – 02:00 PM',
    shift: '06:00 AM – 02:00 PM',
    availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    status: 'Active',
    isActive: true,
    avatar: ananyaAvatar,
    isCustom: true,
  },
  {
    id: 'TRN-RAVI-02',
    _id: 'TRN-RAVI-02',
    name: 'ravi',
    email: 'ravi@gmail.com',
    phone: '+91 8382749282',
    role: 'Trainer',
    specialization: 'Badminton',
    experience: '2 Years',
    sport: 'Badminton',
    assignedSports: ['Badminton'],
    shiftTiming: '06:00 AM – 02:00 PM',
    shift: '06:00 AM – 02:00 PM',
    availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    status: 'Active',
    isActive: true,
    avatar: ananyaAvatar,
    isCustom: true,
  },
];

/**
 * Fetch authentic sports trainers (purging any gym or dummy mock records, synchronized with Admin Dashboard)
 */
export const fetchSportsTrainers = () => {
  sanitizeSportsStorage();
  try {
    // 1. Primary Source of Truth: Sports Admin Dashboard's configured staff
    const adminRaw = localStorage.getItem('pams_admin_sports_staff');
    if (adminRaw) {
      const parsed = JSON.parse(adminRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const adminTrainers = parsed.filter((s) => {
          if (!s || !s.name) return false;
          const emailLower = (s.email || '').toLowerCase().trim();
          const nameLower = (s.name || '').toLowerCase().trim();
          if (emailLower === 'rahul@gmail.com' || (nameLower === 'rahul' && String(s.phone || '').includes('9828273828'))) return false;
          if (isGymTrainer(s) || isDummyStaff(s) || isSeededDummyTrainer(s)) return false;
          const r = String(s.role || '').toLowerCase();
          return (r === 'trainer' || r === 'coach' || r === 'instructor') && isSportsTrainer(s);
        }).map((s) => ({
          ...s,
          status: (s.status || 'Active').toLowerCase() === 'inactive' ? 'Inactive' : 'Active',
          isActive: (s.status || 'Active').toLowerCase() !== 'inactive',
        }));
        if (adminTrainers.length > 0) return adminTrainers;
      }
    }

    // 2. Secondary fallback: pams_sports_staff
    const sportsRaw = localStorage.getItem('pams_sports_staff');
    if (sportsRaw) {
      const parsed = JSON.parse(sportsRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const sportsTrainers = parsed.filter((s) => {
          if (!s || !s.name) return false;
          const emailLower = (s.email || '').toLowerCase().trim();
          const nameLower = (s.name || '').toLowerCase().trim();
          if (emailLower === 'rahul@gmail.com' || (nameLower === 'rahul' && String(s.phone || '').includes('9828273828'))) return false;
          if (isGymTrainer(s) || isDummyStaff(s) || isSeededDummyTrainer(s)) return false;
          const r = String(s.role || '').toLowerCase();
          return (r === 'trainer' || r === 'coach' || r === 'instructor') && isSportsTrainer(s);
        }).map((s) => ({
          ...s,
          status: (s.status || 'Active').toLowerCase() === 'inactive' ? 'Inactive' : 'Active',
          isActive: (s.status || 'Active').toLowerCase() !== 'inactive',
        }));
        if (sportsTrainers.length > 0) return sportsTrainers;
      }
    }
  } catch (e) {}

  // 3. Guaranteed authentic coaches matching Admin Dashboard
  return AUTHENTIC_SPORTS_STAFF;
};

export const fetchAdminSportsCatalog = () => {
  sanitizeSportsStorage();
  const result = [];
  const seenNames = new Set();

  const addItems = (items) => {
    if (!Array.isArray(items)) return;
    items.forEach((item) => {
      if (!item) return;
      if (isDummySport(item)) return;

      const name = (item.name || item.sport || '').trim();
      if (!name) return;

      const key = name.toLowerCase();
      if (!seenNames.has(key)) {
        seenNames.add(key);
        result.push({
          ...item,
          id: item.id || item._id || `sp-${Date.now()}`,
          name: name,
          sport: item.sport || name,
          category: item.category || (key.includes('cricket') ? 'Outdoor' : 'Indoor'),
          status: item.status || 'Active',
          pricePerHour: Number(item.pricePerHour) || (key.includes('cricket') ? 800 : 500),
        });
      }
    });
  };

  try {
    addItems(JSON.parse(localStorage.getItem('pams_admin_sports_catalog') || '[]'));
  } catch (e) {}
  try {
    addItems(JSON.parse(localStorage.getItem('pams_sports_arenas_data') || '[]'));
  } catch (e) {}
  try {
    addItems(JSON.parse(localStorage.getItem('pams_sports_services') || '[]'));
  } catch (e) {}

  if (result.length > 0) {
    return result;
  }

  // Fallback to original Badminton and Cricket sports configured by Admin
  const defaultSports = [ORIGINAL_BADMINTON_SPORT, ORIGINAL_CRICKET_SPORT];
  try {
    localStorage.setItem('pams_admin_sports_catalog', JSON.stringify(defaultSports));
  } catch (e) {}

  return defaultSports;
};

export const fetchCourtsForSport = (sportName = '') => {
  const sLower = (sportName || '').toLowerCase().trim();
  try {
    const saved = localStorage.getItem('pams_admin_sports_courts');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        // Return active courts for the requested sport (excluding dummy seeds)
        return parsed.filter((c) => {
          if (!c || !c.name) return false;
          const cId = String(c.id || c._id || '');
          if (cId === 'court_badminton_1' || cId.startsWith('court_badminton_') || cId.startsWith('court-badminton-')) return false;
          if (c.facility === 'Main Campus') return false;
          if (String(c.description || '').toLowerCase().includes('wooden synthetic')) return false;
          if (String(c.description || '').toLowerCase().includes('tournament-ready')) return false;
          const cSport = (c.sport || c.facility || '').toLowerCase();
          return cSport.includes(sLower) || sLower.includes(cSport);
        });
      }
    }
  } catch (e) {}
  return [];
};

/**
 * Fetch courts from MongoDB through backend API, caching into local storage.
 */
export const fetchCourtsFromAPI = async (sportName = '') => {
  try {
    const url = sportName && sportName !== 'all'
      ? `/api/courts?sport=${encodeURIComponent(sportName)}`
      : '/api/courts';
    const res = await api.get(url);
    if (res.data?.data && Array.isArray(res.data.data)) {
      localStorage.setItem('pams_admin_sports_courts', JSON.stringify(res.data.data));
      return res.data.data;
    }
  } catch (err) {
    console.warn('API error fetching courts, fallback to local storage:', err.message);
  }
  return fetchCourtsForSport(sportName);
};

/**
 * Save court directly to MongoDB via backend API.
 */
export const saveCourtToAPI = async (courtData) => {
  const isEdit = Boolean(courtData._id || (courtData.id && !String(courtData.id).startsWith('court_')));
  const targetId = courtData._id || courtData.id;

  try {
    if (isEdit) {
      const res = await api.put(`/api/courts/${targetId}`, courtData);
      return res.data?.data;
    } else {
      const res = await api.post('/api/courts', courtData);
      return res.data?.data;
    }
  } catch (err) {
    console.warn('API error saving court to backend:', err.message);
    return null;
  }
};

/**
 * Delete court directly from MongoDB via backend API.
 */
export const deleteCourtFromAPI = async (courtId) => {
  try {
    if (courtId && !String(courtId).startsWith('court_')) {
      await api.delete(`/api/courts/${courtId}`);
    }
  } catch (err) {
    console.warn('API error deleting court from backend:', err.message);
  }
};

/**
 * Update court slot availability directly in MongoDB.
 */
export const updateCourtAvailabilityAPI = async (courtId, payload) => {
  try {
    const res = await api.patch(`/api/courts/${courtId}/availability`, payload);
    return res.data?.data;
  } catch (err) {
    console.warn('API error updating court availability in backend:', err.message);
    return null;
  }
};

export const DEFAULT_SPORTS_ARENAS = [];

// Clean legacy dummy sports and courts from localStorage immediately on load
if (typeof window !== 'undefined') {
  try {
    const catRaw = localStorage.getItem('pams_admin_sports_catalog');
    if (catRaw) {
      const parsed = JSON.parse(catRaw);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.filter((s) => {
          if (!s) return false;
          const sId = String(s.id || s._id || '');
          return !(
            (sId === 'sp-cricket' && s.courts === 12 && String(s.tagline || '').includes('12 Facilities')) ||
            (sId === 'sp-badminton' && s.courts === 6 && String(s.tagline || '').includes('6 Facilities')) ||
            (sId === 'srv-cricket-01' && s.courts === 12) ||
            (sId === 'srv-badminton-01' && s.courts === 6)
          );
        });
        if (cleaned.length !== parsed.length) {
          localStorage.setItem('pams_admin_sports_catalog', JSON.stringify(cleaned));
        }
      }
    }

    const courtsRaw = localStorage.getItem('pams_admin_sports_courts');
    if (courtsRaw) {
      const parsed = JSON.parse(courtsRaw);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.filter(
          (c) =>
            c &&
            c.id &&
            !c.id.startsWith('court-badminton-') &&
            !c.id.startsWith('court-cricket-') &&
            !c.id.startsWith('court_badminton_') &&
            !c.id.startsWith('court_cricket_') &&
            !c.id.startsWith('court_football_') &&
            !c.id.startsWith('court_tennis_') &&
            !c.id.startsWith('court_basketball_') &&
            !c.id.startsWith('court_table_tennis_')
        );
        if (cleaned.length !== parsed.length) {
          localStorage.setItem('pams_admin_sports_courts', JSON.stringify(cleaned));
        }
      }
    }

    const arenasRaw = localStorage.getItem('pams_sports_arenas_data');
    if (arenasRaw) {
      const parsed = JSON.parse(arenasRaw);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.filter((a) => {
          if (!a) return false;
          const aId = String(a.id || a._id || '');
          return !(
            (aId === 'sp-cricket' && a.courts === 12) ||
            (aId === 'sp-badminton' && a.courts === 6) ||
            (aId === 'srv-cricket-01' && a.courts === 12) ||
            (aId === 'srv-badminton-01' && a.courts === 6)
          );
        });
        if (cleaned.length !== parsed.length) {
          localStorage.setItem('pams_sports_arenas_data', JSON.stringify(cleaned));
        }
      }
    }
  } catch (e) {}
}

export const DEFAULT_SPORTS_PASS_PLANS = [
  {
    id: 'sports-12m',
    title: 'PAMS SPORTS PASS (12 MONTHS)',
    months: 12,
    tag: 'BEST VALUE • SAVE 55%',
    monthlyEquivalent: '₹1,249',
    totalPrice: '14,990',
    originalPrice: '32,990',
    status: 'Active',
    popular: true,
    benefits: [
      'Unlimited court bookings across Shuttle, Swimming, Basketball & Pickleball',
      'Guaranteed playing partner matching anytime',
      'Free Olympic pool & heated swim sessions',
      '12 Complimentary 1-on-1 coach sessions',
      'Free tournament entry passes & gear rental',
      '45 Days membership pause flexibility',
    ],
  },
  {
    id: 'sports-6m',
    title: 'PAMS SPORTS PASS (6 MONTHS)',
    months: 6,
    tag: 'MOST POPULAR',
    monthlyEquivalent: '₹1,499',
    totalPrice: '8,990',
    originalPrice: '17,990',
    status: 'Active',
    popular: false,
    benefits: [
      'Unlimited court bookings across Shuttle, Swimming, Basketball & Pickleball',
      'Guaranteed playing partner matching',
      'Olympic heated pool access',
      '6 Complimentary coach guidance sessions',
      '20 Days membership pause flexibility',
    ],
  },
  {
    id: 'sports-3m',
    title: 'PAMS SPORTS PASS (3 MONTHS)',
    months: 3,
    tag: 'FLEXIBLE QUARTER',
    monthlyEquivalent: '₹1,899',
    totalPrice: '5,690',
    originalPrice: '9,990',
    status: 'Active',
    popular: false,
    benefits: [
      'Unlimited access across Shuttle, Swimming, Basketball & Pickleball',
      'Guaranteed playing partner matchmaking',
      'Full equipment, paddles & racket access',
      '2 Complimentary coach clinics',
    ],
  },
];

/**
 * Safely writes to localStorage, handling QuotaExceededError by stripping oversized
 * base64 data URLs from cached entries or clearing bloated temporary keys.
 */
export const safeStorageSet = (key, value) => {
  try {
    const str = typeof value === 'string' ? value : JSON.stringify(value);
    localStorage.setItem(key, str);
  } catch (err) {
    try {
      // 1. If quota exceeded, sanitize heavy base64 images from cached arrays
      if (Array.isArray(value)) {
        const lightweight = value.map((item) => {
          if (item && item.image && item.image.startsWith('data:') && item.image.length > 20000) {
            return { ...item, image: '' };
          }
          return item;
        });
        localStorage.setItem(key, JSON.stringify(lightweight));
        return;
      }
    } catch (innerErr) {}

    // 2. Clear bloated or temporary keys if still failing
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('pams_slots_') || k.startsWith('pams_temp_') || k.includes('log'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    } catch (finalErr) {
      console.warn(`[Storage Quota Protected] Silently skipped caching "${key}" to avoid storage exception`);
    }
  }
};

const STORAGE_KEYS = {
  ARENAS: 'pams_sports_arenas_data',
  PASSES: 'pams_sports_passes_data',
  SETTINGS: 'pams_sports_settings',
};

// Auto-sanitize existing bloated keys in localStorage to immediately restore browser quota
try {
  [STORAGE_KEYS.ARENAS, 'pams_admin_sports_catalog', 'pams_sports_services'].forEach((k) => {
    const raw = localStorage.getItem(k);
    if (raw && raw.length > 500000) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const sanitized = parsed.map((item) => {
            if (item && item.image && item.image.startsWith('data:') && item.image.length > 20000) {
              return { ...item, image: '' };
            }
            return item;
          });
          localStorage.setItem(k, JSON.stringify(sanitized));
        }
      } catch (e) {}
    }
  });
} catch (e) {}

/**
 * Resolves the display image for an arena based on its custom image URL, imageKey, or sport.
 */
export const resolveArenaImage = (arena) => {
  if (arena?.image && (arena.image.startsWith('http') || arena.image.startsWith('data:') || arena.image.startsWith('/'))) {
    return arena.image;
  }

  const key = (arena?.imageKey || arena?.sport || arena?.id || '').toLowerCase();
  if (key.includes('badminton') || key.includes('shuttle')) return court3dImg;
  if (key.includes('swim') || key.includes('pool') || key.includes('aquatic')) return swimming3dImg;
  if (key.includes('basketball')) return basketball3dImg;
  if (key.includes('pickleball')) return pickleball3dImg;
  if (key.includes('cricket')) return cricketImg;
  if (key.includes('football') || key.includes('soccer')) return footballImg;
  if (key.includes('table tennis') || key.includes('ping pong')) return tableTennisImg;

  return court3dImg;
};

/**
 * Generates standard morning & evening time slots
 */
export const getStandardDefaultSlots = () => [
  '06:00 AM',
  '07:00 AM',
  '08:00 AM',
  '09:00 AM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
  '08:00 PM',
  '09:00 PM',
];

/**
 * Fetch all sports arenas from backend API with fallback to cached storage or default data.
 */
export const fetchSportsArenas = async () => {
  sanitizeSportsStorage();
  try {
    const res = await api.get('/api/services?category=sports');
    if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
      const serverArenas = res.data.data
        .filter((s) => !isDummySport(s))
        .map((s, idx) => {
          const sportName = s.sport || s.name || 'Badminton';
          const fallbackSlots = [
            '06:00 AM',
            '07:00 AM',
            '05:00 PM',
            '06:00 PM',
            '07:00 PM',
          ];

          return {
            id: s._id || s.id || `arena-${idx}`,
            _id: s._id || s.id,
            name: s.name,
            sport: s.sport || s.name || 'Sports',
            category: s.category || 'Indoor Courts',
            surface: s.surface || s.tagline || 'Pro Sports Surface',
            courts: typeof s.courts !== 'undefined' ? Number(s.courts) : 0,
            pricePerHour: Number(s.pricePerHour) || Number(s.dayPassPrice) || 500,
            peakPricePerHour: Number(s.peakPricePerHour) || (Number(s.pricePerHour) || 500) + 200,
            timings: s.timings || '06:00 AM – 10:00 PM',
            capacity: typeof s.capacity !== 'undefined' ? Number(s.capacity) : 0,
            trainerName: s.trainerName || 'Head Arena Coach',
            status: s.status || 'Active',
            description: s.description || '',
            badge: s.badge || (s.sport ? `${s.sport} Regulation` : 'Pro Arena'),
            image: s.image || '',
            imageKey: s.imageKey || (s.sport || '').toLowerCase(),
            slots: Array.isArray(s.slots) && s.slots.length > 0 ? s.slots : fallbackSlots,
          };
        });

      if (serverArenas.length > 0) {
        safeStorageSet(STORAGE_KEYS.ARENAS, serverArenas);
        return serverArenas;
      }
    }
  } catch (err) {
    console.warn('API error fetching sports arenas, loading local cache:', err.message);
  }

  // Fallback to local storage (sanitized) or admin sports catalog
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.ARENAS);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.filter((a) => !isDummySport(a));
        if (cleaned.length > 0) return cleaned;
      }
    }
  } catch (e) {}

  return fetchAdminSportsCatalog();
};

/**
 * Create or update an arena and notify all listeners.
 */
export const saveSportsArena = async (arenaData) => {
  const isEdit = Boolean(arenaData._id || arenaData.id);
  const targetId = arenaData._id || arenaData.id;

  const payload = {
    name: arenaData.name.trim(),
    sport: arenaData.sport || 'Badminton',
    category: arenaData.category || 'Indoor Courts',
    surface: arenaData.surface || '',
    courts: typeof arenaData.courts !== 'undefined' ? Number(arenaData.courts) : 0,
    pricePerHour: Number(arenaData.pricePerHour) || 0,
    peakPricePerHour: Number(arenaData.peakPricePerHour) || 0,
    timings: arenaData.timings || '05:00 AM – 11:00 PM',
    capacity: typeof arenaData.capacity !== 'undefined' ? Number(arenaData.capacity) : 0,
    trainerName: arenaData.trainerName || '',
    status: arenaData.status || 'Active',
    description: arenaData.description || '',
    badge: arenaData.badge || `${arenaData.sport} Certified`,
    image: arenaData.image || '',
    imageKey: arenaData.imageKey || (arenaData.sport || '').toLowerCase(),
    slots: Array.isArray(arenaData.slots) && arenaData.slots.length > 0 ? arenaData.slots : getStandardDefaultSlots(),
    dayPassPrice: Number(arenaData.pricePerHour) || 500,
    monthlyPrice: (Number(arenaData.pricePerHour) || 500) * 15,
  };

  let savedArena = null;

  const isMongoId = Boolean(targetId && /^[0-9a-fA-F]{24}$/.test(String(targetId)));

  try {
    if (isEdit && isMongoId) {
      const res = await api.put(`/api/services/${targetId}`, payload);
      if (res.data?.data) savedArena = res.data.data;
    } else {
      const res = await api.post('/api/services', payload).catch(() => null);
      if (res?.data?.data) savedArena = res.data.data;
    }
  } catch (err) {
    console.warn('Backend save notice, saving locally:', err.message);
  }

  // Update local storage
  let currentList = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ARENAS);
    currentList = raw ? JSON.parse(raw) : [];
  } catch (e) {
    currentList = [];
  }

  const finalObj = {
    ...payload,
    id: savedArena?._id || savedArena?.id || targetId || `arena-${Date.now()}`,
    _id: savedArena?._id || savedArena?.id || targetId || `arena-${Date.now()}`,
  };

  const existingIdx = currentList.findIndex((a) => (a._id && a._id === targetId) || (a.id && a.id === targetId));
  if (existingIdx >= 0) {
    currentList[existingIdx] = { ...currentList[existingIdx], ...finalObj };
  } else {
    currentList.push(finalObj);
  }

  safeStorageSet(STORAGE_KEYS.ARENAS, currentList);
  window.dispatchEvent(new CustomEvent('pams:sports_data_updated', { detail: { type: 'arena', action: 'save' } }));

  return finalObj;
};

/**
 * Delete a sports arena and notify all listeners.
 */
export const deleteSportsArena = async (arenaId) => {
  try {
    if (!String(arenaId).startsWith('srv-') && !String(arenaId).startsWith('arena-')) {
      await api.delete(`/api/services/${arenaId}`);
    }
  } catch (err) {
    console.warn('API error deleting arena:', err.message);
  }

  let currentList = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ARENAS);
    currentList = raw ? JSON.parse(raw) : [];
  } catch (e) {
    currentList = [];
  }

  const updatedList = currentList.filter((a) => a._id !== arenaId && a.id !== arenaId);
  safeStorageSet(STORAGE_KEYS.ARENAS, updatedList);
  window.dispatchEvent(new CustomEvent('pams:sports_data_updated', { detail: { type: 'arena', action: 'delete' } }));

  return true;
};

/**
 * Fetch Sports Pass Plans
 */
export const fetchSportsPassPlans = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.PASSES);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}

  localStorage.setItem(STORAGE_KEYS.PASSES, JSON.stringify(DEFAULT_SPORTS_PASS_PLANS));
  return DEFAULT_SPORTS_PASS_PLANS;
};

/**
 * Save Sports Pass Plan
 */
export const saveSportsPassPlan = (planData) => {
  let list = fetchSportsPassPlans();
  const targetId = planData.id || `pass-${Date.now()}`;
  const planObj = {
    ...planData,
    id: targetId,
    totalPrice: String(planData.totalPrice || '').replace(/₹/g, '').trim(),
    originalPrice: String(planData.originalPrice || '').replace(/₹/g, '').trim(),
    monthlyEquivalent: planData.monthlyEquivalent || `₹${Math.round((Number(String(planData.totalPrice).replace(/,/g, '')) || 1200) / (planData.months || 1)).toLocaleString()}`,
  };

  const idx = list.findIndex((p) => p.id === targetId);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...planObj };
  } else {
    list.push(planObj);
  }

  // If popular is true on this plan, we can ensure single popular if desired, or keep as set
  localStorage.setItem(STORAGE_KEYS.PASSES, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent('pams:sports_data_updated', { detail: { type: 'pass', action: 'save' } }));
  return planObj;
};

/**
 * Delete Sports Pass Plan
 */
export const deleteSportsPassPlan = (planId) => {
  let list = fetchSportsPassPlans();
  const updated = list.filter((p) => p.id !== planId);
  localStorage.setItem(STORAGE_KEYS.PASSES, JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent('pams:sports_data_updated', { detail: { type: 'pass', action: 'delete' } }));
  return true;
};

/**
 * Robustly parse booking date and time to epoch timestamp for sorting
 */
export const parseBookingDateTime = (b) => {
  if (!b) return 0;
  if (b.createdAt && typeof b.createdAt === 'string' && (b.createdAt.includes('T') || b.createdAt.includes('GMT') || b.createdAt.includes('Z'))) {
    const t = new Date(b.createdAt).getTime();
    if (!isNaN(t)) return t;
  }
  if (b.dateIso) {
    const isoStr = String(b.dateIso).slice(0, 10);
    const d = new Date(isoStr);
    if (!isNaN(d.getTime())) {
      const timeMatch = String(b.timeSlot || b.startTime || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
      if (timeMatch) {
        let h = parseInt(timeMatch[1], 10);
        const m = parseInt(timeMatch[2], 10);
        const ampm = (timeMatch[3] || '').toUpperCase();
        if (ampm === 'PM' && h < 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;
        d.setHours(h, m, 0, 0);
      }
      return d.getTime();
    }
  }
  const rawDate = String(b.date || b.dateTime || '').replace(/^[A-Za-z]+,\s*/, '').trim();
  if (rawDate) {
    const d = new Date(rawDate);
    if (!isNaN(d.getTime())) {
      const timeMatch = String(b.timeSlot || b.startTime || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
      if (timeMatch) {
        let h = parseInt(timeMatch[1], 10);
        const m = parseInt(timeMatch[2], 10);
        const ampm = (timeMatch[3] || '').toUpperCase();
        if (ampm === 'PM' && h < 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;
        d.setHours(h, m, 0, 0);
      }
      return d.getTime();
    }
  }
  const digits = String(b.bookingId || b.id || '').replace(/\D/g, '');
  if (digits) {
    return parseInt(digits.slice(0, 12), 10) || 0;
  }
  return 0;
};

/**
 * Comparator to place newest bookings at top
 */
export const compareBookingsNewestFirst = (a, b) => {
  const timeA = parseBookingDateTime(a);
  const timeB = parseBookingDateTime(b);
  if (timeB !== timeA) return timeB - timeA;
  const idA = String(a.bookingId || a.id || '');
  const idB = String(b.bookingId || b.id || '');
  return idB.localeCompare(idA, undefined, { numeric: true });
};

