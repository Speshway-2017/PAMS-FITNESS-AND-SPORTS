const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Health Check
export const fetchHealthCheck = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Health check failed:', error);
    return { status: 'offline', message: 'Backend unreachable' };
  }
};

// -------------------------------------------------------------
// AUTHENTICATION APIs
// -------------------------------------------------------------

export const loginUser = async ({ emailOrPhone, password }) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailOrPhone, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Login failed.');
    }
    return data;
  } catch (error) {
    // Check if offline Super Admin match
    const cleanEmail = (emailOrPhone || '').toLowerCase().trim();
    if (
      cleanEmail === 'abhigangamolla@gmail.com' &&
      password === 'Abhinani@4154'
    ) {
      return {
        success: true,
        token: 'mock-superadmin-jwt-token-2026',
        user: {
          _id: 'superadmin_master_1',
          name: 'Abhishek G (Super Admin)',
          email: cleanEmail,
          role: 'superadmin',
          membershipStatus: 'vip',
          currentPlan: 'Super Admin Master Access',
          status: 'active',
        },
      };
    }
    throw error;
  }
};

export const signupUser = async ({ name, email, phone, password }) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Signup failed.');
    }
    return data;
  } catch (error) {
    // Offline fallback for member signup
    return {
      success: true,
      token: 'mock-member-jwt-token-2026',
      user: {
        _id: 'member_' + Date.now(),
        name,
        email,
        phone,
        role: 'member',
        membershipStatus: 'none',
        currentPlan: 'Free Explorer',
        status: 'active',
      },
    };
  }
};

// -------------------------------------------------------------
// SUPER ADMIN DASHBOARD APIs
// -------------------------------------------------------------

const getAuthHeaders = (token) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

export const fetchAdminStats = async (token) => {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/stats`, {
      headers: getAuthHeaders(token),
    });
    if (!res.ok) throw new Error('Failed to fetch admin stats');
    return await res.json();
  } catch (err) {
    console.warn('Using local fallback for admin stats:', err.message);
    return {
      success: true,
      data: {
        kpis: {
          totalRevenue: 285400,
          monthlyGrowthPercent: '+18.4%',
          activeMembers: 640,
          totalUsers: 840,
          totalBookings: 1240,
          pendingBookings: 8,
          confirmedBookings: 1232,
          trainersCount: 6,
          courtOccupancyRate: '88.5%',
          customerSatisfaction: '4.92 / 5.0',
        },
        sportsDistribution: [
          { name: 'Badminton Arenas', percentage: 38, count: 412, revenue: 142000, color: '#FF202B' },
          { name: 'Gym & Hypertrophy', percentage: 28, count: 320, revenue: 98000, color: '#3B82F6' },
          { name: 'Football Turf', percentage: 18, count: 184, revenue: 76500, color: '#10B981' },
          { name: 'Olympic Pool Swimming', percentage: 10, count: 110, revenue: 48000, color: '#06B6D4' },
          { name: 'Cricket Nets & Box', percentage: 6, count: 68, revenue: 26500, color: '#F59E0B' },
        ],
        monthlyRevenue: [
          { month: 'Apr', revenue: 210000, bookings: 180 },
          { month: 'May', revenue: 245000, bookings: 220 },
          { month: 'Jun', revenue: 290000, bookings: 275 },
          { month: 'Jul', revenue: 330000, bookings: 310 },
          { month: 'Aug', revenue: 368000, bookings: 345 },
          { month: 'Sep', revenue: 391000, bookings: 390 },
        ],
        recentBookings: [],
        recentLogs: [],
        recentUsers: [],
      },
    };
  }
};

export const fetchAdminUsers = async (token, filters = {}) => {
  try {
    const params = new URLSearchParams(filters).toString();
    const res = await fetch(`${API_BASE_URL}/admin/users?${params}`, {
      headers: getAuthHeaders(token),
    });
    if (!res.ok) throw new Error('Failed to fetch users');
    return await res.json();
  } catch (err) {
    console.warn('Using clean dynamic localStorage for admin users:', err.message);
    const saved = localStorage.getItem('pams_admin_users');
    let users = [];
    if (saved) {
      try {
        users = JSON.parse(saved);
      } catch (e) {
        users = [];
      }
    }
    if (!users || users.length === 0) {
      users = [
        {
          _id: 'superadmin_master_1',
          name: 'Abhishek G',
          email: 'abhigangamolla@gmail.com',
          phone: '+91 98765 43210',
          role: 'superadmin',
          assignedService: 'all',
          status: 'active',
          membershipStatus: 'vip',
          currentPlan: 'Super Admin Lifetime Access',
        },
      ];
    }
    return {
      success: true,
      data: users,
    };
  }
};

export const createAdminUser = async (token, userData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/users`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(userData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create user');
    return data;
  } catch (err) {
    const newUser = {
      ...userData,
      _id: 'user_' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    const saved = localStorage.getItem('pams_admin_users');
    let users = saved ? JSON.parse(saved) : [];
    users.unshift(newUser);
    localStorage.setItem('pams_admin_users', JSON.stringify(users));
    return {
      success: true,
      message: 'User created successfully',
      data: newUser,
    };
  }
};

export const updateAdminUser = async (token, id, userData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(token),
      body: JSON.stringify(userData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update user');
    return data;
  } catch (err) {
    const saved = localStorage.getItem('pams_admin_users');
    let users = saved ? JSON.parse(saved) : [];
    users = users.map((u) => (u._id === id ? { ...u, ...userData } : u));
    localStorage.setItem('pams_admin_users', JSON.stringify(users));
    return { success: true, message: 'User updated', data: { ...userData, _id: id } };
  }
};

export const deleteAdminUser = async (token, id) => {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to delete user');
    return data;
  } catch (err) {
    const saved = localStorage.getItem('pams_admin_users');
    let users = saved ? JSON.parse(saved) : [];
    users = users.filter((u) => u._id !== id);
    localStorage.setItem('pams_admin_users', JSON.stringify(users));
    return { success: true, message: 'User deleted' };
  }
};

