const mongoose = require('mongoose');
const { User, Trainer, Booking } = require('../models');
const { TRAINER_BUSY_STATUSES } = require('../constants/bookingStatuses');

const SPORTS_KEYWORDS = [
  'badminton', 'cricket', 'football', 'soccer', 'tennis', 'table tennis',
  'swimming', 'basketball', 'pickleball', 'turf', 'court', 'aquatics',
  'athletics', 'bwf', 'bcci', 'uefa', 'sports',
];

const SEEDED_DUMMY_NAMES = new Set([
  'vikram rajput',
  'marcus vance',
  'ananya roy',
  'david miller',
  'elena rostova',
  'rahul sharma',
]);

const isSportsTrainerRecord = (t) => {
  if (!t) return false;
  const domain = String(t.trainingCategory || t.adminDomain || t.assignedService || t.department || t.discipline || '').toLowerCase().trim();
  if (domain === 'sports' || domain.includes('sport')) return true;
  if (domain === 'fitness' || domain === 'gym' || domain.includes('gym')) return false;
  const spec = String(t.specialization || t.spec || t.specialty || '').toLowerCase().trim();
  const sport = String(t.sport || '').toLowerCase().trim();
  if (SPORTS_KEYWORDS.some((k) => spec.includes(k) || sport.includes(k))) return true;
  if (Array.isArray(t.assignedSports) && t.assignedSports.length > 0) return true;
  return false;
};

const isSeededDummyTrainer = (t) => {
  if (!t || !t.name) return true;
  const n = String(t.name).toLowerCase().trim();
  const email = String(t.email || '').toLowerCase().trim();
  const exp = String(t.experience || '').toLowerCase();
  if (email === 'trainer@titangym.com' || email === 'trainer@example.com' || email === 'rahul@gmail.com') return true;
  if (n === 'rahul' && String(t.phone || '').includes('9828273828')) return true;
  if (SEEDED_DUMMY_NAMES.has(n)) {
    if (
      exp.includes('bcci level 2') ||
      exp.includes('ex-national') ||
      exp.includes('uefa b') ||
      exp.includes('state gold') ||
      exp.includes('ifbb pro') ||
      exp.includes('crossfit') ||
      !email
    ) {
      return true;
    }
  }
  return false;
};

/**
 * Normalizes a trainer User/Trainer doc into a unified profile object with canonical User._id.
 */
const formatTrainerProfile = (t, resolvedUserId) => {
  const isSports = isSportsTrainerRecord(t);
  const spec = t.specialization || t.specialty || t.spec || (isSports ? 'Sports Coach' : 'Strength & Conditioning Coach');
  return {
    _id: String(resolvedUserId || t._id),
    id: String(resolvedUserId || t._id),
    userId: String(resolvedUserId || t._id),
    name: t.name,
    email: t.email || '',
    phone: t.phone && t.phone !== 'N/A' ? t.phone : 'N/A',
    profileImage: t.profileImage || t.avatar || t.image || '',
    avatar: t.avatar || t.profileImage || t.image || '',
    specialization: spec,
    trainingCategory: isSports ? 'Sports Training' : 'Gym Training',
    category: isSports ? 'sports' : 'gym',
    sport: t.sport || (Array.isArray(t.assignedSports) && t.assignedSports[0]) || '',
    assignedSports: Array.isArray(t.assignedSports) ? t.assignedSports : [],
    experience: t.experience || '5+ Years Experience',
    availability: t.availability || {
      shift: t.shift || t.shiftTiming || '06:00 AM - 02:00 PM',
      days: Array.isArray(t.workingDays) && t.workingDays.length ? t.workingDays : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    },
    shift: t.shift || t.shiftTiming || '06:00 AM - 02:00 PM',
    rating: String(t.rating || '4.9'),
    hourlyRate: Number(t.hourlyRate) || 999,
    status: String(t.status || 'active').toLowerCase() === 'inactive' || t.isActive === false ? 'inactive' : 'available',
    bio: t.bio || '',
  };
};

/**
 * Resolves all active genuine trainers for a category ('gym' | 'sports' | 'all'),
 * always mapping to their canonical User._id so authentication, bookings, chat, and notifications align.
 */
