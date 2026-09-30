import React, { useState } from 'react';
import gymStrengthImg from '../assets/gym_pushups.jpg';
import hiitImg from '../assets/hero_athlete.jpg';
import yogaImg from '../assets/yoga_meditation.jpg';
import zumbaDancePartyImg from '../assets/zumba_dance_party.jpg';
import zumbaLatinCardioImg from '../assets/zumba_latin_cardio.jpg';
import zumbaToningImg from '../assets/zumba_toning.jpg';
import swimmingImg from '../assets/swimming_action.jpg';
import basketballImg from '../assets/basketball_action.jpg';
import footballSlideImg from '../assets/football_slide_exact.jpg';
import pickleballImg from '../assets/pickleball_action.jpg';
import { useLandingContent } from '../utils/landingContent';

const categories = [
  {
    id: 'all',
    name: 'All Classes',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18V5l12-2v13"></path>
        <circle cx="6" cy="18" r="3"></circle>
        <circle cx="18" cy="16" r="3"></circle>
      </svg>
    ),
  },
  {
    id: 'strength',
    name: 'Strength',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 5v14M18 5v14M4 8v8M20 8v8M2 10v4M22 10v4M6 12h12" />
      </svg>
    ),
  },
  {
    id: 'cardio',
    name: 'Cardio',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
      </svg>
    ),
  },
  {
    id: 'yoga',
    name: 'Yoga',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="4" r="2" />
        <path d="M12 7v5" />
        <path d="M7 10l5 2 5-2" />
        <path d="M4 17l4-2 4 4 4-4 4 2" />
        <path d="M8 20h8" />
      </svg>
    ),
  },
  {
    id: 'hiit',
    name: 'HIIT',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
      </svg>
    ),
  },
  {
    id: 'functional',
    name: 'Functional Training',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"></path>
        <circle cx="12" cy="12" r="3"></circle>
      </svg>
    ),
  },
  {
    id: 'zumba',
    name: 'Zumba',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="4" r="2"></circle>
        <path d="M9 20l3-6 3 6"></path>
        <path d="M6 12l6-3 6 3"></path>
      </svg>
    ),
  },
];

