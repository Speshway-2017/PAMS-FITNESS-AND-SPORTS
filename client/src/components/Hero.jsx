import React from 'react';
import pamsHeroBannerImg from '../assets/pams_hero_banner.jpg';
import pamsHeroBannerWideImg from '../assets/pams_hero_banner_wide.jpg';

const Hero = ({ onOpenJoin, onExplorePrograms, onScrollToPricing }) => {
  const scrollToPricingSection = () => {
    if (onScrollToPricing) {
      onScrollToPricing();
    } else {
      const el = document.getElementById('pass-pricing');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <section className="pams-main-hero-banner" id="home">
      <div className="hero-screen-container">
        {/* Animated Panoramic Gym Deal Banner (Matching Sports Section Banner) */}
        <div 
          className="playo-promo-banner animated-sports-panoramic-banner fitness-panoramic-banner" 
          onClick={scrollToPricingSection} 
          role="button" 
          tabIndex={0}
          aria-label="PAMS Fitness & Sports - Stronger You, Healthier Tomorrow"
        >
          <picture className="banner-panoramic-picture">
            <source media="(min-width: 769px)" srcSet={pamsHeroBannerWideImg} />
            <img 
              src={pamsHeroBannerImg} 
              alt="PAMS Fitness & Sports - Stronger You, Healthier Tomorrow" 
              className="banner-panoramic-img"
              loading="eager"
            />
          </picture>
          {/* Animated Laser Light Sweep Overlay */}
          <div className="banner-laser-sweep" />
          
          {/* Ambient Animated Neon Glows */}
          <div className="banner-ambient-glow glow-left" />
          <div className="banner-ambient-glow glow-right" />
          <div className="banner-ambient-glow glow-center" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
