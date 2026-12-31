const mongoose = require('mongoose');
const User = require('../../models/User');
const Attendance = require('../../models/Attendance');
const Payment = require('../../models/Payment');
const { sendWelcomeCredentialsEmail, sendStaffCredentialsEmail } = require('../../utils/mailer');
const { ROLES, normalizeRole } = require('../../constants/roles');
const { resolveUserDomain } = require('../../middlewares/authMiddleware');
const { emitSocketEvent, emitToUser } = require('../../socket');
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/users - Fetch all registered users (Protected: Super Admin, Admin, Receptionist, Trainer)
const getAllUsers = async (req, res) => {
  try {
    const callerDomain = resolveUserDomain(req.user);
    const callerRole = req.user ? normalizeRole(req.user.role) : null;
    const requestedService = (req.query.assignedService || req.query.category || req.query.discipline || '').toLowerCase();
    const effectiveDomain = requestedService && requestedService !== 'all' ? requestedService : callerDomain;

    const query = {};
    const andClauses = [];

    const sportsKeywords = /sport|badminton|cricket|football|swimming|turf|court|tennis|basketball|athletics|pickleball/i;
    const gymKeywords = /fitness|gym|yoga|zumba|crossfit|bodybuilding|powerlifting|cardio|hiit/i;

    if (effectiveDomain === 'sports') {
      andClauses.push({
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
      });
    } else if (effectiveDomain === 'fitness') {
      andClauses.push({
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
      });
    }

    if (callerRole === ROLES.TRAINER) {
      const trainerId = req.user._id || req.user.id;
      const trainerName = req.user.name;
      andClauses.push({
        $or: [
          { assignedTrainer: trainerId },
          { assignedTrainerName: new RegExp(`^${escapeRegex(trainerName)}$`, 'i') },
        ],
      });
    }

    if (andClauses.length > 0) {
      query.$and = andClauses;
    }

    const rawUsers = await User.find(query).select('-password').sort({ createdAt: -1 }).lean().exec();

    const formattedUsers = rawUsers.map((u, idx) => ({
      id: String(u._id),
      displayId: `USR-${101 + idx}`,
      name: u.name,
      email: u.email,
      phone: u.phone || 'N/A',
      role: normalizeRole(u.role),
      avatar: u.avatar || '',
      status: u.membershipStatus || (u.membershipPlan && u.membershipPlan !== 'No Active Plan' ? 'Active' : 'No Membership'),
      membershipPlan: u.membershipPlan || 'No Active Plan',
      membershipDuration: u.membershipDuration || '',
      membershipStatus: u.membershipStatus || (u.membershipPlan && u.membershipPlan !== 'No Active Plan' ? 'Active' : 'No Membership'),
      membershipStartDate: u.membershipStartDate || '',
      membershipExpiry: u.membershipExpiry || 'N/A',
      amountPaid: u.amountPaid || 0,
      paymentMethod: u.paymentMethod || '',
      assignedTrainer: u.assignedTrainer ? String(u.assignedTrainer) : null,
      assignedTrainerName: u.assignedTrainerName || '',
      assignedSlot: u.assignedSlot || '',
      assignedDays: u.assignedDays || '',
      trainingGoal: u.trainingGoal || '',
      memberId: u.memberId || `USR-${String(u._id).replace(/[^a-zA-Z0-9]/g, '').slice(-3).toUpperCase()}`,
      height: u.height || '',
      weight: u.weight || '',
      bodyFat: u.bodyFat || '',
      bloodGroup: u.bloodGroup || '',
      workoutPlan: u.workoutPlan || null,
      dietPlan: u.dietPlan || null,
      trainerNotes: Array.isArray(u.trainerNotes) ? u.trainerNotes : [],
      progress: u.progress || null,
      chatMessages: u.chatMessages || [],
      shift: u.shift || '06:00 AM - 02:00 PM',
      spec: u.specialization || '',
      specialization: u.specialization || u.spec || '',
      assignedRoom: u.assignedRoom || '',
      assignedService: u.assignedService || (u.adminDomain === 'sports' ? 'sports' : 'gym'),
      adminDomain: u.adminDomain || 'all',
      activities: Array.isArray(u.activities) ? u.activities : [],
      workingDays: Array.isArray(u.workingDays) && u.workingDays.length > 0 ? u.workingDays : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      createdAt: u.createdAt,
    }));

    res.status(200).json({
      status: 'success',
      count: formattedUsers.length,
      data: formattedUsers,
    });
  } catch (error) {
    console.error('Fetch users error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch users' });
  }
};

