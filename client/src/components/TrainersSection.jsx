import React, { useState } from 'react';
import trainerRohitImg from '../assets/trainer_rohit_exact.jpg';
import trainerSnehaImg from '../assets/trainer_sneha_exact.jpg';
import coachShuttleImg from '../assets/coach_shuttle.jpg';
import coachSwimmingImg from '../assets/coach_swimming.jpg';
import coachBasketballImg from '../assets/coach_basketball.jpg';

export const trainersData = [
  {
    id: 'rohit-sharma',
    name: 'Rohit Sharma',
    role: 'Strength & Conditioning Head Coach',
    specialization: 'Strength & Conditioning Coach',
    category: 'gym',
    experience: '8+ Years Experience',
    rating: '4.9',
    reviews: '124',
    image: trainerRohitImg,
    badge: 'Master Coach',
    bio: 'Specialized in compound strength mechanics, progressive overload hypertrophy programming, powerbuilding, and injury resilience for athletes.',
    certifications: ['NSCA-CSCS Specialist', 'ACE Master Personal Trainer', 'ISSA Sports Nutrition'],
    specialties: ['Hypertrophy & Muscle Gain', 'Olympic Power Cleans', 'Squat & Deadlift Biomechanics'],
    slots: ['06:00 AM - 07:30 AM', '08:00 AM - 09:30 AM', '05:30 PM - 07:00 PM', '07:30 PM - 09:00 PM'],
  },
  {
    id: 'priya-sen',
    name: 'Priya Sen',
    role: 'Badminton Head Coach',
    specialization: 'Badminton Academy & Footwork Specialist',
    category: 'sports',
    sportType: 'badminton',
    experience: '7+ Years Experience',
    rating: '4.9',
    reviews: '132',
    image: coachShuttleImg,
    badge: 'Former National Athlete',
    bio: 'Former national circuit champion. Specialized in explosive court footwork, high-velocity smash mechanics, and tactical tournament play.',
    certifications: ['BWF Level 2 Certified Coach', 'Sports Biomechanics & Agility Specialist'],
    specialties: ['Court Agility & Multi-Shuttle Drills', 'Smash Speed Optimization', 'Match Tactics'],
    slots: ['06:00 AM - 07:30 AM', '08:00 AM - 09:30 AM', '04:30 PM - 06:00 PM', '06:30 PM - 08:00 PM'],
  },
  {
    id: 'ryan-dsouza',
    name: "Ryan D'Souza",
    role: 'Olympic Aquatic Coach',
    specialization: 'Aquatic Technique & Endurance Specialist',
    category: 'sports',
    sportType: 'swimming',
    experience: '10+ Years Experience',
    rating: '4.8',
    reviews: '108',
    image: coachSwimmingImg,
    badge: 'FINA Head Coach',
    bio: 'FINA certified aquatic coach. Specialized in freestyle stroke biomechanics, underwater breathing efficiency, and competitive race pacing.',
    certifications: ['FINA Certified Head Aquatic Coach', 'Master Lifeguard & CPR Specialist'],
    specialties: ['Stroke Biomechanics & Efficiency', 'Aerobic Capacity & Stamina', 'Flip Turn Power'],
    slots: ['05:30 AM - 07:00 AM', '07:30 AM - 09:00 AM', '05:00 PM - 06:30 PM', '07:00 PM - 08:30 PM'],
  },
  {
    id: 'arjun-rao',
    name: 'Arjun Rao',
    role: 'Basketball & Agility Head Coach',
    specialization: 'Basketball Performance & Playmaking Coach',
    category: 'sports',
    sportType: 'basketball',
    experience: '9+ Years Experience',
    rating: '4.9',
    reviews: '145',
    image: coachBasketballImg,
    badge: 'FIBA Coach',
    bio: 'Former national league player. Specialized in explosive first-step agility, shooting form consistency, and high-intensity match defense.',
    certifications: ['FIBA Certified Basketball Coach', 'CSCS Athletic Conditioning Specialist'],
    specialties: ['Shooting Consistency & Mechanics', 'Explosive First-Step Agility', 'Defensive Positioning'],
    slots: ['06:30 AM - 08:00 AM', '08:30 AM - 10:00 AM', '05:00 PM - 06:30 PM', '07:00 PM - 08:30 PM'],
  },
  {
    id: 'sneha-verma',
    name: 'Sneha Verma',
    role: 'Yoga & Mindfulness Master',
    specialization: 'Mindfulness & Mobility Coach',
    category: 'yoga',
    experience: '6+ Years Experience',
    rating: '4.8',
    reviews: '98',
    image: trainerSnehaImg,
    badge: '500-Hr RYT',
    bio: 'Specialized in Vinyasa flow, athletic mobility recovery, postural correction, and breathwork for nervous system regulation and focus.',
    certifications: ['500-Hour RYT Certified Yoga Master', 'Yin Yoga & Sound Healing Certification'],
    specialties: ['Athletic Flexibility & Mobility', 'Pranayama & Meditation', 'Postural Restoration'],
    slots: ['06:00 AM - 07:15 AM', '07:30 AM - 08:45 AM', '05:00 PM - 06:15 PM', '06:30 PM - 07:45 PM'],
  },
];

