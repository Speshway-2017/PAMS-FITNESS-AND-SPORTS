import React, { useState, useEffect, useRef } from 'react';
import heroAthleteImg from '../assets/hero_athlete.jpg';
import cricketHeroImg from '../assets/cricket_action.jpg';
import basketballHeroImg from '../assets/basketball_action.jpg';

const heroSlides = [
  {
    id: 0,
    categoryTracker: ['FITNESS', 'SPORTS', 'WELLNESS'],
    headlineTop: 'TRAIN HARD.',
    headlineHighlight: 'PLAY HARDER.',
    subtext: 'Get access to world-class gyms, expert trainers, and multiple sports — all in one place.',
    image: heroAthleteImg,
    altText: 'Elite Gym Training at PAMS Fitness',
    badge: 'Strength & Performance',
  },
  {
    id: 1,
    categoryTracker: ['CRICKET', 'BASKETBALL', 'ARENA'],
    headlineTop: 'UNLEASH POWER.',
    headlineHighlight: 'OWN THE GAME.',
    subtext: 'Floodlit cricket stadiums, championship basketball courts, and professional sports coaching.',
    image: cricketHeroImg,
    altText: 'Cricket Championship Turf at PAMS',
    badge: 'Pro Sports Arena',
  },
  {
    id: 2,
    categoryTracker: ['SWIMMING', 'BADMINTON', 'YOGA'],
    headlineTop: 'CHAMPIONS RISE.',
    headlineHighlight: 'REACH NEW PEAKS.',
    subtext: 'Olympic temperature-controlled pools, precision badminton courts, and holistic wellness studios.',
    image: basketballHeroImg,
    altText: 'Championship Court at PAMS Sports',
    badge: 'Agility & Recovery',
  },
];

const Hero = ({ onOpenJoin, onExploreSports }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const slideCount = heroSlides.length;

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideCount);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused, slideCount]);

  const goToPrev = () => {
    setCurrentSlide((prev) => (prev === 0 ? slideCount - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slideCount);
  };

  const activeSlideData = heroSlides[currentSlide];

  return (
    <section
      className="hero-section"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="hero-backdrop-glow" />

      <div className="hero-container">
        {/* Left Content Column with Dynamic Slide Animation */}
        <div className="hero-content" key={`content-${currentSlide}`}>
          <div className="hero-category-tracker">
            {activeSlideData.categoryTracker.map((cat, i) => (
              <React.Fragment key={cat}>
                <span>{cat}</span>
                {i < activeSlideData.categoryTracker.length - 1 && (
                  <span className="divider">/</span>
                )}
              </React.Fragment>
            ))}
          </div>

          <h1 className="hero-headline">
            {activeSlideData.headlineTop}
            <span className="hero-headline-highlight">
              {activeSlideData.headlineHighlight}
            </span>
          </h1>

          <p className="hero-subtext">{activeSlideData.subtext}</p>

          <div className="hero-cta-group">
            <button className="btn-hero-primary" onClick={onOpenJoin}>
              Join Now <span className="arrow-icon">→</span>
            </button>
            <button className="btn-hero-secondary" onClick={onExploreSports}>
              Explore Sports
            </button>
          </div>
        </div>

        {/* Right Athlete Visual Column Carousel */}
        <div className="hero-visual-wrapper">
          <div className="hero-image-frame">
            {heroSlides.map((slide, index) => (
              <div
                key={slide.id}
                className={`hero-slide-item ${index === currentSlide ? 'active' : ''}`}
              >
                <img
                  src={slide.image}
                  alt={slide.altText}
                  className="hero-athlete-img"
                />
                <div className="hero-slide-tag">{slide.badge}</div>
              </div>
            ))}

            {/* Overlays for Seamless Dark Theme Blend */}
            <div className="hero-overlay-gradient-left" />
            <div className="hero-overlay-gradient-bottom" />
            <div className="hero-ambient-red-glow" />

            {/* Carousel Arrow Controls */}
            <button
              className="hero-arrow-btn prev"
              onClick={goToPrev}
              aria-label="Previous Slide"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>

            <button
              className="hero-arrow-btn next"
              onClick={goToNext}
              aria-label="Next Slide"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>

          {/* Slider Pagination Dots (3 Dots/Pills) */}
          <div className="hero-slider-pagination">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.id}
                className={`pagination-dot ${currentSlide === index ? 'active' : ''}`}
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