// GET /api/users/:id - Fetch individual user profile & coaching telemetry
const getUserById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ status: 'error', message: 'User not found (Invalid ID format)' });
    }

    // BOLA / IDOR Protection: Verify caller is viewing their own profile or is staff
    const callerId = req.user?._id?.toString() || req.user?.id?.toString();
    const callerRole = normalizeRole(req.user?.role);
    const isStaff = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST, ROLES.TRAINER].includes(callerRole);
    const isSelf = callerId === req.params.id;

    if (!isSelf && !isStaff) {
      return res.status(403).json({ status: 'error', message: 'Forbidden: You can only view your own profile.' });
    }
    const userDoc = await User.findById(req.params.id).select('-password').lean().exec();
    if (!userDoc) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    const orConditions = [
      { userId: userDoc._id },
      { customerId: String(userDoc._id) },
    ];
    if (userDoc.email) orConditions.push({ email: userDoc.email });
    if (userDoc.phone && userDoc.phone !== 'N/A') orConditions.push({ phone: userDoc.phone });
    if (userDoc.name) orConditions.push({ name: new RegExp(`^${escapeRegex(userDoc.name.trim())}$`, 'i') });

    const attendanceDocs = await Attendance.find({ $or: orConditions })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean()
      .exec();

    const formattedAttendance = attendanceDocs.map((l) => ({
      id: l.logId || `LOG-${String(l._id).slice(-4)}`,
      _id: l._id,
      logId: l.logId || `LOG-${String(l._id).slice(-4)}`,
      customerId: l.customerId,
      userId: l.userId,
      name: l.name,
      email: l.email,
      phone: l.phone,
      plan: l.plan || userDoc.membershipPlan || 'Active Pass',
      gate: l.terminal || 'Turnstile Gate Alpha-1',
      terminal: l.terminal || 'Turnstile Gate Alpha-1',
      in: l.timeIn,
      timeIn: l.timeIn,
      out: l.timeOut || '--',
      timeOut: l.timeOut || '--',
      date: l.date || (l.createdAt ? new Date(l.createdAt).toISOString().slice(0, 10) : ''),
      status: l.status || 'Active Inside',
      duration: l.status === 'Checked Out' ? '1h 15m' : l.status === 'Inactive' ? 'Session Ended' : 'Active In Arena',
      verification: l.verification || '✓ Verified Turnstile Pass',
      createdAt: l.createdAt,
    }));

    // Fetch genuine user payment records
    const paymentOrConditions = [
      { customerId: String(userDoc._id) },
    ];
    if (userDoc.email) paymentOrConditions.push({ customerEmail: userDoc.email });
    if (userDoc.phone && userDoc.phone !== 'N/A') paymentOrConditions.push({ customerPhone: userDoc.phone });
    if (userDoc.name) paymentOrConditions.push({ customerName: new RegExp(`^${escapeRegex(userDoc.name.trim())}$`, 'i') });

    let paymentDocs = [];
    if (paymentOrConditions.length > 0) {
      paymentDocs = await Payment.find({ $or: paymentOrConditions })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean()
        .exec();
    }

    const formattedPayments = paymentDocs.map((p) => ({
      id: p.invoiceId || `INV-${String(p._id).slice(-6).toUpperCase()}`,
      invoiceId: p.invoiceId || `INV-${String(p._id).slice(-6).toUpperCase()}`,
      desc: p.planOrItem || p.type || 'Membership Plan Payment',
      date: p.date || (p.createdAt ? new Date(p.createdAt).toISOString().split('T')[0] : ''),
      method: p.paymentMethod || 'Online Payment',
      status: p.paymentStatus || 'Paid',
      amount: typeof p.amount === 'number' ? `₹ ${p.amount.toLocaleString('en-IN')}` : (p.amount || '₹ 0.00'),
      createdAt: p.createdAt,
    }));

    if (userDoc.amountPaid > 0 && formattedPayments.length === 0) {
      const formattedStartDate = userDoc.membershipStartDate
        ? new Date(userDoc.membershipStartDate).toISOString().split('T')[0]
        : (userDoc.createdAt ? new Date(userDoc.createdAt).toISOString().split('T')[0] : '');
      formattedPayments.push({
        id: `INV-MEM-${String(userDoc._id).slice(-6).toUpperCase()}`,
        invoiceId: `INV-MEM-${String(userDoc._id).slice(-6).toUpperCase()}`,
        desc: `${userDoc.membershipPlan || 'Membership Pass'} Subscription`,
        date: formattedStartDate,
        method: userDoc.paymentMethod || 'Online (UPI/Card)',
        status: userDoc.membershipStatus === 'Active' ? 'Paid' : (userDoc.membershipStatus || 'Paid'),
        amount: `₹ ${Number(userDoc.amountPaid).toLocaleString('en-IN')}`,
        createdAt: userDoc.createdAt,
      });
    }

    // Fetch genuine user booking records
    let bookingDocs = [];
    try {
      const Booking = require('../../models/Booking');
      const bookingOrConditions = [
        { userId: userDoc._id },
        { customerId: String(userDoc._id) },
      ];
      if (userDoc.email) {
        bookingOrConditions.push({ customerEmail: userDoc.email });
        bookingOrConditions.push({ athleteEmail: userDoc.email });
      }
      if (userDoc.phone && userDoc.phone !== 'N/A') {
        bookingOrConditions.push({ customerPhone: userDoc.phone });
        bookingOrConditions.push({ athletePhone: userDoc.phone });
      }
      bookingDocs = await Booking.find({ $or: bookingOrConditions })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean()
        .exec();
    } catch (bErr) {
      console.warn('Booking fetch notice:', bErr.message);
    }

    const formattedBookings = bookingDocs.map((b) => ({
      id: b.bookingId || `#BK-${String(b._id).slice(-6).toUpperCase()}`,
      activity: b.activity || b.courtName || b.slotName || b.facility || 'Activity Session',
      date: b.date || (b.createdAt ? new Date(b.createdAt).toISOString().split('T')[0] : ''),
      slot: b.timeSlot || b.slot || '--',
      status: b.status || 'Confirmed',
      amount: typeof b.amount === 'number' ? `₹ ${b.amount.toLocaleString('en-IN')}` : (b.amount || 'Included in Plan'),
    }));

    res.status(200).json({
      status: 'success',
      data: {
        ...userDoc,
        id: String(userDoc._id),
        attendanceLogs: formattedAttendance,
        payments: formattedPayments,
        bookings: formattedBookings,
      },
    });
  } catch (error) {
    console.error('Fetch user details error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch user details' });
  }
};

