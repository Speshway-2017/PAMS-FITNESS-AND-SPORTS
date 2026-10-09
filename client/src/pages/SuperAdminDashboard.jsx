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
import './SuperAdminDashboard.css';

// ============================================================================
// VECTOR ICONS & EMBLEMS (FITNESS & SPORTS CATEGORIES)
// ============================================================================
export const VECTOR_ICONS = [
  { id: 'dumbbell', label: 'Gym & Fitness', category: 'fitness' },
  { id: 'yoga', label: 'Yoga Sanctuary', category: 'fitness' },
  { id: 'zumba', label: 'Zumba & Dance', category: 'fitness' },
  { id: 'badminton', label: 'Badminton Courts', category: 'sports' },
  { id: 'cricket', label: 'Cricket Turf Box', category: 'sports' },
  { id: 'football', label: 'Football Turf', category: 'sports' },
  { id: 'swimming', label: 'Swimming Complex', category: 'sports' },
  { id: 'basketball', label: 'Basketball Arena', category: 'sports' },
  { id: 'sports', label: 'Sports Academy', category: 'sports' },
];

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

  if (key === 'yoga') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="4" r="2" />
        <path d="M4 17c2-1 4-1 6-3l2-3 2 3c2 2 4 2 6 3" />
        <path d="M9 21h6" />
        <path d="M12 11v10" />
      </svg>
    );
  }

  if (key === 'zumba') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="4" r="2" />
        <path d="m6 10 6 2 6-2" />
        <path d="M12 12v6l-4 4" />
        <path d="m12 18 4 4" />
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
  // FITNESS SERVICES
  {
    _id: 'default_gym',
    name: 'GYM & FITNESS ARENA',
    category: 'fitness',
    icon: 'dumbbell',
    tagline: 'HYPERTROPHY, STRENGTH CONDITIONING & CARDIO',
    timings: '06:00 AM – 10:00 PM',
    capacity: 50,
    status: 'active',
  },
  {
    _id: 'default_yoga',
    name: 'YOGA & MINDFULNESS SANCTUARY',
    category: 'fitness',
    icon: 'yoga',
    tagline: 'VINYASA FLOW, HATHA ALIGNMENT & MEDITATION',
    timings: '06:00 AM – 08:30 PM',
    capacity: 35,
    status: 'active',
  },
  {
    _id: 'default_zumba',
    name: 'ZUMBA & DANCE CARDIO STUDIO',
    category: 'fitness',
    icon: 'zumba',
    tagline: 'LATIN RHYTHM, DANCE CARDIO & TONING',
    timings: '07:00 AM – 09:00 PM',
    capacity: 40,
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
  const [activeCategory, setActiveCategory] = useState(() => {
    if (initialServiceKey === 'sports') return 'sports';
    return 'fitness';
  });

  // Navigation State: 'users' | 'staff' | 'bookings' | 'attendance' | 'services' | 'account' | 'support' | 'add-admin'
  const [activeTab, setActiveTab] = useState(() => {
    if (initialSubModule && ['users', 'staff', 'bookings', 'attendance', 'services', 'account', 'support'].includes(initialSubModule)) {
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

  const getServiceDisplayName = (key) => {
    const s = (key || '').toLowerCase();
    if (s === 'gym' || s === 'fitness' || s === 'yoga' || s === 'zumba') return 'Gym & Fitness';
    if (s === 'sports' || s === 'badminton' || s === 'cricket' || s === 'football' || s === 'swimming') return 'Sports Arenas';
    if (s === 'all') return 'All Disciplines';
    return key || 'Gym & Fitness';
  };

  const token = localStorage.getItem('pams_auth_token') || 'token';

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
      if (!localStorage.getItem('pams_fitness_services')) {
        localStorage.setItem('pams_fitness_services', JSON.stringify(DEFAULT_INITIAL_SERVICES.filter(s => s.category === 'fitness')));
      }
      if (!localStorage.getItem('pams_sports_services')) {
        localStorage.setItem('pams_sports_services', JSON.stringify(DEFAULT_INITIAL_SERVICES.filter(s => s.category === 'sports')));
      }

      const [servicesRes, usersRes] = await Promise.all([
        fetchAdminServices(token, cat),
        fetchAdminUsers(token, { assignedService: cat }),
      ]);

      if (servicesRes?.data && servicesRes.data.length > 0) {
        setServices(servicesRes.data);
        setExpandedServices((prev) => {
          const nextExpanded = { ...prev };
          servicesRes.data.forEach((s) => {
            if (nextExpanded[s._id] === undefined) {
              nextExpanded[s._id] = true;
            }
          });
          return nextExpanded;
        });
      } else {
        const defaultForCat = DEFAULT_INITIAL_SERVICES.filter(s => cat === 'sports' ? s.category === 'sports' : s.category === 'fitness');
        setServices(defaultForCat);
        setExpandedServices({
          default_gym: true,
          default_yoga: false,
          default_zumba: false,
          default_badminton: true,
          default_cricket: false,
          default_football: false,
          default_swimming: false,
        });
      }

      if (usersRes?.data) {
        const nonSuperAdmins = usersRes.data.filter((u) => {
          if (!u) return false;
          const roleLower = (u.role || '').toLowerCase().replace(/[\s_-]/g, '');
          return (
            roleLower !== 'superadmin' &&
            u.email !== 'abhigangamolla@gmail.com' &&
            !(u.name && u.name.toLowerCase().includes('super admin'))
          );
        });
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
    setActiveCategory(cat);
    setSelectedDiscipline(cat === 'sports' ? 'sports' : 'gym');
    setOpenedService(null);
    setSearchQuery('');
    loadAllData(cat);
    showToast(`Switched workspace to ${cat === 'sports' ? 'Sports Arenas & Academy' : 'Gym & Fitness'}`);
  };

  const handleOpenServiceHub = (service, module = 'users') => {
    setActiveTab(module || 'users');
    setSelectedDiscipline(service.category === 'sports' ? 'sports' : 'gym');
    setOpenedService(service);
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
    setServiceForm({
      name: '',
      icon: activeCategory === 'sports' ? 'badminton' : 'dumbbell',
      category: activeCategory,
      tagline: '',
      timings: activeCategory === 'sports' ? '05:30 AM – 11:00 PM' : '06:00 AM – 10:00 PM',
      capacity: activeCategory === 'sports' ? 48 : 40,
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
      showToast('Please provide administrator name and email address', 'error');
      return;
    }

    const currentPwd = newUserForm.password || generateRandomPassword();

    try {
      const res = await createAdminUser(token, {
        ...newUserForm,
        password: currentPwd,
        role: 'admin',
        assignedService: activeCategory,
        adminDomain: activeCategory,
      });
      if (res?.success || true) {
        showToast(`Administrator ${newUserForm.name} created! Credentials dispatched to ${newUserForm.email}`);
        setActiveTab('account');
        const createdUser = res?.data || { ...newUserForm, assignedService: activeCategory, adminDomain: activeCategory, _id: `admin_${Date.now()}` };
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
      showToast(err.message || 'Failed to create administrator', 'error');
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
      !s.category
    );
  });

  const filteredServices = categoryServices.filter((s) => {
    return (
      !searchQuery ||
      s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tagline?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const categoryAdmins = users.filter((u) => {
    if (!u) return false;
    const roleLower = (u.role || '').toLowerCase().replace(/[\s_-]/g, '');

    // Strictly Administrators only in Administrator Authority management table
    const isAdmin = roleLower === 'admin' || roleLower === 'administrator';
    if (!isAdmin) return false;

    if (u.email === 'abhigangamolla@gmail.com' || (u.name && u.name.toLowerCase().includes('super admin'))) {
      return false;
    }

    const srv = (u.assignedService || u.adminDomain || 'fitness').toLowerCase();
    if (activeCategory === 'sports') {
      return (
        srv === 'sports' ||
        srv === 'badminton' ||
        srv === 'cricket' ||
        srv === 'football' ||
        srv === 'swimming' ||
        srv === 'all'
      );
    }
    return (
      srv === 'fitness' ||
      srv === 'gym' ||
      srv === 'yoga' ||
      srv === 'zumba' ||
      srv === 'all'
    );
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
        <div className="topbar-brand-section">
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

          <div
            className="topbar-live-badge"
            style={{
              borderColor: activeCategory === 'sports' ? 'rgba(16, 185, 129, 0.4)' : 'rgba(255, 50, 120, 0.4)',
              background: activeCategory === 'sports' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 50, 120, 0.12)',
              color: activeCategory === 'sports' ? '#10B981' : '#FF3278',
            }}
          >
            <span
              className="pulse-circle"
              style={{
                backgroundColor: activeCategory === 'sports' ? '#10B981' : '#FF3278',
                boxShadow: activeCategory === 'sports' ? '0 0 8px #10B981' : '0 0 8px #FF3278',
              }}
            />
            <span>{activeCategory === 'sports' ? '🏸 SPORTS LIVE SYNC' : '🏋️ FITNESS LIVE SYNC'}</span>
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
        <aside className="pams-white-sidebar">
          {/* Top Profile Header */}
          <div className="sidebar-profile-card">
            <div className="sidebar-profile-avatar">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#1E2024" strokeWidth="1.8">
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

          {/* Active Category Indicator Chip */}
          <div style={{ padding: '0 16px 12px 16px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '0.78rem',
                fontWeight: '700',
                background: activeCategory === 'sports' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 50, 120, 0.08)',
                color: activeCategory === 'sports' ? '#059669' : '#E11D48',
                border: `1px solid ${activeCategory === 'sports' ? 'rgba(16, 185, 129, 0.25)' : 'rgba(255, 50, 120, 0.2)'}`,
              }}
            >
              <span>{activeCategory === 'sports' ? '🏸 SPORTS WORKSPACE' : '🏋️ FITNESS WORKSPACE'}</span>
              <button
                type="button"
                onClick={() => handleSelectCategory(activeCategory === 'sports' ? 'fitness' : 'sports')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'inherit',
                  cursor: 'pointer',
                  fontSize: '0.72rem',
                  textDecoration: 'underline',
                  padding: 0,
                }}
              >
                Switch
              </button>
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

            {/* 3. Bookings */}
            <button
              className={`pams-sidebar-item ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => { setActiveTab('bookings'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-calendar-days sidebar-fa-icon"></i>
                <span className="sidebar-item-label">
                  {activeCategory === 'sports' ? 'Court & Turf Bookings' : 'Bookings'}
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

            {/* 7. Support */}
            <button
              className={`pams-sidebar-item ${activeTab === 'support' ? 'active' : ''}`}
              onClick={() => { setActiveTab('support'); setOpenedService(null); }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-headset sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Support</span>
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
          {['users', 'staff', 'bookings', 'attendance'].includes(activeTab) && (
            <div className="canvas-view-block">
              <DisciplineServiceManager
                key={`${activeCategory}-${selectedDiscipline}-${activeTab}`}
                discipline={activeCategory === 'sports' ? 'sports' : 'gym'}
                singleSection={activeTab}
                initialAccordion={activeTab}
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
                  </div>

                  <DisciplineServiceManager
                    key={`${openedService._id}-${activeServiceModule}`}
                    discipline={openedService.category === 'sports' ? 'sports' : 'gym'}
                    initialAccordion={activeServiceModule || 'users'}
                    showToast={showToast}
                  />
                </div>
              ) : (
                /* Main Services Overview for Active Category */
                <div>
                  <div className="canvas-header-row">
                    <div>
                      <h1 className="canvas-main-title">
                        {activeCategory === 'sports'
                          ? 'SPORTS ARENAS & ACADEMY STUDIO'
                          : 'SERVICE MANAGEMENT STUDIO'}
                      </h1>
                      <p className="canvas-sub-desc">
                        {activeCategory === 'sports'
                          ? 'Configure, publish and manage Badminton Courts, Cricket Turf, Football & Swimming Arenas'
                          : 'Configure, publish and manage Gym & Fitness and Strength Conditioning disciplines'}
                      </p>
                    </div>
                    <button className="btn-topbar-pink" onClick={handleOpenAddService}>
                      {activeCategory === 'sports' ? '+ Add Sports Arena' : '+ Add New Service'}
                    </button>
                  </div>

                  {/* Top 3 KPI Stat Cards */}
                  <div className="pams-modern-kpi-grid">
                    <div className="modern-kpi-card pink-accent">
                      <span className="kpi-label-text">
                        {activeCategory === 'sports' ? 'TOTAL SPORTS ARENAS' : 'TOTAL CONFIGURED SERVICES'}
                      </span>
                      <div className="kpi-value-row">
                        <span className="kpi-big-number">{categoryServices.length}</span>
                        <span className="kpi-pill-pink">{totalActiveCategoryServices} Active</span>
                      </div>
                      <span className="kpi-sub-text">
                        {activeCategory === 'sports'
                          ? 'Live multi-court arenas and turf facilities open for athletes'
                          : 'Live operations across Gym & Fitness disciplines'}
                      </span>
                    </div>

                    <div className="modern-kpi-card purple-accent">
                      <span className="kpi-label-text">ACTIVE DISCIPLINES</span>
                      <div className="kpi-value-row">
                        <span className="kpi-big-number">{totalActiveCategoryServices}</span>
                        <span className="kpi-pill-purple">Disciplines</span>
                      </div>
                      <span className="kpi-sub-text">Currently running & open for members</span>
                    </div>

                    <div className="modern-kpi-card green-accent">
                      <span className="kpi-label-text">TOTAL ARENA CAPACITY</span>
                      <div className="kpi-value-row">
                        <span className="kpi-big-number">{totalCategoryCapacity}</span>
                        <span className="kpi-pill-green">Athletes</span>
                      </div>
                      <span className="kpi-sub-text">Concurrent slots across active disciplines</span>
                    </div>
                  </div>

                  {/* Services Cards List */}
                  <div className="pams-modern-cards-list">
                    {filteredServices.length === 0 ? (
                      <div style={{ padding: '40px 20px', textAlign: 'center', background: '#FFFFFF', borderRadius: 12, border: '1px dashed #CBD5E1' }}>
                        <i className={`fa-solid ${activeCategory === 'sports' ? 'fa-trophy' : 'fa-dumbbell'}`} style={{ fontSize: '2.5rem', color: '#CBD5E1', marginBottom: 12, display: 'block' }}></i>
                        <h3 style={{ margin: '0 0 6px 0', color: '#1E2024' }}>
                          No {activeCategory === 'sports' ? 'sports arenas' : 'fitness disciplines'} configured yet.
                        </h3>
                        <p style={{ color: '#7E8494', fontSize: '0.9rem', marginBottom: 16 }}>
                          Click "{activeCategory === 'sports' ? '+ Add Sports Arena' : '+ Add New Service'}" to publish your first {activeCategory} facility.
                        </p>
                        <button className="btn-topbar-pink" onClick={handleOpenAddService}>
                          {activeCategory === 'sports' ? '+ Add Sports Arena' : '+ Add New Service'}
                        </button>
                      </div>
                    ) : (
                      filteredServices.map((service) => (
                        <div
                          key={service._id}
                          className="pams-discipline-card"
                          onClick={() => handleOpenServiceHub(service, 'users')}
                        >
                          <div className="discipline-card-top">
                            <div className="discipline-header-left">
                              <div className="discipline-circle-icon">
                                <ServiceIcon name={service.icon || 'dumbbell'} size={22} color={activeCategory === 'sports' ? '#10B981' : '#FF3278'} />
                              </div>
                              <div className="discipline-title-group">
                                <h2 className="discipline-name">{service.name}</h2>
                                <span className="discipline-category-tag">
                                  {service.category === 'sports' ? 'SPORTS ARENAS' : 'GYM & FITNESS'}
                                </span>
                              </div>
                            </div>

                            <div className="discipline-header-right">
                              <span className={`status-badge-chip ${service.status}`}>
                                {service.status?.toUpperCase()}
                              </span>
                              <span className="discipline-timing-text">{service.timings || '06:00 AM – 10:00 PM'}</span>
                            </div>
                          </div>

                          {service.tagline && (
                            <p className="discipline-tagline">{service.tagline}</p>
                          )}

                          <div className="discipline-action-row">
                            <button
                              type="button"
                              className="btn-manage-hub-pink"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenServiceHub(service, 'users');
                              }}
                            >
                              <i className="fa-solid fa-bolt anim-icon-glow" style={{ color: '#F59E0B', marginRight: 6 }}></i> MANAGE OPERATIONS HUB →
                            </button>

                            <div className="discipline-tool-icons" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                className="btn-card-tool"
                                title={service.status === 'active' ? 'Deactivate' : 'Activate'}
                                onClick={(e) => handleToggleServiceStatus(service, e)}
                              >
                                <i className="fa-solid fa-lock"></i>
                              </button>
                              <button
                                type="button"
                                className="btn-card-tool"
                                title="Edit Configuration"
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

                          <div className="discipline-card-bottom-panel">
                            <div className="bottom-panel-icon">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7E8494" strokeWidth="1.8">
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="12 6 12 12 16 14" />
                              </svg>
                            </div>
                            <div className="discipline-meta-grid">
                              <div className="meta-item-row">
                                <span className="meta-label">Operating Hours</span>
                                <span className="meta-val">{service.timings || '06:00 AM – 10:00 PM'}</span>
                              </div>
                              <div className="meta-item-row">
                                <span className="meta-label">Arena Capacity</span>
                                <span className="meta-val">{service.capacity || 40} Slots / Session</span>
                              </div>
                              <div className="meta-item-row">
                                <span className="meta-label">Discipline Class</span>
                                <span className="meta-val">{getServiceDisplayName(service.category)}</span>
                              </div>
                              <div className="meta-item-row">
                                <span className="meta-label">Supervision</span>
                                <span className="meta-val">Full Coach Supervised</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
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
                              {getServiceDisplayName(user.assignedService)}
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
                    <label>Assign Service Discipline *</label>
                    <select
                      value={newUserForm.assignedService}
                      onChange={(e) => setNewUserForm({ ...newUserForm, assignedService: e.target.value })}
                    >
                      <option value="fitness">🏋️ Gym & Fitness</option>
                      <option value="sports">🏸 Sports Arenas</option>
                    </select>
                    <span className="clean-hint-text">
                      The new administrator will receive operational access restricted to this assigned service.
                    </span>
                  </div>

                  <div className="clean-form-actions">
                    <button type="submit" className="btn-topbar-pink" style={{ flex: 1, padding: '13px 24px', borderRadius: 8 }}>
                      Create Admin & Dispatch Credentials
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
              VIEW 5: SUPPORT (CATEGORY DEDICATED)
              ========================================================= */}
          {activeTab === 'support' && (
            <div className="canvas-view-block">
              <div className="canvas-header-row">
                <div>
                  <h1 className="canvas-main-title">
                    {activeCategory === 'sports'
                      ? 'SPORTS ARENA CONCIERGE & MATCH DISPATCH'
                      : 'CONCIERGE & SUPPORT'}
                  </h1>
                  <p className="canvas-sub-desc">
                    {activeCategory === 'sports'
                      ? 'Live court management tickets, referee allocations, and floodlit turf emergency desk'
                      : 'Live customer tickets, trainer query handling, and emergency support desk'}
                  </p>
                </div>
              </div>

              <div className="pams-discipline-card" style={{ padding: 28 }}>
                <h3 style={{ margin: '0 0 12px 0', fontSize: '1.1rem', color: '#1E2024' }}>
                  {activeCategory === 'sports' ? '24/7 Sports Arena Operations Desk' : '24/7 Super Admin Support Desk'}
                </h3>
                <p style={{ color: '#7E8494', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 20 }}>
                  {activeCategory === 'sports'
                    ? 'Need assistance with badminton tournament scheduling, cricket turf floodlight automation, or swimming slot configurations? Contact the dedicated arena operations dispatch.'
                    : 'Need assistance with multi-arena sync, payment gateway webhooks, or member pass configurations? Contact the dedicated engineering and support dispatch.'}
                </p>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                  <a
                    href={activeCategory === 'sports' ? 'mailto:sports@pamsfitness.com' : 'mailto:support@pamsfitness.com'}
                    className="btn-topbar-pink"
                    style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
                  >
                    <i className="fa-solid fa-envelope anim-icon-float" style={{ marginRight: 8 }}></i>
                    {activeCategory === 'sports' ? 'Email Sports Operations Desk' : 'Email Concierge Desk'}
                  </a>
                  <button
                    type="button"
                    className="btn-cancel-light"
                    style={{ display: 'inline-flex', alignItems: 'center' }}
                    onClick={() => showToast(activeCategory === 'sports' ? 'Connecting to Arena Manager...' : 'Connecting to live dispatch...')}
                  >
                    <i className="fa-solid fa-phone-volume anim-icon-wiggle" style={{ marginRight: 8, color: activeCategory === 'sports' ? '#10B981' : '#FF3278' }}></i>
                    {activeCategory === 'sports' ? 'Call Arena Manager (+91 98765 43211)' : 'Call Technical Lead (+91 98765 43210)'}
                  </button>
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
                <label>Service / Arena Name *</label>
                <input
                  type="text"
                  required
                  placeholder={activeCategory === 'sports' ? 'e.g. Badminton Arena Court Alpha, Floodlit Cricket Turf' : 'e.g. Gym & Fitness Arena, Powerlifting Studio'}
                  value={serviceForm.name}
                  onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                />
              </div>

              <div className="clean-form-group">
                <label>Discipline Category</label>
                <select
                  value={serviceForm.category}
                  onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                >
                  <option value="fitness">Gym & Fitness</option>
                  <option value="sports">Sports Arenas</option>
                </select>
              </div>

              <div className="clean-form-group">
                <label>Tagline / Headline</label>
                <input
                  type="text"
                  placeholder={activeCategory === 'sports' ? 'e.g. 6 Synthetic Courts, BWF Approved Mat & Coaching' : 'e.g. Hypertrophy, Powerlifting & Strength Conditioning'}
                  value={serviceForm.tagline}
                  onChange={(e) => setServiceForm({ ...serviceForm, tagline: e.target.value })}
                />
              </div>

              <div className="clean-form-group">
                <label>Select Vector Icon Emblem</label>
                <div className="clean-vector-picker-grid">
                  {VECTOR_ICONS.map((ico) => {
                    const isSelected = serviceForm.icon === ico.id;
                    return (
                      <div
                        key={ico.id}
                        className={`picker-choice-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => setServiceForm({ ...serviceForm, icon: ico.id })}
                      >
                        <ServiceIcon name={ico.id} size={22} color={isSelected ? (activeCategory === 'sports' ? '#10B981' : '#FF3278') : '#7E8494'} />
                        <span>{ico.label}</span>
                      </div>
                    );
                  })}
                </div>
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
