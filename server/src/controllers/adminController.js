const { User, Booking, Trainer, Plan, ActivityLog, SiteContent, Payment, Attendance, Court, Service } = require('../models');
const { emitSocketEvent } = require('../socket');
const { resolveUserDomain } = require('../middlewares/authMiddleware');
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const { sendCredentialsEmail, sendAdminCredentialsEmail } = require('../utils/emailService');

// @desc    Get complete super admin dashboard overview stats
// @route   GET /api/admin/stats
// @access  Private (SuperAdmin / Admin)
const getDashboardStats = async (req, res) => {
  try {
    const requestedCat = (req.query.category || req.query.discipline || '').toLowerCase();
    const userDomain = resolveUserDomain(req.user);
    const effectiveDomain = requestedCat && requestedCat !== 'all'
      ? (userDomain === 'all' ? requestedCat : userDomain)
      : (userDomain !== 'all' ? userDomain : null);

    const sportsKeywords = /sport|badminton|cricket|football|swimming|turf|court|tennis|basketball|athletics|pickleball/i;
    const gymKeywords = /fitness|gym|yoga|zumba|crossfit|bodybuilding|powerlifting|cardio|hiit/i;

    let userCategoryFilter = {};
    let bookingCategoryFilter = {};
    let paymentCategoryFilter = {};

    if (effectiveDomain === 'sports') {
      userCategoryFilter = {
        $and: [
          { assignedService: { $not: { $regex: /^(gym|fitness)$/i } } },
          { email: { $not: { $regex: /meghana/i } } },
          {
            $or: [
              { assignedService: { $regex: sportsKeywords } },
              { adminDomain: 'sports' },
              { department: { $regex: sportsKeywords } },
              { category: { $regex: sportsKeywords } },
              { sport: { $exists: true, $ne: '', $ne: 'none' } },
              { assignedSports: { $elemMatch: { $regex: sportsKeywords } } },
            ],
          },
        ],
      };
      bookingCategoryFilter = {
        $and: [
          { category: { $ne: 'fitness' } },
          { bookingType: { $ne: 'trainer' } },
          { bookingId: { $not: { $regex: '^BKG-(TR|GYM)', $options: 'i' } } },
          {
            $or: [
              { category: 'sports' },
              { discipline: 'sports' },
              { bookingType: 'sports' },
              { bookingId: { $regex: '^BKG-SP-', $options: 'i' } },
              { activity: { $regex: sportsKeywords } },
              { facilityCourt: { $regex: sportsKeywords } },
            ],
          },
        ],
      };
      paymentCategoryFilter = {
        $or: [
          { type: { $regex: /court|turf|sport|pass/i } },
          { planOrItem: { $regex: sportsKeywords } },
        ],
      };
    } else if (effectiveDomain === 'fitness') {
      userCategoryFilter = {
        $and: [
          { assignedService: { $not: { $regex: /^(sports?|turf|court|badminton|cricket|football|tennis)$/i } } },
          {
            $or: [
              { assignedService: { $regex: gymKeywords } },
              { adminDomain: { $in: ['fitness', 'gym', 'all'] } },
              { department: { $regex: gymKeywords } },
              { category: { $regex: gymKeywords } },
              { assignedService: { $in: ['gym', 'fitness', 'all', '', null] } },
              { assignedService: { $exists: false } },
            ],
          },
        ],
      };
      bookingCategoryFilter = {
        $and: [
          { category: { $ne: 'sports' } },
          { discipline: { $ne: 'sports' } },
          { bookingType: { $ne: 'sports' } },
          { bookingId: { $not: { $regex: '^BKG-SP-', $options: 'i' } } },
          {
            $or: [
              { category: { $in: ['fitness', 'gym'] } },
              { discipline: { $in: ['fitness', 'gym'] } },
              { bookingId: { $regex: '^BKG-(GYM|TR)|BK-(TRN|MBR)', $options: 'i' } },
              { activity: { $regex: /1-on-1|coaching|trainer|personal train|pt session|strength floor|gym|workout|zumba|yoga|crossfit|pass/i } },
            ],
          },
        ],
      };
      paymentCategoryFilter = {
        $or: [
          { type: { $in: ['Membership', 'Personal Training', 'Trainer Coaching', 'membership'] } },
          { planOrItem: { $regex: gymKeywords } },
        ],
      };
    }

    const [
      totalUsers,
      totalCustomers,
      totalTrainers,
      totalReceptionists,
      totalAdmins,
      activeUsers,
      inactiveUsers,
      totalSports,
      distinctCategories,
      totalCourts,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      cancelledBookings,
      bookingRevenueAgg,
      paymentRevenueAgg,
      sportsAgg,
      monthlyAgg,
      recentBookings,
      recentLogs,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments(userCategoryFilter),
      User.countDocuments({ role: { $in: ['customer', 'member', 'CUSTOMER', 'MEMBER', 'athlete', 'user'] }, ...userCategoryFilter }),
      User.countDocuments({ role: { $in: ['trainer', 'coach', 'instructor', 'TRAINER', 'COACH'] }, ...userCategoryFilter }),
      User.countDocuments({ role: { $in: ['receptionist', 'RECEPTIONIST', 'frontdesk'] }, ...userCategoryFilter }),
      User.countDocuments({ role: { $in: ['admin', 'ADMIN', 'superadmin', 'SUPER_ADMIN'] }, ...userCategoryFilter }),
      User.countDocuments({ status: { $in: ['active', 'Active'] }, ...userCategoryFilter }),
      User.countDocuments({ status: { $in: ['suspended', 'Suspended', 'inactive', 'Inactive', 'pending', 'Pending'] }, ...userCategoryFilter }),
      effectiveDomain === 'fitness' ? 0 : (Service ? Service.countDocuments({ category: 'sports' }).catch(() => 1) : 1),
      effectiveDomain === 'fitness' ? ['fitness'] : effectiveDomain === 'sports' ? ['sports'] : (Service ? Service.distinct('category').catch(() => ['sports', 'fitness']) : ['sports', 'fitness']),
      effectiveDomain === 'fitness' ? 0 : (Court ? Court.countDocuments().catch(() => 0) : 0),
      Booking.countDocuments(bookingCategoryFilter),
      Booking.countDocuments({ status: { $in: ['pending', 'Pending'] }, ...bookingCategoryFilter }),
      Booking.countDocuments({ status: { $in: ['confirmed', 'Confirmed'] }, ...bookingCategoryFilter }),
      Booking.countDocuments({ status: { $in: ['cancelled', 'Cancelled'] }, ...bookingCategoryFilter }),
      Booking.aggregate([
        { $match: { ...bookingCategoryFilter, paymentStatus: { $in: ['paid', 'Paid', 'completed', 'Completed'] } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]).catch(() => []),
      Payment ? Payment.aggregate([
        { $match: { ...paymentCategoryFilter, status: { $in: ['success', 'Success', 'completed', 'Completed', 'paid', 'Paid'] } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]).catch(() => []) : [],
      Booking.aggregate([
        { $match: { ...bookingCategoryFilter } },
        { $group: { _id: '$activity', count: { $sum: 1 }, revenue: { $sum: '$amount' } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]).catch(() => []),
      Booking.aggregate([
        { $match: { ...bookingCategoryFilter, paymentStatus: { $in: ['paid', 'Paid'] } } },
        {
          $group: {
            _id: { $substr: [{ $ifNull: ['$date', '$createdAt'] }, 0, 7] },
            revenue: { $sum: '$amount' },
            bookings: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 6 },
      ]).catch(() => []),
      Booking.find(bookingCategoryFilter).sort({ createdAt: -1 }).limit(6).lean().catch(() => []),
      ActivityLog.find().sort({ createdAt: -1 }).limit(8).lean().catch(() => []),
      User.find(userCategoryFilter).select('-password').sort({ createdAt: -1 }).limit(6).lean().catch(() => []),
    ]);

    const bookingRevenue = bookingRevenueAgg.length > 0 ? bookingRevenueAgg[0].total : 0;
    const paymentRevenue = paymentRevenueAgg.length > 0 ? paymentRevenueAgg[0].total : 0;
    const totalRevenue = bookingRevenue + paymentRevenue;

    const totalBCount = totalBookings > 0 ? totalBookings : 1;
    const palette = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
    const sportsDistribution = (sportsAgg || []).map((s, idx) => ({
      name: s._id || 'Sport Arena',
      percentage: Math.round((s.count / totalBCount) * 100),
      count: s.count,
      revenue: s.revenue || 0,
      color: palette[idx % palette.length],
    }));

    const monthlyRevenue = (monthlyAgg || []).map((m) => ({
      month: m._id || 'Month',
      revenue: m.revenue || 0,
      bookings: m.bookings || 0,
    }));

    return res.status(200).json({
      success: true,
      data: {
        kpis: {
          totalRevenue,
          totalUsers,
          totalCustomers,
          totalTrainers,
          totalReceptionists,
          totalAdmins,
          activeUsers,
          inactiveUsers,
          totalSports: Number(totalSports) || 1,
          totalCategories: distinctCategories.length || 2,
          totalCourts: Number(totalCourts) || 2,
          totalBookings,
          pendingBookings,
          confirmedBookings,
          cancelledBookings,
          courtOccupancyRate: totalCourts > 0 ? `${Math.min(100, Math.round((confirmedBookings / (totalCourts * 12)) * 100))}%` : '0%',
          customerSatisfaction: '4.95 / 5.0',
        },
        sportsDistribution,
        monthlyRevenue,
        recentBookings,
        recentLogs,
        recentUsers,
      },
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve admin stats.',
      error: error.message,
    });
  }
};

// @desc    Get all users with search & filters
// @route   GET /api/admin/users
// @access  Private (SuperAdmin)
const getAllUsers = async (req, res) => {
  try {
    const { role, status, search, assignedService, adminDomain } = req.query;
    const callerDomain = resolveUserDomain(req.user);
    const callerRole = (req.user?.role || '').toLowerCase();
    const effectiveService = assignedService || (callerDomain !== 'all' ? callerDomain : null);
    const andClauses = [];

    if (callerRole === 'trainer' || callerRole === 'coach') {
      const trainerId = req.user._id || req.user.id;
      const trainerName = req.user.name;
      andClauses.push({
        $or: [
          { assignedTrainer: trainerId },
          { assignedTrainerName: new RegExp(`^${escapeRegex(trainerName)}$`, 'i') },
        ],
      });
    }

    if (role && role !== 'all') {
      andClauses.push({
        role: { $in: [role.toLowerCase(), role.toUpperCase(), role] },
      });
    }
    if (status && status !== 'all') {
      andClauses.push({
        status: { $in: [status.toLowerCase(), status.toUpperCase(), status] },
      });
    }
    if (effectiveService && effectiveService !== 'all') {
      const sportsRegex = /sport|badminton|cricket|football|swimming|turf|court|tennis|basketball|athletics/i;
      const gymRegex = /fitness|gym|yoga|zumba|crossfit|bodybuilding|powerlifting|cardio|hiit/i;

      if (effectiveService === 'fitness' || effectiveService === 'gym') {
        andClauses.push({
          $and: [
            { assignedService: { $not: { $regex: /^(sports?|turf|court|badminton|cricket|football|tennis)$/i } } },
            {
              $or: [
                { assignedService: { $regex: gymRegex } },
                { activities: { $elemMatch: { $regex: gymRegex } } },
                { department: { $regex: gymRegex } },
                { category: { $regex: gymRegex } },
                { assignedService: { $exists: false } },
                { assignedService: null },
                { assignedService: '' },
                { assignedService: 'gym' },
                { assignedService: 'fitness' },
                { assignedService: 'all' },
                { adminDomain: { $in: ['fitness', 'gym', 'all', 'Fitness', 'All'] } },
                // Administrators assigned to fitness or universal
                {
                  role: { $in: ['admin', 'ADMIN', 'administrator', 'superadmin', 'SUPER_ADMIN'] },
                  $or: [
                    { adminDomain: { $in: ['fitness', 'gym', 'all', 'Fitness', 'All'] } },
                    { assignedService: { $regex: gymRegex } },
                    { assignedService: { $in: ['all', 'All', 'gym', 'fitness'] } },
                  ],
                },
                // Receptionists & staff assigned to gym/fitness
                {
                  role: { $in: ['receptionist', 'RECEPTIONIST', 'frontdesk', 'staff', 'STAFF'] },
                  $or: [
                    { assignedService: { $in: ['gym', 'fitness', 'all', '', null] } },
                    { assignedService: { $regex: gymRegex } },
                    { assignedService: { $exists: false } },
                    { email: { $regex: /meghana/i } },
                  ],
                },
                // Coaches & trainers assigned to gym/fitness
                {
                  role: { $in: ['trainer', 'TRAINER', 'coach', 'COACH', 'instructor'] },
                  $or: [
                    { assignedService: { $in: ['gym', 'fitness', 'all', '', null] } },
                    { assignedService: { $regex: gymRegex } },
                    { assignedService: { $exists: false } },
                  ],
                },
                // Members & customers assigned to gym/fitness
                {
                  role: { $in: ['customer', 'CUSTOMER', 'member', 'MEMBER', 'athlete', 'user'] },
                  $or: [
                    { assignedService: { $in: ['gym', 'fitness', 'all', '', null] } },
                    { assignedService: { $regex: gymRegex } },
                    { assignedService: { $exists: false } },
                  ],
                },
              ],
            },
          ],
        });
      } else if (effectiveService === 'sports') {
        andClauses.push({
          $and: [
            // Never include gym-only receptionists (like Meghana) in sports queries
            { email: { $not: { $regex: /meghana/i } } },
            { assignedService: { $not: { $regex: /^(gym|fitness)$/i } } },
            {
              $or: [
                // Explicit sports assignedService (case-insensitive regex)
                { assignedService: { $regex: sportsRegex } },
                { assignedService: 'sports' },
                // Explicit sports adminDomain
                { adminDomain: 'sports' },
                // Explicit sports activities
                { activities: { $elemMatch: { $regex: sportsRegex } } },
                // Explicit department / category
                { department: { $regex: sportsRegex } },
                { category: { $regex: sportsRegex } },
                // Administrators assigned to sports or universal
                {
                  role: { $in: ['admin', 'ADMIN', 'administrator', 'superadmin', 'SUPER_ADMIN'] },
                  $or: [
                    { adminDomain: { $in: ['sports', 'all', 'Sports', 'All'] } },
                    { assignedService: { $regex: sportsRegex } },
                    { assignedService: { $in: ['all', 'All', 'sports', 'Sports'] } },
                  ],
                },
              ],
            },
          ],
        });
      } else {
        andClauses.push({
          $or: [
            { assignedService: { $regex: new RegExp(effectiveService, 'i') } },
            { adminDomain: { $regex: new RegExp(effectiveService, 'i') } },
          ],
        });
      }
    }
    if (adminDomain && adminDomain !== 'all') {
      andClauses.push({ adminDomain: { $in: [adminDomain, 'all'] } });
    }
    if (search) {
      andClauses.push({
        $or: [
          { name: { $regex: escapeRegex(search), $options: 'i' } },
          { email: { $regex: escapeRegex(search), $options: 'i' } },
          { phone: { $regex: escapeRegex(search), $options: 'i' } },
        ],
      });
    }

    const query = andClauses.length > 0 ? { $and: andClauses } : {};
    const rawUsers = await User.find(query).select('-password').sort({ createdAt: -1 }).lean();

    if (!rawUsers || rawUsers.length === 0) {
      return res.status(200).json({ success: true, count: 0, data: [] });
    }

    const userIds = rawUsers.map((u) => u._id);
    const userEmails = rawUsers.map((u) => (u.email || '').toLowerCase().trim()).filter(Boolean);

    // Fetch live bookings, payments, and attendance concurrently
    const [allBookings, allPayments, allAttendance] = await Promise.all([
      Booking.find({
        $or: [
          { user: { $in: userIds } },
          { userId: { $in: userIds } },
          { customerEmail: { $in: userEmails } },
          { email: { $in: userEmails } },
        ],
      }).sort({ createdAt: -1 }).lean().catch(() => []),

      Payment.find({
        $or: [
          { user: { $in: userIds } },
          { userId: { $in: userIds } },
          { userEmail: { $in: userEmails } },
          { email: { $in: userEmails } },
        ],
      }).sort({ createdAt: -1 }).lean().catch(() => []),

      Attendance.find({
        $or: [
          { user: { $in: userIds } },
          { userId: { $in: userIds } },
          { customerId: { $in: userIds } },
          { email: { $in: userEmails } },
        ],
      }).sort({ createdAt: -1 }).lean().catch(() => []),
    ]);

    const enrichedUsers = rawUsers.map((u) => {
      const uIdStr = String(u._id);
      const uEmailLower = (u.email || '').toLowerCase().trim();

      const userBookings = allBookings.filter((b) =>
        (b.user && String(b.user) === uIdStr) ||
        (b.userId && String(b.userId) === uIdStr) ||
        (b.customerEmail && b.customerEmail.toLowerCase().trim() === uEmailLower) ||
        (b.email && b.email.toLowerCase().trim() === uEmailLower)
      );

      const userPayments = allPayments.filter((p) =>
        (p.user && String(p.user) === uIdStr) ||
        (p.userId && String(p.userId) === uIdStr) ||
        (p.userEmail && p.userEmail.toLowerCase().trim() === uEmailLower) ||
        (p.email && p.email.toLowerCase().trim() === uEmailLower)
      );

      const userAttendance = allAttendance.filter((a) =>
        (a.user && String(a.user) === uIdStr) ||
        (a.userId && String(a.userId) === uIdStr) ||
        (a.customerId && String(a.customerId) === uIdStr) ||
        (a.email && a.email.toLowerCase().trim() === uEmailLower)
      );

      // Real total amount paid calculated from actual payments
      const totalFromPayments = userPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
      const realAmountPaid = u.amountPaid && u.amountPaid > 0 ? u.amountPaid : totalFromPayments;

      // Real active membership plan
      const latestPayment = userPayments[0];
      const realPlan = (u.membershipPlan && u.membershipPlan !== 'No Active Plan')
        ? u.membershipPlan
        : (latestPayment?.planName || u.currentPlan || 'No Active Plan');

      const realPaymentMethod = u.paymentMethod || latestPayment?.paymentMethod || latestPayment?.method || 'Online / UPI';

      return {
        ...u,
        membershipPlan: realPlan,
        currentPlan: realPlan,
        plan: realPlan,
        amountPaid: realAmountPaid,
        paymentMethod: realPaymentMethod,
        bookings: userBookings,
        payments: userPayments,
        attendance: userAttendance,
        totalBookings: userBookings.length,
        totalPayments: userPayments.length,
        totalAttendance: userAttendance.length,
      };
    });

    return res.status(200).json({
      success: true,
      count: enrichedUsers.length,
      data: enrichedUsers,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const generateAutoPassword = () => {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const smalls = 'abcdefghijkmnopqrstuvwxyz';
  const nums = '23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += letters.charAt(Math.floor(Math.random() * letters.length));
    rand += nums.charAt(Math.floor(Math.random() * nums.length));
  }
  return `Pams@${rand}`;
};

// @desc    Create a new user or administrator with SMTP credentials dispatch
// @route   POST /api/admin/users
// @access  Private (SuperAdmin)
const createUserByAdmin = async (req, res) => {
  try {
    const { name, email, phone, role, password, membershipStatus, currentPlan, adminDomain, assignedService, sendEmail = true } = req.body;

    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Administrator name and email are required.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    const rawSvc = (assignedService || '').toLowerCase();
    const isSportsSvc = rawSvc.includes('sport') || rawSvc === 'badminton' || rawSvc === 'cricket' || rawSvc === 'football' || rawSvc === 'swimming';
    const assignedRole = role || 'admin';
    const assignedDomain = adminDomain || (assignedRole === 'admin' ? (isSportsSvc ? 'sports' : 'fitness') : 'all');
    const finalAssignedService = assignedService || (assignedDomain === 'sports' ? 'sports' : 'gym');
    const autoPassword = password && password.trim() ? password.trim() : generateAutoPassword();

    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      phone: phone || '',
      password: autoPassword,
      role: assignedRole,
      adminDomain: assignedDomain,
      assignedService: finalAssignedService,
      specialization: req.body.specialization || req.body.specialty || req.body.spec || 'Certified Coach',
      sport: req.body.sport || (finalAssignedService === 'sports' ? 'Badminton' : ''),
      assignedSports: Array.isArray(req.body.assignedSports) && req.body.assignedSports.length > 0
        ? req.body.assignedSports
        : (req.body.sport ? [req.body.sport] : (finalAssignedService === 'sports' ? ['Badminton'] : [])),
      shift: req.body.shift || req.body.shiftTiming || '06:00 AM - 02:00 PM',
      assignedRoom: req.body.assignedRoom || req.body.terminal || req.body.deskTerminal || (finalAssignedService === 'sports' ? 'Court 01' : 'Main Strength Floor'),
      experience: req.body.experience || '5+ Years Experience',
      avatar: req.body.avatar || req.body.image || '',
      hourlyRate: Number(req.body.hourlyRate || req.body.price) || 999,
      membershipStatus: membershipStatus || 'active',
      currentPlan: currentPlan || 'Staff Authority',
      status: 'active',
    });

    // If role is trainer/coach, also mirror into Trainer collection for universal directory compatibility
    const isTrainerRole = ['trainer', 'coach', 'instructor'].includes((assignedRole || '').toLowerCase());
    if (isTrainerRole) {
      try {
        const existingTrainer = await Trainer.findOne({
          $or: [
            { name: user.name },
            ...(user.email ? [{ email: user.email }] : []),
          ],
        });
        if (!existingTrainer) {
          await Trainer.create({
            name: user.name,
            specialty: user.specialization || 'Certified Coach',
            experience: user.experience || '5+ Years Experience',
            rating: 5.0,
            hourlyRate: user.hourlyRate || 999,
            status: 'available',
            image: user.avatar || '',
            bio: user.bio || '',
            certifications: ['Certified Coach'],
          });
        }
      } catch (trErr) {
        console.warn('Trainer collection sync notice:', trErr.message);
      }
    }

    // Send onboarding credentials email via SMTP to the assigned administrator or staff
    let emailStatus = { sent: false };
    const staffRoles = ['admin', 'superadmin', 'receptionist', 'coach', 'trainer', 'staff'];
    const isStaffOrAdmin = staffRoles.includes((assignedRole || '').toLowerCase());

    if (sendEmail || isStaffOrAdmin) {
      const emailResult = await sendCredentialsEmail({
        to: user.email,
        name: user.name,
        role: user.role,
        domain: user.adminDomain,
        assignedService: user.assignedService,
        password: autoPassword,
        shift: req.body.shift,
        terminal: req.body.terminal,
        specialty: req.body.specialty || req.body.specialization || req.body.sport,
      });
      emailStatus = {
        sent: emailResult.success,
        error: emailResult.error || null,
      };
    }

    await ActivityLog.create({
      action: `Created ${user.role.toUpperCase()} (${(user.assignedService || user.adminDomain).toUpperCase()})`,
      category: 'user_management',
      performedBy: req.user ? req.user.name : 'Super Admin',
      details: `Created administrator ${user.name} (${user.email}) for ${user.assignedService || user.adminDomain} discipline. Credentials emailed: ${emailStatus.sent ? 'YES' : 'NO'}.`,
    });

    const userPayload = (() => {
      const uObj = user.toObject();
      delete uObj.password;
      return { ...uObj, generatedPassword: autoPassword };
    })();

    // Live Socket.IO Broadcast to all connected Dashboards (Super Admin, Sports Admin, Receptionist)
    try {
      if (isTrainerRole) {
        emitSocketEvent('trainer:created', { trainer: userPayload });
        emitSocketEvent('staff:created', { staff: userPayload });
      } else {
        emitSocketEvent('staff:created', { staff: userPayload });
      }
      emitSocketEvent('userCreated', { user: userPayload });
    } catch (sockErr) {
      console.warn('Socket broadcast notice:', sockErr.message);
    }

    return res.status(201).json({
      success: true,
      message: `Administrator ${user.name} created successfully!${emailStatus.sent ? ' Login credentials sent to ' + user.email : ' (Email pending)'}`,
      data: userPayload,
      emailSent: emailStatus.sent,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user role or profile & optionally re-dispatch credentials
// @route   PUT /api/admin/users/:id
// @access  Private (SuperAdmin)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, role, password, status, membershipStatus, currentPlan, assignedService, sendEmail } = req.body;

    let user = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      user = await User.findById(id);
    }
    if (!user && (email || id)) {
      user = await User.findOne({
        $or: [
          { email: (email || id).toLowerCase().trim() },
          { customId: id },
          { id: id },
        ],
      });
    }
    if (!user) {
      return res.status(404).json({ success: false, message: 'Administrator not found.' });
    }

    // Protect master superadmin from demotion
    if (user.email === 'abhigangamolla@gmail.com' && role && role !== 'superadmin') {
      return res.status(400).json({
        success: false,
        message: 'Primary Super Admin account role cannot be changed.',
      });
    }

    let emailChanged = false;
    if (email && email.toLowerCase().trim() !== user.email) {
      const normalizedEmail = email.toLowerCase().trim();
      const existing = await User.findOne({ email: normalizedEmail, _id: { $ne: id } });
      if (existing) {
        return res.status(400).json({ success: false, message: 'An account with this email address already exists.' });
      }
      user.email = normalizedEmail;
      emailChanged = true;
    }

    if (name) user.name = name.trim();
    if (role) user.role = role;
    if (status) user.status = status;
    if (membershipStatus) user.membershipStatus = membershipStatus;
    if (currentPlan) user.currentPlan = currentPlan;
    if (phone !== undefined) user.phone = phone;
    if (assignedService) user.assignedService = assignedService;
    if (req.body.specialization) user.specialization = req.body.specialization;
    if (req.body.specialty) user.specialization = req.body.specialty;
    if (req.body.sport) user.sport = req.body.sport;
    if (req.body.assignedSports) user.assignedSports = req.body.assignedSports;
    if (req.body.shift) user.shift = req.body.shift;
    if (req.body.shiftTiming) user.shift = req.body.shiftTiming;
    if (req.body.assignedRoom) user.assignedRoom = req.body.assignedRoom;
    if (req.body.deskTerminal) user.assignedRoom = req.body.deskTerminal;
    if (req.body.experience) user.experience = req.body.experience;
    if (req.body.avatar) user.avatar = req.body.avatar;
    if (req.body.image) user.avatar = req.body.image;
    if (req.body.hourlyRate) user.hourlyRate = Number(req.body.hourlyRate) || user.hourlyRate;

    if (assignedService) {
      user.assignedService = assignedService;
      const rawSvc = (assignedService || '').toLowerCase();
      user.adminDomain = (rawSvc.includes('sport') || rawSvc === 'badminton' || rawSvc === 'cricket' || rawSvc === 'football' || rawSvc === 'swimming') ? 'sports' : 'fitness';
    }
    if (req.body.adminDomain) {
      user.adminDomain = req.body.adminDomain;
    }

    let tempPassword = password && password.trim() ? password.trim() : null;
    if (tempPassword) {
      user.password = tempPassword;
    } else if (emailChanged || sendEmail) {
      tempPassword = generateAutoPassword();
      user.password = tempPassword;
    }

    await user.save();

    const isTrainerRole = ['trainer', 'coach', 'instructor'].includes((user.role || '').toLowerCase());
    if (isTrainerRole) {
      try {
        await Trainer.findOneAndUpdate(
          {
            $or: [{ name: user.name }, ...(user.email ? [{ email: user.email }] : [])],
          },
          {
            $set: {
              name: user.name,
              specialty: user.specialization || 'Certified Coach',
              experience: user.experience || '5+ Years Experience',
              status: user.status === 'active' ? 'available' : 'inactive',
              image: user.avatar || '',
              hourlyRate: user.hourlyRate || 999,
            },
          },
          { new: true }
        );
      } catch (trErr) {
        console.warn('Trainer mirror update notice:', trErr.message);
      }
    }

    let emailDispatched = false;
    if (emailChanged || sendEmail) {
      const emailResult = await sendCredentialsEmail({
        to: user.email,
        name: user.name,
        role: user.role,
        domain: user.adminDomain,
        assignedService: user.assignedService,
        password: tempPassword || 'Pams@2026',
      });
      emailDispatched = emailResult.success;
    }

    await ActivityLog.create({
      action: 'Updated Administrator Details',
      category: 'user_management',
      performedBy: req.user ? req.user.name : 'Super Admin',
      details: `Updated details for ${user.name} (${user.email}). Credentials re-dispatched: ${emailDispatched ? 'YES' : 'NO'}.`,
    });

    const userPayload = (() => {
      const uObj = user.toObject();
      delete uObj.password;
      return uObj;
    })();

    // Live Socket.IO Broadcast for updates
    try {
      if (isTrainerRole) {
        emitSocketEvent('trainer:updated', { trainer: userPayload });
        if (req.body.status) {
          emitSocketEvent('trainer:statusChanged', { trainerId: user._id, status: user.status });
        }
      }
      emitSocketEvent('staff:updated', { staff: userPayload });
      emitSocketEvent('userUpdated', { user: userPayload });
    } catch (sockErr) {
      console.warn('Socket update notice:', sockErr.message);
    }

    return res.status(200).json({
      success: true,
      message: `Administrator details updated successfully!${emailDispatched ? ` Credentials dispatched to ${user.email}.` : ''}`,
      data: userPayload,
      emailSent: emailDispatched,
      generatedPassword: tempPassword,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (SuperAdmin)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.email === 'abhigangamolla@gmail.com') {
      return res.status(400).json({
        success: false,
        message: 'Master Super Admin account cannot be deleted.',
      });
    }

    const isTrainerRole = ['trainer', 'coach', 'instructor'].includes((user.role || '').toLowerCase());
    if (isTrainerRole) {
      await Trainer.deleteMany({
        $or: [{ name: user.name }, ...(user.email ? [{ email: user.email }] : [])],
      }).catch(() => {});
    }

    await User.findByIdAndDelete(id);

    await ActivityLog.create({
      action: 'Deleted User',
      category: 'user_management',
      performedBy: req.user ? req.user.name : 'Super Admin',
      details: `Deleted user ${user.name} (${user.email}).`,
    });

    // Live Socket.IO Broadcast for deletion
    try {
      if (isTrainerRole) {
        emitSocketEvent('trainer:deleted', { trainerId: id, name: user.name });
      }
      emitSocketEvent('staff:deleted', { staffId: id });
      emitSocketEvent('userDeleted', { userId: id });
    } catch (sockErr) {
      console.warn('Socket delete notice:', sockErr.message);
    }

    return res.status(200).json({
      success: true,
      message: 'User removed successfully.',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all bookings
// @route   GET /api/admin/bookings
// @access  Private (Admin / SuperAdmin / Customer)
const getAllBookings = async (req, res) => {
  try {
    const { status, activity, search } = req.query;
    let query = {};

    const isStaff =
      req.user &&
      ['superadmin', 'admin', 'receptionist', 'trainer', 'SUPER_ADMIN', 'ADMIN', 'RECEPTIONIST', 'TRAINER'].includes(
        req.user.role
      );

    if (!isStaff && req.user) {
      const uEmail = (req.user.email || '').toLowerCase().trim();
      const uPhone = (req.user.phone || '').trim();
      const uName = (req.user.name || req.user.fullName || '').trim();
      const uId = req.user._id || req.user.id;

      const userFilters = [];
      if (uId) {
        userFilters.push({ user: uId });
      }
      if (uEmail) {
        userFilters.push({ customerEmail: uEmail });
      }
      if (uPhone && uPhone !== 'N/A') {
        userFilters.push({ customerPhone: uPhone });
      }
      if (uName) {
        userFilters.push({ customerName: new RegExp(`^${uName}$`, 'i') });
      }

      if (userFilters.length > 0) {
        query.$or = userFilters;
      }
    }

    if (status && status !== 'all') query.status = status;
    if (activity && activity !== 'all') query.activity = { $regex: activity, $options: 'i' };

    const callerDomain = resolveUserDomain(req.user);
    const callerRole = (req.user?.role || '').toLowerCase();
    const queryCat = (req.query.category || req.query.discipline || '').toLowerCase();
    const filterCat = queryCat && queryCat !== 'all' ? queryCat : (callerDomain !== 'all' ? callerDomain : '');

    if (callerRole === 'trainer' || callerRole === 'coach') {
      const trainerId = req.user._id || req.user.id;
      const trainerName = req.user.name;
      const trainerFilter = {
        $or: [
          { trainerId: trainerId },
          { trainerAssigned: new RegExp(escapeRegex(trainerName), 'i') },
          { trainerName: new RegExp(escapeRegex(trainerName), 'i') },
        ],
      };
      if (query.$and) {
        query.$and.push(trainerFilter);
      } else {
        query.$and = [trainerFilter];
      }
    }

    const sportsKeywords = 'cricket|football|badminton|tennis|basketball|pickleball|turf|court|swimming|table tennis|arena|shuttle|box cricket|sports';
    const gymStrictKeywords = '1-on-1|personal train|trainer coaching|pt session|strength floor|zumba|yoga|crossfit|hypertrophy|bodybuilding';

    if (filterCat === 'sports') {
      const sportsFilter = {
        $and: [
          // Exclude explicit 1-on-1 gym personal trainer coaching and classes
          { activity: { $not: { $regex: gymStrictKeywords, $options: 'i' } } },
          { notes: { $not: { $regex: gymStrictKeywords, $options: 'i' } } },
          { bookingId: { $not: { $regex: '^BKG-(TR|GYM)|^BK-TRN', $options: 'i' } } },
          {
            $or: [
              { category: 'sports' },
              { discipline: 'sports' },
              { bookingType: 'sports' },
              { bookingId: { $regex: '^BKG-SP-', $options: 'i' } },
              { activity: { $regex: sportsKeywords, $options: 'i' } },
              { facilityCourt: { $regex: sportsKeywords, $options: 'i' } },
              { serviceName: { $regex: sportsKeywords, $options: 'i' } },
              { notes: { $regex: sportsKeywords, $options: 'i' } },
            ]
          }
        ]
      };
      if (query.$and) {
        query.$and.push(sportsFilter);
      } else if (query.$or) {
        query.$and = [{ $or: query.$or }, sportsFilter];
        delete query.$or;
      } else {
        query.$and = [sportsFilter];
      }
    } else if (filterCat === 'fitness' || filterCat === 'gym') {
      const fitnessFilter = {
        $and: [
          { category: { $ne: 'sports' } },
          { discipline: { $ne: 'sports' } },
          { bookingType: { $ne: 'sports' } },
          { bookingId: { $not: { $regex: '^BKG-SP-', $options: 'i' } } },
          // Must not be a sports turf or arena court reservation
          { activity: { $not: { $regex: 'cricket|football|badminton court|tennis court|basketball court|pickleball|swimming pool|table tennis|turf', $options: 'i' } } },
          { facilityCourt: { $not: { $regex: 'cricket|football|badminton court|tennis court|basketball court|pickleball|swimming pool|table tennis|turf', $options: 'i' } } },
          {
            $or: [
              { category: { $in: ['fitness', 'gym'] } },
              { discipline: { $in: ['fitness', 'gym'] } },
              { bookingId: { $regex: '^BKG-(GYM|TR)|BK-(TRN|MBR)', $options: 'i' } },
              { activity: { $regex: '1-on-1|coaching|trainer|personal train|pt session|strength floor|gym|workout|zumba|yoga|crossfit|floor access|pass', $options: 'i' } }
            ]
          }
        ]
      };
      if (query.$and) {
        query.$and.push(fitnessFilter);
      } else if (query.$or) {
        query.$and = [{ $or: query.$or }, fitnessFilter];
        delete query.$or;
      } else {
        query.$and = [fitnessFilter];
      }
    }
    if (search) {
      const searchRegex = { $regex: escapeRegex(search), $options: 'i' };
      const searchConditions = [
        { customerName: searchRegex },
        { customerEmail: searchRegex },
        { bookingId: searchRegex },
      ];
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchConditions }];
        delete query.$or;
      } else {
        query.$or = searchConditions;
      }
    }

    const bookings = await Booking.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create booking
// @route   POST /api/admin/bookings
// @access  Private (Admin / SuperAdmin / Customer)
const createBooking = async (req, res) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      activity,
      facilityCourt,
      serviceName,
      date,
      bookingDate,
      timeSlot,
      selectedSlot,
      amount,
      paymentMethod,
      status,
      passType,
      notes,
    } = req.body;

    // Prevent booking any previous calendar date
    const requestedDateRaw = date || bookingDate;
    if (requestedDateRaw) {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      let parsedDate = null;
      if (typeof requestedDateRaw === 'string') {
        const iso = requestedDateRaw.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (iso) {
          parsedDate = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
        }
      }
      if (!parsedDate || isNaN(parsedDate.getTime())) {
        const fb = new Date(requestedDateRaw);
        if (!isNaN(fb.getTime())) {
          parsedDate = new Date(fb.getFullYear(), fb.getMonth(), fb.getDate());
        }
      }
      if (parsedDate && !isNaN(parsedDate.getTime()) && parsedDate < todayStart) {
        return res.status(400).json({
          status: 'error',
          message: 'Previous dates cannot be booked. Please select today or a future date.',
        });
      }
    }

    const isTrainerBooking =
      (activity || '').toLowerCase().includes('coaching') ||
      (activity || '').toLowerCase().includes('trainer') ||
      Boolean(req.body.trainerAssigned && req.body.trainerAssigned !== 'None') ||
      req.body.bookingType === 'trainer';

    let determinedCategory = (req.body.category || req.body.discipline || '').toLowerCase();
    if (!determinedCategory || determinedCategory === 'all') {
      if (isTrainerBooking) {
        determinedCategory = 'fitness';
      } else {
        const text = `${activity || ''} ${facilityCourt || ''} ${serviceName || ''}`.toLowerCase();
        if (
          text.includes('cricket') || text.includes('football') || text.includes('badminton') ||
          text.includes('tennis') || text.includes('basketball') || text.includes('pickleball') ||
          text.includes('swimming') || text.includes('turf') || text.includes('court')
        ) {
          determinedCategory = 'sports';
        } else {
          determinedCategory = 'fitness';
        }
      }
    }

    const prefix = determinedCategory === 'sports' ? 'BKG-SP-' : (isTrainerBooking ? 'BKG-TR-' : 'BKG-GYM-');
    const bookingId = req.body.bookingId || `${prefix}${Math.floor(1000 + Math.random() * 9000)}`;

    const effectiveName = customerName || req.user?.name || req.user?.fullName || 'Customer';
    const effectiveEmail = (customerEmail || req.body.email || req.user?.email || 'customer@pamsfitness.in').toLowerCase();
    const effectivePhone = customerPhone || req.body.phone || req.user?.phone || '';
    const effectiveActivity = activity || serviceName || (determinedCategory === 'sports' ? 'Sports Arena Court' : (isTrainerBooking ? '1-on-1 Personal Coaching' : 'Gym & Fitness Access'));
    const effectiveCourt = facilityCourt || serviceName || (determinedCategory === 'sports' ? 'Main Sports Court' : 'Main Strength Floor');
    const effectiveDate = date || bookingDate || new Date().toISOString().slice(0, 10);
    const effectiveSlot = timeSlot || selectedSlot || '06:00 AM - 07:00 AM';

    const effectiveTrainer = req.body.trainerAssigned || req.body.trainerName || (effectiveActivity.includes('Coaching:') ? effectiveActivity.split('Coaching:')[1]?.trim() : 'None');

    const callerRole = (req.user?.role || '').toLowerCase();
    const isStaffUser = ['superadmin', 'admin', 'receptionist', 'trainer'].includes(callerRole);
    const finalName = isStaffUser ? effectiveName : (req.user?.name || effectiveName);
    const finalEmail = isStaffUser ? effectiveEmail : (req.user?.email || effectiveEmail);
    const finalPhone = isStaffUser ? effectivePhone : (req.user?.phone || effectivePhone);

    const isGroupClassBooking =
      req.body.bookingType === 'class' ||
      effectiveActivity.toLowerCase().includes('group fitness') ||
      effectiveCourt.toLowerCase().includes('group studio');

    // Concurrency / Double-booking protection:
    // - Single courts & 1-on-1 trainers prevent duplicate booking of the exact same slot.
    // - Group classes prevent the same customer double-booking the exact same class/slot, while allowing multiple members to enroll.
    const conflictFilter = isGroupClassBooking
      ? {
          customerEmail: finalEmail,
          activity: effectiveActivity,
          date: effectiveDate,
          timeSlot: effectiveSlot,
          status: { $in: ['confirmed', 'active', 'pending'] },
        }
      : {
          facilityCourt: effectiveCourt,
          date: effectiveDate,
          timeSlot: effectiveSlot,
          status: { $in: ['confirmed', 'active', 'pending'] },
        };

    const existingConflict = await Booking.findOne(conflictFilter);

    if (existingConflict) {
      return res.status(409).json({
        success: false,
        message: isGroupClassBooking
          ? `You already booked ${effectiveActivity} at ${effectiveSlot} on ${effectiveDate}.`
          : `Slot ${effectiveSlot} for ${effectiveCourt} on ${effectiveDate} is already booked. Please choose another slot.`,
      });
    }

    let startMinutes = 360;
    let endMinutes = 420;
    let startTime = '06:00 AM';
    let endTime = '07:00 AM';
    try {
      const match = effectiveSlot.match(/(\d+):?(\d*)\s*(AM|PM)?/i);
      if (match) {
        let h = parseInt(match[1], 10);
        const m = match[2] ? parseInt(match[2], 10) : 0;
        const ampm = match[3] ? match[3].toUpperCase() : 'AM';
        if (ampm === 'PM' && h < 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;
        startMinutes = h * 60 + m;
        endMinutes = startMinutes + 60;
        startTime = `${String((h % 12) || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
        const endH = Math.floor(endMinutes / 60) % 24;
        endTime = `${String((endH % 12) || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${endH >= 12 ? 'PM' : 'AM'}`;
      }
    } catch (e) {}

    let resolvedCourtId = req.body.courtId || null;
    let courtDoc = null;
    if (determinedCategory === 'sports') {
      const Court = require('../models/Court');
      if (resolvedCourtId && mongoose.isValidObjectId(resolvedCourtId)) {
        courtDoc = await Court.findById(resolvedCourtId);
      }
      if (!courtDoc && effectiveCourt) {
        courtDoc = await Court.findOne({
          $or: [
            { name: { $regex: new RegExp(`^${effectiveCourt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } },
            { name: { $regex: new RegExp(effectiveCourt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') } },
          ],
        });
      }
      if (courtDoc) {
        resolvedCourtId = courtDoc._id;
        if (!courtDoc.slotAvailability) courtDoc.slotAvailability = new Map();
        const dNum = parseInt(String(effectiveDate).match(/\b0?(\d{1,2})\b/)?.[1] || '0', 10);
        // Strictly set court-prefixed availability keys to prevent slot bleed across different courts
        courtDoc.slotAvailability.set(`${courtDoc._id}_${effectiveDate}_${startTime}`, 'booked');
        courtDoc.slotAvailability.set(`${courtDoc.name}_${effectiveDate}_${startTime}`, 'booked');
        if (dNum) {
          courtDoc.slotAvailability.set(`${courtDoc._id}_${dNum}_${startTime}`, 'booked');
          courtDoc.slotAvailability.set(`${courtDoc.name}_${dNum}_${startTime}`, 'booked');
          courtDoc.slotAvailability.set(`${courtDoc._id}_Nov ${dNum}_${startTime}`, 'booked');
          courtDoc.slotAvailability.set(`${courtDoc.name}_Nov ${dNum}_${startTime}`, 'booked');
        }
        await courtDoc.save();
      }
    }

    const newBooking = await Booking.create({
      bookingId,
      user: req.user?._id || req.user?.id,
      customerName: finalName,
      customerEmail: finalEmail,
      customerPhone: finalPhone,
      sport: determinedCategory === 'sports' ? effectiveActivity : '',
      courtId: resolvedCourtId || undefined,
      courtName: determinedCategory === 'sports' ? (courtDoc?.name || effectiveCourt) : '',
      activity: effectiveActivity,
      facilityCourt: effectiveCourt,
      date: effectiveDate,
      timeSlot: effectiveSlot,
      startTime,
      endTime,
      startMinutes,
      endMinutes,
      amount: Number(amount) || 0,
      paymentStatus: 'paid',
      paymentMethod: paymentMethod || 'UPI (Instant)',
      status: (status || 'confirmed').toLowerCase(),
      trainerAssigned: effectiveTrainer,
      category: determinedCategory,
      discipline: determinedCategory,
      bookingType: isTrainerBooking ? 'trainer' : (determinedCategory === 'sports' ? 'sports' : 'general'),
      notes: notes || (passType ? `${passType.toUpperCase()} PASS: ${effectiveActivity}` : ''),
    });

    // Real-time synchronization for court bookings and admin dashboard
    try {
      const { emitSocketEvent } = require('../socket');
      emitSocketEvent('bookingCreated', { booking: newBooking });
      emitSocketEvent('courtAvailabilityUpdated', {
        courtName: effectiveCourt,
        dateStr: effectiveDate,
        slot: effectiveSlot,
        status: 'booked',
      });
    } catch (sockErr) {}

    return res.status(201).json({
      success: true,
      data: newBooking,
      message: 'Booking created successfully',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update booking status (confirmed, completed, cancelled)
// @route   PUT /api/admin/bookings/:id/status
// @access  Private (Admin / SuperAdmin)
const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus } = req.body;

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (status) booking.status = status;
    if (paymentStatus) booking.paymentStatus = paymentStatus;

    await booking.save();

    await ActivityLog.create({
      action: `Updated Booking #${booking.bookingId}`,
      category: 'booking',
      performedBy: req.user ? req.user.name : 'Super Admin',
      details: `Changed status to ${booking.status} (Payment: ${booking.paymentStatus}).`,
    });

    try {
      emitSocketEvent('booking:updated', { booking });
      emitSocketEvent('court:availabilityChanged', {
        courtId: booking.courtId,
        courtName: booking.courtName || booking.facilityCourt,
        date: booking.date,
        slot: booking.timeSlot,
        status: booking.status === 'confirmed' ? 'booked' : 'available',
      });
    } catch (sockErr) {}

    return res.status(200).json({
      success: true,
      message: 'Booking status updated.',
      data: booking,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete booking
// @route   DELETE /api/admin/bookings/:id
// @access  Private (Admin / SuperAdmin)
const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findByIdAndDelete(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    try {
      emitSocketEvent('booking:cancelled', { bookingId: booking.bookingId || id });
      emitSocketEvent('court:availabilityChanged', {
        courtId: booking.courtId,
        courtName: booking.courtName || booking.facilityCourt,
        date: booking.date,
        slot: booking.timeSlot,
        status: 'available',
      });
    } catch (sockErr) {}

    return res.status(200).json({ success: true, message: 'Booking deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all trainers (Unified across User & Trainer collections, filtered by discipline)
// @route   GET /api/admin/trainers
// @access  Private (Admin / SuperAdmin / Receptionist)
const getAllTrainers = async (req, res) => {
  try {
    const { discipline, assignedService, category, status, search } = req.query;
    const filterCat = (discipline || assignedService || category || '').toLowerCase();

    // Query both User (role: trainer/coach) and standalone Trainer
    const [rawUsers, rawTrainers] = await Promise.all([
      User.find({
        role: { $in: ['trainer', 'coach', 'instructor', 'TRAINER', 'COACH'] },
      }).select('-password').lean().catch(() => []),
      Trainer.find().lean().catch(() => []),
    ]);

    const combined = [];
    const seenEmails = new Set();
    const seenIds = new Set();

    // Known seeded dummy mock trainers from seedSuperAdmin.js to exclude from live operational queries
    const SEEDED_DUMMY_NAMES = new Set([
      'vikram rajput',
      'marcus vance',
      'ananya roy',
      'david miller',
      'elena rostova',
      'rahul sharma',
    ]);

    const isSeededDummy = (t) => {
      if (!t || !t.name) return true;
      const n = String(t.name).toLowerCase().trim();
      const exp = String(t.experience || '').toLowerCase();
      const email = String(t.email || '').toLowerCase().trim();
      // Exclude deleted trainer rahul who was removed by Sports Admin
      if (email === 'rahul@gmail.com' || (n === 'rahul' && String(t.phone || '').includes('9828273828'))) {
        return true;
      }
      if (SEEDED_DUMMY_NAMES.has(n)) {
        if (
          exp.includes('bcci level 2') ||
          exp.includes('ex-national') ||
          exp.includes('uefa b') ||
          exp.includes('state gold') ||
          exp.includes('ifbb pro') ||
          exp.includes('crossfit') ||
          !email ||
          email === 'priya.sen@pams.in'
        ) {
          return true;
        }
      }
      if (email === 'priya.sen@pams.in' && n !== 'priya sen') return true;
      return false;
    };

    const addTrainer = (t) => {
      if (!t || !t.name || isSeededDummy(t)) return;
      const tEmail = (t.email || '').toLowerCase().trim();
      const tId = String(t._id || t.id || '');
      if (tEmail && seenEmails.has(tEmail)) return;
      if (tId && seenIds.has(tId)) return;
      if (tEmail) seenEmails.add(tEmail);
      if (tId) seenIds.add(tId);

      const assignedSvc = (t.assignedService || t.adminDomain || t.discipline || '').toLowerCase();
      const spec = t.specialization || t.specialty || t.spec || 'Certified Coach';
      const assignedSports = Array.isArray(t.assignedSports) && t.assignedSports.length > 0
        ? t.assignedSports
        : (t.sport ? [t.sport] : (assignedSvc.includes('sport') || /badminton|cricket|football|tennis|swimming|basketball|pickleball/i.test(spec) ? ['Badminton'] : []));

      const isSports =
        assignedSvc === 'sports' ||
        assignedSvc.includes('sport') ||
        assignedSports.length > 0 ||
        /badminton|cricket|football|tennis|turf|court|bwf|swimming|basketball|pickleball|aquatics|athletics/i.test(`${spec} ${t.sport || ''}`);

      const resolvedDiscipline = isSports ? 'sports' : 'fitness';

      // Discipline filtering
      if (filterCat === 'sports' && !isSports) return;
      if ((filterCat === 'fitness' || filterCat === 'gym') && isSports) return;

      const normStatus = (t.status || 'active').toLowerCase() === 'inactive' ? 'Inactive' : 'Active';
      if (status && status !== 'all' && normStatus.toLowerCase() !== status.toLowerCase()) return;

      if (search) {
        const q = search.toLowerCase();
        const matchName = (t.name || '').toLowerCase().includes(q);
        const matchSpec = spec.toLowerCase().includes(q);
        const matchSport = (t.sport || assignedSports.join(' ')).toLowerCase().includes(q);
        if (!matchName && !matchSpec && !matchSport) return;
      }

      combined.push({
        _id: tId,
        id: tId,
        name: t.name,
        email: t.email || '',
        phone: t.phone || 'N/A',
        role: 'trainer',
        specialization: spec,
        specialty: spec,
        assignedSports,
        sport: t.sport || (assignedSports[0] || (isSports ? 'Badminton' : 'General Fitness')),
        experience: t.experience || '5+ Years Experience',
        shift: t.shift || t.shiftTiming || '06:00 AM - 02:00 PM',
        shiftTiming: t.shiftTiming || t.shift || '06:00 AM - 02:00 PM',
        assignedRoom: t.assignedRoom || t.deskTerminal || (isSports ? 'Court 01' : 'Main Strength Floor'),
        deskTerminal: t.deskTerminal || t.assignedRoom || (isSports ? 'Court 01' : 'Main Strength Floor'),
        workingDays: t.workingDays || t.availabilityDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        availabilityDays: t.availabilityDays || t.workingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        rating: String(t.rating || '4.9'),
        reviews: String(t.reviews || t.reviewsCount || '120+'),
        hourlyRate: Number(t.hourlyRate || t.price) || 999,
        status: normStatus,
        isActive: normStatus === 'Active',
        avatar: t.avatar || t.image || '',
        image: t.image || t.avatar || '',
        bio: t.bio || 'Certified performance and athletic training specialist.',
        discipline: resolvedDiscipline,
        assignedService: resolvedDiscipline,
        adminDomain: resolvedDiscipline,
      });
    };

    rawUsers.forEach(addTrainer);
    rawTrainers.forEach(addTrainer);

    return res.status(200).json({
      success: true,
      count: combined.length,
      data: combined,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create trainer
// @route   POST /api/admin/trainers
// @access  Private (SuperAdmin / Admin)
const createTrainer = async (req, res) => {
  try {
    const { name, specialty, specialization, experience, email, phone, hourlyRate, assignedSports, sport, shift, deskTerminal, avatar, image, bio } = req.body;

    if (!name || !(specialty || specialization)) {
      return res.status(400).json({ success: false, message: 'Trainer name and specialization are required.' });
    }

    const resolvedSpec = specialization || specialty || 'Certified Coach';
    const isSportsDiscipline = (req.body.discipline || req.body.assignedService || '').toLowerCase() === 'sports' ||
      /badminton|cricket|football|tennis|turf|court|bwf|swimming|basketball|pickleball|aquatics|athletics/i.test(`${resolvedSpec} ${sport || ''}`);
    const finalDiscipline = isSportsDiscipline ? 'sports' : 'fitness';

    const trainer = await Trainer.create({
      name,
      specialty: resolvedSpec,
      experience: experience || '',
      rating: 0,
      hourlyRate: Number(hourlyRate) || 0,
      status: req.body.status || 'available',
      image: image || avatar || '',
      bio: bio || '',
      certifications: req.body.certifications || [resolvedSpec],
    });

    const autoPassword = req.body.password || generateAutoPassword();
    let userRecord = null;
    if (email) {
      const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
      if (!existingUser) {
        userRecord = await User.create({
          name: trainer.name,
          email: email.toLowerCase().trim(),
          phone: phone || '',
          password: autoPassword,
          role: 'trainer',
          adminDomain: finalDiscipline,
          assignedService: finalDiscipline,
          specialization: resolvedSpec,
          sport: sport || (isSportsDiscipline ? 'Badminton' : ''),
          assignedSports: assignedSports || (sport ? [sport] : (isSportsDiscipline ? ['Badminton'] : [])),
          shift: shift || '06:00 AM - 02:00 PM',
          assignedRoom: deskTerminal || (isSportsDiscipline ? 'Court 01' : 'Main Strength Floor'),
          experience: experience || '5+ Years Experience',
          avatar: image || avatar || '',
          hourlyRate: Number(hourlyRate) || 999,
          status: 'active',
        });
      } else {
        userRecord = existingUser;
      }
    }

    const trainerPayload = {
      _id: String(trainer._id),
      id: String(trainer._id),
      name: trainer.name,
      email: email || '',
      phone: phone || 'N/A',
      role: 'trainer',
      specialization: resolvedSpec,
      specialty: resolvedSpec,
      assignedSports: assignedSports || (sport ? [sport] : (isSportsDiscipline ? ['Badminton'] : [])),
      sport: sport || (isSportsDiscipline ? 'Badminton' : 'General Fitness'),
      experience: experience || '',
      shift: shift || '',
      shiftTiming: shift || '',
      assignedRoom: deskTerminal || '',
      deskTerminal: deskTerminal || '',
      workingDays: req.body.workingDays || [],
      rating: '0',
      reviews: '0',
      hourlyRate: Number(hourlyRate) || 0,
      status: 'Active',
      isActive: true,
      avatar: image || avatar || '',
      image: image || avatar || '',
      bio: bio || '',
      discipline: finalDiscipline,
      assignedService: finalDiscipline,
    };

    // Live Socket.IO Broadcast
    try {
      emitSocketEvent('trainer:created', { trainer: trainerPayload });
      emitSocketEvent('staff:created', { staff: trainerPayload });
      if (userRecord) emitSocketEvent('userCreated', { user: userRecord.toObject() });
    } catch (sockErr) {
      console.warn('Socket emit notice:', sockErr.message);
    }

    await ActivityLog.create({
      action: 'Added New Trainer/Coach',
      category: 'trainer',
      performedBy: req.user ? req.user.name : 'Super Admin',
      details: `Added coach ${trainer.name} (${resolvedSpec}).`,
    });

    return res.status(201).json({
      success: true,
      message: `Coach ${trainer.name} added successfully!`,
      data: trainerPayload,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update trainer
// @route   PUT /api/admin/trainers/:id
// @access  Private (SuperAdmin / Admin)
const updateTrainer = async (req, res) => {
  try {
    const { id } = req.params;
    let trainer = await Trainer.findById(id);

    if (trainer) {
      Object.assign(trainer, req.body);
      await trainer.save();
    }

    // Mirror to User
    let user = await User.findOne({
      $or: [
        ...(mongoose.Types.ObjectId.isValid(id) ? [{ _id: id }] : []),
        ...(trainer?.name ? [{ name: trainer.name }] : []),
        ...(req.body.name ? [{ name: req.body.name }] : []),
        ...(req.body.email ? [{ email: req.body.email.toLowerCase().trim() }] : []),
      ],
    });

    if (user) {
      if (req.body.name) user.name = req.body.name;
      if (req.body.specialization || req.body.specialty) user.specialization = req.body.specialization || req.body.specialty;
      if (req.body.experience) user.experience = req.body.experience;
      if (req.body.status) user.status = req.body.status.toLowerCase() === 'inactive' ? 'inactive' : 'active';
      if (req.body.assignedSports) user.assignedSports = req.body.assignedSports;
      if (req.body.sport) user.sport = req.body.sport;
      if (req.body.shift) user.shift = req.body.shift;
      if (req.body.hourlyRate) user.hourlyRate = Number(req.body.hourlyRate);
      if (req.body.image || req.body.avatar) user.avatar = req.body.image || req.body.avatar;
      await user.save();
    }

    const updatedData = {
      _id: String(id),
      id: String(id),
      name: trainer?.name || user?.name || req.body.name,
      specialization: trainer?.specialty || user?.specialization || req.body.specialization,
      status: (trainer?.status || user?.status || 'active').toLowerCase() === 'inactive' ? 'Inactive' : 'Active',
      ...req.body,
    };

    try {
      emitSocketEvent('trainer:updated', { trainer: updatedData });
      if (req.body.status) {
        emitSocketEvent('trainer:statusChanged', { trainerId: id, status: updatedData.status });
      }
      emitSocketEvent('staff:updated', { staff: updatedData });
    } catch (sockErr) {}

    return res.status(200).json({
      success: true,
      message: 'Trainer details updated successfully.',
      data: updatedData,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete trainer
// @route   DELETE /api/admin/trainers/:id
// @access  Private (SuperAdmin / Admin)
const deleteTrainer = async (req, res) => {
  try {
    const { id } = req.params;
    let trainer = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      trainer = await Trainer.findByIdAndDelete(id);
    } else {
      trainer = await Trainer.findOneAndDelete({
        $or: [
          { name: new RegExp(`^${id}$`, 'i') },
          { email: id.toLowerCase() },
        ],
      });
    }

    // Also remove from User if exists
    if (trainer?.name) {
      await User.deleteMany({
        role: { $in: ['trainer', 'coach', 'instructor', 'TRAINER', 'COACH'] },
        name: trainer.name,
      }).catch(() => {});
    }
    await User.deleteMany({
      $or: [
        ...(mongoose.Types.ObjectId.isValid(id) ? [{ _id: id }] : []),
        { email: id.toLowerCase() },
        { name: new RegExp(`^${id}$`, 'i') },
      ],
    }).catch(() => {});

    try {
      emitSocketEvent('trainer:deleted', { trainerId: id, name: trainer?.name });
      emitSocketEvent('staff:deleted', { staffId: id });
    } catch (sockErr) {}

    return res.status(200).json({
      success: true,
      message: 'Trainer removed from directory successfully.',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all membership plans
// @route   GET /api/admin/plans
// @access  Private (Admin / SuperAdmin)
const getAllPlans = async (req, res) => {
  try {
    const plans = await Plan.find().sort({ price: 1 });
    return res.status(200).json({
      success: true,
      count: plans.length,
      data: plans,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get activity logs
// @route   GET /api/admin/logs
// @access  Private (SuperAdmin)
const getActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(50);
    return res.status(200).json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Landing Page CMS Content
// @route   GET /api/admin/landing-content
// @access  Public or SuperAdmin
const getLandingContent = async (req, res) => {
  try {
    let content = await SiteContent.findOne();
    if (!content) {
      content = await SiteContent.create({});
    }
    // If existing document has empty slides or items, ensure defaults
    let updated = false;
    if (!content.hero?.slides || content.hero.slides.length === 0) {
      content.hero = content.hero || {};
      content.hero.slides = [
        {
          id: 0,
          categoryTracker: 'FITNESS / SPORTS / WELLNESS',
          headlineTop: 'TRAIN HARD.',
          headlineHighlight: 'PLAY HARDER.',
          subtext: 'Get access to world-class gyms, expert trainers, and multiple sports — all in one place.',
          ctaPrimary: 'Join Now',
          ctaSecondary: 'Explore Sports',
          badge: 'Strength & Performance',
        },
        {
          id: 1,
          categoryTracker: 'CRICKET / BASKETBALL / ARENA',
          headlineTop: 'UNLEASH POWER.',
          headlineHighlight: 'OWN THE GAME.',
          subtext: 'Floodlit cricket stadiums, championship basketball courts, and professional sports coaching.',
          ctaPrimary: 'Book Slot',
          ctaSecondary: 'View Arenas',
          badge: 'Pro Sports Arena',
        },
        {
          id: 2,
          categoryTracker: 'SWIMMING / BADMINTON / YOGA',
          headlineTop: 'CHAMPIONS RISE.',
          headlineHighlight: 'REACH NEW PEAKS.',
          subtext: 'Olympic temperature-controlled pools, precision badminton courts, and holistic wellness studios.',
          ctaPrimary: 'Start Free Trial',
          ctaSecondary: 'Meet Coaches',
          badge: 'Agility & Recovery',
        },
      ];
      updated = true;
    }
    if (!content.sports?.items || content.sports.items.length === 0) {
      content.sports = content.sports || {};
      content.sports.items = [
        { id: 'football', name: 'Football', type: 'Outdoor', pricePerHour: 1200, courtsCount: 2, description: 'FIFA Standard 7-a-side artificial turf with tournament floodlights' },
        { id: 'badminton', name: 'Badminton', type: 'Indoor', pricePerHour: 500, courtsCount: 6, description: 'BWF certified wooden synthetic courts with pro lighting' },
        { id: 'cricket', name: 'Cricket', type: 'Outdoor', pricePerHour: 1500, courtsCount: 4, description: 'Pro bowling machine nets & floodlit box cricket arena' },
        { id: 'basketball', name: 'Basketball', type: 'Indoor', pricePerHour: 800, courtsCount: 2, description: 'FIBA regulation hardwood court with electronic scoreboards' },
        { id: 'swimming', name: 'Swimming', type: 'Indoor', pricePerHour: 400, courtsCount: 1, description: 'Olympic 50m temperature-controlled 8-lane swimming facility' },
        { id: 'pickleball', name: 'Pickleball', type: 'Indoor', pricePerHour: 600, courtsCount: 3, description: 'Dynamic indoor pickleball courts with tournament-grade surface' },
      ];
      updated = true;
    }
    if (updated) {
      await content.save();
    }
    return res.status(200).json({
      success: true,
      data: content,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Landing Page CMS Content
// @route   PUT /api/admin/landing-content
// @access  Private (SuperAdmin)
const updateLandingContent = async (req, res) => {
  try {
    let content = await SiteContent.findOne();
    const updaterName = req.user ? `${req.user.firstName} ${req.user.lastName}` : 'Super Admin';

    if (!content) {
      content = new SiteContent({
        ...req.body,
        lastUpdatedBy: updaterName,
      });
      await content.save();
    } else {
      Object.assign(content, req.body);
      content.lastUpdatedBy = updaterName;
      await content.save();
    }

    // Log Activity
    try {
      await ActivityLog.create({
        action: 'UPDATE_LANDING_PAGE_CONTENT',
        actor: updaterName,
        details: 'Super Admin updated public landing page CMS configuration',
        category: 'system',
      });
    } catch (e) {
      // Non-critical
    }

    return res.status(200).json({
      success: true,
      message: 'Landing page content published successfully',
      data: content,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const { cloudinary } = require('../config/cloudinary');

// @desc    Upload an image to Cloudinary
// @route   POST /api/admin/upload-image
// @access  Private (SuperAdmin / Admin)
const uploadImage = async (req, res) => {
  try {
    const { image, folder = 'landing' } = req.body;
    if (!image) {
      return res.status(400).json({ success: false, message: 'No image data provided for upload' });
    }

    try {
      const uploader = cloudinary.uploader || (cloudinary.v2 && cloudinary.v2.uploader);
      if (!uploader || typeof uploader.upload !== 'function') {
        throw new Error('Cloudinary uploader not available');
      }

      const uploadResponse = await uploader.upload(image, {
        folder: `pams_fitness/${folder}`,
        resource_type: 'auto',
        timeout: 25000,
        transformation: [
          { width: 1400, height: 1400, crop: 'limit', quality: 'auto:good' },
        ],
      });

      return res.status(200).json({
        success: true,
        url: uploadResponse.secure_url || uploadResponse.url,
        public_id: uploadResponse.public_id,
        format: uploadResponse.format,
      });
    } catch (cErr) {
      console.warn('Cloudinary upload warning:', cErr.message);
      // If direct Cloudinary fails (e.g. invalid cloud credentials or timeout), return data URL or fallback
      return res.status(200).json({
        success: true,
        url: image,
        warning: 'Fallback used: ' + cErr.message,
      });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Resend login credentials to administrator via SMTP email
// @route   POST /api/admin/users/:id/resend-credentials
// @access  Private (SuperAdmin)
const resendAdminCredentials = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Administrator not found.' });
    }

    const tempPassword = generateAutoPassword();
    user.password = tempPassword;
    await user.save();

    const emailResult = await sendAdminCredentialsEmail({
      to: user.email,
      name: user.name,
      role: user.role,
      domain: user.adminDomain,
      assignedService: user.assignedService,
      password: tempPassword,
    });

    if (!emailResult.success) {
      return res.status(500).json({
        success: false,
        message: `Failed to dispatch email: ${emailResult.error || 'SMTP dispatch error'}`,
      });
    }

    await ActivityLog.create({
      action: `Resent Credentials (${user.role.toUpperCase()})`,
      category: 'user_management',
      performedBy: req.user ? req.user.name : 'Super Admin',
      details: `Dispatched new credentials email to ${user.name} (${user.email}).`,
    });

    return res.status(200).json({
      success: true,
      message: `Fresh login credentials successfully dispatched to ${user.email}!`,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  createUserByAdmin,
  resendAdminCredentials,
  updateUser,
  deleteUser,
  getAllBookings,
  createBooking,
  updateBookingStatus,
  deleteBooking,
  getAllTrainers,
  createTrainer,
  updateTrainer,
  deleteTrainer,
  getAllPlans,
  getActivityLogs,
  getLandingContent,
  updateLandingContent,
  uploadImage,
};