// POST /api/users - Create new user from Admin panel or Receptionist onboarding
const createUser = async (req, res) => {
  try {
    const { name, email, phone, role, password, plan, duration, amount, paymentMethod, dob, gender, address, emergencyContact } = req.body;
    if (!name || !email) {
      return res.status(400).json({ status: 'error', message: 'Name and email are required' });
    }

    const lowerEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: lowerEmail });
    if (existing) {
      return res.status(400).json({ status: 'error', message: 'User with this email already exists' });
    }

    let membershipPlan = 'No Active Plan';
    let membershipStatus = 'No Membership';
    let membershipDuration = '';
    let membershipStartDate = '';
    let membershipExpiry = 'N/A';
    let amountPaid = 0;

    // If onboarded with an actual membership plan
    if (plan && plan !== 'No Active Plan') {
      membershipPlan = plan;
      membershipStatus = 'Active';
      membershipDuration = duration || 'Monthly';
      membershipStartDate = new Date().toISOString().split('T')[0];

      const expDate = new Date();
      if (membershipDuration === 'Monthly') expDate.setMonth(expDate.getMonth() + 1);
      else if (membershipDuration === 'Quarterly') expDate.setMonth(expDate.getMonth() + 3);
      else if (membershipDuration === 'Half-Yearly') expDate.setMonth(expDate.getMonth() + 6);
      else if (membershipDuration === 'Annual') expDate.setFullYear(expDate.getFullYear() + 1);
      else expDate.setMonth(expDate.getMonth() + 1);

      membershipExpiry = expDate.toISOString().split('T')[0];
      amountPaid = Number(amount) || 0;
    }

    // Determine requested role using standard enum
    let requestedRole = normalizeRole(role || 'CUSTOMER');
    const callerRole = req.user ? normalizeRole(req.user.role) : null;

    // Security: Only SUPER_ADMIN can create/assign SUPER_ADMIN or ADMIN roles.
    // RECEPTIONIST can only create CUSTOMER.
    if (requestedRole === ROLES.SUPER_ADMIN && callerRole !== ROLES.SUPER_ADMIN) {
      return res.status(403).json({ status: 'error', message: 'Only SUPER_ADMIN can create or elevate users to SUPER_ADMIN.' });
    }
    if (requestedRole === ROLES.ADMIN && callerRole !== ROLES.SUPER_ADMIN) {
      return res.status(403).json({ status: 'error', message: 'Only SUPER_ADMIN can assign ADMIN role.' });
    }
    if (callerRole === ROLES.RECEPTIONIST && requestedRole !== ROLES.CUSTOMER) {
      requestedRole = ROLES.CUSTOMER;
    }

    const isStaff = requestedRole === ROLES.TRAINER || requestedRole === ROLES.RECEPTIONIST || requestedRole === ROLES.ADMIN || requestedRole === ROLES.SUPER_ADMIN;

    // Generate secure temporary password if not provided
    let assignedPassword;
    if (password && typeof password === 'string' && password.trim().length >= 6) {
      assignedPassword = password.trim();
    } else {
      const randomCode = Math.floor(1000 + Math.random() * 9000);
      if (requestedRole === ROLES.TRAINER) {
        assignedPassword = `PamsCoach@${randomCode}`;
      } else if (requestedRole === ROLES.RECEPTIONIST) {
        assignedPassword = `PamsDesk@${randomCode}`;
      } else if (requestedRole === ROLES.ADMIN) {
        assignedPassword = `PamsAdmin@${randomCode}`;
      } else if (requestedRole === ROLES.SUPER_ADMIN) {
        assignedPassword = `PamsSuper@${randomCode}`;
      } else {
        assignedPassword = `PamsPass@${randomCode}`;
      }
    }

    const assignedRoom = req.body.assignedRoom || req.body.room || req.body.terminal || (requestedRole === ROLES.RECEPTIONIST ? 'Gate Terminal A1' : 'Main Strength & Conditioning Arena');
    const shift = req.body.shift || (requestedRole === ROLES.RECEPTIONIST ? '08:00 AM - 04:00 PM' : '06:00 AM - 02:00 PM');
    const specialization = req.body.spec || req.body.specialization || (requestedRole === ROLES.RECEPTIONIST ? 'Front Desk Operations' : 'Master Coach & Conditioning');

    const newUser = new User({
      name: name.trim(),
      email: lowerEmail,
      phone: (phone || '').trim(),
      dob: dob || '',
      gender: gender || '',
      address: address || '',
      emergencyContact: emergencyContact || '',
      role: requestedRole,
      activities: req.body.activities && req.body.activities.length > 0 ? req.body.activities : ['GYM'],
      branchId: req.body.branchId || 'main_branch',
      password: assignedPassword,
      membershipPlan,
      membershipStatus,
      membershipDuration,
      membershipStartDate,
      membershipExpiry,
      amountPaid,
      paymentMethod: paymentMethod || '',
      shift,
      assignedRoom,
      specialization,
      assignedService: req.body.assignedService || (resolveUserDomain(req.user) === 'sports' ? 'sports' : 'gym'),
      adminDomain: req.body.adminDomain || (resolveUserDomain(req.user) === 'sports' ? 'sports' : (resolveUserDomain(req.user) === 'fitness' ? 'fitness' : 'all')),
    });

    await newUser.save();

    // Persist Payment transaction record if onboarded with paid membership
    if (amountPaid > 0 || (membershipPlan && membershipPlan !== 'No Active Plan')) {
      try {
        const invId = `INV-MEM-${String(newUser._id).slice(-6).toUpperCase()}`;
        const newPayment = new Payment({
          invoiceId: invId,
          userId: newUser._id,
          customerName: newUser.name,
          customerEmail: newUser.email,
          customerPhone: newUser.phone || '',
          type: 'Membership',
          planOrItem: newUser.membershipPlan,
          amount: newUser.amountPaid || amountPaid,
          paymentMethod: newUser.paymentMethod || paymentMethod || 'Cash',
          paymentStatus: 'Paid',
          date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        });
        await newPayment.save();
        console.log(`💳 Onboarding Payment recorded: ${invId} for ${newUser.name}`);
      } catch (payErr) {
        console.warn('Failed to record onboarding payment:', payErr.message);
      }
    }

    // Dispatch credentials email
    let emailStatus = { success: false };
    const portalUrl = req.get('origin') || process.env.PORTAL_URL || process.env.FRONTEND_URL || 'https://gym.speshway.site/';

    try {
      if (isStaff) {
        emailStatus = await sendStaffCredentialsEmail({
          to: newUser.email,
          name: newUser.name,
          email: newUser.email,
          password: assignedPassword,
          role: newUser.role,
          shift: newUser.shift,
          assignedRoom: newUser.assignedRoom,
          portalUrl,
        });
      } else {
        emailStatus = await sendWelcomeCredentialsEmail({
          to: newUser.email,
          name: newUser.name,
          email: newUser.email,
          password: assignedPassword,
          plan: newUser.membershipPlan,
          duration: newUser.membershipDuration,
          membershipExpiry: newUser.membershipExpiry,
          amountPaid: newUser.amountPaid,
          paymentMethod: newUser.paymentMethod,
          portalUrl,
        });
      }
    } catch (mailErr) {
      console.error('Failed to dispatch credentials email:', mailErr.message);
    }

    // Broadcast live socket event across all connected dashboards
    try {
      const normRole = normalizeRole(newUser.role);
      const userPayload = newUser.toObject();
      delete userPayload.password;
      if (normRole === ROLES.TRAINER) {
        emitSocketEvent('trainer:created', { trainer: userPayload });
        emitSocketEvent('staff:created', { staff: userPayload });
      } else if (normRole === ROLES.RECEPTIONIST || normRole === ROLES.ADMIN) {
        emitSocketEvent('staff:created', { staff: userPayload });
      }
      emitSocketEvent('userCreated', { user: userPayload });
    } catch (sockErr) {
      console.warn('Socket broadcast error in userController:', sockErr.message);
    }

    res.status(201).json({
      status: 'success',
      message: emailStatus?.success
        ? `${isStaff ? 'Staff account' : 'User'} created successfully and temporary login credentials sent to ${newUser.email}!`
        : `${isStaff ? 'Staff account' : 'User'} created successfully!`,
      emailSent: emailStatus?.success || false,
      temporaryPassword: assignedPassword,
      data: {
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        membershipPlan: newUser.membershipPlan,
        membershipStatus: newUser.membershipStatus,
        membershipExpiry: newUser.membershipExpiry,
        status: newUser.membershipStatus,
      },
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// PUT /api/users/:id - Update user profile details
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const isSelf = req.user && req.user._id && req.user._id.toString() === id;
    const callerRole = req.user ? normalizeRole(req.user.role) : null;
    const isSuperAdmin = callerRole === ROLES.SUPER_ADMIN;
    const isAdmin = callerRole === ROLES.SUPER_ADMIN || callerRole === ROLES.ADMIN;
    const isReceptionist = callerRole === ROLES.RECEPTIONIST;

    if (!isSelf && !isAdmin && !isReceptionist) {
      return res.status(403).json({ status: 'error', message: 'Forbidden: You can only update your own profile.' });
    }

    const {
      name,
      email,
      phone,
      avatar,
      dob,
      gender,
      address,
      height,
      weight,
      bodyFat,
      bloodGroup,
      specialization,
      shift,
      status,
      role,
      activities,
      branchId,
      assignedTrainer,
      assignedTrainerName,
      assignedSlot,
      assignedDays,
      trainingSlot,
      trainingDays,
      trainingGoal,
      ...otherFields
    } = req.body;

    // Prevent Mass Assignment: Non-admins cannot alter unlisted/privileged fields
    const updateFields = isAdmin ? { ...otherFields } : {};
    delete updateFields.password;
    if (!isAdmin) {
      delete updateFields.role;
      delete updateFields.membershipStatus;
      delete updateFields.membershipPlan;
      delete updateFields.membershipExpiry;
      delete updateFields.amountPaid;
      delete updateFields.status;
    }

    if (name) updateFields.name = name;
    if (email) updateFields.email = email.toLowerCase().trim();
    if (phone !== undefined) updateFields.phone = phone;
    if (avatar !== undefined) updateFields.avatar = avatar;
    if (dob !== undefined) updateFields.dob = dob;
    if (gender !== undefined) updateFields.gender = gender;
    if (address !== undefined) updateFields.address = address;
    if (height !== undefined) updateFields.height = height;
    if (weight !== undefined) updateFields.weight = weight;
    if (bodyFat !== undefined) updateFields.bodyFat = bodyFat;
    if (bloodGroup !== undefined) updateFields.bloodGroup = bloodGroup;

    // Admin, Super Admin, and Receptionist can assign trainers and coaching slots
    if (isAdmin || isReceptionist) {
      if (assignedTrainer !== undefined) {
        updateFields.assignedTrainer =
          assignedTrainer && mongoose.Types.ObjectId.isValid(assignedTrainer) ? assignedTrainer : null;
      }
      if (assignedTrainerName !== undefined) updateFields.assignedTrainerName = assignedTrainerName;
      if (assignedSlot !== undefined || trainingSlot !== undefined) {
        updateFields.assignedSlot = assignedSlot !== undefined ? assignedSlot : trainingSlot;
      }
      if (assignedDays !== undefined || trainingDays !== undefined) {
        updateFields.assignedDays = assignedDays !== undefined ? assignedDays : trainingDays;
      }
      if (trainingGoal !== undefined) updateFields.trainingGoal = trainingGoal;
    }

    // Only Admin/Super Admin can update operational fields
    if (isAdmin) {
      if (specialization) updateFields.specialization = specialization;
      if (shift) updateFields.shift = shift;
      if (status) updateFields.membershipStatus = status;
      if (activities && Array.isArray(activities)) updateFields.activities = activities;
      if (branchId) updateFields.branchId = branchId;
    }

    // Role changes are strictly protected:
    // Only SUPER_ADMIN can assign/modify roles to SUPER_ADMIN or ADMIN.
    // ADMIN can only manage RECEPTIONIST, TRAINER, CUSTOMER.
    if (role && isAdmin) {
      const targetRole = normalizeRole(role);
      if (targetRole === ROLES.SUPER_ADMIN && !isSuperAdmin) {
        return res.status(403).json({ status: 'error', message: 'Only SUPER_ADMIN can assign the SUPER_ADMIN role.' });
      }
      if (targetRole === ROLES.ADMIN && !isSuperAdmin) {
        return res.status(403).json({ status: 'error', message: 'Only SUPER_ADMIN can assign the ADMIN role.' });
      }
      updateFields.role = targetRole;
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ status: 'error', message: 'User not found (Invalid ID format)' });
    }

    // Enforce 1-trainer-per-athlete: prevent assigning a new trainer if already assigned to another trainer
    if (isAdmin || isReceptionist) {
      const incomingTrainerId =
        assignedTrainer && mongoose.Types.ObjectId.isValid(assignedTrainer) ? String(assignedTrainer) : '';
      const incomingTrainerName = (assignedTrainerName || '').trim();
      const isAssigningTrainer =
        Boolean(incomingTrainerId) ||
        (incomingTrainerName !== '' &&
          !['none', 'unassigned', 'none (self workout)'].includes(incomingTrainerName.toLowerCase()));

      if (isAssigningTrainer) {
        const existingUser = await User.findById(id).select('assignedTrainer assignedTrainerName name').lean();
        if (existingUser) {
          const curId = existingUser.assignedTrainer ? String(existingUser.assignedTrainer) : '';
          const curName = (existingUser.assignedTrainerName || '').trim();
          const hasExisting =
            Boolean(curId) ||
            (curName !== '' && !['none', 'unassigned', 'none (self workout)'].includes(curName.toLowerCase()));

          const sameTrainer =
            (curId && incomingTrainerId && curId === incomingTrainerId) ||
            (curName && incomingTrainerName && curName.toLowerCase() === incomingTrainerName.toLowerCase());

          if (hasExisting && !sameTrainer) {
            return res.status(409).json({
              status: 'error',
              message: `${existingUser.name || 'Athlete'} is already assigned to Coach ${curName || 'another trainer'}. Unassign them first before assigning a new trainer.`,
            });
          }
        }
      }
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true }
    ).select('-password');

    if (!updated) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    try {
      const normRole = normalizeRole(updated.role);
      const userPayload = updated.toObject ? updated.toObject() : updated;
      if (normRole === ROLES.TRAINER) {
        emitSocketEvent('trainer:updated', { trainer: userPayload });
        if (updateFields.status || updateFields.membershipStatus) {
          emitSocketEvent('trainer:statusChanged', { trainerId: updated._id, status: updated.status });
        }
      }
      emitSocketEvent('staff:updated', { staff: userPayload });
      emitSocketEvent('userUpdated', { user: userPayload });
      emitToUser(updated._id, 'user:updated', { user: userPayload });
      if (updateFields.assignedTrainer !== undefined || updateFields.assignedTrainerName !== undefined) {
        emitToUser(updated._id, 'trainer:assigned', {
          user: userPayload,
          trainerId: updated.assignedTrainer || null,
          trainerName: updated.assignedTrainerName || '',
        });
      }
    } catch (sockErr) {
      console.warn('Socket update broadcast error:', sockErr.message);
    }

    res.status(200).json({
      status: 'success',
      message: 'User updated successfully',
      data: updated,
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ status: 'error', message: error.message || 'Failed to update user' });
  }
};

