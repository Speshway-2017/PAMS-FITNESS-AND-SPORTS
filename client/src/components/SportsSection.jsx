import React from 'react';
import bannerSoccerImg from '../assets/sports_banner_soccer.jpg';
import footballSlideImg from '../assets/football_slide_exact.jpg';
import badmintonSmashImg from '../assets/badminton_smash_exact.jpg';
import cricketActionImg from '../assets/cricket_action.jpg';
import basketballActionImg from '../assets/basketball_action.jpg';
import swimmingActionImg from '../assets/swimming_action.jpg';
import pickleballActionImg from '../assets/pickleball_action.jpg';

const sportsGridData = [
  {
    id: 'football',
    name: 'Football',
    type: 'Outdoor',
    image: footballSlideImg,
  },
  {
    id: 'badminton',
    name: 'Badminton',
    type: 'Indoor',
    image: badmintonSmashImg,
  },
  {
    id: 'cricket',
    name: 'Cricket',
    type: 'Outdoor',
    image: cricketActionImg,
  },
  {
    id: 'basketball',
    name: 'Basketball',
    type: 'Indoor',
    image: basketballActionImg,
  },
  {
    id: 'swimming',
    name: 'Swimming',
    type: 'Indoor',
    image: swimmingActionImg,
  },
  {
    id: 'pickleball',
    name: 'Pickleball',
    type: 'Indoor',
    image: pickleballActionImg,
  },
];

const SportsSection = ({ onBookSport }) => {
  return (
    <section className="sports-showcase-section" id="sports">
      <div className="sports-showcase-container">
        {/* Top Sports Feature Header Banner */}
        <div className="sports-banner-card">
          <div className="sports-banner-left">
            <h2 className="sports-banner-title">SPORTS</h2>
            <p className="sports-banner-subtitle">Play. Compete. Grow.</p>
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

        {/* 6 Sports Cards Grid (3x2 layout) */}
        <div className="sports-showcase-grid">
          {sportsGridData.map((sport) => (
            <div key={sport.id} className="sport-showcase-card">
              {/* Background Action Photography */}
              <img
                src={sport.image}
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

                <button
                  className="btn-sport-book-now"
                  onClick={() => onBookSport(sport)}
                >
                  Book Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SportsSection;
