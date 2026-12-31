import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PamsFeatureBento from './components/PamsFeatureBento';
import PamsGroupClassesSection from './components/PamsGroupClassesSection';
import PamsTrainersLineupSection from './components/PamsTrainersLineupSection';
import PamsPassPricingSection from './components/PamsPassPricingSection';
import FitnessSection from './components/FitnessSection';
import SportsSection from './components/SportsSection';
import PamsEliteSection from './components/PamsEliteSection';
import ProgramsSection from './components/ProgramsSection';
import TrainersSection, { trainersData } from './components/TrainersSection';
import PamsTransformSection from './components/PamsTransformSection';
import MembershipSection from './components/MembershipSection';
import FAQSection from './components/FAQSection';
import TestimonialsSection from './components/TestimonialsSection';
import FinalCTASection from './components/FinalCTASection';
import Footer from './components/Footer';
import MobileBottomBar from './components/MobileBottomBar';
import BookingModal from './components/BookingModal';

import TrainerProfilePage from './pages/TrainerProfilePage';
import ClassDetailPage, { ALL_GROUP_CLASSES } from './pages/ClassDetailPage';
import PackDetailPage, { ALL_PACKS } from './pages/PackDetailPage';
import PamsProPage from './pages/PamsProPage';
import PamsTransformPage from './pages/PamsTransformPage';
import PamsSportsPage from './pages/PamsSportsPage';
import SportsProfilePage from './pages/SportsProfilePage';
import SportDetailPage from './pages/SportDetailPage';
import { DEFAULT_SPORTS_ARENAS, fetchSportsArenas, fetchAdminSportsCatalog, isDummySport } from './services/sportsConfigService';
import TransformBookingPage from './pages/TransformBookingPage';
import BookingPage from './pages/BookingPage';
import AuthPage from './pages/AuthPage';
import LandingDashboard from './pages/LandingDashboard';
import FitnessDashboard from './pages/FitnessDashboard';
import SportsDashboard from './pages/SportsDashboard';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import GymAdminDashboard from './modules/fitness/gym/dashboards/admin/AdminDashboard';
import SportsAdminDashboard from './pages/SportsAdminDashboard';
import ReceptionistDashboard from './modules/fitness/gym/dashboards/receptionist/ReceptionistDashboard';
import SportsReceptionistDashboard from './modules/sports/dashboards/receptionist/SportsReceptionistDashboard';
import TrainerDashboard from './modules/fitness/gym/dashboards/trainer/TrainerDashboard';
import SportsTrainerDashboard from './modules/sports/dashboards/trainer/SportsTrainerDashboard';
import CustomerDashboard from './modules/fitness/gym/dashboards/customer/CustomerDashboard';
import ProtectedRoute from './components/auth/ProtectedRoute';
import sessionManager from './services/sessionManager';
import { refreshSocketAuth } from './services/socket';
import { useAuth } from './context/AuthContext';
import './App.css';
import './PamsLanding.css';
import './PamsSports.css';
import './PamsFitnessWhite.css';

const isTrainerRole = (role) => {
  const r = String(role || '').toLowerCase().trim();
  return (
    r === 'trainer' ||
    r === 'coach' ||
    r === 'gym_trainer' ||
    r === 'gym-trainer' ||
    r === 'sports_trainer' ||
    r === 'sports-trainer'
  );
};

const isSportsTrainerAccount = (u) => {
  if (!u || !isTrainerRole(u.role)) return false;
  const r = String(u.role || '').toLowerCase().trim();
  if (r === 'gym_trainer' || r === 'gym-trainer') return false;
  if (r === 'sports_trainer' || r === 'sports-trainer') return true;
  const svc = `${u.assignedService || ''} ${u.adminDomain || ''} ${u.department || ''} ${u.discipline || ''}`.toLowerCase();
  if (/\b(gym|fitness|strength|hiit|yoga|zumba|crossfit|pilates|bodybuilding)\b/.test(svc) && !/\bsports?\b/.test(svc)) {
    return false;
  }
  const spec = `${u.specialization || ''} ${u.spec || ''} ${u.sport || ''}`.toLowerCase();
  if (
    /\b(sports?|turf|court|badminton|cricket|football|tennis|swimming|basketball|pickleball)\b/.test(svc) ||
    (Array.isArray(u.assignedSports) && u.assignedSports.length > 0) ||
    /\b(badminton|cricket|football|tennis|swimming|basketball|pickleball|turf|court)\b/.test(spec)
  ) {
    return true;
  }
  if (/\ball\b/.test(svc)) {
    return u.origin === 'sports';
  }
  return false;
};

