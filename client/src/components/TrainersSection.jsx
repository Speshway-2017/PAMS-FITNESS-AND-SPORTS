import React, { useState } from 'react';
import trainersBgImg from '../assets/trainers_bg_gym.jpg';
import trainerRohitImg from '../assets/trainer_rohit_exact.jpg';
import trainerSnehaImg from '../assets/trainer_sneha_exact.jpg';
import coachShuttleImg from '../assets/coach_shuttle.jpg';
import coachSwimmingImg from '../assets/coach_swimming.jpg';
import coachBasketballImg from '../assets/coach_basketball.jpg';

import { useLandingContent } from '../utils/landingContent';

const trainerCategories = [
  { id: 'all', label: 'All' },
  { id: 'gym', label: 'Gym' },
  { id: 'yoga', label: 'Yoga' },
  { id: 'sports', label: 'Sports' },
];

export const trainersData = [
  {
    id: 'rohit-sharma',
    name: 'Rohit Sharma',
    role: 'Strength & Conditioning',
    tag: 'ELITE STRENGTH & HYPERTROPHY',
    category: 'gym',
    experience: '8+ Years Experience',
    rating: '4.9',
    reviews: '124',
    image: trainerRohitImg,
    badgeType: 'left-ribbon',
    bio: 'NSCA certified strength & conditioning specialist. Master in compound lifting mechanics, progressive overload programming, powerbuilding, and injury resilience for performance athletes.',
    specialties: ['Hypertrophy & Muscle Gain', 'Olympic Power Cleans', 'Squat & Deadlift Mechanics', 'Metabolic Conditioning'],
    certifications: ['NSCA-CSCS Certified Specialist', 'ACE Master Personal Trainer', 'ISSA Sports Nutrition Specialist'],
    slots: ['06:00 AM - 07:30 AM', '08:00 AM - 09:30 AM', '05:30 PM - 07:00 PM', '07:30 PM - 09:00 PM'],
  },
  {
    id: 'sneha-verma',
    name: 'Sneha Verma',
    role: 'Yoga & Mindfulness Trainer',
    tag: 'HOLISTIC WELLNESS MASTER',
    category: 'yoga',
    experience: '6+ Years Experience',
    rating: '4.8',
    reviews: '98',
    image: trainerSnehaImg,
    badgeType: null,
    bio: '500-hour Registered Yoga Teacher (RYT). Specializes in Vinyasa flow, Ashtanga alignment, mobility recovery for athletes, and breathwork (Pranayama) for deep stress reduction and mental focus.',
    specialties: ['Vinyasa Dynamic Flow', 'Athletic Flexibility & Mobility', 'Pranayama & Meditation', 'Postural Correction'],
    certifications: ['500-Hour RYT Certified Yoga Master', 'Yin Yoga & Sound Healing', 'Prenatal & Postnatal Mobility'],
    slots: ['06:00 AM - 07:15 AM', '07:30 AM - 08:45 AM', '05:00 PM - 06:15 PM', '06:30 PM - 07:45 PM'],
  },
  {
    id: 'coach-shuttle',
    name: 'Priya Sen',
    role: 'Shuttle & Badminton Coach',
    tag: 'BADMINTON HEAD COACH',
    category: 'sports',
    sportType: 'shuttle',
    experience: '7+ Years Experience',
    rating: '4.9',
    reviews: '132',
    image: coachShuttleImg,
    badgeType: 'left-ribbon',
    bio: 'Former National Badminton circuit athlete and BWF Level 2 certified coach. Specializes in advanced footwork, explosive smash mechanics, deceptive net play, and tactical match strategy.',
    specialties: ['Smash Power & Placement', 'Court Speed & Multi-shuttle Drills', 'Deceptive Net Play', 'Tournament Match Tactics'],
    certifications: ['BWF Level 2 Certified Coach', 'Former State Badminton Champion', 'Sports Biomechanics & Agility Specialist'],
    slots: ['06:00 AM - 07:30 AM', '08:00 AM - 09:30 AM', '04:30 PM - 06:00 PM', '06:30 PM - 08:00 PM'],
  },
  {
    id: 'coach-swimming',
    name: "Ryan D'Souza",
    role: 'Olympic Swimming Coach',
    tag: 'AQUATICS & STAMINA COACH',
    category: 'sports',
    sportType: 'swimming',
    experience: '10+ Years Experience',
    rating: '4.8',
    reviews: '108',
    image: coachSwimmingImg,
    badgeType: null,
    bio: 'FINA certified aquatic coach with international training pedigree. Expert in freestyle stroke biomechanics, breath control, aerobic capacity conditioning, and competitive race pacing.',
    specialties: ['Stroke Biomechanics & Efficiency', 'Aerobic Capacity & Stamina', 'Flip Turns & Race Starts', 'Hydrodynamic Posture'],
    certifications: ['FINA Certified Head Swimming Coach', 'Master Lifeguard & CPR Specialist', 'Sports Nutrition for Endurance Athletes'],
    slots: ['05:30 AM - 07:00 AM', '07:30 AM - 09:00 AM', '05:00 PM - 06:30 PM', '07:00 PM - 08:30 PM'],
  },
  {
    id: 'coach-basketball',
    name: 'Arjun Rao',
    role: 'Basketball & Agility Coach',
    tag: 'HOOPS & PLAYMAKING COACH',
    category: 'sports',
    sportType: 'basketball',
    experience: '9+ Years Experience',
    rating: '4.9',
    reviews: '145',
    image: coachBasketballImg,
    badgeType: 'right-accent',
    bio: 'FIBA level coach and former national league point guard. Focuses on explosive first-step quickness, shooting form consistency, high-intensity defense drills, and court vision execution.',
    specialties: ['Shooting Consistency & Mechanics', 'Explosive First-Step Agility', 'Defensive Footwork & Positioning', 'Pick & Roll Execution'],
    certifications: ['FIBA Certified Basketball Coach', 'CSCS Strength & Conditioning Coach', 'Youth Athletic Development Specialist'],
    slots: ['06:30 AM - 08:00 AM', '08:30 AM - 10:00 AM', '05:00 PM - 06:30 PM', '07:00 PM - 08:30 PM'],
  },
];