// DELETE /api/users/:id - Delete a user from MongoDB (Protected: Admin only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ status: 'error', message: 'User not found (Invalid ID format)' });
    }

    // Prevent admin from deleting own account
    if (req.user && req.user._id && req.user._id.toString() === id) {
      return res.status(400).json({ status: 'error', message: 'You cannot delete your own admin account.' });
    }

    const deletedUser = await User.findByIdAndDelete(id);

    try {
      if (deletedUser && normalizeRole(deletedUser.role) === ROLES.TRAINER) {
        emitSocketEvent('trainer:deleted', { trainerId: id, name: deletedUser.name });
      }
      emitSocketEvent('staff:deleted', { staffId: id });
      emitSocketEvent('userDeleted', { userId: id });
    } catch (sockErr) {
      console.warn('Socket delete broadcast error:', sockErr.message);
    }

    res.status(200).json({
      status: 'success',
      message: 'User deleted successfully from database',
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// POST /api/users/:id/resend-credentials - Resend temporary login credentials email
const resendCredentials = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const normalizedRole = normalizeRole(user.role);
    let newTempPassword;
    if (normalizedRole === ROLES.TRAINER) {
      newTempPassword = `PamsCoach@${randomCode}`;
    } else if (normalizedRole === ROLES.RECEPTIONIST) {
      newTempPassword = `PamsDesk@${randomCode}`;
    } else if (normalizedRole === ROLES.ADMIN) {
      newTempPassword = `PamsAdmin@${randomCode}`;
    } else if (normalizedRole === ROLES.SUPER_ADMIN) {
      newTempPassword = `PamsSuper@${randomCode}`;
    } else {
      newTempPassword = `PamsPass@${randomCode}`;
    }

    user.password = newTempPassword;
    await user.save();

    const isStaff = normalizedRole === ROLES.TRAINER || normalizedRole === ROLES.RECEPTIONIST || normalizedRole === ROLES.ADMIN || normalizedRole === ROLES.SUPER_ADMIN;
    const portalUrl = req.get('origin') || process.env.PORTAL_URL || process.env.FRONTEND_URL || 'https://gym.speshway.site/';

    let emailStatus = { success: false };
    if (isStaff) {
      emailStatus = await sendStaffCredentialsEmail({
        to: user.email,
        name: user.name,
        email: user.email,
        password: newTempPassword,
        role: user.role,
        shift: user.shift,
        assignedRoom: user.assignedRoom,
        portalUrl,
      });
    } else {
      emailStatus = await sendWelcomeCredentialsEmail({
        to: user.email,
        name: user.name,
        email: user.email,
        password: newTempPassword,
        plan: user.membershipPlan,
        duration: user.membershipDuration,
        membershipExpiry: user.membershipExpiry,
        amountPaid: user.amountPaid,
        paymentMethod: user.paymentMethod,
        portalUrl,
      });
    }

    return res.status(200).json({
      status: 'success',
      message: emailStatus.success
        ? `Credentials email sent successfully to ${user.email}!`
        : `Generated new password for ${user.email}, but email sending failed.`,
      emailSent: emailStatus.success,
      temporaryPassword: newTempPassword,
    });
  } catch (error) {
    console.error('Resend credentials error:', error);
    return res.status(500).json({ status: 'error', message: error.message });
  }
};

