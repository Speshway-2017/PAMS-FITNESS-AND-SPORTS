import React, { useState, useEffect } from 'react';
import {
  fetchAdminUsers,
  createAdminUser,
  resendAdminUserCredentials,
  updateAdminUser,
  deleteAdminUser,
  fetchAdminServices,
  createAdminService,
  updateAdminService,
  deleteAdminService,
} from '../services/api';
import DisciplineServiceManager from '../components/DisciplineServiceManager';
import SportsSuperAdminDashboard from '../components/sports/SportsSuperAdminDashboard';
import api from '../lib/api';
import './SuperAdminDashboard.css';
import '../components/StaffMemberProfilePage.css';

// ============================================================================
// VECTOR ICONS & EMBLEMS (FITNESS & SPORTS CATEGORIES)
// ============================================================================
export const VECTOR_ICONS = [
  { id: 'zumba', label: 'Zumba & Dance Studio', category: 'fitness' },
  { id: 'cardio', label: 'Cardio & HIIT Zone', category: 'fitness' },
  { id: 'crossfit', label: 'CrossFit & Functional Arena', category: 'fitness' },
  { id: 'yoga', label: 'Yoga Sanctuary', category: 'fitness' },
  { id: 'badminton', label: 'Badminton Courts', category: 'sports' },
  { id: 'cricket', label: 'Cricket Turf Box', category: 'sports' },
  { id: 'football', label: 'Football Turf', category: 'sports' },
  { id: 'swimming', label: 'Swimming Complex', category: 'sports' },
  { id: 'basketball', label: 'Basketball Arena', category: 'sports' },
  { id: 'sports', label: 'Sports Academy', category: 'sports' },
];

export const SUB_SERVICE_PRESETS = {
  zumba: {
    name: 'Zumba Fitness Studio',
    tagline: 'High-Energy Latin Cardio, Dance Workouts & Toning',
    timings: '07:00 AM – 09:00 PM',
    capacity: 35,
    dayPassPrice: 349,
    monthlyPrice: 2199,
  },
  cardio: {
    name: 'Cardio & HIIT Zone',
    tagline: 'Treadmill Sprints, Rowers, Assault Bikes & Metabolic Circuits',
    timings: '06:00 AM – 10:00 PM',
    capacity: 40,
    dayPassPrice: 249,
    monthlyPrice: 1999,
  },
  crossfit: {
    name: 'CrossFit & Functional Arena',
    tagline: 'Olympic Lifting, Kettlebells, Sled Pushes & Calisthenics',
    timings: '06:00 AM – 09:30 PM',
    capacity: 30,
    dayPassPrice: 399,
    monthlyPrice: 2999,
  },
  yoga: {
    name: 'Yoga & Mindfulness Sanctuary',
    tagline: 'Vinyasa Flow, Hatha Alignment, Flexibility & Pranayama',
    timings: '06:00 AM – 08:30 PM',
    capacity: 30,
    dayPassPrice: 299,
    monthlyPrice: 2299,
  },
  badminton: {
    name: 'Badminton Arena & Academy',
    tagline: 'Synthetic 6-Court Arena & Pro Coaching',
    timings: '05:30 AM – 11:00 PM',
    capacity: 48,
    dayPassPrice: 499,
    monthlyPrice: 3499,
  },
  cricket: {
    name: 'Cricket Box & Turf Arena',
    tagline: 'Floodlit Turf Pitch, Bowling Machines & Leagues',
    timings: '06:00 AM – 11:30 PM',
    capacity: 30,
    dayPassPrice: 499,
    monthlyPrice: 3999,
  },
  football: {
    name: 'Football Turf & Futsal Arena',
    tagline: 'FIFA Standard Astroturf & 5-A-Side Leagues',
    timings: '05:00 AM – 11:30 PM',
    capacity: 40,
    dayPassPrice: 499,
    monthlyPrice: 3499,
  },
  swimming: {
    name: 'Olympic Swimming Complex',
    tagline: 'Heated 50M Pool, Aquatic Drills & Swim Coaching',
    timings: '06:00 AM – 09:30 PM',
    capacity: 50,
    dayPassPrice: 399,
    monthlyPrice: 2999,
  },
  basketball: {
    name: 'Indoor Basketball Arena',
    tagline: 'Hardwood Maple Court & Breakaway Pro Rims',
    timings: '06:00 AM – 10:00 PM',
    capacity: 25,
    dayPassPrice: 399,
    monthlyPrice: 2999,
  },
  sports: {
    name: 'Multi-Sport Training Academy',
    tagline: 'Comprehensive Athletic Conditioning & Coaching',
    timings: '06:00 AM – 10:00 PM',
    capacity: 40,
    dayPassPrice: 499,
    monthlyPrice: 3499,
  },
};

export const ServiceIcon = ({ name = 'dumbbell', size = 20, color = 'currentColor', className = '' }) => {
  const key = (name || '').toLowerCase();

  if (key === 'badminton') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="7" r="5" />
        <path d="M12 12v9" />
        <path d="M9 18h6" />
        <path d="m8 5 8 4" />
        <path d="m8 9 8-4" />
      </svg>
    );
  }

  if (key === 'cricket') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="m3 21 9-9" />
        <path d="m14 10 7-7" />
        <circle cx="18" cy="18" r="3" />
        <path d="m9 15 3 3" />
      </svg>
    );
  }

  if (key === 'football') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10" />
        <path d="m12 7 3.5 2.5-1.5 4.5h-4L8.5 9.5z" />
        <path d="M12 2v5" />
        <path d="m21.5 9-6 .5" />
        <path d="m18 20-4-3.5" />
        <path d="m6 20 4-3.5" />
        <path d="m2.5 9 6 .5" />
      </svg>
    );
  }

  if (key === 'swimming') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M2 18c1.5 1 3.5 1 5 0 1.5-1 3.5-1 5 0 1.5 1 3.5 1 5 0 1.5-1 3.5-1 5 0" />
        <path d="M2 22c1.5 1 3.5 1 5 0 1.5-1 3.5-1 5 0 1.5 1 3.5 1 5 0 1.5-1 3.5-1 5 0" />
        <circle cx="17" cy="5" r="2" />
        <path d="m7 12 5-3 4 2 3-3" />
        <path d="m7 12 3 3 5-1" />
      </svg>
    );
  }

  if (key === 'basketball') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        <path d="M2 12h20" />
      </svg>
    );
  }

  if (key === 'yoga' || key.includes('yoga') || key.includes('mindful')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="4" r="2" />
        <path d="M4 17c2-1 4-1 6-3l2-3 2 3c2 2 4 2 6 3" />
        <path d="M9 21h6" />
        <path d="M12 11v10" />
      </svg>
    );
  }

  if (key === 'zumba' || key.includes('zumba') || key.includes('dance')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="4" r="2.5" />
        <path d="m6 10 6 2 6-2" />
        <path d="M12 12v6l-4 4" />
        <path d="m12 18 4 4" />
        <path d="m4 15 3-2" />
        <path d="m20 15-3-2" />
      </svg>
    );
  }

  if (key === 'cardio' || key.includes('cardio') || key.includes('hiit') || key.includes('treadmill')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        <path d="M3.22 12H9.5l1.5-3 2 6 1.5-3h4.28" />
      </svg>
    );
  }

  if (key === 'crossfit' || key.includes('crossfit') || key.includes('functional') || key.includes('wod')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    );
  }

  if (key === 'sports' || key === '🏸' || key === 'arena' || key === 'trophy') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.45 1-1 1H7c-.55 0-1 .45-1 1v1c0 .55.45 1 1 1h10c.55 0 1-.45 1-1v-1c0-.55-.45-1-1-1h-2c-.55 0-1-.45-1-1v-2.34" />
        <path d="M18 4H6v7a6 6 0 0 0 12 0V4Z" />
      </svg>
    );
  }

  // Default: Dumbbell / Gym
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M6 5v14M18 5v14M2 9v6M22 9v6M6 12h12" />
      <circle cx="6" cy="12" r="1.5" fill={color} />
      <circle cx="18" cy="12" r="1.5" fill={color} />
    </svg>
  );
};

// Standard Initial Seeded Services for Fitness and Sports
const DEFAULT_INITIAL_SERVICES = [
  // GYM SUB-SERVICES
  {
    _id: 'default_zumba',
    name: 'ZUMBA FITNESS STUDIO',
    category: 'fitness',
    icon: 'zumba',
    tagline: 'HIGH-ENERGY LATIN CARDIO, DANCE WORKOUTS & TONING',
    description: 'High-intensity Latin dance choreography, cardio burnout, rhythmic toning, and full-body aerobic fitness.',
    timings: '07:00 AM – 09:00 PM',
    capacity: 35,
    dayPassPrice: 349,
    monthlyPrice: 2199,
    trainerName: 'Certified Zumba Specialist',
    status: 'active',
  },
  {
    _id: 'default_cardio',
    name: 'CARDIO & HIIT ZONE',
    category: 'fitness',
    icon: 'cardio',
    tagline: 'TREADMILL SPRINTS, ROWERS, ASSAULT BIKES & METABOLIC CIRCUITS',
    description: 'Commercial curve treadmills, Concept2 rowing ergometers, assault air bikes, and heart-rate zone conditioning.',
    timings: '06:00 AM – 10:00 PM',
    capacity: 40,
    dayPassPrice: 249,
    monthlyPrice: 1999,
    trainerName: 'Endurance Performance Coach',
    status: 'active',
  },
  {
    _id: 'default_crossfit',
    name: 'CROSSFIT & FUNCTIONAL ARENA',
    category: 'fitness',
    icon: 'crossfit',
    tagline: 'OLYMPIC LIFTING, KETTLEBELLS, SLED PUSHES & CALISTHENICS',
    description: 'Functional rig cage, gymnastics rings, medicine ball slams, plyometric boxes, kettlebell complexes, and daily WOD sessions.',
    timings: '06:00 AM – 09:30 PM',
    capacity: 30,
    dayPassPrice: 399,
    monthlyPrice: 2999,
    trainerName: 'Level-2 CrossFit Instructor',
    status: 'active',
  },
  {
    _id: 'default_yoga',
    name: 'YOGA & MINDFULNESS SANCTUARY',
    category: 'fitness',
    icon: 'yoga',
    tagline: 'VINYASA FLOW, HATHA ALIGNMENT, FLEXIBILITY & PRANAYAMA',
    description: 'Serene bamboo floor studio, restorative Yin yoga, Ashtanga flow, core balance, and guided mindfulness meditation.',
    timings: '06:00 AM – 08:30 PM',
    capacity: 30,
    dayPassPrice: 299,
    monthlyPrice: 2299,
    trainerName: 'Master Yoga Acharya',
    status: 'active',
  },

  // SPORTS ARENAS SERVICES
  {
    _id: 'default_badminton',
    name: 'BADMINTON ARENA & ACADEMY',
    category: 'sports',
    icon: 'badminton',
    tagline: 'SYNTHETIC 6-COURT ARENA & PRO COACHING',
    timings: '05:30 AM – 11:00 PM',
    capacity: 48,
    status: 'active',
  },
  {
    _id: 'default_cricket',
    name: 'CRICKET BOX & TURF ARENA',
    category: 'sports',
    icon: 'cricket',
    tagline: 'FLOODLIT TURF PITCH, BOWLING MACHINES & LEAGUES',
    timings: '06:00 AM – 11:30 PM',
    capacity: 30,
    status: 'active',
  },
  {
    _id: 'default_football',
    name: 'FOOTBALL TURF & FUTSAL ARENA',
    category: 'sports',
    icon: 'football',
    tagline: 'FIFA STANDARD ASTROTURF & 5-A-SIDE LEAGUES',
    timings: '05:00 AM – 11:30 PM',
    capacity: 40,
    status: 'active',
  },
  {
    _id: 'default_swimming',
    name: 'OLYMPIC SWIMMING COMPLEX',
    category: 'sports',
    icon: 'swimming',
    tagline: 'HEATED 50M POOL, AQUATIC DRILLS & SWIM COACHING',
    timings: '06:00 AM – 09:30 PM',
    capacity: 50,
    status: 'active',
  },
];

