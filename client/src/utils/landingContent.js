// Centralized Landing Page Content Management helper
import { useState, useEffect } from 'react';

export const DEFAULT_LANDING_CONTENT = {
  announcement: {
    enabled: false,
    text: '',
    badge: '',
    link: '#sports',
  },
  hero: {
    slides: [
      {
        id: 0,
        categoryTracker: 'FITNESS / SPORTS / WELLNESS',
        headlineTop: 'TRAIN HARD.',
        headlineHighlight: 'PLAY HARDER.',
        subtext: 'Get access to world-class gyms, expert trainers, and multiple sports — all in one place.',
        ctaPrimary: 'Join Now',
        ctaSecondary: 'Explore Sports',
        badge: 'Strength & Performance',
        image: '',
      },
      {
        id: 1,
        categoryTracker: 'CRICKET / BASKETBALL / ARENA',
        headlineTop: 'UNLEASH POWER.',
        headlineHighlight: 'OWN THE GAME.',
        subtext: 'Floodlit cricket stadiums, championship basketball courts, and professional sports coaching.',
        ctaPrimary: 'Book Slot',
        ctaSecondary: 'View Arenas',
        badge: 'Pro Sports Arena',
        image: '',
      },
      {
        id: 2,
        categoryTracker: 'SWIMMING / BADMINTON / YOGA',
        headlineTop: 'CHAMPIONS RISE.',
        headlineHighlight: 'REACH NEW PEAKS.',
        subtext: 'Olympic temperature-controlled pools, precision badminton courts, and holistic wellness studios.',
        ctaPrimary: 'Start Free Trial',
        ctaSecondary: 'Meet Coaches',
        badge: 'Agility & Recovery',
        image: '',
      },
    ],
  },
  sports: {
    sectionTitle: 'SPORTS',
    sectionSubtitle: 'Play. Compete. Grow.',
    bannerHeading: 'SPORTS',
    bannerSubtext: 'Play. Compete. Grow.',
    bannerImage: '',
    items: [
      {
        id: 'football',
        name: 'Football',
        type: 'Outdoor',
        pricePerHour: 1200,
        courtsCount: 2,
        description: 'FIFA Standard 7-a-side artificial turf with tournament floodlights',
        image: '',
      },
      {
        id: 'badminton',
        name: 'Badminton',
        type: 'Indoor',
        pricePerHour: 500,
        courtsCount: 6,
        description: 'BWF certified wooden synthetic courts with pro lighting',
        image: '',
      },
      {
        id: 'cricket',
        name: 'Cricket',
        type: 'Outdoor',
        pricePerHour: 1500,
        courtsCount: 4,
        description: 'Pro bowling machine nets & floodlit box cricket arena',
        image: '',
      },
      {
        id: 'basketball',
        name: 'Basketball',
        type: 'Indoor',
        pricePerHour: 800,
        courtsCount: 2,
        description: 'FIBA regulation hardwood court with electronic scoreboards',
        image: '',
      },
      {
        id: 'swimming',
        name: 'Swimming',
        type: 'Indoor',
        pricePerHour: 400,
        courtsCount: 1,
        description: 'Olympic 50m temperature-controlled 8-lane swimming facility',
        image: '',
      },
      {
        id: 'pickleball',
        name: 'Pickleball',
        type: 'Indoor',
        pricePerHour: 600,
        courtsCount: 3,
        description: 'Dynamic indoor pickleball courts with tournament-grade surface',
        image: '',
      },
    ],
  },
  gym: {
    sectionTitle: 'GYM & FITNESS',
    sectionSubtitle: 'Engineered For Peak Physical Performance',
    tagline: 'STATE-OF-THE-ART EQUIPMENT & BIO-TRACKING',
    bannerImage: '',
    stats: [
      { label: 'Floor Area', value: '15,000+ sq.ft' },
      { label: 'Pro Equipment', value: '120+ Machines' },
      { label: 'Certified Coaches', value: '25+ Trainers' },
      { label: 'Active Athletes', value: '2,500+ Members' },
    ],
    features: [
      {
        title: 'Hypertrophy & Strength Zone',
        desc: 'Olympic powerlifting platforms, calibrated plates, and precision cable mechanics.',
      },
      {
        title: 'High-Altitude Cardio Arena',
        desc: 'Curved assault runners, smart stairmasters, and continuous heart-rate monitoring.',
      },
      {
        title: 'Recovery & Cryo Lounge',
        desc: 'Contrast therapy pools, infrared saunas, and pneumatic compression boots.',
      },
    ],
    classes: [
      {
        id: 'strength-powerlifting',
        title: 'Powerlifting & Squats',
        subtitle: 'Heavy compound barbell deadlifts & squats',
        duration: '60 mins',
        level: 'Intermediate to Pro',
        category: 'strength',
        image: '',
      },
      {
        id: 'strength-hypertrophy',
        title: 'Hypertrophy Muscle Sculpt',
        subtitle: 'Targeted bodybuilding & isolation sets',
        duration: '50 mins',
        level: 'All Levels',
        category: 'strength',
        image: '',
      },
      {
        id: 'strength-kettlebell',
        title: 'Kettlebell & Grip Power',
        subtitle: 'Explosive functional swings & snatches',
        duration: '45 mins',
        level: 'All Levels',
        category: 'strength',
        image: '',
      },
      {
        id: 'strength-upper-body',
        title: 'Upper Body & Core Blast',
        subtitle: 'Bench press, pullups & core endurance',
        duration: '45 mins',
        level: 'Beginner to Advanced',
        category: 'strength',
        image: '',
      },
      {
        id: 'cardio-sprint',
        title: 'Treadmill & Sprint',
        subtitle: 'Boost VO2 max & stamina',
        duration: '45 mins',
        level: 'All Levels',
        category: 'cardio',
        image: '',
      },
      {
        id: 'spin-indoor',
        title: 'Spin & Cycle Studio',
        subtitle: 'High-RPM calorie incinerator',
        duration: '45 mins',
        level: 'All Levels',
        category: 'cardio',
        image: '',
      },
      {
        id: 'cardio-boxing',
        title: 'Cardio Kick & Punch',
        subtitle: 'Dynamic punches & agility drill',
        duration: '50 mins',
        level: 'All Levels',
        category: 'cardio',
        image: '',
      },
      {
        id: 'aqua-cardio',
        title: 'Aqua Cardio Blast',
        subtitle: 'Zero joint impact resistance',
        duration: '45 mins',
        level: 'All Levels',
        category: 'cardio',
        image: '',
      },
      {
        id: 'yoga-flow',
        title: 'Hatha Yoga Alignment',
        subtitle: 'Improve flexibility, posture & balance',
        duration: '60 mins',
        level: 'All Levels',
        category: 'yoga',
        image: '',
      },
      {
        id: 'vinyasa-power',
        title: 'Power Vinyasa Flow',
        subtitle: 'Dynamic breath & core poses',
        duration: '55 mins',
        level: 'Intermediate',
        category: 'yoga',
        image: '',
      },
      {
        id: 'yin-recovery',
        title: 'Yin Restorative Yoga',
        subtitle: 'Deep tissue & joint relaxation',
        duration: '50 mins',
        level: 'All Levels',
        category: 'yoga',
        image: '',
      },
      {
        id: 'mindful-meditation',
        title: 'Mindfulness & Breath',
        subtitle: 'Mental reset & stress reduction',
        duration: '35 mins',
        level: 'Beginner',
        category: 'yoga',
        image: '',
      },
      {
        id: 'hiit-burn',
        title: 'HIIT Metabolic Shred',
        subtitle: 'Burn maximum calories in short bursts',
        duration: '30 mins',
        level: 'All Levels',
        category: 'hiit',
        image: '',
      },
      {
        id: 'tabata-inferno',
        title: 'Tabata Inferno',
        subtitle: '20-10 maximum intensity intervals',
        duration: '35 mins',
        level: 'Advanced',
        category: 'hiit',
        image: '',
      },
      {
        id: 'metabolic-strength',
        title: 'Metabolic Conditioning',
        subtitle: 'Dumbbell complexes & sprint circuits',
        duration: '45 mins',
        level: 'All Levels',
        category: 'hiit',
        image: '',
      },
      {
        id: 'cross-hiit-circuit',
        title: 'Cross-Training HIIT',
        subtitle: 'Full speed explosive agility circuit',
        duration: '40 mins',
        level: 'Intermediate',
        category: 'hiit',
        image: '',
      },
      {
        id: 'functional-mobility',
        title: 'Functional Mobility',
        subtitle: 'Athletic agility & joint stability',
        duration: '45 mins',
        level: 'All Levels',
        category: 'functional',
        image: '',
      },
      {
        id: 'trx-suspension',
        title: 'TRX & Core Leverage',
        subtitle: 'Bodyweight core suspension workouts',
        duration: '40 mins',
        level: 'All Levels',
        category: 'functional',
        image: '',
      },
      {
        id: 'battle-ropes',
        title: 'Battle Ropes & Plyo',
        subtitle: 'Upper body endurance & power bursts',
        duration: '45 mins',
        level: 'Intermediate to Advanced',
        category: 'functional',
        image: '',
      },
      {
        id: 'athletic-mechanics',
        title: 'Athletic Conditioning',
        subtitle: 'Multi-planar strength & reaction drills',
        duration: '50 mins',
        level: 'All Levels',
        category: 'functional',
        image: '',
      },
      {
        id: 'zumba-dance',
        title: 'Zumba Party Fitness',
        subtitle: 'Energetic high-calorie dance workout',
        duration: '45 mins',
        level: 'All Levels',
        category: 'zumba',
        image: '',
      },
      {
        id: 'latin-cardio',
        title: 'Latin Rhythm Dance',
        subtitle: 'Salsa, Reggaeton & Cumbia energy',
        duration: '50 mins',
        level: 'All Levels',
        category: 'zumba',
        image: '',
      },
      {
        id: 'zumba-toning',
        title: 'Zumba Toning & Sculpt',
        subtitle: 'Dance rhythm with light hand weights',
        duration: '45 mins',
        level: 'All Levels',
        category: 'zumba',
        image: '',
      },
      {
        id: 'aqua-zumba',
        title: 'Aqua Zumba Splash',
        subtitle: 'Dance fitness party in the pool',
        duration: '45 mins',
        level: 'All Levels',
        category: 'zumba',
        image: '',
      },
    ],
  },
  trainers: {
    sectionTitle: 'MEET OUR TRAINERS',
    sectionSubtitle: 'World-Class Coaches Dedicated to Your Peak Performance',
    bannerBgImage: '',
    items: [
      {
        id: 'rohit-sharma',
        name: 'Rohit Sharma',
        role: 'Strength & Conditioning',
        tag: 'ELITE STRENGTH & HYPERTROPHY',
        category: 'gym',
        experience: '8+ Years Experience',
        rating: '4.9',
        reviews: '124',
        image: '',
        badgeType: 'left-ribbon',
        bio: 'NSCA certified strength & conditioning specialist. Master in compound lifting mechanics, progressive overload programming, powerbuilding, and injury resilience for performance athletes.',
        specialties: ['Hypertrophy & Muscle Gain', 'Olympic Power Cleans', 'Squat & Deadlift Mechanics', 'Metabolic Conditioning'],
        certifications: ['NSCA-CSCS Certified Specialist', 'ACE Master Personal Trainer', 'ISSA Sports Nutrition Specialist'],
        slots: ['06:00 AM - 07:30 AM', '08:00 AM - 09:30 AM', '05:30 PM - 07:00 PM', '07:30 PM - 09:00 PM'],
      },
      {
        id: 'sneha-verma',
        name: 'Sneha Verma',
        role: 'Yoga & Mindfulness Trainer',
        tag: 'HOLISTIC WELLNESS MASTER',
        category: 'yoga',
        experience: '6+ Years Experience',
        rating: '4.8',
        reviews: '98',
        image: '',
        badgeType: null,
        bio: '500-hour Registered Yoga Teacher (RYT). Specializes in Vinyasa flow, Ashtanga alignment, mobility recovery for athletes, and breathwork (Pranayama) for deep stress reduction and mental focus.',
        specialties: ['Vinyasa Dynamic Flow', 'Athletic Flexibility & Mobility', 'Pranayama & Meditation', 'Postural Correction'],
        certifications: ['500-Hour RYT Certified Yoga Master', 'Yin Yoga & Sound Healing', 'Prenatal & Postnatal Mobility'],
        slots: ['06:00 AM - 07:15 AM', '07:30 AM - 08:45 AM', '05:00 PM - 06:15 PM', '06:30 PM - 07:45 PM'],
      },
      {
        id: 'coach-shuttle',
        name: 'Priya Sen',
        role: 'Shuttle & Badminton Coach',
        tag: 'BADMINTON HEAD COACH',
        category: 'sports',
        sportType: 'shuttle',
        experience: '7+ Years Experience',
        rating: '4.9',
        reviews: '132',
        image: '',
        badgeType: 'left-ribbon',
        bio: 'Former National Badminton circuit athlete and BWF Level 2 certified coach. Specializes in advanced footwork, explosive smash mechanics, deceptive net play, and tactical match strategy.',
        specialties: ['Smash Power & Placement', 'Court Speed & Multi-shuttle Drills', 'Deceptive Net Play', 'Tournament Match Tactics'],
        certifications: ['BWF Level 2 Certified Coach', 'Former State Badminton Champion', 'Sports Biomechanics & Agility Specialist'],
        slots: ['06:00 AM - 07:30 AM', '08:00 AM - 09:30 AM', '04:30 PM - 06:00 PM', '06:30 PM - 08:00 PM'],
      },
      {
        id: 'coach-swimming',
        name: "Ryan D'Souza",
        role: 'Olympic Swimming Coach',
        tag: 'AQUATICS & STAMINA COACH',
        category: 'sports',
        sportType: 'swimming',
        experience: '10+ Years Experience',
        rating: '4.8',
        reviews: '108',
        image: '',
        badgeType: null,
        bio: 'FINA certified aquatic coach with international training pedigree. Expert in freestyle stroke biomechanics, breath control, aerobic capacity conditioning, and competitive race pacing.',
        specialties: ['Stroke Biomechanics & Efficiency', 'Aerobic Capacity & Stamina', 'Flip Turns & Race Starts', 'Hydrodynamic Posture'],
        certifications: ['FINA Certified Head Swimming Coach', 'Master Lifeguard & CPR Specialist', 'Sports Nutrition for Endurance Athletes'],
        slots: ['05:30 AM - 07:00 AM', '07:30 AM - 09:00 AM', '05:00 PM - 06:30 PM', '07:00 PM - 08:30 PM'],
      },
      {
        id: 'coach-basketball',
        name: 'Arjun Rao',
        role: 'Basketball & Agility Coach',
        tag: 'HOOPS & PLAYMAKING COACH',
        category: 'sports',
        sportType: 'basketball',
        experience: '9+ Years Experience',
        rating: '4.9',
        reviews: '145',
        image: '',
        badgeType: 'right-accent',
        bio: 'FIBA level coach and former national league point guard. Focuses on explosive first-step quickness, shooting form consistency, high-intensity defense drills, and court vision execution.',
        specialties: ['Shooting Consistency & Mechanics', 'Explosive First-Step Agility', 'Defensive Footwork & Positioning', 'Pick & Roll Execution'],
        certifications: ['FIBA Certified Basketball Coach', 'CSCS Strength & Conditioning Coach', 'Youth Athletic Development Specialist'],
        slots: ['06:30 AM - 08:00 AM', '08:30 AM - 10:00 AM', '05:00 PM - 06:30 PM', '07:00 PM - 08:30 PM'],
      },
    ],
  },
  memberships: {
    sectionTitle: 'CHOOSE YOUR PLAN',
    sectionSubtitle: 'Flexible plans for every fitness goal.',
    gym: [
      {
        id: 'gym-basic',
        name: 'Basic',
        subtitle: 'For beginners',
        popular: false,
        monthlyPrice: '1,499',
        quarterlyPrice: '3,999',
        halfYearlyPrice: '7,499',
        yearlyPrice: '13,999',
        features: ['Gym Access', 'Group Classes', 'Locker Facility'],
      },
      {
        id: 'gym-standard',
        name: 'Standard',
        subtitle: 'For regulars',
        popular: true,
        monthlyPrice: '2,499',
        quarterlyPrice: '6,499',
        halfYearlyPrice: '12,499',
        yearlyPrice: '22,999',
        features: ['Gym Access', 'Group Classes', 'Sports Access', 'Locker Facility'],
      },
      {
        id: 'gym-premium',
        name: 'Premium',
        subtitle: 'For athletes',
        popular: false,
        monthlyPrice: '3,999',
        quarterlyPrice: '10,499',
        halfYearlyPrice: '19,999',
        yearlyPrice: '36,999',
        features: ['Gym Access', 'All Classes', 'Sports Access', 'Personal Training', 'Locker Facility'],
      },
    ],
    sports: [
      {
        id: 'sports-basic',
        name: 'Court Starter',
        subtitle: 'Casual Players',
        popular: false,
        monthlyPrice: '1,899',
        quarterlyPrice: '4,999',
        halfYearlyPrice: '8,999',
        yearlyPrice: '17,499',
        features: ['2 Sports Courts Access', 'Peak Hour Discounts', 'Locker Room Access'],
      },
      {
        id: 'sports-standard',
        name: 'All-Arena Pass',
        subtitle: 'Active Players',
        popular: true,
        monthlyPrice: '3,299',
        quarterlyPrice: '8,499',
        halfYearlyPrice: '15,999',
        yearlyPrice: '29,999',
        features: ['All 6 Sports Arenas', 'Priority Booking 48h', 'Equipment Included', 'Weekend Tournaments'],
      },
      {
        id: 'sports-premium',
        name: 'Pro Athlete Elite',
        subtitle: 'Competitive Tier',
        popular: false,
        monthlyPrice: '4,999',
        quarterlyPrice: '12,999',
        halfYearlyPrice: '24,999',
        yearlyPrice: '45,999',
        features: ['Unlimited Sports & Gym', 'Personal Coach (4 hrs/mo)', 'Exclusive VIP Lounge', 'Guest Passes'],
      },
    ],
  },
  contact: {
    phone: '+91 98765 43210',
    altPhone: '+91 87654 32109',
    email: 'contact@pamsfitness.com',
    supportEmail: 'support@pamsfitness.com',
    address: 'Plot 42, Silicon Valley Sports Arena, Hitech City Main Road, Hyderabad, Telangana 500081',
    workingHours: 'Monday – Sunday: 5:00 AM – 11:00 PM',
    tagline: 'Elevate your body and mind with our state-of-the-art gyms, multi-sport arenas, and elite trainers.',
    instagram: 'https://instagram.com/pams_fitness',
    facebook: 'https://facebook.com/pamsfitness',
    twitter: 'https://x.com/pamsfitness',
    youtube: 'https://youtube.com/@pamsfitness',
    copyrightText: '© 2026 PAMS Fitness & Sports Arena. All Rights Reserved.',
  },
};

