const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const { User, Booking, Trainer, Plan, ActivityLog } = require('../models');

const SUPER_ADMIN_CREDENTIALS = [
  {
    name: 'Abhishek G (Super Admin)',
    email: 'abhigangamolla@gmail.com',
    password: 'Abhinani@4154',
    phone: '+91 98765 43210',
    role: 'superadmin',
    membershipStatus: 'vip',
    currentPlan: 'Super Admin Lifetime Access',
    status: 'active',
  },
  {
    name: 'Nani (Super Admin Alias)',
    email: 'nani@gmail.com',
    password: 'Abhinani@4154',
    phone: '+91 98765 43211',
    role: 'superadmin',
    membershipStatus: 'vip',
    currentPlan: 'Super Admin Lifetime Access',
    status: 'active',
  },
];

const INITIAL_TRAINERS = [
  {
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
    certifications: ['BWF Level 3 High Performance Coach', 'NIS Certified'],
  },
  {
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
    certifications: ['CSCS Certified Strength Specialist', 'NASM Master Trainer'],
  },
  {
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
    certifications: ['FINA Certified Swim Coach', 'Red Cross Water Safety Instructor'],
  },
  {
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
    certifications: ['UEFA B Coaching License', 'AFC Conditioning Instructor'],
  },
  {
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
    certifications: ['CrossFit L-2 Trainer', 'Functional Movement Systems (FMS)'],
  },
  {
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
    certifications: ['BCCI Level 2 Coach', 'ICC Performance Specialist'],
  },
];

const INITIAL_PLANS = [
  {
    name: 'Single Day All-Access Pass',
    tier: 'standard',
    price: 399,
    billingCycle: 'day',
    popular: false,
    features: [
      'Full Gym & Cardio Arena access for 1 Day',
      'Access to 1 Sport Court (60 min slot)',
      'Locker room & steam shower access',
      'Complimentary hydration drink',
    ],
    activeSubscribers: 142,
    status: 'active',
  },
  {
    name: 'Monthly Pro Athlete Membership',
    tier: 'pro',
    price: 2499,
    billingCycle: 'monthly',
    popular: true,
    features: [
      'Unlimited Gym, Crossfit & Cardio access',
      '4 Free Sport Court Bookings per month',
      '1 Complimentary 1-on-1 Fitness Assessment',
      '10% Discount on Personal Trainer Sessions',
      'Free Access to Weekend HIIT & Yoga Workshops',
    ],
    activeSubscribers: 384,
    status: 'active',
  },
  {
    name: 'Annual Elite Championship Pass',
    tier: 'elite',
    price: 22999,
    billingCycle: 'annual',
    popular: false,
    features: [
      '365 Days 24/7 VIP Multi-Arena Access',
      'Unlimited Badminton, Cricket Nets & Turf Booking Slots',
      '6 Dedicated Personal Coaching Sessions',
      'Free PAMS Athlete Gear Kit & Bag',
      'Complimentary Guest Passes (2/month)',
      'Dedicated Nutrition & Diet Consultation',
    ],
    activeSubscribers: 98,
    status: 'active',
  },
];

const INITIAL_BOOKINGS = [
  {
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
    notes: 'Requested extra Yonex shuttlecocks',
  },
  {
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
    notes: 'Focus on posture and deadlift technique',
  },
  {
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
    notes: 'Floodlit evening friendly match',
  },
  {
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
    notes: 'Endurance swim training',
  },
  {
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
    notes: 'Bowling machine setup requested',
  },
];

const seedSuperAdmin = async () => {
  try {
    console.log('--- Starting Super Admin & Initial System Seeding ---');

    // 1. Seed or Update Super Admins
    for (const adminData of SUPER_ADMIN_CREDENTIALS) {
      let user = await User.findOne({ email: adminData.email.toLowerCase() });
      if (!user) {
        user = new User(adminData);
        await user.save();
        console.log(`[SEED] Created Super Admin: ${adminData.email}`);
      } else {
        user.name = adminData.name;
        user.password = adminData.password;
        user.role = 'superadmin';
        user.status = 'active';
        user.membershipStatus = 'vip';
        await user.save();
        console.log(`[SEED] Updated existing Super Admin credentials: ${adminData.email}`);
      }
    }

    // 2. Seed Trainers if empty
    const trainerCount = await Trainer.countDocuments();
    if (trainerCount === 0) {
      await Trainer.insertMany(INITIAL_TRAINERS);
      console.log(`[SEED] Inserted ${INITIAL_TRAINERS.length} Elite Trainers.`);
    }

    // 3. Seed Membership Plans if empty
    const planCount = await Plan.countDocuments();
    if (planCount === 0) {
      await Plan.insertMany(INITIAL_PLANS);
      console.log(`[SEED] Inserted ${INITIAL_PLANS.length} Membership Plans.`);
    }

    // 4. Seed Bookings if empty
    const bookingCount = await Booking.countDocuments();
    if (bookingCount === 0) {
      await Booking.insertMany(INITIAL_BOOKINGS);
      console.log(`[SEED] Inserted ${INITIAL_BOOKINGS.length} sample active bookings.`);
    }

    // 5. Seed Activity Logs if empty
    const logCount = await ActivityLog.countDocuments();
    if (logCount === 0) {
      await ActivityLog.create([
        {
          action: 'Super Admin Initialized',
          category: 'auth',
          performedBy: 'System Auto-Seed',
          details: 'Super Admin account (abhigangamolla@gmail.com) seeded with full administrative authority.',
        },
        {
          action: 'Sports Arena & Court Rates Configured',
          category: 'system',
          performedBy: 'Abhishek G (Super Admin)',
          details: 'Standard pricing for BWF Synthetic Badminton, FIFA Turf, and Gym Floor synced.',
        },
      ]);
      console.log('[SEED] Inserted initial activity log records.');
    }

    console.log('--- Seeding Completed Successfully ---');
    return true;
  } catch (error) {
    console.error('Error seeding Super Admin:', error.message);
    return false;
  }
};

// If run directly via CLI: node seedSuperAdmin.js
if (require.main === module) {
  const connectDB = require('../config/db');
  connectDB().then(async () => {
    await seedSuperAdmin();
    mongoose.connection.close();
    process.exit(0);
  });
}

module.exports = seedSuperAdmin;