const TrainersSection = ({ onSelectTrainer }) => {
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredTrainers = activeCategory === 'all'
    ? trainersData
    : trainersData.filter((t) => t.category === activeCategory || (activeCategory === 'sports' && t.category === 'sports'));

  return (
    <section className="pams-section trainers-showcase-section" id="trainers">
      <div className="pams-section-container">
        {/* Section Header */}
        <div className="pams-section-header">
          <div className="header-badge-wrap">
            <span className="pams-badge-pill">MASTER COACHES</span>
          </div>
          <h2 className="pams-section-title">
            MEET OUR <span className="title-highlight">ELITE TRAINERS</span>
          </h2>
          <p className="pams-section-subtitle">
            World-class coaches, former national athletes, and certified sports scientists dedicated to your transformation.
          </p>

          <div className="trainers-filter-bar">
            <button
              type="button"
              className={`trainer-filter-btn ${activeCategory === 'all' ? 'active' : ''}`}
              onClick={() => setActiveCategory('all')}
            >
              All Coaches ({trainersData.length})
            </button>
            <button
              type="button"
              className={`trainer-filter-btn ${activeCategory === 'gym' ? 'active' : ''}`}
              onClick={() => setActiveCategory('gym')}
            >
              🏋️ Strength & Conditioning
            </button>
            <button
              type="button"
              className={`trainer-filter-btn ${activeCategory === 'sports' ? 'active' : ''}`}
              onClick={() => setActiveCategory('sports')}
            >
              🏸 Sports Academies
            </button>
            <button
              type="button"
              className={`trainer-filter-btn ${activeCategory === 'yoga' ? 'active' : ''}`}
              onClick={() => setActiveCategory('yoga')}
            >
              🧘 Yoga & Mobility
            </button>
          </div>
        </div>

        {/* Trainers Cards Grid */}
        <div className="trainers-cards-grid">
          {filteredTrainers.map((trainer) => (
            <div key={trainer.id} className="trainer-pro-card">
              <div className="trainer-card-image-wrap">
                <img
                  src={trainer.image}
                  alt={trainer.name}
                  className="trainer-card-avatar"
                  loading="lazy"
                />
                <div className="trainer-image-scrim" />
                <span className="trainer-badge-tag">{trainer.badge}</span>
                <span className="trainer-experience-pill">{trainer.experience}</span>
              </div>

              <div className="trainer-card-info">
                <div className="trainer-name-row">
                  <h3 className="trainer-name">{trainer.name}</h3>
                  <div className="trainer-rating-chip">
                    ⭐ {trainer.rating} <small>({trainer.reviews})</small>
                  </div>
                </div>

                <div className="trainer-spec-title">
                  {trainer.specialization || trainer.role}
                </div>

                <p className="trainer-bio-quote">"{trainer.bio}"</p>

                {/* Certifications List */}
                <div className="trainer-cert-list">
                  {(trainer.certifications || []).slice(0, 2).map((cert, idx) => (
                    <span key={idx} className="cert-pill">
                      ✓ {cert}
                    </span>
                  ))}
                </div>

                {/* CTA View Profile Button */}
                <div className="trainer-card-cta">
                  <button
                    type="button"
                    className="btn-view-trainer-profile"
                    onClick={() => onSelectTrainer(trainer)}
                  >
                    <span>View Profile & Book Slot</span>
                    <span className="arrow-icon">→</span>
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

export default TrainersSection;
