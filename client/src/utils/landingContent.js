// Centralized Landing Page Content Management helper
import { useState, useEffect } from 'react';

export const DEFAULT_LANDING_CONTENT = {
  announcement: {
    enabled: true,
    text: '🔥 PAMS Arena Championships 2026: Open Registration is Now Live across all sports categories!',
    badge: 'Special Event',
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
      },
    ],
  },
  sports: {
    sectionTitle: 'SPORTS',
    sectionSubtitle: 'Play. Compete. Grow.',
    bannerHeading: 'SPORTS',
    bannerSubtext: 'Play. Compete. Grow.',
    items: [
      {
        id: 'football',
        name: 'Football',
        type: 'Outdoor',
        pricePerHour: 1200,
        courtsCount: 2,
        description: 'FIFA Standard 7-a-side artificial turf with tournament floodlights',
      },
      {
        id: 'badminton',
        name: 'Badminton',
        type: 'Indoor',
        pricePerHour: 500,
        courtsCount: 6,
        description: 'BWF certified wooden synthetic courts with pro lighting',
      },
      {
        id: 'cricket',
        name: 'Cricket',
        type: 'Outdoor',
        pricePerHour: 1500,
        courtsCount: 4,
        description: 'Pro bowling machine nets & floodlit box cricket arena',
      },
      {
        id: 'basketball',
        name: 'Basketball',
        type: 'Indoor',
        pricePerHour: 800,
        courtsCount: 2,
        description: 'FIBA regulation hardwood court with electronic scoreboards',
      },
      {
        id: 'swimming',
        name: 'Swimming',
        type: 'Indoor',
        pricePerHour: 400,
        courtsCount: 1,
        description: 'Olympic 50m temperature-controlled 8-lane swimming facility',
      },
      {
        id: 'pickleball',
        name: 'Pickleball',
        type: 'Indoor',
        pricePerHour: 600,
        courtsCount: 3,
        description: 'Dynamic indoor pickleball courts with tournament-grade surface',
      },
    ],
  },
  gym: {
    sectionTitle: 'GYM & FITNESS',
    sectionSubtitle: 'Engineered For Peak Physical Performance',
    tagline: 'STATE-OF-THE-ART EQUIPMENT & BIO-TRACKING',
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
  },
  memberships: {
    gym: [
      {
        id: 'gym-basic',
        name: 'Basic',
        subtitle: 'For beginners',
        popular: false,
        monthlyPrice: '1,499',
        quarterlyPrice: '3,999',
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
      return { ...DEFAULT_LANDING_CONTENT, ...parsed };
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
