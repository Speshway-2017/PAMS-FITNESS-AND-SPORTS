import React, { useRef, useState } from 'react';
import yogaImg from '../assets/group_class_yoga.jpg';
import strengthImg from '../assets/group_class_strength.jpg';
import hrxImg from '../assets/group_class_hrx.jpg';
import danceImg from '../assets/group_class_dance.jpg';

const GROUP_CLASSES = [
  {
    id: 'yoga',
    brandPrefix: 'evolve',
    brandTitle: 'YOGA',
    subtitle: 'FLEXIBILITY • MINDFUL TRANSITIONS',
    intensity: 'Mobility & Recovery',
    duration: '50 Min',
    calories: '280 kcal',
    image: yogaImg,
    themeColor: '#38BDF8',
  },
  {
    id: 'strength',
    brandPrefix: 'pams',
    brandTitle: 'Strength +',
    subtitle: 'PLYO-AGILITY • ENDURANCE',
    intensity: 'Hypertrophy & Power',
    duration: '55 Min',
    calories: '520 kcal',
    image: strengthImg,
    themeColor: '#F59E0B',
  },
  {
    id: 'hrx',
    brandPrefix: 'pams',
    brandTitle: 'HRX WORKOUT',
    subtitle: 'MUSCLE GAIN • STRENGTH',
    intensity: 'Metabolic Conditioning',
    duration: '45 Min',
    calories: '580 kcal',
    image: hrxImg,
    themeColor: '#10B981',
  },
  {
    id: 'dance',
    brandPrefix: 'zumba',
    brandTitle: 'DANCE FITNESS',
    subtitle: 'CARDIO • ENDURANCE',
    intensity: 'High-Energy Cardio',
    duration: '50 Min',
    calories: '500 kcal',
    image: danceImg,
    themeColor: '#EC4899',
  },
];

const PamsGroupClassesSection = ({ onBookClass, onExploreClass, onOpenClassDetail }) => {
  const carouselRef = useRef(null);
  const [hoveredCardId, setHoveredCardId] = useState('dance'); // default active highlight matching screenshot

  const scroll = (direction) => {
    if (carouselRef.current) {
      const scrollAmount = direction === 'left' ? -380 : 380;
      carouselRef.current.scrollBy({
        left: scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handleCardClick = (cls) => {
    if (onOpenClassDetail) {
      onOpenClassDetail(cls);
    } else if (onExploreClass) {
      onExploreClass(cls);
    } else if (onBookClass) {
      onBookClass({
        id: `group-${cls.id}`,
        title: `${cls.brandTitle} Group Class`,
        activity: `Group Fitness: ${cls.brandTitle}`,
        category: 'gym',
        pricePerHour: 499,
        duration: cls.duration,
      });
    }
  };

  return (
    <section className="pams-section pams-group-classes-section" id="group-classes" aria-label="Trainer-led group classes">
      <div className="pams-section-container">
        {/* Section Header */}
        <div className="group-classes-header-row">
          <h2 className="group-classes-main-title">
            Trainer-led group classes
          </h2>
          <p className="group-classes-subhead">
            Dynamic, coach-guided group workouts programmed for strength, cardio, and peak functional conditioning.
          </p>
        </div>

        {/* Carousel Slider Wrapper */}
        <div className="group-classes-carousel-wrapper">
          {/* Left Arrow Button */}
          <button
            type="button"
            className="carousel-nav-btn nav-btn-left"
            onClick={() => scroll('left')}
            aria-label="Previous group classes"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          {/* Cards Track */}
          <div className="group-classes-cards-track" ref={carouselRef}>
            {GROUP_CLASSES.map((cls) => {
              const isHovered = hoveredCardId === cls.id;
              return (
                <div
                  key={cls.id}
                  className={`group-class-portrait-card ${isHovered ? 'highlighted' : ''}`}
                  onMouseEnter={() => setHoveredCardId(cls.id)}
                  onClick={() => handleCardClick(cls)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${cls.brandTitle} group class`}
                >
                  {/* Atmospheric Background Photo */}
                  <img
                    src={cls.image}
                    alt={cls.brandTitle}
                    className="group-class-card-bg"
                    loading="lazy"
                  />

                  {/* Multi-stage Lighting & Dark Gradient Overlay */}
                  <div className="group-class-gradient-overlay" />

                  {/* Top Stats Tag */}
                  <div className="group-class-top-meta">
                    <span className="class-burn-chip">🔥 {cls.calories}</span>
                    <span className="class-time-chip">⏱ {cls.duration}</span>
                  </div>

                  {/* Bottom Typography & Brand Block */}
                  <div className="group-class-card-content">
                    <span className="class-brand-prefix">{cls.brandPrefix}</span>
                    <h3 className="class-brand-title">{cls.brandTitle}</h3>
                    <p className="class-subtitle-specs">{cls.subtitle}</p>

                    {/* Interactive Explore / Book Button */}
                    <div className="class-action-wrap">
                      <button
                        type="button"
                        className="btn-explore-class-pill"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCardClick(cls);
                        }}
                      >
                        <span className="explore-pill-dots">::</span> EXPLORE
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Arrow Button */}
          <button
            type="button"
            className="carousel-nav-btn nav-btn-right"
            onClick={() => scroll('right')}
            aria-label="Next group classes"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default PamsGroupClassesSection;
