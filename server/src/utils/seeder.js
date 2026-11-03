const User = require('../models/User');
const { ACTIVITIES } = require('../constants/roles');

const autoSeedAdmin = async () => {
  try {
    const masterEmail = process.env.INITIAL_ADMIN_EMAIL || 'abhigangamolla@gmail.com';
    const defaultPassword = process.env.INITIAL_ADMIN_PASSWORD || 'Abhinani@4154';

    // 1. Ensure Master Super Admin exists
    let masterAdmin = await User.findOne({ email: masterEmail });
    if (!masterAdmin) {
      console.log(`🌱 Seeding initial Master Super Admin (${masterEmail})...`);
      masterAdmin = new User({
        name: 'Abhishek G (Super Admin)',
        email: masterEmail,
        password: defaultPassword,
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
      console.log(`👑 Master Super Admin (${masterEmail}) seeded successfully!`);
    } else {
      // Never overwrite the user's password if they have updated it
      let isModified = false;
      if (masterAdmin.role !== 'superadmin') {
        masterAdmin.role = 'superadmin';
        isModified = true;
      }
      if (masterAdmin.status !== 'active') {
        masterAdmin.status = 'active';
        isModified = true;
      }
      if (isModified) {
        await masterAdmin.save();
        console.log(`👑 Master Super Admin (${masterEmail}) status verified.`);
      }
    }
  } catch (err) {
    console.error('⚠️ Auto-seed admin notice:', err.message);
  }
};

module.exports = {
  autoSeedAdmin,
};
