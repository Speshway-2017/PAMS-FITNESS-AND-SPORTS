import React, { useState, useEffect } from 'react';
import {
  fetchAdminUsers,
  fetchAdminBookings,
  createAdminBooking,
  updateAdminBookingStatus,
  deleteAdminBooking,
  fetchAdminAttendance,
  fetchAdminPayments,
  deleteAdminPayment,
} from '../services/api';
import AthleteMemberProfilePage from './AthleteMemberProfilePage';
import StaffMemberProfilePage from './StaffMemberProfilePage';
import gymPushupsImg from '../assets/gym_pushups.jpg';
import yogaMeditationImg from '../assets/yoga_meditation.jpg';
import zumbaDanceImg from '../assets/zumba_dance_party.jpg';
import groupClassStrengthImg from '../assets/group_class_strength.jpg';
import './DisciplineServiceManager.css';

// SVG ICONS EXACTLY MATCHING USER SCREENSHOT
const SteamBowlIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2B2F38" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 4c1 1.5 1 3 0 4.5" />
    <path d="M12 3c1 1.8 1 3.5 0 5.5" />
    <path d="M17 4c1 1.5 1 3 0 4.5" />
    <path d="M4 11h16c0 5-3.5 9-8 9s-8-4-8-9z" />
  </svg>
);

const DownloadInvoiceIcon = ({ color = '#FF3278' }) => (
  <div className="invoice-icon-combo">
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="14" y2="17" />
    </svg>
    <svg width="10" height="10" viewBox="0 0 24 24" fill="#FFF" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="invoice-arrow-sub">
      <circle cx="12" cy="12" r="10" fill="#FFF" stroke={color} strokeWidth="2.5" />
      <line x1="12" y1="7" x2="12" y2="17" stroke={color} />
      <polyline points="7 12 12 17 17 12" stroke={color} />
    </svg>
  </div>
);

const RupeeRibbonIcon = ({ color = '#FF3278' }) => (
  <svg width="22" height="26" viewBox="0 0 24 28" fill="none">
    <path d="M4 2h16a2 2 0 0 1 2 2v22l-10-5-10 5V4a2 2 0 0 1 2-2z" stroke="#64748B" strokeWidth="1.8" fill="#FFFFFF"/>
    <text x="12" y="15" textAnchor="middle" fontSize="11" fontWeight="800" fill={color} fontFamily="sans-serif">₹</text>
  </svg>
);

// Discipline Configurations (Gym & Fitness, Sports Arenas)
const DISCIPLINE_CONFIGS = {
  gym: {
    id: 'gym',
    name: 'Gym & Fitness Arena',
    shortName: 'Gym & Fitness',
    icon: '🏋️',
    color: '#FF202B',
    accentClass: 'gym',
    tagline: 'Hypertrophy, Powerlifting & Strength Conditioning',
    defaultDayPassPrice: 299,
    defaultImg: gymPushupsImg,
    defaultPrograms: ['Strength & Powerlifting', 'Hypertrophy Muscle Sculpt', 'HIIT Shred', 'Functional Mobility'],
  },
  fitness: {
    id: 'fitness',
    name: 'Gym & Fitness Arena',
    shortName: 'Gym & Fitness',
    icon: '🏋️',
    color: '#FF202B',
    accentClass: 'gym',
    tagline: 'Hypertrophy, Powerlifting & Strength Conditioning',
    defaultDayPassPrice: 299,
    defaultImg: gymPushupsImg,
    defaultPrograms: ['Strength & Powerlifting', 'Hypertrophy Muscle Sculpt', 'HIIT Shred', 'Functional Mobility'],
  },
  sports: {
    id: 'sports',
    name: 'Sports Arenas & Academy',
    shortName: 'Sports Arenas',
    icon: '🏸',
    color: '#10B981',
    accentClass: 'sports',
    tagline: 'Badminton Courts, Turf Cricket, Football & Indoor Games',
    defaultDayPassPrice: 499,
    defaultImg: groupClassStrengthImg,
    defaultPrograms: ['Badminton Coaching', 'Box Cricket League', 'Football Turf', 'Table Tennis Arena'],
  },
  yoga: {
    id: 'yoga',
    name: 'Yoga & Mindfulness Sanctuary',
    shortName: 'Yoga',
    icon: '🧘',
    color: '#8B5CF6',
    accentClass: 'yoga',
    tagline: 'Vinyasa Flow, Hatha Alignment & Breathwork Pranayama',
    defaultDayPassPrice: 349,
    defaultImg: yogaMeditationImg,
    defaultPrograms: ['Hatha Alignment', 'Power Vinyasa Flow', 'Yin Restorative', 'Mindfulness & Meditation'],
  },
  zumba: {
    id: 'zumba',
    name: 'Zumba & Dance Cardio Studio',
    shortName: 'Zumba',
    icon: '💃',
    color: '#EC4899',
    accentClass: 'zumba',
    tagline: 'Latin Rhythm, Dance Cardio Party & Zumba Toning',
    defaultDayPassPrice: 399,
    defaultImg: zumbaDanceImg,
    defaultPrograms: ['Zumba Dance Party', 'Latin Cardio Rhythm', 'Zumba Toning & Sculpt', 'Aqua Zumba Splash'],
  },
  cardio: {
    id: 'cardio',
    name: 'Cardio & HIIT Zone',
    shortName: 'Cardio & HIIT',
    icon: '⚡',
    color: '#06B6D4',
    accentClass: 'gym',
    tagline: 'Treadmill Sprints, Rowers, Assault Bikes & Metabolic Circuits',
    defaultDayPassPrice: 249,
    defaultImg: gymPushupsImg,
    defaultPrograms: ['HIIT Tabata Burnout', 'Endurance Treadmill Sprints', 'Concept2 Rowing Circuits', 'Assault Bike VO2 Max'],
  },
  crossfit: {
    id: 'crossfit',
    name: 'CrossFit & Functional Arena',
    shortName: 'CrossFit',
    icon: '🔥',
    color: '#F97316',
    accentClass: 'gym',
    tagline: 'Olympic Lifting, Kettlebells, Sled Pushes & Calisthenics',
    defaultDayPassPrice: 399,
    defaultImg: groupClassStrengthImg,
    defaultPrograms: ['Daily WOD (Workout of the Day)', 'Olympic Barbell Snatch & Clean', 'Kettlebell Complex', 'Plyometric Box & Rig Calisthenics'],
  },
};

