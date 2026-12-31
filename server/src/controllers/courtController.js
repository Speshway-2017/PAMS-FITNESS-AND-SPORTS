const mongoose = require('mongoose');
const Court = require('../models/Court');
const SportsService = require('../models/SportsService');
const ActivityLog = require('../models/ActivityLog');
const { emitSocketEvent } = require('../socket');
const { ROLES, normalizeRole } = require('../constants/roles');

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findCourtByIdOrName = async (identifier) => {
  if (!identifier) return null;
  const strId = String(identifier).trim();
  if (mongoose.isValidObjectId(strId)) {
    const byId = await Court.findById(strId);
    if (byId) return byId;
  }
  return await Court.findOne({
    $or: [
      { id: strId },
      { name: { $regex: new RegExp(`^${escapeRegex(strId)}$`, 'i') } },
      { facility: { $regex: new RegExp(`^${escapeRegex(strId)}$`, 'i') } },
    ],
  });
};

// @desc    Get all courts (ONLY courts explicitly created by admin)
// @route   GET /api/courts
// @access  Public
const getAllCourts = async (req, res) => {
  try {
    const { sport, status, search } = req.query;
    const query = {};

    // Purge legacy auto-seeded dummy court fixture if present
    try {
      await Court.deleteMany({
        $or: [
          { id: 'court_badminton_1' },
          { facility: 'Main Campus' },
          { description: { $regex: /wooden synthetic/i } },
          { description: { $regex: /tournament-ready/i } },
        ],
      });
    } catch (cleanErr) {}

    if (sport && sport !== 'all') {
      query.sport = { $regex: new RegExp(`^${escapeRegex(sport)}$`, 'i') };
    }

    if (status && status !== 'all') {
      query.status = { $regex: new RegExp(`^${escapeRegex(status)}$`, 'i') };
    }

    if (search) {
      query.$or = [
        { name: { $regex: escapeRegex(search), $options: 'i' } },
        { facility: { $regex: escapeRegex(search), $options: 'i' } },
        { sport: { $regex: escapeRegex(search), $options: 'i' } },
      ];
    }

    const courts = await Court.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courts.length,
      data: courts,
    });
  } catch (error) {
    console.error('Error fetching courts:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch courts',
      error: error.message,
    });
  }
};

// @desc    Get single court by ID
// @route   GET /api/courts/:id
// @access  Public
const getCourtById = async (req, res) => {
  try {
    const court = await findCourtByIdOrName(req.params.id);
    if (!court) {
      return res.status(404).json({ success: false, message: 'Court not found' });
    }
    res.status(200).json({ success: true, data: court });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve court details',
      error: error.message,
    });
  }
};

// @desc    Create new court
// @route   POST /api/courts
// @access  Admin / SuperAdmin
const createCourt = async (req, res) => {
  try {
    const {
      name,
      facility,
      sport,
      courtType,
      surface,
      capacity,
      pricePerHour,
      peakPricePerHour,
      timings,
      status,
      description,
      image,
      slots,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Court name is required' });
    }

    const courtSport = sport || facility || 'Badminton';

    const court = await Court.create({
      name: name.trim(),
      facility: facility || courtSport,
      sport: courtSport,
      courtType: courtType || 'Indoor',
      surface: surface || (courtType === 'Outdoor' ? 'Outdoor Turf' : 'Synthetic Cushion Floor'),
      courts: 1,
      capacity: Number(capacity) || 16,
      pricePerHour: Number(pricePerHour) || 500,
      peakPricePerHour: Number(peakPricePerHour) || (Number(pricePerHour) || 500) + 200,
      timings: timings || '05:30 AM – 11:00 PM',
      status: status || 'Active',
      description: description || `Professional tournament-grade court under ${courtSport}.`,
      image: image || '',
      slots: Array.isArray(slots) && slots.length > 0 ? slots : [
        '06:00 AM', '07:00 AM', '08:00 AM', '09:00 AM', '10:00 AM',
        '04:00 PM', '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM', '09:00 PM'
      ],
      slotAvailability: {},
    });

    // Update court count on parent sport
    try {
      const totalCourtsForSport = await Court.countDocuments({
        sport: { $regex: new RegExp(`^${escapeRegex(courtSport)}$`, 'i') },
      });
      await SportsService.findOneAndUpdate(
        { name: { $regex: new RegExp(`^${escapeRegex(courtSport)}$`, 'i') } },
        { courts: totalCourtsForSport, facilities: totalCourtsForSport }
      );
    } catch (e) {}

    // Emit real-time Socket.IO events to all connected clients
    emitSocketEvent('courtsUpdated', {
      action: 'create',
      court,
      id: court._id,
      sport: court.sport,
    });

    emitSocketEvent('sportsUpdated', {
      action: 'courtCountUpdated',
      sport: court.sport,
    });

    emitSocketEvent('pricingUpdated', {
      type: 'court',
      id: court._id,
      name: court.name,
      sport: court.sport,
      pricePerHour: court.pricePerHour,
      peakPricePerHour: court.peakPricePerHour,
    });

    try {
      await ActivityLog.create({
        action: 'CREATE_COURT',
        category: 'Courts',
        performedBy: req.user?.email || 'Admin',
        details: `Created new court "${court.name}" under ${court.sport}`,
      });
    } catch (e) {}

    res.status(201).json({
      success: true,
      message: 'Court created successfully',
      data: court,
    });
  } catch (error) {
    console.error('Error creating court:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to create court',
      error: error.message,
    });
  }
};