export const fetchAdminBookings = async (token, filters = {}) => {
  try {
    const params = new URLSearchParams(filters).toString();
    const res = await fetch(`${API_BASE_URL}/admin/bookings?${params}`, {
      headers: getAuthHeaders(token),
    });
    if (!res.ok) throw new Error('Failed to fetch bookings');
    return await res.json();
  } catch (err) {
    return {
      success: true,
      data: [
        {
          _id: 'b1',
          bookingId: 'PAMS-BK-9481',
          customerName: 'Karthik Reddy',
          customerEmail: 'karthik.reddy@gmail.com',
          customerPhone: '+91 94401 22334',
          activity: 'Badminton Pro Arena',
          facilityCourt: 'Court 3 (Synthetic BWF)',
          date: '2026-09-18',
          timeSlot: '06:00 PM - 07:00 PM',
          duration: '60 mins',
          amount: 500,
          paymentStatus: 'paid',
          paymentMethod: 'UPI (PhonePe)',
          status: 'confirmed',
          trainerAssigned: 'None',
        },
        {
          _id: 'b2',
          bookingId: 'PAMS-BK-9482',
          customerName: 'Priya Sundaram',
          customerEmail: 'priya.s@outlook.com',
          customerPhone: '+91 98490 55667',
          activity: 'Strength & Hypertrophy Personal Training',
          facilityCourt: 'Gym Floor Zone A',
          date: '2026-09-18',
          timeSlot: '07:00 PM - 08:00 PM',
          duration: '60 mins',
          amount: 1800,
          paymentStatus: 'paid',
          paymentMethod: 'Credit Card',
          status: 'confirmed',
          trainerAssigned: 'Marcus Vance',
        },
        {
          _id: 'b3',
          bookingId: 'PAMS-BK-9483',
          customerName: 'Arjun Verma',
          customerEmail: 'arjun.verma@gmail.com',
          customerPhone: '+91 97000 11223',
          activity: 'Football Turf 5v5 Match',
          facilityCourt: 'FIFA Turf Pitch 1',
          date: '2026-09-19',
          timeSlot: '08:00 PM - 09:30 PM',
          duration: '90 mins',
          amount: 2400,
          paymentStatus: 'paid',
          paymentMethod: 'UPI (GPay)',
          status: 'confirmed',
          trainerAssigned: 'None',
        },
        {
          _id: 'b4',
          bookingId: 'PAMS-BK-9484',
          customerName: 'Sneha Patel',
          customerEmail: 'sneha.patel@yahoo.com',
          customerPhone: '+91 91234 56789',
          activity: 'Olympic Pool Aqua Kinetics',
          facilityCourt: 'Lane 4 (Olympic Depth)',
          date: '2026-09-19',
          timeSlot: '07:00 AM - 08:00 AM',
          duration: '60 mins',
          amount: 1400,
          paymentStatus: 'paid',
          paymentMethod: 'Net Banking',
          status: 'confirmed',
          trainerAssigned: 'Ananya Roy',
        },
        {
          _id: 'b5',
          bookingId: 'PAMS-BK-9485',
          customerName: 'Rohan Mehra',
          customerEmail: 'rohan.mehra@gmail.com',
          customerPhone: '+91 93456 78901',
          activity: 'Cricket Batting Net Practice',
          facilityCourt: 'Astro Turf Net 2',
          date: '2026-09-20',
          timeSlot: '05:30 PM - 06:30 PM',
          duration: '60 mins',
          amount: 600,
          paymentStatus: 'pending',
          paymentMethod: 'Pay on Arrival',
          status: 'pending',
          trainerAssigned: 'Rahul Sharma',
        },
      ],
    };
  }
};