const classesCatalog = {
  all: [
    {
      id: 'all-strength',
      title: 'Strength Training',
      subtitle: 'Build muscle & raw power',
      duration: '45 mins',
      level: 'Beginner to Advanced',
      image: gymStrengthImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 5v14M18 5v14M4 8v8M20 8v8M2 10v4M22 10v4M6 12h12" />
        </svg>
      ),
    },
    {
      id: 'all-hiit',
      title: 'HIIT & Conditioning',
      subtitle: 'Burn maximum calories fast',
      duration: '30 mins',
      level: 'All Levels',
      image: hiitImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
        </svg>
      ),
    },
    {
      id: 'all-yoga',
      title: 'Yoga & Mobility',
      subtitle: 'Improve flexibility & core balance',
      duration: '60 mins',
      level: 'All Levels',
      image: yogaImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="4" r="2" />
          <path d="M12 7v5" />
          <path d="M7 10l5 2 5-2" />
          <path d="M4 17l4-2 4 4 4-4 4 2" />
        </svg>
      ),
    },
    {
      id: 'all-zumba',
      title: 'Zumba Dance Fitness',
      subtitle: 'High-energy musical cardio',
      duration: '45 mins',
      level: 'All Levels',
      image: zumbaDancePartyImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="4" r="2"></circle>
          <path d="M9 20l3-6 3 6"></path>
          <path d="M6 12l6-3 6 3"></path>
        </svg>
      ),
    },
  ],
  strength: [
    {
      id: 'strength-powerlifting',
      title: 'Powerlifting & Squats',
      subtitle: 'Heavy compound barbell deadlifts & squats',
      duration: '60 mins',
      level: 'Intermediate to Pro',
      image: hiitImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 5v14M18 5v14M4 8v8M20 8v8M2 10v4M22 10v4M6 12h12" />
        </svg>
      ),
    },
    {
      id: 'strength-hypertrophy',
      title: 'Hypertrophy Muscle Sculpt',
      subtitle: 'Targeted bodybuilding & isolation sets',
      duration: '50 mins',
      level: 'All Levels',
      image: gymStrengthImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 5v14M18 5v14M4 8v8M20 8v8M2 10v4M22 10v4M6 12h12" />
        </svg>
      ),
    },
    {
      id: 'strength-kettlebell',
      title: 'Kettlebell & Grip Power',
      subtitle: 'Explosive functional swings & snatches',
      duration: '45 mins',
      level: 'All Levels',
      image: hiitImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 5v14M18 5v14M4 8v8M20 8v8M2 10v4M22 10v4M6 12h12" />
        </svg>
      ),
    },
    {
      id: 'strength-upper-body',
      title: 'Upper Body & Core Blast',
      subtitle: 'Bench press, pullups & core endurance',
      duration: '45 mins',
      level: 'Beginner to Advanced',
      image: gymStrengthImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 5v14M18 5v14M4 8v8M20 8v8M2 10v4M22 10v4M6 12h12" />
        </svg>
      ),
    },
  ],
  cardio: [
    {
      id: 'cardio-sprint',
      title: 'Treadmill & Sprint',
      subtitle: 'Boost VO2 max & stamina',
      duration: '45 mins',
      level: 'All Levels',
      image: footballSlideImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
        </svg>
      ),
    },
    {
      id: 'spin-indoor',
      title: 'Spin & Cycle Studio',
      subtitle: 'High-RPM calorie incinerator',
      duration: '45 mins',
      level: 'All Levels',
      image: zumbaDancePartyImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M12 6v6l4 2"></path>
        </svg>
      ),
    },
    {
      id: 'cardio-sprint',
      title: 'Cardio Sprint & Agility',
      subtitle: 'Dynamic sprints & agility drills',
      duration: '50 mins',
      level: 'All Levels',
      image: hiitImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
        </svg>
      ),
    },
    {
      id: 'aqua-cardio',
      title: 'Aqua Cardio Blast',
      subtitle: 'Zero joint impact resistance',
      duration: '45 mins',
      level: 'All Levels',
      image: swimmingImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 18c1.5 0 2.5-.8 3.5-.8" />
        </svg>
      ),
    },
  ],
  yoga: [
    {
      id: 'yoga-flow',
      title: 'Hatha Yoga Alignment',
      subtitle: 'Improve flexibility, posture & balance',
      duration: '60 mins',
      level: 'All Levels',
      image: yogaImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="4" r="2" />
          <path d="M12 7v5" />
          <path d="M7 10l5 2 5-2" />
        </svg>
      ),
    },
    {
      id: 'vinyasa-power',
      title: 'Power Vinyasa Flow',
      subtitle: 'Dynamic breath & core poses',
      duration: '55 mins',
      level: 'Intermediate',
      image: yogaImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="4" r="2" />
          <path d="M12 7v5" />
        </svg>
      ),
    },
    {
      id: 'yin-recovery',
      title: 'Yin Restorative Yoga',
      subtitle: 'Deep tissue & joint relaxation',
      duration: '50 mins',
      level: 'All Levels',
      image: yogaImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="4" r="2" />
          <path d="M8 20h8" />
        </svg>
      ),
    },
    {
      id: 'mindful-meditation',
      title: 'Mindfulness & Breath',
      subtitle: 'Mental reset & stress reduction',
      duration: '35 mins',
      level: 'Beginner',
      image: yogaImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
        </svg>
      ),
    },
  ],
  hiit: [
    {
      id: 'hiit-burn',
      title: 'HIIT Metabolic Shred',
      subtitle: 'Burn maximum calories in short bursts',
      duration: '30 mins',
      level: 'All Levels',
      image: hiitImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
        </svg>
      ),
    },
    {
      id: 'tabata-inferno',
      title: 'Tabata Inferno',
      subtitle: '20-10 maximum intensity intervals',
      duration: '35 mins',
      level: 'Advanced',
      image: hiitImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
        </svg>
      ),
    },
    {
      id: 'metabolic-strength',
      title: 'Metabolic Conditioning',
      subtitle: 'Dumbbell complexes & sprint circuits',
      duration: '45 mins',
      level: 'All Levels',
      image: gymStrengthImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
        </svg>
      ),
    },
    {
      id: 'cross-hiit-circuit',
      title: 'Cross-Training HIIT',
      subtitle: 'Full speed explosive agility circuit',
      duration: '40 mins',
      level: 'Intermediate',
      image: basketballImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
        </svg>
      ),
    },
  ],
  functional: [
    {
      id: 'functional-mobility',
      title: 'Functional Mobility',
      subtitle: 'Athletic agility & joint stability',
      duration: '45 mins',
      level: 'All Levels',
      image: pickleballImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"></path>
        </svg>
      ),
    },
    {
      id: 'trx-suspension',
      title: 'TRX & Core Leverage',
      subtitle: 'Bodyweight core suspension workouts',
      duration: '40 mins',
      level: 'All Levels',
      image: gymStrengthImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"></path>
        </svg>
      ),
    },
    {
      id: 'battle-ropes',
      title: 'Battle Ropes & Plyo',
      subtitle: 'Upper body endurance & power bursts',
      duration: '45 mins',
      level: 'Intermediate to Advanced',
      image: hiitImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"></path>
        </svg>
      ),
    },
    {
      id: 'athletic-mechanics',
      title: 'Athletic Conditioning',
      subtitle: 'Multi-planar strength & reaction drills',
      duration: '50 mins',
      level: 'All Levels',
      image: basketballImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"></path>
        </svg>
      ),
    },
  ],
  zumba: [
    {
      id: 'zumba-dance',
      title: 'Zumba Party Fitness',
      subtitle: 'Energetic high-calorie dance workout',
      duration: '45 mins',
      level: 'All Levels',
      image: zumbaDancePartyImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="4" r="2"></circle>
          <path d="M9 20l3-6 3 6"></path>
          <path d="M6 12l6-3 6 3"></path>
        </svg>
      ),
    },
    {
      id: 'latin-cardio',
      title: 'Latin Rhythm Dance',
      subtitle: 'Salsa, Reggaeton & Cumbia energy',
      duration: '50 mins',
      level: 'All Levels',
      image: zumbaLatinCardioImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="4" r="2"></circle>
        </svg>
      ),
    },
    {
      id: 'zumba-toning',
      title: 'Zumba Toning & Sculpt',
      subtitle: 'Dance rhythm with light hand weights',
      duration: '45 mins',
      level: 'All Levels',
      image: zumbaToningImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="4" r="2"></circle>
        </svg>
      ),
    },
    {
      id: 'aqua-zumba',
      title: 'Aqua Zumba Splash',
      subtitle: 'Dance fitness party in the pool',
      duration: '45 mins',
      level: 'All Levels',
      image: swimmingImg,
      badgeIcon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 18c1.5 0 2.5-.8 3.5-.8" />
        </svg>
      ),
    },
  ],
};