// @desc    Update existing court
// @route   PUT /api/courts/:id
// @access  Admin / SuperAdmin
const updateCourt = async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'facility',
      'sport',
      'courtType',
      'surface',
      'courts',
      'capacity',
      'pricePerHour',
      'peakPricePerHour',
      'timings',
      'status',
      'description',
      'image',
      'slots',
      'slotAvailability',
    ];
    const safeUpdate = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        safeUpdate[field] = req.body[field];
      }
    });

    const court = await Court.findByIdAndUpdate(req.params.id, safeUpdate, { new: true, runValidators: true });

    if (!court) {
      return res.status(404).json({ success: false, message: 'Court not found' });
    }

    // Emit real-time Socket.IO events
    emitSocketEvent('courtsUpdated', {
      action: 'update',
      court,
      id: court._id,
      sport: court.sport,
    });

    if (req.body.pricePerHour !== undefined || req.body.peakPricePerHour !== undefined) {
      emitSocketEvent('pricingUpdated', {
        type: 'court',
        id: court._id,
        name: court.name,
        sport: court.sport,
        pricePerHour: court.pricePerHour,
        peakPricePerHour: court.peakPricePerHour,
      });
    }

    try {
      await ActivityLog.create({
        action: 'UPDATE_COURT',
        category: 'Courts',
        performedBy: req.user?.email || 'Admin',
        details: `Updated details for court "${court.name}"`,
      });
    } catch (e) {}

    res.status(200).json({
      success: true,
      message: 'Court updated successfully',
      data: court,
    });
  } catch (error) {
    console.error('Error updating court:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to update court',
      error: error.message,
    });
  }
};

// @desc    Delete court
// @route   DELETE /api/courts/:id
// @access  Admin / SuperAdmin
const deleteCourt = async (req, res) => {
  try {
    const court = await findCourtByIdOrName(req.params.id);

    if (!court) {
      return res.status(404).json({ success: false, message: 'Court not found' });
    }

    await court.deleteOne();

    // Update court count on parent sport
    try {
      const remainingCount = await Court.countDocuments({
        sport: { $regex: new RegExp(`^${escapeRegex(court.sport)}$`, 'i') },
      });
      await SportsService.findOneAndUpdate(
        { name: { $regex: new RegExp(`^${escapeRegex(court.sport)}$`, 'i') } },
        { courts: remainingCount, facilities: remainingCount }
      );
    } catch (e) {}

    // Emit real-time Socket.IO events
    emitSocketEvent('courtsUpdated', {
      action: 'delete',
      id: court._id,
      sport: court.sport,
      name: court.name,
    });

    emitSocketEvent('sportsUpdated', {
      action: 'courtCountUpdated',
      sport: court.sport,
    });

    try {
      await ActivityLog.create({
        action: 'DELETE_COURT',
        category: 'Courts',
        performedBy: req.user?.email || 'Admin',
        details: `Deleted court "${court.name}" under ${court.sport}`,
      });
    } catch (e) {}

    res.status(200).json({
      success: true,
      message: 'Court deleted successfully',
      data: { id: req.params.id },
    });
  } catch (error) {
    console.error('Error deleting court:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to delete court',
      error: error.message,
    });
  }
};

