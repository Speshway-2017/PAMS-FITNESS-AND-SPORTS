const { Booking } = require('../models');
const { TRAINER_BUSY_STATUSES } = require('../constants/bookingStatuses');
const { isUserOnline } = require('../socket');
const {
  listUnifiedTrainers,
  normalizeDateKey,
  normalizeSlotKey,
} = require('../utils/trainerResolver');
const { attachHistoriesAndUsers } = require('./workflowBookingController');

// @desc    GET /api/trainers/available
// @access  Private (Admin / Customer)
const getAvailableTrainers = async (req, res) => {
  try {
    const { category, date, timeSlot, search } = req.query;
    let trainers = await listUnifiedTrainers(category || 'all');

    if (search && String(search).trim()) {
      const q = String(search).toLowerCase().trim();
      trainers = trainers.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.specialization.toLowerCase().includes(q) ||
          t.sport.toLowerCase().includes(q)
      );
    }

    // Check slot busy state when date & timeSlot are provided
    const targetDateKey = date ? normalizeDateKey(date) : '';
    const targetSlotKey = timeSlot ? normalizeSlotKey(timeSlot) : '';

    let busyMap = new Map();
    if (targetDateKey && targetSlotKey) {
      const activeTrainerBookings = await Booking.find({
        trainerId: { $ne: null },
        bookingStatus: { $in: TRAINER_BUSY_STATUSES },
      })
        .select('trainerId bookingId date bookingDate timeSlot')
        .lean();

      activeTrainerBookings.forEach((b) => {
        if (
          normalizeDateKey(b.bookingDate || b.date) === targetDateKey &&
          normalizeSlotKey(b.timeSlot) === targetSlotKey
        ) {
          busyMap.set(String(b.trainerId), b.bookingId);
        }
      });
    }

    const enriched = trainers.map((t) => {
      const conflictBookingId = busyMap.get(String(t.userId)) || null;
      return {
        ...t,
        isOnline: isUserOnline(t.userId),
        isAvailableForSlot: t.status !== 'inactive' && !conflictBookingId,
        conflictingBookingId: conflictBookingId,
      };
    });

    return res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    GET /api/trainers/my-bookings
// @access  Private (Trainer / Admin)
const getMyTrainerBookings = async (req, res) => {
  try {
    const uid = req.user._id;
    const bookings = await Booking.find({ trainerId: uid })
      .populate('userId', 'name email phone avatar profileImage role')
      .populate('user', 'name email phone avatar profileImage role')
      .populate('trainerId', 'name email phone avatar profileImage specialization experience rating')
      .sort({ createdAt: -1 })
      .lean();

    const enriched = await attachHistoriesAndUsers(bookings, uid);
    const withPresence = enriched.map((b) => {
      const customerUid = String(b.userId?._id || b.user?._id || b.userId || b.user || '');
      return {
        ...b,
        customerOnline: customerUid ? isUserOnline(customerUid) : false,
      };
    });

    return res.status(200).json({
      success: true,
      count: withPresence.length,
      data: withPresence,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAvailableTrainers,
  getMyTrainerBookings,
};