const defaultClassImageMap = {
  'strength-powerlifting': hiitImg,
  'strength-hypertrophy': gymStrengthImg,
  'strength-kettlebell': hiitImg,
  'strength-upper-body': gymStrengthImg,
  'cardio-sprint': footballSlideImg,
  'spin-indoor': zumbaDancePartyImg,
  'cardio-sprint-agility': hiitImg,
  'aqua-cardio': swimmingImg,
  'yoga-flow': yogaImg,
  'vinyasa-power': yogaImg,
  'yin-recovery': yogaImg,
  'mindful-meditation': yogaImg,
  'hiit-burn': hiitImg,
  'tabata-inferno': hiitImg,
  'metabolic-strength': gymStrengthImg,
  'cross-hiit-circuit': basketballImg,
  'functional-mobility': pickleballImg,
  'trx-suspension': gymStrengthImg,
  'battle-ropes': hiitImg,
  'athletic-mechanics': basketballImg,
  'zumba-dance': zumbaDancePartyImg,
  'latin-cardio': zumbaLatinCardioImg,
  'zumba-toning': zumbaToningImg,
  'aqua-zumba': swimmingImg,
};

const categoryDefaultFallbackMap = {
  strength: gymStrengthImg,
  cardio: footballSlideImg,
  yoga: yogaImg,
  hiit: hiitImg,
  functional: pickleballImg,
  zumba: zumbaDancePartyImg,
};