// @desc    Update court slot availability (toggle status, open all, block all, or customer booking)
// @route   PATCH /api/courts/:id/availability
// @access  Public (for bookings) / Admin (for slot toggles)
const updateCourtAvailability = async (req, res) => {
  try {
    const { dateStr, slot, status, fullMap } = req.body;
    const normRole = normalizeRole(req.user?.role);
    const isStaff = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST].includes(normRole);

    // Restrict bulk schedule overrides and admin slot toggles (available/blocked/maintenance) strictly to staff
    if (fullMap && !isStaff) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only administrative staff can perform bulk court availability overrides.',
      });
    }
    if (status && String(status).toLowerCase().trim() !== 'booked' && !isStaff) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only administrative staff can unblock or lock court slots.',
      });
    }

    const court = await findCourtByIdOrName(req.params.id);

    if (!court) {
      return res.status(404).json({ success: false, message: 'Court not found' });
    }

    const currentAvailability = court.slotAvailability || new Map();

    // Sanitize any legacy sport-wide keys to prevent cross-court slot pollution
    if (court.sport) {
      const sportLower = court.sport.toLowerCase().trim();
      for (const [key] of currentAvailability.entries()) {
        const kLow = key.toLowerCase();
        if ((kLow.startsWith(`${sportLower}_`) || kLow.startsWith(`turf_${sportLower}_`)) && !kLow.includes('court')) {
          currentAvailability.delete(key);
        }
      }
    }

    if (fullMap && typeof fullMap === 'object') {
      // Bulk update
      Object.entries(fullMap).forEach(([k, val]) => {
        currentAvailability.set(k, val);
      });
    } else if (dateStr && slot && status) {
      const cleanSlot = String(slot).trim();
      const dayMatch = String(dateStr).match(/\b0?(\d{1,2})\b/);
      const dayNum = dayMatch ? dayMatch[1] : '';

      // Set availability strictly keyed by this individual court's ID and unique court name ONLY
      // Never set unprefixed keys that could leak into other courts
      currentAvailability.set(`${court._id}_${dateStr}_${cleanSlot}`, status);
      currentAvailability.set(`${court.name}_${dateStr}_${cleanSlot}`, status);

      if (dayNum) {
        currentAvailability.set(`${court._id}_${dayNum}_${cleanSlot}`, status);
        currentAvailability.set(`${court.name}_${dayNum}_${cleanSlot}`, status);
        currentAvailability.set(`${court._id}_Nov ${dayNum}_${cleanSlot}`, status);
        currentAvailability.set(`${court.name}_Nov ${dayNum}_${cleanSlot}`, status);
      }
    }

    // Cleanse any legacy unprefixed keys to prevent cross-court slot pollution
    const cIdStr = String(court._id);
    const cNameStr = String(court.name);
    for (const [key] of currentAvailability.entries()) {
      const kStr = String(key);
      if (!kStr.startsWith(cIdStr) && !kStr.startsWith(cNameStr)) {
        currentAvailability.delete(key);
      }
    }

    court.slotAvailability = currentAvailability;
    await court.save();

    // Emit real-time event to all connected customers & admins with specific courtId
    emitSocketEvent('courtAvailabilityUpdated', {
      courtId: String(court._id),
      courtName: court.name,
      sport: court.sport,
      dateStr,
      slot,
      status,
      slotAvailability: Object.fromEntries(court.slotAvailability),
    });

    res.status(200).json({
      success: true,
      message: 'Court availability updated successfully',
      data: {
        courtId: court._id,
        slotAvailability: Object.fromEntries(court.slotAvailability),
      },
    });
  } catch (error) {
    console.error('Error updating court availability:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to update court availability',
      error: error.message,
    });
  }
};

module.exports = {
  getAllCourts,
  getCourtById,
  createCourt,
  updateCourt,
  deleteCourt,
  updateCourtAvailability,
};

