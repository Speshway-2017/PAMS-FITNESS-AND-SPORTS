import React, { useState } from 'react';
import ProgramDetailModal from './ProgramDetailModal';
import muscleBuildImg from '../assets/hero_athlete.jpg';
import fatLossImg from '../assets/gym_pushups.jpg';
import strengthImg from '../assets/pams_pro_training.jpg';
import sportsPerfImg from '../assets/basketball_action.jpg';
import enduranceImg from '../assets/swimming_action.jpg';
import mobilityImg from '../assets/yoga_meditation.jpg';
import beginnerImg from '../assets/zumba_latin_cardio.jpg';
import metabolicImg from '../assets/zumba_toning.jpg';

const PROGRAM_CATEGORIES = [
  { id: 'all', label: 'All Programs' },
  { id: 'muscle', label: 'Muscle Building' },
  { id: 'fatloss', label: 'Fat Loss & Weight Loss' },
  { id: 'strength', label: 'Strength' },
  { id: 'sports', label: 'Sports Performance' },
  { id: 'endurance', label: 'Endurance' },
  { id: 'functional', label: 'Functional Fitness' },
  { id: 'beginner', label: 'Beginner' },
];

const PROGRAMS_DATA = [
  {
    id: 'prog-muscle-12w',
    categoryKey: 'muscle',
    category: 'Muscle Building',
    name: '12 WEEK MUSCLE BUILD',
    duration: '12 Weeks',
    difficulty: 'Intermediate',
    description: 'Build strength, muscle and consistency with a structured progressive overload training plan.',
    image: muscleBuildImg,
    caloriesBurn: '600 kcal/session',
    frequency: '5 Days / Week • 60 Mins',
    coach: 'Coach Rohit Sharma (NSCA-CSCS)',
    nutritionIncluded: true,
    badge: 'Most Popular',
  },
  {
    id: 'prog-fatloss-8w',
    categoryKey: 'fatloss',
    category: 'Fat Loss',
    name: '8 WEEK FAT BURN SHRED',
    duration: '8 Weeks',
    difficulty: 'All Levels',
    description: 'High-metabolic resistance circuits and targeted nutrition for rapid fat loss and muscle definition.',
    image: fatLossImg,
    caloriesBurn: '700 kcal/session',
    frequency: '4 Days / Week • 45 Mins',
    coach: 'Coach Sneha Verma',
    nutritionIncluded: true,
    badge: 'High Burn',
  },
  {
    id: 'prog-strength-10w',
    categoryKey: 'strength',
    category: 'Strength',
    name: '10 WEEK POWER & STRENGTH PEAK',
    duration: '10 Weeks',
    difficulty: 'Advanced',
    description: 'Maximize compound lifts with heavy barbell mechanics, RPE tracking, and central nervous system peaking.',
    image: strengthImg,
    caloriesBurn: '550 kcal/session',
    frequency: '4 Days / Week • 75 Mins',
    coach: 'Coach Rohit Sharma',
    nutritionIncluded: false,
    badge: 'Heavy Lifting',
  },
  {
    id: 'prog-sports-6w',
    categoryKey: 'sports',
    category: 'Sports Performance',
    name: 'ATHLETIC SPEED & AGILITY',
    duration: '6 Weeks',
    difficulty: 'Intermediate',
    description: 'Explosive deceleration, multi-directional court agility, and fast-twitch power development.',
    image: sportsPerfImg,
    caloriesBurn: '650 kcal/session',
    frequency: '3 Days / Week • 60 Mins',
    coach: 'Coach Arjun Rao (FIBA)',
    nutritionIncluded: false,
    badge: 'Court Speed',
  },
  {
    id: 'prog-endurance-8w',
    categoryKey: 'endurance',
    category: 'Endurance',
    name: 'AQUATIC & HYBRID STAMINA',
    duration: '8 Weeks',
    difficulty: 'Intermediate',
    description: 'Build massive cardiovascular capacity, aerobic base, and sustained pacing efficiency across pool & track.',
    image: enduranceImg,
    caloriesBurn: '800 kcal/session',
    frequency: '4 Days / Week • 50 Mins',
    coach: 'Coach Ryan D\'Souza (FINA)',
    nutritionIncluded: true,
    badge: 'VO2 Max',
  },
  {
    id: 'prog-functional-6w',
    categoryKey: 'functional',
    category: 'Functional Fitness',
    name: 'FUNCTIONAL CORE & MOBILITY',
    duration: '6 Weeks',
    difficulty: 'All Levels',
    description: 'Restore full joint range, rotational athleticism, and rock-solid core stability for pain-free performance.',
    image: mobilityImg,
    caloriesBurn: '450 kcal/session',
    frequency: '3 Days / Week • 45 Mins',
    coach: 'Coach Sneha Verma',
    nutritionIncluded: false,
    badge: 'Mobility & Core',
  },
  {
    id: 'prog-beginner-4w',
    categoryKey: 'beginner',
    category: 'Beginner Programs',
    name: 'PAMS FOUNDATIONS 101',
    duration: '4 Weeks',
    difficulty: 'Beginner',
    description: 'Learn fundamental movement patterns, barbell safety, machine adjustments, and proper workout form.',
    image: beginnerImg,
    caloriesBurn: '400 kcal/session',
    frequency: '3 Days / Week • 45 Mins',
    coach: 'PAMS Master Academy Team',
    nutritionIncluded: true,
    badge: 'Starter Plan',
  },
  {
    id: 'prog-metabolic-8w',
    categoryKey: 'fatloss',
    category: 'Weight Loss',
    name: 'METABOLIC ACCELERATOR',
    duration: '8 Weeks',
    difficulty: 'Intermediate',
    description: 'Combines HIIT cardio bursts with multi-joint resistance training for non-stop post-workout calorie burning.',
    image: metabolicImg,
    caloriesBurn: '750 kcal/session',
    frequency: '4 Days / Week • 50 Mins',
    coach: 'Coach Priya Sen',
    nutritionIncluded: true,
    badge: 'Calorie Torch',
  },
];

