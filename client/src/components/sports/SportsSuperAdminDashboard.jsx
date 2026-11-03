import React, { useState, useEffect, useMemo } from 'react';
import { fetchAdminUsers, createAdminUser, resendAdminUserCredentials, deleteAdminUser } from '../../services/api';
import './SportsSuperAdminDashboard.css';

// Import available local assets for facilities and athletes
import cricketImg from '../../assets/cricket_action.jpg';
import footballImg from '../../assets/football_slide_exact.jpg';
import badmintonImg from '../../assets/badminton_smash_exact.jpg';
import basketballImg from '../../assets/basketball_action.jpg';
import swimmingImg from '../../assets/swimming_action.jpg';
import rahulAvatar from '../../assets/pams_member_rahul.jpg';
import ananyaAvatar from '../../assets/pams_member_ananya.jpg';
import coachWoman from '../../assets/coach_chat_woman.jpg';
import coachShuttle from '../../assets/coach_shuttle.jpg';

const INITIAL_SPORTS_LIST = [
  { id: 'sp-1', name: 'Cricket Turf & Nets', category: 'Outdoor Arena', icon: 'fa-baseball-bat-ball', courts: 4, timing: '05:30 AM - 10:30 PM', price: 1400, status: 'Active', capacity: 32 },
  { id: 'sp-2', name: 'Football Arena & Turf', category: 'Outdoor Arena', icon: 'fa-futbol', courts: 2, timing: '06:00 AM - 11:00 PM', price: 1200, status: 'Active', capacity: 28 },
  { id: 'sp-3', name: 'Badminton Courts', category: 'Indoor Arena', icon: 'fa-feather', courts: 6, timing: '05:00 AM - 11:00 PM', price: 800, status: 'Active', capacity: 24 },
  { id: 'sp-4', name: 'Tennis Courts', category: 'Outdoor Arena', icon: 'fa-table-tennis-paddle-ball', courts: 3, timing: '06:00 AM - 10:00 PM', price: 1000, status: 'Active', capacity: 16 },
  { id: 'sp-5', name: 'Olympic Swimming Pool', category: 'Aquatics', icon: 'fa-person-swimming', courts: 8, timing: '06:00 AM - 09:30 PM', price: 950, status: 'Active', capacity: 40 },
  { id: 'sp-6', name: 'Basketball Arena', category: 'Indoor Arena', icon: 'fa-basketball', courts: 2, timing: '06:00 AM - 10:00 PM', price: 900, status: 'Active', capacity: 20 },
];

const INITIAL_COURTS = [
  { id: 'crt-1', name: 'Cricket Turf & Box', campus: 'Main Campus - East Wing', status: 'Active', img: cricketImg, courts: 4, hourlyRate: '₹ 1,400 / hr', timing: '05:30 AM - 10:30 PM' },
  { id: 'crt-2', name: 'Football Turf Arena', campus: 'Main Campus - North Field', status: 'Active', img: footballImg, courts: 2, hourlyRate: '₹ 1,200 / hr', timing: '06:00 AM - 11:00 PM' },
  { id: 'crt-3', name: 'Indoor Badminton Court', campus: 'Main Campus - Central Arena', status: 'Active', img: badmintonImg, courts: 6, hourlyRate: '₹ 800 / hr', timing: '05:00 AM - 11:00 PM' },
  { id: 'crt-4', name: 'Tennis Courts Complex', campus: 'North Campus Arena', status: 'Active', img: basketballImg, courts: 3, hourlyRate: '₹ 1,000 / hr', timing: '06:00 AM - 10:00 PM' },
  { id: 'crt-5', name: 'Olympic Swimming Lanes', campus: 'Aquatics Center', status: 'Active', img: swimmingImg, courts: 8, hourlyRate: '₹ 950 / hr', timing: '06:00 AM - 09:30 PM' },
];

const INITIAL_RECENT_BOOKINGS = [
  { id: 'BK-901', member: 'Rahul Sharma', avatar: rahulAvatar, sport: 'Cricket', dateTime: 'Nov 5, 10:00 AM', status: 'Confirmed', amount: 1400, phone: '+91 98765 43210' },
  { id: 'BK-902', member: 'Sneha Patel', avatar: ananyaAvatar, sport: 'Badminton', dateTime: 'Nov 5, 11:00 AM', status: 'Confirmed', amount: 800, phone: '+91 98765 11223' },
  { id: 'BK-903', member: 'Amit Verma', avatar: coachWoman, sport: 'Football', dateTime: 'Nov 5, 06:00 PM', status: 'Pending', amount: 1200, phone: '+91 98765 99887' },
  { id: 'BK-904', member: 'Priya Singh', avatar: coachShuttle, sport: 'Tennis', dateTime: 'Nov 5, 07:00 PM', status: 'Confirmed', amount: 1000, phone: '+91 98765 44332' },
  { id: 'BK-905', member: 'Vikram Malhotra', avatar: rahulAvatar, sport: 'Cricket Turf', dateTime: 'Nov 6, 07:00 AM', status: 'Confirmed', amount: 1400, phone: '+91 98223 88123' },
  { id: 'BK-906', member: 'Ananya Roy', avatar: ananyaAvatar, sport: 'Badminton Court 2', dateTime: 'Nov 6, 04:00 PM', status: 'Pending', amount: 800, phone: '+91 98112 33445' },
];

const INITIAL_SPORTS_ADMINS = [
  {
    _id: 'adm-s1',
    name: 'Karthik Raja',
    email: 'karthik.sports@pams.in',
    phone: '+91 98450 11223',
    role: 'admin',
    assignedService: 'sports',
    adminDomain: 'sports',
    status: 'active',
  },
  {
    _id: 'adm-s2',
    name: 'Divya Nambiar',
    email: 'divya.arena@pams.in',
    phone: '+91 98450 99881',
    role: 'admin',
    assignedService: 'sports',
    adminDomain: 'sports',
    status: 'active',
  },
];

const INITIAL_COACHES = [
  { id: 'ch-1', name: 'Arjun Dasgupta', sport: 'Head Cricket Coach', rating: '5.0 ★', shift: '06:00 AM - 02:00 PM', phone: '+91 98765 00112', email: 'arjun.cricket@pams.in', status: 'Active' },
  { id: 'ch-2', name: 'Kavita Iyer', sport: 'Badminton National Coach', rating: '4.9 ★', shift: '02:00 PM - 10:00 PM', phone: '+91 98765 00223', email: 'kavita.badminton@pams.in', status: 'Active' },
  { id: 'ch-3', name: 'Marcus D\'Souza', sport: 'FIFA Certified Football Coach', rating: '5.0 ★', shift: '06:00 AM - 02:00 PM', phone: '+91 98765 00334', email: 'marcus.football@pams.in', status: 'Active' },
  { id: 'ch-4', name: 'Rohan Mehra', sport: 'ITF Tennis Specialist', rating: '4.8 ★', shift: '03:00 PM - 10:00 PM', phone: '+91 98765 00445', email: 'rohan.tennis@pams.in', status: 'Active' },
];

const INITIAL_RECEPTIONISTS = [
  { id: 'rec-1', name: 'Sunil Rao', terminal: 'Main Sports Complex Desk', shift: '06:00 AM - 02:00 PM (Morning)', phone: '+91 98765 22334', email: 'sunil.desk@pams.in', status: 'Active' },
  { id: 'rec-2', name: 'Megha Nair', terminal: 'Badminton & Tennis Turnstile Alpha', shift: '02:00 PM - 10:00 PM (Evening)', phone: '+91 98765 44556', email: 'megha.reception@pams.in', status: 'Active' },
  { id: 'rec-3', name: 'Praveen Kumar', terminal: 'Aquatics & Swimming Gate 2', shift: '06:00 AM - 02:00 PM (Morning)', phone: '+91 98765 66778', email: 'praveen.swimming@pams.in', status: 'Active' },
];