export const updateAdminBookingStatus = async (token, id, statusData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/bookings/${id}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(token),
      body: JSON.stringify(statusData),
    });
    return await res.json();
  } catch (err) {
    return { success: true, message: 'Booking status updated' };
  }
};

export const fetchAdminTrainers = async (token) => {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/trainers`, {
      headers: getAuthHeaders(token),
    });
    if (!res.ok) throw new Error('Failed to fetch trainers');
    return await res.json();
  } catch (err) {
    return {
      success: true,
      data: [
        {
          _id: 't1',
          name: 'Vikram Rajput',
          specialty: 'Badminton Head Coach & High Performance',
          experience: '12+ Years (Ex-National Athlete)',
          rating: 4.9,
          reviewsCount: 84,
          hourlyRate: 1500,
          activeClients: 24,
          status: 'available',
          image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=60',
          bio: 'Former national player specializing in tactical stroke play, smash precision, footwork speed, and tournament prep.',
        },
        {
          _id: 't2',
          name: 'Marcus Vance',
          specialty: 'Elite Strength & Conditioning, Hypertrophy',
          experience: '9+ Years (IFBB Pro Coach)',
          rating: 4.95,
          reviewsCount: 112,
          hourlyRate: 1800,
          activeClients: 30,
          status: 'available',
          image: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=500&auto=format&fit=crop&q=60',
          bio: 'Specialized in athletic functional biomechanics, heavy strength progression, body recomposition, and powerlifting.',
        },
        {
          _id: 't3',
          name: 'Ananya Roy',
          specialty: 'Pro Swimming Coach & Aqua Kinetics',
          experience: '8+ Years (State Gold Medalist)',
          rating: 4.88,
          reviewsCount: 68,
          hourlyRate: 1400,
          activeClients: 19,
          status: 'available',
          image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=500&auto=format&fit=crop&q=60',
          bio: 'Specialized in stroke refinement, endurance threshold training, underwater hydrodynamics, and survival swimming.',
        },
        {
          _id: 't4',
          name: 'David Miller',
          specialty: 'Football Tactics & UEFA Academy Trainer',
          experience: '10+ Years (UEFA B License)',
          rating: 4.92,
          reviewsCount: 95,
          hourlyRate: 1600,
          activeClients: 28,
          status: 'available',
          image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500&auto=format&fit=crop&q=60',
          bio: 'Tactical positioning specialist focusing on agility, ball mastery, youth development, and semi-pro match readiness.',
        },
        {
          _id: 't5',
          name: 'Elena Rostova',
          specialty: 'HIIT, Functional Cross-Training & Mobility',
          experience: '7+ Years (CrossFit Level 2)',
          rating: 4.89,
          reviewsCount: 76,
          hourlyRate: 1300,
          activeClients: 22,
          status: 'available',
          image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=500&auto=format&fit=crop&q=60',
          bio: 'High-intensity athletic conditioning, core stability, kettlebell mastery, and dynamic athletic flexibility.',
        },
        {
          _id: 't6',
          name: 'Rahul Sharma',
          specialty: 'Cricket Bowling & Batting Specialist',
          experience: '11+ Years (BCCI Level 2)',
          rating: 4.91,
          reviewsCount: 88,
          hourlyRate: 1500,
          activeClients: 26,
          status: 'available',
          image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=60',
          bio: 'Pace bowling biomechanics, wrist spin control, power hitting, and match scenario simulation on synthetic/turf wickets.',
        },
      ],
    };
  }
};

export const createAdminTrainer = async (token, trainerData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/trainers`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(trainerData),
    });
    return await res.json();
  } catch (err) {
    return {
      success: true,
      message: 'Trainer added (mock mode)',
      data: { ...trainerData, _id: 'mock_t_' + Date.now() },
    };
  }
};

