import React, { useState } from 'react';
import trainerRohitImg from '../assets/trainer_rohit_lineup.jpg';
import trainerSnehaImg from '../assets/trainer_sneha_exact.jpg';
import trainerArjunImg from '../assets/trainer_arjun_exact.jpg';
import trainerRahulImg from '../assets/pams_member_rahul.jpg';
import trainerAnanyaImg from '../assets/pams_member_ananya.jpg';

export const LINEUP_TRAINERS = [
  {
    id: 'vasudha-strength',
    displayName: 'VASUDHA',
    discipline: 'STRENGTH',
    name: 'Vasudha Sharma',
    role: 'Strength & Conditioning Master',
    specialization: 'Hypertrophy & Olympic Powerlifting',
    experience: '8+ Years Experience',
    rating: '4.9',
    reviews: '148',
    image: trainerRohitImg,
    badge: 'Master Coach',
    bio: 'Specialized in compound strength biomechanics, progressive overload hypertrophy programming, and athletic power building.',
    certifications: ['NSCA-CSCS Specialist', 'ACE Master Personal Trainer', 'ISSA Sports Nutrition'],
    specialties: ['Hypertrophy & Muscle Gain', 'Barbell Biomechanics', 'Explosive Strength'],
    slots: ['06:00 AM - 07:30 AM', '08:00 AM - 09:30 AM', '05:30 PM - 07:00 PM', '07:30 PM - 09:00 PM'],
    category: 'gym',
    tag: 'STRENGTH & POWER',
  },
  {
    id: 'anil-yoga',
    displayName: 'ANIL',
    discipline: 'YOGA',
    name: 'Anil Kumar',
    role: 'Mindfulness & Ashtanga Master',
    specialization: 'Classical Hatha & Breathwork',
    experience: '10+ Years Experience',
    rating: '4.9',
    reviews: '172',
    image: trainerRahulImg,
    badge: '500-Hr RYT Master',
    bio: 'Deeply rooted in classical Ashtanga Vinyasa, breath-movement synchronicity, meditative alignment, and spinal restoration.',
    certifications: ['500-Hour RYT Certified Yoga Master', 'Pranayama & Sound Healing Specialist'],
    specialties: ['Ashtanga Flow', 'Pranayama Breathwork', 'Postural Realignment'],
    slots: ['06:00 AM - 07:15 AM', '07:30 AM - 08:45 AM', '05:00 PM - 06:15 PM', '06:30 PM - 07:45 PM'],
    category: 'yoga',
    tag: 'MINDFUL YOGA',
  },
  {
    id: 'divya-yoga',
    displayName: 'DIVYA',
    discipline: 'YOGA',
    name: 'Divya Verma',
    role: 'Yoga & Athletic Mobility Lead',
    specialization: 'Vinyasa Flow & Deep Flexibility',
    experience: '7+ Years Experience',
    rating: '4.8',
    reviews: '136',
    image: trainerSnehaImg,
    badge: 'Mobility Specialist',
    bio: 'Specialized in athletic mobility recovery, active joint decompression, graceful transitions, and restorative breath therapy.',
    certifications: ['500-Hr RYT Certified Master', 'Yin Yoga & Active Recovery Specialist'],
    specialties: ['Athletic Flexibility', 'Hip & Shoulder Mobility', 'Core Stabilization'],
    slots: ['06:30 AM - 07:45 AM', '08:00 AM - 09:15 AM', '05:00 PM - 06:15 PM', '06:30 PM - 07:45 PM'],
    category: 'yoga',
    tag: 'MOBILITY & RECOVERY',
  },
  {
    id: 'arjun-hrx',
    displayName: 'ARJUN',
    discipline: 'HRX WORKOUT',
    name: 'Arjun Rao',
    role: 'HRX & High Intensity Conditioning Lead',
    specialization: 'Metabolic Conditioning & Agility',
    experience: '9+ Years Experience',
    rating: '4.9',
    reviews: '194',
    image: trainerArjunImg,
    badge: 'HRX Master',
    bio: 'Master coach in high-intensity HRX conditioning, plyometric power, rapid energy system recruitment, and total stamina.',
    certifications: ['HRX Master Trainer Level 3', 'CSCS Athletic Conditioning Specialist'],
    specialties: ['HRX Protocols', 'Plyometric Power', 'High-Output Stamina'],
    slots: ['06:30 AM - 08:00 AM', '08:30 AM - 10:00 AM', '05:00 PM - 06:30 PM', '07:00 PM - 08:30 PM'],
    category: 'gym',
    tag: 'METABOLIC CONDITIONING',
  },
  {
    id: 'ishita-dance',
    displayName: 'ISHITA',
    discipline: 'DANCE',
    name: 'Ishita Sen',
    role: 'Dance Fitness & Zumba Head',
    specialization: 'Cardio Dance & Rhythm Aerobics',
    experience: '7+ Years Experience',
    rating: '4.9',
    reviews: '155',
    image: trainerAnanyaImg,
    badge: 'ZIN Master',
    bio: 'Zumba international certified lead with infectious high-energy choreography, Latin cardio intervals, and joyful calorie-burning routines.',
    certifications: ['ZIN Certified Master Instructor', 'ACE Group Fitness Specialist'],
    specialties: ['Zumba Cardio Party', 'Latin Rhythm Drills', 'Aerobic Toning'],
    slots: ['07:00 AM - 08:15 AM', '09:00 AM - 10:15 AM', '05:30 PM - 06:45 PM', '07:15 PM - 08:30 PM'],
    category: 'fitness',
    tag: 'CARDIO RHYTHM',
  },
];