const INITIAL_SPORTS_MEMBERS = [
  { id: 'sm-1', name: 'Rahul Sharma', email: 'rahul.sharma@pams.in', phone: '+91 98765 43210', primarySport: 'Cricket', plan: 'All-Arena Sports Pass', rfidTag: 'RFID-SPT-001', status: 'Active' },
  { id: 'sm-2', name: 'Sneha Patel', email: 'sneha.patel@pams.in', phone: '+91 98765 11223', primarySport: 'Badminton', plan: 'Badminton Academy Annual', rfidTag: 'RFID-SPT-002', status: 'Active' },
  { id: 'sm-3', name: 'Amit Verma', email: 'amit.verma@pams.in', phone: '+91 98765 99887', primarySport: 'Football', plan: 'Turf Explorer Pass', rfidTag: 'RFID-SPT-003', status: 'Active' },
  { id: 'sm-4', name: 'Priya Singh', email: 'priya.singh@pams.in', phone: '+91 98765 44332', primarySport: 'Tennis', plan: 'Tennis Pro Season Pass', rfidTag: 'RFID-SPT-004', status: 'Active' },
  { id: 'sm-5', name: 'Kunal Joshi', email: 'kunal.j@pams.in', phone: '+91 98444 55667', primarySport: 'Swimming', plan: 'Aquatics Club Membership', rfidTag: 'RFID-SPT-005', status: 'Active' },
];

function generateAutoPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
  let pwd = 'Pams@';
  for (let i = 0; i < 7; i++) {
    pwd += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pwd;
}

