const User = require('../models/User');
const { ACTIVITIES } = require('../constants/roles');

const autoSeedAdmin = async () => {
  try {
    const masterEmail = 'abhigangamolla@gmail.com';

    // 1. Purge all users from the database EXCEPT Master Super Admin
    const deleteResult = await User.deleteMany({ email: { $ne: masterEmail } });
    if (deleteResult.deletedCount > 0) {
      console.log(`🧹 Cleaned database: Removed ${deleteResult.deletedCount} non-master user(s).`);
    }

    // 2. Ensure Master Super Admin exists and credentials are up to date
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
      masterAdmin.name = 'Abhishek G (Super Admin)';
      masterAdmin.role = 'superadmin';
      masterAdmin.password = 'Abhinani@4154';
      masterAdmin.status = 'active';
      masterAdmin.membershipStatus = 'vip';
      masterAdmin.currentPlan = 'Super Admin Lifetime Access';
      masterAdmin.phone = '+91 98765 43210';
      await masterAdmin.save();
      console.log('👑 Master Super Admin (abhigangamolla@gmail.com) verified with password Abhinani@4154.');
    }

    console.log('🔒 Database User Roster: ONLY Master Super Admin is active.');
  } catch (err) {
    console.error('⚠️ Auto-seed admin error:', err.message);
  }
};

module.exports = {
  autoSeedAdmin,
};