const GymFitnessSection = ({ onBookClass }) => {
  const landingContent = useLandingContent();
  const gymData = landingContent?.gym || {};
  const [activeCategory, setActiveCategory] = useState('all');

  const handleCategoryClick = (catId) => {
    setActiveCategory(catId);
  };

  const dynamicClasses = Array.isArray(gymData.classes) && gymData.classes.length > 0
    ? gymData.classes
    : null;

  const currentClasses = dynamicClasses
    ? (activeCategory === 'all'
        ? dynamicClasses.slice(0, 8)
        : dynamicClasses.filter((c) => (c.category || '').toLowerCase() === activeCategory.toLowerCase()))
    : (classesCatalog[activeCategory] || classesCatalog.all);

  const currentCategoryObj = categories.find((c) => c.id === activeCategory) || categories[0];

  return (
    <section className="gym-fitness-section" id="gyms">
      <div className="gym-fitness-container">
        {/* Section Header */}
        <div className="gym-fitness-header">
          <div className="gym-title-row">
            <h2 className="gym-fitness-title">{gymData.sectionTitle || 'GYM & FITNESS'}</h2>
            <span className="gym-active-category-pill">
              {currentCategoryObj.name}
            </span>
          </div>
          <p className="gym-fitness-subtitle">
            {gymData.sectionSubtitle || 'Modern equipment. Expert trainers. Real results.'}
          </p>
        </div>

        {/* 2-Column Content Layout: Left Sidebar + Right 2x2 Cards Grid */}
        <div className="gym-fitness-layout">
          {/* Left Category Filter Menu */}
          <aside className="gym-filter-sidebar">
            <div className="filter-menu-card">
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  className={`filter-tab-btn ${activeCategory === cat.id ? 'active' : ''}`}
                  onClick={() => handleCategoryClick(cat.id)}
                >
                  <span className="filter-tab-icon">{cat.icon}</span>
                  <span className="filter-tab-label">{cat.name}</span>
                </button>
              ))}
            </div>
          </aside>

          {/* Right Cards Grid (2x2) with Animated Category Transition */}
          <div className="gym-classes-grid" key={`category-grid-${activeCategory}`}>
            {currentClasses.map((item, idx) => {
              const bgImage = item.image || defaultClassImageMap[item.id] || categoryDefaultFallbackMap[item.category] || gymStrengthImg;
              return (
                <div key={item.id || idx} className="gym-class-card">
                  {/* Visual Background Image with Smooth Overlay */}
                  <img
                    src={bgImage}
                    alt={item.title}
                    className="gym-class-bg-img"
                    loading="lazy"
                  />
                  <div className="gym-class-dark-scrim" />

                  {/* Floating Circular Badge */}
                  <div className="gym-class-floating-badge">
                    {item.badgeIcon || (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
                      </svg>
                    )}
                  </div>

                  {/* Card Content Body */}
                  <div className="gym-class-content">
                    <div>
                      <h3 className="gym-class-title">{item.title}</h3>
                      <p className="gym-class-desc">{item.subtitle}</p>
                    </div>

                    <div>
                      {/* Meta Info Row */}
                      <div className="gym-class-meta-row">
                        <span className="gym-meta-item">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                          </svg>
                          {item.duration || '45 mins'}
                        </span>

                        <span className="gym-meta-item">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                          </svg>
                          {item.level || 'All Levels'}
                        </span>
                      </div>

                      {/* Book Now Button */}
                      <button
                        type="button"
                        className="btn-gym-book-now"
                        onClick={() => onBookClass(item)}
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default GymFitnessSection;
