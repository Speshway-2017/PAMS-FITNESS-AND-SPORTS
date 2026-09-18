import React, { useState } from 'react';
import DisciplineServiceManager from '../components/DisciplineServiceManager';
import ServicesMenuDropdown from '../components/ServicesMenuDropdown';
import './SuperAdminDashboard.css';

const SUB_MODULES = [
  { id: 'users', label: 'User Management', icon: '👥' },
  { id: 'staff', label: 'Staff & Instructors', icon: '👔' },
  { id: 'book', label: 'Book / Walk-in Slot', icon: '⚡' },
  { id: 'bookings', label: 'Bookings Roster', icon: '📋' },
  { id: 'memberships', label: 'Membership Plans', icon: '💎' },
  { id: 'daypass', label: 'Day Pass Ticketing', icon: '🎟️' },
  { id: 'attendance', label: 'Attendance Ledger', icon: '⏱️' },
];

export default function FitnessDashboard({
  currentUser,
  onBackToHome,
  onLogout,
  onSwitchDashboard,
  initialDiscipline = 'gym',
  initialAccordion = 'users',
}) {
  const [activeDiscipline, setActiveDiscipline] = useState(initialDiscipline);
  const [disciplineAccordion, setDisciplineAccordion] = useState(initialAccordion);

  const disciplineDetails = {
    gym: { title: 'Gym & Strength Operations', icon: '🏋️', subtitle: 'Hypertrophy, Powerlifting & Cardio Zone' },
    yoga: { title: 'Yoga & Mindfulness Sanctuary', icon: '🧘', subtitle: 'Vinyasa, Hatha, Asanas & Recovery' },
    zumba: { title: 'Zumba & Dance Cardio Studio', icon: '💃', subtitle: 'Latin Rhythms, Toning & Aerobics' },
  };

  const handleSelectService = (serviceKey) => {
    if (serviceKey === 'fitness') return;
    if (onSwitchDashboard) {
      onSwitchDashboard(serviceKey);
    }
  };

  const currentInfo = disciplineDetails[activeDiscipline] || disciplineDetails.gym;

  const disciplinesList = [
    { id: 'gym', name: 'Gym & Strength', icon: '🏋️' },
    { id: 'yoga', name: 'Yoga & Mindfulness', icon: '🧘' },
    { id: 'zumba', name: 'Zumba & Dance Cardio', icon: '💃' },
  ];

  return (
    <div className="superadmin-root">
      {/* ===================================================================
          FITNESS SIDEBAR NAVIGATION
          =================================================================== */}
      <aside className="admin-sidebar">
        <div>
          <div className="admin-sidebar-brand" onClick={onBackToHome}>
            <div className="brand-icon-box">
              <svg width="20" height="20" viewBox="0 0 40 40" fill="none">
                <path d="M8 32V8L22 8C27.5228 8 32 12.4772 32 18C32 23.5228 27.5228 28 22 28H14" stroke="#FF2E3B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 20L25 32" stroke="#FF2E3B" strokeWidth="4.5" strokeLinecap="round" />
              </svg>
            </div>
            <div className="brand-info-titles">
              <span className="brand-super-title">PAMS FITNESS</span>
              <span className="brand-super-badge" style={{ background: 'rgba(255, 46, 59, 0.15)', color: '#FF5A65', border: '1px solid rgba(255, 46, 59, 0.3)' }}>
                Fitness Hub
              </span>
            </div>
          </div>

          <nav className="admin-nav-list">
            <div style={{ fontSize: '0.66rem', fontWeight: 700, color: '#64748B', letterSpacing: '0.6px', textTransform: 'uppercase', padding: '10px 12px 4px' }}>
              Fitness Services
            </div>

            {disciplinesList.map((disc) => {
              const isSelected = activeDiscipline === disc.id;
              return (
                <div key={disc.id} className="sidebar-accordion-group">
                  <button
                    type="button"
                    className={`sidebar-accordion-header-btn ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      setActiveDiscipline(disc.id);
                    }}
                  >
                    <div className="sidebar-accordion-left">
                      <span style={{ fontSize: '1.1rem' }}>{disc.icon}</span>
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.84rem' }}>{disc.name}</strong>
                      </div>
                    </div>
                    <span className="sidebar-accordion-toggle-arrow">›</span>
                  </button>

                  {/* EXPANDABLE 7 SUB-MODULE ACCORDIONS */}
                  {isSelected && (
                    <div className="sidebar-accordion-sublinks">
                      {SUB_MODULES.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          className={`sidebar-sublink-btn ${disciplineAccordion === sub.id ? 'active' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setDisciplineAccordion(sub.id);
                          }}
                        >
                          <span className="sublink-icon">{sub.icon}</span>
                          <span className="sublink-text">{sub.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <button type="button" className="btn-sidebar-website" onClick={onBackToHome}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
            Back to Website
          </button>

          <div className="admin-user-profile-pill">
            <div className="admin-avatar" style={{ background: '#FF2E3B' }}>
              {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="admin-user-info">
              <span className="admin-name">{currentUser?.name || 'Administrator'}</span>
              <span className="admin-email">{currentUser?.email || 'admin@pamsfitness.com'}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ===================================================================
          FITNESS MAIN WORKSPACE
          =================================================================== */}
      <div className="admin-main-wrapper">
        <header className="admin-top-navbar">
          <div className="admin-top-left">
            <div className="page-title-group">
              <h1>
                <span>{currentInfo.icon}</span>
                <span>{currentInfo.title}</span>
              </h1>
              <p>{currentInfo.subtitle}</p>
            </div>
            <div className="admin-live-pulse-badge">
              <span className="pulse-dot" /> LIVE SYNC
            </div>
          </div>

          <div className="admin-top-right">
            {/* SERVICES DROPDOWN (BESIDE LOGOUT BUTTON) */}
            <ServicesMenuDropdown
              onSelectService={handleSelectService}
              currentService="fitness"
            />

            <button className="btn-admin-logout" onClick={onLogout}>
              Log Out
            </button>
          </div>
        </header>

        {/* WORKSPACE CONTENT: 7-ACCORDION DISCIPLINE SUITE */}
        <div className="admin-content-container">
          <DisciplineServiceManager
            key={activeDiscipline}
            initialDiscipline={activeDiscipline}
            initialAccordion={disciplineAccordion}
          />
        </div>
      </div>
    </div>
  );
}