const ProgramsSection = ({ onSelectProgram }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeModalProgram, setActiveModalProgram] = useState(null);

  const filteredPrograms = selectedCategory === 'all'
    ? PROGRAMS_DATA
    : PROGRAMS_DATA.filter((p) => p.categoryKey === selectedCategory);

  const handleOpenDetail = (program) => {
    setActiveModalProgram(program);
  };

  const handleEnroll = (program) => {
    if (onSelectProgram) {
      onSelectProgram({
        id: program.id,
        title: program.name,
        activity: `Program: ${program.name}`,
        category: 'gym',
        membershipTier: 'Pro',
        pricePerHour: 1499,
        duration: program.duration,
      });
    } else {
      const el = document.getElementById('membership');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="pams-section programs-showcase-section" id="programs">
      <div className="pams-section-container">
        {/* Section Header */}
        <div className="pams-section-header">
          <div className="header-badge-wrap">
            <span className="pams-badge-pill">STRUCTURED BLUEPRINTS</span>
          </div>
          <h2 className="pams-section-title">
            GOAL-BASED <span className="title-highlight">PROGRAMS</span>
          </h2>
          <p className="pams-section-subtitle">
            Science-backed training periodization tailored to your exact fitness and performance objectives.
          </p>

          {/* Program Category Filters */}
          <div className="programs-filter-bar">
            {PROGRAM_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`prog-filter-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Programs Grid */}
        <div className="programs-cards-grid">
          {filteredPrograms.map((program) => (
            <div key={program.id} className="program-modern-card">
              <div className="program-card-visual">
                <img
                  src={program.image}
                  alt={program.name}
                  className="program-img"
                  loading="lazy"
                />
                <div className="program-card-scrim" />
                <span className="program-category-badge">{program.category}</span>
                {program.badge && <span className="program-accent-badge">{program.badge}</span>}
              </div>

              <div className="program-card-content">
                <div className="program-meta-row">
                  <span className="meta-pill duration">⏱️ {program.duration}</span>
                  <span className="meta-pill difficulty">⚡ {program.difficulty}</span>
                </div>

                <h3 className="program-card-name">{program.name}</h3>
                <p className="program-card-desc">{program.description}</p>

                <div className="program-coach-tag">
                  <span className="coach-avatar-mini">👨‍🏫</span>
                  <span>{program.coach}</span>
                </div>

                <div className="program-card-cta-box">
                  <button
                    type="button"
                    className="btn-explore-program"
                    onClick={() => handleOpenDetail(program)}
                  >
                    <span>Explore Program</span>
                    <span className="arrow-chip">→</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Program Deep Dive Modal */}
      <ProgramDetailModal
        isOpen={Boolean(activeModalProgram)}
        onClose={() => setActiveModalProgram(null)}
        program={activeModalProgram}
        onEnroll={handleEnroll}
      />
    </section>
  );
};

export default ProgramsSection;
