import React, { useState } from 'react';
import gymImg from '../assets/gym_pushups.jpg';
import yogaImg from '../assets/yoga_meditation.jpg';
import zumbaImg from '../assets/zumba_dance_party.jpg';
import ptImg from '../assets/trainers_bg_gym.jpg';
import groupClassesImg from '../assets/zumba_latin_cardio.jpg';
import strengthImg from '../assets/hero_athlete.jpg';
import cardioImg from '../assets/pams_pro_training.jpg';
import functionalImg from '../assets/zumba_toning.jpg';

const FITNESS_CATEGORIES = [
  {
    id: 'gym',
    title: 'Gym',
    badge: 'Open 5:00 AM - 11:00 PM',
    description: 'State-of-the-art floor equipped with Olympic powerlifting platforms, calibrated plates, and precision biomechanical pin-loaded machines.',
    image: gymImg,
    stats: '15,000+ sq.ft • 120+ Machines',
  },
  {
    id: 'yoga',
    title: 'Yoga',
    badge: 'Mind & Mobility',
    description: 'Vinyasa flow, Ashtanga mobility, restorative Yin yoga, and guided breathwork designed for deep flexibility and mental clarity.',
    image: yogaImg,
    stats: 'Daily Morning & Evening Batches',
  },
  {
    id: 'zumba',
    title: 'Zumba',
    badge: 'High-Energy Cardio',
    description: 'Fast-paced, infectious Latin rhythm dance fitness that burns 500+ calories per session while boosting coordination and stamina.',
    image: zumbaImg,
    stats: 'Certified Zumba Instructors',
  },
  {
    id: 'personal-training',
    title: 'Personal Training',
    badge: '1-on-1 Dedicated',
    description: 'Customized training blueprints, posture & movement analysis, dedicated nutrition coaching, and weekly biometric reviews.',
    image: ptImg,
    stats: 'NSCA & ACE Certified Master Coaches',
  },
  {
    id: 'group-classes',
    title: 'Group Classes',
    badge: 'Community Power',
    description: 'Electrifying group workouts including HIIT circuits, athletic bootcamps, spin sprints, and core blast sessions.',
    image: groupClassesImg,
    stats: '40+ Weekly Classes • All Levels',
  },
  {
    id: 'strength-training',
    title: 'Strength Training',
    badge: 'Power & Hypertrophy',
    description: 'Structured compound lifting protocols, progressive overload guidance, squat & deadlift clinics, and lean muscle building.',
    image: strengthImg,
    stats: 'Olympic Barbells & Dumbbells to 60kg',
  },
  {
    id: 'cardio',
    title: 'Cardio',
    badge: 'VO2 Max & Stamina',
    description: 'Assault curved treadmills, smart magnetic rowers, SkiErgs, and high-altitude conditioning zone for peak cardiac output.',
    image: cardioImg,
    stats: 'Telemetry Heart Rate Tracking',
  },
  {
    id: 'functional-training',
    title: 'Functional Training',
    badge: 'Athletic Conditioning',
    description: 'Kettlebells, battle ropes, plyo boxes, sled turf pushes, and dynamic multi-planar movement drills for real-world athletic power.',
    image: functionalImg,
    stats: 'Indoor Turf Lane & Rig Matrix',
  },
];

const FitnessSection = ({ onBookClass }) => {
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredCategories = activeFilter === 'all'
    ? FITNESS_CATEGORIES
    : FITNESS_CATEGORIES.filter((c) => c.id === activeFilter);

  const handleExplore = (category) => {
    if (onBookClass) {
      onBookClass({
        id: category.id,
        title: category.title,
        activity: `Fitness: ${category.title}`,
        category: 'gym',
        pricePerHour: 499,
      });
    }
  };

  return (
    <section className="pams-section fitness-showcase-section" id="fitness">
      <div className="pams-section-container">
        {/* Section Header */}
        <div className="pams-section-header">
          <div className="header-badge-wrap">
            <span className="pams-badge-pill">DISCOVER FITNESS</span>
          </div>
          <h2 className="pams-section-title">
            WORLD-CLASS FITNESS <span className="title-highlight">EXPERIENCES</span>
          </h2>
          <p className="pams-section-subtitle">
            Engineered for strength, endurance, mobility, and lifelong health. Explore our premium fitness disciplines.
          </p>

          {/* Quick Filter Pills */}
          <div className="fitness-filter-bar">
            <button
              type="button"
              className={`filter-pill-btn ${activeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              All Disciplines
            </button>
            <button
              type="button"
              className={`filter-pill-btn ${activeFilter === 'gym' ? 'active' : ''}`}
              onClick={() => setActiveFilter('gym')}
            >
              🏋️ Gym
            </button>
            <button
              type="button"
              className={`filter-pill-btn ${activeFilter === 'strength-training' ? 'active' : ''}`}
              onClick={() => setActiveFilter('strength-training')}
            >
              💪 Strength
            </button>
            <button
              type="button"
              className={`filter-pill-btn ${activeFilter === 'yoga' ? 'active' : ''}`}
              onClick={() => setActiveFilter('yoga')}
            >
              🧘 Yoga
            </button>
            <button
              type="button"
              className={`filter-pill-btn ${activeFilter === 'zumba' ? 'active' : ''}`}
              onClick={() => setActiveFilter('zumba')}
            >
              💃 Zumba
            </button>
            <button
              type="button"
              className={`filter-pill-btn ${activeFilter === 'personal-training' ? 'active' : ''}`}
              onClick={() => setActiveFilter('personal-training')}
            >
              🥇 Personal Training
            </button>
          </div>
        </div>

        {/* 8 Category Cards Grid */}
        <div className="fitness-categories-grid">
          {filteredCategories.map((category) => (
            <div key={category.id} className="fitness-category-card">
              <div className="category-image-wrapper">
                <img
                  src={category.image}
                  alt={category.title}
                  className="category-card-img"
                  loading="lazy"
                />
                <div className="category-card-gradient" />
                <span className="category-badge-chip">{category.badge}</span>
              </div>

              <div className="category-card-body">
                <div className="category-title-row">
                  <h3 className="category-title">{category.title}</h3>
                </div>

                <p className="category-desc">{category.description}</p>

                <div className="category-stats-tag">
                  <span>⚡ {category.stats}</span>
                </div>

                <div className="category-card-footer">
                  <button
                    type="button"
                    className="btn-explore-category"
                    onClick={() => handleExplore(category)}
                  >
                    <span>Explore {category.title}</span>
                    <span className="arrow-chip">→</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FitnessSection;