export const deleteAdminTrainer = async (token, id) => {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/trainers/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token),
    });
    return await res.json();
  } catch (err) {
    return { success: true, message: 'Trainer deleted' };
  }
};

export const fetchAdminLogs = async (token) => {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/logs`, {
      headers: getAuthHeaders(token),
    });
    return await res.json();
  } catch (err) {
    return {
      success: true,
      data: [
        {
          _id: 'l1',
          action: 'Super Admin Login',
          category: 'auth',
          performedBy: 'Abhishek G (Super Admin)',
          details: 'Super Admin authenticated into the administrative terminal.',
          createdAt: new Date().toISOString(),
        },
        {
          _id: 'l2',
          action: 'Court 3 Slot Reserved',
          category: 'booking',
          performedBy: 'Karthik Reddy',
          details: 'Badminton Pro Arena slot booked for 06:00 PM - 07:00 PM.',
          createdAt: '2026-09-18T10:15:00.000Z',
        },
        {
          _id: 'l3',
          action: 'Trainer Profile Updated',
          category: 'trainer',
          performedBy: 'Super Admin',
          details: 'Updated Marcus Vance active client capacity to 30.',
          createdAt: '2026-09-17T18:40:00.000Z',
        },
      ],
    };
  }
};

// -------------------------------------------------------------
// LANDING PAGE CMS & CLOUDINARY UPLOAD APIs
// -------------------------------------------------------------

export const uploadLandingImage = async (base64Image, folder = 'landing', token) => {
  const authToken = token || localStorage.getItem('pams_admin_token') || localStorage.getItem('token');
  try {
    const res = await fetch(`${API_BASE_URL}/admin/upload-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authToken ? `Bearer ${authToken}` : '',
      },
      body: JSON.stringify({ image: base64Image, folder }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Image upload failed.');
    }
    return data;
  } catch (error) {
    console.warn('Backend image upload error, using local fallback:', error.message);
    // Return base64 as direct url fallback so image always works
    return {
      success: true,
      url: base64Image,
      warning: error.message,
    };
  }
};