export default function SportsSuperAdminDashboard({
  currentUser,
  onLogout,
  onSwitchCategory,
  onBackToHome,
  token,
  showToast,
}) {
  const [activeNav, setActiveNav] = useState('dashboard');
  const [sportsSubmenuOpen, setSportsSubmenuOpen] = useState(true);
  const [sportsSubView, setSportsSubView] = useState('all'); // 'all' | 'categories'
  const [selectedSportCategory, setSelectedSportCategory] = useState('All');
  const [membersSubmenuOpen, setMembersSubmenuOpen] = useState(true);
  const [membersSubView, setMembersSubView] = useState('all'); // 'all' | 'admin' | 'receptionist' | 'coach' | 'athletes'
  const [searchQuery, setSearchQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState('Month');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Accordion state for Members section: 3 Subsections (Admin, Coach, Receptionist) + Athletes
  const [accordionOpen, setAccordionOpen] = useState({
    admin: true,
    coach: true,
    receptionist: true,
    athletes: false,
  });

  const toggleAccordion = (sectionKey) => {
    setAccordionOpen((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  // State collections
  const [sportsList, setSportsList] = useState(INITIAL_SPORTS_LIST);
  const [courtsList, setCourtsList] = useState(INITIAL_COURTS);
  const [bookingsList, setBookingsList] = useState(INITIAL_RECENT_BOOKINGS);
  const [coachesList, setCoachesList] = useState(INITIAL_COACHES);
  const [receptionistsList, setReceptionistsList] = useState(INITIAL_RECEPTIONISTS);
  const [membersList, setMembersList] = useState(INITIAL_SPORTS_MEMBERS);

  // Sports Administrators State
  const [adminUsers, setAdminUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_sports_admin_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return INITIAL_SPORTS_ADMINS;
  });

  // Fetch real sports admins on mount
  useEffect(() => {
    let isMounted = true;
    const fetchSportsAdmins = async () => {
      try {
        const authToken = token || sessionStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || 'token';
        const res = await fetchAdminUsers(authToken, { assignedService: 'sports' });
        if (isMounted && res?.data && Array.isArray(res.data)) {
          const adminsFromDb = res.data.filter((u) => {
            if (!u) return false;
            const roleLower = (u.role || '').toLowerCase().replace(/[\s_-]/g, '');
            const isAdmin = roleLower === 'admin' || roleLower === 'administrator';
            if (!isAdmin) return false;
            if (u.email === 'abhigangamolla@gmail.com' || (u.name && u.name.toLowerCase().includes('super admin'))) return false;

            const srv = String(u.assignedService || '').toLowerCase();
            const dom = String(u.adminDomain || '').toLowerCase();
            const dept = String(u.department || u.category || '').toLowerCase();
            const sportsKeywords = ['sport', 'badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis'];
            const isSports = dom === 'sports' || srv === 'sports' || sportsKeywords.some(k => srv.includes(k) || dom.includes(k) || dept.includes(k));
            const isUniversal = dom === 'all' || srv === 'all';
            return isSports || isUniversal;
          });

          if (adminsFromDb.length > 0) {
            setAdminUsers(adminsFromDb);
            try {
              localStorage.setItem('pams_sports_admin_users', JSON.stringify(adminsFromDb));
            } catch (e) {}
          }
        }
      } catch (err) {
        console.warn('Error fetching live sports admins:', err);
      }
    };
    fetchSportsAdmins();
    return () => { isMounted = false; };
  }, [token]);

  // Modal State: Add Sports Administrator
  const [showAddAdminModal, setShowAddAdminModal] = useState(false);
  const [newAdminForm, setNewAdminForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: generateAutoPassword(),
    assignedService: 'sports',
    adminDomain: 'sports',
    sendEmail: true,
  });
  const [adminCreating, setAdminCreating] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);

  const handleCopyPassword = () => {
    if (newAdminForm.password) {
      navigator.clipboard.writeText(newAdminForm.password);
      setCopiedPassword(true);
      setTimeout(() => setCopiedPassword(false), 2000);
    }
  };

  const handleCreateAdminSubmit = async (e) => {
    e.preventDefault();
    if (!newAdminForm.name.trim() || !newAdminForm.email.trim()) {
      if (showToast) showToast('Please provide administrator name and email address', 'error');
      return;
    }

    setAdminCreating(true);
    try {
      const authToken = token || sessionStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || 'token';
      const payload = {
        ...newAdminForm,
        role: 'admin',
        assignedService: 'sports',
        adminDomain: 'sports',
      };
      const res = await createAdminUser(authToken, payload);
      const createdObj = res?.data || {
        ...payload,
        _id: `adm_s_${Date.now()}`,
        status: 'active',
      };

      const updated = [createdObj, ...adminUsers.filter(a => a.email !== createdObj.email)];
      setAdminUsers(updated);
      try {
        localStorage.setItem('pams_sports_admin_users', JSON.stringify(updated));
      } catch (e) {}

      setShowAddAdminModal(false);
      setNewAdminForm({
        name: '',
        email: '',
        phone: '',
        password: generateAutoPassword(),
        assignedService: 'sports',
        adminDomain: 'sports',
        sendEmail: true,
      });

      if (showToast) {
        showToast(`Administrator ${createdObj.name} created! Credentials emailed to ${createdObj.email}`);
      }
    } catch (err) {
      console.error('Error creating sports admin:', err);
      if (showToast) showToast(err.message || 'Failed to create administrator', 'error');
    } finally {
      setAdminCreating(false);
    }
  };

  const handleResendCredentials = async (admin) => {
    try {
      const authToken = token || sessionStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || 'token';
      await resendAdminUserCredentials(authToken, admin._id || admin.id);
      if (showToast) showToast(`Login credentials resent to ${admin.email}`);
    } catch (err) {
      if (showToast) showToast(`Failed to resend email: ${err.message}`, 'error');
    }
  };

  const handleDeleteAdmin = async (admin) => {
    if (!window.confirm(`Are you sure you want to remove administrator ${admin.name}?`)) return;
    try {
      const authToken = token || sessionStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || 'token';
      await deleteAdminUser(authToken, admin._id || admin.id);
      const updated = adminUsers.filter(a => a._id !== admin._id && a.id !== admin.id);
      setAdminUsers(updated);
      try {
        localStorage.setItem('pams_sports_admin_users', JSON.stringify(updated));
      } catch (e) {}
      if (showToast) showToast(`Administrator ${admin.name} removed successfully`);
    } catch (err) {
      if (showToast) showToast(`Error: ${err.message}`, 'error');
    }
  };

  // Filtered sports list by category
  const filteredSports = useMemo(() => {
    let list = sportsList;
    if (selectedSportCategory !== 'All') {
      list = list.filter(s => s.category === selectedSportCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(s => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q));
    }
    return list;
  }, [sportsList, selectedSportCategory, searchQuery]);

  // Filtered bookings
  const filteredBookings = useMemo(() => {
    if (!searchQuery.trim()) return bookingsList;
    const q = searchQuery.toLowerCase();
    return bookingsList.filter(b =>
      b.member.toLowerCase().includes(q) ||
      b.sport.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q)
    );
  }, [bookingsList, searchQuery]);

  return (
    <div className="sports-admin-root">
      {/* ====================================================================
          1. LEFT DARK SIDEBAR (#0B132B)
          ==================================================================== */}
      <aside className="sports-sidebar">
        {/* Brand Header */}
        <div className="sports-sidebar-header" onClick={onBackToHome} style={{ cursor: 'pointer' }}>
          <div className="sports-logo-icon">
            <i className="fa-solid fa-person-running"></i>
          </div>
          <div className="sports-logo-text">
            <span className="sports-logo-title">PAMS</span>
            <span className="sports-logo-subtitle">Fitness & Sports</span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="sports-sidebar-menu">
          {/* Dashboard */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveNav('dashboard')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-house nav-icon"></i>
              <span>Dashboard</span>
            </div>
          </button>

          {/* Sports Dropdown (All Sports & Categories - NO Add Sport!) */}
          <div className="sports-submenu-group">
            <button
              type="button"
              className={`sports-nav-btn ${activeNav === 'sports' ? 'active' : ''}`}
              onClick={() => {
                setActiveNav('sports');
                setSportsSubmenuOpen(!sportsSubmenuOpen);
              }}
            >
              <div className="sports-nav-btn-left">
                <i className="fa-solid fa-trophy nav-icon"></i>
                <span>Sports</span>
              </div>
              <i className={`fa-solid fa-chevron-down submenu-caret ${sportsSubmenuOpen ? 'open' : ''}`}></i>
            </button>

            {sportsSubmenuOpen && (
              <div className="sports-submenu-items">
                <button
                  type="button"
                  className={`sports-subnav-btn ${activeNav === 'sports' && sportsSubView === 'all' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveNav('sports');
                    setSportsSubView('all');
                    setSelectedSportCategory('All');
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>All Sports</span>
                </button>
                <button
                  type="button"
                  className={`sports-subnav-btn ${activeNav === 'sports' && sportsSubView === 'categories' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveNav('sports');
                    setSportsSubView('categories');
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Categories</span>
                </button>
              </div>
            )}
          </div>

          {/* Bookings */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveNav('bookings')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-calendar-days nav-icon"></i>
              <span>Bookings</span>
            </div>
            <span className="sports-nav-badge">3,210</span>
          </button>

          {/* Members Dropdown (Admin, Receptionist, Coach, Athletes) */}
          <div className="sports-submenu-group">
            <button
              type="button"
              className={`sports-nav-btn ${activeNav === 'members' ? 'active' : ''}`}
              onClick={() => {
                setActiveNav('members');
                setMembersSubmenuOpen(!membersSubmenuOpen);
              }}
            >
              <div className="sports-nav-btn-left">
                <i className="fa-solid fa-users nav-icon"></i>
                <span>Members</span>
              </div>
              <i className={`fa-solid fa-chevron-down submenu-caret ${membersSubmenuOpen ? 'open' : ''}`}></i>
            </button>

            {membersSubmenuOpen && (
              <div className="sports-submenu-items">
                <button
                  type="button"
                  className={`sports-subnav-btn ${activeNav === 'members' && membersSubView === 'all' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('all');
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>All Members</span>
                </button>
                <button
                  type="button"
                  className={`sports-subnav-btn ${activeNav === 'members' && membersSubView === 'admin' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('admin');
                    setAccordionOpen((prev) => ({ ...prev, admin: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Admin</span>
                </button>
                <button
                  type="button"
                  className={`sports-subnav-btn ${activeNav === 'members' && membersSubView === 'receptionist' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('receptionist');
                    setAccordionOpen((prev) => ({ ...prev, receptionist: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Receptionist</span>
                </button>
                <button
                  type="button"
                  className={`sports-subnav-btn ${activeNav === 'members' && membersSubView === 'coach' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('coach');
                    setAccordionOpen((prev) => ({ ...prev, coach: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Coach</span>
                </button>
                <button
                  type="button"
                  className={`sports-subnav-btn ${activeNav === 'members' && membersSubView === 'athletes' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('athletes');
                    setAccordionOpen((prev) => ({ ...prev, athletes: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Athletes</span>
                </button>
              </div>
            )}
          </div>

          {/* Trainers */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'trainers' ? 'active' : ''}`}
            onClick={() => setActiveNav('trainers')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-dumbbell nav-icon"></i>
              <span>Trainers</span>
            </div>
          </button>

          {/* Courts (Changed from Facilities to Court Section) */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'courts' ? 'active' : ''}`}
            onClick={() => setActiveNav('courts')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-table-tennis-paddle-ball nav-icon"></i>
              <span>Courts</span>
            </div>
            <span className="sports-nav-badge">{courtsList.length}</span>
          </button>

          {/* Payments */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'payments' ? 'active' : ''}`}
            onClick={() => setActiveNav('payments')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-credit-card nav-icon"></i>
              <span>Payments</span>
            </div>
          </button>

          {/* Reports */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveNav('reports')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-chart-column nav-icon"></i>
              <span>Reports</span>
            </div>
          </button>

          {/* Settings */}
          <button
            type="button"
            className={`sports-nav-btn ${activeNav === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveNav('settings')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-gear nav-icon"></i>
              <span>Settings</span>
            </div>
          </button>

          {/* Logout */}
          <button
            type="button"
            className="sports-nav-btn"
            style={{ marginTop: 'auto', color: '#EF4444' }}
            onClick={onLogout}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-arrow-right-from-bracket nav-icon" style={{ color: '#EF4444' }}></i>
              <span>Logout</span>
            </div>
          </button>
        </nav>

        {/* Footer Brand Watermark */}
        <div className="sports-sidebar-footer">
          <span className="sports-footer-watermark">
            <i className="fa-solid fa-bolt"></i>
            Play • Train • Grow
          </span>
        </div>
      </aside>

      {/* ====================================================================
          2. MAIN CONTENT AREA (#F8FAFC)
          ==================================================================== */}
      <div className="sports-main-content">
        {/* Top Header Bar */}
        <header className="sports-topbar">
          <div className="sports-search-bar">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
              type="text"
              placeholder="Search here..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="sports-topbar-right">
            {/* Quick Workspace Switcher to Fitness */}
            <div
              className="sports-workspace-pill"
              onClick={() => onSwitchCategory && onSwitchCategory('fitness')}
              title="Click to switch to Gym & Fitness Super Admin workspace"
            >
              <span className="active-dot"></span>
              <span>Sports Arena</span>
              <span style={{ fontSize: '0.72rem', color: '#64748B', marginLeft: 4 }}>
                (Switch to Gym ↔)
              </span>
            </div>

            {/* Notification Bell */}
            <button type="button" className="sports-notif-btn" aria-label="Notifications">
              <i className="fa-regular fa-bell"></i>
              <span className="sports-notif-dot"></span>
            </button>

            {/* Super Admin User Profile */}
            <div
              className="sports-user-profile"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              style={{ position: 'relative' }}
            >
              <img
                src={rahulAvatar}
                alt="Super Admin"
                className="sports-user-avatar"
              />
              <span className="sports-user-name">Super Admin</span>
              <i className="fa-solid fa-chevron-down"></i>

              {/* Profile Dropdown */}
              {showProfileMenu && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: 8,
                  background: '#FFFFFF',
                  borderRadius: 10,
                  boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                  border: '1px solid #E2E8F0',
                  minWidth: 180,
                  padding: '8px 0',
                  zIndex: 100
                }}>
                  <div style={{ padding: '8px 16px', fontSize: '0.8rem', color: '#64748B', borderBottom: '1px solid #F1F5F9' }}>
                    Signed in as <strong>{currentUser?.email || 'Super Admin'}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setShowProfileMenu(false); onSwitchCategory('fitness'); }}
                    style={{ width: '100%', padding: '10px 16px', textAlign: 'left', background: 'none', border: 'none', fontSize: '0.84rem', cursor: 'pointer', color: '#334155' }}
                  >
                    <i className="fa-solid fa-dumbbell" style={{ marginRight: 8, color: '#FF3278' }}></i>
                    Gym & Fitness Studio
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    style={{ width: '100%', padding: '10px 16px', textAlign: 'left', background: 'none', border: 'none', fontSize: '0.84rem', cursor: 'pointer', color: '#EF4444' }}
                  >
                    <i className="fa-solid fa-arrow-right-from-bracket" style={{ marginRight: 8 }}></i>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ==================================================================
            3. DASHBOARD MAIN CANVAS
            ================================================================== */}
        <div className="sports-canvas">
          {activeNav === 'dashboard' && (
            <>
              {/* Welcome Row */}
              <div className="sports-welcome-row">
                <div>
                  <h1 className="sports-welcome-title">Welcome back, Super Admin!</h1>
                  <p className="sports-welcome-sub">Here's what's happening at PAMS today.</p>
                </div>

                <div className="sports-date-dropdown">
                  <i className="fa-regular fa-calendar"></i>
                  <span>{dateRange}</span>
                  <i className="fa-solid fa-chevron-down" style={{ fontSize: '0.7rem' }}></i>
                </div>
              </div>

              {/* 4 Metric KPI Cards with Sparklines */}
              <div className="sports-metrics-grid">
                {/* Metric 1: Total Members */}
                <div className="sports-metric-card">
                  <div className="sports-metric-left">
                    <div className="sports-metric-icon-wrap teal">
                      <i className="fa-solid fa-users"></i>
                    </div>
                    <div className="sports-metric-data">
                      <span className="sports-metric-value">12,840</span>
                      <span className="sports-metric-label">Total Members</span>
                    </div>
                  </div>
                  <div className="sports-metric-right">
                    <span className="sports-metric-trend green">
                      <i className="fa-solid fa-arrow-up"></i> 12%
                    </span>
                    <svg className="sports-sparkline" viewBox="0 0 70 24" fill="none">
                      <path d="M2 18 C 15 18, 25 8, 38 12 C 50 16, 58 4, 68 6" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>

                {/* Metric 2: Total Bookings */}
                <div className="sports-metric-card">
                  <div className="sports-metric-left">
                    <div className="sports-metric-icon-wrap purple">
                      <i className="fa-solid fa-calendar-days"></i>
                    </div>
                    <div className="sports-metric-data">
                      <span className="sports-metric-value">3,210</span>
                      <span className="sports-metric-label">Total Bookings</span>
                    </div>
                  </div>
                  <div className="sports-metric-right">
                    <span className="sports-metric-trend green">
                      <i className="fa-solid fa-arrow-up"></i> 18%
                    </span>
                    <svg className="sports-sparkline" viewBox="0 0 70 24" fill="none">
                      <path d="M2 20 C 18 20, 28 6, 42 12 C 52 18, 60 4, 68 5" stroke="#8B5CF6" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>

                {/* Metric 3: Total Revenue */}
                <div className="sports-metric-card">
                  <div className="sports-metric-left">
                    <div className="sports-metric-icon-wrap green">
                      <span style={{ fontSize: '1.4rem', fontWeight: 800 }}>₹</span>
                    </div>
                    <div className="sports-metric-data">
                      <span className="sports-metric-value">₹8,24,500</span>
                      <span className="sports-metric-label">Total Revenue</span>
                    </div>
                  </div>
                  <div className="sports-metric-right">
                    <span className="sports-metric-trend green">
                      <i className="fa-solid fa-arrow-up"></i> 20%
                    </span>
                    <svg className="sports-sparkline" viewBox="0 0 70 24" fill="none">
                      <path d="M2 19 C 14 19, 24 10, 36 14 C 48 18, 56 6, 68 5" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>

                {/* Metric 4: Active Sports */}
                <div className="sports-metric-card">
                  <div className="sports-metric-left">
                    <div className="sports-metric-icon-wrap trophy">
                      <i className="fa-solid fa-trophy"></i>
                    </div>
                    <div className="sports-metric-data">
                      <span className="sports-metric-value">24</span>
                      <span className="sports-metric-label">Active Sports</span>
                    </div>
                  </div>
                  <div className="sports-metric-right">
                    <span className="sports-metric-trend purple">
                      <i className="fa-solid fa-arrow-up"></i> 1%
                    </span>
                    <svg className="sports-sparkline" viewBox="0 0 70 24" fill="none">
                      <path d="M2 16 C 18 16, 26 12, 40 10 C 52 8, 60 14, 68 6" stroke="#8B5CF6" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Middle Row: Bookings Overview Chart + Popular Sports Donut */}
              <div className="sports-mid-grid">
                {/* Bookings Overview Chart Box */}
                <div className="sports-card-box">
                  <div className="sports-box-header">
                    <h3 className="sports-box-title">
                      <i className="fa-solid fa-chart-column" style={{ color: '#10B981' }}></i>
                      Bookings Overview
                    </h3>
                    <div className="sports-period-toggle">
                      {['Week', 'Month', 'Year'].map((p) => (
                        <button
                          key={p}
                          type="button"
                          className={`sports-period-btn ${periodFilter === p ? 'active' : ''}`}
                          onClick={() => setPeriodFilter(p)}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* SVG Spline Chart */}
                  <div className="sports-chart-wrapper">
                    <svg className="sports-chart-svg" viewBox="0 0 600 210" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="sportsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      <line x1="30" y1="20" x2="590" y2="20" stroke="#F1F5F9" strokeWidth="1" />
                      <line x1="30" y1="65" x2="590" y2="65" stroke="#F1F5F9" strokeWidth="1" />
                      <line x1="30" y1="110" x2="590" y2="110" stroke="#F1F5F9" strokeWidth="1" />
                      <line x1="30" y1="155" x2="590" y2="155" stroke="#F1F5F9" strokeWidth="1" />
                      <line x1="30" y1="190" x2="590" y2="190" stroke="#E2E8F0" strokeWidth="1" />

                      <text x="5" y="24" fontSize="11" fill="#94A3B8" fontWeight="600">4k</text>
                      <text x="5" y="69" fontSize="11" fill="#94A3B8" fontWeight="600">3k</text>
                      <text x="5" y="114" fontSize="11" fill="#94A3B8" fontWeight="600">2k</text>
                      <text x="5" y="159" fontSize="11" fill="#94A3B8" fontWeight="600">1k</text>
                      <text x="12" y="193" fontSize="11" fill="#94A3B8" fontWeight="600">0</text>

                      <path
                        d="M 40 160
                           C 80 140, 110 100, 140 105
                           C 170 110, 200 135, 230 110
                           C 260 85, 290 80, 320 95
                           C 350 110, 380 70, 420 50
                           C 450 75, 480 90, 520 80
                           C 550 70, 570 55, 580 50
                           L 580 190 L 40 190 Z"
                        fill="url(#sportsAreaGrad)"
                      />

                      <path
                        d="M 40 160
                           C 80 140, 110 100, 140 105
                           C 170 110, 200 135, 230 110
                           C 260 85, 290 80, 320 95
                           C 350 110, 380 70, 420 50
                           C 450 75, 480 90, 520 80
                           C 550 70, 570 55, 580 50"
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />

                      <circle cx="40" cy="160" r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx="140" cy="105" r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx="230" cy="110" r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx="320" cy="95" r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx="420" cy="50" r="5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2.5" />
                      <circle cx="520" cy="80" r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx="580" cy="50" r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />

                      <g transform="translate(385, 12)">
                        <rect x="0" y="0" width="95" height="26" rx="6" fill="#FFFFFF" stroke="#E2E8F0" filter="drop-shadow(0 2px 5px rgba(0,0,0,0.08))" />
                        <text x="47" y="17" fontSize="11" fill="#0F172A" fontWeight="800" textAnchor="middle">
                          3,210 Bookings
                        </text>
                      </g>

                      <text x="40" y="206" fontSize="11" fill="#94A3B8" fontWeight="600" textAnchor="middle">Oct 1</text>
                      <text x="170" y="206" fontSize="11" fill="#94A3B8" fontWeight="600" textAnchor="middle">Oct 8</text>
                      <text x="300" y="206" fontSize="11" fill="#94A3B8" fontWeight="600" textAnchor="middle">Oct 15</text>
                      <text x="420" y="206" fontSize="11" fill="#94A3B8" fontWeight="600" textAnchor="middle">Oct 22</text>
                      <text x="560" y="206" fontSize="11" fill="#94A3B8" fontWeight="600" textAnchor="middle">Oct 31</text>
                    </svg>
                  </div>
                </div>

                {/* Popular Sports Donut Chart */}
                <div className="sports-card-box">
                  <div className="sports-box-header">
                    <h3 className="sports-box-title">
                      <i className="fa-solid fa-trophy" style={{ color: '#F59E0B' }}></i>
                      Popular Sports
                    </h3>
                    <span className="sports-view-all-link" onClick={() => setActiveNav('sports')}>
                      View All →
                    </span>
                  </div>

                  <div className="sports-donut-container">
                    <div className="sports-donut-svg-wrap">
                      <svg viewBox="0 0 160 160" width="100%" height="100%">
                        <circle cx="80" cy="80" r="56" fill="none" stroke="#10B981" strokeWidth="20" strokeDasharray="256.3 120.7" transform="rotate(-90 80 80)" />
                        <circle cx="80" cy="80" r="56" fill="none" stroke="#3B82F6" strokeWidth="20" strokeDasharray="52.8 324.2" strokeDashoffset="-256.3" transform="rotate(-90 80 80)" />
                        <circle cx="80" cy="80" r="56" fill="none" stroke="#F59E0B" strokeWidth="20" strokeDasharray="37.7 339.3" strokeDashoffset="-309.1" transform="rotate(-90 80 80)" />
                        <circle cx="80" cy="80" r="56" fill="none" stroke="#8B5CF6" strokeWidth="20" strokeDasharray="30.2 346.8" strokeDashoffset="-346.8" transform="rotate(-90 80 80)" />

                        <text x="80" y="77" fontSize="22" fontWeight="800" fill="#0F172A" textAnchor="middle">68%</text>
                        <text x="80" y="93" fontSize="11" fontWeight="600" fill="#64748B" textAnchor="middle">Cricket</text>
                      </svg>
                    </div>

                    <div className="sports-donut-legend">
                      <div className="sports-legend-item">
                        <div className="sports-legend-left">
                          <span className="sports-legend-dot" style={{ background: '#10B981' }}></span>
                          <span>Cricket</span>
                        </div>
                        <span className="sports-legend-pct">68%</span>
                      </div>

                      <div className="sports-legend-item">
                        <div className="sports-legend-left">
                          <span className="sports-legend-dot" style={{ background: '#3B82F6' }}></span>
                          <span>Football</span>
                        </div>
                        <span className="sports-legend-pct">14%</span>
                      </div>

                      <div className="sports-legend-item">
                        <div className="sports-legend-left">
                          <span className="sports-legend-dot" style={{ background: '#F59E0B' }}></span>
                          <span>Badminton</span>
                        </div>
                        <span className="sports-legend-pct">10%</span>
                      </div>

                      <div className="sports-legend-item">
                        <div className="sports-legend-left">
                          <span className="sports-legend-dot" style={{ background: '#8B5CF6' }}></span>
                          <span>Tennis</span>
                        </div>
                        <span className="sports-legend-pct">8%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Row: Sports Courts (Changed from Facilities) + Recent Bookings */}
              <div className="sports-bottom-grid">
                {/* Left Box: Sports Courts */}
                <div className="sports-card-box">
                  <div className="sports-box-header">
                    <h3 className="sports-box-title">
                      <i className="fa-solid fa-table-tennis-paddle-ball" style={{ color: '#10B981' }}></i>
                      Sports Courts
                    </h3>
                    <span className="sports-view-all-link" onClick={() => setActiveNav('courts')}>
                      View All →
                    </span>
                  </div>

                  <div className="sports-facilities-row">
                    {courtsList.slice(0, 3).map((f) => (
                      <div key={f.id} className="sports-facility-card">
                        <img src={f.img} alt={f.name} className="sports-facility-img" />
                        <div className="sports-facility-body">
                          <h4 className="sports-facility-title">{f.name}</h4>
                          <div className="sports-facility-meta">
                            <span className="sports-facility-loc">
                              <i className="fa-solid fa-location-dot" style={{ color: '#94A3B8' }}></i>
                              {f.campus}
                            </span>
                            <span className="sports-facility-status">{f.status}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Box: Recent Bookings */}
                <div className="sports-card-box">
                  <div className="sports-box-header">
                    <h3 className="sports-box-title">
                      <i className="fa-solid fa-clipboard-list" style={{ color: '#3B82F6' }}></i>
                      Recent Bookings
                    </h3>
                    <span className="sports-view-all-link" onClick={() => setActiveNav('bookings')}>
                      View All →
                    </span>
                  </div>

                  <div className="sports-table-wrapper">
                    <table className="sports-data-table">
                      <thead>
                        <tr>
                          <th>Member</th>
                          <th>Sport</th>
                          <th>Date & Time</th>
                          <th>Status</th>
                          <th>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBookings.slice(0, 4).map((b) => (
                          <tr key={b.id}>
                            <td>
                              <div className="sports-member-cell">
                                <img src={b.avatar} alt={b.member} className="sports-member-thumb" />
                                <span>{b.member}</span>
                              </div>
                            </td>
                            <td>{b.sport}</td>
                            <td>{b.dateTime}</td>
                            <td>
                              <span className={`sports-status-chip ${b.status.toLowerCase()}`}>
                                {b.status}
                              </span>
                            </td>
                            <td className="sports-amount-cell">₹{b.amount.toLocaleString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ==================================================================
              4. SUB-VIEW: SPORTS ARENAS (NO ADD SPORT BUTTON)
              ================================================================== */}
          {activeNav === 'sports' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-trophy" style={{ color: '#10B981' }}></i>
                    {sportsSubView === 'categories' ? 'Sports Categories & Arenas' : 'All Sports Disciplines'}
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Official sports academies, court capacities, operating schedules, and session rates ({filteredSports.length} active disciplines)
                  </p>
                </div>

                {/* Category Pills Switcher */}
                {sportsSubView === 'categories' && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    {['All', 'Outdoor Arena', 'Indoor Arena', 'Aquatics'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedSportCategory(cat)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 20,
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          border: selectedSportCategory === cat ? 'none' : '1px solid #CBD5E1',
                          background: selectedSportCategory === cat ? '#10B981' : '#FFFFFF',
                          color: selectedSportCategory === cat ? '#FFFFFF' : '#475569',
                          transition: 'all 0.18s ease'
                        }}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                {filteredSports.map((sp) => (
                  <div key={sp.id} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 38, height: 38, borderRadius: 8, background: '#D1FAE5', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>
                          <i className={`fa-solid ${sp.icon}`}></i>
                        </div>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 800, color: '#0F172A' }}>{sp.name}</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>{sp.category}</span>
                        </div>
                      </div>
                      <span className="sports-status-chip confirmed">{sp.status}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#475569', marginTop: 4 }}>
                      <span>Courts: <strong>{sp.courts}</strong></span>
                      <span>Capacity: <strong>{sp.capacity} players</strong></span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#475569' }}>
                      <span>Timings: <strong>{sp.timing}</strong></span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, paddingTop: 10, borderTop: '1px solid #E2E8F0' }}>
                      <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0F172A' }}>
                        ₹{sp.price} <small style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 400 }}>/ session</small>
                      </span>
                      <span style={{ fontSize: '0.76rem', color: '#10B981', fontWeight: 700 }}>
                        <i className="fa-solid fa-circle-check" style={{ marginRight: 4 }}></i> Verified Arena
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================================================================
              5. SUB-VIEW: MEMBERS (WITH 3-PART ACCORDION: ADMIN, COACH, RECEPTIONIST + ATHLETES)
              ================================================================== */}
          {activeNav === 'members' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-users" style={{ color: '#10B981' }}></i>
                    {membersSubView === 'admin'
                      ? 'Sports Administrators & Authority'
                      : membersSubView === 'receptionist'
                      ? 'Front Desk & Arena Receptionists'
                      : membersSubView === 'coach'
                      ? 'Sports Coaches & Instructors'
                      : membersSubView === 'athletes'
                      ? 'Enrolled Sports Athletes'
                      : 'Sports Community & Personnel Directory'}
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    {membersSubView === 'admin'
                      ? 'Sports venue administrators, turf coordinators, and referee authorities'
                      : membersSubView === 'receptionist'
                      ? 'Turnstile gate verification, check-in terminal allocation, and shift duties'
                      : membersSubView === 'coach'
                      ? 'Certified academy instructors, training schedules, and athlete ratings'
                      : membersSubView === 'athletes'
                      ? 'Registered academy athletes, RFID turnstile tags, and active sports passes'
                      : 'Segmented by operational authority: Administrators, Receptionists, Coaches, and Athletes'}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {/* Category Pills Switcher */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {[
                      { key: 'all', label: `All (${adminUsers.length + receptionistsList.length + coachesList.length + membersList.length})` },
                      { key: 'admin', label: `Admin (${adminUsers.length})` },
                      { key: 'receptionist', label: `Receptionist (${receptionistsList.length})` },
                      { key: 'coach', label: `Coach (${coachesList.length})` },
                      { key: 'athletes', label: `Athletes (${membersList.length})` },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => {
                          setMembersSubView(tab.key);
                          if (tab.key !== 'all') {
                            setAccordionOpen((prev) => ({ ...prev, [tab.key]: true }));
                          }
                        }}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 20,
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          border: membersSubView === tab.key ? 'none' : '1px solid #CBD5E1',
                          background: membersSubView === tab.key ? '#10B981' : '#FFFFFF',
                          color: membersSubView === tab.key ? '#FFFFFF' : '#475569',
                          transition: 'all 0.18s ease'
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* + Add Admin Button in Header */}
                  {(membersSubView === 'admin' || membersSubView === 'all') && (
                    <button
                      type="button"
                      className="sports-btn-primary"
                      onClick={() => setShowAddAdminModal(true)}
                    >
                      <i className="fa-solid fa-user-plus"></i>
                      + Add Admin
                    </button>
                  )}
                </div>
              </div>

              {/* Accordion Group */}
              <div className="sports-accordion-group">
                {/* -------------------------------------------------------------
                    ACCORDION 1: ADMIN AUTHORITY (WITH + ADD ADMIN BUTTON)
                    ------------------------------------------------------------- */}
                {(membersSubView === 'all' || membersSubView === 'admin') && (
                  <div className={`sports-accordion-card ${accordionOpen.admin ? 'open' : ''}`}>
                    <div className="sports-accordion-header" onClick={() => toggleAccordion('admin')}>
                      <div className="sports-accordion-title-wrap">
                        <div className="sports-acc-icon emerald">
                          <i className="fa-solid fa-shield-halved"></i>
                        </div>
                        <div>
                          <h4 className="sports-acc-title">Sports Administrators</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            Sports venue administrators, turf coordinators, and referee authorities
                          </span>
                        </div>
                        <span className="sports-acc-badge">{adminUsers.length} Active</span>
                      </div>

                      <div className="sports-accordion-actions">
                        <button
                          type="button"
                          className="sports-btn-primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowAddAdminModal(true);
                          }}
                        >
                          <i className="fa-solid fa-user-plus"></i>
                          + Add Admin
                        </button>
                        <i className={`fa-solid fa-chevron-down sports-acc-caret ${accordionOpen.admin ? 'open' : ''}`}></i>
                      </div>
                    </div>

                    {accordionOpen.admin && (
                      <div className="sports-accordion-body">
                        {adminUsers.length === 0 ? (
                          <div style={{ padding: '30px', textAlign: 'center', color: '#94A3B8' }}>
                            <i className="fa-solid fa-shield-halved" style={{ fontSize: '2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                            <strong>No sports administrators configured yet.</strong>
                            <p style={{ fontSize: '0.82rem', margin: '4px 0 14px' }}>Click "+ Add Admin" above to assign an administrator to Sports Arenas.</p>
                            <button
                              type="button"
                              className="sports-btn-primary"
                              onClick={() => setShowAddAdminModal(true)}
                            >
                              + Add Admin
                            </button>
                          </div>
                        ) : (
                          <div className="sports-table-wrapper">
                            <table className="sports-data-table">
                              <thead>
                                <tr>
                                  <th>Administrator Profile</th>
                                  <th>Email & Contact</th>
                                  <th>Role</th>
                                  <th>Assigned Service</th>
                                  <th>Status</th>
                                  <th style={{ textAlign: 'center' }}>Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {adminUsers.map((adm) => (
                                  <tr key={adm._id || adm.id}>
                                    <td>
                                      <div className="sports-member-cell">
                                        <div className="sports-member-thumb" style={{ background: '#D1FAE5', color: '#065F46' }}>
                                          {adm.name?.charAt(0).toUpperCase() || 'A'}
                                        </div>
                                        <strong>{adm.name}</strong>
                                      </div>
                                    </td>
                                    <td>
                                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{adm.email}</div>
                                      <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{adm.phone || '--'}</div>
                                    </td>
                                    <td>
                                      <span style={{ background: '#EDE9FE', color: '#5B21B6', padding: '3px 8px', borderRadius: 8, fontSize: '0.72rem', fontWeight: 700 }}>
                                        ADMIN
                                      </span>
                                    </td>
                                    <td>
                                      <span style={{ background: '#DCFCE7', color: '#15803D', padding: '3px 8px', borderRadius: 8, fontSize: '0.72rem', fontWeight: 700 }}>
                                        Sports Arenas
                                      </span>
                                    </td>
                                    <td>
                                      <span className="sports-status-chip confirmed">
                                        {adm.status?.toUpperCase() || 'ACTIVE'}
                                      </span>
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                      <div style={{ display: 'inline-flex', gap: 6 }}>
                                        <button
                                          type="button"
                                          onClick={() => handleResendCredentials(adm)}
                                          title="Resend Credentials via Email"
                                          style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#334155' }}
                                        >
                                          <i className="fa-solid fa-key" style={{ fontSize: '0.78rem' }}></i>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteAdmin(adm)}
                                          title="Remove Administrator"
                                          style={{ background: '#FEE2E2', border: '1px solid #FECACA', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#DC2626' }}
                                        >
                                          <i className="fa-solid fa-trash-can" style={{ fontSize: '0.78rem' }}></i>
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* -------------------------------------------------------------
                    ACCORDION 2: RECEPTIONIST SUBSECTION
                    ------------------------------------------------------------- */}
                {(membersSubView === 'all' || membersSubView === 'receptionist') && (
                  <div className={`sports-accordion-card ${accordionOpen.receptionist ? 'open' : ''}`}>
                    <div className="sports-accordion-header" onClick={() => toggleAccordion('receptionist')}>
                      <div className="sports-accordion-title-wrap">
                        <div className="sports-acc-icon blue">
                          <i className="fa-solid fa-user-tie"></i>
                        </div>
                        <div>
                          <h4 className="sports-acc-title">Front Desk & Arena Receptionists</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            Turnstile gate verification, check-in terminal allocation, and shift duties
                          </span>
                        </div>
                        <span className="sports-acc-badge">{receptionistsList.length} Receptionists</span>
                      </div>

                      <div className="sports-accordion-actions">
                        <i className={`fa-solid fa-chevron-down sports-acc-caret ${accordionOpen.receptionist ? 'open' : ''}`}></i>
                      </div>
                    </div>

                    {accordionOpen.receptionist && (
                      <div className="sports-accordion-body">
                        <div className="sports-table-wrapper">
                          <table className="sports-data-table">
                            <thead>
                              <tr>
                                <th>Staff Profile</th>
                                <th>Terminal / Gate Allocation</th>
                                <th>Duty Shift</th>
                                <th>Phone</th>
                                <th>Email</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {receptionistsList.map((r) => (
                                <tr key={r.id}>
                                  <td>
                                    <div className="sports-member-cell">
                                      <div className="sports-member-thumb" style={{ background: '#DBEAFE', color: '#1D4ED8' }}>
                                        {r.name.charAt(0)}
                                      </div>
                                      <strong>{r.name}</strong>
                                    </div>
                                  </td>
                                  <td><strong>{r.terminal}</strong></td>
                                  <td>{r.shift}</td>
                                  <td>{r.phone}</td>
                                  <td>{r.email}</td>
                                  <td><span className="sports-status-chip confirmed">{r.status}</span></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* -------------------------------------------------------------
                    ACCORDION 3: COACH SUBSECTION
                    ------------------------------------------------------------- */}
                {(membersSubView === 'all' || membersSubView === 'coach') && (
                  <div className={`sports-accordion-card ${accordionOpen.coach ? 'open' : ''}`}>
                    <div className="sports-accordion-header" onClick={() => toggleAccordion('coach')}>
                      <div className="sports-accordion-title-wrap">
                        <div className="sports-acc-icon purple">
                          <i className="fa-solid fa-dumbbell"></i>
                        </div>
                        <div>
                          <h4 className="sports-acc-title">Sports Coaches & Trainers</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            Certified academy instructors, training schedules, and athlete ratings
                          </span>
                        </div>
                        <span className="sports-acc-badge">{coachesList.length} Coaches</span>
                      </div>

                      <div className="sports-accordion-actions">
                        <i className={`fa-solid fa-chevron-down sports-acc-caret ${accordionOpen.coach ? 'open' : ''}`}></i>
                      </div>
                    </div>

                    {accordionOpen.coach && (
                      <div className="sports-accordion-body">
                        <div className="sports-table-wrapper">
                          <table className="sports-data-table">
                            <thead>
                              <tr>
                                <th>Coach Profile</th>
                                <th>Specialization</th>
                                <th>Duty Shift</th>
                                <th>Athlete Rating</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {coachesList.map((c) => (
                                <tr key={c.id}>
                                  <td>
                                    <div className="sports-member-cell">
                                      <div className="sports-member-thumb" style={{ background: '#EDE9FE', color: '#5B21B6' }}>
                                        {c.name.charAt(0)}
                                      </div>
                                      <strong>{c.name}</strong>
                                    </div>
                                  </td>
                                  <td><span style={{ color: '#8B5CF6', fontWeight: 700 }}>{c.sport}</span></td>
                                  <td>{c.shift}</td>
                                  <td><span style={{ color: '#F59E0B', fontWeight: 800 }}>{c.rating}</span></td>
                                  <td>{c.email}</td>
                                  <td>{c.phone}</td>
                                  <td><span className="sports-status-chip confirmed">{c.status}</span></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* -------------------------------------------------------------
                    ACCORDION 4: ENROLLED ATHLETES & MEMBERS
                    ------------------------------------------------------------- */}
                {(membersSubView === 'all' || membersSubView === 'athletes') && (
                  <div className={`sports-accordion-card ${accordionOpen.athletes ? 'open' : ''}`}>
                    <div className="sports-accordion-header" onClick={() => toggleAccordion('athletes')}>
                      <div className="sports-accordion-title-wrap">
                        <div className="sports-acc-icon amber">
                          <i className="fa-solid fa-users"></i>
                        </div>
                        <div>
                          <h4 className="sports-acc-title">Enrolled Sports Athletes</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            Registered academy athletes, RFID turnstile tags, and active sports passes
                          </span>
                        </div>
                        <span className="sports-acc-badge">{membersList.length} Athletes</span>
                      </div>

                      <div className="sports-accordion-actions">
                        <i className={`fa-solid fa-chevron-down sports-acc-caret ${accordionOpen.athletes ? 'open' : ''}`}></i>
                      </div>
                    </div>

                    {accordionOpen.athletes && (
                      <div className="sports-accordion-body">
                        <div className="sports-table-wrapper">
                          <table className="sports-data-table">
                            <thead>
                              <tr>
                                <th>Athlete Profile</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Primary Sport</th>
                                <th>Subscription Pass</th>
                                <th>RFID Tag</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {membersList.map((m) => (
                                <tr key={m.id}>
                                  <td>
                                    <div className="sports-member-cell">
                                      <div className="sports-member-thumb" style={{ background: '#FEF3C7', color: '#B45309' }}>
                                        {m.name.charAt(0)}
                                      </div>
                                      <strong>{m.name}</strong>
                                    </div>
                                  </td>
                                  <td>{m.email}</td>
                                  <td>{m.phone}</td>
                                  <td><span className="sports-status-chip confirmed">{m.primarySport}</span></td>
                                  <td><strong>{m.plan}</strong></td>
                                  <td><code>{m.rfidTag}</code></td>
                                  <td><span className="sports-status-chip confirmed">{m.status}</span></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================================================================
              6. SUB-VIEW: BOOKINGS
              ================================================================== */}
          {activeNav === 'bookings' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-calendar-days" style={{ color: '#10B981' }}></i>
                    Sports Arena Bookings Ledger
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Real-time match bookings, court reservations, and referee appointments ({filteredBookings.length} total)
                  </p>
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Athlete / Member</th>
                      <th>Sport Discipline</th>
                      <th>Time & Slot</th>
                      <th>Phone</th>
                      <th>Status</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b.id}>
                        <td style={{ fontWeight: 700, color: '#10B981' }}>{b.id}</td>
                        <td>
                          <div className="sports-member-cell">
                            <img src={b.avatar} alt={b.member} className="sports-member-thumb" />
                            <span>{b.member}</span>
                          </div>
                        </td>
                        <td><strong>{b.sport}</strong></td>
                        <td>{b.dateTime}</td>
                        <td>{b.phone}</td>
                        <td>
                          <span className={`sports-status-chip ${b.status.toLowerCase()}`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="sports-amount-cell">₹{b.amount.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================================================
              7. SUB-VIEW: TRAINERS & COACHES
              ================================================================== */}
          {activeNav === 'trainers' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-dumbbell" style={{ color: '#10B981' }}></i>
                    Sports Coaches & Arena Instructors
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Certified academy coaches, shift allocations, and athlete ratings
                  </p>
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Coach Name</th>
                      <th>Specialization / Sport</th>
                      <th>Duty Shift</th>
                      <th>Athlete Rating</th>
                      <th>Contact Email</th>
                      <th>Phone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coachesList.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div className="sports-member-cell">
                            <div className="sports-member-thumb" style={{ background: '#EDE9FE', color: '#5B21B6' }}>
                              {c.name.charAt(0)}
                            </div>
                            <span>{c.name}</span>
                          </div>
                        </td>
                        <td><strong>{c.sport}</strong></td>
                        <td>{c.shift}</td>
                        <td><span style={{ color: '#F59E0B', fontWeight: 700 }}>{c.rating}</span></td>
                        <td>{c.email}</td>
                        <td>{c.phone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================================================
              8. SUB-VIEW: COURTS SECTION (CHANGED FROM FACILITIES)
              ================================================================== */}
          {activeNav === 'courts' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-table-tennis-paddle-ball" style={{ color: '#10B981' }}></i>
                    Sports Courts & Arenas
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Arena turf dimensions, court lighting systems, and live reservation status ({courtsList.length} courts)
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 18 }}>
                {courtsList.map((f) => (
                  <div key={f.id} className="sports-facility-card" style={{ height: 'auto' }}>
                    <img src={f.img} alt={f.name} style={{ width: '100%', height: 160, objectFit: 'cover' }} />
                    <div className="sports-facility-body" style={{ padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 className="sports-facility-title" style={{ fontSize: '1rem' }}>{f.name}</h4>
                        <span className="sports-facility-status">{f.status}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#64748B', marginTop: 6 }}>
                        <span>Campus: <strong>{f.campus}</strong></span>
                        <span>Courts: <strong>{f.courts}</strong></span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 4 }}>
                        Schedule: <strong>{f.timing}</strong>
                      </div>
                      <div style={{ marginTop: 8, fontSize: '0.95rem', fontWeight: 800, color: '#10B981' }}>
                        {f.hourlyRate}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================================================================
              9. SUB-VIEW: PAYMENTS
              ================================================================== */}
          {activeNav === 'payments' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-credit-card" style={{ color: '#10B981' }}></i>
                    Sports Arena Financial Receipts Ledger
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Verified payments for sports passes, court reservations, and academy coaching
                  </p>
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Invoice ID</th>
                      <th>Customer / Athlete</th>
                      <th>Sport Discipline</th>
                      <th>Payment Method</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={`pay-${b.id}`}>
                        <td style={{ fontWeight: 700, color: '#3B82F6' }}>INV-{b.id}</td>
                        <td>
                          <div className="sports-member-cell">
                            <img src={b.avatar} alt={b.member} className="sports-member-thumb" />
                            <span>{b.member}</span>
                          </div>
                        </td>
                        <td>{b.sport}</td>
                        <td><i className="fa-solid fa-wallet" style={{ marginRight: 6, color: '#94A3B8' }}></i>UPI / Online</td>
                        <td>{b.dateTime}</td>
                        <td><span className="sports-status-chip confirmed">Paid</span></td>
                        <td className="sports-amount-cell">₹{b.amount.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================================================
              10. SUB-VIEW: REPORTS
              ================================================================== */}
          {activeNav === 'reports' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-chart-column" style={{ color: '#10B981' }}></i>
                    Sports Utilization & Revenue Reports
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Monthly arena revenue distribution, peak court hours, and seasonal trends
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                <div style={{ background: '#F8FAFC', padding: 20, borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.84rem', color: '#64748B', fontWeight: 600 }}>Peak Arena Hours</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A', marginTop: 4 }}>06:00 - 09:30 PM</div>
                  <div style={{ fontSize: '0.78rem', color: '#10B981', marginTop: 4 }}>96.2% Court Utilization</div>
                </div>

                <div style={{ background: '#F8FAFC', padding: 20, borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.84rem', color: '#64748B', fontWeight: 600 }}>Highest Grossing Sport</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A', marginTop: 4 }}>Cricket Turf</div>
                  <div style={{ fontSize: '0.78rem', color: '#10B981', marginTop: 4 }}>₹5,60,660 Generated this month</div>
                </div>

                <div style={{ background: '#F8FAFC', padding: 20, borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.84rem', color: '#64748B', fontWeight: 600 }}>Member Retention Rate</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A', marginTop: 4 }}>89.4%</div>
                  <div style={{ fontSize: '0.78rem', color: '#10B981', marginTop: 4 }}>+4.2% YoY Improvement</div>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================================
              11. SUB-VIEW: SETTINGS
              ================================================================== */}
          {activeNav === 'settings' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-gear" style={{ color: '#10B981' }}></i>
                    Sports Venue & Facility Settings
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Campus rules, floodlight timers, cancellation windows, and slot duration
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 600 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0' }}>
                  <div>
                    <strong>Online Auto-Confirmation</strong>
                    <div style={{ fontSize: '0.78rem', color: '#64748B' }}>Instantly confirm court reservations upon payment</div>
                  </div>
                  <input type="checkbox" defaultChecked style={{ accentColor: '#10B981', width: 18, height: 18 }} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0' }}>
                  <div>
                    <strong>Automated Floodlight Cutoff</strong>
                    <div style={{ fontSize: '0.78rem', color: '#64748B' }}>Power down arena lights 15 minutes past slot end</div>
                  </div>
                  <input type="checkbox" defaultChecked style={{ accentColor: '#10B981', width: 18, height: 18 }} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0' }}>
                  <div>
                    <strong>Cancellation Window</strong>
                    <div style={{ fontSize: '0.78rem', color: '#64748B' }}>Allow cancellations up to 4 hours prior to match</div>
                  </div>
                  <span style={{ fontWeight: 700, color: '#10B981' }}>4 Hours</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ====================================================================
          MODAL: ADD SPORTS ADMINISTRATOR (+ ADD ADMIN BUTTON)
          ==================================================================== */}
      {showAddAdminModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(5px)'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: 14,
            padding: 26,
            width: '92%',
            maxWidth: 500,
            boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
            border: '1px solid #E2E8F0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: '#D1FAE5', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="fa-solid fa-shield-halved"></i>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0F172A' }}>
                    Add Sports Administrator
                  </h3>
                  <span style={{ fontSize: '0.76rem', color: '#64748B' }}>Assign administrator authority for Sports Arenas</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddAdminModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#94A3B8' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAdminSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Administrator Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Varma"
                  value={newAdminForm.name}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, name: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Official Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ramesh.sports@pams.in"
                  value={newAdminForm.email}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, email: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Contact Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={newAdminForm.phone}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, phone: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Assigned Domain
                </label>
                <input
                  type="text"
                  disabled
                  value="Sports Arenas & Venues"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #E2E8F0', background: '#F8FAFC', color: '#10B981', fontWeight: 700, fontSize: '0.88rem' }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
                    Login Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setNewAdminForm({ ...newAdminForm, password: generateAutoPassword() })}
                    style={{ background: 'none', border: 'none', color: '#10B981', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Generate New
                  </button>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    value={newAdminForm.password}
                    onChange={(e) => setNewAdminForm({ ...newAdminForm, password: e.target.value })}
                    style={{ flexGrow: 1, padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.88rem', fontFamily: 'monospace' }}
                  />
                  <button
                    type="button"
                    onClick={handleCopyPassword}
                    style={{ padding: '0 14px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#F8FAFC', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}
                  >
                    {copiedPassword ? '✓ Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                <input
                  type="checkbox"
                  id="sendCredsEmail"
                  checked={newAdminForm.sendEmail}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, sendEmail: e.target.checked })}
                  style={{ width: 16, height: 16, accentColor: '#10B981' }}
                />
                <label htmlFor="sendCredsEmail" style={{ fontSize: '0.8rem', color: '#475569', cursor: 'pointer' }}>
                  Dispatch credentials email to administrator via SMTP
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                <button
                  type="button"
                  onClick={() => setShowAddAdminModal(false)}
                  style={{ padding: '9px 16px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: 'pointer', fontWeight: 600, color: '#475569' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adminCreating}
                  className="sports-btn-primary"
                  style={{ padding: '9px 20px' }}
                >
                  {adminCreating ? 'Creating Admin...' : 'Create Sports Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
