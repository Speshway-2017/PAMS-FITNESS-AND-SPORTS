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

const defaultSportsList = [
  {
    id: 'football',
    name: 'Football',
    type: 'Outdoor',
    pricePerHour: 1200,
    courtsCount: 2,
    image: footballSlideImg,
    description: 'FIFA Standard 7-a-side artificial turf with tournament floodlights',
  },
  {
    id: 'badminton',
    name: 'Badminton',
    type: 'Indoor',
    pricePerHour: 500,
    courtsCount: 6,
    image: badmintonSmashImg,
    description: 'BWF certified wooden synthetic courts with pro lighting',
  },
  {
    id: 'cricket',
    name: 'Cricket',
    type: 'Outdoor',
    pricePerHour: 1500,
    courtsCount: 4,
    image: cricketActionImg,
    description: 'Pro bowling machine nets & floodlit box cricket arena',
  },
  {
    id: 'basketball',
    name: 'Basketball',
    type: 'Indoor',
    pricePerHour: 800,
    courtsCount: 2,
    image: basketballActionImg,
    description: 'FIBA regulation hardwood court with electronic scoreboards',
  },
  {
    id: 'swimming',
    name: 'Swimming',
    type: 'Indoor',
    pricePerHour: 400,
    courtsCount: 1,
    image: swimmingActionImg,
    description: 'Olympic 50m temperature-controlled 8-lane swimming facility',
  },
  {
    id: 'pickleball',
    name: 'Pickleball',
    type: 'Indoor',
    pricePerHour: 600,
    courtsCount: 3,
    image: pickleballActionImg,
    description: 'Dynamic indoor pickleball courts with tournament-grade surface',
  },
];

const SportsSection = ({ onBookSport }) => {
  const landingContent = useLandingContent();
  const sportsData = landingContent?.sports || {};
  const rawItems = sportsData.items;
  const sportsItems = (Array.isArray(rawItems) && rawItems.length > 0) ? rawItems : defaultSportsList;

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
              src={sportsData.bannerImage || bannerSoccerImg}
              alt="Soccer Player Action"
              className="sports-banner-hero-img"
            />
            <div className="banner-gradient-overlay" />
          </div>
        </div>

        {/* Sports Cards Grid */}
        <div className="sports-showcase-grid">
          {sportsItems.map((sport, idx) => {
            const bgImage = sport.image || imageMap[sport.id] || defaultSportsList[idx % defaultSportsList.length]?.image || footballSlideImg;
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