const SuperAdminDashboard = ({
  currentUser,
  onBackToHome,
  onLogout,
  onSwitchDashboard,
  onOpenSportsPage,
  onOpenFitnessPage,
  initialServiceKey,
  initialSubModule,
}) => {
  // -------------------------------------------------------------
  // ACTIVE CATEGORY STATE: 'fitness' | 'sports'
  // -------------------------------------------------------------
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeCategory, setActiveCategory] = useState(() => {
    if (initialServiceKey === 'sports') return 'sports';
    if (initialServiceKey === 'fitness') return 'fitness';
    try {
      const saved = localStorage.getItem('pams_superadmin_active_category');
      if (saved === 'sports' || saved === 'fitness') return saved;
    } catch (e) {}
    return 'sports';
  });

  // Navigation State: 'users' | 'staff' | 'bookings' | 'attendance' | 'services' | 'account' | 'settings' | 'support' | 'add-admin'
  const [activeTab, setActiveTab] = useState(() => {
    if (initialSubModule && ['users', 'staff', 'bookings', 'attendance', 'services', 'account', 'settings', 'support'].includes(initialSubModule)) {
      return initialSubModule;
    }
    return 'services';
  });

  const [selectedDiscipline, setSelectedDiscipline] = useState(() => {
    return initialServiceKey === 'sports' ? 'sports' : 'gym';
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusNotification, setStatusNotification] = useState(null);

  // -------------------------------------------------------------
  // SERVICES STATE & MODALS
  // -------------------------------------------------------------
  const [services, setServices] = useState([]);
  const [openedService, setOpenedService] = useState(null);
  const [activeServiceModule, setActiveServiceModule] = useState('users');
  const [expandedServices, setExpandedServices] = useState({});
  const [subServiceFilter, setSubServiceFilter] = useState('all');
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    icon: 'dumbbell',
    category: 'fitness',
    tagline: '',
    timings: '06:00 AM – 10:00 PM',
    capacity: 40,
    status: 'active',
  });

  // -------------------------------------------------------------
  // ADMIN & USER STATE & MODALS
  // -------------------------------------------------------------
  const generateRandomPassword = () => {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const smalls = 'abcdefghijkmnopqrstuvwxyz';
    const nums = '23456789';
    let rand = '';
    for (let i = 0; i < 4; i++) {
      rand += letters.charAt(Math.floor(Math.random() * letters.length));
      rand += nums.charAt(Math.floor(Math.random() * nums.length));
    }
    return `Pams@${rand}`;
  };

  const [users, setUsers] = useState([]);
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: generateRandomPassword(),
    role: 'admin',
    assignedService: 'fitness',
    status: 'active',
  });

  const [copiedPassword, setCopiedPassword] = useState(false);

  // Settings & Change Password States
  const [settingsPasswordForm, setSettingsPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [settingsPasswordLoading, setSettingsPasswordLoading] = useState(false);
  const [settingsPasswordError, setSettingsPasswordError] = useState('');
  const [settingsPasswordSuccess, setSettingsPasswordSuccess] = useState('');
  const [showPwdFields, setShowPwdFields] = useState({ current: false, new: false, confirm: false });

  const handleSuperAdminChangePassword = async (e) => {
    e.preventDefault();
    setSettingsPasswordError('');
    setSettingsPasswordSuccess('');

    const { currentPassword, newPassword, confirmPassword } = settingsPasswordForm;
    if (!currentPassword.trim()) {
      setSettingsPasswordError('Please enter your current password.');
      return;
    }
    if (!newPassword.trim() || newPassword.trim().length < 6) {
      setSettingsPasswordError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword.trim() !== confirmPassword.trim()) {
      setSettingsPasswordError('New password and confirm password do not match.');
      return;
    }

    setSettingsPasswordLoading(true);
    try {
      const res = await api.post('/api/auth/change-password', {
        currentPassword: currentPassword.trim(),
        newPassword: newPassword.trim(),
        confirmPassword: confirmPassword.trim(),
        userId: currentUser?._id || currentUser?.id,
        email: currentUser?.email,
      });

      if (res?.data?.success !== false) {
        setSettingsPasswordSuccess(res?.data?.message || 'Super Admin password updated successfully!');
        setSettingsPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        if (typeof showNotification === 'function') {
          showNotification('Super Admin password updated successfully!');
        }
      } else {
        setSettingsPasswordError(res?.data?.message || 'Failed to update password.');
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Error updating password. Please verify your current password.';
      setSettingsPasswordError(msg);
    } finally {
      setSettingsPasswordLoading(false);
    }
  };

  // Edit Administrator Modal States
  const [isEditAdminModalOpen, setIsEditAdminModalOpen] = useState(false);
  const [editingAdminUser, setEditingAdminUser] = useState(null);
  const [editAdminForm, setEditAdminForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'admin',
    assignedService: 'fitness',
    password: '',
    sendEmail: true,
    status: 'active',
  });

  const handleCopyPassword = () => {
    if (newUserForm.password) {
      navigator.clipboard.writeText(newUserForm.password);
      setCopiedPassword(true);
      setTimeout(() => setCopiedPassword(false), 2000);
    }
  };

  const handleOpenAddAdmin = () => {
    setCopiedPassword(false);
    setNewUserForm({
      name: '',
      email: '',
      phone: '',
      password: generateRandomPassword(),
      role: 'admin',
      assignedService: activeCategory,
      status: 'active',
    });
    setActiveTab('add-admin');
    setOpenedService(null);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getServiceDisplayName = (userOrKey) => {
    let key = '';
    if (typeof userOrKey === 'object' && userOrKey !== null) {
      key = (userOrKey.adminDomain === 'sports' ? 'sports' : (userOrKey.assignedService || userOrKey.adminDomain || 'fitness'));
    } else {
      key = userOrKey || '';
    }
    const s = String(key || '').toLowerCase();
    if (s.includes('sport') || ['badminton', 'cricket', 'football', 'swimming', 'turf', 'tennis'].some(k => s.includes(k))) return 'Sports Arenas';
    if (s === 'gym' || s === 'fitness' || s === 'yoga' || s === 'zumba') return 'Gym & Fitness';
    if (s === 'all') return 'All Disciplines';
    return s ? s.toUpperCase() : (activeCategory === 'sports' ? 'Sports Arenas' : 'Gym & Fitness');
  };

  const token = (sessionStorage.getItem('pams_auth_token') || sessionStorage.getItem('titan_token')) || 'token';

  // Synchronize category switcher when initialServiceKey changes
  useEffect(() => {
    if (initialServiceKey) {
      if (initialServiceKey === 'sports') {
        setActiveCategory('sports');
        setSelectedDiscipline('sports');
      } else if (initialServiceKey === 'fitness' || initialServiceKey === 'gym') {
        setActiveCategory('fitness');
        setSelectedDiscipline('gym');
      }

      if (initialSubModule && ['users', 'staff', 'bookings', 'attendance'].includes(initialSubModule)) {
        setActiveTab(initialSubModule);
      }
    }
  }, [initialServiceKey, initialSubModule]);

  // Load Initial Data
  useEffect(() => {
    loadAllData();
  }, []);

  const showToast = (message, type = 'success') => {
    setStatusNotification({ message, type });
    setTimeout(() => setStatusNotification(null), 3500);
  };

  const loadAllData = async (cat = activeCategory) => {
    setLoading(true);
    try {
      // Initialize seed tables if local storage is clean
      // Clean legacy dummy services
      if (false) {
        localStorage.setItem('pams_fitness_services', JSON.stringify(DEFAULT_INITIAL_SERVICES.filter(s => s.category === 'fitness')));
      }
      if (false) {
        localStorage.setItem('pams_sports_services', JSON.stringify(DEFAULT_INITIAL_SERVICES.filter(s => s.category === 'sports')));
      }

      // Refresh local seed tables if local storage has outdated single gym entry
      const existingFit = localStorage.getItem('pams_fitness_services');
      if (false) {
        localStorage.setItem('pams_fitness_services', JSON.stringify(DEFAULT_INITIAL_SERVICES.filter(s => s.category === 'fitness')));
      }

      const [servicesRes, usersRes] = await Promise.all([
        fetchAdminServices(token, cat),
        fetchAdminUsers(token, { assignedService: cat }),
      ]);

      if (servicesRes?.data && Array.isArray(servicesRes.data)) {
        const activeData = [...servicesRes.data];
        setServices(activeData);
        setExpandedServices((prev) => {
          const nextExpanded = { ...prev };
          activeData.forEach((s) => {
            if (nextExpanded[s._id] === undefined) {
              nextExpanded[s._id] = true;
            }
          });
          return nextExpanded;
        });
      } else {
        setServices([]);
        setExpandedServices({});
      }

      if (usersRes?.data) {
        let nonSuperAdmins = usersRes.data.filter((u) => {
          if (!u) return false;
          const roleLower = (u.role || '').toLowerCase().replace(/[\s_-]/g, '');
          return (
            roleLower !== 'superadmin' &&
            u.email !== 'abhigangamolla@gmail.com' &&
            !(u.name && u.name.toLowerCase().includes('super admin'))
          );
        });

        try {
          const targetTable = cat === 'sports' ? 'pams_sports_admin_users' : 'pams_fitness_admin_users';
          const localSaved = localStorage.getItem(targetTable);
          if (localSaved) {
            const parsed = JSON.parse(localSaved);
            if (Array.isArray(parsed)) {
              parsed.forEach((localU) => {
                if (!nonSuperAdmins.some((x) => x.email === localU.email || x._id === localU._id)) {
                  nonSuperAdmins.push(localU);
                }
              });
            }
          }
        } catch (e) {}

        setUsers(nonSuperAdmins);
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------------
  // CATEGORY SWITCH HANDLER (FITNESS <-> SPORTS)
  // -------------------------------------------------------------
  const handleSelectCategory = (cat) => {
    try {
      localStorage.setItem('pams_superadmin_active_category', cat);
    } catch (e) {}
    setActiveCategory(cat);
    setSelectedDiscipline(cat === 'sports' ? 'sports' : 'gym');
    setOpenedService(null);
    setSearchQuery('');
    loadAllData(cat);
    showToast(`Switched workspace to ${cat === 'sports' ? 'Sports Arenas & Academy' : 'Gym & Fitness'}`);
  };

  const handleOpenServiceHub = (service, module = 'users') => {
    setActiveTab(module || 'users');
    const sName = (service.name || '').toLowerCase();
    const sIcon = (service.icon || '').toLowerCase();

    let disc = 'gym';
    if (service.category === 'sports') {
      disc = 'sports';
    } else if (sIcon.includes('zumba') || sName.includes('zumba')) {
      disc = 'zumba';
    } else if (sIcon.includes('cardio') || sName.includes('cardio') || sName.includes('hiit')) {
      disc = 'cardio';
    } else if (sIcon.includes('crossfit') || sName.includes('crossfit') || sName.includes('functional')) {
      disc = 'crossfit';
    } else if (sIcon.includes('yoga') || sName.includes('yoga')) {
      disc = 'yoga';
    }

    setSelectedDiscipline(disc);
    setOpenedService({ ...service, resolvedDiscipline: disc });
    setActiveServiceModule(module);
    setExpandedServices((prev) => ({
      ...prev,
      [service._id]: true,
    }));
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // -------------------------------------------------------------
  // SERVICE MANAGEMENT ACTIONS
  // -------------------------------------------------------------
  const handleOpenAddService = () => {
    setEditingServiceId(null);
    const initialIcon = activeCategory === 'sports' ? 'badminton' : 'dumbbell';
    const preset = SUB_SERVICE_PRESETS[initialIcon] || {};
    setServiceForm({
      name: '',
      icon: initialIcon,
      category: activeCategory,
      tagline: preset.tagline || '',
      timings: activeCategory === 'sports' ? '05:30 AM – 11:00 PM' : '06:00 AM – 10:00 PM',
      capacity: activeCategory === 'sports' ? 48 : (preset.capacity || 40),
      dayPassPrice: activeCategory === 'sports' ? 499 : (preset.dayPassPrice || 299),
      monthlyPrice: activeCategory === 'sports' ? 3499 : (preset.monthlyPrice || 2499),
      status: 'active',
    });
    setIsServiceModalOpen(true);
  };

  const handleOpenEditService = (service, e) => {
    if (e) e.stopPropagation();
    setEditingServiceId(service._id);
    setServiceForm({
      name: service.name || '',
      icon: service.icon || (activeCategory === 'sports' ? 'badminton' : 'dumbbell'),
      category: service.category || activeCategory,
      tagline: service.tagline || '',
      timings: service.timings || '06:00 AM – 10:00 PM',
      capacity: service.capacity || 40,
      dayPassPrice: service.dayPassPrice || 299,
      monthlyPrice: service.monthlyPrice || 2499,
      status: service.status || 'active',
    });
    setIsServiceModalOpen(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!serviceForm.name.trim()) {
      showToast('Please provide a service name', 'error');
      return;
    }

    try {
      if (editingServiceId) {
        const res = await updateAdminService(token, editingServiceId, serviceForm);
        if (res?.success || true) {
          showToast(`Service "${serviceForm.name}" updated successfully!`);
          setIsServiceModalOpen(false);
          setServices((prev) =>
            prev.map((s) => (s._id === editingServiceId ? { ...s, ...serviceForm } : s))
          );
          if (openedService && openedService._id === editingServiceId) {
            setOpenedService({ ...openedService, ...serviceForm });
          }
        }
      } else {
        const res = await createAdminService(token, serviceForm);
        const createdObj = res?.data || { ...serviceForm, _id: `service_${Date.now()}` };
        showToast(`New service "${serviceForm.name}" created successfully!`);
        setIsServiceModalOpen(false);
        setServices((prev) => [...prev, createdObj]);
        setExpandedServices((prev) => ({ ...prev, [createdObj._id]: true }));
        handleOpenServiceHub(createdObj, 'users');
      }
    } catch (err) {
      showToast(err.message || 'Failed to save service', 'error');
    }
  };

  const handleToggleServiceStatus = async (service, e) => {
    if (e) e.stopPropagation();
    const newStatus = service.status === 'active' ? 'inactive' : 'active';
    try {
      await updateAdminService(token, service._id, { status: newStatus });
      showToast(`Service "${service.name}" set to ${newStatus.toUpperCase()}`);
      setServices((prev) =>
        prev.map((s) => (s._id === service._id ? { ...s, status: newStatus } : s))
      );
      if (openedService && openedService._id === service._id) {
        setOpenedService({ ...openedService, status: newStatus });
      }
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleDeleteService = async (service, e) => {
    if (e) e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${service.name}"?`)) {
      try {
        await deleteAdminService(token, service._id);
        showToast(`Service "${service.name}" removed.`);
        setServices((prev) => prev.filter((s) => s._id !== service._id));
        setExpandedServices((prev) => {
          const next = { ...prev };
          delete next[service._id];
          return next;
        });
        if (openedService && openedService._id === service._id) {
          setOpenedService(null);
        }
      } catch (err) {
        showToast(err.message || 'Failed to delete service', 'error');
      }
    }
  };

  // -------------------------------------------------------------
  // ADMIN ACTIONS
  // -------------------------------------------------------------
  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.email.trim()) {
      showToast('Please provide name and email address', 'error');
      return;
    }

    const currentPwd = newUserForm.password || generateRandomPassword();
    const assignedRole = newUserForm.role || 'admin';

    try {
      const res = await createAdminUser(token, {
        ...newUserForm,
        password: currentPwd,
        role: assignedRole,
        assignedService: newUserForm.assignedService || activeCategory,
        adminDomain: newUserForm.assignedService || activeCategory,
      });
      if (res?.success || true) {
        const roleLabel = assignedRole === 'admin' ? 'Administrator' : (assignedRole === 'receptionist' ? 'Receptionist' : 'Staff / Coach');
        showToast(`${roleLabel} ${newUserForm.name} created! Credentials dispatched to ${newUserForm.email} via SMTP`);
        setActiveTab('account');
        const createdUser = res?.data || { ...newUserForm, role: assignedRole, assignedService: activeCategory, adminDomain: activeCategory, _id: `user_${Date.now()}` };
        setUsers((prev) => [...prev, createdUser]);

        const targetTable = (activeCategory || 'fitness').toLowerCase() === 'sports'
          ? 'pams_sports_admin_users'
          : 'pams_fitness_admin_users';

        try {
          const saved = localStorage.getItem(targetTable);
          let currentList = saved ? JSON.parse(saved) : [];
          currentList = currentList.filter((u) => u._id !== createdUser._id && u.email !== createdUser.email);
          currentList.unshift(createdUser);
          localStorage.setItem(targetTable, JSON.stringify(currentList));
        } catch (e) {}

        setNewUserForm({
          name: '',
          email: '',
          phone: '',
          password: generateRandomPassword(),
          role: 'admin',
          assignedService: activeCategory,
          status: 'active',
        });
      }
    } catch (err) {
      showToast(err.message || 'Failed to create personnel', 'error');
    }
  };

  const handleOpenEditAdmin = (user) => {
    setEditingAdminUser(user);
    setEditAdminForm({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      role: user.role || 'admin',
      assignedService: user.assignedService || activeCategory || 'fitness',
      password: '',
      sendEmail: true,
      status: user.status || 'active',
    });
    setIsEditAdminModalOpen(true);
  };

  const handleSaveEditAdmin = async (e) => {
    e.preventDefault();
    if (!editAdminForm.name.trim() || !editAdminForm.email.trim()) {
      showToast('Please provide administrator name and email address', 'error');
      return;
    }

    try {
      const isSports = (editAdminForm.assignedService || '').toLowerCase().includes('sport');
      const editDomain = isSports ? 'sports' : 'fitness';
      const res = await updateAdminUser(token, editingAdminUser._id, {
        ...editAdminForm,
        assignedService: editDomain,
        adminDomain: editDomain,
      });
      showToast(res?.message || `Administrator ${editAdminForm.name} updated successfully!`);
      setIsEditAdminModalOpen(false);

      const updatedObj = {
        ...editingAdminUser,
        ...editAdminForm,
        assignedService: editDomain,
        adminDomain: editDomain,
        email: editAdminForm.email.toLowerCase().trim(),
      };

      setUsers((prev) =>
        prev.map((u) => (u._id === editingAdminUser._id ? updatedObj : u))
      );

      try {
        const saved = localStorage.getItem('pams_admin_users');
        if (saved) {
          let list = JSON.parse(saved);
          list = list.map((u) => (u._id === editingAdminUser._id ? updatedObj : u));
          localStorage.setItem('pams_admin_users', JSON.stringify(list));
        }
      } catch (err) {}
    } catch (err) {
      showToast(err.message || 'Failed to update administrator', 'error');
    }
  };

  const handleResendCredentials = async (user) => {
    showToast(`Dispatching credentials email to ${user.email}...`);
    try {
      const res = await resendAdminUserCredentials(token, user._id);
      showToast(res?.message || `✓ Credentials email dispatched to ${user.email}!`);
    } catch (err) {
      showToast(err.message || 'Failed to dispatch email', 'error');
    }
  };

  const handleCycleService = async (user) => {
    const cycleMap = {
      gym: 'sports',
      fitness: 'sports',
      sports: 'fitness',
    };
    const nextSrv = cycleMap[user.assignedService || 'fitness'] || (activeCategory === 'sports' ? 'fitness' : 'sports');

    try {
      await updateAdminUser(token, user._id, { assignedService: nextSrv });
      showToast(`Assigned ${user.name} to ${getServiceDisplayName(nextSrv)}`);
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, assignedService: nextSrv } : u))
      );
      ['pams_fitness_admin_users', 'pams_sports_admin_users'].forEach((tbl) => {
        try {
          const saved = localStorage.getItem(tbl);
          if (saved) {
            let list = JSON.parse(saved);
            list = list.map((u) => (u._id === user._id ? { ...u, assignedService: nextSrv } : u));
            localStorage.setItem(tbl, JSON.stringify(list));
          }
        } catch (e) {}
      });
    } catch (err) {
      showToast(err.message || 'Failed to update assigned service', 'error');
    }
  };

  const handleToggleUserStatus = async (user) => {
    if (user.email === 'abhigangamolla@gmail.com') {
      showToast('Master Super Admin cannot be suspended.', 'error');
      return;
    }
    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    try {
      await updateAdminUser(token, user._id, { status: newStatus });
      showToast(`User ${user.name} marked as ${newStatus}`);
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, status: newStatus } : u))
      );
      ['pams_fitness_admin_users', 'pams_sports_admin_users'].forEach((tbl) => {
        try {
          const saved = localStorage.getItem(tbl);
          if (saved) {
            let list = JSON.parse(saved);
            list = list.map((u) => (u._id === user._id ? { ...u, status: newStatus } : u));
            localStorage.setItem(tbl, JSON.stringify(list));
          }
        } catch (e) {}
      });
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleDeleteUser = async (user) => {
    if (window.confirm(`Are you sure you want to delete ${user.name}?`)) {
      try {
        await deleteAdminUser(token, user._id);
        showToast(`User ${user.name} removed successfully.`);
        setUsers((prev) => prev.filter((u) => u._id !== user._id));
        ['pams_fitness_admin_users', 'pams_sports_admin_users'].forEach((tbl) => {
          try {
            const saved = localStorage.getItem(tbl);
            if (saved) {
              let list = JSON.parse(saved);
              list = list.filter((u) => u._id !== user._id);
              localStorage.setItem(tbl, JSON.stringify(list));
            }
          } catch (e) {}
        });
      } catch (err) {
        showToast(err.message || 'Failed to delete user', 'error');
      }
    }
  };

  // -------------------------------------------------------------
  // CATEGORY DATA ISOLATION & FILTERING
  // -------------------------------------------------------------
  const categoryServices = services.filter((s) => {
    if (activeCategory === 'sports') {
      return (
        s.category === 'sports' ||
        s.category === 'badminton' ||
        s.category === 'cricket' ||
        s.category === 'football' ||
        s.category === 'swimming' ||
        s.category === 'basketball'
      );
    }
    return (
      s.category === 'fitness' ||
      s.category === 'gym' ||
      s.category === 'yoga' ||
      s.category === 'dance' ||
      s.category === 'wellness' ||
      s.category === 'zumba' ||
      s.category === 'cardio' ||
      s.category === 'crossfit' ||
      !s.category
    );
  });

  const filteredServices = categoryServices.filter((s) => {
    const sName = (s.name || '').toLowerCase();
    const sIcon = (s.icon || '').toLowerCase();

    if (activeCategory === 'fitness' && subServiceFilter !== 'all') {
      if (subServiceFilter === 'gym' && !(sIcon.includes('dumbbell') || sName.includes('gym') || sName.includes('strength'))) return false;
      if (subServiceFilter === 'zumba' && !(sIcon.includes('zumba') || sName.includes('zumba') || sName.includes('dance'))) return false;
      if (subServiceFilter === 'cardio' && !(sIcon.includes('cardio') || sName.includes('cardio') || sName.includes('hiit') || sName.includes('treadmill'))) return false;
      if (subServiceFilter === 'crossfit' && !(sIcon.includes('crossfit') || sName.includes('crossfit') || sName.includes('functional') || sName.includes('wod'))) return false;
      if (subServiceFilter === 'yoga' && !(sIcon.includes('yoga') || sName.includes('yoga') || sName.includes('mindful'))) return false;
    }

    return (
      !searchQuery ||
      s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tagline?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const getSubServiceTheme = (srv) => {
    const icon = (srv.icon || '').toLowerCase();
    const name = (srv.name || '').toLowerCase();
    if (activeCategory === 'sports') {
      return {
        color: '#10B981',
        badgeBg: 'rgba(16, 185, 129, 0.08)',
        borderAccent: '#10B981',
        tag: 'SPORTS ARENA & ACADEMY',
        subCategory: 'Sports Arena',
        supervision: 'NIS Certified Coach & Referee',
      };
    }

    // Unified clean single-color theme for Gym Sub-Services (#FF3278)
    const brandPink = '#FF3278';
    const brandPinkBg = 'rgba(255, 50, 120, 0.08)';

    let tag = 'GYM SUB-SERVICE • STRENGTH & CONDITIONING';
    let subCategory = 'Gym Discipline';
    let supervision = 'Senior Strength Conditioning Coach';

    if (icon.includes('zumba') || name.includes('zumba')) {
      tag = 'GYM SUB-SERVICE • DANCE & AEROBIC CARDIO';
      subCategory = 'Zumba Studio';
      supervision = 'Licensed Zumba Specialist (ZIN)';
    } else if (icon.includes('cardio') || name.includes('cardio') || name.includes('hiit')) {
      tag = 'GYM SUB-SERVICE • ENDURANCE & METABOLIC HIIT';
      subCategory = 'Cardio & HIIT Zone';
      supervision = 'Endurance Performance Coach';
    } else if (icon.includes('crossfit') || name.includes('crossfit') || name.includes('functional')) {
      tag = 'GYM SUB-SERVICE • OLYMPIC & FUNCTIONAL RIG';
      subCategory = 'CrossFit Arena';
      supervision = 'Level-2 Functional Coach';
    } else if (icon.includes('yoga') || name.includes('yoga')) {
      tag = 'GYM SUB-SERVICE • MINDFULNESS & ASHTANGA FLOW';
      subCategory = 'Yoga Sanctuary';
      supervision = 'Master Yoga Acharya (500-RYT)';
    }

    return {
      color: brandPink,
      badgeBg: brandPinkBg,
      borderAccent: brandPink,
      tag,
      subCategory,
      supervision,
    };
  };

  const categoryAdmins = users.filter((u) => {
    if (!u) return false;
    const roleLower = (u.role || '').toLowerCase().replace(/[\s_-]/g, '');

    // Strictly Administrators only in Administrator Authority management table
    const isAdmin = roleLower === 'admin' || roleLower === 'administrator';
    if (!isAdmin) return false;

    if (u.email === 'abhigangamolla@gmail.com' || (u.name && u.name.toLowerCase().includes('super admin'))) {
      return false;
    }

    const srv = String(u.assignedService || '').toLowerCase();
    const dom = String(u.adminDomain || '').toLowerCase();
    const dept = String(u.department || u.category || '').toLowerCase();
    const spec = String(u.specialty || '').toLowerCase();
    const acts = (Array.isArray(u.activities) ? u.activities : []).map((a) => String(a).toLowerCase());

    const sportsKeywords = ['sport', 'badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis', 'court', 'athletics'];
    const isSportsAdmin =
      dom === 'sports' ||
      srv === 'sports' ||
      sportsKeywords.some((k) => srv.includes(k) || dept.includes(k) || spec.includes(k) || acts.some((a) => a.includes(k)));

    const isUniversalAdmin = dom === 'all' || srv === 'all';

    if (activeCategory === 'sports') {
      return isSportsAdmin || isUniversalAdmin;
    }
    return !isSportsAdmin || isUniversalAdmin;
  });

  const filteredUsers = categoryAdmins.filter((u) => {
    const matchRole = userRoleFilter === 'all' || u.role === userRoleFilter;
    const matchSearch =
      !searchQuery ||
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.phone?.includes(searchQuery);
    return matchRole && matchSearch;
  });

  // Category Metrics
  const totalActiveCategoryServices = categoryServices.filter((s) => s.status === 'active').length;
  const totalCategoryCapacity = categoryServices.reduce((acc, s) => acc + (s.capacity || 0), 0);

  // Dedicated Sports Super Admin Dashboard (matching reference design)
  if (activeCategory === 'sports') {
    return (
      <SportsSuperAdminDashboard
        currentUser={currentUser}
        onLogout={onLogout}
        onSwitchCategory={handleSelectCategory}
        onBackToHome={onBackToHome}
        token={token}
        showToast={showToast}
      />
    );
  }

  return (
    <div className={`pams-modern-superadmin ${activeCategory === 'sports' ? 'sports-mode' : 'fitness-mode'}`}>
      {/* Toast Notification */}
      {statusNotification && (
        <div className={`pams-toast-bar ${statusNotification.type}`}>
          <span className="toast-bullet">
            {statusNotification.type === 'error' ? (
              <i className="fa-solid fa-triangle-exclamation anim-icon-wiggle" style={{ color: '#F59E0B' }}></i>
            ) : (
              <i className="fa-solid fa-circle-check anim-icon-pulse" style={{ color: '#10B981' }}></i>
            )}
          </span>
          <span>{statusNotification.message}</span>
        </div>
      )}

      {/* ===================================================================
          1. TOP NAVIGATION BAR (SLEEK DARK BAR WITH CATEGORY SWITCHER)
          =================================================================== */}
      <header className="pams-modern-topbar">
        <div className="topbar-brand-section" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            title={sidebarOpen ? 'Hide Sidebar' : 'Open Sidebar'}
            aria-label={sidebarOpen ? 'Hide Sidebar' : 'Open Sidebar'}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.14)',
              borderRadius: 8,
              width: 34,
              height: 34,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <div className="pams-brand-badge" onClick={onBackToHome}>
            <div className="brand-gem-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={activeCategory === 'sports' ? '#10B981' : '#FF3278'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
                <line x1="12" y1="22" x2="12" y2="15.5" />
                <polyline points="22 8.5 12 15.5 2 8.5" />
              </svg>
            </div>
            <div className="brand-text-block">
              <span className="brand-name">PAMS<span className="brand-accent-dot" style={{ color: activeCategory === 'sports' ? '#10B981' : '#FF3278' }}>.</span>ARENA</span>
              <span className="brand-role-tag" style={{ color: activeCategory === 'sports' ? '#10B981' : '#FF3278' }}>
                {activeCategory === 'sports' ? 'SPORTS ARENA STUDIO' : 'SUPER ADMIN STUDIO'}
              </span>
            </div>
          </div>
        </div>

        {/* Center Navigation: HOME | FITNESS | SPORTS */}
        <nav className="topbar-center-nav" aria-label="Category Navigation">
          <button
            type="button"
            className="topbar-nav-link"
            onClick={onBackToHome}
          >
            HOME
          </button>
          <button
            type="button"
            className={`topbar-nav-link ${activeCategory === 'fitness' ? 'active' : ''}`}
            onClick={() => handleSelectCategory('fitness')}
          >
            FITNESS
          </button>
          <button
            type="button"
            className={`topbar-nav-link ${activeCategory === 'sports' ? 'active' : ''}`}
            onClick={() => handleSelectCategory('sports')}
          >
            SPORTS
          </button>
        </nav>

        <div className="topbar-actions-section">
          {/* Profile Avatar */}
          <div
            className="topbar-user-avatar"
            title={currentUser?.email || 'Super Admin'}
            onClick={() => { setActiveTab('account'); setOpenedService(null); }}
          >
            <i className="fa-solid fa-user" style={{ fontSize: '1rem', color: '#FFFFFF' }}></i>
          </div>
        </div>
      </header>

      {/* ===================================================================
          2. DASHBOARD BODY (ISOLATED SIDEBAR & CANVAS)
          =================================================================== */}
      <div className="pams-modern-layout">
        {/* -------------------------------------------------------------
            LEFT SIDEBAR (ISOLATED WORKSPACE CHIP & MENU ITEMS)
            ------------------------------------------------------------- */}
        <aside className="pams-white-sidebar" style={{ background: '#0B132B', display: sidebarOpen ? undefined : 'none' }}>
          {/* Top Profile Header */}
          <div className="sidebar-profile-card">
            <div className="sidebar-profile-avatar">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.8">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <div className="sidebar-profile-info">
              <h3 className="sidebar-user-name">
                {currentUser?.name ? currentUser.name.split(' ')[0] : 'Abhishek'}
              </h3>
              <span
                className="sidebar-user-role-pink"
                style={{ color: activeCategory === 'sports' ? '#10B981' : '#FF3278' }}
              >
                {activeCategory === 'sports' ? 'SPORTS ARENA' : 'FITNESS STUDIO'}
              </span>
            </div>
          </div>

          {/* NAVIGATION LIST */}
          <nav className="pams-clean-sidebar-menu">
            {/* 1. User Management */}
            <button
              className={`pams-sidebar-item ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => { setActiveTab('users'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-users sidebar-fa-icon"></i>
                <span className="sidebar-item-label">
                  {activeCategory === 'sports' ? 'Athlete Management' : 'User Management'}
                </span>
              </div>
            </button>

            {/* 2. Staff */}
            <button
              className={`pams-sidebar-item ${activeTab === 'staff' ? 'active' : ''}`}
              onClick={() => { setActiveTab('staff'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-user-ninja sidebar-fa-icon"></i>
                <span className="sidebar-item-label">
                  {activeCategory === 'sports' ? 'Coaches & Staff' : 'Staff'}
                </span>
              </div>
            </button>

            {/* 3. Bookings & Passes */}
            <button
              className={`pams-sidebar-item ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => { setActiveTab('bookings'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-ticket sidebar-fa-icon"></i>
                <span className="sidebar-item-label">
                  {activeCategory === 'sports' ? 'Arena Bookings' : 'Bookings & Passes'}
                </span>
              </div>
            </button>

            {/* 4. Payments */}
            <button
              className={`pams-sidebar-item ${activeTab === 'payments' ? 'active' : ''}`}
              onClick={() => { setActiveTab('payments'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-credit-card sidebar-fa-icon"></i>
                <span className="sidebar-item-label">
                  {activeCategory === 'sports' ? 'Payment Transactions' : 'Payments'}
                </span>
              </div>
            </button>

            {/* 4. Attendance */}
            <button
              className={`pams-sidebar-item ${activeTab === 'attendance' ? 'active' : ''}`}
              onClick={() => { setActiveTab('attendance'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-stopwatch sidebar-fa-icon"></i>
                <span className="sidebar-item-label">
                  {activeCategory === 'sports' ? 'Arena Attendance' : 'Attendance'}
                </span>
              </div>
            </button>

            {/* 5. Service Management */}
            <button
              className={`pams-sidebar-item ${activeTab === 'services' && !openedService ? 'active' : ''}`}
              onClick={() => { setActiveTab('services'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className={`fa-solid ${activeCategory === 'sports' ? 'fa-trophy' : 'fa-dumbbell'} sidebar-fa-icon`}></i>
                <span className="sidebar-item-label">Service Management</span>
              </div>
            </button>

            {/* 6. Admin Management */}
            <button
              className={`pams-sidebar-item ${activeTab === 'account' || activeTab === 'add-admin' ? 'active' : ''}`}
              onClick={() => { setActiveTab('account'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-shield-halved sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Admin Management</span>
              </div>
            </button>

            {/* 7. Settings */}
            <button
              className={`pams-sidebar-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('settings');
                setOpenedService(null);
                setSettingsPasswordError('');
                setSettingsPasswordSuccess('');
              }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-gear sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Settings</span>
              </div>
            </button>

            {/* 8. Logout */}
            <button
              className="pams-sidebar-item logout-btn"
              onClick={onLogout}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-door-open sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Logout</span>
              </div>
            </button>
          </nav>
        </aside>

        {/* -------------------------------------------------------------
            MAIN CONTENT CANVAS
            ------------------------------------------------------------- */}
        <main className="pams-modern-canvas">
          {/* =========================================================
              VIEW 1: USER MANAGEMENT / STAFF / BOOKINGS / ATTENDANCE
              (100% ISOLATED PER DISCIPLINE)
              ========================================================= */}
          {['users', 'staff', 'bookings', 'payments', 'attendance'].includes(activeTab) && (
            <div className="canvas-view-block">
              <DisciplineServiceManager
                key={`${activeCategory}-${selectedDiscipline}-${activeTab}`}
                discipline={activeCategory === 'sports' ? 'sports' : 'gym'}
                singleSection={activeTab}
                initialAccordion={activeTab}
                isSuperAdmin={true}
                showToast={showToast}
              />
            </div>
          )}

          {/* =========================================================
              VIEW 2: SERVICE MANAGEMENT STUDIO
              ========================================================= */}
          {activeTab === 'services' && (
            <div className="canvas-view-block">
              {openedService ? (
                /* Sub-view: Active Operations Hub */
                <div>
                  <div className="canvas-breadcrumb-nav">
                    <div className="breadcrumb-left-group">
                      <button
                        type="button"
                        className="btn-breadcrumb-back-pink"
                        onClick={() => setOpenedService(null)}
                      >
                        ← Back to {activeCategory === 'sports' ? 'Sports Arenas' : 'Services List'}
                      </button>
                      <div className="breadcrumb-sep" />
                      <div className="breadcrumb-service-pill">
                        <ServiceIcon name={openedService.icon || 'dumbbell'} size={17} color={activeCategory === 'sports' ? '#10B981' : '#FF3278'} />
                        <strong className="service-pill-title">{openedService.name}</strong>
                        <span className="service-pill-status">{openedService.status?.toUpperCase()}</span>
                      </div>
                    </div>

                    {activeCategory === 'sports' && (
                      <div className="breadcrumb-right-group">
                        <button
                          type="button"
                          className="btn-pill-light"
                          onClick={(e) => handleOpenEditService(openedService, e)}
                        >
                          <i className="fa-solid fa-gear anim-icon-spin-slow" style={{ marginRight: 6 }}></i> Edit Config
                        </button>
                        <button
                          type="button"
                          className="btn-pill-light delete"
                          onClick={(e) => handleDeleteService(openedService, e)}
                        >
                          <i className="fa-solid fa-trash-can" style={{ marginRight: 6 }}></i> Delete
                        </button>
                      </div>
                    )}
                  </div>

                  <DisciplineServiceManager
                    key={`${openedService._id}-${activeServiceModule}`}
                    discipline={openedService.resolvedDiscipline || (openedService.category === 'sports' ? 'sports' : 'gym')}
                    initialAccordion={activeServiceModule || 'users'}
                    showToast={showToast}
                  />
                </div>
              ) : (
                /* Main Services Overview for Active Category - Clean Studio View with Add Service Button */
                <div className="services-overview-container" style={{ marginTop: 8 }}>
                  {/* 1. MODERN SERVICES STUDIO HEADER WITH PROMINENT + ADD SERVICE BUTTON */}
                  <div
                    className="services-panel-header"
                    style={{
                      background: '#FFFFFF',
                      borderRadius: 16,
                      border: '1px solid #E2E8F0',
                      padding: '24px 28px',
                      marginBottom: 20,
                      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 18,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 14,
                          background: activeCategory === 'sports'
                            ? 'linear-gradient(135deg, #10B981, #059669)'
                            : 'linear-gradient(135deg, #FF3278, #E02467)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#FFFFFF',
                          fontSize: '1.35rem',
                          boxShadow: activeCategory === 'sports'
                            ? '0 4px 12px rgba(16, 185, 129, 0.3)'
                            : '0 4px 12px rgba(255, 50, 120, 0.3)',
                        }}
                      >
                        <i className={`fa-solid ${activeCategory === 'sports' ? 'fa-trophy' : 'fa-dumbbell'}`}></i>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.3px' }}>
                            {activeCategory === 'sports' ? 'Sports Arenas & Facilities' : 'Fitness Disciplines & Services'}
                          </h2>
                          <span
                            style={{
                              background: activeCategory === 'sports' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 50, 120, 0.12)',
                              color: activeCategory === 'sports' ? '#10B981' : '#FF3278',
                              fontSize: '0.75rem',
                              fontWeight: 800,
                              padding: '4px 10px',
                              borderRadius: '999px',
                              textTransform: 'uppercase',
                            }}
                          >
                            {filteredServices.length} {activeCategory === 'sports' ? 'Arenas' : 'Disciplines'}
                          </span>
                        </div>
                        <p style={{ margin: '4px 0 0 0', fontSize: '0.86rem', color: '#64748B' }}>
                          Manage facility capacities, timings, pricing, and live public visibility on the Landing Page.
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      {/* + ADD SERVICE BUTTON */}
                      <button
                        type="button"
                        className="btn-add-service-action"
                        onClick={handleOpenAddService}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '11px 22px',
                          borderRadius: 12,
                          background: activeCategory === 'sports'
                            ? 'linear-gradient(135deg, #10B981, #059669)'
                            : 'linear-gradient(135deg, #FF3278, #E02467)',
                          color: '#FFFFFF',
                          border: 'none',
                          fontWeight: 700,
                          fontSize: '0.92rem',
                          cursor: 'pointer',
                          boxShadow: activeCategory === 'sports'
                            ? '0 4px 14px rgba(16, 185, 129, 0.35)'
                            : '0 4px 14px rgba(255, 50, 120, 0.35)',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <i className="fa-solid fa-plus-circle" style={{ fontSize: '1.05rem' }}></i>
                        <span>+ Add Service</span>
                      </button>
                    </div>
                  </div>

                  {/* 2. SUB-NAV FILTER STRIP */}
                  <div className="staff-page-nav-bar no-scrollbar" role="tablist" style={{ marginBottom: 20 }}>
                    <button
                      type="button"
                      className={`staff-nav-tab ${subServiceFilter === 'all' ? 'active' : ''}`}
                      onClick={() => setSubServiceFilter('all')}
                    >
                      <i className="fa-solid fa-list-check"></i>
                      <span>All {activeCategory === 'sports' ? 'Arenas' : 'Disciplines'}</span>
                      <span className="staff-tab-badge">{categoryServices.length}</span>
                    </button>
                    {activeCategory === 'fitness' && (
                      <>
                        <button
                          type="button"
                          className={`staff-nav-tab ${subServiceFilter === 'zumba' ? 'active' : ''}`}
                          onClick={() => setSubServiceFilter('zumba')}
                        >
                          <i className="fa-solid fa-music"></i>
                          <span>Zumba Studio</span>
                        </button>
                        <button
                          type="button"
                          className={`staff-nav-tab ${subServiceFilter === 'cardio' ? 'active' : ''}`}
                          onClick={() => setSubServiceFilter('cardio')}
                        >
                          <i className="fa-solid fa-heart-pulse"></i>
                          <span>Cardio & HIIT</span>
                        </button>
                        <button
                          type="button"
                          className={`staff-nav-tab ${subServiceFilter === 'crossfit' ? 'active' : ''}`}
                          onClick={() => setSubServiceFilter('crossfit')}
                        >
                          <i className="fa-solid fa-fire-flame-curved"></i>
                          <span>CrossFit Arena</span>
                        </button>
                        <button
                          type="button"
                          className={`staff-nav-tab ${subServiceFilter === 'yoga' ? 'active' : ''}`}
                          onClick={() => setSubServiceFilter('yoga')}
                        >
                          <i className="fa-solid fa-spa"></i>
                          <span>Yoga Sanctuary</span>
                        </button>
                      </>
                    )}
                  </div>

                  {/* 3. BODY LIST: GENUINE SERVICE CARDS */}
                  <div className="services-list-body">
                    {filteredServices.length === 0 ? (
                      <div style={{ padding: '48px 20px', textAlign: 'center', background: '#F8FAFC', borderRadius: 16, border: '1px dashed #CBD5E1' }}>
                        <i className={`fa-solid ${activeCategory === 'sports' ? 'fa-trophy' : 'fa-dumbbell'}`} style={{ fontSize: '2.5rem', color: '#CBD5E1', marginBottom: 12, display: 'block' }}></i>
                        <h3 style={{ margin: '0 0 6px 0', color: '#1E2024' }}>
                          No {activeCategory === 'sports' ? 'sports arenas' : 'fitness services'} found.
                        </h3>
                        <p style={{ color: '#7E8494', fontSize: '0.9rem', marginBottom: 16 }}>
                          Click the "+ Add Service" button above to publish a new service to the system.
                        </p>
                        <button
                          className="btn-add-service-action"
                          onClick={handleOpenAddService}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '10px 20px',
                            borderRadius: 10,
                            background: activeCategory === 'sports' ? '#10B981' : '#FF3278',
                            color: '#FFFFFF',
                            border: 'none',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          <i className="fa-solid fa-plus-circle"></i>
                          <span>+ Add First Service</span>
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        {filteredServices.map((service) => {
                          const theme = getSubServiceTheme(service);
                          const isServiceActive = service.status === 'active' || service.status === 'Active';

                          return (
                            <div
                              key={service._id}
                              style={{
                                background: '#FFFFFF',
                                border: '1px solid #E2E8F0',
                                borderRadius: 16,
                                padding: '22px 24px',
                                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
                              }}
                            >
                              {/* Service Header Row */}
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                  <div
                                    style={{
                                      width: 48,
                                      height: 48,
                                      borderRadius: 14,
                                      background: activeCategory === 'sports'
                                        ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
                                        : 'linear-gradient(135deg, #FF3278 0%, #E62065 100%)',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      color: '#FFFFFF',
                                      boxShadow: activeCategory === 'sports'
                                        ? '0 4px 14px rgba(16, 185, 129, 0.28)'
                                        : '0 4px 14px rgba(255, 50, 120, 0.28)',
                                      flexShrink: 0,
                                    }}
                                  >
                                    <ServiceIcon name={service.icon || (activeCategory === 'sports' ? 'badminton' : 'dumbbell')} size={22} color="#FFFFFF" />
                                  </div>

                                  <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                      <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.3px' }}>
                                        {service.name}
                                      </h3>
                                      <span
                                        className={`staff-status-badge ${isServiceActive ? 'on-duty' : 'off-duty'}`}
                                        style={{ cursor: 'pointer' }}
                                        onClick={(e) => handleToggleServiceStatus(service, e)}
                                        title="Click to toggle Landing Page visibility"
                                      >
                                        <span className={`staff-status-dot ${isServiceActive ? 'on-duty' : 'off-duty'}`}></span>
                                        {isServiceActive ? 'LIVE ON LANDING' : 'HIDDEN'}
                                      </span>
                                    </div>
                                    <span style={{ fontSize: '0.74rem', fontWeight: 800, color: activeCategory === 'sports' ? '#10B981' : '#FF3278', letterSpacing: '0.5px' }}>
                                      {theme.tag || (activeCategory === 'sports' ? 'SPORTS FACILITY' : 'FITNESS DISCIPLINE')}
                                    </span>
                                  </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                  {service.tagline && (
                                    <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                                      {service.tagline}
                                    </span>
                                  )}
                                  <div className="discipline-tool-icons" onClick={(e) => e.stopPropagation()}>
                                    <button
                                      type="button"
                                      className="btn-card-tool"
                                      title={isServiceActive ? 'Deactivate from Landing Page' : 'Activate on Landing Page'}
                                      onClick={(e) => handleToggleServiceStatus(service, e)}
                                    >
                                      <i className={`fa-solid ${isServiceActive ? 'fa-eye' : 'fa-eye-slash'}`}></i>
                                    </button>
                                    <button
                                      type="button"
                                      className="btn-card-tool"
                                      title="Edit Service Configuration"
                                      onClick={(e) => handleOpenEditService(service, e)}
                                    >
                                      <i className="fa-solid fa-pen-to-square"></i>
                                    </button>
                                    <button
                                      type="button"
                                      className="btn-card-tool delete"
                                      title="Delete Service"
                                      onClick={(e) => handleDeleteService(service, e)}
                                    >
                                      <i className="fa-solid fa-trash-can"></i>
                                    </button>
                                  </div>
                                </div>
                              </div>

                              {/* Authentic Service Details Bento Grid */}
                              <div className="staff-bento-grid">
                                <div className="staff-info-card">
                                  <span className="staff-card-header-label">
                                    <i className="fa-regular fa-clock" style={{ color: '#10B981' }}></i> OPERATING TIMINGS
                                  </span>
                                  <span className="staff-card-value">{service.timings || '06:00 AM – 10:00 PM'}</span>
                                  <span className="staff-card-sub">Daily Schedule & Floor Access</span>
                                </div>

                                <div className="staff-info-card">
                                  <span className="staff-card-header-label">
                                    <i className="fa-solid fa-users" style={{ color: '#38BDF8' }}></i> SLOT CAPACITY
                                  </span>
                                  <span className="staff-card-value">{service.capacity || 35} Athletes</span>
                                  <span className="staff-card-sub">Concurrent Session Capacity</span>
                                </div>

                                <div className="staff-info-card">
                                  <span className="staff-card-header-label">
                                    <i className="fa-solid fa-ticket" style={{ color: '#F59E0B' }}></i> DAY / SESSION PASS
                                  </span>
                                  <span className="staff-card-value">₹ {Number(service.dayPassPrice || 299).toLocaleString('en-IN')}</span>
                                  <span className="staff-card-sub">Single Drop-in Entry Rate</span>
                                </div>

                                <div className="staff-info-card">
                                  <span className="staff-card-header-label">
                                    <i className="fa-solid fa-calendar-check" style={{ color: '#FF3278' }}></i> MONTHLY MEMBERSHIP
                                  </span>
                                  <span className="staff-card-value">₹ {Number(service.monthlyPrice || 2499).toLocaleString('en-IN')}</span>
                                  <span className="staff-card-sub">Unlimited Monthly Access Pass</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =========================================================
              VIEW 3: ACCOUNT & ADMIN MANAGEMENT (CATEGORY ISOLATED)
              ========================================================= */}
          {activeTab === 'account' && (
            <div className="canvas-view-block">
              <div className="canvas-header-row">
                <div>
                  <h1 className="canvas-main-title">
                    {activeCategory === 'sports'
                      ? 'SPORTS ARENA ADMINISTRATOR & AUTHORITY'
                      : 'FITNESS ADMINISTRATOR & USER AUTHORITY'}
                  </h1>
                  <p className="canvas-sub-desc">
                    {activeCategory === 'sports'
                      ? 'Manage sports venue administrators, turf coordinators, and referee allocations'
                      : 'Manage gym administrators, staff authority, and discipline assignment'}
                  </p>
                </div>
                <button className="btn-topbar-pink" onClick={handleOpenAddAdmin}>
                  {activeCategory === 'sports' ? '+ Add Sports Admin' : '+ Add Administrator'}
                </button>
              </div>

              <div className="pams-modern-table-card">
                <table className="pams-clean-data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '25%' }}>Administrator Profile</th>
                      <th style={{ width: '25%' }}>Email & Contact</th>
                      <th style={{ width: '12%' }}>Role</th>
                      <th style={{ width: '20%' }}>Assigned Service</th>
                      <th style={{ width: '10%' }}>Status</th>
                      <th style={{ width: '8%', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="table-empty-notice">
                          No administrators configured for {activeCategory === 'sports' ? 'Sports Arenas' : 'Gym & Fitness'}. Click "+ Add {activeCategory === 'sports' ? 'Sports Admin' : 'Administrator'}" to create one.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user) => (
                        <tr key={user._id}>
                          <td>
                            <div className="table-user-cell">
                              <div className="table-user-avatar" style={{ background: activeCategory === 'sports' ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)' : undefined }}>
                                {user.name?.charAt(0).toUpperCase() || 'A'}
                              </div>
                              <strong>{user.name}</strong>
                            </div>
                          </td>
                          <td>
                            <div className="table-email-text">{user.email}</div>
                            {user.phone && <div className="table-phone-text">{user.phone}</div>}
                          </td>
                          <td>
                            <span className={`table-role-chip ${user.role}`}>
                              {user.role === 'superadmin' ? 'SUPER ADMIN' : 'ADMIN'}
                            </span>
                          </td>
                          <td>
                            <span className="table-service-pill">
                              {getServiceDisplayName(user)}
                            </span>
                          </td>
                          <td>
                            <span className={`table-status-pill ${user.status}`}>
                              {user.status?.toUpperCase()}
                            </span>
                          </td>
                          <td>
                            <div className="table-actions-cell">
                              <button
                                type="button"
                                className="btn-tbl-tool"
                                title="Edit Administrator Details (Fix Email Spelling & Resend)"
                                onClick={() => handleOpenEditAdmin(user)}
                              >
                                <i className="fa-solid fa-pen-to-square" style={{ color: '#38BDF8' }}></i>
                              </button>
                              <button
                                type="button"
                                className="btn-tbl-tool"
                                title="Resend Login Credentials Email"
                                onClick={() => handleResendCredentials(user)}
                              >
                                <i className="fa-solid fa-paper-plane anim-icon-pulse" style={{ color: activeCategory === 'sports' ? '#10B981' : '#FF3278' }}></i>
                              </button>
                              <button
                                type="button"
                                className="btn-tbl-tool"
                                title="Cycle Service (Gym & Fitness <-> Sports Arenas)"
                                title="Cycle Service (Gym <-> Sports)"
                                onClick={() => handleCycleService(user)}
                              >
                                <i className="fa-solid fa-arrows-rotate anim-icon-spin-slow"></i>
                              </button>
                              <button
                                type="button"
                                className="btn-tbl-tool"
                                title={user.status === 'active' ? 'Suspend Account' : 'Activate Account'}
                                onClick={() => handleToggleUserStatus(user)}
                              >
                                <i className="fa-solid fa-lock"></i>
                              </button>
                              <button
                                type="button"
                                className="btn-tbl-tool delete"
                                title="Delete Account"
                                onClick={() => handleDeleteUser(user)}
                              >
                                <i className="fa-solid fa-trash-can"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 4: ADD ADMINISTRATOR (NATIVE PAGE VIEW)
              ========================================================= */}
          {activeTab === 'add-admin' && (
            <div className="pams-add-admin-canvas" style={{ maxWidth: 820 }}>
              <div className="canvas-breadcrumb-nav" style={{ marginBottom: 20 }}>
                <button
                  type="button"
                  className="btn-breadcrumb-back-pink"
                  onClick={() => setActiveTab('account')}
                >
                  ← Back to Administrators
                </button>
                <span className="service-pill-status">ACCESS CONTROL PROVISIONING</span>
              </div>

              <div className="pams-clean-form-card">
                <h2 className="clean-form-title">
                  {activeCategory === 'sports'
                    ? 'Add Sports Arena Administrator'
                    : 'Add Administrator & Assign Service'}
                </h2>
                <p className="clean-form-desc">
                  Configure administrator credentials, automated security dispatch, and assign operational discipline scope.
                </p>

                <form onSubmit={handleCreateUser} className="clean-form-stack">
                  <div className="clean-form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder={activeCategory === 'sports' ? 'e.g. Ramesh Reddy (Turf Admin)' : 'e.g. Vikram Sharma'}
                      value={newUserForm.name}
                      onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                    />
                  </div>

                  <div className="clean-form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder={activeCategory === 'sports' ? 'sportsadmin@pamsfitness.com' : 'admin@pamsfitness.com'}
                      value={newUserForm.email}
                      onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    />
                  </div>

                  <div className="clean-form-group">
                    <label>Phone Number (Optional)</label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={newUserForm.phone}
                      onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                    />
                  </div>

                  <div className="clean-form-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label style={{ margin: 0 }}>Auto-Generated System Password</label>
                      <button
                        type="button"
                        className="btn-regenerate-pink"
                        onClick={() => setNewUserForm({ ...newUserForm, password: generateRandomPassword() })}
                      >
                        <i className="fa-solid fa-arrows-rotate anim-icon-spin-slow" style={{ marginRight: 5 }}></i> Regenerate Key
                      </button>
                    </div>

                    <div className="clean-password-vault">
                      <code className="password-raw-code">{newUserForm.password}</code>
                      <button
                        type="button"
                        className="btn-copy-code"
                        onClick={handleCopyPassword}
                      >
                        {copiedPassword ? (
                          <>
                            <i className="fa-solid fa-check anim-icon-bounce" style={{ color: '#10B981', marginRight: 5 }}></i> Copied
                          </>
                        ) : (
                          <>
                            <i className="fa-solid fa-copy anim-icon-pulse" style={{ marginRight: 5 }}></i> Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="clean-form-group">
                    <label>Role & Operational Authority *</label>
                    <select
                      value="admin"
                      disabled
                      style={{ background: '#F8FAFC', cursor: 'not-allowed', color: '#10B981', fontWeight: 700 }}
                    >
                      <option value="admin">🛡️ Administrator (Operational & Management Studio)</option>
                    </select>
                    <span className="clean-hint-text">
                      Super Admin has authority to create Administrators only. Receptionists and Coaches are appointed by Domain Administrators.
                    </span>
                  </div>

                  <div className="clean-form-group">
                    <label>Assign Service Discipline *</label>
                    <select
                      value={newUserForm.assignedService}
                      onChange={(e) => setNewUserForm({ ...newUserForm, assignedService: e.target.value })}
                    >
                      <option value="fitness">🏋️ Gym & Fitness</option>
                      <option value="sports">🏸 Sports Arenas</option>
                    </select>
                    <span className="clean-hint-text">
                      The assigned personnel will receive operational access restricted to this service discipline.
                    </span>
                  </div>

                  <div className="clean-form-actions">
                    <button type="submit" className="btn-topbar-pink" style={{ flex: 1, padding: '13px 24px', borderRadius: 8 }}>
                      Create Administrator & Dispatch Credentials via SMTP
                    </button>
                    <button
                      type="button"
                      className="btn-cancel-light"
                      onClick={() => setActiveTab('account')}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 5: SETTINGS & SECURITY (CHANGE PASSWORD)
              ========================================================= */}
          {activeTab === 'settings' && (
            <div className="canvas-view-block" style={{ width: '100%' }}>
              <div className="canvas-header-row" style={{ marginBottom: 24 }}>
                <div>
                  <h1 className="canvas-main-title">SUPER ADMIN SETTINGS & SECURITY</h1>
                  <p className="canvas-sub-desc">
                    Manage your Super Admin account credentials and update your login password
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 1fr) minmax(380px, 1.6fr)', gap: 24, alignItems: 'stretch', width: '100%' }}>
                {/* Account Summary Card */}
                <div className="pams-modern-table-card" style={{ padding: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
                      <div
                        className="table-user-avatar"
                        style={{
                          width: 54,
                          height: 54,
                          fontSize: '1.25rem',
                          background: activeCategory === 'sports'
                            ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
                            : 'linear-gradient(135deg, #FF3278 0%, #E62065 100%)',
                        }}
                      >
                        {(currentUser?.name || 'S').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, color: '#0F172A' }}>
                          {currentUser?.name || 'Super Admin'}
                        </h3>
                        <span className="table-role-chip superadmin" style={{ marginTop: 6, display: 'inline-block' }}>
                          SUPER ADMIN
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, borderTop: '1px solid #F1F5F9', paddingTop: 18 }}>
                      <div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Email Address</div>
                        <div style={{ fontSize: '0.90rem', fontWeight: 600, color: '#0F172A', marginTop: 4 }}>
                          {currentUser?.email || 'superadmin@pams.in'}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Access Authority</div>
                        <div style={{ fontSize: '0.90rem', fontWeight: 600, color: '#059669', marginTop: 4 }}>
                          Full System Control (Gym & Sports)
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: 24,
                      padding: '12px 14px',
                      borderRadius: 10,
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      fontSize: '0.78rem',
                      color: '#64748B',
                      lineHeight: 1.5,
                    }}
                  >
                    <strong style={{ color: '#0F172A', display: 'block', marginBottom: 4 }}>
                      <i className="fa-solid fa-shield-halved" style={{ marginRight: 6, color: activeCategory === 'sports' ? '#10B981' : '#FF3278' }}></i>
                      Password Guidelines
                    </strong>
                    Use at least 6 characters with a mix of letters and numbers for stronger security.
                  </div>
                </div>

                {/* Change Password Card */}
                <div className="pams-modern-table-card" style={{ padding: '24px 28px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        background: activeCategory === 'sports' ? '#ECFDF5' : '#FFF1F2',
                        color: activeCategory === 'sports' ? '#10B981' : '#FF3278',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1rem',
                      }}
                    >
                      <i className="fa-solid fa-key"></i>
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0F172A' }}>
                        Change Password
                      </h3>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748B' }}>
                        Update your password to keep your Super Admin account secure
                      </p>
                    </div>
                  </div>

                  {settingsPasswordError && (
                    <div
                      style={{
                        background: '#FEF2F2',
                        border: '1px solid #FECACA',
                        color: '#DC2626',
                        padding: '10px 14px',
                        borderRadius: 8,
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        marginBottom: 16,
                      }}
                    >
                      <i className="fa-solid fa-circle-exclamation" style={{ marginRight: 6 }}></i>
                      {settingsPasswordError}
                    </div>
                  )}

                  {settingsPasswordSuccess && (
                    <div
                      style={{
                        background: '#ECFDF5',
                        border: '1px solid #A7F3D0',
                        color: '#047857',
                        padding: '10px 14px',
                        borderRadius: 8,
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        marginBottom: 16,
                      }}
                    >
                      <i className="fa-solid fa-circle-check" style={{ marginRight: 6 }}></i>
                      {settingsPasswordSuccess}
                    </div>
                  )}

                  <form onSubmit={handleSuperAdminChangePassword} className="clean-form-stack">
                    <div className="clean-form-group">
                      <label>Current Password *</label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showPwdFields.current ? 'text' : 'password'}
                          placeholder="Enter your current password"
                          value={settingsPasswordForm.currentPassword}
                          onChange={(e) => setSettingsPasswordForm({ ...settingsPasswordForm, currentPassword: e.target.value })}
                          style={{ width: '100%', paddingRight: 40, boxSizing: 'border-box' }}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPwdFields({ ...showPwdFields, current: !showPwdFields.current })}
                          style={{
                            position: 'absolute',
                            right: 10,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'transparent',
                            border: 'none',
                            color: '#64748B',
                            cursor: 'pointer',
                          }}
                          title={showPwdFields.current ? 'Hide' : 'Show'}
                        >
                          <i className={`fa-solid ${showPwdFields.current ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </button>
                      </div>
                    </div>

                    <div className="clean-form-group">
                      <label>New Password *</label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showPwdFields.new ? 'text' : 'password'}
                          placeholder="Minimum 6 characters"
                          value={settingsPasswordForm.newPassword}
                          onChange={(e) => setSettingsPasswordForm({ ...settingsPasswordForm, newPassword: e.target.value })}
                          style={{ width: '100%', paddingRight: 40, boxSizing: 'border-box' }}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPwdFields({ ...showPwdFields, new: !showPwdFields.new })}
                          style={{
                            position: 'absolute',
                            right: 10,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'transparent',
                            border: 'none',
                            color: '#64748B',
                            cursor: 'pointer',
                          }}
                          title={showPwdFields.new ? 'Hide' : 'Show'}
                        >
                          <i className={`fa-solid ${showPwdFields.new ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </button>
                      </div>
                    </div>

                    <div className="clean-form-group">
                      <label>Confirm New Password *</label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showPwdFields.confirm ? 'text' : 'password'}
                          placeholder="Re-enter new password"
                          value={settingsPasswordForm.confirmPassword}
                          onChange={(e) => setSettingsPasswordForm({ ...settingsPasswordForm, confirmPassword: e.target.value })}
                          style={{ width: '100%', paddingRight: 40, boxSizing: 'border-box' }}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPwdFields({ ...showPwdFields, confirm: !showPwdFields.confirm })}
                          style={{
                            position: 'absolute',
                            right: 10,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'transparent',
                            border: 'none',
                            color: '#64748B',
                            cursor: 'pointer',
                          }}
                          title={showPwdFields.confirm ? 'Hide' : 'Show'}
                        >
                          <i className={`fa-solid ${showPwdFields.confirm ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </button>
                      </div>
                    </div>

                    <div style={{ marginTop: 8 }}>
                      <button
                        type="submit"
                        className="btn-topbar-pink"
                        disabled={settingsPasswordLoading}
                        style={{
                          width: '100%',
                          padding: '12px 20px',
                          borderRadius: 8,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textAlign: 'center',
                          background: activeCategory === 'sports' ? '#10B981' : undefined,
                          opacity: settingsPasswordLoading ? 0.7 : 1,
                        }}
                      >
                        {settingsPasswordLoading ? 'Updating Password...' : 'Update Password'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          </main>
      </div>

      {/* ===================================================================
          MODAL: ADD / EDIT SERVICE
          =================================================================== */}
      {isServiceModalOpen && (
        <div className="pams-modern-modal-backdrop" onClick={() => setIsServiceModalOpen(false)}>
          <div className="pams-modern-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top-header">
              <div>
                <span className="modal-tag-pink">SERVICE ARCHITECTURE</span>
                <h2 className="modal-main-title">
                  {editingServiceId
                    ? 'Edit Service Configuration'
                    : activeCategory === 'sports'
                    ? 'Add New Sports Arena Discipline'
                    : 'Add New Service Discipline'}
                </h2>
                <p className="modal-sub-title">Configure operational capacity, vector branding, and schedule parameters</p>
              </div>
              <button type="button" className="btn-close-modal" onClick={() => setIsServiceModalOpen(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveService} className="clean-form-stack" style={{ marginTop: 20 }}>
              <div className="clean-form-group">
                <label>Discipline Category</label>
                <select
                  value={serviceForm.category}
                  onChange={(e) => {
                    const nextCat = e.target.value;
                    const defaultIcon = nextCat === 'sports' ? 'badminton' : 'dumbbell';
                    const preset = SUB_SERVICE_PRESETS[defaultIcon];
                    setServiceForm({
                      ...serviceForm,
                      category: nextCat,
                      icon: defaultIcon,
                      name: preset?.name || '',
                      tagline: preset?.tagline || '',
                      timings: preset?.timings || (nextCat === 'sports' ? '05:30 AM – 11:00 PM' : '06:00 AM – 10:00 PM'),
                      capacity: preset?.capacity || 40,
                      dayPassPrice: preset?.dayPassPrice || 299,
                      monthlyPrice: preset?.monthlyPrice || 2499,
                    });
                  }}
                >
                  <option value="fitness">Gym & Fitness Sub-Services</option>
                  <option value="sports">Sports Arenas</option>
                </select>
              </div>

              <div className="clean-form-group">
                <label>Select {serviceForm.category === 'sports' ? 'Sports Arena' : 'Gym Sub-Service'} Emblem</label>
                <div className="clean-vector-picker-grid">
                  {VECTOR_ICONS.filter((ico) => ico.category === (serviceForm.category || activeCategory)).map((ico) => {
                    const isSelected = serviceForm.icon === ico.id;
                    const themeColor = (serviceForm.category || activeCategory) === 'sports' ? '#10B981' : '#FF3278';
                    return (
                      <div
                        key={ico.id}
                        className={`picker-choice-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          const preset = SUB_SERVICE_PRESETS[ico.id];
                          setServiceForm((prev) => ({
                            ...prev,
                            icon: ico.id,
                            name: !prev.name.trim() || Object.values(SUB_SERVICE_PRESETS).some(p => p.name.toLowerCase() === prev.name.toLowerCase()) ? (preset?.name || prev.name) : prev.name,
                            tagline: !prev.tagline.trim() || Object.values(SUB_SERVICE_PRESETS).some(p => p.tagline.toLowerCase() === prev.tagline.toLowerCase()) ? (preset?.tagline || prev.tagline) : prev.tagline,
                            timings: preset?.timings || prev.timings,
                            capacity: preset?.capacity || prev.capacity,
                            dayPassPrice: preset?.dayPassPrice || prev.dayPassPrice,
                            monthlyPrice: preset?.monthlyPrice || prev.monthlyPrice,
                          }));
                        }}
                      >
                        <ServiceIcon name={ico.id} size={22} color={isSelected ? themeColor : '#7E8494'} />
                        <span>{ico.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="clean-form-group">
                <label>Service / Sub-Service Name *</label>
                <input
                  type="text"
                  required
                  placeholder={serviceForm.category === 'sports' ? 'e.g. Badminton Arena Court Alpha, Floodlit Cricket Turf' : 'e.g. Zumba Fitness Studio, Cardio & HIIT Zone'}
                  value={serviceForm.name}
                  onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                />
              </div>

              <div className="clean-form-group">
                <label>Tagline / Headline</label>
                <input
                  type="text"
                  placeholder={serviceForm.category === 'sports' ? 'e.g. 6 Synthetic Courts, BWF Approved Mat & Coaching' : 'e.g. High-Energy Latin Cardio, Dance Workouts & Toning'}
                  value={serviceForm.tagline}
                  onChange={(e) => setServiceForm({ ...serviceForm, tagline: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="clean-form-group">
                  <label>Operational Hours</label>
                  <input
                    type="text"
                    placeholder="06:00 AM – 10:00 PM"
                    value={serviceForm.timings}
                    onChange={(e) => setServiceForm({ ...serviceForm, timings: e.target.value })}
                  />
                </div>
                <div className="clean-form-group">
                  <label>Capacity (Slots / Session)</label>
                  <input
                    type="number"
                    placeholder="40"
                    value={serviceForm.capacity}
                    onChange={(e) => setServiceForm({ ...serviceForm, capacity: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="clean-form-group">
                  <label>Day Pass Price (₹)</label>
                  <input
                    type="number"
                    placeholder="299"
                    value={serviceForm.dayPassPrice || ''}
                    onChange={(e) => setServiceForm({ ...serviceForm, dayPassPrice: Number(e.target.value) })}
                  />
                </div>
                <div className="clean-form-group">
                  <label>Monthly Pass Price (₹)</label>
                  <input
                    type="number"
                    placeholder="2499"
                    value={serviceForm.monthlyPrice || ''}
                    onChange={(e) => setServiceForm({ ...serviceForm, monthlyPrice: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="clean-form-group">
                <label>Status</label>
                <select
                  value={serviceForm.status}
                  onChange={(e) => setServiceForm({ ...serviceForm, status: e.target.value })}
                >
                  <option value="active">Active (Live in Arena)</option>
                  <option value="inactive">Inactive (Hidden)</option>
                </select>
              </div>

              <div className="clean-form-actions">
                <button type="submit" className="btn-topbar-pink" style={{ flex: 1, borderRadius: 8 }}>
                  {editingServiceId ? 'Save & Update Service' : 'Create & Publish Service'}
                </button>
                <button type="button" className="btn-cancel-light" onClick={() => setIsServiceModalOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL: EDIT ADMINISTRATOR (FIX EMAIL / NAME / RESEND)
          =================================================================== */}
      {isEditAdminModalOpen && editingAdminUser && (
        <div className="pams-modern-modal-backdrop" onClick={() => setIsEditAdminModalOpen(false)}>
          <div className="pams-modern-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 580 }}>
            <div className="modal-top-header">
              <div>
                <span className="modal-tag-pink">ADMINISTRATOR DIRECTORY</span>
                <h2 className="modal-main-title">Edit Administrator & Email</h2>
                <p className="modal-sub-title">Correct email spelling mistakes, update credentials, and re-dispatch access emails.</p>
              </div>
              <button type="button" className="btn-close-modal" onClick={() => setIsEditAdminModalOpen(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditAdmin} className="clean-form-stack" style={{ marginTop: 20 }}>
              <div className="clean-form-group">
                <label>Administrator Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jayanth"
                  value={editAdminForm.name}
                  onChange={(e) => setEditAdminForm({ ...editAdminForm, name: e.target.value })}
                />
              </div>

              <div className="clean-form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ margin: 0 }}>Official Email Address (Credentials Destination) *</label>
                  <span style={{ fontSize: 11, color: activeCategory === 'sports' ? '#10B981' : '#FF3278', fontWeight: 700 }}>SMTP DISPATCH TARGET</span>
                </div>
                <input
                  type="email"
                  required
                  placeholder="jayanthjeswanth9@gmail.com"
                  value={editAdminForm.email}
                  onChange={(e) => setEditAdminForm({ ...editAdminForm, email: e.target.value })}
                  style={{ borderColor: activeCategory === 'sports' ? 'rgba(16, 185, 129, 0.4)' : 'rgba(255, 50, 120, 0.4)' }}
                />
                <span className="clean-hint-text">
                  If there was a typo/spelling mistake, enter the corrected email above. Fresh login credentials will be dispatched.
                </span>
              </div>

              <div className="clean-form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={editAdminForm.phone}
                  onChange={(e) => setEditAdminForm({ ...editAdminForm, phone: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="clean-form-group">
                  <label>Assigned Service Discipline</label>
                  <select
                    value={editAdminForm.assignedService}
                    onChange={(e) => setEditAdminForm({ ...editAdminForm, assignedService: e.target.value })}
                  >
                    <option value="fitness">🏋️ Gym & Fitness</option>
                    <option value="sports">🏸 Sports Arenas</option>
                  </select>
                </div>

                <div className="clean-form-group">
                  <label>Account Status</label>
                  <select
                    value={editAdminForm.status}
                    onChange={(e) => setEditAdminForm({ ...editAdminForm, status: e.target.value })}
                  >
                    <option value="active">Active (Full Access)</option>
                    <option value="suspended">Suspended (Locked)</option>
                  </select>
                </div>
              </div>

              <div className="clean-form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ margin: 0 }}>Optional: Reset Password</label>
                  <button
                    type="button"
                    className="btn-regenerate-pink"
                    onClick={() => setEditAdminForm({ ...editAdminForm, password: generateRandomPassword() })}
                  >
                    <i className="fa-solid fa-arrows-rotate anim-icon-spin-slow" style={{ marginRight: 5 }}></i> Generate Key
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Leave blank to keep current password, or enter new password"
                  value={editAdminForm.password}
                  onChange={(e) => setEditAdminForm({ ...editAdminForm, password: e.target.value })}
                />
              </div>

              <div className="clean-form-group" style={{ background: activeCategory === 'sports' ? 'rgba(16, 185, 129, 0.06)' : 'rgba(255, 50, 120, 0.06)', padding: '12px 14px', borderRadius: 8, border: `1px solid ${activeCategory === 'sports' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 50, 120, 0.2)'}` }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', margin: 0 }}>
                  <input
                    type="checkbox"
                    checked={editAdminForm.sendEmail}
                    onChange={(e) => setEditAdminForm({ ...editAdminForm, sendEmail: e.target.checked })}
                    style={{ width: 18, height: 18, accentColor: activeCategory === 'sports' ? '#10B981' : '#FF3278' }}
                  />
                  <span style={{ fontSize: 13, color: '#1E2024', fontWeight: 600 }}>
                    Automatically send fresh credentials email to this address via SMTP
                  </span>
                </label>
              </div>

              <div className="clean-form-actions">
                <button type="submit" className="btn-topbar-pink" style={{ flex: 1, borderRadius: 8, padding: '13px 24px' }}>
                  Save Updates & Dispatch Email
                </button>
                <button type="button" className="btn-cancel-light" onClick={() => setIsEditAdminModalOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboard;
