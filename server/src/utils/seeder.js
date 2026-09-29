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

    // 6. Seed Live Registered Customers / Athletes (saikiran, rahul, alex mercer)
    const trainerUser = await User.findOne({ role: { $in: ['trainer', 'TRAINER'] } });
    const trainerId = trainerUser ? trainerUser._id : null;
    const trainerName = trainerUser ? trainerUser.name : 'Master Coach';

    const INITIAL_CUSTOMERS_SEED = [
      {
        name: 'saikiran',
        email: 'saikiran@gmail.com',
        phone: '+91 98765 43210',
        password: 'Abhinani@4154',
        role: 'customer',
        membershipPlan: 'ELITE VIP ATHLETE STATUS',
        currentPlan: 'ELITE VIP ATHLETE STATUS',
        membershipDuration: 'Quarterly',
        membershipStartDate: '2026-08-01',
        membershipExpiry: '2026-11-01',
        membershipStatus: 'Active',
        status: 'active',
        amountPaid: 6999,
        paymentMethod: 'UPI / GPay',
        assignedTrainer: trainerId,
        assignedTrainerName: trainerName,
        height: '178 cm',
        weight: '76 kg',
        bodyFat: '14.2%',
        bloodGroup: 'O+',
        workoutPlan: {
          split: 'Push-Pull-Legs (Hypertrophy)',
          frequency: '5 Days / Week',
          intensity: 'High Intensity RPE 8-9',
          cardioProtocol: '20 Mins Incline Treadmill Post-Lift',
          customNotes: 'Focus on explosive concentric cadence and 3s eccentric squats.',
          updatedAt: '28 Aug 2026',
        },
        dietPlan: {
          dailyCalories: '2,800 kcal',
          protein: '180g (2.2g/kg)',
          carbs: '320g',
          fats: '65g',
          waterIntake: '4.0 Liters Daily',
          mealProtocol: '4 Meals + 1 Pre-Workout Meal + 1 Post-Workout Whey Shake',
          supplements: ['Hydrolyzed Whey Isolate', 'Creatine Creapure 5g', 'BCAA Electrolytes', 'Multivitamin + Omega 3'],
          updatedAt: '28 Aug 2026',
        },
        trainerNotes: [
          {
            note: 'Great form progression on compound squats. Recommend moving working sets up by 5kg next week.',
            date: '28 Aug 2026',
            author: trainerName,
          },
        ],
        progress: {
          currentWeight: '76 kg',
          targetWeight: '80 kg Lean Mass',
          bodyFat: '14.2%',
          benchPressPR: '110 kg',
          squatPR: '150 kg',
          deadliftPR: '190 kg',
          weeklyAttendanceScore: '95%',
          lastAuditDate: '28 Aug 2026',
        },
      },
      {
        name: 'rahul',
        email: 'rahul@gmail.com',
        phone: '+91 98765 43211',
        password: 'Abhinani@4154',
        role: 'customer',
        membershipPlan: 'PRO MEMBERSHIP',
        currentPlan: 'PRO MEMBERSHIP',
        membershipDuration: 'Monthly',
        membershipStartDate: '2026-09-01',
        membershipExpiry: '2026-10-01',
        membershipStatus: 'Active',
        status: 'active',
        amountPaid: 2499,
        paymentMethod: 'UPI / GPay',
        assignedTrainer: trainerId,
        assignedTrainerName: trainerName,
        height: '175 cm',
        weight: '72 kg',
        bodyFat: '15.8%',
        bloodGroup: 'B+',
        workoutPlan: {
          split: 'Upper / Lower Power & Conditioning',
          frequency: '4 Days / Week',
          intensity: 'Moderate-High RPE 7-8',
          cardioProtocol: '15 Mins Rowing Machine HIIT',
          customNotes: 'Focus on overhead press lockout and core bracing.',
          updatedAt: '01 Sep 2026',
        },
        dietPlan: {
          dailyCalories: '2,500 kcal',
          protein: '160g',
          carbs: '280g',
          fats: '60g',
          waterIntake: '3.5 Liters Daily',
          mealProtocol: '3 Balanced Meals + 1 High Protein Snack',
          supplements: ['Whey Protein Concentrate', 'Omega 3 Fish Oil', 'Creatine 5g'],
          updatedAt: '01 Sep 2026',
        },
        trainerNotes: [
          {
            note: 'Consistent attendance on morning workouts. Shoulder mobility drills completed.',
            date: '02 Sep 2026',
            author: trainerName,
          },
        ],
        progress: {
          currentWeight: '72 kg',
          targetWeight: '75 kg Athletic Build',
          bodyFat: '15.8%',
          benchPressPR: '95 kg',
          squatPR: '130 kg',
          deadliftPR: '160 kg',
          weeklyAttendanceScore: '90%',
          lastAuditDate: '01 Sep 2026',
        },
      },
      {
        name: 'Alex Mercer',
        email: 'customer@titangym.com',
        phone: '+91 98765 43214',
        password: 'Abhinani@4154',
        role: 'customer',
        membershipPlan: 'PRO ATHLETE MEMBERSHIP',
        currentPlan: 'PRO ATHLETE MEMBERSHIP',
        membershipDuration: 'Monthly',
        membershipStartDate: '2026-08-15',
        membershipExpiry: '2026-12-15',
        membershipStatus: 'Active',
        status: 'active',
        amountPaid: 2499,
        paymentMethod: 'Credit Card',
        assignedTrainer: trainerId,
        assignedTrainerName: trainerName,
        height: '182 cm',
        weight: '82 kg',
        bodyFat: '12.5%',
        bloodGroup: 'A+',
        workoutPlan: {
          split: 'Push-Pull-Legs (Hypertrophy)',
          frequency: '5 Days / Week',
          intensity: 'High Intensity RPE 8-9',
          cardioProtocol: '20 Mins Incline Treadmill Post-Lift',
          customNotes: 'Emphasize progressive overload on incline dumbbell press.',
          updatedAt: '15 Aug 2026',
        },
        dietPlan: {
          dailyCalories: '3,000 kcal',
          protein: '190g',
          carbs: '350g',
          fats: '70g',
          waterIntake: '4.5 Liters Daily',
          mealProtocol: '4 Solid Meals + Whey Protein Shake',
          supplements: ['Whey Isolate', 'Creatine', 'Electrolytes'],
          updatedAt: '15 Aug 2026',
        },
        trainerNotes: [
          {
            note: 'Bench press PR achieved at 120kg. Excellent neuromuscular recovery.',
            date: '10 Sep 2026',
            author: trainerName,
          },
        ],
        progress: {
          currentWeight: '82 kg',
          targetWeight: '85 kg Lean Muscle',
          bodyFat: '12.5%',
          benchPressPR: '120 kg',
          squatPR: '160 kg',
          deadliftPR: '200 kg',
          weeklyAttendanceScore: '98%',
          lastAuditDate: '15 Aug 2026',
        },
      },
    ];

    for (const custData of INITIAL_CUSTOMERS_SEED) {
      let cust = await User.findOne({ email: custData.email.toLowerCase() });
      if (!cust) {
        cust = new User(custData);
        await cust.save();
        console.log(`🏃 Live Customer seeded in database: ${custData.name} (${custData.email})`);
      } else {
        cust.role = 'customer';
        cust.membershipPlan = custData.membershipPlan;
        cust.membershipStatus = custData.membershipStatus;
        cust.membershipDuration = custData.membershipDuration;
        cust.membershipStartDate = custData.membershipStartDate;
        cust.membershipExpiry = custData.membershipExpiry;
        cust.amountPaid = custData.amountPaid;
        cust.workoutPlan = custData.workoutPlan;
        cust.dietPlan = custData.dietPlan;
        cust.trainerNotes = custData.trainerNotes;
        cust.progress = custData.progress;
        if (trainerId && !cust.assignedTrainer) {
          cust.assignedTrainer = trainerId;
          cust.assignedTrainerName = trainerName;
        }
        cust.password = 'Abhinani@4154';
        await cust.save();
        console.log(`🏃 Live Customer verified: ${custData.name} (${custData.email})`);
      }
    }

  } catch (err) {
    console.error('⚠️ Auto-seed admin error:', err.message);
  }
};

module.exports = {
  autoSeedAdmin,
};