export default function DisciplineServiceManager({
  discipline = 'gym',
  initialDiscipline = 'gym',
  initialAccordion = 'users',
  singleSection = null,
  isSuperAdmin = false,
  onSwitchDiscipline,
  showToast,
}) {
  const currentDiscipline = discipline || initialDiscipline || 'gym';
  const config = DISCIPLINE_CONFIGS[currentDiscipline] || DISCIPLINE_CONFIGS.gym;

  // Active accordion section when in multi-accordion view
  const [activeAccordion, setActiveAccordion] = useState(initialAccordion || 'users');
  const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);

  useEffect(() => {
    if (initialAccordion) {
      setActiveAccordion(initialAccordion);
    }
  }, [initialAccordion, currentDiscipline]);

  // Local storage keys per discipline
  const USERS_KEY = `pams_${discipline}_users`;
  const STAFF_KEY = `pams_${discipline}_staff`;
  const BOOKINGS_KEY = `pams_${discipline}_bookings`;
  const ATTENDANCE_KEY = `pams_${discipline}_attendance`;
  const DAYPASS_KEY = `pams_${discipline}_daypasses`;

  // Legacy dummy data filter helpers
  const cleanLegacyDummyUsers = (list) => Array.isArray(list) ? list.filter(u => !['u1', 'u2', 'u3', 'u4'].includes(u?.id)) : [];
  const cleanLegacyDummyStaff = (list) =>
    Array.isArray(list)
      ? list.filter(
          (s) =>
            s &&
            !['s1', 's2'].includes(s?.id) &&
            (s.role || '').toLowerCase().replace(/[\s_-]/g, '') !== 'superadmin' &&
            !(s.role || '').toLowerCase().includes('admin') &&
            !(s.role || '').toLowerCase().includes('administrator') &&
            s.email !== 'abhigangamolla@gmail.com' &&
            !(s.name && s.name.toLowerCase().includes('super admin'))
        )
      : [];
  const cleanLegacyDummyBookings = (list) =>
    Array.isArray(list)
      ? list.filter(
          (b) =>
            b &&
            !['#3820149870', '#3820149871', '#3820149872'].includes(b?.id) &&
            b?.mrp !== '₹ 24130.00' &&
            b?.program !== '12 Months PAMS Pass PRO'
        )
      : [];
  const cleanLegacyDummyDayPasses = (list) => Array.isArray(list) ? list.filter(p => !['DP-901', 'DP-902'].includes(p?.id)) : [];
  const cleanLegacyDummyAttendance = (list) => Array.isArray(list) ? list.filter(a => !['att-1', 'att-2', 'att-3'].includes(a?.id)) : [];

  // Helper to filter and map coaches and staff per discipline (EXCLUDING admins, superadmins, customers and regular members)
  const extractAndMapStaff = (adminList = [], customStaff = [], targetDiscipline = 'gym') => {
    const isSports = (targetDiscipline || '').toLowerCase() === 'sports';

    const matchedStaffUsers = (adminList || [])
      .filter((u) => {
        if (!u) return false;
        const roleLower = (u.role || '').toLowerCase().replace(/[\s_-]/g, '');
        // Exclude superadmin, admin and administrator roles (Admins are strictly managed under Admin Management table, not staff roster)
        if (
          roleLower === 'superadmin' ||
          roleLower === 'admin' ||
          roleLower === 'administrator' ||
          roleLower.includes('admin') ||
          roleLower.includes('administrator') ||
          u.email === 'abhigangamolla@gmail.com' ||
          (u.name && u.name.toLowerCase().includes('super admin'))
        ) {
          return false;
        }

        // CRITICAL: Customers and regular members must NEVER come under Staff Roster!
        if (roleLower === 'customer' || roleLower === 'member' || roleLower === 'user') {
          return false;
        }

        // Accept only coaching, trainer, receptionist and floor staff roles
        const isStaff = ['staff', 'trainer', 'coach', 'receptionist', 'instructor', 'frontdesk', 'floorstaff'].includes(roleLower);
        if (!isStaff) return false;

        // Strict discipline isolation:
        const srv = (u.assignedService || u.adminDomain || u.category || u.discipline || '').toLowerCase();
        if (isSports) {
          // In Sports Arenas: sports personnel only
          const isSportsMatch =
            srv === 'sports' ||
            ['badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis', 'court'].some((k) =>
              srv.includes(k)
            );
          const isGymSpecific = ['gym', 'fitness', 'yoga', 'zumba', 'crossfit'].includes(srv);
          return isSportsMatch && !isGymSpecific;
        } else {
          // In Gym & Fitness: gym/fitness personnel only
          const isGymMatch =
            srv === 'fitness' ||
            srv === 'gym' ||
            ['fitness', 'gym', 'yoga', 'zumba', 'crossfit', 'strength', 'powerlifting'].some((k) =>
              srv.includes(k)
            ) ||
            (!srv.includes('sport') &&
              !['badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis'].some((k) =>
                srv.includes(k)
              ));
          const isSportsSpecific =
            srv === 'sports' ||
            ['badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis'].some((k) =>
              srv.includes(k)
            );
          return isGymMatch && !isSportsSpecific;
        }
      })
      .map((u, idx) => {
        const roleLower = (u.role || '').toLowerCase().replace(/[\s_-]/g, '');
        let displayRole = u.specialty;
        if (!displayRole) {
          if (roleLower === 'trainer' || roleLower === 'coach') {
            displayRole = isSports ? 'Sports & Arena Coach' : 'Certified Fitness Trainer';
          } else if (roleLower === 'receptionist' || roleLower === 'frontdesk') {
            displayRole = 'Front Desk & Receptionist';
          } else if (roleLower === 'staff') {
            displayRole = isSports ? 'Arena Operations Staff' : 'Floor & Equipment Staff';
          } else {
            displayRole = isSports ? 'Sports Coach' : 'Fitness Trainer';
          }
        }

        return {
          id: u._id || `staff_${u.email || Date.now()}_${idx}`,
          name: u.name,
          role: displayRole,
          shift: u.shift || (idx % 2 === 0 ? '06:00 AM - 02:00 PM (Morning)' : '02:00 PM - 10:00 PM (Evening)'),
          phone: u.phone || '+91 98765 43210',
          rating: u.rating || '5.0 ★',
          email: u.email || '',
          discipline: isSports ? 'sports' : 'gym',
        };
      });

    const combined = [...matchedStaffUsers];
    (customStaff || []).forEach((s) => {
      const sRoleLower = (s.role || '').toLowerCase();
      if (sRoleLower === 'customer' || sRoleLower === 'member' || sRoleLower === 'user') return;
      if (
        sRoleLower === 'admin' ||
        sRoleLower === 'administrator' ||
        sRoleLower.includes('admin') ||
        sRoleLower.includes('superadmin') ||
        sRoleLower.includes('administrator')
      ) return;
      if (
        !combined.some(
          (c) =>
            c.id === s.id ||
            (s.email && c.email === s.email) ||
            (s.name && c.name?.toLowerCase() === s.name?.toLowerCase())
        )
      ) {
        combined.push(s);
      }
    });
    return combined;
  };

  // Helper to filter and map customers/members per discipline into Users Management
  const extractAndMapUsers = (adminList = [], customUsers = [], targetDiscipline = 'gym') => {
    const isSports = (targetDiscipline || '').toLowerCase() === 'sports';

    const matchedUsers = (adminList || [])
      .filter((u) => {
        if (!u) return false;
        const roleLower = (u.role || '').toLowerCase().replace(/[\s_-]/g, '');
        // Exclude superadmins, admins and staff from regular user management list
        if (
          roleLower === 'superadmin' ||
          roleLower === 'admin' ||
          roleLower === 'trainer' ||
          roleLower === 'coach' ||
          roleLower === 'staff' ||
          roleLower === 'receptionist' ||
          roleLower === 'manager' ||
          roleLower === 'instructor' ||
          u.email === 'abhigangamolla@gmail.com' ||
          (u.name && u.name.toLowerCase().includes('super admin'))
        ) {
          return false;
        }

        // Must be customer, member, user
        const isCustomer = roleLower === 'customer' || roleLower === 'member' || roleLower === 'user' || !roleLower;
        if (!isCustomer) return false;

        // Strict discipline isolation
        const srv = (u.assignedService || u.adminDomain || u.category || u.discipline || '').toLowerCase();
        if (isSports) {
          const isSportsMatch =
            srv === 'sports' ||
            ['badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis', 'court'].some((k) =>
              srv.includes(k)
            );
          const isGymSpecific = ['gym', 'fitness', 'yoga', 'zumba', 'crossfit'].includes(srv);
          return isSportsMatch && !isGymSpecific;
        } else {
          const isGymMatch =
            srv === 'fitness' ||
            srv === 'gym' ||
            ['fitness', 'gym', 'yoga', 'zumba', 'crossfit', 'strength', 'powerlifting'].some((k) =>
              srv.includes(k)
            ) ||
            (!srv.includes('sport') &&
              !['badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis'].some((k) =>
                srv.includes(k)
              ));
          const isSportsSpecific =
            srv === 'sports' ||
            ['badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis'].some((k) =>
              srv.includes(k)
            );
          return isGymMatch && !isSportsSpecific;
        }
      })
      .map((u, idx) => ({
        id: u._id || `u_${u.email || Date.now()}_${idx}`,
        name: u.name || 'Member Athlete',
        phone: u.phone || '+91 98765 43210',
        email: u.email || 'customer@pamsfitness.com',
        plan: u.currentPlan || u.plan || u.membershipStatus || 'Free Explorer',
        status: u.status === 'inactive' || u.status === 'Suspended' ? 'Suspended' : 'Active',
        joinDate: u.createdAt ? new Date(u.createdAt).toISOString().split('T')[0] : (u.joinDate || '2026-10-08'),
        emergencyContact: u.emergencyContact || '+91 94401 88992',
        bioTag: u.bioTag || `PAMS-BIO-${(u.name || 'USR').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase()}-941`,
        assignedService: u.assignedService || (isSports ? 'Sports Arenas' : 'Gym & Fitness'),
        memberships: u.memberships || [],
        payments: u.payments || [],
        attendance: u.attendance || [],
        bookings: u.bookings || [],
        raw: u,
      }));

    const combined = [...matchedUsers];
    (customUsers || []).forEach((u) => {
      if (!combined.some((c) => c.id === u.id || (u.email && c.email === u.email) || (u.name && c.name?.toLowerCase() === u.name?.toLowerCase()))) {
        combined.push({
          id: u.id || `u_custom_${Date.now()}`,
          name: u.name || 'Member Athlete',
          phone: u.phone || '+91 98765 43210',
          email: u.email || 'customer@pamsfitness.com',
          plan: u.plan || 'Standard Monthly',
          status: u.status || 'Active',
          joinDate: u.joinDate || '2026-10-08',
          emergencyContact: u.emergencyContact || '+91 94401 88992',
          bioTag: u.bioTag || `PAMS-BIO-${(u.name || 'USR').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase()}-941`,
          assignedService: u.assignedService || (isSports ? 'Sports Arenas' : 'Gym & Fitness'),
          memberships: u.memberships || [],
          payments: u.payments || [],
          attendance: u.attendance || [],
          bookings: u.bookings || [],
          raw: u,
        });
      }
    });
    return combined;
  };

  // 1. User Management State (Customers / Members Roster)
  const [usersList, setUsersList] = useState(() => {
    try {
      const stored = localStorage.getItem(USERS_KEY);
      const customUsers = stored ? cleanLegacyDummyUsers(JSON.parse(stored)) : [];

      const isSports = currentDiscipline.toLowerCase() === 'sports';
      const categoryKey = isSports ? 'pams_sports_admin_users' : 'pams_fitness_admin_users';
      const adminStorage = localStorage.getItem(categoryKey);
      let adminList = [];
      if (adminStorage) {
        try {
          adminList = JSON.parse(adminStorage);
        } catch (e) {
          adminList = [];
        }
      }

      return extractAndMapUsers(adminList, customUsers, currentDiscipline);
    } catch (e) {}
    return [];
  });

  const [userSearch, setUserSearch] = useState('');
  const [showUserForm, setShowUserForm] = useState(false);
  const [viewingUser, setViewingUser] = useState(null);
  const [customerDetailTab, setCustomerDetailTab] = useState('overview');
  const [editingUser, setEditingUser] = useState(null);
  const [newUserName, setNewUserName] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPlan, setNewUserPlan] = useState('Standard Monthly');

  // 2. Staff Management State (Dedicated Coach, Admin & Trainer Roster)
  const [staffList, setStaffList] = useState(() => {
    try {
      const stored = localStorage.getItem(STAFF_KEY);
      const customStaff = stored ? cleanLegacyDummyStaff(JSON.parse(stored)) : [];

      const isSports = currentDiscipline.toLowerCase() === 'sports';
      const categoryKey = isSports ? 'pams_sports_admin_users' : 'pams_fitness_admin_users';
      const adminStorage = localStorage.getItem(categoryKey);
      let adminList = [];
      if (adminStorage) {
        try {
          adminList = JSON.parse(adminStorage);
        } catch (e) {
          adminList = [];
        }
      }

      return extractAndMapStaff(adminList, customStaff, currentDiscipline);
    } catch (e) {}
    return [];
  });

  useEffect(() => {
    let isMounted = true;
    const loadDisciplineData = async () => {
      try {
        const storedStaff = localStorage.getItem(STAFF_KEY);
        const customStaff = storedStaff ? cleanLegacyDummyStaff(JSON.parse(storedStaff)) : [];

        const storedUsers = localStorage.getItem(USERS_KEY);
        const customUsers = storedUsers ? cleanLegacyDummyUsers(JSON.parse(storedUsers)) : [];

        let adminList = [];
        const isSports = currentDiscipline.toLowerCase() === 'sports';
        const categoryKey = isSports ? 'pams_sports_admin_users' : 'pams_fitness_admin_users';
        const adminStorage = localStorage.getItem(categoryKey);
        if (adminStorage) {
          try {
            adminList = JSON.parse(adminStorage);
          } catch (e) {
            adminList = [];
          }
        }

        const token = localStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || 'token';
        try {
          const cat = isSports ? 'sports' : 'fitness';
          const res = await fetchAdminUsers(token, { assignedService: cat });
          if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
            adminList = res.data;
          }
        } catch (e) {}

        if (isMounted) {
          const finalStaff = extractAndMapStaff(adminList, customStaff, currentDiscipline);
          setStaffList(finalStaff);

          const finalUsers = extractAndMapUsers(adminList, customUsers, currentDiscipline);
          setUsersList(finalUsers);

          try {
            const bRes = await fetchAdminBookings(token);
            if (bRes?.data && Array.isArray(bRes.data)) {
              const liveBookings = bRes.data.map((b) => ({
                id: b.bookingId || b._id,
                _id: b._id,
                customerName: b.customerName || 'Athlete Member',
                customerEmail: b.customerEmail || '',
                customerPhone: b.customerPhone || '',
                activity: b.activity || (isSports ? 'Sports Arena Session' : 'Gym & Fitness Access'),
                facilityCourt: b.facilityCourt || (isSports ? 'Court 1 / Main Arena' : 'Main Strength Floor'),
                date: b.date || (b.createdAt ? new Date(b.createdAt).toISOString().split('T')[0] : 'Today'),
                timeSlot: b.timeSlot || '06:00 AM - 07:00 AM',
                amount: b.amount ? `₹ ${Number(b.amount).toLocaleString('en-IN')}` : '₹ 0',
                numericAmount: Number(b.amount) || 0,
                paymentStatus: b.paymentStatus || 'paid',
                paymentMode: b.paymentMethod || 'Online / UPI',
                status: b.status || 'confirmed',
                notes: b.notes || '',
              }));

              const disciplineBookings = liveBookings.filter((b) => {
                const act = (b.activity || '').toLowerCase();
                if (isSports) {
                  return (
                    act.includes('sport') ||
                    act.includes('badminton') ||
                    act.includes('cricket') ||
                    act.includes('football') ||
                    act.includes('swim') ||
                    act.includes('court') ||
                    act.includes('turf')
                  );
                } else {
                  return (
                    !act.includes('badminton') &&
                    !act.includes('cricket') &&
                    !act.includes('football') &&
                    !act.includes('swim')
                  );
                }
              });

                            setBookingsList(disciplineBookings.length > 0 ? disciplineBookings : liveBookings);
            }
          } catch (bErr) {
            console.error('Error fetching admin bookings:', bErr);
          }

          try {
            const attRes = await fetchAdminAttendance(token);
            if (attRes?.data && Array.isArray(attRes.data)) {
              const liveAttendance = attRes.data.map((l) => ({
                id: l.id || l.logId || `LOG-${String(l._id).slice(-4)}`,
                _id: l._id,
                logId: l.logId || l.id,
                customerId: l.customerId || '',
                userId: l.userId || '',
                name: l.name || 'Member Athlete',
                email: l.email || '',
                phone: l.phone || '',
                plan: l.plan || 'Standard Membership',
                gate: l.gate || l.terminal || 'Turnstile Gate Alpha-1',
                terminal: l.terminal || l.gate || 'Turnstile Gate Alpha-1',
                timeIn: l.timeIn || l.in || '--',
                timeOut: l.timeOut || l.out || '--',
                in: l.in || l.timeIn || '--',
                out: l.out || l.timeOut || '--',
                time: l.timeIn || l.in || '--',
                date: l.date || (l.createdAt ? new Date(l.createdAt).toISOString().split('T')[0] : ''),
                status: l.status || 'Active Inside',
                duration: l.duration || 'Active In Arena',
                verification: l.verification || 'Manual OTP Verified',
                checkInTimestamp: l.checkInTimestamp || l.createdAt,
                method: l.verification || 'Turnstile Scan',
              }));

              if (liveAttendance.length > 0) {
                setAttendanceLog(liveAttendance);
                localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(liveAttendance));
              }
            }
          } catch (attErr) {
            console.error('Error fetching admin attendance:', attErr);
          }
        }
      } catch (e) {
        console.error('Error loading discipline data:', e);
      }
    };

    loadDisciplineData();
    return () => {
      isMounted = false;
    };
  }, [currentDiscipline, discipline]);

  const [staffSearch, setStaffSearch] = useState('');
  const [showStaffForm, setShowStaffForm] = useState(false);
  const [viewingStaff, setViewingStaff] = useState(null);
  const [editingStaff, setEditingStaff] = useState(null);
  const [staffShiftFilter, setStaffShiftFilter] = useState('ALL');
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('Senior Fitness Coach');
  const [newStaffShift, setNewStaffShift] = useState('06:00 AM - 02:00 PM (Morning)');
  const [newStaffPhone, setNewStaffPhone] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffRating, setNewStaffRating] = useState('5.0 ★');

  // 3. Instant Booking State
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('ALL');
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    athleteName: '',
    athletePhone: '',
    customerEmail: '',
    program: config.defaultPrograms[0],
    facilityCourt: (currentDiscipline || '').toLowerCase() === 'sports' ? 'Badminton Court 1' : 'Main Strength Floor',
    date: new Date().toISOString().split('T')[0],
    timeSlot: '06:00 AM - 07:00 AM',
    paymentMode: 'UPI / QR Code',
    amount: '1200',
    status: 'confirmed',
  });

  // 4. Bookings & Passes Cards Stack State (Empty default, no dummy data)
  const [bookingsList, setBookingsList] = useState(() => {
    try {
      const stored = localStorage.getItem(BOOKINGS_KEY);
      if (stored) return cleanLegacyDummyBookings(JSON.parse(stored));
    } catch (e) {}
    return [];
  });

  // 5. Day Pass State (Empty default, no dummy data)
  const [dayPassForm, setDayPassForm] = useState({
    athleteName: '',
    athletePhone: '',
    date: new Date().toISOString().split('T')[0],
    price: config.defaultDayPassPrice,
    paymentMethod: 'UPI',
  });
  const [issuedDayPasses, setIssuedDayPasses] = useState(() => {
    try {
      const stored = localStorage.getItem(DAYPASS_KEY);
      if (stored) return cleanLegacyDummyDayPasses(JSON.parse(stored));
    } catch (e) {}
    return [];
  });

  // 6. Attendance Ledger State (Empty default, no dummy data)
    const [attendanceLog, setAttendanceLog] = useState(() => {
    try {
      const stored = localStorage.getItem(ATTENDANCE_KEY);
      if (stored) return cleanLegacyDummyAttendance(JSON.parse(stored));
    } catch (e) {}
    return [];
  });
  const [checkInName, setCheckInName] = useState('');
    // 6. Payments State (Live Original Database Transactions)
  const [paymentsList, setPaymentsList] = useState([]);
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('ALL');
  const [paymentDateFilter, setPaymentDateFilter] = useState('');

  const refreshPayments = async () => {
    try {
      const token = localStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || 'token';
      const payRes = await fetchAdminPayments(token);
      if (payRes?.data && Array.isArray(payRes.data)) {
        setPaymentsList(payRes.data);
        if (showToast) showToast('Payment records synchronized from database');
      }
    } catch (err) {
      console.error('Error refreshing payments:', err);
    }
  };

  const handleDeletePayment = async (p) => {
    if (!window.confirm(`Are you sure you want to remove payment record ${p.invoiceId || p.id} for ${p.customer || 'customer'}?`)) return;
    try {
      const token = localStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || 'token';
      await deleteAdminPayment(token, p._id || p.id || p.invoiceId);
      setPaymentsList(paymentsList.filter((item) => (item.id !== p.id && item._id !== p._id && item.invoiceId !== p.invoiceId)));
      if (showToast) showToast('Payment transaction deleted successfully');
    } catch (err) {
      console.error('Error deleting payment:', err);
      if (showToast) showToast('Failed to delete payment', 'error');
    }
  };
  const [attendanceDateFilter, setAttendanceDateFilter] = useState(''); // '' means All Dates
  const [attendanceSearch, setAttendanceSearch] = useState('');
  const [attendanceStatusFilter, setAttendanceStatusFilter] = useState('ALL');

  const refreshAttendance = async () => {
    try {
      const token = localStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || 'token';
      const attRes = await fetchAdminAttendance(token);
      if (attRes?.data && Array.isArray(attRes.data)) {
        const liveAttendance = attRes.data.map((l) => ({
          id: l.id || l.logId || `LOG-${String(l._id).slice(-4)}`,
          _id: l._id,
          logId: l.logId || l.id,
          customerId: l.customerId || '',
          userId: l.userId || '',
          name: l.name || 'Member Athlete',
          email: l.email || '',
          phone: l.phone || '',
          plan: l.plan || 'Standard Membership',
          gate: l.gate || l.terminal || 'Turnstile Gate Alpha-1',
          terminal: l.terminal || l.gate || 'Turnstile Gate Alpha-1',
          timeIn: l.timeIn || l.in || '--',
          timeOut: l.timeOut || l.out || '--',
          in: l.in || l.timeIn || '--',
          out: l.out || l.timeOut || '--',
          time: l.timeIn || l.in || '--',
          date: l.date || (l.createdAt ? new Date(l.createdAt).toISOString().split('T')[0] : ''),
          status: l.status || 'Active Inside',
          duration: l.duration || 'Active In Arena',
          verification: l.verification || 'Manual OTP Verified',
          checkInTimestamp: l.checkInTimestamp || l.createdAt,
          method: l.verification || 'Turnstile Scan',
        }));
        setAttendanceLog(liveAttendance);
        if (showToast) showToast('Attendance logs updated from database');
      }
    } catch (err) {
      console.error('Error refreshing attendance:', err);
    }
  };

  // Save changes helpers
  const saveUsers = (newList) => {
    setUsersList(newList);
    localStorage.setItem(USERS_KEY, JSON.stringify(newList));
  };
  const saveStaff = (newList) => {
    setStaffList(newList);
    localStorage.setItem(STAFF_KEY, JSON.stringify(newList));
  };
  const saveBookings = (newList) => {
    setBookingsList(newList);
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(newList));
  };
  const saveAttendance = (newList) => {
    setAttendanceLog(newList);
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(newList));
  };

  // 1. User Handlers
  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserPhone.trim()) {
      if (showToast) showToast('Please enter member name and contact phone', 'error');
      return;
    }
    const newUser = {
      id: `u-${Date.now()}`,
      name: newUserName.trim(),
      phone: newUserPhone.trim(),
      email: newUserEmail.trim() || 'member@pamsfitness.com',
      plan: newUserPlan,
      status: 'Active',
      joinDate: new Date().toISOString().split('T')[0],
    };
    saveUsers([newUser, ...usersList]);
    setNewUserName('');
    setNewUserPhone('');
    setNewUserEmail('');
    setShowUserForm(false);
    if (showToast) showToast(`Member ${newUser.name} registered successfully in ${config.shortName}!`);
  };

  const handleSaveEditUser = (e) => {
    e.preventDefault();
    if (!editingUser.name.trim() || !editingUser.phone.trim()) {
      if (showToast) showToast('Please enter member name and contact phone', 'error');
      return;
    }
    const updatedList = usersList.map((u) => (u.id === editingUser.id ? editingUser : u));
    saveUsers(updatedList);
    if (viewingUser && (viewingUser.id === editingUser.id || viewingUser._id === editingUser._id)) {
      setViewingUser({ ...editingUser });
    }
    if (showToast) showToast(`Member ${editingUser.name} updated successfully!`);
    setEditingUser(null);
  };

  const handleDeleteUser = (id) => {
    saveUsers(usersList.filter((u) => u.id !== id));
    if (viewingUser && (viewingUser.id === id || viewingUser._id === id)) {
      setViewingUser(null);
    }
    if (showToast) showToast('Member removed from roster.');
  };

  // 2. Staff Handlers
  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffRole.trim()) {
      if (showToast) showToast('Please enter coach name and coaching role', 'error');
      return;
    }
    const newStaff = {
      id: `coach-${Date.now()}`,
      name: newStaffName.trim(),
      role: newStaffRole.trim(),
      shift: newStaffShift,
      phone: newStaffPhone.trim() || '+91 98765 43210',
      email: newStaffEmail.trim() || '',
      rating: newStaffRating || '5.0 ★',
      discipline: currentDiscipline,
    };
    saveStaff([...staffList, newStaff]);
    setNewStaffName('');
    setNewStaffRole('Senior Fitness Coach');
    setNewStaffPhone('');
    setNewStaffEmail('');
    setShowStaffForm(false);
    if (showToast) showToast(`Coach ${newStaff.name} added to ${config.shortName} staff roster!`);
  };

  const handleSaveEditStaff = (e) => {
    e.preventDefault();
    if (!editingStaff.name.trim() || !editingStaff.role.trim()) {
      if (showToast) showToast('Please enter coach name and specialty', 'error');
      return;
    }
    const updatedList = staffList.map((s) => (s.id === editingStaff.id ? editingStaff : s));
    saveStaff(updatedList);
    if (viewingStaff && (viewingStaff.id === editingStaff.id || viewingStaff._id === editingStaff._id)) {
      setViewingStaff({ ...editingStaff });
    }
    if (showToast) showToast(`Coach ${editingStaff.name} updated successfully!`);
    setEditingStaff(null);
  };

  const handleDeleteStaff = (id) => {
    saveStaff(staffList.filter((s) => s.id !== id));
    if (viewingStaff && (viewingStaff.id === id || viewingStaff._id === id)) {
      setViewingStaff(null);
    }
    if (showToast) showToast('Coach removed from roster.');
  };

  // 3. Book Session Handlers
  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!bookingForm.athleteName.trim() || !bookingForm.athletePhone.trim()) {
      if (showToast) showToast('Please provide customer name and phone number', 'error');
      return;
    }

    const token = localStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || 'token';
    const amountVal = Number(String(bookingForm.amount).replace(/[^0-9.]/g, '')) || 1200;

    const payload = {
      customerName: bookingForm.athleteName.trim(),
      customerPhone: bookingForm.athletePhone.trim(),
      customerEmail: bookingForm.customerEmail ? bookingForm.customerEmail.trim().toLowerCase() : '',
      activity: bookingForm.program || (currentDiscipline === 'sports' ? 'Badminton Court' : 'Gym & Fitness'),
      facilityCourt: bookingForm.facilityCourt || (currentDiscipline === 'sports' ? 'Court 1 / Main Arena' : 'Main Strength Floor'),
      date: bookingForm.date || new Date().toISOString().split('T')[0],
      timeSlot: bookingForm.timeSlot || '06:00 AM - 07:00 AM',
      amount: amountVal,
      paymentMethod: bookingForm.paymentMode || 'UPI / QR Code',
      status: bookingForm.status || 'confirmed',
    };

    try {
      const res = await createAdminBooking(token, payload);
      const createdItem = res?.data || {
        ...payload,
        bookingId: `BKG-SP-${Math.floor(1000 + Math.random() * 9000)}`,
        _id: `bkg-${Date.now()}`,
      };

      const normalizedBooking = {
        id: createdItem.bookingId || createdItem._id,
        _id: createdItem._id,
        customerName: createdItem.customerName,
        customerPhone: createdItem.customerPhone,
        customerEmail: createdItem.customerEmail,
        activity: createdItem.activity,
        facilityCourt: createdItem.facilityCourt,
        date: createdItem.date,
        timeSlot: createdItem.timeSlot,
        amount: `₹ ${Number(createdItem.amount || amountVal).toLocaleString('en-IN')}`,
        numericAmount: Number(createdItem.amount || amountVal),
        paymentStatus: createdItem.paymentStatus || 'paid',
        paymentMode: createdItem.paymentMethod || payload.paymentMethod,
        status: createdItem.status || 'confirmed',
      };

      const updated = [normalizedBooking, ...bookingsList];
      saveBookings(updated);
      setBookingForm({
        ...bookingForm,
        athleteName: '',
        athletePhone: '',
        customerEmail: '',
      });
      setShowBookingForm(false);
      if (showToast) showToast(`✓ Booking #${normalizedBooking.id} recorded in database!`);
    } catch (err) {
      console.error('Error creating booking:', err);
      if (showToast) showToast('Failed to record booking', 'error');
    }
  };

  const handleDeleteBooking = async (target) => {
    const targetId = typeof target === 'object' ? (target._id || target.id) : target;
    const mongoId = typeof target === 'object' ? target._id : null;
    const token = localStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || 'token';
    try {
      if (mongoId) {
        await deleteAdminBooking(token, mongoId);
      }
    } catch (err) {
      console.error(err);
    }
    const updated = bookingsList.filter((b) => (b._id || b.id) !== targetId);
    saveBookings(updated);
    if (showToast) showToast('Booking reservation removed.');
  };

  const handleUpdateBookingStatus = async (target, newStatus) => {
    const mongoId = target._id;
    const token = localStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || 'token';
    try {
      if (mongoId) {
        await updateAdminBookingStatus(token, mongoId, { status: newStatus });
      }
    } catch (err) {
      console.error(err);
    }
    const updated = bookingsList.map((b) =>
      (b._id || b.id) === (target._id || target.id) ? { ...b, status: newStatus } : b
    );
    saveBookings(updated);
    if (showToast) showToast(`Booking #${target.id} marked as ${newStatus.toUpperCase()}!`);
  };

  const handleDownloadInvoice = (booking) => {
    if (showToast) {
      showToast(`✓ Invoice for ${booking.title} (${booking.id}) downloaded!`);
    }
    const receiptWindow = window.open('', '_blank', 'width=700,height=800');
    if (receiptWindow) {
      receiptWindow.document.write(`
        <html>
          <head>
            <title>PAMS Arena Invoice - ${booking.id}</title>
            <style>
              body { font-family: 'Plus Jakarta Sans', Arial, sans-serif; padding: 40px; color: #1E2024; }
              .header { display: flex; justify-content: space-between; border-bottom: 2px solid #FF3278; padding-bottom: 15px; }
              .title { font-size: 24px; font-weight: bold; color: #FF3278; }
              .meta-table { width: 100%; border-collapse: collapse; margin-top: 30px; }
              .meta-table td, .meta-table th { padding: 12px; border-bottom: 1px solid #E2E8F0; }
              .meta-table th { text-align: left; background: #F8FAFC; color: #64748B; }
              .total-row { font-size: 18px; font-weight: bold; color: #1E2024; }
              .footer { margin-top: 50px; text-align: center; color: #94A3B8; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="header">
              <div>
                <div class="title">PAMS FITNESS & SPORTS ARENA</div>
                <div>Tax Invoice & Pass Receipt</div>
              </div>
              <div style="text-align: right;">
                <strong>Order ID: ${booking.id}</strong><br/>
                <span>Date: ${booking.date}</span>
              </div>
            </div>
            <div style="margin-top: 25px;">
              <strong>Billed To:</strong> ${booking.athlete}<br/>
              <strong>Pass / Program:</strong> ${booking.title}<br/>
              <strong>Discipline:</strong> ${config.name}<br/>
              <strong>Time Slot:</strong> ${booking.time}
            </div>
            <table class="meta-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Payment Mode</th>
                  <th>Status</th>
                  <th style="text-align: right;">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${booking.activity || booking.title || booking.program || 'Session Booking'}</td>
                  <td>${booking.paymentMode || 'UPI / Online'}</td>
                  <td style="color: #10B981; font-weight: 700;">${(booking.status || 'Confirmed').toUpperCase()}</td>
                  <td style="text-align: right;" class="total-row">${booking.amount || booking.paid || '₹ 0'}</td>
                </tr>
              </tbody>
            </table>
            <div style="margin-top: 20px; text-align: right;">
              <div>Taxes: Included</div>
              <div style="font-size: 20px; font-weight: 900; color: #FF3278; margin-top: 8px;">
                Total Amount Paid: ${booking.amount || booking.paid || '₹ 0'}
              </div>
            </div>
            <div class="footer">
              Thank you for choosing PAMS Fitness & Sports Arena. Live Active, Train Elite.
            </div>
            <script>window.print();</script>
          </body>
        </html>
      `);
      receiptWindow.document.close();
    }
  };

  // 4. Day Pass Handlers
  const handleIssueDayPass = (e) => {
    e.preventDefault();
    if (!dayPassForm.athleteName.trim() || !dayPassForm.athletePhone.trim()) {
      if (showToast) showToast('Please enter athlete name and contact number for day pass', 'error');
      return;
    }
    const newPass = {
      id: `DP-${Math.floor(100 + Math.random() * 900)}`,
      name: dayPassForm.athleteName.trim(),
      phone: dayPassForm.athletePhone.trim(),
      date: dayPassForm.date,
      price: `₹${dayPassForm.price}`,
      status: 'Valid Today',
    };
    setIssuedDayPasses([newPass, ...issuedDayPasses]);
    setDayPassForm({
      ...dayPassForm,
      athleteName: '',
      athletePhone: '',
    });
    if (showToast) showToast(`1-Day Pass (${newPass.id}) issued for ${newPass.name}!`);
  };

  // 5. Attendance Handlers
  const handleCheckIn = (nameToCheckIn) => {
    const targetName = nameToCheckIn || checkInName;
    if (!targetName.trim()) {
      if (showToast) showToast('Please enter athlete name to check in', 'error');
      return;
    }
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newEntry = {
      id: `att-${Date.now()}`,
      name: targetName.trim(),
      plan: 'Verified Check-in',
      time: timeStr,
      method: 'Manual Check-in',
    };
    saveAttendance([newEntry, ...attendanceLog]);
    setCheckInName('');
    if (showToast) showToast(`✓ ${targetName} checked in at ${timeStr}`);
  };

  // Filter lists
  const filteredUsers = usersList.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.phone.includes(userSearch) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredStaff = staffList.filter((s) => {
    if (!s) return false;
    const nameMatch = (s.name || '').toLowerCase().includes(staffSearch.toLowerCase());
    const roleMatch = (s.role || '').toLowerCase().includes(staffSearch.toLowerCase());
    const phoneMatch = (s.phone || '').includes(staffSearch);
    const emailMatch = (s.email || '').toLowerCase().includes(staffSearch.toLowerCase());
    const matchesSearch = nameMatch || roleMatch || phoneMatch || emailMatch;
    if (!matchesSearch) return false;

    if (staffShiftFilter === 'ALL') return true;
    if (staffShiftFilter === 'MORNING') {
      return (s.shift || '').toLowerCase().includes('06:00') || (s.shift || '').toLowerCase().includes('morning') || (s.shift || '').toLowerCase().includes('07:00');
    }
    if (staffShiftFilter === 'EVENING') {
      return (s.shift || '').toLowerCase().includes('02:00') || (s.shift || '').toLowerCase().includes('evening') || (s.shift || '').toLowerCase().includes('10:00');
    }
    return true;
  });

  const filteredBookings = bookingsList.filter((b) => {
    const q = (bookingSearch || '').toLowerCase().trim();
    const nameStr = (b.customerName || b.athlete || '').toLowerCase();
    const actStr = (b.activity || b.program || b.title || '').toLowerCase();
    const idStr = (b.id || b.bookingId || '').toLowerCase();
    const phoneStr = (b.customerPhone || '').toLowerCase();
    const matchesSearch = !q || nameStr.includes(q) || actStr.includes(q) || idStr.includes(q) || phoneStr.includes(q);

    if (!matchesSearch) return false;
    if (bookingStatusFilter === 'ALL') return true;
    return (b.status || '').toLowerCase() === bookingStatusFilter.toLowerCase();
  });

  // =========================================================================
  // ATHLETE / CUSTOMER 360° PROFILE (NOW RENDERED AS FULL PAGE VIEW)
  // =========================================================================

  // =========================================================================
  // MODAL RENDERER: EDIT USER / MEMBER
  // =========================================================================
  const renderEditUserModal = () => {
    if (!editingUser) return null;

    return (
      <div className="pams-modal-overlay" onClick={() => setEditingUser(null)}>
        <div className="pams-modal-card" onClick={(e) => e.stopPropagation()}>
          <div className={`modal-header-pink ${config.accentClass || ''}`}>
            <div className="modal-title-box">
              <span className="modal-icon-badge">✏️</span>
              <div>
                <h3>Edit Member Details</h3>
                <span className="modal-user-sub">Update profile and subscription settings</span>
              </div>
            </div>
            <button
              type="button"
              className="modal-close-x"
              onClick={() => setEditingUser(null)}
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSaveEditUser} className="modal-form-content">
            <div className="form-group-custom">
              <label>Athlete Full Name *</label>
              <input
                type="text"
                value={editingUser.name}
                onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                required
              />
            </div>

            <div className="form-row-2">
              <div className="form-group-custom">
                <label>Contact Phone *</label>
                <input
                  type="text"
                  value={editingUser.phone}
                  onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                  required
                />
              </div>
              <div className="form-group-custom">
                <label>Email Address</label>
                <input
                  type="email"
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group-custom">
                <label>Subscription Tier</label>
                <select
                  value={editingUser.plan}
                  onChange={(e) => setEditingUser({ ...editingUser, plan: e.target.value })}
                >
                  <option value="Free Explorer">Free Explorer</option>
                  <option value="Basic Monthly">Basic Monthly</option>
                  <option value="Standard Monthly">Standard Monthly</option>
                  <option value="Standard 3-Month">Standard 3-Month</option>
                  <option value="Premium Annual">Premium Annual</option>
                  <option value="Day Pass Member">Day Pass Member</option>
                </select>
              </div>
              <div className="form-group-custom">
                <label>Membership Status</label>
                <select
                  value={editingUser.status}
                  onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value })}
                >
                  <option value="Active">Active</option>
                  <option value="Expiring">Expiring</option>
                  <option value="Pending">Pending</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div className="modal-actions-footer">
              <button
                type="button"
                className="btn-acc-secondary"
                onClick={() => setEditingUser(null)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-acc-primary"
              >
                ✓ Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // =========================================================================
  // ATHLETE / MEMBER 360° PROFILE PAGE (DEDICATED FULL PAGE VIEW)
  // =========================================================================
  if (viewingUser) {
    return (
      <div className={`discipline-manager-wrapper ${config.accentClass || 'gym'}`}>
        <AthleteMemberProfilePage
          user={viewingUser}
          disciplineConfig={config}
          currentDiscipline={currentDiscipline}
          onBack={() => setViewingUser(null)}
          onEdit={(target) => setEditingUser({ ...target })}
          onCheckIn={(target) => {
            const now = new Date();
            const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const newEntry = {
              id: `att-${Date.now()}`,
              name: target.name,
              plan: target.plan || 'Standard Athlete Pass',
              time: timeStr,
              date: 'Today',
              gate: 'Main Turnstile Gate 1',
              zone: currentDiscipline === 'sports' ? 'Badminton Court Floor' : 'Weight Floor & Cardio Area',
              method: 'Biometric RFID Scan',
              status: 'Present',
            };
            saveAttendance([newEntry, ...attendanceLog]);
            if (showToast) showToast(`✓ Biometric Check-in verified for ${target.name} at ${timeStr}!`);
          }}
          showToast={showToast}
        />
        {renderEditUserModal()}
      </div>
    );
  }

  // =========================================================================
  // STAFF / COACH 360° PROFILE PAGE (DEDICATED FULL PAGE VIEW)
  // =========================================================================
  if (viewingStaff) {
    return (
      <div className={`discipline-manager-wrapper ${config.accentClass || 'gym'}`}>
        <StaffMemberProfilePage
          staff={viewingStaff}
          disciplineConfig={config}
          currentDiscipline={currentDiscipline}
          onBack={() => setViewingStaff(null)}
          onEdit={(target) => setEditingStaff({ ...target })}
          showToast={showToast}
        />
        {editingStaff && (
          <div className="pams-modal-overlay" onClick={() => setEditingStaff(null)}>
            <div className="pams-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header-banner" style={{ background: '#15171C' }}>
                <div className="modal-header-left">
                  <span className="modal-avatar-circle" style={{ background: currentDiscipline === 'sports' ? '#10B981' : '#FF3278' }}>
                    <i className="fa-solid fa-user-pen" style={{ color: '#FFFFFF' }}></i>
                  </span>
                  <div>
                    <h3 className="modal-user-name">Edit Coach Profile</h3>
                    <span className="modal-user-sub">{editingStaff.name} ({config.shortName})</span>
                  </div>
                </div>
                <button type="button" className="modal-close-x" onClick={() => setEditingStaff(null)}>
                  ✕
                </button>
              </div>

              <form className="modal-form-content" onSubmit={handleSaveEditStaff}>
                <div className="form-group-custom">
                  <label>Coach Full Name</label>
                  <input
                    type="text"
                    value={editingStaff.name}
                    onChange={(e) => setEditingStaff({ ...editingStaff, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-row-2">
                  <div className="form-group-custom">
                    <label>Designation / Role</label>
                    <input
                      type="text"
                      value={editingStaff.role}
                      onChange={(e) => setEditingStaff({ ...editingStaff, role: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group-custom">
                    <label>Shift Timing</label>
                    <select
                      value={editingStaff.shift}
                      onChange={(e) => setEditingStaff({ ...editingStaff, shift: e.target.value })}
                    >
                      <option value="06:00 AM - 02:00 PM">Morning (06:00 AM - 02:00 PM)</option>
                      <option value="02:00 PM - 10:00 PM">Evening (02:00 PM - 10:00 PM)</option>
                      <option value="07:00 AM - 03:00 PM">Early Shift (07:00 AM - 03:00 PM)</option>
                      <option value="General (09:00 AM - 06:00 PM)">General (09:00 AM - 06:00 PM)</option>
                      <option value="Full Day (06:00 AM - 09:00 PM)">Full Day (06:00 AM - 09:00 PM)</option>
                    </select>
                  </div>
                </div>
                <div className="form-row-2">
                  <div className="form-group-custom">
                    <label>Contact Phone</label>
                    <input
                      type="text"
                      value={editingStaff.phone}
                      onChange={(e) => setEditingStaff({ ...editingStaff, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group-custom">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={editingStaff.email || ''}
                      onChange={(e) => setEditingStaff({ ...editingStaff, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="modal-actions-footer">
                  <button type="button" className="btn-acc-secondary" onClick={() => setEditingStaff(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-acc-primary">
                    ✓ Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // ISOLATED VIEW 1: STAFF ONLY (EXACT SAME LIKE USER MANAGEMENT)
  // =========================================================================
  if (singleSection === 'staff') {
    const morningCount = staffList.filter((s) => (s.shift || '').toLowerCase().includes('06:00') || (s.shift || '').toLowerCase().includes('morning') || (s.shift || '').toLowerCase().includes('07:00')).length;
    const eveningCount = staffList.filter((s) => (s.shift || '').toLowerCase().includes('02:00') || (s.shift || '').toLowerCase().includes('evening') || (s.shift || '').toLowerCase().includes('10:00') || (s.shift || '').toLowerCase().includes('09:00')).length;

    return (
      <div className={`discipline-manager-wrapper ${config.accentClass || 'gym'}`}>
        <div className="isolated-module-card">
          {/* Header Banner */}
          <div className="isolated-header-banner">
            <div className="isolated-title-left">
              <span className="isolated-main-icon anim-icon-bounce">
                <i className="fa-solid fa-users-gear" style={{ color: currentDiscipline === 'sports' ? '#10B981' : '#FF3278' }}></i>
              </span>
              <div>
                <h2>Staff & Coach Management ({config.shortName})</h2>
                <p>On-floor trainers directory, assigned shift allocations, certifications, and duty records</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className={`isolated-discipline-tag ${config.accentClass || ''}`}>{config.name}</div>
              <button
                type="button"
                className="btn-acc-primary"
                onClick={() => setShowStaffForm(!showStaffForm)}
              >
                {showStaffForm ? '✕ Close Form' : '＋ Add Coach / Staff'}
              </button>
            </div>
          </div>

          {/* KPI Stat Cards (3 Boxes Matching User Management) */}
          <div className="isolated-kpi-row">
            <div className="isolated-kpi-box">
              <span className="kpi-lbl">TOTAL REGISTERED COACHES</span>
              <span className="kpi-val">{staffList.length}</span>
              <span className="kpi-sub">Certified instructors on roster</span>
            </div>
            <div className="isolated-kpi-box">
              <span className="kpi-lbl">MORNING PRIME SHIFTS</span>
              <span className="kpi-val" style={{ color: '#10B981' }}>{morningCount}</span>
              <span className="kpi-sub">06:00 AM – 02:00 PM slot</span>
            </div>
            <div className="isolated-kpi-box">
              <span className="kpi-lbl">EVENING & OTHER SHIFTS</span>
              <span className="kpi-val" style={{ color: '#F59E0B' }}>{eveningCount}</span>
              <span className="kpi-sub">02:00 PM – 10:00 PM slot</span>
            </div>
          </div>

          {/* Add Coach Collapsible Form */}
          {showStaffForm && (
            <div className="isolated-section-box highlight-box" style={{ animation: 'accFade 0.2s ease-out' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h4 className="section-subtitle" style={{ margin: 0 }}>
                  <i className="fa-solid fa-user-plus" style={{ color: currentDiscipline === 'sports' ? '#10B981' : '#FF3278', marginRight: 8 }}></i>
                  Add New Coach / Instructor ({config.shortName})
                </h4>
                <button
                  type="button"
                  onClick={() => setShowStaffForm(false)}
                  style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', fontSize: '1rem', fontWeight: 700 }}
                >
                  ✕
                </button>
              </div>

              <form className="acc-booking-form-grid" onSubmit={handleAddStaff}>
                <div className="form-group">
                  <label>Coach Full Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Rahul Sharma"
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Coaching Role / Specialty *</label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Fitness Coach"
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Assigned Shift Timing</label>
                  <select
                    value={newStaffShift}
                    onChange={(e) => setNewStaffShift(e.target.value)}
                  >
                    <option value="06:00 AM - 02:00 PM (Morning)">06:00 AM - 02:00 PM (Morning Prime)</option>
                    <option value="02:00 PM - 10:00 PM (Evening)">02:00 PM - 10:00 PM (Evening Prime)</option>
                    <option value="09:00 AM - 05:00 PM (General)">09:00 AM - 05:00 PM (General Shift)</option>
                    <option value="06:00 AM - 10:00 PM (Full Day)">06:00 AM - 10:00 PM (Full Day / Split)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Contact Phone Number *</label>
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    value={newStaffPhone}
                    onChange={(e) => setNewStaffPhone(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Email Address (Optional)</label>
                  <input
                    type="email"
                    placeholder="coach@pamsfitness.com"
                    value={newStaffEmail}
                    onChange={(e) => setNewStaffEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Initial Rating</label>
                  <select
                    value={newStaffRating}
                    onChange={(e) => setNewStaffRating(e.target.value)}
                  >
                    <option value="5.0 ★">5.0 ★ (Excellent)</option>
                    <option value="4.9 ★">4.9 ★ (Outstanding)</option>
                    <option value="4.8 ★">4.8 ★ (Highly Rated)</option>
                    <option value="4.5 ★">4.5 ★ (Certified)</option>
                  </select>
                </div>

                <div className="form-group full-width" style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
                  <button
                    type="button"
                    className="btn-acc-secondary"
                    onClick={() => setShowStaffForm(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-acc-primary">
                    ✓ Save & Enlist Coach
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Staff Table (Matching User Management Exactly) */}
          <div className="isolated-section-box">
            <div className="isolated-toolbar-row">
              <h4 className="section-subtitle" style={{ margin: 0 }}>
                Staff & Coaches Directory ({filteredStaff.length})
              </h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div className="staff-filter-tabs">
                  <button
                    type="button"
                    className={`staff-filter-btn ${staffShiftFilter === 'ALL' ? 'active' : ''}`}
                    onClick={() => setStaffShiftFilter('ALL')}
                  >
                    All Shifts
                  </button>
                  <button
                    type="button"
                    className={`staff-filter-btn ${staffShiftFilter === 'MORNING' ? 'active' : ''}`}
                    onClick={() => setStaffShiftFilter('MORNING')}
                  >
                    Morning
                  </button>
                  <button
                    type="button"
                    className={`staff-filter-btn ${staffShiftFilter === 'EVENING' ? 'active' : ''}`}
                    onClick={() => setStaffShiftFilter('EVENING')}
                  >
                    Evening
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Search coaches by name, role, phone..."
                  value={staffSearch}
                  onChange={(e) => setStaffSearch(e.target.value)}
                  className="acc-search-input"
                  style={{ width: '300px' }}
                />
              </div>
            </div>

            <div className="acc-table-wrapper">
              <table className="acc-data-table">
                <thead>
                  <tr>
                    <th>Coach / Staff Name</th>
                    <th>Role & Specialty</th>
                    <th>Assigned Shift Timing</th>
                    <th>Contact Info</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStaff.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '36px 20px', color: '#94A3B8' }}>
                        <i className="fa-solid fa-users-gear" style={{ fontSize: '1.8rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                        No coaches or staff found in {config.name}.
                      </td>
                    </tr>
                  ) : (
                    filteredStaff.map((s) => {
                      const initials = (s.name || 'C')
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase();

                      return (
                        <tr key={s.id} className="clickable-athlete-row">
                          <td onClick={() => setViewingStaff(s)} style={{ cursor: 'pointer' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div
                                className="table-user-avatar"
                                style={{
                                  width: 32,
                                  height: 32,
                                  fontSize: '0.8rem',
                                  background: currentDiscipline === 'sports'
                                    ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
                                    : 'linear-gradient(135deg, #FF3278 0%, #E62065 100%)',
                                }}
                              >
                                {initials}
                              </div>
                              <div>
                                <strong style={{ color: '#1E293B', cursor: 'pointer', display: 'block' }}>{s.name}</strong>
                                <small style={{ color: '#94A3B8', fontSize: '0.72rem' }}>ID: {s.id}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge-plan-tier">{s.role || 'Fitness Coach'}</span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <i className="fa-regular fa-clock" style={{ color: '#F59E0B' }}></i>
                              <span>{s.shift || '06:00 AM - 02:00 PM'}</span>
                            </div>
                          </td>
                          <td>
                            <div>{s.phone}</div>
                            <small style={{ color: '#94A3B8' }}>{s.email || 'N/A'}</small>
                          </td>
                          <td>
                            <span className="badge-status-pill active">
                              <span
                                className="dot-pulse"
                                style={{
                                  display: 'inline-block',
                                  width: 6,
                                  height: 6,
                                  borderRadius: '50%',
                                  background: '#10B981',
                                  marginRight: 6,
                                }}
                              ></span>
                              On Duty
                            </span>
                          </td>
                          <td>
                            <div className="table-action-btn-group">
                              <button
                                type="button"
                                className="btn-table-action view"
                                onClick={() => setViewingStaff(s)}
                                title="View Complete Staff 360° Dossier"
                                aria-label="View Complete Staff 360° Dossier"
                              >
                                <i className="fa-solid fa-eye"></i>
                              </button>
                              <button
                                type="button"
                                className="btn-table-action edit"
                                onClick={() => setEditingStaff({ ...s })}
                                title="Edit Coach Details"
                                aria-label="Edit Coach Details"
                              >
                                <i className="fa-solid fa-pen-to-square"></i>
                              </button>
                              <button
                                type="button"
                                className="btn-table-action delete"
                                onClick={() => handleDeleteStaff(s.id)}
                                title="Remove Coach"
                                aria-label="Remove Coach"
                              >
                                <i className="fa-solid fa-trash-can"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Edit Coach Modal */}
          {editingStaff && (
            <div className="pams-modal-overlay" onClick={() => setEditingStaff(null)}>
              <div className="pams-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header-banner" style={{ background: '#15171C' }}>
                  <div className="modal-header-left">
                    <span className="modal-avatar-circle" style={{ background: currentDiscipline === 'sports' ? '#10B981' : '#FF3278' }}>
                      <i className="fa-solid fa-user-pen" style={{ color: '#FFFFFF' }}></i>
                    </span>
                    <div>
                      <h3 className="modal-user-name">Edit Coach Profile</h3>
                      <span className="modal-user-sub">{editingStaff.name} ({config.shortName})</span>
                    </div>
                  </div>
                  <button type="button" className="modal-close-x" onClick={() => setEditingStaff(null)}>
                    ✕
                  </button>
                </div>

                <form className="modal-form-content" onSubmit={handleSaveEditStaff}>
                  <div className="form-group-custom">
                    <label>Coach Full Name</label>
                    <input
                      type="text"
                      value={editingStaff.name}
                      onChange={(e) => setEditingStaff({ ...editingStaff, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group-custom">
                    <label>Role / Specialty</label>
                    <input
                      type="text"
                      value={editingStaff.role}
                      onChange={(e) => setEditingStaff({ ...editingStaff, role: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group-custom">
                    <label>Assigned Shift</label>
                    <select
                      value={editingStaff.shift}
                      onChange={(e) => setEditingStaff({ ...editingStaff, shift: e.target.value })}
                    >
                      <option value="06:00 AM - 02:00 PM (Morning)">06:00 AM - 02:00 PM (Morning Prime)</option>
                      <option value="02:00 PM - 10:00 PM (Evening)">02:00 PM - 10:00 PM (Evening Prime)</option>
                      <option value="09:00 AM - 05:00 PM (General)">09:00 AM - 05:00 PM (General Shift)</option>
                      <option value="06:00 AM - 10:00 PM (Full Day)">06:00 AM - 10:00 PM (Full Day / Split)</option>
                    </select>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group-custom">
                      <label>Phone Number</label>
                      <input
                        type="text"
                        value={editingStaff.phone}
                        onChange={(e) => setEditingStaff({ ...editingStaff, phone: e.target.value })}
                      />
                    </div>
                    <div className="form-group-custom">
                      <label>Email Address</label>
                      <input
                        type="email"
                        value={editingStaff.email || ''}
                        onChange={(e) => setEditingStaff({ ...editingStaff, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="modal-actions-footer">
                    <button
                      type="button"
                      className="btn-acc-secondary"
                      onClick={() => setEditingStaff(null)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-acc-primary">
                      ✓ Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // ISOLATED VIEW 2: PAYMENTS ONLY (ORIGINAL DATABASE TRANSACTIONS - NO DUMMY DATA)
  // =========================================================================
  if (singleSection === 'payments' || singleSection === 'bookings') {
    const todayDateStr = new Date().toISOString().split('T')[0];
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayDateStr = yesterdayDate.toISOString().split('T')[0];

    const totalGross = paymentsList.reduce(
      (acc, p) => acc + (Number(p.amount) || 0),
      0
    );
    const avgGross = paymentsList.length > 0 ? Math.round(totalGross / paymentsList.length) : 0;

    const filteredPayments = paymentsList.filter((p) => {
      // Date filter
      if (paymentDateFilter) {
        const pDate = p.date || (p.createdAt ? new Date(p.createdAt).toISOString().split('T')[0] : '');
        if (paymentDateFilter === todayDateStr) {
          const isToday = pDate.includes(todayDateStr) || (p.createdAt && p.createdAt.startsWith(todayDateStr));
          if (!isToday) return false;
        } else if (paymentDateFilter === yesterdayDateStr) {
          const isYest = pDate.includes(yesterdayDateStr) || (p.createdAt && p.createdAt.startsWith(yesterdayDateStr));
          if (!isYest) return false;
        } else {
          if (!pDate.includes(paymentDateFilter) && !(p.createdAt && p.createdAt.startsWith(paymentDateFilter))) return false;
        }
      }

      // Method filter
      if (paymentMethodFilter && paymentMethodFilter !== 'ALL') {
        const m = (p.method || '').toLowerCase();
        if (paymentMethodFilter === 'Online' && !m.includes('online') && !m.includes('prepaid') && !m.includes('upi') && !m.includes('razorpay')) return false;
        if (paymentMethodFilter === 'Cash' && !m.includes('cash')) return false;
        if (paymentMethodFilter === 'Card' && !m.includes('card')) return false;
        if (paymentMethodFilter === 'UPI' && !m.includes('upi')) return false;
      }

      // Search filter
      if (paymentSearch.trim()) {
        const q = paymentSearch.toLowerCase().trim();
        const cName = (p.customer || p.customerName || '').toLowerCase();
        const cEmail = (p.customerEmail || '').toLowerCase();
        const cPhone = (p.customerPhone || '').toLowerCase();
        const invId = (p.invoiceId || p.id || '').toLowerCase();
        const pPlan = (p.plan || p.planOrItem || '').toLowerCase();
        if (!cName.includes(q) && !cEmail.includes(q) && !cPhone.includes(q) && !invId.includes(q) && !pPlan.includes(q)) return false;
      }

      return true;
    });

    return (
      <div className={`discipline-manager-wrapper ${config.accentClass || 'gym'}`}>
        <div className="isolated-module-card">
          {/* Header Banner */}
          <div className="isolated-header-banner">
            <div className="isolated-title-left">
              <span className="isolated-main-icon anim-icon-float">
                <i className="fa-solid fa-credit-card" style={{ color: currentDiscipline === 'sports' ? '#10B981' : '#FF3278' }}></i>
              </span>
              <div>
                <h2>Payment & Financial Transactions Ledger ({config.shortName})</h2>
                <p>Original database payments ledger, member subscription receipts, and verified settlements</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className={`isolated-discipline-tag ${config.accentClass || ''}`}>{config.name}</div>
              <button
                type="button"
                className="btn-acc-chip"
                onClick={refreshPayments}
                title="Synchronize payments from database"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px' }}
              >
                <i className="fa-solid fa-arrows-rotate anim-icon-spin-hover"></i>
                <span>Refresh Data</span>
              </button>
            </div>
          </div>

          {/* KPI Stat Cards (Compact Single-Line Standard) */}
          <div className="isolated-kpi-row compact-single-line-row">
            <div className="isolated-kpi-box compact-kpi-card">
              <div className="kpi-left-group">
                <span className="kpi-mini-icon" style={{ color: '#10B981' }}><i className="fa-solid fa-wallet"></i></span>
                <span className="kpi-lbl-inline">TOTAL SETTLED REVENUE:</span>
                <span className="kpi-val-inline" style={{ color: '#10B981' }}>₹ {totalGross.toLocaleString('en-IN')}</span>
              </div>
              <span className="kpi-sub-inline">Verified database payments</span>
            </div>

            <div className="isolated-kpi-box compact-kpi-card">
              <div className="kpi-left-group">
                <span className="kpi-mini-icon" style={{ color: '#3B82F6' }}><i className="fa-solid fa-receipt"></i></span>
                <span className="kpi-lbl-inline">PAID TRANSACTIONS:</span>
                <span className="kpi-val-inline" style={{ color: '#3B82F6' }}>{paymentsList.length}</span>
              </div>
              <span className="kpi-sub-inline">Cleared member receipts</span>
            </div>

            <div className="isolated-kpi-box compact-kpi-card">
              <div className="kpi-left-group">
                <span className="kpi-mini-icon" style={{ color: '#F59E0B' }}><i className="fa-solid fa-arrow-trend-up"></i></span>
                <span className="kpi-lbl-inline">AVERAGE INFLOW:</span>
                <span className="kpi-val-inline" style={{ color: '#F59E0B' }}>₹ {avgGross.toLocaleString('en-IN')}</span>
              </div>
              <span className="kpi-sub-inline">Per customer settlement</span>
            </div>
          </div>

          {/* Payment Filter Toolbar */}
          <div className="isolated-section-box">
            <div className="attendance-toolbar-header">
              <div>
                <h4 className="section-subtitle" style={{ margin: 0 }}>
                  <i className="fa-solid fa-file-invoice-dollar" style={{ color: currentDiscipline === 'sports' ? '#10B981' : '#FF3278', marginRight: 8 }}></i>
                  Verified Payment Receipts ({filteredPayments.length})
                </h4>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                  Live original transaction records synchronized directly from MongoDB
                </p>
              </div>
            </div>

            <div className="attendance-filter-bar">
              {/* Date Presets & Custom Date Picker */}
              <div className="att-filter-group">
                <span className="att-filter-label">
                  <i className="fa-regular fa-calendar" style={{ marginRight: 6 }}></i> Date:
                </span>
                <div className="att-date-presets">
                  <button
                    type="button"
                    className={`btn-att-pill ${!paymentDateFilter || paymentDateFilter === 'ALL' ? 'active' : ''}`}
                    onClick={() => setPaymentDateFilter('')}
                  >
                    All Dates
                  </button>
                  <button
                    type="button"
                    className={`btn-att-pill ${paymentDateFilter === todayDateStr ? 'active' : ''}`}
                    onClick={() => setPaymentDateFilter(todayDateStr)}
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    className={`btn-att-pill ${paymentDateFilter === yesterdayDateStr ? 'active' : ''}`}
                    onClick={() => setPaymentDateFilter(yesterdayDateStr)}
                  >
                    Yesterday
                  </button>
                </div>

                <div className="att-custom-date-picker">
                  <input
                    type="date"
                    className="att-date-input"
                    value={paymentDateFilter || ''}
                    onChange={(e) => setPaymentDateFilter(e.target.value)}
                    title="Filter payments by custom date"
                  />
                  {paymentDateFilter && (
                    <button
                      type="button"
                      className="btn-clear-date"
                      onClick={() => setPaymentDateFilter('')}
                      title="Clear date filter"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Method Selector & Search */}
              <div className="att-filter-right">
                <div className="att-status-select-wrap">
                  <select
                    className="att-status-select"
                    value={paymentMethodFilter}
                    onChange={(e) => setPaymentMethodFilter(e.target.value)}
                  >
                    <option value="ALL">All Methods</option>
                    <option value="Online">Online / UPI / Card</option>
                    <option value="Cash">Cash (Manual)</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                  </select>
                </div>

                <div className="att-search-input-wrap">
                  <i className="fa-solid fa-magnifying-glass search-icon"></i>
                  <input
                    type="text"
                    className="att-search-input"
                    placeholder="Search customer, invoice, plan..."
                    value={paymentSearch}
                    onChange={(e) => setPaymentSearch(e.target.value)}
                  />
                  {paymentSearch && (
                    <button
                      type="button"
                      className="att-search-clear"
                      onClick={() => setPaymentSearch('')}
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Active filters row */}
            {(paymentDateFilter || paymentSearch || paymentMethodFilter !== 'ALL') && (
              <div className="att-active-filters-row">
                <span style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>Active Filters:</span>
                {paymentDateFilter && (
                  <span className="att-active-tag">
                    Date: {paymentDateFilter === todayDateStr ? `Today (${paymentDateFilter})` : paymentDateFilter === yesterdayDateStr ? `Yesterday (${paymentDateFilter})` : paymentDateFilter}
                    <button type="button" onClick={() => setPaymentDateFilter('')}>×</button>
                  </span>
                )}
                {paymentMethodFilter !== 'ALL' && (
                  <span className="att-active-tag">
                    Method: {paymentMethodFilter}
                    <button type="button" onClick={() => setPaymentMethodFilter('ALL')}>×</button>
                  </span>
                )}
                {paymentSearch && (
                  <span className="att-active-tag">
                    Query: "{paymentSearch}"
                    <button type="button" onClick={() => setPaymentSearch('')}>×</button>
                  </span>
                )}
                <button
                  type="button"
                  className="att-reset-link"
                  onClick={() => {
                    setPaymentDateFilter('');
                    setPaymentMethodFilter('ALL');
                    setPaymentSearch('');
                  }}
                >
                  Reset Filters
                </button>
              </div>
            )}

            {/* Payments Data Table */}
            <div className="acc-table-wrapper" style={{ marginTop: 12 }}>
              <table className="acc-data-table">
                <thead>
                  <tr>
                    <th style={{ whiteSpace: 'nowrap' }}>Invoice ID</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Customer / Member</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Type & Plan</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Amount</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Payment Method</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Date</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Status</th>
                    <th style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', padding: '38px 20px', color: '#94A3B8' }}>
                        <i className="fa-solid fa-receipt" style={{ fontSize: '2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                        <div style={{ fontWeight: 700, color: '#475569', fontSize: '0.92rem' }}>No payment records found</div>
                        <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: 4 }}>
                          {paymentDateFilter || paymentSearch || paymentMethodFilter !== 'ALL' ? 'No transactions match the selected filters.' : 'No verified payments in the database.'}
                        </div>
                        {(paymentDateFilter || paymentSearch || paymentMethodFilter !== 'ALL') && (
                          <div style={{ marginTop: 12 }}>
                            <button
                              type="button"
                              className="btn-acc-chip"
                              onClick={() => {
                                setPaymentDateFilter('');
                                setPaymentMethodFilter('ALL');
                                setPaymentSearch('');
                              }}
                            >
                              Show All Transactions
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredPayments.map((p) => (
                      <tr key={p.id || p.invoiceId || p._id}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <code style={{ fontWeight: 700, color: '#1E293B', background: '#F1F5F9', padding: '3px 7px', borderRadius: 6 }}>
                            {p.invoiceId || p.id}
                          </code>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap' }}>
                            <div className="att-user-avatar">
                              {(p.customer || p.customerName || 'C').charAt(0).toUpperCase()}
                            </div>
                            <strong style={{ color: '#0F172A', fontSize: '0.88rem', whiteSpace: 'nowrap' }}>
                              {p.customer || p.customerName || 'Customer'}
                            </strong>
                            <span style={{ fontSize: '0.74rem', color: '#64748B', whiteSpace: 'nowrap' }}>
                              ({p.customerPhone || p.customerEmail || 'Verified User'})
                            </span>
                          </div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span className="badge-plan-tier" style={{ whiteSpace: 'nowrap' }}>
                            {p.type || 'Membership'} • {p.plan || p.planOrItem || 'Pro Access'}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <strong style={{ color: '#0F172A', fontSize: '0.94rem', whiteSpace: 'nowrap' }}>
                            ₹ {Number(p.amount || 0).toLocaleString('en-IN')}
                          </strong>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ fontSize: '0.8rem', color: '#475569', display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}>
                            <i className="fa-solid fa-wallet" style={{ color: '#94A3B8' }}></i>
                            {p.method || 'Online Payment'}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ fontWeight: 600, color: '#334155', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                            {p.date}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span className="badge-status-pill confirmed" style={{ whiteSpace: 'nowrap' }}>
                            {p.status || 'Paid'}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>
                          <div className="table-action-btn-group" style={{ justifyContent: 'center' }}>
                            <button
                              type="button"
                              className="btn-table-action"
                              onClick={() => {
                                window.print();
                              }}
                              title="Print / Download Official Receipt"
                              aria-label="Download Receipt"
                            >
                              <i className="fa-solid fa-receipt"></i>
                            </button>
                            <button
                              type="button"
                              className="btn-table-action delete"
                              onClick={() => handleDeletePayment(p)}
                              title="Delete Transaction"
                              aria-label="Delete Transaction"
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
        </div>
      </div>
    );
  }

  // =========================================================================
  // ISOLATED VIEW 3: USER MANAGEMENT ONLY
  // =========================================================================
  if (singleSection === 'users') {
    return (
      <div className={`discipline-manager-wrapper ${config.accentClass || 'gym'}`}>
        <div className="isolated-module-card">
          {/* Header Banner */}
          <div className="isolated-header-banner">
            <div className="isolated-title-left">
              <span className="isolated-main-icon anim-icon-bounce"><i className="fa-solid fa-users" style={{ color: currentDiscipline === 'sports' ? '#10B981' : '#0284C7' }}></i></span>
              <div>
                <h2>User & Athlete Management ({config.shortName})</h2>
                <p>Enrolled athletes directory, subscription package status, and membership records</p>
              </div>
            </div>
            <div className={`isolated-discipline-tag ${config.accentClass || ''}`}>{config.name}</div>
          </div>

          {/* KPI Stat Cards */}
          <div className="isolated-kpi-row">
            <div className="isolated-kpi-box">
              <span className="kpi-lbl">TOTAL REGISTERED MEMBERS</span>
              <span className="kpi-val">{usersList.length}</span>
              <span className="kpi-sub">Enrolled athletes</span>
            </div>
            <div className="isolated-kpi-box">
              <span className="kpi-lbl">ACTIVE STATUS</span>
              <span className="kpi-val" style={{ color: '#10B981' }}>{usersList.filter((u) => u.status === 'Active').length}</span>
              <span className="kpi-sub">In good standing</span>
            </div>
            <div className="isolated-kpi-box">
              <span className="kpi-lbl">EXPIRING / DAY PASS</span>
              <span className="kpi-val" style={{ color: '#F59E0B' }}>{usersList.filter((u) => u.status !== 'Active').length}</span>
              <span className="kpi-sub">Requires renewal</span>
            </div>
          </div>

          {/* Users Table */}
          <div className="isolated-section-box">
            <div className="isolated-toolbar-row">
              <h4 className="section-subtitle" style={{ margin: 0 }}>Enrolled Athletes Directory ({filteredUsers.length})</h4>
              <input
                type="text"
                placeholder="Search members by name, phone, or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="acc-search-input"
                style={{ width: '320px' }}
              />
            </div>

            <div className="acc-table-wrapper">
              <table className="acc-data-table">
                <thead>
                  <tr>
                    <th>Athlete Name</th>
                    <th>Contact Info</th>
                    <th>Subscription Tier</th>
                    <th>Join Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '36px 20px', color: '#94A3B8' }}>
                        <i className="fa-solid fa-users" style={{ fontSize: '1.8rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                        No registered athletes found in {config.name}.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.id} className="clickable-athlete-row">
                        <td onClick={() => { setViewingUser(u); setCustomerDetailTab('overview'); }} style={{ cursor: 'pointer' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div className="table-user-avatar" style={{ width: 32, height: 32, fontSize: '0.8rem', background: currentDiscipline === 'sports' ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)' : '#FF3278' }}>
                              {u.name ? u.name.charAt(0).toUpperCase() : 'A'}
                            </div>
                            <strong style={{ color: '#1E293B', cursor: 'pointer' }}>{u.name}</strong>
                          </div>
                        </td>
                        <td>
                          <div>{u.phone}</div>
                          <small style={{ color: '#94A3B8' }}>{u.email}</small>
                        </td>
                        <td>
                          <span className="badge-plan-tier">{u.plan}</span>
                        </td>
                        <td>{u.joinDate}</td>
                        <td>
                          <span className={`badge-status-pill ${u.status.toLowerCase()}`}>{u.status}</span>
                        </td>
                        <td>
                          <div className="table-action-btn-group">
                            <button
                              type="button"
                              className="btn-table-action view"
                              onClick={() => { setViewingUser(u); setCustomerDetailTab('overview'); }}
                              title="View Complete Athlete 360° Dossier"
                              aria-label="View Complete Athlete 360° Dossier"
                            >
                              <i className="fa-solid fa-eye"></i>
                            </button>
                            <button
                              type="button"
                              className="btn-table-action edit"
                              onClick={() => setEditingUser({ ...u })}
                              title="Edit Member"
                              aria-label="Edit Member"
                            >
                              <i className="fa-solid fa-pen-to-square"></i>
                            </button>
                            <button
                              type="button"
                              className="btn-table-action delete"
                              onClick={() => handleDeleteUser(u.id)}
                              title="Delete Member"
                              aria-label="Delete Member"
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

          {/* MODAL RENDERERS */}
          {renderEditUserModal()}
        </div>
      </div>
    );
  }

  // =========================================================================
  // ISOLATED VIEW 4: ATTENDANCE ONLY (SUPER ADMIN ATTENDANCE LEDGER)
  // =========================================================================
  if (singleSection === 'attendance') {
    const todayDateStr = new Date().toISOString().split('T')[0];
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayDateStr = yesterdayDate.toISOString().split('T')[0];

    const todayCheckinsCount = attendanceLog.filter((a) => {
      const d = a.date || (a.createdAt ? new Date(a.createdAt).toISOString().split('T')[0] : '');
      return d === todayDateStr;
    }).length;

    const filteredAttendance = attendanceLog.filter((log) => {
      if (attendanceDateFilter && attendanceDateFilter !== 'ALL') {
        const logDate = log.date || (log.createdAt ? new Date(log.createdAt).toISOString().split('T')[0] : '');
        if (logDate !== attendanceDateFilter) return false;
      }
      if (attendanceStatusFilter && attendanceStatusFilter !== 'ALL') {
        if ((log.status || '').toLowerCase() !== attendanceStatusFilter.toLowerCase()) return false;
      }
      if (attendanceSearch.trim()) {
        const q = attendanceSearch.toLowerCase().trim();
        const nameMatch = (log.name || '').toLowerCase().includes(q);
        const emailMatch = (log.email || '').toLowerCase().includes(q);
        const phoneMatch = (log.phone || '').includes(q);
        const idMatch = (log.id || log.logId || log.customerId || '').toLowerCase().includes(q);
        const planMatch = (log.plan || '').toLowerCase().includes(q);
        if (!nameMatch && !emailMatch && !phoneMatch && !idMatch && !planMatch) return false;
      }
      return true;
    });

    return (
      <div className={`discipline-manager-wrapper ${config.accentClass || 'gym'}`}>
        <div className="isolated-module-card">
          {/* Header Banner */}
          <div className="isolated-header-banner">
            <div className="isolated-title-left">
              <span className="isolated-main-icon anim-icon-spin-slow">
                <i className="fa-solid fa-stopwatch" style={{ color: '#10B981' }}></i>
              </span>
              <div>
                <h2>Attendance & Digital Check-In Ledger ({config.shortName})</h2>
                <p>Real-time customer turnstile entries, biometric access verification, and historical logs</p>
              </div>
            </div>
            <div className={`isolated-discipline-tag ${config.accentClass || ''}`}>{config.name}</div>
          </div>

          {/* KPI Stat Cards (Compact & Single-Line Layout) */}
          <div className="isolated-kpi-row compact-single-line-row">
            <div className="isolated-kpi-box compact-kpi-card">
              <div className="kpi-left-group">
                <span className="kpi-mini-icon" style={{ color: '#10B981' }}><i className="fa-solid fa-users"></i></span>
                <span className="kpi-lbl-inline">TODAY'S CHECK-INS:</span>
                <span className="kpi-val-inline" style={{ color: '#10B981' }}>{todayCheckinsCount}</span>
              </div>
              <span className="kpi-sub-inline">Verified floor entries</span>
            </div>

            <div className="isolated-kpi-box compact-kpi-card">
              <div className="kpi-left-group">
                <span className="kpi-mini-icon" style={{ color: '#3B82F6' }}><i className="fa-solid fa-circle-check"></i></span>
                <span className="kpi-lbl-inline">VENUE STATUS:</span>
                <span className="kpi-val-inline" style={{ color: '#3B82F6' }}>OPEN</span>
              </div>
              <span className="kpi-sub-inline">Live turnstile active</span>
            </div>

            <div className="isolated-kpi-box compact-kpi-card">
              <div className="kpi-left-group">
                <span className="kpi-mini-icon" style={{ color: '#F59E0B' }}><i className="fa-solid fa-bolt"></i></span>
                <span className="kpi-lbl-inline">PEAK HOURS:</span>
                <span className="kpi-val-inline" style={{ color: '#F59E0B' }}>06:00 - 09:00</span>
              </div>
              <span className="kpi-sub-inline">Morning high traffic</span>
            </div>
          </div>

          {/* Customer Attendance Ledger Table with Date & Search Filters */}
          <div className="isolated-section-box">
            <div className="attendance-toolbar-header">
              <div>
                <h4 className="section-subtitle" style={{ margin: 0 }}>
                  <i className="fa-solid fa-clock-rotate-left" style={{ color: '#10B981', marginRight: 8 }}></i>
                  Customer Attendance Records ({filteredAttendance.length})
                </h4>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                  Live customer turnstile punches, biometric verifications and verified floor visits
                </p>
              </div>

              <button
                type="button"
                className="btn-acc-chip"
                onClick={refreshAttendance}
                title="Refresh attendance records from database"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px' }}
              >
                <i className="fa-solid fa-arrows-rotate anim-icon-spin-hover"></i>
                <span>Refresh Data</span>
              </button>
            </div>

            {/* Filter Control Row */}
            <div className="attendance-filter-bar">
              {/* Date Filter Controls */}
              <div className="att-filter-group">
                <span className="att-filter-label">
                  <i className="fa-regular fa-calendar" style={{ marginRight: 6 }}></i> Date:
                </span>
                <div className="att-date-presets">
                  <button
                    type="button"
                    className={`btn-att-pill ${!attendanceDateFilter || attendanceDateFilter === 'ALL' ? 'active' : ''}`}
                    onClick={() => setAttendanceDateFilter('')}
                  >
                    All Dates
                  </button>
                  <button
                    type="button"
                    className={`btn-att-pill ${attendanceDateFilter === todayDateStr ? 'active' : ''}`}
                    onClick={() => setAttendanceDateFilter(todayDateStr)}
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    className={`btn-att-pill ${attendanceDateFilter === yesterdayDateStr ? 'active' : ''}`}
                    onClick={() => setAttendanceDateFilter(yesterdayDateStr)}
                  >
                    Yesterday
                  </button>
                </div>

                <div className="att-custom-date-picker">
                  <input
                    type="date"
                    className="att-date-input"
                    value={attendanceDateFilter || ''}
                    onChange={(e) => setAttendanceDateFilter(e.target.value)}
                    title="Filter by custom date"
                  />
                  {attendanceDateFilter && (
                    <button
                      type="button"
                      className="btn-clear-date"
                      onClick={() => setAttendanceDateFilter('')}
                      title="Clear date filter"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Search & Status Controls */}
              <div className="att-filter-right">
                <div className="att-status-select-wrap">
                  <select
                    className="att-status-select"
                    value={attendanceStatusFilter}
                    onChange={(e) => setAttendanceStatusFilter(e.target.value)}
                  >
                    <option value="ALL">All Status</option>
                    <option value="Active Inside">Active Inside</option>
                    <option value="Checked Out">Checked Out</option>
                  </select>
                </div>

                <div className="att-search-input-wrap">
                  <i className="fa-solid fa-magnifying-glass search-icon"></i>
                  <input
                    type="text"
                    className="att-search-input"
                    placeholder="Search customer, ID, plan..."
                    value={attendanceSearch}
                    onChange={(e) => setAttendanceSearch(e.target.value)}
                  />
                  {attendanceSearch && (
                    <button
                      type="button"
                      className="att-search-clear"
                      onClick={() => setAttendanceSearch('')}
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Active filter chip indicator */}
            {(attendanceDateFilter || attendanceSearch || attendanceStatusFilter !== 'ALL') && (
              <div className="att-active-filters-row">
                <span style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>Active Filters:</span>
                {attendanceDateFilter && (
                  <span className="att-active-tag">
                    Date: {attendanceDateFilter === todayDateStr ? `Today (${attendanceDateFilter})` : attendanceDateFilter === yesterdayDateStr ? `Yesterday (${attendanceDateFilter})` : attendanceDateFilter}
                    <button type="button" onClick={() => setAttendanceDateFilter('')}>×</button>
                  </span>
                )}
                {attendanceStatusFilter !== 'ALL' && (
                  <span className="att-active-tag">
                    Status: {attendanceStatusFilter}
                    <button type="button" onClick={() => setAttendanceStatusFilter('ALL')}>×</button>
                  </span>
                )}
                {attendanceSearch && (
                  <span className="att-active-tag">
                    Query: "{attendanceSearch}"
                    <button type="button" onClick={() => setAttendanceSearch('')}>×</button>
                  </span>
                )}
                <button
                  type="button"
                  className="att-reset-link"
                  onClick={() => {
                    setAttendanceDateFilter('');
                    setAttendanceStatusFilter('ALL');
                    setAttendanceSearch('');
                  }}
                >
                  Reset Filters
                </button>
              </div>
            )}

            {/* Customer Attendance Data Table */}
            <div className="acc-table-wrapper" style={{ marginTop: 12 }}>
              <table className="acc-data-table">
                <thead>
                  <tr>
                    <th style={{ whiteSpace: 'nowrap' }}>Customer / Athlete</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Date</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Check-In & Exit Time</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Gate / Terminal</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Verification</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAttendance.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '36px 20px', color: '#94A3B8' }}>
                        <i className="fa-solid fa-calendar-xmark" style={{ fontSize: '2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                        <div style={{ fontWeight: 700, color: '#475569', fontSize: '0.92rem' }}>No customer attendance records found</div>
                        <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: 4 }}>
                          {attendanceDateFilter ? `No check-ins logged for ${attendanceDateFilter}.` : 'No attendance logs currently stored in the database.'}
                        </div>
                        {(attendanceDateFilter || attendanceSearch || attendanceStatusFilter !== 'ALL') && (
                          <div style={{ marginTop: 12 }}>
                            <button
                              type="button"
                              className="btn-acc-chip"
                              onClick={() => {
                                setAttendanceDateFilter('');
                                setAttendanceStatusFilter('ALL');
                                setAttendanceSearch('');
                              }}
                            >
                              View All Attendance Dates
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredAttendance.map((a) => (
                      <tr key={a.id || a._id || a.logId}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap' }}>
                            <div className="att-user-avatar">
                              {(a.name || 'U').charAt(0).toUpperCase()}
                            </div>
                            <strong style={{ color: '#0F172A', fontSize: '0.88rem', whiteSpace: 'nowrap' }}>{a.name || 'Customer Athlete'}</strong>
                            <span style={{ fontSize: '0.74rem', color: '#64748B', whiteSpace: 'nowrap' }}>
                              ({a.customerId || a.id || a.logId}{a.phone ? ` • ${a.phone}` : ''})
                            </span>
                          </div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ fontWeight: 600, color: '#334155', fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
                            {a.date || (a.createdAt ? new Date(a.createdAt).toISOString().split('T')[0] : '--')}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
                            <span style={{ fontSize: '0.82rem', color: '#059669', fontWeight: 700, whiteSpace: 'nowrap' }}>
                              <i className="fa-solid fa-arrow-right-to-bracket" style={{ marginRight: 4 }}></i>
                              In: {a.timeIn || a.in || a.time || '--'}
                            </span>
                            {(a.timeOut && a.timeOut !== '--') ? (
                              <span style={{ fontSize: '0.78rem', color: '#64748B', whiteSpace: 'nowrap' }}>
                                • Out: {a.timeOut}
                              </span>
                            ) : (
                              <span style={{ fontSize: '0.74rem', color: '#94A3B8', whiteSpace: 'nowrap' }}>
                                (Active Inside)
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ fontSize: '0.8rem', color: '#475569', display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}>
                            <i className="fa-solid fa-door-open" style={{ color: '#94A3B8' }}></i>
                            {a.gate || a.terminal || 'Turnstile Gate Alpha-1'}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ fontSize: '0.8rem', color: '#059669', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}>
                            <i className="fa-solid fa-shield-check" style={{ color: '#10B981' }}></i>
                            {a.verification || a.method || 'Verified Entry'}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span className={`badge-status-pill ${(a.status || 'Active Inside').toLowerCase().replace(/\s+/g, '-')}`} style={{ whiteSpace: 'nowrap' }}>
                            {a.status || 'Active Inside'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MULTI-ACCORDION VIEW (Used in Service Management drilldown)
  // =========================================================================
  return (
    <div className={`discipline-manager-wrapper ${config.accentClass || 'gym'}`}>
      {/* DISCIPLINE TOP HERO BANNER */}
      <div className={`discipline-header-card ${config.accentClass}`}>
        <div className="discipline-title-group">
          <span className="discipline-main-icon">{config.icon}</span>
          <div>
            <h2>{config.name} Management Hub</h2>
            <p>{config.tagline}</p>
          </div>
        </div>
      </div>

      {/* 7 ACCORDION SUB-MODULES CONTROLS */}
      <div className="discipline-accordions-container">
        {/* ACCORDION 1: USER MANAGEMENT */}
        <div className={`accordion-card ${activeAccordion === 'users' ? 'expanded' : ''}`}>
          <div
            className="accordion-header"
            onClick={() => setActiveAccordion(activeAccordion === 'users' ? '' : 'users')}
          >
            <div className="accordion-title-row">
              <span className="acc-icon anim-icon-pulse"><i className="fa-solid fa-users-gear" style={{ color: currentDiscipline === 'sports' ? '#10B981' : '#FF3278' }}></i></span>
              <div>
                <h3>User & Athlete Management</h3>
                <small>{usersList.length} active registered member(s) in {config.shortName}</small>
              </div>
            </div>
            <span className="acc-expand-icon">{activeAccordion === 'users' ? '−' : '＋'}</span>
          </div>

          {activeAccordion === 'users' && (
            <div className="accordion-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#334155' }}>
                  Enrolled Members Directory ({usersList.length})
                </span>
              </div>

              <div className="acc-table-wrapper">
                <table className="acc-data-table">
                  <thead>
                    <tr>
                      <th>Athlete Name</th>
                      <th>Contact Info</th>
                      <th>Subscription Tier</th>
                      <th>Join Date</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '32px 20px', color: '#94A3B8' }}>
                          <i className="fa-solid fa-users" style={{ fontSize: '1.6rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                          No registered athletes in {config.name}.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => (
                        <tr
                          key={u.id}
                          className="clickable-athlete-row"
                          onClick={() => {
                            setViewingUser(u);
                            setCustomerDetailTab('overview');
                          }}
                          style={{ cursor: 'pointer' }}
                        >
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div
                                className="table-user-avatar"
                                style={{
                                  width: 32,
                                  height: 32,
                                  fontSize: '0.8rem',
                                  background: currentDiscipline === 'sports' ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)' : '#FF3278',
                                }}
                              >
                                {u.name ? u.name.charAt(0).toUpperCase() : 'A'}
                              </div>
                              <strong style={{ color: '#1E293B', cursor: 'pointer' }}>{u.name}</strong>
                            </div>
                          </td>
                          <td>
                            <div>{u.phone}</div>
                            <small style={{ color: '#94A3B8' }}>{u.email}</small>
                          </td>
                          <td><span className="badge-plan-tier">{u.plan}</span></td>
                          <td>{u.joinDate}</td>
                          <td><span className={`badge-status-pill ${u.status.toLowerCase()}`}>{u.status}</span></td>
                          <td>
                            <div className="table-action-btn-group" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                className="btn-table-action view"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setViewingUser(u);
                                  setCustomerDetailTab('overview');
                                }}
                                title="View Complete Athlete 360° Dossier"
                                aria-label="View Complete Athlete 360° Dossier"
                              >
                                <i className="fa-solid fa-eye"></i>
                              </button>
                              <button
                                type="button"
                                className="btn-table-action edit"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingUser({ ...u });
                                }}
                                title="Edit Member"
                                aria-label="Edit Member"
                              >
                                <i className="fa-solid fa-pen-to-square"></i>
                              </button>
                              <button
                                type="button"
                                className="btn-table-action delete"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteUser(u.id);
                                }}
                                title="Delete Member"
                                aria-label="Delete Member"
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
        </div>

        {/* ACCORDION 2: STAFF & COACHES */}
        <div className={`accordion-card ${activeAccordion === 'staff' ? 'expanded' : ''}`}>
          <div
            className="accordion-header"
            onClick={() => setActiveAccordion(activeAccordion === 'staff' ? '' : 'staff')}
          >
            <div className="accordion-title-row">
              <span className="acc-icon anim-icon-float"><i className="fa-solid fa-user-ninja" style={{ color: '#8B5CF6' }}></i></span>
              <div>
                <h3>Staff & Assigned Coaches</h3>
                <small>{staffList.length} professional instructor(s) on duty</small>
              </div>
            </div>
            <span className="acc-expand-icon">{activeAccordion === 'staff' ? '−' : '＋'}</span>
          </div>

          {activeAccordion === 'staff' && (
            <div className="accordion-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#1E2024' }}>
                  Assigned Coaches Roster ({staffList.length})
                </span>
                <button
                  type="button"
                  className="btn-acc-primary"
                  onClick={() => {
                    setShowStaffForm(true);
                    setActiveAccordion('');
                  }}
                  style={{ fontSize: '0.78rem', padding: '6px 12px' }}
                >
                  ＋ Add Coach
                </button>
              </div>

              <div className="staff-cards-grid">
                {staffList.length === 0 ? (
                  <div className="staff-empty-state" style={{ padding: '32px 20px' }}>
                    <div className="empty-icon-circle" style={{ width: 44, height: 44, fontSize: '1.2rem' }}>
                      <i className="fa-solid fa-user-ninja"></i>
                    </div>
                    <h3 style={{ fontSize: '1rem' }}>No Coaches Assigned</h3>
                    <p style={{ fontSize: '0.8rem', marginBottom: 8 }}>
                      No coaches currently on duty for {config.name}.
                    </p>
                  </div>
                ) : (
                  staffList.map((s) => {
                    const initials = (s.name || 'C')
                      .split(' ')
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase();

                    return (
                      <div
                        key={s.id}
                        className="staff-roster-card"
                        onClick={() => setViewingStaff(s)}
                        title="Click to view complete 360° staff dossier"
                      >
                        <div className="staff-card-header">
                          <div className="staff-card-avatar-wrap">
                            <div className="staff-initials-avatar">{initials}</div>
                            <span className="staff-online-dot"></span>
                          </div>
                          <div className="staff-card-title-box">
                            <h4 className="staff-card-name">{s.name}</h4>
                            <span className="staff-role-chip">{s.role}</span>
                          </div>
                          <div className="staff-card-actions">
                            <button
                              type="button"
                              className="btn-staff-icon-edit"
                              onClick={(e) => {
                                e.stopPropagation();
                                setViewingStaff(s);
                              }}
                              title="View Complete Staff 360° Dossier"
                              aria-label="View Complete Staff 360° Dossier"
                            >
                              <i className="fa-solid fa-eye"></i>
                            </button>
                            <button
                              type="button"
                              className="btn-staff-icon-edit"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingStaff(s);
                              }}
                              title="Edit Coach Details"
                              aria-label="Edit Coach Details"
                            >
                              <i className="fa-solid fa-pen-to-square"></i>
                            </button>
                            <button
                              type="button"
                              className="btn-staff-icon-delete"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteStaff(s.id);
                              }}
                              title="Remove Coach"
                              aria-label="Remove Coach"
                            >
                              <i className="fa-solid fa-trash-can"></i>
                            </button>
                          </div>
                        </div>

                        <div className="staff-card-details-grid">
                          <div className="staff-detail-item">
                            <i className="fa-regular fa-clock" style={{ color: '#F59E0B' }}></i>
                            <span><strong>Shift:</strong> {s.shift}</span>
                          </div>
                          <div className="staff-detail-item">
                            <i className="fa-solid fa-phone" style={{ color: '#3B82F6' }}></i>
                            <span><strong>Phone:</strong> {s.phone}</span>
                          </div>
                        </div>

                        <div className="staff-card-footer">
                          <div className="staff-rating-pill">
                            <i className="fa-solid fa-star"></i>
                            <span>{s.rating || '5.0 ★'}</span>
                          </div>
                          <span className="staff-status-pill">
                            <span className="dot-pulse"></span>
                            On Duty
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* ACCORDION 3: BOOKINGS ROSTER (EXACT ORDER CARDS) */}
        <div className={`accordion-card ${activeAccordion === 'bookings' ? 'expanded' : ''}`}>
          <div
            className="accordion-header"
            onClick={() => setActiveAccordion(activeAccordion === 'bookings' ? '' : 'bookings')}
          >
            <div className="accordion-title-row">
              <span className="acc-icon anim-icon-pulse"><i className="fa-solid fa-receipt" style={{ color: '#F59E0B' }}></i></span>
              <div>
                <h3>Bookings & Active Pass Orders</h3>
                <small>{bookingsList.length} scheduled session(s) & passes</small>
              </div>
            </div>
            <span className="acc-expand-icon">{activeAccordion === 'bookings' ? '−' : '＋'}</span>
          </div>

          {activeAccordion === 'bookings' && (
            <div className="accordion-body">
              <div className="acc-table-wrapper" style={{ marginTop: 12 }}>
                <table className="acc-data-table">
                  <thead>
                    <tr>
                      <th>Booking ID & Customer</th>
                      <th>Activity</th>
                      <th>Date & Slot</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookingsList.length === 0 ? (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '28px 20px', color: '#94A3B8' }}>
                          No scheduled pass orders or bookings in database.
                        </td>
                      </tr>
                    ) : (
                      bookingsList.map((b) => (
                        <tr key={b._id || b.id}>
                          <td>
                            <strong>{b.customerName || b.athlete || 'Customer'}</strong>
                            <div style={{ fontSize: '0.72rem', color: '#94A3B8' }}>{b.id || b.bookingId}</div>
                          </td>
                          <td><span className="badge-plan-tier">{b.activity || b.program || 'Pass'}</span></td>
                          <td>{b.date} • {b.timeSlot || b.time || 'Floor Access'}</td>
                          <td><strong>{b.amount || '₹ 0'}</strong></td>
                          <td><span className={`badge-status-pill ${(b.status || 'confirmed').toLowerCase()}`}>{b.status || 'Confirmed'}</span></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* ACCORDION 4: MEMBERSHIPS */}
        <div className={`accordion-card ${activeAccordion === 'memberships' ? 'expanded' : ''}`}>
          <div
            className="accordion-header"
            onClick={() => setActiveAccordion(activeAccordion === 'memberships' ? '' : 'memberships')}
          >
            <div className="accordion-title-row">
              <span className="acc-icon anim-icon-glow"><i className="fa-solid fa-gem" style={{ color: '#06B6D4' }}></i></span>
              <div>
                <h3>Membership Plans & Subscriptions</h3>
                <small>Tier rates & inclusions for {config.shortName}</small>
              </div>
            </div>
            <span className="acc-expand-icon">{activeAccordion === 'memberships' ? '−' : '＋'}</span>
          </div>

          {activeAccordion === 'memberships' && (
            <div className="accordion-body">
              <div className="acc-membership-grid">
                <div className="acc-plan-box">
                  <div className="plan-badge">Starter</div>
                  <h4>Basic Access</h4>
                  <div className="plan-price">₹1,499 <span>/ month</span></div>
                  <ul>
                    <li>✓ Floor access & equipment</li>
                    <li>✓ General trainer guidance</li>
                    <li>✓ Locker room facility</li>
                  </ul>
                </div>

                <div className="acc-plan-box popular">
                  <div className="plan-badge highlight">Most Popular</div>
                  <h4>Standard All-Access</h4>
                  <div className="plan-price">₹2,499 <span>/ month</span></div>
                  <ul>
                    <li>✓ Unlimited floor & zone access</li>
                    <li>✓ Group classes included</li>
                    <li>✓ Diet consultation session</li>
                    <li>✓ Mobile app bio-tracking</li>
                  </ul>
                </div>

                <div className="acc-plan-box">
                  <div className="plan-badge">Pro Athlete</div>
                  <h4>VIP Elite Tier</h4>
                  <div className="plan-price">₹3,999 <span>/ month</span></div>
                  <ul>
                    <li>✓ 1-on-1 Personal Trainer (4 hrs/mo)</li>
                    <li>✓ Recovery lounge & sauna</li>
                    <li>✓ Full sports arena access</li>
                    <li>✓ Complimentary guest passes</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ACCORDION 5: DAY PASS */}
        <div className={`accordion-card ${activeAccordion === 'daypass' ? 'expanded' : ''}`}>
          <div
            className="accordion-header"
            onClick={() => setActiveAccordion(activeAccordion === 'daypass' ? '' : 'daypass')}
          >
            <div className="accordion-title-row">
              <span className="acc-icon anim-icon-wiggle"><i className="fa-solid fa-ticket" style={{ color: '#EC4899' }}></i></span>
              <div>
                <h3>Day Pass & Single Session Access</h3>
                <small>Issue single-day entry passes (₹{config.defaultDayPassPrice}/day)</small>
              </div>
            </div>
            <span className="acc-expand-icon">{activeAccordion === 'daypass' ? '−' : '＋'}</span>
          </div>

          {activeAccordion === 'daypass' && (
            <div className="accordion-body">
              <form className="acc-quick-form-bar" onSubmit={handleIssueDayPass}>
                <input
                  type="text"
                  placeholder="Visitor Athlete Name *"
                  value={dayPassForm.athleteName}
                  onChange={(e) => setDayPassForm({ ...dayPassForm, athleteName: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="Phone Number *"
                  value={dayPassForm.athletePhone}
                  onChange={(e) => setDayPassForm({ ...dayPassForm, athletePhone: e.target.value })}
                  required
                />
                <input
                  type="date"
                  value={dayPassForm.date}
                  onChange={(e) => setDayPassForm({ ...dayPassForm, date: e.target.value })}
                />
                <button type="submit" className="btn-acc-primary">
                  <i className="fa-solid fa-ticket anim-icon-wiggle" style={{ marginRight: 6 }}></i> Issue 1-Day Pass (₹{dayPassForm.price})
                </button>
              </form>

              <div className="acc-table-wrapper" style={{ marginTop: 14 }}>
                <table className="acc-data-table">
                  <thead>
                    <tr>
                      <th>Pass ID</th>
                      <th>Visitor Name</th>
                      <th>Contact Phone</th>
                      <th>Valid Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {issuedDayPasses.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '24px 20px', color: '#94A3B8' }}>
                          No day passes issued today.
                        </td>
                      </tr>
                    ) : (
                      issuedDayPasses.map((p) => (
                        <tr key={p.id}>
                          <td><code>{p.id}</code></td>
                          <td><strong>{p.name}</strong></td>
                          <td>{p.phone}</td>
                          <td>{p.date}</td>
                          <td>{p.price}</td>
                          <td><span className="badge-status-pill active">{p.status}</span></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* ACCORDION 6: ATTENDANCE LEDGER */}
        <div className={`accordion-card ${activeAccordion === 'attendance' ? 'expanded' : ''}`}>
          <div
            className="accordion-header"
            onClick={() => setActiveAccordion(activeAccordion === 'attendance' ? '' : 'attendance')}
          >
            <div className="accordion-title-row">
              <span className="acc-icon anim-icon-spin-slow"><i className="fa-solid fa-stopwatch" style={{ color: '#10B981' }}></i></span>
              <div>
                <h3>Attendance & Digital Check-In Ledger</h3>
                <small>{attendanceLog.length} check-in(s) recorded today</small>
              </div>
            </div>
            <span className="acc-expand-icon">{activeAccordion === 'attendance' ? '−' : '＋'}</span>
          </div>

          {activeAccordion === 'attendance' && (
            <div className="accordion-body">
              {!isSuperAdmin && (
                <div className="acc-quick-form-bar">
                <input
                  type="text"
                  placeholder="Enter Athlete Name or Scan RFID/QR..."
                  value={checkInName}
                  onChange={(e) => setCheckInName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCheckIn();
                  }}
                />
                <button type="button" className="btn-acc-primary" onClick={() => handleCheckIn()}>
                  <i className="fa-solid fa-fingerprint anim-icon-pulse" style={{ marginRight: 6 }}></i> Check-In Athlete
                </button>
              </div>
              )}

              <div className="acc-table-wrapper" style={{ marginTop: 14 }}>
                <table className="acc-data-table">
                  <thead>
                    <tr>
                      <th>Athlete</th>
                      <th>Plan Type</th>
                      <th>Check-in Timestamp</th>
                      <th>Verification Method</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceLog.length === 0 ? (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', padding: '24px 20px', color: '#94A3B8' }}>
                          No check-in entries recorded today.
                        </td>
                      </tr>
                    ) : (
                      attendanceLog.map((a) => (
                        <tr key={a.id}>
                          <td><strong>{a.name}</strong></td>
                          <td><span className="badge-plan-tier">{a.plan}</span></td>
                          <td><code style={{ color: '#10B981', fontWeight: 800 }}>{a.time}</code></td>
                          <td>{a.method}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 8. MODAL RENDERERS */}
      {renderEditUserModal()}
    </div>
  );
}
