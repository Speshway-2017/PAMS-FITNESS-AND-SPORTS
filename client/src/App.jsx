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
  const { user: authUser, logout: authLogout, setUser: setAuthUser } = useAuth();

  // Auth & Booking Flow State - initialize user from local storage
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_current_user') || localStorage.getItem('titan_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // Determine initial view based on saved session, URL, and saved view
  const [currentView, setCurrentView] = useState(() => {
    try {
      const savedUser = localStorage.getItem('pams_current_user') || localStorage.getItem('titan_user');
      const parsedUser = savedUser ? JSON.parse(savedUser) : null;
      const savedView = localStorage.getItem('pams_current_view');

      // If user is not logged in and explicitly navigated to login/auth URL
      if (typeof window !== 'undefined' && (window.location.pathname === '/login' || window.location.pathname === '/auth')) {
        if (!parsedUser) return 'auth-page';
      }

      // If a view was previously active and saved
      if (savedView && savedView !== 'auth-page') {
        const isProtectedDashboard =
          savedView === 'superadmin-dashboard' ||
          savedView === 'gym-admin' ||
          savedView === 'receptionist-dashboard' ||
          savedView === 'trainer-dashboard' ||
          savedView === 'customer-dashboard' ||
          savedView === 'fitness-dashboard' ||
          savedView === 'sports-dashboard' ||
          savedView === 'landing-dashboard';

        // If it's a protected dashboard and user is logged in, or if it's a public view, restore it
        if (!isProtectedDashboard || parsedUser) {
          return savedView;
        }
      }

      // If user is logged in, default to their respective dashboard (Staff -> Staff Dashboard, Customers -> Home Landing Page)
      if (parsedUser && parsedUser.role) {
        const role = (parsedUser.role || '').toLowerCase();
        if (role === 'superadmin' || role === 'super_admin') return 'superadmin-dashboard';
        if (role === 'admin') return 'gym-admin';
        if (role === 'receptionist') return 'receptionist-dashboard';
        if (role === 'trainer') return 'trainer-dashboard';
        if (role === 'customer' || role === 'member' || role === 'athlete' || role === 'user') return 'home';
      }
    } catch (e) {
      console.warn('Error determining initial view state:', e);
    }

    return 'home';
  });

  const [activeTab, setActiveTab] = useState('home');
  const [selectedSport, setSelectedSport] = useState('gym');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalProgramData, setModalProgramData] = useState(null);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [selectedBookingService, setSelectedBookingService] = useState(null);

  const [authInitialMode, setAuthInitialMode] = useState(() => {
    if (typeof window !== 'undefined' && window.location.pathname === '/signup') {
      return 'signup';
    }
    return 'login';
  }); // 'login' | 'signup'
  const [pendingBooking, setPendingBooking] = useState(null);
  const [isBookingPreConfirmed, setIsBookingPreConfirmed] = useState(false);

  // Sync currentUser with AuthContext whenever authUser changes
  useEffect(() => {
    if (authUser) {
      setCurrentUser(authUser);
    }
  }, [authUser]);

  // Persist current view to localStorage so reloading keeps user on current screen
  useEffect(() => {
    if (currentView && currentView !== 'auth-page') {
      localStorage.setItem('pams_current_view', currentView);
    }
  }, [currentView]);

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

  // Join Now on landing page -> Go to Login / Signup Auth page (or scroll to plans if already logged in)
  const handleOpenJoin = () => {
    if (currentUser) {
      const membershipSection = document.getElementById('membership');
      if (membershipSection) {
        membershipSection.scrollIntoView({ behavior: 'smooth' });
      } else {
        setCurrentView('customer-dashboard');
      }
      return;
    }
    setAuthInitialMode('signup');
    setPendingBooking(null);
    setCurrentView('auth-page');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [adminInitialNav, setAdminInitialNav] = useState({ serviceKey: null, subModule: null });
  const [customerInitialNav, setCustomerInitialNav] = useState({ tab: null, sub: null });

  const handleOpenDashboard = (dashboardKey, initialTab = null, initialSub = null) => {
    const key = (dashboardKey || '').toLowerCase();
    if (key === 'customer-dashboard' || key === 'customer' || key === 'athlete' || key === 'member') {
      setCustomerInitialNav({ tab: initialTab, sub: initialSub });
      if (initialTab) {
        const url = new URL(window.location);
        url.searchParams.set('tab', initialTab);
        if (initialSub) {
          url.searchParams.set('sub', initialSub);
        } else {
          url.searchParams.delete('sub');
        }
        window.history.pushState({}, '', url);
      }
      setCurrentView('customer-dashboard');
      localStorage.setItem('pams_current_view', 'customer-dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    handleSwitchDashboard(dashboardKey, initialTab);
  };

  const handleSwitchDashboard = (dashboardKey, subModule = null) => {
    setAdminInitialNav({ serviceKey: dashboardKey, subModule });
    const key = (dashboardKey || '').toLowerCase();
    let target = 'fitness-dashboard';
    if (key === 'landing' || key.startsWith('landing-')) {
      target = 'landing-dashboard';
    } else if (key === 'sports' || key.startsWith('sports-')) {
      target = 'sports-dashboard';
    } else if (key === 'gym-admin' || key === 'gym-terminal' || key === 'admin') {
      target = 'gym-admin';
    } else if (key === 'receptionist' || key === 'reception' || key === 'receptionist-dashboard') {
      target = 'receptionist-dashboard';
    } else if (key === 'trainer' || key === 'coach' || key === 'trainer-dashboard') {
      target = 'trainer-dashboard';
    } else if (key === 'customer' || key === 'athlete' || key === 'member' || key === 'customer-dashboard') {
      target = 'customer-dashboard';
    }
    setCurrentView(target);
    localStorage.setItem('pams_current_view', target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSuperAdmin = (serviceKey = 'fitness', subModule = null) => {
    setAdminInitialNav({ serviceKey, subModule });
    setCurrentView('superadmin-dashboard');
    localStorage.setItem('pams_current_view', 'superadmin-dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookItem = (item) => {
    setSelectedBookingService(item);
    setIsBookingPreConfirmed(false);
    setCurrentView('booking-page');
    localStorage.setItem('pams_current_view', 'booking-page');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBookingMembership = (category = 'gym', tier = 'Standard', cycle = 'monthly') => {
    setSelectedBookingService({
      bookingType: 'membership',
      category: category,
      title: `${category === 'gym' ? 'Gym' : 'Sports'} ${tier} Membership Plan`,
      membershipTier: tier,
      membershipCycle: cycle,
      activity: category === 'gym' ? 'Gym & Fitness' : 'Badminton Championship Pass',
    });
    setIsBookingPreConfirmed(false);
    setCurrentView('booking-page');
    localStorage.setItem('pams_current_view', 'booking-page');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMembershipPurchased = (bookingData) => {
    if (currentUser) {
      const planTier = bookingData?.membershipTier || 'Standard';
      const cycle = bookingData?.membershipCycle || 'monthly';
      const daysValid = cycle === 'yearly' ? 365 : cycle === 'half-yearly' ? 180 : cycle === 'quarterly' ? 90 : 30;
      const expDate = new Date(Date.now() + daysValid * 24 * 60 * 60 * 1000);
      const expDateStr = expDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

      const updatedUser = {
        ...currentUser,
        hasActiveMembership: true,
        membershipStatus: 'Active',
        membershipPlan: `${planTier} Plan (${cycle === 'yearly' ? '12 Months' : cycle === 'half-yearly' ? '6 Months' : cycle === 'quarterly' ? '3 Months' : 'Monthly'})`,
        membershipStartDate: new Date().toISOString().split('T')[0],
        membershipExpiry: expDate.toISOString().split('T')[0],
        amountPaid: bookingData?.amount || 1499,
        paymentMethod: 'Online / Card',
        membership: {
          status: 'Active',
          plan: planTier,
          tier: planTier,
          cycle: cycle,
          amount: bookingData?.amount || 1499,
          passId: bookingData?.bookingId || 'PAMS-' + Math.floor(100000 + Math.random() * 900000),
          validTill: expDateStr,
        },
      };
      setCurrentUser(updatedUser);
      if (setAuthUser) setAuthUser(updatedUser);
      localStorage.setItem('pams_current_user', JSON.stringify(updatedUser));
      localStorage.setItem('titan_user', JSON.stringify(updatedUser));
    }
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

    const role = (userData?.role || '').toLowerCase();
    let targetView = 'home';
    if (role === 'superadmin' || role === 'super_admin') {
      targetView = 'superadmin-dashboard';
    } else if (role === 'admin') {
      targetView = 'gym-admin';
    } else if (role === 'receptionist') {
      targetView = 'receptionist-dashboard';
    } else if (role === 'trainer') {
      targetView = 'trainer-dashboard';
    } else if (userData?.pendingBooking) {
      setSelectedBookingService({
        ...userData.pendingBooking,
        title: userData.pendingBooking.activity,
      });
      setIsBookingPreConfirmed(true);
      targetView = 'booking-page';
    } else if (role === 'customer' || role === 'member' || role === 'athlete' || role === 'user') {
      // Customer / Member logs in -> open the Cult.fit style Landing Page first
      targetView = 'home';
      setActiveTab('home');
    } else {
      targetView = 'home';
      setActiveTab('home');
    }

    setCurrentView(targetView);
    localStorage.setItem('pams_current_view', targetView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setPendingBooking(null);
    setIsBookingPreConfirmed(false);
    localStorage.removeItem('pams_auth_token');
    localStorage.removeItem('pams_current_user');
    localStorage.removeItem('pams_current_view');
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
    localStorage.setItem('pams_current_view', 'trainer-profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToTrainers = () => {
    setCurrentView('home');
    setActiveTab('trainers');
    localStorage.setItem('pams_current_view', 'home');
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
    localStorage.setItem('pams_current_view', 'home');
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
            onOpenDashboard={handleOpenDashboard}
            onBookMembership={() => handleOpenBookingMembership('gym', 'Standard')}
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
            onBackToHome={handleBackToHome}
            onOpenBookingMembership={(category, tier) => handleOpenBookingMembership(category || 'gym', tier || 'Standard')}
            initialTab={customerInitialNav.tab}
            initialSubTab={customerInitialNav.sub}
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
            onBookingSuccess={handleMembershipPurchased}
            onOpenGymDashboard={() => handleOpenDashboard('customer-dashboard')}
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
