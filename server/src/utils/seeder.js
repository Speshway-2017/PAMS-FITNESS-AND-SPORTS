const User = require('../models/User');
const { ACTIVITIES } = require('../constants/roles');

const DEFAULT_ACCOUNTS = [
  {
    name: 'Abhishek G (Super Admin)',
    email: 'abhigangamolla@gmail.com',
    password: process.env.INITIAL_ADMIN_PASSWORD || 'Abhinani@4154',
    phone: '+91 98765 43210',
    role: 'superadmin',
    membershipStatus: 'vip',
    currentPlan: 'Super Admin Lifetime Access',
    status: 'active',
    adminDomain: 'all',
    assignedService: 'all',
    activities: [ACTIVITIES.GYM, ACTIVITIES.BADMINTON, ACTIVITIES.SWIMMING],
  },
  {
    name: 'Sports Operations Admin',
    email: 'sportsadmin@pams.in',
    password: 'Admin@123',
    phone: '8247065991',
    role: 'admin',
    membershipStatus: 'vip',
    currentPlan: 'Sports Arena Director Pass',
    status: 'active',
    adminDomain: 'sports',
    assignedService: 'sports',
    activities: [ACTIVITIES.BADMINTON, ACTIVITIES.BASKETBALL],
  },
  {
    name: 'Fitness Center Admin',
    email: 'gymadmin@titangym.com',
    password: 'Admin@123',
    phone: '+91 98765 43211',
    role: 'admin',
    membershipStatus: 'vip',
    currentPlan: 'Fitness Facility Director Pass',
    status: 'active',
    adminDomain: 'fitness',
    assignedService: 'gym',
    activities: [ACTIVITIES.GYM, ACTIVITIES.YOGA],
  },
  {
    name: 'Front Desk Receptionist',
    email: 'receptionist@titangym.com',
    password: 'Admin@123',
    phone: '+91 98765 43212',
    role: 'receptionist',
    membershipStatus: 'active',
    currentPlan: 'Staff Pass',
    status: 'active',
    adminDomain: 'all',
    assignedService: 'all',
    activities: [ACTIVITIES.GYM],
  },
  {
    name: 'Preethi (Receptionist)',
    email: 'preethi@gmail.com',
    password: '1234567',
    phone: '9876543214',
    role: 'receptionist',
    membershipStatus: 'active',
    currentPlan: 'Staff Pass',
    status: 'active',
    adminDomain: 'sports',
    assignedService: 'sports',
    activities: [ACTIVITIES.BADMINTON],
  },
  {
    name: 'Abhissid Receptionist',
    email: 'abhissid4@gmail.com',
    password: 'Admin@123',
    phone: '8106757434',
    role: 'receptionist',
    membershipStatus: 'active',
    currentPlan: 'Staff Pass',
    status: 'active',
    adminDomain: 'all',
    assignedService: 'all',
    activities: [ACTIVITIES.GYM],
  },
  {
    name: 'Priya Nair (Receptionist)',
    email: 'priya.nair@pams.in',
    password: 'Admin@123',
    phone: '9876543215',
    role: 'receptionist',
    membershipStatus: 'active',
    currentPlan: 'Staff Pass',
    status: 'active',
    adminDomain: 'sports',
    assignedService: 'sports',
    activities: [ACTIVITIES.BADMINTON],
  },
  {
    name: 'Vikram Rajput (Head Coach)',
    email: 'trainer@titangym.com',
    password: 'PamsCoach@123',
    phone: '+91 98765 43213',
    role: 'trainer',
    membershipStatus: 'active',
    currentPlan: 'Staff Pass',
    status: 'active',
    adminDomain: 'all',
    assignedService: 'all',
    activities: [ACTIVITIES.BADMINTON, ACTIVITIES.GYM],
  },
  {
    name: 'Gym Head Trainer',
    email: 'gymtrainer@titangym.com',
    password: 'PamsCoach@123',
    phone: '+91 98765 43216',
    role: 'trainer',
    membershipStatus: 'active',
    currentPlan: 'Staff Pass',
    status: 'active',
    adminDomain: 'fitness',
    assignedService: 'gym',
    specialization: 'Strength & Conditioning',
    activities: [ACTIVITIES.GYM],
  },
  {
    name: 'Sports Head Coach',
    email: 'sportstrainer@pams.in',
    password: 'PamsCoach@123',
    phone: '+91 98765 43217',
    role: 'trainer',
    membershipStatus: 'active',
    currentPlan: 'Staff Pass',
    status: 'active',
    adminDomain: 'sports',
    assignedService: 'sports',
    specialization: 'Badminton & Athletics',
    assignedSports: ['Badminton'],
    activities: [ACTIVITIES.BADMINTON],
  },
];

const autoSeedAdmin = async () => {
  try {
    for (const acc of DEFAULT_ACCOUNTS) {
      const email = acc.email.toLowerCase().trim();
      let user = await User.findOne({ email }).select('+password');
      if (!user) {
        console.log(`🌱 Seeding default account (${email} - ${acc.role})...`);
        user = new User({
          ...acc,
          email,
          branchId: 'main_branch',
        });
        await user.save();
        console.log(`✓ Seeded ${acc.role} account (${email}) successfully!`);
      } else {
        // Guarantee Preethi's password remains her chosen '1234567'
        if (email === 'preethi@gmail.com') {
          const isCurrentMatch = await user.matchPassword('1234567');
          if (!isCurrentMatch) {
            user.password = '1234567';
            await user.save();
          }
        }
        // Never overwrite other users' passwords if they have updated them
        let isModified = false;
        if (user.status !== 'active') {
          user.status = 'active';
          isModified = true;
        }
        if (acc.assignedService && user.assignedService !== acc.assignedService) {
          user.assignedService = acc.assignedService;
          user.adminDomain = acc.adminDomain;
          isModified = true;
        }
        if (isModified) {
          await user.save();
        }
      }
    }
  } catch (err) {
    console.error('⚠️ Auto-seed admin notice:', err.message);
  }
};

module.exports = {
  autoSeedAdmin,
};