const STORAGE_KEY = 'pams_landing_page_cms';

export function getStoredLandingContent() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      const merged = { ...DEFAULT_LANDING_CONTENT, ...parsed };
      if (!merged.hero?.slides || !Array.isArray(merged.hero.slides) || merged.hero.slides.length === 0) {
        merged.hero = { ...merged.hero, slides: DEFAULT_LANDING_CONTENT.hero.slides };
      }
      if (!merged.sports?.items || !Array.isArray(merged.sports.items) || merged.sports.items.length === 0) {
        merged.sports = { ...merged.sports, items: DEFAULT_LANDING_CONTENT.sports.items };
      }
      if (!merged.trainers?.items || !Array.isArray(merged.trainers.items) || merged.trainers.items.length === 0) {
        merged.trainers = { ...(merged.trainers || DEFAULT_LANDING_CONTENT.trainers), items: DEFAULT_LANDING_CONTENT.trainers.items };
      }
      if (!merged.gym?.stats || !Array.isArray(merged.gym.stats) || merged.gym.stats.length === 0) {
        merged.gym = { ...(merged.gym || DEFAULT_LANDING_CONTENT.gym), stats: DEFAULT_LANDING_CONTENT.gym.stats };
      }
      if (!merged.gym?.features || !Array.isArray(merged.gym.features) || merged.gym.features.length === 0) {
        merged.gym = { ...(merged.gym || DEFAULT_LANDING_CONTENT.gym), features: DEFAULT_LANDING_CONTENT.gym.features };
      }
      if (!merged.gym?.classes || !Array.isArray(merged.gym.classes) || merged.gym.classes.length === 0) {
        merged.gym = { ...(merged.gym || DEFAULT_LANDING_CONTENT.gym), classes: DEFAULT_LANDING_CONTENT.gym.classes };
      }
      if (!merged.memberships?.gym || !Array.isArray(merged.memberships.gym) || merged.memberships.gym.length === 0) {
        merged.memberships = { ...(merged.memberships || DEFAULT_LANDING_CONTENT.memberships), gym: DEFAULT_LANDING_CONTENT.memberships.gym };
      }
      if (!merged.memberships?.sports || !Array.isArray(merged.memberships.sports) || merged.memberships.sports.length === 0) {
        merged.memberships = { ...(merged.memberships || DEFAULT_LANDING_CONTENT.memberships), sports: DEFAULT_LANDING_CONTENT.memberships.sports };
      }
      return merged;
    }
  } catch (e) {
    console.error('Error reading landing CMS content:', e);
  }
  return DEFAULT_LANDING_CONTENT;
}

export function saveStoredLandingContent(content) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    window.dispatchEvent(new CustomEvent('pams_landing_cms_updated', { detail: content }));
    return true;
  } catch (e) {
    console.error('Error saving landing CMS content:', e);
    return false;
  }
}

export function resetStoredLandingContent() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent('pams_landing_cms_updated', { detail: DEFAULT_LANDING_CONTENT }));
    return DEFAULT_LANDING_CONTENT;
  } catch (e) {
    console.error('Error resetting landing CMS content:', e);
    return DEFAULT_LANDING_CONTENT;
  }
}

export function useLandingContent() {
  const [content, setContent] = useState(getStoredLandingContent);

  useEffect(() => {
    const handleUpdate = (e) => {
      if (e.detail) {
        setContent(e.detail);
      } else {
        setContent(getStoredLandingContent());
      }
    };

    window.addEventListener('pams_landing_cms_updated', handleUpdate);
    return () => {
      window.removeEventListener('pams_landing_cms_updated', handleUpdate);
    };
  }, []);

  return content;
}
