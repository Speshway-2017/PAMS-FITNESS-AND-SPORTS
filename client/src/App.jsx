import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import SportsSection from './components/SportsSection';
import SportsStrip from './components/SportsStrip';
import GymFitnessSection from './components/GymFitnessSection';
import TrainersSection, { trainersData } from './components/TrainersSection';
import MembershipSection from './components/MembershipSection';
import TrainerProfilePage from './pages/TrainerProfilePage';
import BookingPage from './pages/BookingPage';
import AuthPage from './pages/AuthPage';
import LandingDashboard from './pages/LandingDashboard';
import FitnessDashboard from './pages/FitnessDashboard';
import SportsDashboard from './pages/SportsDashboard';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import GymAdminDashboard from './modules/fitness/gym/dashboards/admin/AdminDashboard';
import ReceptionistDashboard from './modules/fitness/gym/dashboards/receptionist/ReceptionistDashboard';
import TrainerDashboard from './modules/fitness/gym/dashboards/trainer/TrainerDashboard';
import CustomerDashboard from './modules/fitness/gym/dashboards/customer/CustomerDashboard';
import Footer from './components/Footer';
import BookingModal from './components/BookingModal';
import { useAuth } from './context/AuthContext';
import './App.css';

function App() {
  const { logout: authLogout, setUser: setAuthUser } = useAuth();
  const [currentView, setCurrentView] = useState(() => {
    if (typeof window !== 'undefined' && (window.location.pathname === '/login' || window.location.pathname === '/auth')) {
      return 'auth-page';
    }
    return 'home';
  }); // 'home' | 'trainer-profile' | 'booking-page' | 'auth-page' | 'superadmin-dashboard' | 'gym-admin' | 'receptionist-dashboard' | 'trainer-dashboard' | 'customer-dashboard'

  const [activeTab, setActiveTab] = useState('home');
  const [selectedSport, setSelectedSport] = useState('gym');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalProgramData, setModalProgramData] = useState(null);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [selectedBookingService, setSelectedBookingService] = useState(null);

  // Auth & Booking Flow State
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_current_user') || localStorage.getItem('titan_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const [authInitialMode, setAuthInitialMode] = useState(() => {
    if (typeof window !== 'undefined' && window.location.pathname === '/signup') {
      return 'signup';
    }
    return 'login';
  }); // 'login' | 'signup'
  const [pendingBooking, setPendingBooking] = useState(null);
  const [isBookingPreConfirmed, setIsBookingPreConfirmed] = useState(false);

  // Active section tracking on scroll (only on home view)
  useEffect(() => {
    if (currentView !== 'home') return;

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 140;
      const sportsEl = document.getElementById('sports');
      const gymsEl = document.getElementById('gyms');
      const trainersEl = document.getElementById('trainers');
      const membershipEl = document.getElementById('membership');
      const aboutEl = document.getElementById('about');

      if (aboutEl && scrollPosition >= aboutEl.offsetTop) {
        setActiveTab('about');
      } else if (membershipEl && scrollPosition >= membershipEl.offsetTop) {
        setActiveTab('membership');
      } else if (trainersEl && scrollPosition >= trainersEl.offsetTop) {
        setActiveTab('trainers');
      } else if (gymsEl && scrollPosition >= gymsEl.offsetTop) {
        setActiveTab('gyms');
      } else if (sportsEl && scrollPosition >= sportsEl.offsetTop) {
        setActiveTab('sports');
      } else {
        setActiveTab('home');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentView]);

  // Join Now on landing page -> Go to Login / Signup Auth page
  const handleOpenJoin = () => {
    setAuthInitialMode('signup');
    setPendingBooking(null);
    setCurrentView('auth-page');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [adminInitialNav, setAdminInitialNav] = useState({ serviceKey: null, subModule: null });

  const handleSwitchDashboard = (dashboardKey, subModule = null) => {
    setAdminInitialNav({ serviceKey: dashboardKey, subModule });
    const key = (dashboardKey || '').toLowerCase();
    if (key === 'landing' || key.startsWith('landing-')) {
      setCurrentView('landing-dashboard');
    } else if (key === 'sports' || key.startsWith('sports-')) {
      setCurrentView('sports-dashboard');
    } else if (key === 'gym-admin' || key === 'gym-terminal' || key === 'admin') {
      setCurrentView('gym-admin');
    } else if (key === 'receptionist' || key === 'reception' || key === 'receptionist-dashboard') {
      setCurrentView('receptionist-dashboard');
    } else if (key === 'trainer' || key === 'coach' || key === 'trainer-dashboard') {
      setCurrentView('trainer-dashboard');
    } else if (key === 'customer' || key === 'athlete' || key === 'member' || key === 'customer-dashboard') {
      setCurrentView('customer-dashboard');
    } else {
      setCurrentView('fitness-dashboard');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSuperAdmin = (serviceKey = 'fitness', subModule = null) => {
    setAdminInitialNav({ serviceKey, subModule });
    setCurrentView('superadmin-dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookItem = (item) => {
    setSelectedBookingService(item);
    setIsBookingPreConfirmed(false);
    setCurrentView('booking-page');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Called from BookingPage when user books a slot for one day (or membership)
  const handleProceedToAuth = (bookingDetails) => {
    setPendingBooking(bookingDetails);
    setAuthInitialMode('login');
    setCurrentView('auth-page');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Called when user successfully logs in or signs up
  const handleAuthSuccess = (userData) => {
    setCurrentUser(userData);
    if (setAuthUser) setAuthUser(userData);
    if (userData) {
      try {
        localStorage.setItem('pams_current_user', JSON.stringify(userData));
        localStorage.setItem('titan_user', JSON.stringify(userData));
      } catch (e) {
        console.warn('Storage sync warning:', e);
      }
    }

    const role = (userData.role || '').toLowerCase();
    if (role === 'superadmin' || role === 'super_admin') {
      setCurrentView('superadmin-dashboard');
    } else if (role === 'admin') {
      setCurrentView('gym-admin');
    } else if (role === 'receptionist') {
      setCurrentView('receptionist-dashboard');
    } else if (role === 'trainer') {
      setCurrentView('trainer-dashboard');
    } else if (userData.pendingBooking) {
      // Return to Booking page with confirmation state
      setSelectedBookingService({
        ...userData.pendingBooking,
        title: userData.pendingBooking.activity,
      });
      setIsBookingPreConfirmed(true);
      setCurrentView('booking-page');
    } else if (role === 'customer' || role === 'member') {
      setCurrentView('customer-dashboard');
    } else {
      // Return to home page
      setCurrentView('home');
      setActiveTab('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  const handleLogout = () => {
    setCurrentUser(null);
    setPendingBooking(null);
    setIsBookingPreConfirmed(false);
    localStorage.removeItem('pams_auth_token');
    localStorage.removeItem('pams_current_user');
    localStorage.removeItem('titan_token');
    localStorage.removeItem('titan_user');
    localStorage.removeItem('titan_cart');
    sessionStorage.removeItem('titan_token');
    sessionStorage.removeItem('titan_user');
    if (authLogout) authLogout();
    setAuthInitialMode('login');
    setCurrentView('auth-page');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  const handleTrainerProfile = (trainer) => {
    setSelectedTrainer(trainer);
    setCurrentView('trainer-profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToTrainers = () => {
    setCurrentView('home');
    setActiveTab('trainers');
    setTimeout(() => {
      const trainersSection = document.getElementById('trainers');
      if (trainersSection) {
        trainersSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setActiveTab('home');
    setPendingBooking(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);

    if (currentView !== 'home') {
      setCurrentView('home');
      setTimeout(() => {
        performScroll(tabId);
      }, 100);
    } else {
      performScroll(tabId);
    }
  };

  const performScroll = (tabId) => {
    if (tabId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tabId === 'gyms') {
      const gymSection = document.getElementById('gyms');
      if (gymSection) {
        gymSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else if (tabId === 'sports') {
      const sportsSection = document.getElementById('sports');
      if (sportsSection) {
        sportsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else if (tabId === 'trainers') {
      const trainersSection = document.getElementById('trainers');
      if (trainersSection) {
        trainersSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else if (tabId === 'membership') {
      const membershipSection = document.getElementById('membership');
      if (membershipSection) {
        membershipSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else if (tabId === 'about') {
      const aboutSection = document.getElementById('about');
      if (aboutSection) {
        aboutSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleSelectSport = (sportId) => {
    setSelectedSport(sportId);
    if (sportId === 'gym') {
      const gymSection = document.getElementById('gyms');
      if (gymSection) {
        gymSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    const sportsSection = document.getElementById('sports');
    if (sportsSection) {
      sportsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleExploreSports = () => {
    const sportsSection = document.getElementById('sports');
    if (sportsSection) {
      sportsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="app-root">
      {/* Top Header Navigation (Hidden on Login/Signup Page & Super Admin Dashboard) */}
      {/* Main Navigation Bar (Hidden on Auth Page & Dashboards) */}
      {currentView !== 'auth-page' &&
        currentView !== 'superadmin-dashboard' &&
        currentView !== 'fitness-dashboard' &&
        currentView !== 'landing-dashboard' &&
        currentView !== 'sports-dashboard' &&
        currentView !== 'gym-admin' &&
        currentView !== 'receptionist-dashboard' &&
        currentView !== 'trainer-dashboard' &&
        currentView !== 'customer-dashboard' && (
          <Navbar
            activeTab={activeTab}
            setActiveTab={handleNavClick}
            onOpenJoin={handleOpenJoin}
            onOpenSuperAdmin={handleOpenSuperAdmin}
            onOpenDashboard={(view) => {
              setCurrentView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            currentUser={currentUser}
            onLogout={handleLogout}
          />
        )}

      {/* Main Page Content Router */}
      {currentView === 'gym-admin' ? (
        <main>
          <GymAdminDashboard
            user={currentUser}
            onLogout={handleLogout}
          />
        </main>
      ) : currentView === 'receptionist-dashboard' ? (
        <main>
          <ReceptionistDashboard
            user={currentUser}
            onLogout={handleLogout}
          />
        </main>
      ) : currentView === 'trainer-dashboard' ? (
        <main>
          <TrainerDashboard
            user={currentUser}
            onLogout={handleLogout}
          />
        </main>
      ) : currentView === 'customer-dashboard' ? (
        <main>
          <CustomerDashboard
            user={currentUser}
            onLogout={handleLogout}
          />
        </main>
      ) : currentView === 'fitness-dashboard' ? (
        <main>
          <FitnessDashboard
            currentUser={currentUser}
            onBackToHome={handleBackToHome}
            onLogout={handleLogout}
            onSwitchDashboard={handleSwitchDashboard}
            initialDiscipline={adminInitialNav.subModule || 'gym'}
          />
        </main>

      ) : currentView === 'landing-dashboard' ? (
        <main>
          <LandingDashboard
            currentUser={currentUser}
            onBackToHome={handleBackToHome}
            onLogout={handleLogout}
            onSwitchDashboard={handleSwitchDashboard}
            initialTab={adminInitialNav.subModule || 'landing'}
          />
        </main>
      ) : currentView === 'sports-dashboard' ? (
        <main>
          <SportsDashboard
            currentUser={currentUser}
            onBackToHome={handleBackToHome}
            onLogout={handleLogout}
            onSwitchDashboard={handleSwitchDashboard}
            initialTab={adminInitialNav.subModule || 'bookings'}
          />
        </main>
      ) : currentView === 'superadmin-dashboard' ? (
        <main>
          <SuperAdminDashboard
            currentUser={currentUser}
            onBackToHome={handleBackToHome}
            onLogout={handleLogout}
            onSwitchDashboard={handleSwitchDashboard}
            initialServiceKey={adminInitialNav.serviceKey}
            initialSubModule={adminInitialNav.subModule}
          />
        </main>
      ) : currentView === 'auth-page' ? (
        <main>
          <AuthPage
            key={authInitialMode}
            initialMode={authInitialMode}
            pendingBooking={pendingBooking}
            onBack={() => {
              if (pendingBooking) {
                setCurrentView('booking-page');
              } else {
                handleBackToHome();
              }
            }}
            onAuthSuccess={handleAuthSuccess}
          />
        </main>
      ) : currentView === 'booking-page' ? (
        <main>
          <BookingPage
            initialService={selectedBookingService}
            onBackToHome={handleBackToHome}
            onProceedToAuth={handleProceedToAuth}
            authenticatedUser={currentUser}
            isPreConfirmed={isBookingPreConfirmed}
          />
        </main>
      ) : currentView === 'trainer-profile' ? (
        <main>
          <TrainerProfilePage
            trainer={selectedTrainer}
            allTrainers={trainersData}
            onBackToTrainers={handleBackToTrainers}
            onSelectOtherTrainer={(trainer) => {
              setSelectedTrainer(trainer);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </main>
      ) : (
        <main>
          {/* Hero Section with 3-Slide Dynamic Carousel */}
          <div id="home">
            <Hero
              onOpenJoin={handleOpenJoin}
              onExploreSports={handleExploreSports}
            />
          </div>

          {/* Quick Category Sports Selector Strip */}
          <SportsStrip
            selectedSport={selectedSport}
            onSelectSport={handleSelectSport}
          />

          {/* Dedicated Sports Showcase Section */}
          <SportsSection
            onBookSport={handleBookItem}
          />

          {/* GYM & FITNESS Section */}
          <GymFitnessSection
            onBookClass={handleBookItem}
          />

          {/* MEET OUR TRAINERS Section (After Gym Section) */}
          <TrainersSection
            onSelectTrainer={handleTrainerProfile}
          />

          {/* CHOOSE YOUR PLAN / PRICING MEMBERSHIP Section */}
          <MembershipSection
            onSelectPlan={handleBookItem}
          />
        </main>
      )}

      {/* Footer Section with About Anchor (Hidden on Login/Signup Page & Admin Dashboards) */}
      {currentView !== 'auth-page' &&
        currentView !== 'superadmin-dashboard' &&
        currentView !== 'fitness-dashboard' &&
        currentView !== 'landing-dashboard' &&
        currentView !== 'sports-dashboard' &&
        currentView !== 'gym-admin' &&
        currentView !== 'receptionist-dashboard' &&
        currentView !== 'trainer-dashboard' &&
        currentView !== 'customer-dashboard' && (
          <div id="about">
            <Footer />
          </div>
        )}



      {/* Interactive Reservation / Join Modal */}
      <BookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={modalProgramData}
      />
    </div>
  );
}

export default App;
