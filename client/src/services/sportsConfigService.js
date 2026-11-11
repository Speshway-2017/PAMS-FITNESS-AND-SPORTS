import api from '../lib/api';
import court3dImg from '../assets/bento_sports_court.jpg';
import swimming3dImg from '../assets/bento_swimming_3d.jpg';
import basketball3dImg from '../assets/bento_basketball_3d.jpg';
import pickleball3dImg from '../assets/bento_pickleball_3d.jpg';
import cricketImg from '../assets/cricket_action.jpg';
import footballImg from '../assets/football_action.jpg';
import tableTennisImg from '../assets/bento_table_tennis.jpg';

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
  courts: 0,
  facilities: 0,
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

/**
 * Validates whether an item is a dummy entry or court that shouldn't appear in the sports catalog.
 */
export const isDummySport = (item) => {
  if (!item) return true;
  const name = String(item.name || item.sport || '').trim();
  const lower = name.toLowerCase();
  const sId = String(item.id || item._id || '').toLowerCase();

  // 1. If it's a court, it belongs in courts, NOT in sports catalog!
  if (
    lower.includes('court') ||
    sId.startsWith('court') ||
    Boolean(item.courtType) ||
    Boolean(item.facility)
  ) {
    return true;
  }

  // 2. Dummy "TURF Cricket" entry
  if (lower === 'turf cricket' || sId.includes('turf-cricket')) {
    return true;
  }

  // 3. Known dummy fixtures / seeds
  if (
    sId === 'sp-cricket' ||
    sId === 'srv-cricket-01' ||
    sId === 'default_cricket' ||
    sId === 'default_badminton' ||
    sId === 'default_football' ||
    sId === 'default_swimming' ||
    sId === 'srv-shuttle-01' ||
    sId === 'srv-swimming-02' ||
    sId === 'srv-basketball-03' ||
    sId === 'srv-pickleball-04'
  ) {
    return true;
  }

  // 4. Dummy Cricket legacy fixtures (if created through admin dashboard with a real ID, it is valid)
  if (
    lower === 'cricket' &&
    (sId === 'cricket' || sId === 'sp-cricket' || sId === 'srv-cricket-01' || sId === 'default_cricket')
  ) {
    return true;
  }

  return false;
};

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
            cleaned.push(ORIGINAL_BADMINTON_SPORT);
          }
          localStorage.setItem('pams_admin_sports_catalog', JSON.stringify(cleaned));
        }
      } catch (e) {}
    } else {
      localStorage.setItem('pams_admin_sports_catalog', JSON.stringify([ORIGINAL_BADMINTON_SPORT]));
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
            if (cLower === 'turf cricket') return false;
            if (cSport.includes('cricket') || cLower.includes('cricket')) return false;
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
  } catch (err) {
    console.warn('Storage sanitization notice:', err);
  }
};

// Immediate sanitization on module load
try {
  sanitizeSportsStorage();
} catch (e) {}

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
          category: item.category || 'Indoor',
          status: item.status || 'Active',
          pricePerHour: Number(item.pricePerHour) || 500,
        });
      }
    });
  };

  try {
    addItems(JSON.parse(localStorage.getItem('pams_admin_sports_catalog') || '[]'));
  } catch (e) {}

  if (result.length > 0) {
    return result;
  }

  // Fallback to original Badminton sport (matching Image 3)
  result.push(ORIGINAL_BADMINTON_SPORT);
  try {
    localStorage.setItem('pams_admin_sports_catalog', JSON.stringify([ORIGINAL_BADMINTON_SPORT]));
  } catch (e) {}

  return result;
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
