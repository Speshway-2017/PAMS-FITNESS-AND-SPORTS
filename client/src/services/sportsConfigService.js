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

export const DEFAULT_SPORTS_ARENAS = [
  {
    id: 'shuttle',
    _id: 'srv-shuttle-01',
    name: 'Shuttle Badminton Arena',
    sport: 'Badminton',
    category: 'Shuttle Arena',
    description: 'BWF-certified wooden synthetic courts with anti-glare pro lighting.',
    imageKey: 'badminton',
    badge: 'BWF Certified',
    pricePerHour: 500,
    peakPricePerHour: 750,
    surface: 'BWF Certified Synthetic Floor',
    courts: 6,
    capacity: 24,
    timings: '05:00 AM – 11:00 PM',
    status: 'Active',
    slots: ['06:00 AM', '07:00 AM', '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'],
  },
  {
    id: 'swimming',
    _id: 'srv-swimming-02',
    name: 'Olympic Heated Pool',
    sport: 'Swimming',
    category: 'Heated Aquatics',
    description: '50m 8-lane heated pool with 27°C constant temp & ozone filtration.',
    imageKey: 'swimming',
    badge: 'FINA 50m Pool',
    pricePerHour: 400,
    peakPricePerHour: 600,
    surface: 'Olympic Ceramic Anti-Slip 8-Lane Pool',
    courts: 1,
    capacity: 30,
    timings: '05:30 AM – 10:30 PM',
    status: 'Active',
    slots: ['06:00 AM', '07:00 AM', '08:00 AM', '05:00 PM', '06:00 PM', '07:00 PM'],
  },
  {
    id: 'basketball',
    _id: 'srv-basketball-03',
    name: 'FIBA Basketball Arena',
    sport: 'Basketball',
    category: 'Hardwood Court',
    description: 'Spring-loaded hardwood maple court with breakaway pro rims.',
    imageKey: 'basketball',
    badge: 'FIBA Regulation',
    pricePerHour: 800,
    peakPricePerHour: 1100,
    surface: 'Hardwood Maple Cushioned Court',
    courts: 2,
    capacity: 20,
    timings: '06:00 AM – 10:00 PM',
    status: 'Active',
    slots: ['06:00 AM', '07:00 AM', '05:00 PM', '06:30 PM', '08:00 PM'],
  },
  {
    id: 'pickleball',
    _id: 'srv-pickleball-04',
    name: 'Indoor Pickleball Arena',
    sport: 'Pickleball',
    category: 'Pickleball Court',
    description: 'Official tournament cushioned courts with gear rental included.',
    imageKey: 'pickleball',
    badge: 'Tournament Spec',
    pricePerHour: 600,
    peakPricePerHour: 850,
    surface: 'Acrylic Non-Slip Tournament Cushion',
    courts: 4,
    capacity: 16,
    timings: '06:00 AM – 11:00 PM',
    status: 'Active',
    slots: ['07:00 AM', '08:00 AM', '05:00 PM', '06:30 PM', '08:00 PM'],
  },
];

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

const STORAGE_KEYS = {
  ARENAS: 'pams_sports_arenas_data',
  PASSES: 'pams_sports_passes_data',
  SETTINGS: 'pams_sports_settings',
};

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
  try {
    const res = await api.get('/api/services?category=sports');
    if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
      const serverArenas = res.data.data.map((s, idx) => {
        const sportName = s.sport || 'Badminton';
        const fallbackSlots = DEFAULT_SPORTS_ARENAS.find((d) => d.sport.toLowerCase() === sportName.toLowerCase())?.slots || [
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
          sport: s.sport || 'Sports',
          category: s.category || 'Indoor Courts',
          surface: s.surface || s.tagline || 'Pro Sports Surface',
          courts: Number(s.courts) || 2,
          pricePerHour: Number(s.pricePerHour) || Number(s.dayPassPrice) || 500,
          peakPricePerHour: Number(s.peakPricePerHour) || (Number(s.pricePerHour) || 500) + 200,
          timings: s.timings || '06:00 AM – 10:00 PM',
          capacity: Number(s.capacity) || 16,
          trainerName: s.trainerName || 'Head Arena Coach',
          status: s.status || 'Active',
          description: s.description || '',
          badge: s.badge || (s.sport ? `${s.sport} Regulation` : 'Pro Arena'),
          image: s.image || '',
          imageKey: s.imageKey || (s.sport || '').toLowerCase(),
          slots: Array.isArray(s.slots) && s.slots.length > 0 ? s.slots : fallbackSlots,
        };
      });

      localStorage.setItem(STORAGE_KEYS.ARENAS, JSON.stringify(serverArenas));
      return serverArenas;
    }
  } catch (err) {
    console.warn('API error fetching sports arenas, loading local cache:', err.message);
  }

  // Fallback to local storage or defaults
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.ARENAS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {}

  localStorage.setItem(STORAGE_KEYS.ARENAS, JSON.stringify(DEFAULT_SPORTS_ARENAS));
  return DEFAULT_SPORTS_ARENAS;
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
    courts: Number(arenaData.courts) || 1,
    pricePerHour: Number(arenaData.pricePerHour) || 0,
    peakPricePerHour: Number(arenaData.peakPricePerHour) || 0,
    timings: arenaData.timings || '05:00 AM – 11:00 PM',
    capacity: Number(arenaData.capacity) || 10,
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

  try {
    if (isEdit && !String(targetId).startsWith('srv-') && !String(targetId).startsWith('arena-')) {
      const res = await api.put(`/api/services/${targetId}`, payload);
      if (res.data?.data) savedArena = res.data.data;
    } else {
      const res = await api.post('/api/services', payload);
      if (res.data?.data) savedArena = res.data.data;
    }
  } catch (err) {
    console.warn('Backend save notice, saving locally:', err.message);
  }

  // Update local storage
  let currentList = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ARENAS);
    currentList = raw ? JSON.parse(raw) : [...DEFAULT_SPORTS_ARENAS];
  } catch (e) {
    currentList = [...DEFAULT_SPORTS_ARENAS];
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

  localStorage.setItem(STORAGE_KEYS.ARENAS, JSON.stringify(currentList));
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
    currentList = raw ? JSON.parse(raw) : [...DEFAULT_SPORTS_ARENAS];
  } catch (e) {
    currentList = [...DEFAULT_SPORTS_ARENAS];
  }

  const updatedList = currentList.filter((a) => a._id !== arenaId && a.id !== arenaId);
  localStorage.setItem(STORAGE_KEYS.ARENAS, JSON.stringify(updatedList));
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
