import React from 'react';

const sportsList = [
  {
    id: 'gym',
    name: 'GYM',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 5v14M18 5v14M4 8v8M20 8v8M2 10v4M22 10v4M6 12h12" />
      </svg>
    ),
  },
  {
    id: 'cricket',
    name: 'CRICKET',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {/* Cricket Bat & Ball */}
        <path d="M5 19l8.5-8.5a2.5 2.5 0 0 1 3.5 0l2 2a2.5 2.5 0 0 1 0 3.5L10.5 24.5l-5.5-5.5z" transform="scale(0.8) translate(1, -2)" />
        <path d="M14 6l4-4" strokeWidth="2.5" />
        <circle cx="18" cy="18" r="3.5" strokeWidth="2" />
        <path d="M16 17a3 3 0 0 0 4 2" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    id: 'basketball',
    name: 'BASKETBALL',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        <path d="M2 12h20" />
      </svg>
    ),
  },
  {
    id: 'badminton',
    name: 'BADMINTON',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="19" r="2.5" />
        <path d="M9.5 17.5L6 6c0 0 4-1 6-1s6 1 6 1l-3.5 11.5" />
        <path d="M7 9h10M8 13h8" />
      </svg>
    ),
  },
  {
    id: 'swimming',
    name: 'SWIMMING',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 18c1.5 0 2.5-.8 3.5-.8s2 .8 3.5.8 2.5-.8 3.5-.8 2 .8 3.5.8 2.5-.8 3.5-.8 2 .8 3.5.8" />
        <path d="M2 21c1.5 0 2.5-.8 3.5-.8s2 .8 3.5.8 2.5-.8 3.5-.8 2 .8 3.5.8 2.5-.8 3.5-.8 2 .8 3.5.8" />
        <circle cx="18.5" cy="5.5" r="2" />
        <path d="M7 13.5l3-2 3.5 2 4.5-3.5" />
        <path d="M10 11.5L6.5 9l-4 1" />
      </svg>
    ),
  },
  {
    id: 'yoga',
    name: 'YOGA',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="4" r="2" />
        <path d="M12 7v5" />
        <path d="M7 10l5 2 5-2" />
        <path d="M4 17l4-2 4 4 4-4 4 2" />
        <path d="M8 20h8" />
      </svg>
    ),
  },
];

const SportsStrip = ({ selectedSport, onSelectSport }) => {
  return (
    <div className="sports-strip-wrapper">
      <div className="sports-strip-card">
        {sportsList.map((sport) => (
          <button
            key={sport.id}
            className={`sport-item-btn ${selectedSport === sport.id ? 'active' : ''}`}
            onClick={() => onSelectSport(sport.id)}
          >
            <div className="sport-icon-circle">{sport.icon}</div>
            <span className="sport-label">{sport.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SportsStrip;
