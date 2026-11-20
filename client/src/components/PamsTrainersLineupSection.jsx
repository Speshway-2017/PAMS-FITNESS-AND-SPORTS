import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import trainerRohitImg from '../assets/trainer_rohit_lineup.jpg';
import trainerSnehaImg from '../assets/trainer_sneha_exact.jpg';
import trainerArjunImg from '../assets/trainer_arjun_exact.jpg';
import trainerRahulImg from '../assets/pams_member_rahul.jpg';
import trainerAnanyaImg from '../assets/pams_member_ananya.jpg';

const FALLBACK_TRAINER_IMAGES = [
  trainerRohitImg,
  trainerSnehaImg,
  trainerArjunImg,
  trainerRahulImg,
  trainerAnanyaImg,
];

// Helper: Guarantee ONLY genuine Gym / Fitness trainers appear in the Gym Lineup (0 sports coaches)
export const isGymOnlyTrainer = (t) => {
  if (!t || !t.name) return false;
  const nameLower = String(t.name || t.displayName || '').toLowerCase().trim();
  const emailLower = String(t.email || '').toLowerCase().trim();

  // Exclude deleted or dummy accounts
  if (emailLower === 'rahul@gmail.com' || (nameLower === 'rahul' && String(t.phone || '').includes('9828273828'))) {
    return false;
  }
  const dummyNames = [
    'vikram rajput', 'marcus vance', 'ananya roy', 'david miller',
    'elena rostova', 'rahul sharma', 'sneha verma', 'arjun kapoor',
    'priya nair', 'kabir mehta'
  ];
  if (dummyNames.includes(nameLower)) return false;

  // Explicit sports coaches from current system that must not be in gym lineup
  if (nameLower === 'ravi' || nameLower === 'sonu' || nameLower === 'rahul') return false;

  // Domain / Service check
  const domain = String(t.adminDomain || t.assignedService || t.department || t.category || '').toLowerCase().trim();
  if (domain === 'sports' || domain.includes('sport')) return false;

  // Sport check
  if (t.sport && String(t.sport).trim() !== '') return false;
  if (Array.isArray(t.assignedSports) && t.assignedSports.length > 0) return false;

  // Specialization check
  const spec = String(t.specialization || t.spec || t.roleTitle || t.discipline || '').toLowerCase().trim();
  const sportsKeywords = [
    'badminton', 'shuttle', 'cricket', 'football', 'soccer', 'tennis', 'table tennis',
    'swimming', 'basketball', 'pickleball', 'turf', 'court', 'aquatics',
    'athletics', 'bwf', 'bcci', 'uefa', 'sports'
  ];
  if (sportsKeywords.some((k) => spec.includes(k))) return false;

  return true;
};

// Normalize trainer object to ensure consistent fields
const normalizeTrainer = (t, idx = 0) => {
  const name = t.name || 'Master Coach';
  const displayName = t.displayName || name.split(' ')[0].toUpperCase();
  const spec = t.spec || t.specialization || 'Strength & Conditioning';
  const discipline = t.discipline || spec.split(' ')[0].toUpperCase();
  const experience = t.experience
    ? t.experience.includes('Years') ? t.experience : `${t.experience} Years Experience`
    : '6+ Years Experience';
  const rating = String(t.rating || '4.9').replace('★', '').trim();
  const image = t.image || t.avatar || FALLBACK_TRAINER_IMAGES[idx % FALLBACK_TRAINER_IMAGES.length];
  const slots = Array.isArray(t.slots) && t.slots.length > 0
    ? t.slots
    : ['06:00 AM - 07:30 AM', '08:00 AM - 09:30 AM', '05:30 PM - 07:00 PM', '07:30 PM - 09:00 PM'];

  return {
    ...t,
    id: t.id || t._id || t.userId || `trainer-${idx}`,
    name,
    displayName,
    role: t.roleTitle || t.role || 'Fitness Coach',
    discipline,
    specialization: spec,
    experience,
    rating,
    reviews: t.reviews || '120+',
    image,
    badge: t.badge || 'Master Coach',
    bio: t.bio || 'Specialized in compound strength biomechanics, progressive overload hypertrophy programming, and athletic power building.',
    slots,
    category: t.category || 'gym',
    tag: t.tag || 'STRENGTH & POWER',
  };
};

