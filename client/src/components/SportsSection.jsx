import React from 'react';
import bannerSoccerImg from '../assets/sports_banner_soccer.jpg';
import footballSlideImg from '../assets/football_slide_exact.jpg';
import badmintonSmashImg from '../assets/badminton_smash_exact.jpg';
import cricketActionImg from '../assets/cricket_action.jpg';
import basketballActionImg from '../assets/basketball_action.jpg';
import swimmingActionImg from '../assets/swimming_action.jpg';
import pickleballActionImg from '../assets/pickleball_action.jpg';
import { useLandingContent } from '../utils/landingContent';

const imageMap = {
  football: footballSlideImg,
  badminton: badmintonSmashImg,
  cricket: cricketActionImg,
  basketball: basketballActionImg,
  swimming: swimmingActionImg,
  pickleball: pickleballActionImg,
};

const defaultSportImages = [
  footballSlideImg,
  badmintonSmashImg,
  cricketActionImg,
  basketballActionImg,
  swimmingActionImg,
  pickleballActionImg,
];

const SportsSection = ({ onBookSport }) => {
  const landingContent = useLandingContent();
  const sportsData = landingContent?.sports || {};
  const sportsItems = sportsData.items || [];

  return (
    <section className="sports-showcase-section" id="sports">
      <div className="sports-showcase-container">
        {/* Top Sports Feature Header Banner */}
        <div className="sports-banner-card">
          <div className="sports-banner-left">
            <h2 className="sports-banner-title">{sportsData.sectionTitle || 'SPORTS'}</h2>
            <p className="sports-banner-subtitle">{sportsData.sectionSubtitle || 'Play. Compete. Grow.'}</p>
          </div>

          {/* Dynamic Red Speed Streak Lines */}
          <div className="sports-banner-streaks">
            <span className="streak streak-1"></span>
            <span className="streak streak-2"></span>
            <span className="streak streak-3"></span>
          </div>

          {/* Right Action Player Visual in Banner */}
          <div className="sports-banner-right">
            <img
              src={bannerSoccerImg}
              alt="Soccer Player Action"
              className="sports-banner-hero-img"
            />
            <div className="banner-gradient-overlay" />
          </div>
        </div>

        {/* Sports Cards Grid */}
        <div className="sports-showcase-grid">
          {sportsItems.map((sport, idx) => {
            const bgImage = imageMap[sport.id] || defaultSportImages[idx % defaultSportImages.length];
            return (
              <div key={sport.id || idx} className="sport-showcase-card">
                {/* Background Action Photography */}
                <img
                  src={bgImage}
                  alt={sport.name}
                  className="sport-card-bg-img"
                  loading="lazy"
                />
                <div className="sport-card-dark-scrim" />

                {/* Card Foreground Content */}
                <div className="sport-card-content">
                  <div className="sport-card-header">
                    <h3 className="sport-card-name">{sport.name}</h3>
                    <span className="sport-card-type">{sport.type}</span>
                  </div>

                  {sport.pricePerHour && (
                    <div style={{ fontSize: '0.78rem', color: '#CBD5E1', marginBottom: '8px' }}>
                      From <strong style={{ color: '#fff' }}>₹{sport.pricePerHour}</strong> / hr
                    </div>
                  )}

                  <button
                    className="btn-sport-book-now"
                    onClick={() => onBookSport(sport)}
                  >
                    Book Now
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SportsSection;
