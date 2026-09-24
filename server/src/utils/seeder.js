const User = require('../models/User');
const { ROLES, ACTIVITIES } = require('../constants/roles');

const autoSeedAdmin = async () => {
  try {
    // 1. Seed or verify Primary Super Admin (abhigangamolla@gmail.com)
    const masterEmail = 'abhigangamolla@gmail.com';
    let masterAdmin = await User.findOne({ email: masterEmail });
    if (!masterAdmin) {
      console.log('🌱 Seeding Master Super Admin (abhigangamolla@gmail.com)...');
      masterAdmin = new User({
        name: 'Abhishek G (Super Admin)',
        email: masterEmail,
        password: 'Abhinani@4154',
        phone: '+91 9876543210',
        role: 'superadmin',
        membershipStatus: 'vip',
        currentPlan: 'Super Admin Lifetime Access',
        status: 'active',
        activities: [ACTIVITIES.GYM, ACTIVITIES.YOGA, ACTIVITIES.ZUMBA, ACTIVITIES.BASKETBALL, ACTIVITIES.BADMINTON, ACTIVITIES.SWIMMING],
        branchId: 'all_branches',
      });
      await masterAdmin.save();
      console.log('👑 Master Super Admin (abhigangamolla@gmail.com) seeded successfully!');
    } else {
      masterAdmin.role = 'superadmin';
      masterAdmin.password = 'Abhinani@4154';
      masterAdmin.status = 'active';
      masterAdmin.membershipStatus = 'vip';
      await masterAdmin.save();
      console.log('👑 Master Super Admin (abhigangamolla@gmail.com) verified with password Abhinani@4154.');
    }

    // 2. Seed abhinani@gmail.com Super Admin
    const superAdminEmail = 'abhinani@gmail.com';
    let existingSuperAdmin = await User.findOne({ email: superAdminEmail });
    if (!existingSuperAdmin) {
      console.log('🌱 Seeding Super Admin User (abhinani@gmail.com)...');
      const superAdmin = new User({
        name: 'Super Admin Abhishek',
        email: superAdminEmail,
        password: 'Abhinani@4154',
        phone: '+91 9876543210',
        role: 'superadmin',
        activities: [ACTIVITIES.GYM, ACTIVITIES.YOGA, ACTIVITIES.ZUMBA, ACTIVITIES.BASKETBALL, ACTIVITIES.BADMINTON, ACTIVITIES.SWIMMING],
        branchId: 'all_branches',
      });
      await superAdmin.save();
      console.log('👑 Super Admin user (abhinani@gmail.com) seeded in database!');
    } else {
      existingSuperAdmin.role = 'superadmin';
      existingSuperAdmin.password = 'Abhinani@4154';
      await existingSuperAdmin.save();
      console.log('👑 Super Admin user (abhinani@gmail.com) verified.');
    }

    // 3. Seed Dedicated Gym Admin (gymadmin@titangym.com)
    const gymAdminEmail = 'gymadmin@titangym.com';
    let existingGymAdmin = await User.findOne({ email: gymAdminEmail });
    if (!existingGymAdmin) {
      console.log('🌱 Seeding dedicated Gym Admin (gymadmin@titangym.com)...');
      const gymAdmin = new User({
        name: 'Gym Admin Vikram',
        email: gymAdminEmail,
        password: 'Abhinani@4154',
        phone: '+91 9876543219',
        role: 'admin',
        activities: [ACTIVITIES.GYM],
        branchId: 'main_branch',
      });
      await gymAdmin.save();
      console.log('🏢 Gym Admin user (gymadmin@titangym.com) seeded in database!');
    } else {
      existingGymAdmin.role = 'admin';
      existingGymAdmin.password = 'Abhinani@4154';
      await existingGymAdmin.save();
      console.log('🏢 Gym Admin user (gymadmin@titangym.com) verified.');
    }

    // 4. Seed Master Coach Jayanth
    const trainerEmail = 'jayanth@titangym.com';
    let existingTrainer = await User.findOne({ email: trainerEmail });
    if (!existingTrainer) {
      const coach = new User({
        name: 'Coach Jayanth',
        email: trainerEmail,
        password: 'Abhinani@4154',
        phone: '+91 9876543211',
        role: 'trainer',
        activities: [ACTIVITIES.GYM],
        branchId: 'main_branch',
        shift: '06:00 AM - 02:00 PM',
        specialization: 'Master IFBB Pro Strength Coach',
        assignedRoom: 'Main Olympic Arena',
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        experience: '8+ Years Elite Coaching',
        bio: 'Certified strength, biomechanics and performance specialist.',
        rating: '5.0',
      });
      await coach.save();
      console.log('💪 Master Coach Jayanth seeded in database!');
    } else {
      existingTrainer.role = 'trainer';
      existingTrainer.password = 'Abhinani@4154';
      await existingTrainer.save();
    }

    // 5. Seed Front Desk Receptionist
    const receptionEmail = 'receptionist@titangym.com';
    let existingReceptionist = await User.findOne({ email: receptionEmail });
    if (!existingReceptionist) {
      const rec = new User({
        name: 'Priya Sharma',
        email: receptionEmail,
        password: 'Abhinani@4154',
        phone: '+91 9876543212',
        role: 'receptionist',
        activities: [ACTIVITIES.GYM],
        branchId: 'main_branch',
        shift: 'Morning (06:00 AM - 02:00 PM)',
        assignedRoom: 'Gate Terminal Alpha-1',
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      });
      await rec.save();
      console.log('🛎️ Front Desk Receptionist seeded in database!');
    } else {
      existingReceptionist.role = 'receptionist';
      existingReceptionist.password = 'Abhinani@4154';
      await existingReceptionist.save();
    }

  } catch (err) {
    console.error('⚠️ Auto-seed admin error:', err.message);
  }
};

module.exports = {
  autoSeedAdmin,
};
