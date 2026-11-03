import React, { useState, useEffect } from 'react';
import DisciplineServiceManager from '../components/DisciplineServiceManager';
import ServicesMenuDropdown from '../components/ServicesMenuDropdown';
import { fetchAdminServices } from '../services/api';
import './SuperAdminDashboard.css';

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
  const [configuredServices, setConfiguredServices] = useState([]);

  useEffect(() => {
    const loadServices = async () => {
      const token = (sessionStorage.getItem('pams_auth_token') || sessionStorage.getItem('titan_token')) || '';
      try {
        const res = await fetchAdminServices(token);
        if (res?.data && res.data.length > 0) {
          setConfiguredServices(res.data);
          const hasActive = res.data.some(
            (s) =>
              s.category === activeDiscipline ||
              (s.category === 'fitness' && activeDiscipline === 'gym')
          );
          if (!hasActive && res.data[0]) {
            const firstCat =
              res.data[0].category === 'fitness'
                ? 'gym'
                : res.data[0].category === 'dance'
                ? 'zumba'
                : res.data[0].category;
            setActiveDiscipline(firstCat);
          }
        }
      } catch (e) {
        console.error('Error loading services in FitnessDashboard:', e);
      }
    };
    loadServices();
  }, []);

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

            {configuredServices.length === 0 ? (
              <div style={{ padding: '8px 12px', fontSize: '0.8rem', color: '#64748B', fontStyle: 'italic' }}>
                No services added yet
              </div>
            ) : (
              configuredServices.map((srv) => {
                const srvDiscipline = srv.category === 'yoga' ? 'yoga' : srv.category === 'dance' ? 'zumba' : 'gym';
                const isSelected = activeDiscipline === srvDiscipline;
                const icon = srv.category === 'yoga' ? '🧘' : srv.category === 'dance' ? '💃' : '🏋️';

                return (
                  <button
                    key={srv._id}
                    type="button"
                    className={`admin-nav-item ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      setActiveDiscipline(srvDiscipline);
                    }}
                  >
                    <span style={{ fontSize: '1.1rem', marginRight: 6 }}>{icon}</span>
                    {srv.name}
                  </button>
                );
              })
            )}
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

        {/* QUICK ACCESS TO GYM FUNCTIONALITY SUITES */}
        <div style={{
          display: 'flex',
          gap: '10px',
          padding: '12px 24px',
          background: 'rgba(18, 22, 26, 0.6)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            🏋️ GYM SUITES:
          </span>
          <button
            type="button"
            onClick={() => onSwitchDashboard && onSwitchDashboard('gym-admin')}
            style={{
              background: 'linear-gradient(135deg, #FF2E4C, #FF526B)',
              color: '#fff',
              border: 'none',
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 2px 10px rgba(255, 46, 76, 0.3)',
            }}
          >
            <span>🏢</span> Full Gym Management Terminal
          </button>
          <button
            type="button"
            onClick={() => onSwitchDashboard && onSwitchDashboard('receptionist')}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              color: '#E2E8F0',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>🛎️</span> Reception Desk & Turnstile
          </button>
          <button
            type="button"
            onClick={() => onSwitchDashboard && onSwitchDashboard('trainer')}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              color: '#E2E8F0',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>💪</span> Trainer & Coaching Hub
          </button>
          <button
            type="button"
            onClick={() => onSwitchDashboard && onSwitchDashboard('customer')}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              color: '#E2E8F0',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>🏃</span> Athlete Portal
          </button>
        </div>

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