const PamsTrainersLineupSection = ({ onSelectTrainer }) => {
  const [trainers, setTrainers] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_live_trainers') || localStorage.getItem('titan_reception_trainers');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const gymOnly = parsed.filter(isGymOnlyTrainer);
          return gymOnly.map((t, idx) => normalizeTrainer(t, idx));
        }
      }
    } catch (e) {}
    return [];
  });

  const [loading, setLoading] = useState(false);
  const [hoveredTrainerId, setHoveredTrainerId] = useState(null);

  // Fetch admin-added trainers from backend API
  const fetchLiveTrainers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/trainers');
      if (res.data?.status === 'success' && Array.isArray(res.data?.data)) {
        const gymOnly = res.data.data.filter(isGymOnlyTrainer);
        const list = gymOnly.map((t, idx) => normalizeTrainer(t, idx));
        setTrainers(list);
        try {
          localStorage.setItem('pams_live_trainers', JSON.stringify(list));
        } catch (e) {}
      }
    } catch (err) {
      console.warn('Could not fetch remote trainers, using local cache:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Proactively clean local storage of any sports trainers leaking into gym cache
    try {
      ['pams_live_trainers', 'titan_reception_trainers'].forEach((key) => {
        const raw = localStorage.getItem(key);
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) {
            const cleaned = arr.filter(isGymOnlyTrainer);
            localStorage.setItem(key, JSON.stringify(cleaned));
          }
        }
      });
    } catch (e) {}

    fetchLiveTrainers();

    const handleTrainersUpdated = (e) => {
      if (e.detail && Array.isArray(e.detail)) {
        const gymOnly = e.detail.filter(isGymOnlyTrainer);
        const list = gymOnly.map((t, idx) => normalizeTrainer(t, idx));
        setTrainers(list);
      } else {
        fetchLiveTrainers();
      }
    };

    const handleStorage = (e) => {
      if (e.key === 'pams_live_trainers' || e.key === 'titan_reception_trainers') {
        try {
          const parsed = JSON.parse(e.newValue || '[]');
          if (Array.isArray(parsed)) {
            const gymOnly = parsed.filter(isGymOnlyTrainer);
            setTrainers(gymOnly.map((t, idx) => normalizeTrainer(t, idx)));
          }
        } catch (err) {}
      }
    };

    window.addEventListener('pams_trainers_updated', handleTrainersUpdated);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('pams_trainers_updated', handleTrainersUpdated);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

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

        {/* Dynamic Admin-Added Trainers Showcase */}
        {trainers.length === 0 ? (
          <div 
            className="trainers-empty-state"
            style={{
              textAlign: 'center',
              padding: '64px 24px',
              background: 'rgba(255, 255, 255, 0.02)',
              borderRadius: '24px',
              border: '1px dashed rgba(255, 255, 255, 0.12)',
              margin: '20px 0',
            }}
          >
            <div 
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                background: 'rgba(235, 87, 87, 0.12)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
                fontSize: '30px',
              }}
            >
              🏋️
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
              Coaching Roster Updating
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '14px', maxWidth: '440px', margin: '0 auto', lineHeight: '1.6' }}>
              Trainers added by the administrator in the Admin Portal will appear here dynamically. Please check back shortly or book directly with the front desk.
            </p>
          </div>
        ) : (
          <div className="trainers-lineup-grid">
            {trainers.map((trainer) => {
              const isHovered = hoveredTrainerId === trainer.id;

              return (
                <div
                  key={trainer.id}
                  className={`trainer-lineup-card ${isHovered ? 'hovered' : ''}`}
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

                  {/* Top Meta Badges */}
                  <div className="trainer-card-top-chips">
                    <span className="trainer-chip-tag rating-tag">⭐ {trainer.rating}</span>
                    <span className="trainer-chip-tag exp-tag">⏱ {trainer.experience?.replace(' Experience', '')}</span>
                  </div>

                  {/* Bottom Integrated Typography & Brand Block */}
                  <div className="trainer-card-content">
                    <span className="trainer-role-prefix">{trainer.badge || 'PAMS MASTER'}</span>
                    <h3 className="trainer-hero-name">{trainer.displayName}</h3>
                    <p className="trainer-discipline-sub">{trainer.discipline || trainer.specialization}</p>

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
        )}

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