const PamsTrainersLineupSection = ({ onSelectTrainer }) => {
  const [hoveredTrainerId, setHoveredTrainerId] = useState(null);

  const handleTrainerClick = (trainer) => {
    if (onSelectTrainer) {
      onSelectTrainer(trainer);
    }
  };

  return (
    <section 
      className="pams-section pams-trainers-lineup-section" 
      id="trainers-lineup" 
      aria-label="PAMS Master Trainers Lineup"
    >
      <div className="pams-section-container trainers-lineup-container">
        {/* Subtle Section Header */}
        <div className="trainers-lineup-header">
          <span className="trainers-lineup-pill">ELITE ROSTER</span>
          <h2 className="trainers-lineup-title">
            LEARN FROM INDIA'S <span className="title-highlight">TOP TRAINERS</span>
          </h2>
          <p className="trainers-lineup-subhead">
            World-class movement scientists, Olympic coaches, and master yogis dedicated to your daily progress.
          </p>
        </div>

        {/* 5-Trainer Horizontal Showcase Lineup */}
        <div className="trainers-lineup-grid">
          {LINEUP_TRAINERS.map((trainer) => {
            const isHovered = hoveredTrainerId === trainer.id;
            const isFeatured = trainer.id === 'divya-yoga';
            const hasBeforeAfter = trainer.id === 'anil-yoga' || trainer.id === 'ishita-dance';

            return (
              <div
                key={trainer.id}
                className={`trainer-lineup-card ${isHovered ? 'hovered' : ''} ${isFeatured ? 'featured' : ''}`}
                onMouseEnter={() => setHoveredTrainerId(trainer.id)}
                onMouseLeave={() => setHoveredTrainerId(null)}
                onClick={() => handleTrainerClick(trainer)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleTrainerClick(trainer);
                  }
                }}
                aria-label={`View profile of ${trainer.name}, ${trainer.discipline} trainer`}
              >
                {/* Full-Bleed Atmospheric Background Photo */}
                <img
                  src={trainer.image}
                  alt={trainer.name}
                  className="trainer-card-bg-img"
                  loading="lazy"
                />

                {/* Multi-stage Dark Gradient Scrim */}
                <div className="trainer-card-gradient-overlay" />

                {/* Top Meta Badges (Before/After for transformation, Rating/Exp for others) */}
                {hasBeforeAfter ? (
                  <div className="trainer-card-top-chips before-after-row">
                    <span className="trainer-chip-tag before-tag">BEFORE</span>
                    <span className="trainer-chip-tag after-tag">AFTER</span>
                  </div>
                ) : (
                  <div className="trainer-card-top-chips">
                    <span className="trainer-chip-tag rating-tag">⭐ {trainer.rating}</span>
                    <span className="trainer-chip-tag exp-tag">⏱ {trainer.experience?.replace(' Experience', '')}</span>
                  </div>
                )}

                {/* Bottom Integrated Typography & Brand Block */}
                <div className="trainer-card-content">
                  <span className="trainer-role-prefix">{trainer.badge || 'PAMS MASTER'}</span>
                  <h3 className="trainer-hero-name">{trainer.displayName}</h3>
                  <p className="trainer-discipline-sub">{trainer.discipline}</p>

                  {/* Interactive Explore / Book Button */}
                  <div className="trainer-action-wrap">
                    <button
                      type="button"
                      className="btn-explore-trainer-pill"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTrainerClick(trainer);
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

        {/* Bottom Feature Bar */}
        <div className="trainers-lineup-footer-bar">
          <div className="trainers-guarantee-badges">
            <span className="badge-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              100% Certified Master Trainers
            </span>
            <span className="badge-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              1-on-1 Personal Form Correction
            </span>
            <span className="badge-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              4.9/5 Average Member Rating
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PamsTrainersLineupSection;
