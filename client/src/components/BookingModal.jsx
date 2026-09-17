import React, { useState } from 'react';

const BookingModal = ({ isOpen, onClose, initialData }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    program: initialData?.title || 'Gym',
    slot: '06:00 PM - 07:00 PM',
  });
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="Close">
          &times;
        </button>

        {submitted ? (
          <div className="modal-success-state">
            <div className="success-icon-badge">✓</div>
            <h3>Booking Confirmed!</h3>
            <p>We've reserved your slot for <strong>{formData.program}</strong>. See you at PAMS Fitness & Sports!</p>
          </div>
        ) : (
          <>
            <div className="modal-header">
              <span className="modal-tag">PAMS FITNESS & SPORTS</span>
              <h2>{initialData?.title ? `Book ${initialData.title} Session` : 'Join PAMS Club'}</h2>
              <p>Reserve your premium workout slot or start your all-access sports membership.</p>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Selected Sport / Program</label>
                  <select
                    value={formData.program}
                    onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                  >
                    <option value="Gym">Gym</option>
                    <option value="Cricket">Cricket</option>
                    <option value="Basketball">Basketball</option>
                    <option value="Badminton">Badminton</option>
                    <option value="Swimming">Swimming</option>
                    <option value="Yoga">Yoga</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Preferred Time Slot</label>
                  <select
                    value={formData.slot}
                    onChange={(e) => setFormData({ ...formData, slot: e.target.value })}
                  >
                    <option value="06:00 AM - 07:00 AM">06:00 AM - 07:00 AM</option>
                    <option value="08:00 AM - 09:00 AM">08:00 AM - 09:00 AM</option>
                    <option value="05:00 PM - 06:00 PM">05:00 PM - 06:00 PM</option>
                    <option value="06:00 PM - 07:00 PM">06:00 PM - 07:00 PM</option>
                    <option value="07:30 PM - 08:30 PM">07:30 PM - 08:30 PM</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn-modal-submit">
                Confirm Reservation <span className="arrow-small">→</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default BookingModal;