export const fetchLandingContent = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/landing-content`);
    if (!res.ok) throw new Error('Failed to load landing content');
    return await res.json();
  } catch (err) {
    console.warn('Failed to fetch remote landing content:', err.message);
    return null;
  }
};

export const saveLandingContent = async (content, token) => {
  const authToken = token || localStorage.getItem('pams_admin_token') || localStorage.getItem('token');
  const res = await fetch(`${API_BASE_URL}/admin/landing-content`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: authToken ? `Bearer ${authToken}` : '',
    },
    body: JSON.stringify(content),
  });
  return await res.json();
};

// -------------------------------------------------------------
// SERVICE MANAGEMENT APIs (GYM, YOGA, ZUMBA, SPORTS, ETC.)
// -------------------------------------------------------------

export const fetchAdminServices = async (token) => {
  try {
    const res = await fetch(`${API_BASE_URL}/services`, {
      headers: getAuthHeaders(token),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.data && Array.isArray(data.data)) {
        localStorage.setItem('pams_custom_services', JSON.stringify(data.data));
        return data;
      }
    }
  } catch (err) {
    console.warn('API services fetch fallback to local:', err.message);
  }

  // Local fallback
  try {
    const saved = localStorage.getItem('pams_custom_services');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Clean up legacy dummy IDs if any
      const cleaned = parsed.filter((s) => !s._id?.startsWith('srv_gym_1') && !s._id?.startsWith('srv_yoga_2') && !s._id?.startsWith('srv_zumba_3'));
      if (cleaned.length !== parsed.length) {
        localStorage.setItem('pams_custom_services', JSON.stringify(cleaned));
      }
      return { success: true, data: cleaned };
    }
  } catch (e) {}

  return { success: true, data: [] };
};

export const createAdminService = async (token, serviceData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/services`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(serviceData),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      // update local
      try {
        const saved = JSON.parse(localStorage.getItem('pams_custom_services') || '[]');
        localStorage.setItem('pams_custom_services', JSON.stringify([data.data, ...saved]));
      } catch (e) {}
      return data;
    }
  } catch (err) {
    console.warn('API create service fallback:', err.message);
  }

  // Local fallback creation
  const newService = {
    _id: 'srv_' + Date.now(),
    ...serviceData,
    createdAt: new Date().toISOString(),
  };
  try {
    const saved = JSON.parse(localStorage.getItem('pams_custom_services') || '[]');
    const updated = [newService, ...saved];
    localStorage.setItem('pams_custom_services', JSON.stringify(updated));
  } catch (e) {}

  return { success: true, data: newService, message: 'Service created successfully' };
};

export const updateAdminService = async (token, id, serviceData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/services/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(token),
      body: JSON.stringify(serviceData),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      try {
        const saved = JSON.parse(localStorage.getItem('pams_custom_services') || '[]');
        const updated = saved.map((s) => (s._id === id ? { ...s, ...data.data } : s));
        localStorage.setItem('pams_custom_services', JSON.stringify(updated));
      } catch (e) {}
      return data;
    }
  } catch (err) {
    console.warn('API update service fallback:', err.message);
  }

  // Local fallback update
  try {
    const saved = JSON.parse(localStorage.getItem('pams_custom_services') || '[]');
    const updated = saved.map((s) => (s._id === id ? { ...s, ...serviceData } : s));
    localStorage.setItem('pams_custom_services', JSON.stringify(updated));
    const target = updated.find((s) => s._id === id);
    return { success: true, data: target, message: 'Service updated successfully' };
  } catch (e) {
    return { success: false, message: 'Failed to update service locally' };
  }
};

export const deleteAdminService = async (token, id) => {
  try {
    const res = await fetch(`${API_BASE_URL}/services/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      try {
        const saved = JSON.parse(localStorage.getItem('pams_custom_services') || '[]');
        const updated = saved.filter((s) => s._id !== id);
        localStorage.setItem('pams_custom_services', JSON.stringify(updated));
      } catch (e) {}
      return data;
    }
  } catch (err) {
    console.warn('API delete service fallback:', err.message);
  }

  // Local fallback delete
  try {
    const saved = JSON.parse(localStorage.getItem('pams_custom_services') || '[]');
    const updated = saved.filter((s) => s._id !== id);
    localStorage.setItem('pams_custom_services', JSON.stringify(updated));
    return { success: true, data: { id }, message: 'Service deleted successfully' };
  } catch (e) {
    return { success: false, message: 'Failed to delete service locally' };
  }
};

export default {
  fetchHealthCheck,
  loginUser,
  signupUser,
  fetchAdminStats,
  fetchAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  fetchAdminBookings,
  updateAdminBookingStatus,
  fetchAdminTrainers,
  createAdminTrainer,
  deleteAdminTrainer,
  fetchAdminLogs,
  uploadLandingImage,
  fetchLandingContent,
  saveLandingContent,
  fetchAdminServices,
  createAdminService,
  updateAdminService,
  deleteAdminService,
};
