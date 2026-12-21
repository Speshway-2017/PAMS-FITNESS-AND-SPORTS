import React from 'react';
import { Home, Dumbbell, Trophy, CalendarDays, User } from 'lucide-react';
import { getProfileDashboardTarget } from '../utils/accountNavigation';

const SoccerBallIcon = ({ size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9.5" />
    <polygon points="12,7.5 16.2,10.6 14.6,15.5 9.4,15.5 7.8,10.6" fill="currentColor" />
    <line x1="12" y1="2.5" x2="12" y2="7.5" />
    <line x1="21" y1="9" x2="16.2" y2="10.6" />
    <line x1="17.6" y1="19.6" x2="14.6" y2="15.5" />
    <line x1="6.4" y1="19.6" x2="9.4" y2="15.5" />
    <line x1="3" y1="9" x2="7.8" y2="10.6" />
  </svg>
);

const MobileBottomBar = ({
  currentView,
  activeTab,
  sportsSectionMode = 'overview',
  isSportsAuth = false,
  currentUser,
  onNavigate,
  onOpenClassPage,
  onOpenProPage,
  onOpenBookingPage,
  onOpenSportsPage,
  onOpenSportsBooking,
  onOpenLogin,
  onOpenSuperAdmin,
  onOpenDashboard,
}) => {
  const isSportsActive =
    isSportsAuth ||
    currentView === 'pams-sports' ||
    currentView === 'sport-detail' ||
    currentView === 'sports-customer-dashboard' ||
    currentView === 'sports-profile' ||
    activeTab === 'sports' ||
    activeTab === 'pams-sports';

  const handleProfileClick = () => {
    if (!currentUser) {
      if (onOpenLogin) {
        onOpenLogin(isSportsActive ? { category: 'sports', origin: 'sports' } : null);
      }
      return;
    }

    const { view, isSuperAdmin } = getProfileDashboardTarget(currentUser, isSportsActive);
    if (isSuperAdmin && onOpenSuperAdmin) {
      onOpenSuperAdmin();
    } else if (onOpenDashboard) {
      onOpenDashboard(view);
    }
  };

  // Fitness / Gym active states
  const isWorkoutsActive =
    !isSportsActive &&
    (currentView === 'class-detail' ||
      (currentView === 'home' && (activeTab === 'programs' || activeTab === 'group-classes')));
  const isGymFabActive =
    !isSportsActive &&
    (currentView === 'pams-pro' ||
      currentView === 'pack-detail' ||
      currentView === 'pams-transform');
  const isGymBookingsActive =
    !isSportsActive &&
    (currentView === 'booking-page' || currentView === 'transform-booking');
  const isGymHomeActive =
    !isSportsActive &&
    currentView === 'home' &&
    !isWorkoutsActive &&
    !isGymFabActive &&
    !isGymBookingsActive;

  // Sports active states
  const isSportsEventsActive =
    isSportsActive && currentView === 'booking-page';
  const isSportsFabActive =
    isSportsActive &&
    ((currentView === 'pams-sports' && sportsSectionMode === 'venues') ||
      currentView === 'sport-detail');
  const isSportsGamesActive =
    isSportsActive && currentView === 'pams-sports' && sportsSectionMode === 'games';
  const isSportsHomeActive =
    isSportsActive &&
    currentView === 'pams-sports' &&
    sportsSectionMode === 'overview';

  const isProfileActive =
    currentView === 'auth-page' ||
    currentView === 'customer-dashboard' ||
    currentView === 'sports-customer-dashboard' ||
    currentView === 'sports-profile';

  const items = isSportsActive
    ? {
        first: {
          label: 'Home',
          icon: <Home className="mobile-bottom-icon" size={20} strokeWidth={2.2} />,
          active: isSportsHomeActive,
          onClick: () => (onOpenSportsPage ? onOpenSportsPage('overview') : onNavigate && onNavigate('sports')),
        },
        second: {
          label: 'Sports',
          icon: <Trophy className="mobile-bottom-icon" size={20} strokeWidth={2.2} />,
          active: isSportsGamesActive,
          onClick: () => (onOpenSportsPage ? onOpenSportsPage('games') : onNavigate && onNavigate('sports')),
        },
        fab: {
          ariaLabel: 'Sports Venues & Arenas',
          icon: <SoccerBallIcon size={25} />,
          active: isSportsFabActive,
          onClick: () => (onOpenSportsPage ? onOpenSportsPage('venues') : onNavigate && onNavigate('sports')),
        },
        fourth: {
          label: 'Events',
          icon: <CalendarDays className="mobile-bottom-icon" size={20} strokeWidth={2.2} />,
          active: isSportsEventsActive,
          onClick: () => (onOpenSportsBooking ? onOpenSportsBooking() : onOpenSportsPage && onOpenSportsPage('trainers')),
        },
      }
    : {
        first: {
          label: 'Home',
          icon: <Home className="mobile-bottom-icon" size={20} strokeWidth={2.2} />,
          active: isGymHomeActive,
          onClick: () => onNavigate && onNavigate('fitness'),
        },
        second: {
          label: 'Workouts',
          icon: <Dumbbell className="mobile-bottom-icon" size={20} strokeWidth={2.2} />,
          active: isWorkoutsActive,
          onClick: () => (onOpenClassPage ? onOpenClassPage() : onNavigate && onNavigate('programs')),
        },
        fab: {
          ariaLabel: 'Gym Pro & Passes',
          icon: <Dumbbell size={24} strokeWidth={2.4} />,
          active: isGymFabActive,
          onClick: () => (onOpenProPage ? onOpenProPage() : onNavigate && onNavigate('pams-pro')),
        },
        fourth: {
          label: 'Bookings',
          icon: <CalendarDays className="mobile-bottom-icon" size={20} strokeWidth={2.2} />,
          active: isGymBookingsActive,
          onClick: () => (onOpenBookingPage ? onOpenBookingPage() : onNavigate && onNavigate('pass-pricing')),
        },
      };

  return (
    <nav
      className={`pams-mobile-bottom-bar ${isSportsActive ? 'sports-mode' : 'fitness-mode'}`}
      aria-label="Mobile Bottom Navigation"
    >
      <button
        type="button"
        className={`mobile-bottom-item mobile-bottom-divider ${items.first.active ? 'active' : ''}`}
        onClick={items.first.onClick}
      >
        {items.first.icon}
        <span className="mobile-bottom-label">{items.first.label}</span>
      </button>

      <button
        type="button"
        className={`mobile-bottom-item ${items.second.active ? 'active' : ''}`}
        onClick={items.second.onClick}
      >
        {items.second.icon}
        <span className="mobile-bottom-label">{items.second.label}</span>
      </button>

      <div className="mobile-bottom-fab-slot">
        <button
          type="button"
          className={`mobile-bottom-fab ${items.fab.active ? 'active' : ''}`}
          aria-label={items.fab.ariaLabel}
          onClick={items.fab.onClick}
        >
          {items.fab.icon}
        </button>
      </div>

      <button
        type="button"
        className={`mobile-bottom-item mobile-bottom-divider ${items.fourth.active ? 'active' : ''}`}
        onClick={items.fourth.onClick}
      >
        {items.fourth.icon}
        <span className="mobile-bottom-label">{items.fourth.label}</span>
      </button>

      <button
        type="button"
        className={`mobile-bottom-item ${isProfileActive ? 'active' : ''} ${currentUser ? 'has-user' : ''}`}
        onClick={handleProfileClick}
      >
        <User className="mobile-bottom-icon" size={20} strokeWidth={2.2} />
        <span className="mobile-bottom-label">Profile</span>
      </button>
    </nav>
  );
};

export default MobileBottomBar;
