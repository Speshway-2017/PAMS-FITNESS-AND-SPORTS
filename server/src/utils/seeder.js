const User = require('../models/User');
const { ACTIVITIES } = require('../constants/roles');

const autoSeedAdmin = async () => {
  try {
    const masterEmail = 'abhigangamolla@gmail.com';

    // 1. Ensure Master Super Admin exists and credentials are up to date
    let masterAdmin = await User.findOne({ email: masterEmail });
    if (!masterAdmin) {
      console.log('🌱 Seeding Master Super Admin (abhigangamolla@gmail.com)...');
      masterAdmin = new User({
        name: 'Abhishek G (Super Admin)',
        email: masterEmail,
        password: 'Abhinani@4154',
        phone: '+91 98765 43210',
        role: 'superadmin',
        membershipStatus: 'vip',
        currentPlan: 'Super Admin Lifetime Access',
        status: 'active',
        activities: [
          ACTIVITIES.GYM,
          ACTIVITIES.YOGA,
          ACTIVITIES.ZUMBA,
          ACTIVITIES.BASKETBALL,
          ACTIVITIES.BADMINTON,
          ACTIVITIES.SWIMMING,
        ],
        branchId: 'all_branches',
        adminDomain: 'all',
      });
      await masterAdmin.save();
      console.log('👑 Master Super Admin (abhigangamolla@gmail.com) seeded successfully!');
    } else {
      let isModified = false;
      if (masterAdmin.role !== 'superadmin') {
        masterAdmin.role = 'superadmin';
        isModified = true;
      }
      if (masterAdmin.status !== 'active') {
        masterAdmin.status = 'active';
        isModified = true;
      }
      const isMatch = await masterAdmin.matchPassword('Abhinani@4154');
      if (!isMatch) {
        masterAdmin.password = 'Abhinani@4154';
        isModified = true;
      }
      if (isModified) {
        await masterAdmin.save();
        console.log('👑 Master Super Admin (abhigangamolla@gmail.com) verified with password Abhinani@4154.');
      }
    }
  } catch (err) {
    console.error('⚠️ Auto-seed admin error:', err.message);
  }
};

module.exports = {
  autoSeedAdmin,
};
