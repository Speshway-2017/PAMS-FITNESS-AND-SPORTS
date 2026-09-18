import React, { useState } from 'react';

const TrainerDetailModal = ({ isOpen, onClose, trainer, onBookSession }) => {
  const [selectedSlot, setSelectedSlot] = useState(trainer?.slots ? trainer.slots[0] : '06:00 AM - 07:30 AM');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  if (!isOpen || !trainer) return null;

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div 
        className="modal-container trainer-detail-modal-container" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button className="modal-close-btn" onClick={onClose} aria-label="Close Profile">
          &times;
        </button>

        {bookingSuccess ? (
          <div className="modal-success-state">
            <div className="success-icon-badge">✓</div>
            <h3>Session Scheduled!</h3>
            <p>
              Your personal training session with <strong>{trainer.name}</strong> is locked in for <strong>{selectedSlot}</strong>.
            </p>
          </div>
        ) : (
          <div className="trainer-modal-content">
            {/* Top Profile Banner Header */}
            <div className="trainer-modal-hero">
              <div className="trainer-modal-avatar-box">
                <img 
                  src={trainer.image} 
                  alt={trainer.name} 
                  className="trainer-modal-avatar" 
                />
                <div className="trainer-verified-badge" title="PAMS Certified Pro">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
              </div>

              <div className="trainer-modal-main-info">
                <span className="trainer-modal-badge">{trainer.tag || 'PRO COACH'}</span>
                <h2 className="trainer-modal-name">{trainer.name}</h2>
                <p className="trainer-modal-role">{trainer.role}</p>

                {/* Rating & Stats Strip */}
                <div className="trainer-modal-stats-strip">
                  <div className="trainer-modal-stat-item">
                    <span className="trainer-modal-star">★</span>
                    <strong>{trainer.rating}</strong>
                    <span className="stat-sub">({trainer.reviews} reviews)</span>
                  </div>
                  <div className="stat-divider" />
                  <div className="trainer-modal-stat-item">
                    <strong>{trainer.experience || '7+ Years'}</strong>
                    <span className="stat-sub">Experience</span>
                  </div>
                  <div className="stat-divider" />
                  <div className="trainer-modal-stat-item">
                    <strong className="stat-active-pill">Available</strong>
                    <span className="stat-sub">For Coaching</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Scrollable Body Details */}
            <div className="trainer-modal-body">
              {/* About Coach Bio */}
              <div className="trainer-modal-section">
                <h4 className="trainer-modal-sec-title">About the Coach</h4>
                <p className="trainer-modal-bio">{trainer.bio}</p>
              </div>

              {/* Specializations Tags */}
              {trainer.specialties && trainer.specialties.length > 0 && (
                <div className="trainer-modal-section">
                  <h4 className="trainer-modal-sec-title">Key Specializations</h4>
                  <div className="trainer-specialty-tags">
                    {trainer.specialties.map((spec, idx) => (
                      <span key={idx} className="trainer-spec-tag">
                        ⚡ {spec}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Certifications & Highlights */}
              {trainer.certifications && trainer.certifications.length > 0 && (
                <div className="trainer-modal-section">
                  <h4 className="trainer-modal-sec-title">Certifications & Accreditations</h4>
                  <ul className="trainer-cert-list">
                    {trainer.certifications.map((cert, idx) => (
                      <li key={idx} className="trainer-cert-item">
                        <span className="cert-check">✓</span> {cert}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Available Time Slots */}
              {trainer.slots && trainer.slots.length > 0 && (
                <div className="trainer-modal-section">
                  <h4 className="trainer-modal-sec-title">Select Preferred Training Slot</h4>
                  <div className="trainer-slot-grid">
                    {trainer.slots.map((slot, idx) => (
                      <button
                        type="button"
                        key={idx}
                        className={`trainer-slot-chip ${selectedSlot === slot ? 'active' : ''}`}
                        onClick={() => setSelectedSlot(slot)}
                      >
                        <span className="slot-clock">🕒</span> {slot}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="trainer-modal-footer">
              <button 
                type="button" 
                className="btn-book-trainer-session"
                onClick={handleConfirmBooking}
              >
                Book Session with {trainer.name.split(' ')[0]} <span className="arrow-small">→</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainerDetailModal;
