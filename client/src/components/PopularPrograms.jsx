import React from 'react';
import gymImg from '../assets/gym_pushups.jpg';
import cricketImg from '../assets/cricket_action.jpg';
import basketballImg from '../assets/basketball_action.jpg';
import badmintonImg from '../assets/badminton_player.jpg';
import swimmingImg from '../assets/swimming_action.jpg';
import yogaImg from '../assets/yoga_meditation.jpg';

const programsData = [
  {
    id: 'gym',
    title: 'Gym',
    description: 'Build strength. Improve fitness.',
    duration: '45 mins',
    level: 'All Levels',
    image: gymImg,
    badgeIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 5v14M18 5v14M4 8v8M20 8v8M2 10v4M22 10v4M6 12h12" />
      </svg>
    ),
  },
  {
    id: 'cricket',
    title: 'Cricket',
    description: 'Master every shot. Dominate pitch.',
    duration: '90 mins',
    level: 'All Levels',
    image: cricketImg,
    badgeIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 18l7.5-7.5a2 2 0 0 1 3 0l1.5 1.5a2 2 0 0 1 0 3L8.5 22.5l-4.5-4.5z" transform="scale(0.8) translate(1, -2)" />
        <path d="M12 5l3-3" strokeWidth="2.5" />
        <circle cx="17" cy="17" r="3" strokeWidth="2" />
      </svg>
    ),
  },
  {
    id: 'basketball',
    title: 'Basketball',
    description: 'Fast breaks. High flying agility.',
    duration: '60 mins',
    level: 'All Levels',
    image: basketballImg,
    badgeIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        <path d="M2 12h20" />
      </svg>
    ),
  },
  {
    id: 'badminton',
    title: 'Badminton',
    description: 'Fast moves. Better reflexes.',
    duration: '60 mins',
    level: 'All Levels',
    image: badmintonImg,
    badgeIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="19" r="2.5" />
        <path d="M9.5 17.5L6 6c0 0 4-1 6-1s6 1 6 1l-3.5 11.5" />
        <path d="M7 9h10M8 13h8" />
      </svg>
    ),
  },
  {
    id: 'swimming',
    title: 'Swimming',
    description: 'Be healthier. Feel lighter.',
    duration: '45 mins',
    level: 'All Levels',
    image: swimmingImg,
    badgeIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF202B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 18c1.5 0 2.5-.8 3.5-.8s2 .8 3.5.8 2.5-.8 3.5-.8 2 .8 3.5.8 2.5-.8 3.5-.8 2 .8 3.5.8" />
        <path d="M2 21c1.5 0 2.5-.8 3.5-.8s2 .8 3.5.8 2.5-.8 3.5-.8 2 .8 3.5.8 2.5-.8 3.5-.8 2 .8 3.5.8" />
        <circle cx="18.5" cy="5.5" r="2" />
        <path d="M7 13.5l3-2 3.5 2 4.5-3.5" />
      </svg>
    ),
  },
  {
    id: 'yoga',
    title: 'Yoga',
    description: 'Balance your mind & body.',
    duration: '45 mins',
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
];

const PopularPrograms = ({ onBookProgram, onViewAll }) => {
  return (
    <section className="programs-section">
      <div className="programs-container">
        {/* Section Header */}
        <div className="programs-header">
          <h2 className="programs-title">Popular Programs</h2>
          <button className="btn-view-all" onClick={onViewAll}>
            View All <span className="arrow-icon">→</span>
          </button>
        </div>

        {/* Programs Grid */}
        <div className="programs-grid">
          {programsData.map((prog) => (
            <div key={prog.id} className="program-card">
              {/* Image Frame with Floating Badge */}
              <div className="card-image-wrap">
                <img
                  src={prog.image}
                  alt={`${prog.title} Program`}
                  className="card-image"
                  loading="lazy"
                />
                <div className="card-floating-badge" title={prog.title}>
                  {prog.badgeIcon}
                </div>
                <div className="card-image-overlay" />
              </div>

              {/* Card Body */}
              <div className="card-body">
                <h3 className="card-title">{prog.title}</h3>
                <p className="card-description">{prog.description}</p>

                {/* Card Meta Row */}
                <div className="card-meta-row">
                  <span className="card-meta-item">
                    <svg className="meta-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    {prog.duration}
                  </span>

                  <span className="card-meta-item">
                    <svg className="meta-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 20V10M12 20V4M6 20v-6" />
                    </svg>
                    {prog.level}
                  </span>
                </div>

                {/* CTA Button */}
                <button
                  className="btn-book-now"
                  onClick={() => onBookProgram(prog)}
                >
                  Book Now <span className="arrow-small">→</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PopularPrograms;