const defaultTrainerImageMap = {
  'rohit-sharma': trainerRohitImg,
  'sneha-verma': trainerSnehaImg,
  'coach-shuttle': coachShuttleImg,
  'coach-swimming': coachSwimmingImg,
  'coach-basketball': coachBasketballImg,
};

const TrainersSection = ({ onSelectTrainer }) => {
  const landingContent = useLandingContent();
  const trainersMeta = landingContent?.trainers || {};
  const [selectedFilter, setSelectedFilter] = useState('all');

  const allTrainers = (Array.isArray(trainersMeta.items) && trainersMeta.items.length > 0)
    ? trainersMeta.items
    : trainersData;

  const filteredTrainers = selectedFilter === 'all'
    ? allTrainers
    : allTrainers.filter((t) => (t.category || '').toLowerCase() === selectedFilter.toLowerCase());

  return (
    <section className="trainers-section" id="trainers">
      {/* Dark Blurred Gym Atmosphere Background Layer */}
      <div className="trainers-bg-layer">
        <img
          src={trainersMeta.bannerBgImage || trainersBgImg}
          alt="Gym Background"
          className="trainers-bg-image"
        />
        <div className="trainers-bg-overlay" />
      </div>

      <div className="trainers-container">
        {/* Section Header */}
        <div className="trainers-header">
          <h2 className="trainers-title">{trainersMeta.sectionTitle || 'MEET OUR TRAINERS'}</h2>
          <p className="trainers-subtitle">
            {trainersMeta.sectionSubtitle || 'World-Class Coaches Dedicated to Your Peak Performance'}
          </p>

          {/* Category Filter Pills */}
          <div className="trainers-filter-pills">
            {trainerCategories.map((tab) => (
              <button
                type="button"
                key={tab.id}
                className={`trainer-filter-pill ${selectedFilter === tab.id ? 'active' : ''}`}
                onClick={() => setSelectedFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Trainers Cards Grid */}
        <div className="trainers-grid" key={`trainers-${selectedFilter}`}>
          {filteredTrainers.map((trainer, idx) => {
            const trainerImg = trainer.image || defaultTrainerImageMap[trainer.id] || trainerRohitImg;
            return (
              <div key={trainer.id || idx} className="trainer-card">
                {/* Trainer Portrait Frame */}
                <div className="trainer-img-wrap">
                  <img
                    src={trainerImg}
                    alt={trainer.name}
                    className="trainer-img"
                    loading="lazy"
                  />

                {/* Red Triangle / Ribbon Badge Accent */}
                {trainer.badgeType === 'left-ribbon' && (
                  <div className="trainer-left-ribbon" />
                )}

                {trainer.badgeType === 'right-accent' && (
                  <div className="trainer-right-accent" />
                )}

                <div className="trainer-img-scrim" />
              </div>

              {/* Trainer Card Details */}
              <div className="trainer-info">
                <h3 className="trainer-name">{trainer.name}</h3>
                <p className="trainer-role">{trainer.role}</p>

                {/* Rating & Reviews Row */}
                <div className="trainer-rating-row">
                  <span className="trainer-star">★</span>
                  <span className="trainer-rating-val">{trainer.rating}</span>
                  <span className="trainer-reviews-count">({trainer.reviews} reviews)</span>
                </div>

                {/* View Profile Action Button */}
                <button
                  type="button"
                  className="btn-trainer-profile"
                  onClick={() => onSelectTrainer(trainer)}
                >
                  View Profile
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

export default TrainersSection;