function App() {
  const { user: authUser, logout: authLogout, setUser: setAuthUser } = useAuth();

  // Auth & Booking Flow State - initialize user from tab-isolated session
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return sessionManager.getCurrentUser();
    } catch (e) {
      return null;
    }
  });

  useEffect(() => {
    if (authUser && (!currentUser || String(authUser.email || '').toLowerCase() === String(currentUser.email || '').toLowerCase())) {
      setCurrentUser(authUser);
    }
  }, [authUser]);

  // Determine initial view based on saved session, URL, and saved view
  const [currentView, setCurrentView] = useState(() => {
    try {
      const parsedUser = sessionManager.getCurrentUser();
      const hashView = typeof window !== 'undefined' && window.location.hash ? window.location.hash.replace('#', '') : null;
      const pathname = typeof window !== 'undefined' ? window.location.pathname : '';

      const isAuthUrl = (
        pathname === '/login' ||
        pathname === '/auth' ||
        pathname === '/signup' ||
        hashView === 'login' ||
        hashView === 'auth' ||
        hashView === 'auth-page' ||
        hashView === 'signup'
      );

      // If user is NOT logged in and lands on an auth URL, show AuthPage
      if (!parsedUser && isAuthUrl) {
        return 'auth-page';
      }

      // If user IS logged in, ignore stale auth-page hashes/URLs and clean them from address bar
      const savedStorageView = sessionStorage.getItem('pams_current_view') || localStorage.getItem('pams_current_view');
      const savedView = (!isAuthUrl && hashView) 
        ? hashView 
        : (savedStorageView && savedStorageView !== 'auth-page' && savedStorageView !== 'login' ? savedStorageView : null);

      // Helper to identify protected dashboard views
      const isProtectedViewName = (viewName) => {
        if (!viewName) return false;
        const clean = viewName.toLowerCase().trim();
        return (
          clean.includes('admin') ||
          clean.includes('dashboard') ||
          clean.includes('trainer') ||
          clean.includes('receptionist') ||
          clean.includes('customer') ||
          clean === 'sports-profile'
        );
      };

      // Pasting protected URL (hash or pathname) into a new tab without active session: REDIRECT TO LOGIN
      const cleanPathView = pathname ? pathname.replace(/^\/+|\/+$/g, '') : '';
      if ((hashView && isProtectedViewName(hashView)) || (cleanPathView && isProtectedViewName(cleanPathView))) {
        if (!parsedUser) {
          return 'auth-page';
        }
      }

      // If a view was previously active and saved
      if (savedView) {
        if (!isProtectedViewName(savedView)) {
          return savedView;
        }

        if (parsedUser) {
          let resolvedSavedView = savedView;
          if (isTrainerRole(parsedUser.role) && (savedView === 'sports-trainer' || savedView === 'trainer-dashboard')) {
            resolvedSavedView = isSportsTrainerAccount(parsedUser) ? 'sports-trainer' : 'trainer-dashboard';
          }
          if (typeof window !== 'undefined' && isAuthUrl) {
            const cleanHash = resolvedSavedView === 'home' ? '' : `#${resolvedSavedView}`;
            window.history.replaceState({ view: resolvedSavedView }, '', window.location.pathname + cleanHash);
          }
          return resolvedSavedView;
        } else {
          // Protected view requested without active tab session -> Redirect to login page
          return 'auth-page';
        }
      }

      // If user is logged in as staff or customer, default to their dashboard
      if (parsedUser && parsedUser.role) {
        const role = (parsedUser.role || '').toLowerCase();
        const rawSvc = (parsedUser.assignedService || parsedUser.adminDomain || parsedUser.department || '').toLowerCase();
        const isSports = rawSvc.includes('sport') || rawSvc === 'badminton' || rawSvc === 'cricket' || rawSvc === 'football' || rawSvc === 'swimming';
        
        let isSportsAdmin = role === 'sports-admin' || (role === 'admin' && isSports);
        if (role === 'admin' && !isSports && parsedUser.email) {
          try {
            const sportsList = JSON.parse(localStorage.getItem('pams_sports_admin_users') || '[]');
            if (sportsList.some((u) => u.email?.toLowerCase().trim() === parsedUser.email.toLowerCase().trim())) {
              isSportsAdmin = true;
            }
          } catch (e) {}
        }

        const isSportsReceptionist =
          role === 'receptionist' &&
          (isSports ||
           parsedUser.adminDomain === 'sports' ||
           parsedUser.assignedService === 'sports' ||
           parsedUser.department === 'sports' ||
           parsedUser.email?.toLowerCase() === 'preethi@gmail.com' ||
           parsedUser.email?.toLowerCase() === 'abhissid4@gmail.com' ||
           parsedUser.email?.toLowerCase() === 'priya.nair@pams.in');

        const isSportsTrainer = isSportsTrainerAccount(parsedUser);

        let defaultUserView = 'home';
        if (role === 'superadmin' || role === 'super_admin') defaultUserView = 'superadmin-dashboard';
        else if (isSportsAdmin) defaultUserView = 'sports-admin';
        else if (role === 'admin') defaultUserView = 'gym-admin';
        else if (isSportsReceptionist) defaultUserView = 'sports-receptionist';
        else if (role === 'receptionist') defaultUserView = 'receptionist-dashboard';
        else if (isSportsTrainer) defaultUserView = 'sports-trainer';
        else if (isTrainerRole(role)) defaultUserView = 'trainer-dashboard';
        else if (role === 'customer' || role === 'member' || role === 'user') defaultUserView = 'customer-dashboard';

        if (typeof window !== 'undefined' && isAuthUrl) {
          const cleanHash = defaultUserView === 'home' ? '' : `#${defaultUserView}`;
          window.history.replaceState({ view: defaultUserView }, '', window.location.pathname + cleanHash);
        }
        return defaultUserView;
      }
    } catch (e) {
      console.warn('Error determining initial view state:', e);
    }

    return 'home';
  });

  const [activeTab, setActiveTab] = useState('home');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalProgramData, setModalProgramData] = useState(null);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [selectedGroupClass, setSelectedGroupClass] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_selected_group_class');
      return saved ? JSON.parse(saved) : ALL_GROUP_CLASSES[0];
    } catch (e) {
      return ALL_GROUP_CLASSES[0];
    }
  });
  const [selectedPack, setSelectedPack] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_selected_pack');
      return saved ? JSON.parse(saved) : ALL_PACKS[0];
    } catch (e) {
      return ALL_PACKS[0];
    }
  });
  const [selectedTransformPlan, setSelectedTransformPlan] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_selected_transform_plan');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const [selectedBookingService, setSelectedBookingService] = useState(null);
  const [selectedSportsArena, setSelectedSportsArena] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_selected_sports_arena');
      return saved ? JSON.parse(saved) : DEFAULT_SPORTS_ARENAS[0];
    } catch (e) {
      return DEFAULT_SPORTS_ARENAS[0];
    }
  });
  const [allSportsArenas, setAllSportsArenas] = useState(() => fetchAdminSportsCatalog());

  // Sync latest arenas for sport detail and selection
  useEffect(() => {
    const loadArenas = async () => {
      const live = await fetchSportsArenas();
      if (live && Array.isArray(live) && live.length > 0) {
        setAllSportsArenas(live.filter((a) => !isDummySport(a)));
      } else {
        setAllSportsArenas(fetchAdminSportsCatalog());
      }
    };
    loadArenas();

    const handleSync = () => loadArenas();
    window.addEventListener('pams:sports_data_updated', handleSync);
    return () => window.removeEventListener('pams:sports_data_updated', handleSync);
  }, []);

  // Dedicated Auth Page State
  const [authInitialMode, setAuthInitialMode] = useState(() => {
    if (typeof window !== 'undefined' && (window.location.pathname === '/signup' || window.location.hash === '#signup')) {
      return 'signup';
    }
    return 'login';
  }); // 'login' | 'signup'
  const [pendingBooking, setPendingBooking] = useState(null);
  const [isBookingPreConfirmed, setIsBookingPreConfirmed] = useState(false);

  const [authSourceDomain, setAuthSourceDomain] = useState('fitness');

  // Helper to open the Auth Page
  const handleOpenAuth = (mode = 'login', bookingDetails = null) => {
    setAuthInitialMode(mode);
    const isFromSports =
      currentView === 'pams-sports' ||
      currentView === 'sports-customer-dashboard' ||
      currentView === 'sports-profile' ||
      currentView === 'sports-admin' ||
      bookingDetails?.category === 'sports' ||
      bookingDetails?.origin === 'sports' ||
      window.location.hash.includes('sports');

    setAuthSourceDomain(isFromSports ? 'sports' : 'fitness');
    const details = bookingDetails || (isFromSports ? { category: 'sports', origin: 'sports' } : null);
    setPendingBooking(details);
    navigateToView('auth-page');
  };

  // Helper to close or leave the Auth Page
  const handleCloseAuth = () => {
    handleBackToHome();
  };

  // Sync currentUser with AuthContext whenever authUser changes
  useEffect(() => {
    if (authUser) {
      setCurrentUser(authUser);
    } else {
      const savedUser = sessionManager.getCurrentUser();
      setCurrentUser(savedUser || null);
    }
  }, [authUser]);

  // Listen for remote multi-tab logout events
  useEffect(() => {
    const handleRemoteLogout = () => {
      setCurrentUser(null);
      setPendingBooking(null);
      setIsBookingPreConfirmed(false);
      setAuthInitialMode('login');
      window.location.hash = '';
      setCurrentView('auth-page');
    };
    window.addEventListener('pams:session_logout', handleRemoteLogout);
    return () => window.removeEventListener('pams:session_logout', handleRemoteLogout);
  }, []);

  // Persist current view to localStorage so reloading keeps user on current screen
  useEffect(() => {
    if (currentView && currentView !== 'auth-page') {
      sessionStorage.setItem('pams_current_view', currentView);
    }
  }, [currentView]);

  // Strict domain enforcement: Receptionists only have access to their assigned domain dashboard
  useEffect(() => {
    if (currentUser && (currentUser.role || '').toLowerCase() === 'receptionist') {
      const isSportsRec =
        currentUser.adminDomain === 'sports' ||
        currentUser.assignedService === 'sports' ||
        currentUser.department === 'sports' ||
        currentUser.email?.toLowerCase() === 'preethi@gmail.com' ||
        currentUser.email?.toLowerCase() === 'abhissid4@gmail.com' ||
        currentUser.email?.toLowerCase() === 'priya.nair@pams.in';

      if (isSportsRec && currentView === 'receptionist-dashboard') {
        setCurrentView('sports-receptionist');
      } else if (!isSportsRec && currentView === 'sports-receptionist') {
        setCurrentView('receptionist-dashboard');
      }
    }

    // Strict domain enforcement: Gym Trainers open Gym Trainer Dashboard, Sports Trainers open Sports Trainer Dashboard
    if (currentUser && isTrainerRole(currentUser.role)) {
      const isSportsTrn = isSportsTrainerAccount(currentUser);
      if (isSportsTrn && currentView === 'trainer-dashboard') {
        setCurrentView('sports-trainer');
        if (typeof window !== 'undefined') {
          window.history.replaceState({ view: 'sports-trainer' }, '', window.location.pathname + '#sports-trainer');
        }
      } else if (!isSportsTrn && currentView === 'sports-trainer') {
        setCurrentView('trainer-dashboard');
        if (typeof window !== 'undefined') {
          window.history.replaceState({ view: 'trainer-dashboard' }, '', window.location.pathname + '#trainer-dashboard');
        }
      }
    }
  }, [currentUser, currentView]);

  // Centralized View Navigation Helper with Browser History Sync
  const navigateToView = (targetView, extraState = {}, updateHistory = true) => {
    setCurrentView(targetView);
    sessionStorage.setItem('pams_current_view', targetView);
    if (updateHistory && typeof window !== 'undefined') {
      const hash = targetView === 'home' ? '' : `#${targetView}`;
      const newUrl = window.location.pathname + hash;
      window.history.pushState({ view: targetView, ...extraState }, '', newUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Browser Back/Forward PopState Event Listener
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hash = currentView === 'home' ? '' : `#${currentView}`;
      window.history.replaceState({ view: currentView }, '', window.location.pathname + hash);
    }

    const handlePopState = (event) => {
      const parsedUser = sessionManager.getCurrentUser();

      const stateView = event.state?.view;
      const hashView = window.location.hash ? window.location.hash.replace('#', '') : null;
      let targetView = stateView || hashView || 'home';
      const cleanTarget = (targetView || '').toLowerCase().trim();
      const isProtectedTarget =
        cleanTarget.includes('admin') ||
        cleanTarget.includes('dashboard') ||
        cleanTarget.includes('trainer') ||
        cleanTarget.includes('receptionist') ||
        cleanTarget.includes('customer') ||
        cleanTarget === 'sports-profile';

      if (isProtectedTarget && !parsedUser) {
        targetView = 'auth-page';
      } else if (targetView === 'login' || targetView === 'auth' || targetView === 'signup' || targetView === 'auth-page') {
        if (parsedUser) {
          const savedActive = sessionStorage.getItem('pams_current_view');
          targetView = (savedActive && savedActive !== 'auth-page' && savedActive !== 'login') ? savedActive : 'home';
        } else {
          targetView = 'auth-page';
        }
      } else if (parsedUser && isTrainerRole(parsedUser.role) && (targetView === 'sports-trainer' || targetView === 'trainer-dashboard')) {
        targetView = isSportsTrainerAccount(parsedUser) ? 'sports-trainer' : 'trainer-dashboard';
      }

      setCurrentView(targetView);
      sessionStorage.setItem('pams_current_view', targetView);
      if (hashView && targetView !== hashView) {
        const cleanHash = targetView === 'home' ? '' : `#${targetView}`;
        window.history.replaceState({ view: targetView }, '', window.location.pathname + cleanHash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  // Active section tracking on scroll (only on home view)
  useEffect(() => {
    if (currentView !== 'home') return;

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180;
      const sectionIds = [
        'faqs',
        'pass-pricing',
        'trainers',
        'group-classes',
        'home',
      ];

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && scrollPosition >= el.offsetTop) {
          setActiveTab(id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentView]);

  // Join Now on landing page -> Open Login / Signup Auth Pop-up (or scroll to plans if already logged in)
  const handleOpenJoin = (opts = null) => {
    const isFromSports =
      currentView === 'pams-sports' ||
      currentView === 'sports-customer-dashboard' ||
      currentView === 'sports-profile' ||
      currentView === 'sports-admin' ||
      opts?.category === 'sports' ||
      opts?.origin === 'sports' ||
      window.location.hash.includes('sports');

    if (currentUser) {
      if (isFromSports) {
        const sportsPricing = document.getElementById('sports-pricing');
        if (sportsPricing && currentView === 'pams-sports') {
          sportsPricing.scrollIntoView({ behavior: 'smooth' });
        } else {
          navigateToView('sports-customer-dashboard');
        }
      } else {
        const membershipSection = document.getElementById('membership');
        if (membershipSection && currentView === 'home') {
          membershipSection.scrollIntoView({ behavior: 'smooth' });
        } else {
          navigateToView('customer-dashboard');
        }
      }
      return;
    }

    handleOpenAuth('signup', isFromSports ? { category: 'sports', origin: 'sports' } : null);
  };

  const [adminInitialNav, setAdminInitialNav] = useState({ serviceKey: null, subModule: null });
  const [customerInitialNav, setCustomerInitialNav] = useState({ tab: null, sub: null });
  const [sportsSectionMode, setSportsSectionMode] = useState('overview');
  const [sportsHelpOpen, setSportsHelpOpen] = useState(false);
  const [sportsHelpQuery, setSportsHelpQuery] = useState('');
  const [sportsHelpSubmitting, setSportsHelpSubmitting] = useState(false);
  const [sportsHelpToast, setSportsHelpToast] = useState('');

  const handleSubmitSportsHelp = async (e) => {
    e.preventDefault();
    if (!sportsHelpQuery.trim()) return;
    setSportsHelpSubmitting(true);
    try {
      const res = await api.post('/api/tickets', {
        subject: 'Sports Support Query',
        category: 'sports',
        assignedService: 'sports',
        description: sportsHelpQuery.trim(),
        customerName: currentUser?.name || 'Athlete',
        customerEmail: currentUser?.email || '',
        customerPhone: currentUser?.phone || '',
        priority: 'Normal',
      });
      window.dispatchEvent(new CustomEvent('titan_ticket_created', { detail: res.data?.data || res.data }));
      setSportsHelpQuery('');
      setSportsHelpToast('Ticket submitted successfully!');
      setTimeout(() => {
        setSportsHelpToast('');
        setSportsHelpOpen(false);
      }, 1800);
    } catch (err) {
      setSportsHelpToast('Could not submit ticket.');
      setTimeout(() => setSportsHelpToast(''), 2500);
    } finally {
      setSportsHelpSubmitting(false);
    }
  };

  const handleOpenDashboard = (dashboardKey, initialTab = null, initialSub = null) => {
    const key = (dashboardKey || '').toLowerCase();
    const resolvedTab = typeof initialTab === 'object' && initialTab !== null ? initialTab.tab : initialTab;
    if (key === 'sports-profile') {
      setCustomerInitialNav({ tab: resolvedTab || 'my-games', sub: initialSub });
      navigateToView('sports-profile');
      return;
    }
    if (key === 'sports-customer-dashboard' || key === 'sports-customer') {
      setCustomerInitialNav({ tab: resolvedTab, sub: initialSub });
      navigateToView('sports-customer-dashboard');
      return;
    }
    if (key === 'customer-dashboard' || key === 'customer' || key === 'athlete' || key === 'member') {
      setCustomerInitialNav({ tab: resolvedTab, sub: initialSub });
      navigateToView('customer-dashboard');
      return;
    }
    handleSwitchDashboard(dashboardKey, resolvedTab);
  };

  const handleSwitchDashboard = (dashboardKey, subModule = null) => {
    setAdminInitialNav({ serviceKey: dashboardKey, subModule });
    const key = (dashboardKey || '').toLowerCase();
    let target = 'fitness-dashboard';
    if (key === 'landing' || key.startsWith('landing-')) {
      target = 'landing-dashboard';
    } else if (key === 'sports-admin' || key === 'sports-terminal') {
      target = 'sports-admin';
    } else if (key === 'sports' || key.startsWith('sports-')) {
      target = 'sports-dashboard';
    } else if (key === 'gym-admin' || key === 'gym-terminal' || key === 'fitness-admin' || key === 'admin') {
      target = 'gym-admin';
    } else if (key === 'sports-receptionist' || key === 'sports-reception') {
      target = 'sports-receptionist';
    } else if (key === 'receptionist' || key === 'reception' || key === 'receptionist-dashboard') {
      const isSportsReceptionist =
        (currentUser?.role || '').toLowerCase() === 'receptionist' &&
        (currentUser?.adminDomain === 'sports' ||
         currentUser?.assignedService === 'sports' ||
         currentUser?.department === 'sports' ||
         currentUser?.email?.toLowerCase() === 'preethi@gmail.com' ||
         currentUser?.email?.toLowerCase() === 'abhissid4@gmail.com' ||
         currentUser?.email?.toLowerCase() === 'priya.nair@pams.in');
      target = isSportsReceptionist ? 'sports-receptionist' : 'receptionist-dashboard';
    } else if (key === 'sports-trainer' || key === 'sports-coach') {
      target = isTrainerRole(currentUser?.role) && !isSportsTrainerAccount(currentUser)
        ? 'trainer-dashboard'
        : 'sports-trainer';
    } else if (key === 'trainer' || key === 'coach' || key === 'trainer-dashboard') {
      target = isSportsTrainerAccount(currentUser) ? 'sports-trainer' : 'trainer-dashboard';
    } else if (key === 'customer' || key === 'athlete' || key === 'member' || key === 'customer-dashboard') {
      target = 'customer-dashboard';
    }
    navigateToView(target);
  };

  const handleOpenSuperAdmin = (serviceKey = null, subModule = null) => {
    let saved = 'sports';
    try {
      saved = localStorage.getItem('pams_superadmin_active_category') || 'sports';
    } catch (e) {}
    const finalServiceKey = serviceKey || saved;
    setAdminInitialNav({ serviceKey: finalServiceKey, subModule });
    navigateToView('superadmin-dashboard');
  };

  const handleBookItem = (item) => {
    const token = localStorage.getItem('titan_token') || localStorage.getItem('pams_token');
    if (!currentUser || (!token && !currentUser._id && !currentUser.id && !currentUser.email)) {
      handleOpenAuth('login', item);
      return;
    }
    setSelectedBookingService(item);
    setIsBookingPreConfirmed(false);
    navigateToView('booking-page');
  };

  const handleOpenBookingMembership = (category = 'gym', tier = 'Standard', cycle = 'monthly') => {
    setActiveTab(category === 'sports' ? 'sports' : 'fitness');
    setSelectedBookingService({
      bookingType: 'membership',
      category: category,
      title: `PAMS ${tier} Membership Plan`,
      membershipTier: tier,
      membershipCycle: cycle,
      activity: `PAMS Membership: ${tier}`,
    });
    setIsBookingPreConfirmed(false);
    navigateToView('booking-page');
  };

  const handleMembershipPurchased = (bookingData) => {
    const userToUpdate = currentUser || JSON.parse(localStorage.getItem('pams_current_user') || localStorage.getItem('titan_user') || '{}');
    if (userToUpdate && Object.keys(userToUpdate).length > 0) {
      const planTier = (bookingData?.tier || bookingData?.membershipTier || 'ELITE').toUpperCase();
      const months = Number(bookingData?.months) || (bookingData?.membershipCycle === 'yearly' ? 12 : bookingData?.membershipCycle === 'halfYearly' ? 6 : bookingData?.membershipCycle === 'quarterly' ? 3 : 12);
      const cycle = months === 12 ? 'yearly' : months === 6 ? 'halfYearly' : months === 3 ? 'quarterly' : 'monthly';
      const expDate = new Date();
      expDate.setMonth(expDate.getMonth() + months);
      const expDateStr = expDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      const startDateStr = bookingData?.startDate || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      const priceNum = Number(bookingData?.price || bookingData?.amount) || 10999;
      const planTitle = bookingData?.title || `PAMS Pass ${planTier} (${months} Months)`;

      const updatedUser = {
        ...userToUpdate,
        hasActiveMembership: true,
        membershipStatus: 'Active',
        membershipPlan: planTitle,
        membershipStartDate: new Date().toISOString().split('T')[0],
        membershipExpiry: expDate.toISOString().split('T')[0],
        amountPaid: priceNum,
        paymentMethod: 'Online / Razorpay',
        membership: {
          status: 'Active',
          plan: planTitle,
          tier: planTier,
          cycle: cycle,
          months: months,
          amount: priceNum,
          passId: bookingData?.paymentId || bookingData?.orderId || bookingData?.bookingId || 'PAMS-' + Math.floor(100000 + Math.random() * 900000),
          startDate: startDateStr,
          validTill: expDateStr,
        },
      };
      setCurrentUser(updatedUser);
      if (setAuthUser) setAuthUser(updatedUser);
      try {
        localStorage.setItem('pams_current_user', JSON.stringify(updatedUser));
        localStorage.setItem('titan_user', JSON.stringify(updatedUser));

        if (bookingData?.category === 'sports' || (bookingData?.activity || '').toLowerCase().includes('sport') || (bookingData?.title || '').toLowerCase().includes('sport')) {
          const sportsMembers = JSON.parse(localStorage.getItem('pams_sports_members') || '[]');
          const newRec = {
            id: bookingData.bookingId || `ATH-${Date.now()}`,
            name: updatedUser.name || 'Member',
            email: updatedUser.email || '--',
            phone: updatedUser.phone || '--',
            primarySport: bookingData.sport || 'Sports Arena',
            plan: planTitle,
            membershipType: 'Membership Pass',
            rfidTag: `RFID-SPT-${String(bookingData.bookingId || Date.now()).slice(-4).toUpperCase()}`,
            amount: priceNum,
            date: new Date().toISOString().split('T')[0],
            status: 'Active',
          };
          localStorage.setItem('pams_sports_members', JSON.stringify([newRec, ...sportsMembers.filter(m => m.email !== newRec.email)]));
          window.dispatchEvent(new Event('pams:sports_data_updated'));
        }
      } catch (e) {}
    }
  };

  // Called from BookingPage when user proceeds to login/signup
  const handleProceedToAuth = (bookingDetails) => {
    handleOpenAuth('login', bookingDetails);
  };

  // Called when user successfully logs in or signs up
  const handleAuthSuccess = (userData) => {
    setCurrentUser(userData);
    if (setAuthUser) setAuthUser(userData);
    refreshSocketAuth(userData?.token || null);
    if (userData) {
      try {
        localStorage.setItem('pams_current_user', JSON.stringify(userData));
        localStorage.setItem('titan_user', JSON.stringify(userData));
      } catch (e) {
        console.warn('Storage sync warning:', e);
      }
    }

    let targetView = 'home';
    const role = (userData?.role || '').toLowerCase();
    const service = (userData?.assignedService || userData?.adminDomain || userData?.department || '').toLowerCase();
    const isSports = service.includes('sport') || service === 'badminton' || service === 'cricket' || service === 'football' || service === 'swimming';

    let isSportsAdmin = role === 'sports-admin' || (role === 'admin' && isSports);
    if (role === 'admin' && !isSports && userData?.email) {
      try {
        const sportsList = JSON.parse(localStorage.getItem('pams_sports_admin_users') || '[]');
        if (sportsList.some((u) => u.email?.toLowerCase().trim() === userData.email.toLowerCase().trim())) {
          isSportsAdmin = true;
          userData.assignedService = 'sports';
          userData.adminDomain = 'sports';
        }
      } catch (e) {}
    }

    const isFromSports =
      userData?.origin === 'sports' ||
      userData?.pendingBooking?.category === 'sports' ||
      userData?.pendingBooking?.origin === 'sports' ||
      authSourceDomain === 'sports' ||
      isSports;

    if (role === 'superadmin' || role === 'super_admin') {
      targetView = 'superadmin-dashboard';
    } else if (isSportsAdmin || (role === 'admin' && isFromSports)) {
      targetView = 'sports-admin';
    } else if (role === 'admin') {
      targetView = 'gym-admin';
    } else if (role === 'receptionist') {
      const isSportsReceptionist =
        isSports ||
        isFromSports ||
        userData?.adminDomain === 'sports' ||
        userData?.assignedService === 'sports' ||
        userData?.department === 'sports' ||
        userData?.email?.toLowerCase() === 'preethi@gmail.com' ||
        userData?.email?.toLowerCase() === 'abhissid4@gmail.com' ||
        userData?.email?.toLowerCase() === 'priya.nair@pams.in';
      targetView = isSportsReceptionist ? 'sports-receptionist' : 'receptionist-dashboard';
    } else if (isTrainerRole(role)) {
      targetView = isSportsTrainerAccount(userData) ? 'sports-trainer' : 'trainer-dashboard';
    } else if (pendingBooking && (pendingBooking.bookingType === 'transform' || pendingBooking.bookingType === 'pack')) {
      handleMembershipPurchased({
        membershipTier: pendingBooking.tier || (pendingBooking.bookingType === 'transform' ? 'TRANSFORM' : 'ELITE'),
        membershipCycle: pendingBooking.months === 12 ? 'yearly' : pendingBooking.months === 6 ? 'halfYearly' : 'quarterly',
        amount: pendingBooking.price || 8490,
      });
      targetView = 'customer-dashboard';
      setPendingBooking(null);
    } else if (userData?.pendingBooking || pendingBooking) {
      const activePending = userData?.pendingBooking || pendingBooking;
      if (activePending.origin === 'sports' && !activePending.activity && !activePending.title && !activePending.selectedSlot) {
        targetView = 'sports-customer-dashboard';
        setPendingBooking(null);
      } else if (activePending.bookingType === 'trainer') {
        const trn = selectedTrainer || {
          id: activePending.id || activePending.trainerId,
          name: activePending.trainerName,
          role: activePending.trainerRole || 'Strength & Conditioning Master',
          image: activePending.trainerImage,
          slots: [activePending.selectedSlot || '06:00 AM - 07:30 AM'],
        };
        setSelectedTrainer(trn);
        targetView = 'trainer-profile';
      } else {
        setSelectedBookingService({
          ...activePending,
          title: activePending.activity || activePending.title,
        });
        setIsBookingPreConfirmed(true);
        targetView = 'booking-page';
      }
    } else if (isFromSports) {
      targetView = 'sports-customer-dashboard';
    } else {
      // For all customers / athletes / members / regular logins: Go to LANDING PAGE ('home')
      targetView = 'home';
      setActiveTab('home');
    }

    navigateToView(targetView);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setPendingBooking(null);
    setIsBookingPreConfirmed(false);
    sessionManager.clearSession();
    refreshSocketAuth('');
    if (authLogout) authLogout();
    setAuthInitialMode('login');
    window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    navigateToView('home');
  };

  const handleTrainerProfile = (trainer) => {
    setSelectedTrainer(trainer);
    navigateToView('trainer-profile');
  };

  const handleOpenClassDetail = (classItemOrId) => {
    let cls = null;
    if (typeof classItemOrId === 'string') {
      const cleanId = classItemOrId.replace('group-', '');
      cls = ALL_GROUP_CLASSES.find((c) => c.id === cleanId) || ALL_GROUP_CLASSES[0];
    } else if (classItemOrId && classItemOrId.id) {
      const cleanId = classItemOrId.id.replace('group-', '');
      cls = ALL_GROUP_CLASSES.find((c) => c.id === cleanId) || classItemOrId;
    } else {
      cls = ALL_GROUP_CLASSES[0];
    }
    setSelectedGroupClass(cls);
    try {
      localStorage.setItem('pams_selected_group_class', JSON.stringify(cls));
    } catch (e) {}
    navigateToView('class-detail');
  };

  const handleOpenPackDetail = (packItemOrMonths) => {
    let pack = null;
    if (typeof packItemOrMonths === 'string') {
      pack = ALL_PACKS.find((p) => p.id === packItemOrMonths) || ALL_PACKS[0];
    } else if (packItemOrMonths && packItemOrMonths.id) {
      pack = ALL_PACKS.find((p) => p.id === packItemOrMonths.id) || 
             ALL_PACKS.find((p) => (p.tier || '').toUpperCase() === (packItemOrMonths.tier || '').toUpperCase() && p.months === packItemOrMonths.months) || 
             ALL_PACKS[0];
    } else if (packItemOrMonths && packItemOrMonths.months) {
      const tier = (packItemOrMonths.tier || 'ELITE').toUpperCase();
      pack = ALL_PACKS.find((p) => (p.tier || '').toUpperCase() === tier && p.months === packItemOrMonths.months) || ALL_PACKS[0];
    } else {
      pack = ALL_PACKS[0];
    }
    setSelectedPack(pack);
    try {
      localStorage.setItem('pams_selected_pack', JSON.stringify(pack));
    } catch (e) {}
    navigateToView('pack-detail');
  };

  const handleOpenPassPricing = () => {
    if (currentView !== 'home') {
      navigateToView('home');
      setTimeout(() => {
        const pricingSection = document.getElementById('pass-pricing');
        if (pricingSection) {
          pricingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      const pricingSection = document.getElementById('pass-pricing');
      if (pricingSection) {
        pricingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleOpenProPricing = () => {
    navigateToView('pams-pro');
  };

  const handleOpenProPage = () => {
    navigateToView('pams-pro');
  };

  const handleOpenTransformPage = () => {
    navigateToView('pams-transform');
  };

  const handleOpenSportsPage = (mode = 'overview') => {
    setSportsSectionMode(typeof mode === 'string' ? mode : 'overview');
    navigateToView('pams-sports');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenArenaDetail = (arena) => {
    setSelectedSportsArena(arena);
    try {
      localStorage.setItem('pams_selected_sports_arena', JSON.stringify(arena));
    } catch (e) {}
    navigateToView('sport-detail');
  };

  const handleBackToSports = () => {
    navigateToView('pams-sports');
    setTimeout(() => {
      const arenaSection = document.getElementById('sports-arenas-grid');
      if (arenaSection) {
        arenaSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleOpenTransformBooking = (plan) => {
    setSelectedTransformPlan(plan);
    try {
      localStorage.setItem('pams_selected_transform_plan', JSON.stringify(plan));
    } catch (e) {}
    navigateToView('transform-booking');
  };

  const handleBackFromPackDetail = () => {
    if (selectedPack && (selectedPack.tier || '').toUpperCase() === 'PRO') {
      navigateToView('pams-pro');
      setTimeout(() => {
        const pricingSection = document.getElementById('pro-pricing');
        if (pricingSection) {
          pricingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      navigateToView('home');
      setActiveTab('pass-pricing');
      setTimeout(() => {
        const pricingSection = document.getElementById('pass-pricing');
        if (pricingSection) {
          pricingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  };

  const handleBackFromClassDetail = () => {
    navigateToView('home');
    setActiveTab('group-classes');
    setTimeout(() => {
      const groupSection = document.getElementById('group-classes');
      if (groupSection) {
        groupSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleBackToTrainers = () => {
    navigateToView('home');
    setActiveTab('trainers');
    setTimeout(() => {
      const trainersSection = document.getElementById('trainers');
      if (trainersSection) {
        trainersSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleBackToHome = () => {
    setPendingBooking(null);
    setActiveTab('home');
    navigateToView('home');
  };

  const handleNavClick = (sectionId) => {
    setActiveTab(sectionId);

    if (sectionId === 'pams-pro' || sectionId === 'pro') {
      handleOpenProPage();
      return;
    }
    if (sectionId === 'pams-transform' || sectionId === 'transform') {
      handleOpenTransformPage();
      return;
    }
    if (sectionId === 'pams-sports' || sectionId === 'sports') {
      handleOpenSportsPage();
      return;
    }
    if (sectionId === 'fitness' || sectionId === 'home') {
      navigateToView('home');
      setActiveTab('fitness');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (currentView !== 'home') {
      navigateToView('home');
      setTimeout(() => {
        performScroll(sectionId);
      }, 100);
    } else {
      performScroll(sectionId);
    }
  };

  const performScroll = (sectionId) => {
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const targetId =
      sectionId === 'pams-elite' || sectionId === 'elite' || sectionId === 'membership'
        ? 'pass-pricing'
        : sectionId === 'fitness' || sectionId === 'programs'
        ? 'group-classes'
        : sectionId;

    const el = document.getElementById(targetId) || document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const showPublicNav =
    currentView !== 'auth-page' &&
    currentView !== 'superadmin-dashboard' &&
    currentView !== 'fitness-dashboard' &&
    currentView !== 'landing-dashboard' &&
    currentView !== 'sports-dashboard' &&
    currentView !== 'gym-admin' &&
    currentView !== 'sports-admin' &&
    currentView !== 'receptionist-dashboard' &&
    currentView !== 'sports-receptionist' &&
    currentView !== 'sports-trainer' &&
    currentView !== 'trainer-dashboard' &&
    currentView !== 'customer-dashboard' &&
    currentView !== 'sports-customer-dashboard';

  const showMobileBottomBar =
    showPublicNav ||
    currentView === 'customer-dashboard' ||
    currentView === 'sports-customer-dashboard';

  return (
    <div className={`app-root ${showMobileBottomBar ? 'has-mobile-bottom-bar' : ''}`}>
      {/* Top Main Navbar & Connected Secondary Navbar */}
      {showPublicNav && (
          <Navbar
            currentView={currentView}
            activeTab={
              currentView === 'pams-sports' ||
              currentView === 'sports-profile' ||
              (currentView === 'booking-page' && selectedBookingService?.category === 'sports')
                ? 'sports'
                : activeTab
            }
            setActiveTab={handleNavClick}
            onOpenJoin={handleOpenJoin}
            onOpenLogin={(opts) => {
              const isSports = currentView === 'pams-sports' || opts?.category === 'sports' || opts?.origin === 'sports';
              handleOpenAuth('login', isSports ? { category: 'sports', origin: 'sports' } : null);
            }}
            onOpenSuperAdmin={handleOpenSuperAdmin}
            onOpenDashboard={handleOpenDashboard}
            onBookMembership={() => handleOpenBookingMembership('gym', 'Pro')}
            onOpenProPage={handleOpenProPage}
            onOpenTransformPage={handleOpenTransformPage}
            onOpenSportsPage={handleOpenSportsPage}
            onOpenSportsHelp={() => setSportsHelpOpen(true)}
            sportsSectionMode={sportsSectionMode}
            currentUser={currentUser}
            onLogout={handleLogout}
          />
        )}

      {/* Main Page Content Router */}
      {currentView === 'sports-admin' ? (
        <main>
          <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
            <SportsAdminDashboard
            user={currentUser}
            onLogout={handleLogout}
            onBackToHome={handleBackToHome}
            onSwitchDashboard={handleSwitchDashboard}
            onOpenSportsPage={handleOpenSportsPage}
            onOpenFitnessPage={() => {
              navigateToView('home');
              setTimeout(() => {
                const el = document.getElementById('group-classes') || document.getElementById('fitness') || document.getElementById('pass-pricing');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
          />
          </ProtectedRoute>
        </main>
      ) : currentView === 'gym-admin' ? (
        <main>
          <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
            <GymAdminDashboard
            user={currentUser}
            onLogout={handleLogout}
            onBackToHome={handleBackToHome}
            onSwitchDashboard={handleSwitchDashboard}
            onOpenSportsPage={handleOpenSportsPage}
            onOpenFitnessPage={() => {
              navigateToView('home');
              setTimeout(() => {
                const el = document.getElementById('group-classes') || document.getElementById('fitness') || document.getElementById('pass-pricing');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
          />
          </ProtectedRoute>
        </main>
      ) : currentView === 'sports-receptionist' ? (
        <main>
          <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'RECEPTIONIST']}>
            <SportsReceptionistDashboard
              user={currentUser}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        </main>
      ) : currentView === 'receptionist-dashboard' ? (
        <main>
          <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'RECEPTIONIST']}>
            <ReceptionistDashboard
            user={currentUser}
            onLogout={handleLogout}
          />
          </ProtectedRoute>
        </main>
      ) : (currentView === 'sports-trainer' && (!isTrainerRole(currentUser?.role) || isSportsTrainerAccount(currentUser))) ||
          (currentView === 'trainer-dashboard' && isSportsTrainerAccount(currentUser)) ? (
        <main>
          <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'TRAINER']}>
            <SportsTrainerDashboard
              user={currentUser}
              onLogout={handleLogout}
              onBackToHome={handleBackToHome}
            />
          </ProtectedRoute>
        </main>
      ) : currentView === 'trainer-dashboard' || currentView === 'sports-trainer' ? (
        <main>
          <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'TRAINER']}>
            <TrainerDashboard
            user={currentUser}
            onLogout={handleLogout}
          />
          </ProtectedRoute>
        </main>
      ) : currentView === 'customer-dashboard' ? (
        <main>
          <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN', 'SUPER_ADMIN']}>
            <CustomerDashboard
              dashboardMode="fitness"
              user={currentUser}
              onLogout={handleLogout}
              onBackToHome={handleBackToHome}
              onOpenSportsPage={handleOpenSportsPage}
              onOpenArenaDetail={handleOpenArenaDetail}
              onOpenBookingMembership={(category, tier) => handleOpenBookingMembership(category || 'gym', tier || 'Pro')}
              initialTab={customerInitialNav.tab}
              initialSubTab={customerInitialNav.sub}
            />
          </ProtectedRoute>
        </main>
      ) : currentView === 'sports-profile' ? (
        <main>
          <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN', 'SUPER_ADMIN']}>
            <SportsProfilePage
              user={currentUser}
              initialSubTab={customerInitialNav.tab || 'my-games'}
              onBackToSports={handleOpenSportsPage}
              onOpenFullDashboard={() => navigateToView('sports-customer-dashboard')}
              onUpdateUser={(updated) => setCurrentUser(updated)}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        </main>
      ) : currentView === 'sports-customer-dashboard' ? (
        <main>
          <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN', 'SUPER_ADMIN']}>
            <CustomerDashboard
              dashboardMode="sports"
              user={currentUser}
              onLogout={handleLogout}
              onBackToHome={handleOpenSportsPage}
              onOpenSportsPage={handleOpenSportsPage}
              onOpenArenaDetail={handleOpenArenaDetail}
              onOpenBookingMembership={(category, tier) => handleOpenBookingMembership(category || 'sports', tier || 'Pro')}
              initialTab={customerInitialNav.tab}
              initialSubTab={customerInitialNav.sub}
            />
          </ProtectedRoute>
        </main>
      ) : currentView === 'fitness-dashboard' ? (
        <main>
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
            <FitnessDashboard
              currentUser={currentUser}
              onBackToHome={handleBackToHome}
              onLogout={handleLogout}
              onSwitchDashboard={handleSwitchDashboard}
              initialDiscipline={adminInitialNav.subModule || 'gym'}
            />
          </ProtectedRoute>
        </main>
      ) : currentView === 'landing-dashboard' ? (
        <main>
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
            <LandingDashboard
              currentUser={currentUser}
              onBackToHome={handleBackToHome}
              onLogout={handleLogout}
              onSwitchDashboard={handleSwitchDashboard}
              initialTab={adminInitialNav.subModule || 'landing'}
            />
          </ProtectedRoute>
        </main>
      ) : currentView === 'sports-dashboard' ? (
        <main>
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
            <SportsDashboard
              currentUser={currentUser}
              onBackToHome={handleBackToHome}
              onLogout={handleLogout}
              onSwitchDashboard={handleSwitchDashboard}
              initialTab={adminInitialNav.subModule || 'bookings'}
            />
          </ProtectedRoute>
        </main>
      ) : currentView === 'superadmin-dashboard' ? (
        <main>
          <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <SuperAdminDashboard
            currentUser={currentUser}
            onBackToHome={handleBackToHome}
            onLogout={handleLogout}
            onSwitchDashboard={handleSwitchDashboard}
            onOpenSportsPage={handleOpenSportsPage}
            onOpenFitnessPage={() => {
              navigateToView('home');
              setTimeout(() => {
                const el = document.getElementById('group-classes') || document.getElementById('fitness') || document.getElementById('pass-pricing');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
            initialServiceKey={adminInitialNav.serviceKey}
            initialSubModule={adminInitialNav.subModule}
          />
          </ProtectedRoute>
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
            currentUser={currentUser}
            onBackToTrainers={handleBackToTrainers}
            onProceedToLogin={(bookingData) => {
              setPendingBooking({
                bookingType: 'trainer',
                id: bookingData.trainerId,
                trainerId: bookingData.trainerId,
                trainerName: bookingData.trainerName,
                trainerRole: bookingData.trainerRole,
                trainerImage: bookingData.trainerImage,
                selectedSlot: bookingData.selectedSlot,
                trainingGoal: bookingData.trainingGoal,
                name: bookingData.name,
                phone: bookingData.phone,
                activity: `1-on-1 Coaching: ${bookingData.trainerName}`,
                title: `Coaching Session with ${bookingData.trainerName}`,
                pricePerHour: 999,
                price: 999,
                amount: 999,
              });
              handleOpenAuth('login', {
                bookingType: 'trainer',
                trainerId: selectedTrainer?.id,
                trainerName: bookingData.trainerName,
                phone: bookingData.phone,
                activity: `1-on-1 Coaching: ${bookingData.trainerName}`,
                title: `Coaching Session with ${bookingData.trainerName}`,
                pricePerHour: 999,
                price: 999,
                amount: 999,
              });
            }}
            onBookingSuccess={(booking) => {
              try {
                const userStr = localStorage.getItem('titan_user') || localStorage.getItem('pams_user');
                if (userStr) {
                  const usr = JSON.parse(userStr);
                  usr.bookings = [booking, ...(usr.bookings || [])];
                  usr.assignedTrainer = booking.trainerAssigned;
                  localStorage.setItem('titan_user', JSON.stringify(usr));
                }
              } catch (e) {}
            }}
          />
        </main>
      ) : currentView === 'class-detail' ? (
        <main>
          <ClassDetailPage
            classData={selectedGroupClass}
            currentUser={currentUser}
            onBackToHome={handleBackFromClassDetail}
            onRequireLogin={(item) => handleOpenAuth('login', item)}
            onBookClass={(item) => {
              if (!currentUser) {
                handleOpenAuth('login', {
                  bookingType: 'class',
                  id: item.id,
                  title: item.title,
                  activity: item.activity,
                  selectedSlot: item.selectedSlot,
                  selectedDay: item.selectedDay,
                  date: item.date,
                  price: item.pricePerHour || 499,
                  amount: item.pricePerHour || 499,
                });
              } else {
                handleBookItem(item);
              }
            }}
            onSelectOtherClass={(cls) => {
              setSelectedGroupClass(cls);
              try {
                localStorage.setItem('pams_selected_group_class', JSON.stringify(cls));
              } catch (e) {}
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            authenticatedUser={currentUser}
          />
        </main>
      ) : currentView === 'pack-detail' ? (
        <main>
          <PackDetailPage
            packData={selectedPack}
            onBackToHome={handleBackFromPackDetail}
            onSelectOtherPack={(pack) => {
              setSelectedPack(pack);
              try {
                localStorage.setItem('pams_selected_pack', JSON.stringify(pack));
              } catch (e) {}
            }}
            onProceedToLogin={(pack) => {
              handleOpenAuth('login', {
                bookingType: 'pack',
                packId: pack.id,
                title: pack.title,
                price: parseInt((pack.discountedPrice || '17850').replace(/,/g, ''), 10),
                tier: pack.tier || 'ELITE',
                months: pack.months || 12,
                activity: pack.title,
              });
            }}
            onProceedToCheckout={(orderData) => {
              handleMembershipPurchased(orderData);
              navigateToView('customer-dashboard');
            }}
            authenticatedUser={currentUser}
          />
        </main>
      ) : currentView === 'pams-pro' ? (
        <main>
          <PamsProPage
            onBackToHome={handleBackToHome}
            onSelectPlan={(plan) => handleOpenPackDetail(plan)}
            onBuyNow={(plan) => handleOpenPackDetail(plan)}
            onSelectTrainer={handleTrainerProfile}
          />
        </main>
      ) : currentView === 'pams-sports' ? (
        <main>
          <PamsSportsPage
            sectionMode={sportsSectionMode}
            currentUser={currentUser}
            onBackToHome={handleBackToHome}
            onOpenLogin={(bookingData) => handleOpenAuth('login', bookingData)}
            onSelectArena={handleOpenArenaDetail}
            onBookCourtSlot={(courtData) => {
              handleOpenArenaDetail(courtData);
            }}
            onBuySportsPass={(plan) => {
              const passData = {
                bookingType: 'membership',
                category: 'sports',
                title: plan.title,
                price: parseInt(plan.totalPrice.replace(/,/g, ''), 10),
                amount: parseInt(plan.totalPrice.replace(/,/g, ''), 10),
                months: plan.months,
                membershipTier: 'Sports Pass',
                membershipCycle: plan.months === 12 ? 'yearly' : plan.months === 6 ? 'halfYearly' : 'quarterly',
                activity: `PAMS Sports Membership: ${plan.title}`,
              };
              if (!currentUser) {
                handleOpenAuth('login', passData);
              } else {
                handleBookItem(passData);
              }
            }}
          />
        </main>
      ) : currentView === 'sport-detail' ? (
        <main>
          <SportDetailPage
            arenaData={selectedSportsArena}
            allArenas={allSportsArenas}
            onBackToSports={handleBackToSports}
            onSelectOtherArena={(arena) => {
              setSelectedSportsArena(arena);
              try {
                localStorage.setItem('pams_selected_sports_arena', JSON.stringify(arena));
              } catch (e) {}
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onProceedToLogin={(bookingData) => {
              handleOpenAuth('login', bookingData);
            }}
            onBookingSuccess={(orderData) => {
              handleMembershipPurchased(orderData);
              navigateToView('sports-customer-dashboard');
            }}
            authenticatedUser={currentUser}
          />
        </main>
      ) : currentView === 'pams-transform' ? (
        <main>
          <PamsTransformPage
            onBackToHome={handleBackToHome}
            onBookConsultation={handleOpenTransformBooking}
          />
        </main>
      ) : currentView === 'transform-booking' ? (
        <main>
          <TransformBookingPage
            initialPlan={selectedTransformPlan}
            onBackToTransform={handleOpenTransformPage}
            onProceedToLogin={(plan, bookingMeta) => {
              handleOpenAuth('login', {
                bookingType: 'transform',
                planId: plan.id,
                title: plan.title,
                price: parseInt((plan.discountedPrice || '8490').replace(/,/g, ''), 10),
                tier: 'TRANSFORM',
                months: plan.months || 3,
                mode: bookingMeta?.mode || 'online',
                date: bookingMeta?.date || 'Tomorrow',
                slot: bookingMeta?.slot || '10:30 AM',
                goal: bookingMeta?.goal,
                activity: `PAMS Transform (${plan.title})`,
              });
            }}
            onProceedToCheckout={(orderData) => {
              handleMembershipPurchased(orderData);
              navigateToView('customer-dashboard');
            }}
            authenticatedUser={currentUser}
          />
        </main>
      ) : currentView === 'auth-page' ? (
        <main className="auth-page-main">
          <AuthPage
            initialMode={authInitialMode}
            pendingBooking={pendingBooking}
            currentView={currentView}
            sourceDomain={authSourceDomain}
            onBack={() => {
              if (authSourceDomain === 'sports') {
                handleOpenSportsPage();
              } else {
                handleBackToHome();
              }
            }}
            onClose={() => {
              if (authSourceDomain === 'sports') {
                handleOpenSportsPage();
              } else {
                handleBackToHome();
              }
            }}
            onAuthSuccess={handleAuthSuccess}
          />
        </main>
      ) : (
        /* ============================================================
           HOMEPAGE FLOW (14-Step Flow requested by user)
           ============================================================ */
        <main>
          {/* 3. Hero Section */}
          <div id="home">
            <Hero
              onOpenJoin={handleOpenPassPricing}
              onScrollToPricing={handleOpenPassPricing}
              onExplorePrograms={() => handleNavClick('programs')}
            />
          </div>

          {/* 3b. Second Section: PAMS 5-Card Feature Bento Grid */}
          <PamsFeatureBento
            onNavigateFitness={handleNavClick}
            onNavigateGyms={handleOpenProPage}
            onOpenClassDetail={handleOpenClassDetail}
          />

          {/* 3c. Third Section: Trainer-led group classes (Exact Reference Carousel) */}
          <div id="group-classes">
            <PamsGroupClassesSection
              onOpenClassDetail={handleOpenClassDetail}
              onBookClass={handleBookItem}
              onExploreClass={handleOpenClassDetail}
            />
          </div>

          {/* 3d. Fourth Section: Trainers Lineup */}
          <div id="trainers">
            <PamsTrainersLineupSection
              onSelectTrainer={handleTrainerProfile}
            />
          </div>

          {/* 3e. Fifth Section: Pass Duration & Pricing Section (PAMS 12 / 6 / 3 Months Plans) */}
          <div id="pass-pricing">
            <PamsPassPricingSection
              onBuyNow={(plan) => handleOpenPackDetail(plan)}
              onSelectPlan={(plan) => handleOpenPackDetail(plan)}
            />
          </div>

          {/* 3f. Sixth Section: Frequently Asked Questions (FAQs) */}
          <div id="faqs">
            <FAQSection
              onExplorePass={handleOpenPassPricing}
            />
          </div>
        </main>
      )}

      {/* 14. Footer */}
      {currentView !== 'auth-page' &&
        currentView !== 'superadmin-dashboard' &&
        currentView !== 'fitness-dashboard' &&
        currentView !== 'landing-dashboard' &&
        currentView !== 'sports-dashboard' &&
        currentView !== 'gym-admin' &&
        currentView !== 'sports-admin' &&
        currentView !== 'receptionist-dashboard' &&
        currentView !== 'sports-receptionist' &&
        currentView !== 'sports-trainer' &&
        currentView !== 'trainer-dashboard' &&
        currentView !== 'customer-dashboard' &&
        currentView !== 'sports-customer-dashboard' &&
        currentView !== 'sports-profile' && (
          <Footer
            onNavigate={handleNavClick}
            theme={
              currentView === 'pams-sports' ||
              currentView === 'sport-detail' ||
              activeTab === 'sports' ||
              (currentView === 'booking-page' && selectedBookingService?.category === 'sports')
                ? 'sports'
                : 'default'
            }
          />
        )}

      {/* Interactive Reservation / Join Modal */}
      <BookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={modalProgramData}
      />

      {/* Mobile Bottom Navigation Bar */}
      {showMobileBottomBar && (
        <MobileBottomBar
          currentView={currentView}
          activeTab={
            currentView === 'pams-sports' ||
            currentView === 'sports-profile' ||
            (currentView === 'booking-page' && selectedBookingService?.category === 'sports')
              ? 'sports'
              : activeTab
          }
          sportsSectionMode={sportsSectionMode}
          isSportsAuth={currentView === 'auth-page' && authSourceDomain === 'sports'}
          currentUser={currentUser}
          onNavigate={handleNavClick}
          onOpenClassPage={() => handleOpenClassDetail()}
          onOpenProPage={handleOpenProPage}
          onOpenBookingPage={() => {
            setActiveTab('fitness');
            setSelectedBookingService({ category: 'gym', bookingType: 'day' });
            setIsBookingPreConfirmed(false);
            navigateToView('booking-page');
          }}
          onOpenSportsPage={handleOpenSportsPage}
          onOpenSportsBooking={() => {
            setActiveTab('sports');
            setSelectedBookingService({ category: 'sports', bookingType: 'day' });
            setIsBookingPreConfirmed(false);
            navigateToView('booking-page');
          }}
          onOpenLogin={(opts) => {
            const isSports = currentView === 'pams-sports' || opts?.category === 'sports' || opts?.origin === 'sports';
            handleOpenAuth('login', isSports ? { category: 'sports', origin: 'sports' } : null);
          }}
          onOpenSuperAdmin={handleOpenSuperAdmin}
          onOpenDashboard={handleOpenDashboard}
        />
      )}

      {/* Sports Floating "Need help?" Support Widget (Image 3) */}
      {sportsHelpOpen && (
        <div className="fixed bottom-20 sm:bottom-5 right-4 sm:right-5 z-50 w-80 sm:w-[340px] bg-white rounded-xl border border-[#00B562] shadow-2xl overflow-hidden font-sans animate-fadeIn">
          <div className="bg-[#00B562] text-white px-4 py-3 flex items-center justify-between">
            <span className="font-bold text-sm tracking-tight">Need help?</span>
            <button
              type="button"
              onClick={() => setSportsHelpOpen(false)}
              className="text-white hover:bg-white/20 w-7 h-7 rounded-md flex items-center justify-center font-bold text-lg leading-none cursor-pointer"
              aria-label="Minimize Help Widget"
            >
              −
            </button>
          </div>
          <form onSubmit={handleSubmitSportsHelp} className="p-4 bg-[#F5FBF7] space-y-3 text-xs">
            {sportsHelpToast && (
              <div className="px-3 py-2 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-center">
                {sportsHelpToast}
              </div>
            )}
            <input
              type="text"
              readOnly
              value={currentUser?.name || 'Athlete'}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-900 font-semibold outline-none"
            />
            <input
              type="text"
              readOnly
              value={currentUser?.phone && currentUser.phone !== 'N/A' ? currentUser.phone : 'Not provided'}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-900 font-semibold outline-none"
            />
            <input
              type="email"
              readOnly
              value={currentUser?.email || 'athlete@pams.in'}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-900 font-semibold outline-none"
            />
            <textarea
              rows={3}
              required
              placeholder="Query*"
              value={sportsHelpQuery}
              onChange={(e) => setSportsHelpQuery(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-900 outline-none focus:border-[#00B562] resize-none"
            />
            <button
              type="submit"
              disabled={sportsHelpSubmitting}
              className="w-full py-2.5 rounded-lg bg-[#00B562] hover:bg-[#009952] text-white font-bold text-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              {sportsHelpSubmitting ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
