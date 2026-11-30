import React from 'react';
import fitnessDealBannerImg from '../assets/pams_fitness_deal_banner.jpg';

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
          aria-label="Great Deals on Gym & Fitness Passes - Explore Plans"
        >
          <img 
            src={fitnessDealBannerImg} 
            alt="PAMS Fitness & Gym Pass Sale - Great Deals on Gym & Fitness Passes" 
            className="banner-panoramic-img"
            loading="eager"
          />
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
