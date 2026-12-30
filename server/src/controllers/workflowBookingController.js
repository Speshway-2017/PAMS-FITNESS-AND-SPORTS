const mongoose = require('mongoose');
const { Booking, BookingHistory, Court, Message, User } = require('../models');
const {
  BOOKING_STATUSES,
  ACTIVE_LOCKED_STATUSES,
  toLegacyStatus,
  normalizeTrainingCategory,
} = require('../constants/bookingStatuses');
const { ROLES, normalizeRole } = require('../constants/roles');
const { emitSocketEvent, emitToUser, emitToAdmins } = require('../socket');
const {
  createAndEmitNotification,
  notifyAdmins,
  recordBookingHistory,
} = require('../utils/notificationHelper');
const {
  resolveCanonicalTrainer,
  normalizeSlotKey,
  normalizeDateKey,
  findTrainerSlotConflict,
} = require('../utils/trainerResolver');

const generateBookingCode = (isSports) => {
  const prefix = isSports ? 'BKG-SP' : 'BKG-GYM';
  return `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;
};

const parseBookingDateObj = (rawDate) => {
  if (!rawDate) return null;
  const s = String(rawDate).trim();
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  const parsed = new Date(s);
  return isNaN(parsed.getTime()) ? null : parsed;
};

const isPastCalendarDate = (rawDate) => {
  const d = parseBookingDateObj(rawDate);
  if (!d) return false;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return targetDay < todayStart;
};

const findBookingByIdOrCode = async (idOrCode) => {
  if (!idOrCode) return null;
  if (mongoose.Types.ObjectId.isValid(idOrCode)) {
    const byId = await Booking.findById(idOrCode);
    if (byId) return byId;
  }
  return await Booking.findOne({ bookingId: idOrCode });
};

const updateCourtSlotState = async ({ courtId, courtName, date, timeSlot, status, bookingId }) => {
  try {
    let court = null;
    if (courtId && mongoose.Types.ObjectId.isValid(courtId)) {
      court = await Court.findById(courtId);
    } else if (courtName) {
      court = await Court.findOne({ name: new RegExp(`^${String(courtName).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
    }
    if (!court || !date || !timeSlot) return;

    const dateKey = normalizeDateKey(date);
    if (!court.slotAvailability || !(court.slotAvailability instanceof Map)) {
      court.slotAvailability = new Map(Object.entries(court.slotAvailability || {}));
    }
    const daySlots = court.slotAvailability.get(dateKey) || {};
    if (status === 'available') {
      delete daySlots[timeSlot];
    } else {
      daySlots[timeSlot] = {
        status,
        bookingId: bookingId ? String(bookingId) : undefined,
        updatedAt: new Date(),
      };
    }
    court.slotAvailability.set(dateKey, daySlots);
    await court.save();

    emitSocketEvent('court:availabilityChanged', {
      courtId: court._id,
      courtName: court.name,
      date: dateKey,
      slot: timeSlot,
      status,
    });
  } catch (err) {
    console.warn('[WorkflowBooking] Court slot update skipped:', err.message);
  }
};

const attachHistoriesAndUsers = async (bookings, currentUserId = null) => {
  if (!Array.isArray(bookings) || bookings.length === 0) return [];
  const bookingIds = bookings.map((b) => b._id);

  const [histories, unreadMessages] = await Promise.all([
    BookingHistory.find({ bookingId: { $in: bookingIds } }).sort({ createdAt: 1 }).lean(),
    currentUserId
      ? Message.find({
          bookingId: { $in: bookingIds },
          receiverId: currentUserId,
          readStatus: false,
        })
          .select('bookingId')
          .lean()
      : Promise.resolve([]),
  ]);

  const historyMap = new Map();
  histories.forEach((h) => {
    const key = String(h.bookingId);
    if (!historyMap.has(key)) historyMap.set(key, []);
    historyMap.get(key).push(h);
  });

  const unreadMap = new Map();
  unreadMessages.forEach((m) => {
    const key = String(m.bookingId);
    unreadMap.set(key, (unreadMap.get(key) || 0) + 1);
  });

  return bookings.map((b) => {
    const obj = typeof b.toObject === 'function' ? b.toObject() : { ...b };
    const idStr = String(obj._id);
    return {
      ...obj,
      bookingStatus: obj.bookingStatus || (obj.status === 'confirmed' ? BOOKING_STATUSES.CONFIRMED : obj.status === 'completed' ? BOOKING_STATUSES.COMPLETED : obj.status === 'cancelled' ? BOOKING_STATUSES.CANCELLED : BOOKING_STATUSES.PENDING_APPROVAL),
      history: historyMap.get(idStr) || [],
      unreadMessageCount: unreadMap.get(idStr) || 0,
    };
  });
};