const listUnifiedTrainers = async (categoryFilter = 'all') => {
  const [userTrainers, standaloneTrainers] = await Promise.all([
    User.find({
      role: { $in: ['trainer', 'coach', 'instructor', 'TRAINER', 'COACH'] },
      status: { $nin: ['suspended', 'Suspended'] },
    })
      .select('-password')
      .lean(),
    Trainer.find({ status: { $ne: 'inactive' } }).lean(),
  ]);

  const byEmail = new Map();
  const byId = new Map();
  const list = [];

  for (const u of userTrainers) {
    if (isSeededDummyTrainer(u)) continue;
    const formatted = formatTrainerProfile(u, u._id);
    if (formatted.email) byEmail.set(formatted.email.toLowerCase(), formatted);
    byId.set(formatted.userId, formatted);
    list.push(formatted);
  }

  for (const st of standaloneTrainers) {
    if (isSeededDummyTrainer(st)) continue;
    const stEmail = String(st.email || '').toLowerCase().trim();
    const stUserId = st.userId ? String(st.userId) : '';
    if ((stUserId && byId.has(stUserId)) || (stEmail && byEmail.has(stEmail))) {
      // Merge extra rating/bio onto canonical User trainer if present
      const existing = (stUserId && byId.get(stUserId)) || byEmail.get(stEmail);
      if (existing) {
        if (!existing.profileImage && (st.profileImage || st.image)) {
          existing.profileImage = st.profileImage || st.image;
          existing.avatar = existing.profileImage;
        }
        if (st.rating && Number(st.rating) > 0) existing.rating = String(st.rating);
      }
      continue;
    }
    // Standalone trainer without User link yet (rare)
    const formatted = formatTrainerProfile(st, st.userId || st._id);
    list.push(formatted);
  }

  const lowerCat = String(categoryFilter || 'all').toLowerCase().trim();
  if (lowerCat === 'gym' || lowerCat === 'fitness' || lowerCat.includes('gym')) {
    return list.filter((t) => t.category === 'gym');
  }
  if (lowerCat === 'sports' || lowerCat.includes('sport')) {
    return list.filter((t) => t.category === 'sports');
  }
  return list;
};

/**
 * Resolves a single trainer by User._id OR Trainer._id and returns their canonical User._id + formatted profile.
 */
const resolveCanonicalTrainer = async (idOrUserId) => {
  if (!idOrUserId || !mongoose.Types.ObjectId.isValid(idOrUserId)) return null;

  let userDoc = await User.findById(idOrUserId).select('-password').lean();
  let trainerDoc = null;

  if (!userDoc) {
    trainerDoc = await Trainer.findById(idOrUserId).lean();
    if (trainerDoc) {
      if (trainerDoc.userId) {
        userDoc = await User.findById(trainerDoc.userId).select('-password').lean();
      }
      if (!userDoc && trainerDoc.email) {
        userDoc = await User.findOne({ email: trainerDoc.email.toLowerCase().trim() }).select('-password').lean();
      }
      if (!userDoc && trainerDoc.name) {
        userDoc = await User.findOne({
          name: new RegExp(`^${trainerDoc.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
          role: { $in: ['trainer', 'coach', 'TRAINER', 'COACH'] },
        }).select('-password').lean();
      }
    }
  }

  const source = userDoc || trainerDoc;
  if (!source) return null;
  const canonicalUserId = userDoc ? String(userDoc._id) : String(trainerDoc.userId || trainerDoc._id);
  return formatTrainerProfile(source, canonicalUserId);
};

/**
 * Normalizes a time slot string for comparison (handles en-dash vs hyphen and whitespace).
 */
const normalizeSlotKey = (slotStr = '') =>
  String(slotStr || '')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

/**
 * Normalizes a date input to YYYY-MM-DD when parseable for reliable slot/trainer conflict matching.
 */
const normalizeDateKey = (rawDate) => {
  if (!rawDate) return '';
  const str = String(rawDate).trim();
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  const d = new Date(str);
  if (!isNaN(d.getTime())) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  return str.toLowerCase();
};

/**
 * Checks if a trainer already holds an active booking at the given date & timeSlot.
 */
const findTrainerSlotConflict = async ({ trainerId, date, timeSlot, excludeBookingId = null }) => {
  if (!trainerId || !date || !timeSlot) return null;
  const targetDateKey = normalizeDateKey(date);
  const targetSlotKey = normalizeSlotKey(timeSlot);

  const query = {
    trainerId,
    bookingStatus: { $in: TRAINER_BUSY_STATUSES },
  };
  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const candidates = await Booking.find(query)
    .select('_id bookingId date bookingDate timeSlot customerName trainingProgram bookingStatus')
    .lean();

  return (
    candidates.find((b) => {
      const bDateKey = normalizeDateKey(b.bookingDate || b.date);
      const bSlotKey = normalizeSlotKey(b.timeSlot);
      return bDateKey === targetDateKey && bSlotKey === targetSlotKey;
    }) || null
  );
};

module.exports = {
  isSportsTrainerRecord,
  isSeededDummyTrainer,
  formatTrainerProfile,
  listUnifiedTrainers,
  resolveCanonicalTrainer,
  normalizeSlotKey,
  normalizeDateKey,
  findTrainerSlotConflict,
};
