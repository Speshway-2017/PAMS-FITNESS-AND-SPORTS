import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { isGymOnlyTrainer } from './PamsTrainersLineupSection';
import trainerRohitImg from '../assets/trainer_rohit_exact.jpg';
import trainerSnehaImg from '../assets/trainer_sneha_exact.jpg';
import coachShuttleImg from '../assets/coach_shuttle.jpg';
import coachSwimmingImg from '../assets/coach_swimming.jpg';
import coachBasketballImg from '../assets/coach_basketball.jpg';

// Strictly genuine trainers only - zero dummy data
export const trainersData = [];

const DEFAULT_AVATARS = [trainerRohitImg, trainerSnehaImg, coachShuttleImg, coachSwimmingImg, coachBasketballImg];

const TrainersSection = ({ onSelectTrainer }) => {
  const [trainers, setTrainers] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_live_trainers') || localStorage.getItem('pams_gym_staff');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(t => isGymOnlyTrainer(t) && !['rohit-sharma', 'priya-sen', 'ryan-dsouza', 'arjun-rao', 'sneha-verma', 'staff-gym-01', 'staff-gym-02', 'staff-gym-03'].includes(t.id));
        }
      }
    } catch (e) {}
    return [];
  });
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    const fetchTrainers = async () => {
      try {
        const res = await api.get('/api/trainers');
        if (res.data?.status === 'success' && Array.isArray(res.data?.data)) {
          const valid = res.data.data.filter(t => isGymOnlyTrainer(t) && !['rohit-sharma', 'priya-sen', 'ryan-dsouza', 'arjun-rao', 'sneha-verma', 'staff-gym-01', 'staff-gym-02', 'staff-gym-03'].includes(t.id));
          setTrainers(valid);
        }
      } catch (err) {
        console.warn('Could not fetch live trainers for TrainersSection:', err.message);
      }
    };
    fetchTrainers();
  }, []);

  const filteredTrainers = activeCategory === 'all'
    ? trainers
    : trainers.filter((t) => (t.category || t.discipline || '').toLowerCase() === activeCategory || (activeCategory === 'sports' && (t.category || t.discipline || '').toLowerCase().includes('sport')));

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
              All Coaches ({trainers.length})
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
        {filteredTrainers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 16px', color: '#94A3B8' }}>
            <p style={{ fontSize: '1.05rem', fontWeight: 600 }}>No certified coaches found in this category.</p>
            <p style={{ fontSize: '0.85rem' }}>Active coaches added in Admin Portal will appear here.</p>
          </div>
        ) : (
          <div className="trainers-cards-grid">
            {filteredTrainers.map((trainer, tIdx) => (
              <div key={trainer.id || tIdx} className="trainer-pro-card">
                <div className="trainer-card-image-wrap">
                  <img
                    src={trainer.image || trainer.avatar || DEFAULT_AVATARS[tIdx % DEFAULT_AVATARS.length]}
                    alt={trainer.name}
                    className="trainer-card-avatar"
                    loading="lazy"
                  />
                  <div className="trainer-image-scrim" />
                  <span className="trainer-badge-tag">{trainer.badge || 'Certified Coach'}</span>
                  <span className="trainer-experience-pill">{trainer.experience || '5+ Years'}</span>
                </div>

                <div className="trainer-card-info">
                  <div className="trainer-name-row">
                    <h3 className="trainer-name">{trainer.name}</h3>
                    <div className="trainer-rating-chip">
                      ⭐ {trainer.rating || '5.0'} <small>({trainer.reviews || '100+'})</small>
                    </div>
                  </div>

                  <div className="trainer-spec-title">
                    {trainer.specialization || trainer.spec || trainer.role || 'Fitness Coach'}
                  </div>

                  <p className="trainer-bio-quote">"{trainer.bio || 'Dedicated to personalized athletic performance and conditioning.'}"</p>

                  {/* Certifications List */}
                  <div className="trainer-cert-list">
                    {(trainer.certifications && trainer.certifications.length > 0 ? trainer.certifications : ['Certified Personal Trainer', 'Sports Conditioning Specialist']).slice(0, 2).map((cert, idx) => (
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
                      onClick={() => onSelectTrainer && onSelectTrainer(trainer)}
                    >
                      <span>View Profile & Book Slot</span>
                      <span className="arrow-icon">→</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default TrainersSection;