// @desc    GET /api/bookings/slots-status
// @access  Private / Authenticated
const getWorkflowSlotsStatus = async (req, res) => {
  try {
    const { date, category, trainingCategory, program, trainerId } = req.query;
    const targetDateKey = normalizeDateKey(date || new Date());

    const query = {
      bookingStatus: { $in: ACTIVE_LOCKED_STATUSES },
    };
    const catNorm = category || trainingCategory ? normalizeTrainingCategory(category || trainingCategory) : null;
    if (catNorm) {
      query.category = catNorm.category;
    }

    const activeBookings = await Booking.find(query)
      .select('date bookingDate timeSlot trainerId user userId customerEmail trainingProgram bookingStatus facilityCourt')
      .lean();

    const dayBookings = activeBookings.filter((b) => normalizeDateKey(b.bookingDate || b.date) === targetDateKey);

    const lockedSlotsByProgram = [];
    const lockedSlotsByTrainer = [];
    const myBookedSlots = [];
    const reqUid = req.user?._id ? String(req.user._id) : '';
    const reqEmail = String(req.user?.email || '').toLowerCase();

    dayBookings.forEach((b) => {
      const slotKey = normalizeSlotKey(b.timeSlot);
      if (program && String(b.trainingProgram || '').toLowerCase() === String(program).toLowerCase()) {
        lockedSlotsByProgram.push(slotKey);
      }
      if (trainerId && String(b.trainerId || '') === String(trainerId)) {
        lockedSlotsByTrainer.push(slotKey);
      }
      const bUid = String(b.userId || b.user || '');
      const bEmail = String(b.customerEmail || '').toLowerCase();
      if ((reqUid && bUid === reqUid) || (reqEmail && bEmail === reqEmail)) {
        myBookedSlots.push(slotKey);
      }
    });

    return res.status(200).json({
      success: true,
      data: {
        date: targetDateKey,
        lockedSlotsByProgram: Array.from(new Set(lockedSlotsByProgram)),
        lockedSlotsByTrainer: Array.from(new Set(lockedSlotsByTrainer)),
        myBookedSlots: Array.from(new Set(myBookedSlots)),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    POST /api/bookings
// @access  Private (Customer / Admin)
const createWorkflowBooking = async (req, res) => {
  try {
    const {
      trainingCategory,
      category,
      trainingProgram,
      activity,
      bookingDate,
      date,
      timeSlot,
      selectedSlot,
      trainingType,
      preferredTrainerId,
      preferredTrainerName,
      requirements,
      notes,
      facilityCourt,
      courtId,
      courtName,
      amount,
      paymentMethod,
    } = req.body;

    const rawDate = bookingDate || date;
    const rawSlot = (timeSlot || selectedSlot || '').trim();
    const rawProgram = (trainingProgram || activity || '').trim();
    const catMeta = normalizeTrainingCategory(trainingCategory || category);

    if (!rawDate || !rawSlot || !rawProgram) {
      return res.status(400).json({
        success: false,
        message: 'Training program, booking date, and time slot are all required.',
      });
    }

    if (isPastCalendarDate(rawDate)) {
      return res.status(400).json({
        success: false,
        message: 'Booking past calendar dates is not allowed. Please select today or an upcoming date.',
      });
    }

    const userDoc = req.user;
    const finalUserId = userDoc?._id || null;
    const finalName = String(req.body.customerName || userDoc?.name || 'Member').trim();
    const finalEmail = String(req.body.customerEmail || userDoc?.email || '').toLowerCase().trim();
    const finalPhone = String(req.body.customerPhone || userDoc?.phone || '').trim();

    if (!finalEmail) {
      return res.status(400).json({ success: false, message: 'Customer email is required for booking.' });
    }

    const targetDateKey = normalizeDateKey(rawDate);
    const targetSlotKey = normalizeSlotKey(rawSlot);

    // 1. Prevent duplicate booking by same customer on same date & time slot
    const existingActive = await Booking.find({
      bookingStatus: { $in: ACTIVE_LOCKED_STATUSES },
    })
      .select('user userId customerEmail date bookingDate timeSlot trainerId preferredTrainerId facilityCourt courtId')
      .lean();

    const sameDayBookings = existingActive.filter((b) => normalizeDateKey(b.bookingDate || b.date) === targetDateKey);

    const userDup = sameDayBookings.find((b) => {
      const sameUser = (finalUserId && String(b.userId || b.user || '') === String(finalUserId)) ||
        String(b.customerEmail || '').toLowerCase() === finalEmail;
      return sameUser && normalizeSlotKey(b.timeSlot) === targetSlotKey;
    });

    if (userDup) {
      return res.status(409).json({
        success: false,
        message: `You already have an active booking for ${rawSlot} on ${targetDateKey}. Please choose another time slot.`,
      });
    }

    // 2. If preferred trainer selected, verify trainer isn't already booked in that date/slot
    let resolvedPreferredTrainer = null;
    if (preferredTrainerId && mongoose.Types.ObjectId.isValid(preferredTrainerId)) {
      resolvedPreferredTrainer = await resolveCanonicalTrainer(preferredTrainerId);
      if (resolvedPreferredTrainer) {
        const expectedCat = catMeta.category === 'sports' ? 'sports' : 'gym';
        if (resolvedPreferredTrainer.category !== expectedCat) {
          return res.status(400).json({
            success: false,
            message: `Selected trainer (${resolvedPreferredTrainer.name}) belongs to ${resolvedPreferredTrainer.trainingCategory}, not ${catMeta.trainingCategory}.`,
          });
        }
        const trainerBusy = await findTrainerSlotConflict({
          trainerId: resolvedPreferredTrainer.userId,
          date: targetDateKey,
          timeSlot: rawSlot,
        });
        if (trainerBusy) {
          return res.status(409).json({
            success: false,
            message: `Preferred trainer ${resolvedPreferredTrainer.name} is already booked at ${rawSlot} on ${targetDateKey}.`,
          });
        }
      }
    }

    // 3. If specific Sports Court is selected, prevent court double-booking
    if (courtId && mongoose.Types.ObjectId.isValid(courtId)) {
      const courtBusy = sameDayBookings.find(
        (b) => String(b.courtId || '') === String(courtId) && normalizeSlotKey(b.timeSlot) === targetSlotKey
      );
      if (courtBusy) {
        return res.status(409).json({
          success: false,
          message: `The selected court is already booked for ${rawSlot} on ${targetDateKey}.`,
        });
      }
    }

    const parsedDate = parseBookingDateObj(rawDate) || new Date();
    const isAdminCreated =
      req.body.bookingStatus &&
      [ROLES.ADMIN, ROLES.SUPER_ADMIN, ROLES.RECEPTIONIST].includes(normalizeRole(userDoc?.role));

    const initialBookingStatus = isAdminCreated
      ? req.body.bookingStatus
      : BOOKING_STATUSES.PENDING_APPROVAL;

    const bookingCode = generateBookingCode(catMeta.category === 'sports');

    const booking = await Booking.create({
      bookingId: bookingCode,
      user: finalUserId,
      userId: finalUserId,
      customerName: finalName,
      customerEmail: finalEmail,
      customerPhone: finalPhone,
      trainingCategory: catMeta.trainingCategory,
      category: catMeta.category,
      discipline: catMeta.discipline,
      trainingProgram: rawProgram,
      activity: rawProgram,
      sport: catMeta.category === 'sports' ? rawProgram : '',
      trainingType: trainingType || '1-on-1 Personal Training',
      preferredTrainerId: resolvedPreferredTrainer ? resolvedPreferredTrainer.userId : null,
      preferredTrainerName: resolvedPreferredTrainer ? resolvedPreferredTrainer.name : (preferredTrainerName || ''),
      facilityCourt:
        facilityCourt ||
        courtName ||
        (catMeta.category === 'sports' ? `${rawProgram} Arena` : 'Main Strength & Conditioning Studio'),
      courtId: courtId && mongoose.Types.ObjectId.isValid(courtId) ? courtId : undefined,
      courtName: courtName || '',
      date: targetDateKey,
      bookingDate: parsedDate,
      timeSlot: rawSlot,
      amount: Number(amount) || (catMeta.category === 'sports' ? 700 : 499),
      paymentMethod: paymentMethod || 'Online / Pending',
      paymentStatus: isAdminCreated ? (req.body.paymentStatus || 'paid') : 'pending',
      status: toLegacyStatus(initialBookingStatus),
      bookingStatus: initialBookingStatus,
      adminApproval: {
        status: initialBookingStatus === BOOKING_STATUSES.CONFIRMED || initialBookingStatus === BOOKING_STATUSES.APPROVED ? 'approved' : 'pending',
      },
      trainerAcceptance: { status: 'pending' },
      requirements: String(requirements || notes || '').trim(),
      notes: String(requirements || notes || '').trim(),
      bookingType: catMeta.category === 'sports' ? 'sports' : 'fitness',
    });

    await recordBookingHistory({
      bookingId: booking._id,
      previousStatus: '',
      newStatus: initialBookingStatus,
      updatedBy: finalUserId,
      updatedByName: finalName,
      updatedByRole: normalizeRole(userDoc?.role || ROLES.CUSTOMER),
      remarks: requirements
        ? `Slot booking submitted (${rawProgram} • ${rawSlot}). Requirements: ${String(requirements).trim()}`
        : `Slot booking submitted for ${rawProgram} on ${targetDateKey} (${rawSlot}).`,
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('userId', 'name email phone avatar profileImage role')
      .populate('trainerId', 'name email phone avatar profileImage specialization experience rating')
      .lean();
    const [enriched] = await attachHistoriesAndUsers([populatedBooking], finalUserId);

    // Notifications: User + Admins
    if (finalUserId) {
      await createAndEmitNotification({
        recipientId: finalUserId,
        recipientRole: 'CUSTOMER',
        title: 'Booking Submitted Successfully',
        description: `Your ${catMeta.trainingCategory} request for ${rawProgram} on ${targetDateKey} (${rawSlot}) is Pending Admin Approval.`,
        notificationType: 'booking_submitted',
        bookingId: booking._id,
        bookingCode: booking.bookingId,
      });
    }

    await notifyAdmins({
      title: 'New Booking Request',
      description: `${finalName} requested ${rawProgram} (${catMeta.trainingCategory}) on ${targetDateKey} at ${rawSlot}.`,
      notificationType: 'booking_submitted',
      bookingId: booking._id,
      bookingCode: booking.bookingId,
      category: catMeta.category,
    });

    emitSocketEvent('booking:created', { booking: enriched });
    emitToAdmins('booking:new', { booking: enriched });
    if (finalUserId) {
      emitToUser(finalUserId, 'booking:statusUpdated', { booking: enriched });
    }

    return res.status(201).json({
      success: true,
      message: 'Booking submitted and sent for Admin approval.',
      data: enriched,
    });
  } catch (error) {
    console.error('[WorkflowBooking] createWorkflowBooking error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    GET /api/bookings/my-bookings
// @access  Private (Customer)
const getMyWorkflowBookings = async (req, res) => {
  try {
    const uid = req.user._id;
    const email = String(req.user.email || '').toLowerCase().trim();
    const bookings = await Booking.find({
      $or: [{ userId: uid }, { user: uid }, ...(email ? [{ customerEmail: email }] : [])],
    })
      .populate('trainerId', 'name email phone avatar profileImage specialization experience rating shift')
      .populate('userId', 'name email phone avatar profileImage')
      .sort({ createdAt: -1 })
      .lean();

    const enriched = await attachHistoriesAndUsers(bookings, uid);
    return res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    GET /api/bookings/all
// @access  Private (Admin / SuperAdmin / Receptionist)
const getAllWorkflowBookings = async (req, res) => {
  try {
    const { category, status, bookingStatus, search } = req.query;
    const query = {};

    const cat = String(category || '').toLowerCase().trim();
    if (cat === 'gym' || cat === 'fitness') {
      query.$or = [
        { category: 'fitness' },
        { trainingCategory: /gym|fitness/i },
      ];
    } else if (cat === 'sports') {
      query.$or = [
        { category: 'sports' },
        { trainingCategory: /sport/i },
      ];
    }

    const filterStatus = bookingStatus || status;
    if (filterStatus && filterStatus !== 'all') {
      query.bookingStatus = filterStatus;
    }

    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const searchOr = [
        { bookingId: rx },
        { customerName: rx },
        { customerEmail: rx },
        { customerPhone: rx },
        { trainingProgram: rx },
        { activity: rx },
        { trainerAssigned: rx },
      ];
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchOr }];
        delete query.$or;
      } else {
        query.$or = searchOr;
      }
    }

    const bookings = await Booking.find(query)
      .populate('userId', 'name email phone avatar profileImage role')
      .populate('user', 'name email phone avatar profileImage role')
      .populate('trainerId', 'name email phone avatar profileImage specialization experience rating shift')
      .sort({ createdAt: -1 })
      .lean();

    // Never pass unread private message counts or messages to Admin
    const enriched = await attachHistoriesAndUsers(bookings, null);
    return res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    GET /api/bookings/:id
// @access  Private (Customer owner, Assigned Trainer, or Admin)
const getWorkflowBookingById = async (req, res) => {
  try {
    const rawBooking = await findBookingByIdOrCode(req.params.id);
    if (!rawBooking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const uid = String(req.user._id);
    const normRole = normalizeRole(req.user.role);
    const isAdmin = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST].includes(normRole);
    const isOwner = String(rawBooking.userId || rawBooking.user || '') === uid ||
      String(rawBooking.customerEmail || '').toLowerCase() === String(req.user.email || '').toLowerCase();
    const isAssignedTrainer = String(rawBooking.trainerId || '') === uid;

    if (!isAdmin && !isOwner && !isAssignedTrainer) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this booking.' });
    }

    const populated = await Booking.findById(rawBooking._id)
      .populate('userId', 'name email phone avatar profileImage')
      .populate('trainerId', 'name email phone avatar profileImage specialization experience rating shift')
      .lean();

    const [enriched] = await attachHistoriesAndUsers([populated], isAdmin ? null : req.user._id);
    return res.status(200).json({ success: true, data: enriched });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    PUT /api/bookings/:id/approve
// @access  Private (Admin / SuperAdmin / Receptionist)
const approveBooking = async (req, res) => {
  try {
    const booking = await findBookingByIdOrCode(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const prevStatus = booking.bookingStatus || BOOKING_STATUSES.PENDING_APPROVAL;
    if ([BOOKING_STATUSES.CANCELLED, BOOKING_STATUSES.REJECTED, BOOKING_STATUSES.COMPLETED].includes(prevStatus)) {
      return res.status(400).json({ success: false, message: `Cannot approve a booking with status "${prevStatus}".` });
    }

    const remarks = String(req.body?.remarks || req.body?.notes || 'Booking approved by admin.').trim();
    booking.bookingStatus = BOOKING_STATUSES.APPROVED;
    booking.status = toLegacyStatus(BOOKING_STATUSES.APPROVED);
    booking.adminApproval = {
      status: 'approved',
      reviewedBy: req.user._id,
      reviewedByName: req.user.name,
      reviewedAt: new Date(),
      remarks,
    };
    await booking.save();

    await recordBookingHistory({
      bookingId: booking._id,
      previousStatus: prevStatus,
      newStatus: BOOKING_STATUSES.APPROVED,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: normalizeRole(req.user.role),
      remarks,
    });

    const populated = await Booking.findById(booking._id)
      .populate('userId', 'name email phone avatar profileImage')
      .populate('trainerId', 'name email phone avatar profileImage specialization experience rating')
      .lean();
    const [enriched] = await attachHistoriesAndUsers([populated], null);

    const customerUid = booking.userId || booking.user;
    if (customerUid) {
      await createAndEmitNotification({
        recipientId: customerUid,
        recipientRole: 'CUSTOMER',
        title: 'Booking Approved by Admin',
        description: `Your booking (${booking.bookingId}) for ${booking.trainingProgram || booking.activity} on ${booking.date} (${booking.timeSlot}) was approved. A trainer will be assigned shortly.`,
        notificationType: 'booking_approved',
        bookingId: booking._id,
        bookingCode: booking.bookingId,
      });
      emitToUser(customerUid, 'booking:statusUpdated', { booking: enriched });
    }

    emitSocketEvent('booking:updated', { booking: enriched });
    emitToAdmins('booking:updated', { booking: enriched });

    return res.status(200).json({
      success: true,
      message: 'Booking approved. You can now assign an available trainer.',
      data: enriched,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    PUT /api/bookings/:id/reject
// @access  Private (Admin / SuperAdmin / Assigned Trainer)
const rejectBooking = async (req, res) => {
  try {
    const booking = await findBookingByIdOrCode(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const normRole = normalizeRole(req.user.role);
    const isAdmin = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST].includes(normRole);
    const isAssignedTrainer = String(booking.trainerId || '') === String(req.user._id);

    if (!isAdmin && !isAssignedTrainer) {
      return res.status(403).json({ success: false, message: 'Only Admin or the assigned Trainer can reject this booking.' });
    }

    const reason = String(req.body?.reason || req.body?.remarks || '').trim();
    if (isAssignedTrainer && !isAdmin && !reason) {
      return res.status(400).json({ success: false, message: 'Please provide a reason when rejecting an assigned booking.' });
    }

    const prevStatus = booking.bookingStatus || BOOKING_STATUSES.PENDING_APPROVAL;
    booking.bookingStatus = BOOKING_STATUSES.REJECTED;
    booking.status = toLegacyStatus(BOOKING_STATUSES.REJECTED);

    if (isAssignedTrainer && !isAdmin) {
      booking.trainerAcceptance = {
        status: 'rejected',
        respondedBy: req.user._id,
        respondedByName: req.user.name,
        respondedAt: new Date(),
        reason: reason || 'Trainer unavailable for selected slot.',
      };
    } else {
      booking.adminApproval = {
        status: 'rejected',
        reviewedBy: req.user._id,
        reviewedByName: req.user.name,
        reviewedAt: new Date(),
        remarks: reason || 'Booking declined by admin.',
      };
    }
    await booking.save();

    await recordBookingHistory({
      bookingId: booking._id,
      previousStatus: prevStatus,
      newStatus: BOOKING_STATUSES.REJECTED,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: normRole,
      remarks: reason || (isAssignedTrainer ? 'Rejected by assigned trainer.' : 'Rejected by admin.'),
    });

    await updateCourtSlotState({
      courtId: booking.courtId,
      courtName: booking.courtName || booking.facilityCourt,
      date: booking.date,
      timeSlot: booking.timeSlot,
      status: 'available',
    });

    const populated = await Booking.findById(booking._id)
      .populate('userId', 'name email phone avatar profileImage')
      .populate('trainerId', 'name email phone avatar profileImage specialization experience rating')
      .lean();
    const [enriched] = await attachHistoriesAndUsers([populated], null);

    const customerUid = booking.userId || booking.user;
    if (isAssignedTrainer && !isAdmin) {
      if (customerUid) {
        await createAndEmitNotification({
          recipientId: customerUid,
          recipientRole: 'CUSTOMER',
          title: 'Trainer Rejected Booking',
          description: `Coach ${req.user.name} could not accept ${booking.trainingProgram || booking.activity} on ${booking.date}: ${reason}`,
          notificationType: 'trainer_rejected',
          bookingId: booking._id,
          bookingCode: booking.bookingId,
        });
        emitToUser(customerUid, 'booking:statusUpdated', { booking: enriched });
      }
      await notifyAdmins({
        title: 'Trainer Rejected Assignment',
        description: `Coach ${req.user.name} rejected booking ${booking.bookingId} (${booking.customerName}). Reason: ${reason}`,
        notificationType: 'trainer_rejected',
        bookingId: booking._id,
        bookingCode: booking.bookingId,
        category: booking.category,
      });
    } else {
      if (customerUid) {
        await createAndEmitNotification({
          recipientId: customerUid,
          recipientRole: 'CUSTOMER',
          title: 'Booking Request Rejected',
          description: `Your booking (${booking.bookingId}) was declined by Admin.${reason ? ` Reason: ${reason}` : ''}`,
          notificationType: 'booking_rejected',
          bookingId: booking._id,
          bookingCode: booking.bookingId,
        });
        emitToUser(customerUid, 'booking:statusUpdated', { booking: enriched });
      }
    }

    emitSocketEvent('booking:updated', { booking: enriched });
    return res.status(200).json({
      success: true,
      message: isAssignedTrainer && !isAdmin ? 'Booking rejected and user/admin notified.' : 'Booking rejected.',
      data: enriched,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    PUT /api/bookings/:id/assign-trainer
// @access  Private (Admin / SuperAdmin / Receptionist)
const assignTrainerToBooking = async (req, res) => {
  try {
    const { trainerId } = req.body;
    if (!trainerId) {
      return res.status(400).json({ success: false, message: 'trainerId is required.' });
    }

    const booking = await findBookingByIdOrCode(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if ([BOOKING_STATUSES.CANCELLED, BOOKING_STATUSES.REJECTED, BOOKING_STATUSES.COMPLETED].includes(booking.bookingStatus)) {
      return res.status(400).json({ success: false, message: `Cannot assign trainer to booking in "${booking.bookingStatus}" state.` });
    }

    const trainer = await resolveCanonicalTrainer(trainerId);
    if (!trainer) {
      return res.status(404).json({ success: false, message: 'Selected trainer account was not found.' });
    }

    // Strict category validation: Gym Training -> Gym Trainer, Sports Training -> Sports Trainer
    const isSportsBooking = booking.category === 'sports' || String(booking.trainingCategory || '').toLowerCase().includes('sport');
    const expectedCategory = isSportsBooking ? 'sports' : 'gym';
    if (trainer.category !== expectedCategory) {
      return res.status(400).json({
        success: false,
        message: `${trainer.name} is registered under ${trainer.trainingCategory} and cannot be assigned to a ${booking.trainingCategory} booking.`,
      });
    }

    // Prevent trainer double-booking on the same date + timeSlot
    const conflict = await findTrainerSlotConflict({
      trainerId: trainer.userId,
      date: booking.bookingDate || booking.date,
      timeSlot: booking.timeSlot,
      excludeBookingId: booking._id,
    });
    if (conflict) {
      return res.status(409).json({
        success: false,
        message: `${trainer.name} is already assigned to another session (${conflict.bookingId}) on ${booking.date} at ${booking.timeSlot}.`,
      });
    }

    const prevStatus = booking.bookingStatus || BOOKING_STATUSES.PENDING_APPROVAL;

    // Ensure adminApproval is marked approved if assigning directly
    if (booking.adminApproval?.status !== 'approved') {
      booking.adminApproval = {
        status: 'approved',
        reviewedBy: req.user._id,
        reviewedByName: req.user.name,
        reviewedAt: new Date(),
        remarks: 'Approved & assigned trainer by admin.',
      };
    }

    const previousTrainerId = booking.trainerId ? String(booking.trainerId) : '';
    const isReassignment = Boolean(previousTrainerId && previousTrainerId !== String(trainer.userId));

    booking.trainerId = trainer.userId;
    booking.trainerAssigned = trainer.name;
    booking.bookingStatus = BOOKING_STATUSES.TRAINER_ASSIGNED;
    booking.status = toLegacyStatus(BOOKING_STATUSES.TRAINER_ASSIGNED);
    booking.trainerAcceptance = {
      status: 'pending',
      respondedBy: null,
      respondedByName: '',
      respondedAt: null,
      reason: '',
    };
    await booking.save();

    const [, populated] = await Promise.all([
      recordBookingHistory({
        bookingId: booking._id,
        previousStatus: prevStatus,
        newStatus: BOOKING_STATUSES.TRAINER_ASSIGNED,
        updatedBy: req.user._id,
        updatedByName: req.user.name,
        updatedByRole: normalizeRole(req.user.role),
        remarks: `${isReassignment ? 'Reassigned to' : 'Assigned'} ${trainer.name} (${trainer.specialization}). Awaiting trainer acceptance; private chat enabled.`,
      }),
      Booking.findById(booking._id)
        .populate('userId', 'name email phone avatar profileImage')
        .populate('trainerId', 'name email phone avatar profileImage specialization experience rating shift')
        .lean(),
    ]);
    const [enriched] = await attachHistoriesAndUsers([populated], null);

    const customerUid = booking.userId || booking.user;
    await Promise.all([
      customerUid
        ? createAndEmitNotification({
            recipientId: customerUid,
            recipientRole: 'CUSTOMER',
            title: isReassignment ? 'Trainer Reassigned' : 'Trainer Assigned',
            description: `Coach ${trainer.name} (${trainer.specialization}) has been assigned to your ${booking.trainingProgram || booking.activity} session on ${booking.date} (${booking.timeSlot}). You can now message your trainer.`,
            notificationType: 'trainer_assigned',
            bookingId: booking._id,
            bookingCode: booking.bookingId,
          })
        : Promise.resolve(),
      createAndEmitNotification({
        recipientId: trainer.userId,
        recipientRole: 'TRAINER',
        title: 'New Booking Assigned',
        description: `You have been assigned to ${booking.customerName} for ${booking.trainingProgram || booking.activity} on ${booking.date} (${booking.timeSlot}).`,
        notificationType: 'trainer_assigned',
        bookingId: booking._id,
        bookingCode: booking.bookingId,
      }),
    ]);

    if (customerUid) {
      emitToUser(customerUid, 'trainer:assigned', { booking: enriched, trainer });
      emitToUser(customerUid, 'booking:statusUpdated', { booking: enriched });
    }
    if (isReassignment) {
      emitToUser(previousTrainerId, 'booking:updated', { booking: enriched });
      emitToUser(previousTrainerId, 'booking:statusUpdated', { booking: enriched });
    }
    emitToUser(trainer.userId, 'trainer:assigned', { booking: enriched, trainer });
    emitToUser(trainer.userId, 'booking:statusUpdated', { booking: enriched });

    emitSocketEvent('booking:updated', { booking: enriched });
    emitToAdmins('booking:updated', { booking: enriched });

    return res.status(200).json({
      success: true,
      message: `Trainer ${trainer.name} assigned successfully. User and trainer notified, and private chat is now active.`,
      data: enriched,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    PUT /api/bookings/:id/accept
// @access  Private (Assigned Trainer or SuperAdmin)
const acceptAssignedBooking = async (req, res) => {
  try {
    const booking = await findBookingByIdOrCode(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const normRole = normalizeRole(req.user.role);
    const isAssignedTrainer = String(booking.trainerId || '') === String(req.user._id);
    if (!isAssignedTrainer && normRole !== ROLES.SUPER_ADMIN) {
      return res.status(403).json({ success: false, message: 'Only the assigned trainer can accept this booking.' });
    }

    if (
      ![
        BOOKING_STATUSES.TRAINER_ASSIGNED,
        BOOKING_STATUSES.AWAITING_TRAINER_ACCEPTANCE,
        BOOKING_STATUSES.RESCHEDULED,
      ].includes(booking.bookingStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: `Booking cannot be accepted in status "${booking.bookingStatus}".`,
      });
    }

    // Re-verify no confirmed slot clash for trainer
    const conflict = await findTrainerSlotConflict({
      trainerId: booking.trainerId,
      date: booking.bookingDate || booking.date,
      timeSlot: booking.timeSlot,
      excludeBookingId: booking._id,
    });
    if (conflict) {
      return res.status(409).json({
        success: false,
        message: `Schedule conflict with booking ${conflict.bookingId} on ${booking.date} (${booking.timeSlot}).`,
      });
    }

    const prevStatus = booking.bookingStatus;
    booking.bookingStatus = BOOKING_STATUSES.CONFIRMED;
    booking.status = 'confirmed';
    booking.trainerAcceptance = {
      status: 'accepted',
      respondedBy: req.user._id,
      respondedByName: req.user.name,
      respondedAt: new Date(),
      reason: String(req.body?.remarks || 'Confirmed by trainer.').trim(),
    };
    await booking.save();

    await recordBookingHistory({
      bookingId: booking._id,
      previousStatus: prevStatus,
      newStatus: BOOKING_STATUSES.CONFIRMED,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: normRole,
      remarks: `Accepted & confirmed by Coach ${req.user.name}.`,
    });

    await updateCourtSlotState({
      courtId: booking.courtId,
      courtName: booking.courtName || booking.facilityCourt,
      date: booking.date,
      timeSlot: booking.timeSlot,
      status: 'booked',
      bookingId: booking.bookingId,
    });

    const populated = await Booking.findById(booking._id)
      .populate('userId', 'name email phone avatar profileImage')
      .populate('trainerId', 'name email phone avatar profileImage specialization experience rating shift')
      .lean();
    const [enriched] = await attachHistoriesAndUsers([populated], null);

    const customerUid = booking.userId || booking.user;
    if (customerUid) {
      await createAndEmitNotification({
        recipientId: customerUid,
        recipientRole: 'CUSTOMER',
        title: 'Trainer Accepted Booking',
        description: `Coach ${req.user.name} confirmed your ${booking.trainingProgram || booking.activity} session on ${booking.date} (${booking.timeSlot}).`,
        notificationType: 'trainer_accepted',
        bookingId: booking._id,
        bookingCode: booking.bookingId,
      });
      emitToUser(customerUid, 'booking:confirmed', { booking: enriched });
      emitToUser(customerUid, 'booking:statusUpdated', { booking: enriched });
    }

    emitSocketEvent('booking:updated', { booking: enriched });
    emitSocketEvent('bookingConfirmed', { booking: enriched });
    emitToAdmins('booking:updated', { booking: enriched });

    return res.status(200).json({
      success: true,
      message: 'Booking accepted and confirmed.',
      data: enriched,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    PUT /api/bookings/:id/reschedule
// @access  Private (Customer owner, Assigned Trainer, or Admin)
const rescheduleBooking = async (req, res) => {
  try {
    const booking = await findBookingByIdOrCode(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const normRole = normalizeRole(req.user.role);
    const uid = String(req.user._id);
    const isAdmin = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST].includes(normRole);
    const isOwner = String(booking.userId || booking.user || '') === uid ||
      String(booking.customerEmail || '').toLowerCase() === String(req.user.email || '').toLowerCase();
    const isAssignedTrainer = String(booking.trainerId || '') === uid;

    if (!isAdmin && !isOwner && !isAssignedTrainer) {
      return res.status(403).json({ success: false, message: 'Not authorized to reschedule this booking.' });
    }

    const rawNewDate = req.body?.bookingDate || req.body?.date || req.body?.proposedDate;
    const rawNewSlot = String(req.body?.timeSlot || req.body?.proposedTimeSlot || '').trim();
    const reason = String(req.body?.reason || req.body?.remarks || '').trim();

    if (!rawNewDate || !rawNewSlot) {
      return res.status(400).json({ success: false, message: 'New booking date and time slot are required.' });
    }
    if (isPastCalendarDate(rawNewDate)) {
      return res.status(400).json({ success: false, message: 'Cannot reschedule to a past calendar date.' });
    }

    const newDateKey = normalizeDateKey(rawNewDate);
    const prevStatus = booking.bookingStatus || BOOKING_STATUSES.PENDING_APPROVAL;
    const customerUid = booking.userId || booking.user;

    if (isAdmin) {
      // Admin directly reschedules (with trainer conflict check if trainer assigned)
      if (booking.trainerId) {
        const conflict = await findTrainerSlotConflict({
          trainerId: booking.trainerId,
          date: newDateKey,
          timeSlot: rawNewSlot,
          excludeBookingId: booking._id,
        });
        if (conflict) {
          return res.status(409).json({
            success: false,
            message: `Assigned trainer is already booked at ${rawNewSlot} on ${newDateKey}.`,
          });
        }
      }

      const oldDate = booking.date;
      const oldSlot = booking.timeSlot;
      booking.date = newDateKey;
      booking.bookingDate = parseBookingDateObj(newDateKey) || booking.bookingDate;
      booking.timeSlot = rawNewSlot;
      booking.bookingStatus = BOOKING_STATUSES.RESCHEDULED;
      booking.status = booking.trainerId ? 'confirmed' : 'pending';
      booking.rescheduleProposal = {
        proposedDate: newDateKey,
        proposedTimeSlot: rawNewSlot,
        requestedBy: req.user._id,
        requestedByRole: normRole,
        reason: reason || 'Rescheduled by admin.',
        status: 'approved',
        requestedAt: new Date(),
      };
      await booking.save();

      await updateCourtSlotState({ courtId: booking.courtId, courtName: booking.courtName || booking.facilityCourt, date: oldDate, timeSlot: oldSlot, status: 'available' });
      await updateCourtSlotState({ courtId: booking.courtId, courtName: booking.courtName || booking.facilityCourt, date: newDateKey, timeSlot: rawNewSlot, status: 'booked', bookingId: booking.bookingId });

      await recordBookingHistory({
        bookingId: booking._id,
        previousStatus: prevStatus,
        newStatus: BOOKING_STATUSES.RESCHEDULED,
        updatedBy: req.user._id,
        updatedByName: req.user.name,
        updatedByRole: normRole,
        remarks: `Rescheduled from ${oldDate} (${oldSlot}) to ${newDateKey} (${rawNewSlot}).${reason ? ` Note: ${reason}` : ''}`,
      });

      const populated = await Booking.findById(booking._id)
        .populate('userId', 'name email phone avatar profileImage')
        .populate('trainerId', 'name email phone avatar profileImage specialization experience rating')
        .lean();
      const [enriched] = await attachHistoriesAndUsers([populated], null);

      if (customerUid) {
        await createAndEmitNotification({
          recipientId: customerUid,
          recipientRole: 'CUSTOMER',
          title: 'Booking Rescheduled',
          description: `Your booking (${booking.bookingId}) has been rescheduled to ${newDateKey} at ${rawNewSlot}.`,
          notificationType: 'booking_rescheduled',
          bookingId: booking._id,
          bookingCode: booking.bookingId,
        });
        emitToUser(customerUid, 'booking:statusUpdated', { booking: enriched });
      }
      if (booking.trainerId) {
        await createAndEmitNotification({
          recipientId: booking.trainerId,
          recipientRole: 'TRAINER',
          title: 'Booking Rescheduled',
          description: `${booking.customerName}'s session (${booking.bookingId}) was rescheduled to ${newDateKey} (${rawNewSlot}).`,
          notificationType: 'booking_rescheduled',
          bookingId: booking._id,
          bookingCode: booking.bookingId,
        });
        emitToUser(booking.trainerId, 'booking:statusUpdated', { booking: enriched });
      }

      emitSocketEvent('booking:updated', { booking: enriched });
      return res.status(200).json({ success: true, message: 'Booking rescheduled.', data: enriched });
    }

    // Trainer or Customer submits a reschedule request -> Reschedule Requested
    booking.bookingStatus = BOOKING_STATUSES.RESCHEDULE_REQUESTED;
    booking.rescheduleProposal = {
      proposedDate: newDateKey,
      proposedTimeSlot: rawNewSlot,
      requestedBy: req.user._id,
      requestedByRole: normRole,
      reason: reason || 'Schedule adjustment requested.',
      status: 'pending',
      requestedAt: new Date(),
    };
    if (isAssignedTrainer) {
      booking.trainerAcceptance = {
        ...booking.trainerAcceptance,
        status: 'reschedule_requested',
        respondedBy: req.user._id,
        respondedByName: req.user.name,
        respondedAt: new Date(),
        reason,
      };
    }
    await booking.save();

    await recordBookingHistory({
      bookingId: booking._id,
      previousStatus: prevStatus,
      newStatus: BOOKING_STATUSES.RESCHEDULE_REQUESTED,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: normRole,
      remarks: `Reschedule requested to ${newDateKey} (${rawNewSlot}).${reason ? ` Reason: ${reason}` : ''}`,
    });

    const populated = await Booking.findById(booking._id)
      .populate('userId', 'name email phone avatar profileImage')
      .populate('trainerId', 'name email phone avatar profileImage specialization experience rating')
      .lean();
    const [enriched] = await attachHistoriesAndUsers([populated], null);

    await notifyAdmins({
      title: 'Reschedule Requested',
      description: `${req.user.name} requested rescheduling ${booking.bookingId} to ${newDateKey} (${rawNewSlot}).`,
      notificationType: 'reschedule_requested',
      bookingId: booking._id,
      bookingCode: booking.bookingId,
      category: booking.category,
    });

    if (customerUid && String(customerUid) !== uid) {
      await createAndEmitNotification({
        recipientId: customerUid,
        recipientRole: 'CUSTOMER',
        title: 'Reschedule Requested',
        description: `Coach ${req.user.name} requested moving your ${booking.trainingProgram || booking.activity} session to ${newDateKey} (${rawNewSlot}).`,
        notificationType: 'reschedule_requested',
        bookingId: booking._id,
        bookingCode: booking.bookingId,
      });
      emitToUser(customerUid, 'booking:statusUpdated', { booking: enriched });
    }
    if (booking.trainerId && String(booking.trainerId) !== uid) {
      await createAndEmitNotification({
        recipientId: booking.trainerId,
        recipientRole: 'TRAINER',
        title: 'Reschedule Requested',
        description: `${booking.customerName} requested rescheduling ${booking.bookingId} to ${newDateKey} (${rawNewSlot}).`,
        notificationType: 'reschedule_requested',
        bookingId: booking._id,
        bookingCode: booking.bookingId,
      });
      emitToUser(booking.trainerId, 'booking:statusUpdated', { booking: enriched });
    }

    emitSocketEvent('booking:updated', { booking: enriched });
    return res.status(200).json({ success: true, message: 'Reschedule request submitted.', data: enriched });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    PUT /api/bookings/:id/cancel
// @access  Private (Customer owner or Admin)
const cancelWorkflowBooking = async (req, res) => {
  try {
    const booking = await findBookingByIdOrCode(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const normRole = normalizeRole(req.user.role);
    const uid = String(req.user._id);
    const isAdmin = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST].includes(normRole);
    const isOwner = String(booking.userId || booking.user || '') === uid ||
      String(booking.customerEmail || '').toLowerCase() === String(req.user.email || '').toLowerCase();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking.' });
    }

    if (booking.bookingStatus === BOOKING_STATUSES.COMPLETED) {
      return res.status(400).json({ success: false, message: 'Completed sessions cannot be cancelled.' });
    }

    const prevStatus = booking.bookingStatus || BOOKING_STATUSES.PENDING_APPROVAL;
    const reason = String(req.body?.reason || req.body?.remarks || 'Cancelled by user.').trim();
    booking.bookingStatus = BOOKING_STATUSES.CANCELLED;
    booking.status = 'cancelled';
    await booking.save();

    await recordBookingHistory({
      bookingId: booking._id,
      previousStatus: prevStatus,
      newStatus: BOOKING_STATUSES.CANCELLED,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: normRole,
      remarks: reason,
    });

    await updateCourtSlotState({
      courtId: booking.courtId,
      courtName: booking.courtName || booking.facilityCourt,
      date: booking.date,
      timeSlot: booking.timeSlot,
      status: 'available',
    });

    const populated = await Booking.findById(booking._id)
      .populate('userId', 'name email phone avatar profileImage')
      .populate('trainerId', 'name email phone avatar profileImage specialization experience rating')
      .lean();
    const [enriched] = await attachHistoriesAndUsers([populated], null);

    await notifyAdmins({
      title: 'Booking Cancelled',
      description: `${req.user.name} cancelled booking ${booking.bookingId} (${booking.trainingProgram || booking.activity} on ${booking.date}).`,
      notificationType: 'booking_cancelled',
      bookingId: booking._id,
      bookingCode: booking.bookingId,
      category: booking.category,
    });

    if (booking.trainerId) {
      await createAndEmitNotification({
        recipientId: booking.trainerId,
        recipientRole: 'TRAINER',
        title: 'Booking Cancelled',
        description: `${booking.customerName}'s ${booking.trainingProgram || booking.activity} booking on ${booking.date} (${booking.timeSlot}) was cancelled.`,
        notificationType: 'booking_cancelled',
        bookingId: booking._id,
        bookingCode: booking.bookingId,
      });
      emitToUser(booking.trainerId, 'booking:cancelled', { booking: enriched, bookingId: booking.bookingId });
    }

    const customerUid = booking.userId || booking.user;
    if (customerUid && String(customerUid) !== uid) {
      await createAndEmitNotification({
        recipientId: customerUid,
        recipientRole: 'CUSTOMER',
        title: 'Booking Cancelled',
        description: `Your booking (${booking.bookingId}) on ${booking.date} was cancelled.`,
        notificationType: 'booking_cancelled',
        bookingId: booking._id,
        bookingCode: booking.bookingId,
      });
      emitToUser(customerUid, 'booking:cancelled', { booking: enriched, bookingId: booking.bookingId });
    }

    emitSocketEvent('booking:cancelled', { booking: enriched, bookingId: booking.bookingId });
    emitSocketEvent('booking:updated', { booking: enriched });

    return res.status(200).json({ success: true, message: 'Booking cancelled.', data: enriched });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    PUT /api/bookings/:id/start
// @access  Private (Assigned Trainer or Admin)
const startTrainingSession = async (req, res) => {
  try {
    const booking = await findBookingByIdOrCode(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    const normRole = normalizeRole(req.user.role);
    const isAdmin = [ROLES.SUPER_ADMIN, ROLES.ADMIN].includes(normRole);
    const isAssignedTrainer = String(booking.trainerId || '') === String(req.user._id);
    if (!isAdmin && !isAssignedTrainer) {
      return res.status(403).json({ success: false, message: 'Only the assigned trainer or admin can start this session.' });
    }

    const prevStatus = booking.bookingStatus;
    booking.bookingStatus = BOOKING_STATUSES.IN_PROGRESS;
    booking.status = 'confirmed';
    await booking.save();

    await recordBookingHistory({
      bookingId: booking._id,
      previousStatus: prevStatus,
      newStatus: BOOKING_STATUSES.IN_PROGRESS,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: normRole,
      remarks: `Session started by ${req.user.name}.`,
    });

    const populated = await Booking.findById(booking._id)
      .populate('userId', 'name email phone avatar profileImage')
      .populate('trainerId', 'name email phone avatar profileImage specialization experience rating')
      .lean();
    const [enriched] = await attachHistoriesAndUsers([populated], null);

    const customerUid = booking.userId || booking.user;
    if (customerUid) emitToUser(customerUid, 'booking:statusUpdated', { booking: enriched });
    emitSocketEvent('booking:updated', { booking: enriched });

    return res.status(200).json({ success: true, message: 'Session marked In Progress.', data: enriched });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    PUT /api/bookings/:id/complete
// @access  Private (Assigned Trainer or Admin)
const completeTrainingSession = async (req, res) => {
  try {
    const booking = await findBookingByIdOrCode(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const normRole = normalizeRole(req.user.role);
    const isAdmin = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST].includes(normRole);
    const isAssignedTrainer = String(booking.trainerId || '') === String(req.user._id);

    if (!isAdmin && !isAssignedTrainer) {
      return res.status(403).json({ success: false, message: 'Only the assigned trainer or admin can complete this session.' });
    }

    if ([BOOKING_STATUSES.CANCELLED, BOOKING_STATUSES.REJECTED].includes(booking.bookingStatus)) {
      return res.status(400).json({ success: false, message: `Cannot complete a "${booking.bookingStatus}" booking.` });
    }

    const prevStatus = booking.bookingStatus || BOOKING_STATUSES.CONFIRMED;
    const remarks = String(req.body?.remarks || req.body?.notes || 'Training session completed successfully.').trim();
    booking.bookingStatus = BOOKING_STATUSES.COMPLETED;
    booking.status = 'completed';
    booking.paymentStatus = booking.paymentStatus === 'pending' ? 'paid' : booking.paymentStatus;
    await booking.save();

    await recordBookingHistory({
      bookingId: booking._id,
      previousStatus: prevStatus,
      newStatus: BOOKING_STATUSES.COMPLETED,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: normRole,
      remarks,
    });

    const populated = await Booking.findById(booking._id)
      .populate('userId', 'name email phone avatar profileImage')
      .populate('trainerId', 'name email phone avatar profileImage specialization experience rating')
      .lean();
    const [enriched] = await attachHistoriesAndUsers([populated], null);

    const customerUid = booking.userId || booking.user;
    if (customerUid) {
      await createAndEmitNotification({
        recipientId: customerUid,
        recipientRole: 'CUSTOMER',
        title: 'Session Completed',
        description: `Your ${booking.trainingProgram || booking.activity} session with ${booking.trainerAssigned || req.user.name} on ${booking.date} is now Completed.`,
        notificationType: 'session_completed',
        bookingId: booking._id,
        bookingCode: booking.bookingId,
      });
      emitToUser(customerUid, 'booking:statusUpdated', { booking: enriched });
    }

    emitSocketEvent('booking:updated', { booking: enriched });
    emitToAdmins('booking:updated', { booking: enriched });

    return res.status(200).json({
      success: true,
      message: 'Session marked as Completed and user notified.',
      data: enriched,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getWorkflowSlotsStatus,
  createWorkflowBooking,
  getMyWorkflowBookings,
  getAllWorkflowBookings,
  getWorkflowBookingById,
  approveBooking,
  rejectBooking,
  assignTrainerToBooking,
  acceptAssignedBooking,
  rescheduleBooking,
  cancelWorkflowBooking,
  startTrainingSession,
  completeTrainingSession,
  attachHistoriesAndUsers,
};
