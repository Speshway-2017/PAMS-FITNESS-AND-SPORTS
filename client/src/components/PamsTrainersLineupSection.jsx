import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import useMobileAutoScroll from '../hooks/useMobileAutoScroll';
import trainerRohitImg from '../assets/trainer_rohit_lineup.jpg';
import trainerSnehaImg from '../assets/trainer_sneha_exact.jpg';
import trainerArjunImg from '../assets/trainer_arjun_exact.jpg';
import trainerRahulImg from '../assets/pams_member_rahul.jpg';
import trainerAnanyaImg from '../assets/pams_member_ananya.jpg';
import trainerKarthikImg from '../assets/trainer_karthik_lineup.jpg';
import trainerDivyaImg from '../assets/trainer_divya_lineup.jpg';

const FALLBACK_TRAINER_IMAGES = [
  trainerKarthikImg,
  trainerDivyaImg,
  trainerRohitImg,
  trainerSnehaImg,
  trainerArjunImg,
  trainerRahulImg,
  trainerAnanyaImg,
];

const FEATURED_EXTRA_TRAINERS = [
  {
    id: 'trainer-karthik-featured',
    name: 'Karthik',
    displayName: 'KARTHIK',
    email: 'karthik@pamsfitness.com',
    role: 'trainer',
    roleTitle: 'Strength & Conditioning Master',
    discipline: 'STRENGTH',
    spec: 'Strength & Powerlifting',
    specialization: 'Strength & Powerlifting',
    experience: '8+ Years Experience',
    rating: '4.9',
    reviews: '165+',
    pricePerSession: '₹1,499',
    price: 1499,
    image: trainerKarthikImg,
    badge: 'Certified Coach',
    bio: 'Certified strength, biomechanics, and progressive overload hypertrophy coach.',
    tag: 'STRENGTH & POWER',
    category: 'gym',
    slots: ['06:00 AM - 07:30 AM', '08:00 AM - 09:30 AM', '05:30 PM - 07:00 PM', '07:30 PM - 09:00 PM'],
  },
  {
    id: 'trainer-divya-featured',
    name: 'Divya',
    displayName: 'DIVYA',
    email: 'divya@pamsfitness.com',
    role: 'trainer',
    roleTitle: 'HIIT & Conditioning Specialist',
    discipline: 'CONDITIONING',
    spec: 'HIIT & Conditioning',
    specialization: 'HIIT & Conditioning',
    experience: '7+ Years Experience',
    rating: '5.0',
    reviews: '190+',
    pricePerSession: '₹1,499',
    price: 1499,
    image: trainerDivyaImg,
    badge: 'Certified Coach',
    bio: 'High-intensity interval conditioning, functional mobility, and athletic transformation specialist.',
    tag: 'HIIT & MOBILITY',
    category: 'gym',
    slots: ['06:00 AM - 07:30 AM', '09:00 AM - 10:30 AM', '05:30 PM - 07:00 PM', '07:30 PM - 09:00 PM'],
  },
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
  const expStr = String(t.experience || '')
    .replace(/\s+Years(\s+Experience)?$/i, (m) => (/\d/.test(t.experience || '') ? m : ''))
    .trim();
  const experience = expStr
    ? /\d/.test(expStr) && !/years/i.test(expStr)
      ? `${expStr} Years Experience`
      : expStr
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

const ensureLineupTrainers = (rawList = []) => {
  const normalized = (Array.isArray(rawList) ? rawList : [])
    .filter(isGymOnlyTrainer)
    .map((t, idx) => normalizeTrainer(t, idx));

  const seenFirstNames = new Set(
    normalized.map((t) => String(t.name || t.displayName || '').toLowerCase().trim().split(' ')[0])
  );

  for (const extra of FEATURED_EXTRA_TRAINERS) {
    if (normalized.length >= 4) break;
    const first = String(extra.name || '').toLowerCase().trim().split(' ')[0];
    if (!seenFirstNames.has(first)) {
      normalized.push(normalizeTrainer(extra, normalized.length));
      seenFirstNames.add(first);
    }
  }

  return normalized;
};

const PamsTrainersLineupSection = ({ onSelectTrainer }) => {
  const [trainers, setTrainers] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_live_trainers') || localStorage.getItem('titan_reception_trainers');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return ensureLineupTrainers(parsed);
        }
      }
    } catch (e) {}
    return ensureLineupTrainers([]);
  });

  const [loading, setLoading] = useState(false);
  const [hoveredTrainerId, setHoveredTrainerId] = useState(null);
  const { trackRef: trainersGridRef, pauseAutoScroll } = useMobileAutoScroll({
    cardSelector: '.trainer-lineup-card',
    itemCount: trainers.length,
  });

  // Fetch admin-added trainers from backend API
  const fetchLiveTrainers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/trainers');
      if (res.data?.status === 'success' && Array.isArray(res.data?.data)) {
        const list = ensureLineupTrainers(res.data.data);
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
        setTrainers(ensureLineupTrainers(e.detail));
      } else {
        fetchLiveTrainers();
      }
    };

    const handleStorage = (e) => {
      if (e.key === 'pams_live_trainers' || e.key === 'titan_reception_trainers') {
        try {
          const parsed = JSON.parse(e.newValue || '[]');
          if (Array.isArray(parsed)) {
            setTrainers(ensureLineupTrainers(parsed));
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
          <div
            className="trainers-lineup-grid"
            ref={trainersGridRef}
            onTouchStart={pauseAutoScroll}
            onTouchEnd={pauseAutoScroll}
            onPointerDown={pauseAutoScroll}
          >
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
      </div>
    </section>
  );
};

export default PamsTrainersLineupSection;