const getPublicTrainers = async (req, res) => {
  try {
    const { assignedService } = req.query;
    const query = { role: ROLES.TRAINER };

    const dummyEmails = ['trainer@titangym.com'];
    const dummyNames = [
      'marcus vance', 'vikram singh', 'vikram rajput', 'ananya roy',
      'rohit sharma', 'priya nair', 'kabir mehta', 'sneha verma',
      'arjun kapoor', 'david miller', 'elena rostova', 'rahul sharma',
    ];

    if (assignedService === 'sports') {
      query.$or = [
        { assignedService: { $regex: /sport|badminton|cricket|football|tennis|swim|pickleball|basketball/i } },
        { adminDomain: 'sports' },
        { department: { $regex: /sport/i } },
        { specialization: { $regex: /badminton|cricket|football|tennis|swim|basketball|pickleball|bwf|bcci|uefa|sport/i } },
      ];
    }

    const rawTrainers = await User.find(query)
      .select('name email specialization shift avatar assignedService adminDomain activities createdAt')
      .sort({ createdAt: -1 })
      .lean();

    const trainers = rawTrainers
      .filter((t) => {
        const em = (t.email || '').toLowerCase().trim();
        const nm = (t.name || '').toLowerCase().trim();
        return !dummyEmails.includes(em) && !dummyNames.includes(nm);
      })
      .map((t, idx) => ({
        id: String(t._id),
        _id: String(t._id),
        displayId: `TRN-${501 + idx}`,
        name: t.name,
        email: t.email,
        specialization: t.specialization || 'Certified Sports Coach',
        spec: t.specialization || 'Certified Sports Coach',
        shift: t.shift || '06:00 AM - 02:00 PM',
        avatar: t.avatar || '',
        assignedService: t.assignedService || 'sports',
        activities: Array.isArray(t.activities) ? t.activities : [],
      }));

    return res.status(200).json({ status: 'success', data: trainers });
  } catch (error) {
    console.error('Get public trainers error:', error);
    return res.status(500).json({ status: 'error', message: error.message });
  }
};

module.exports = {
  getAllUsers,
  getPublicTrainers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  resendCredentials,
};
