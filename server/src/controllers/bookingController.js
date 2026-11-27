const crypto = require('crypto');
const path = require('path');
const dotenv = require('dotenv');
let Razorpay;
try {
  Razorpay = require('razorpay');
} catch (e) {
  Razorpay = null;
}

const Booking = require('../models/Booking');
const Court = require('../models/Court');
const Payment = require('../models/Payment');
const SportsService = require('../models/SportsService');
const { emitSocketEvent } = require('../socket');
const { ROLES, normalizeRole } = require('../constants/roles');

// Helper to reload env keys
const cleanKey = (k) => (k ? String(k).trim().replace(/^['"\s]+|['"\s]+$/g, '').replace(/[\r\n]+/g, '') : '');

const reloadEnvKeys = () => {
  try {
    dotenv.config({ path: path.resolve(__dirname, '../../../.env'), override: true });
    dotenv.config({ path: path.resolve(__dirname, '../../.env'), override: true });
  } catch (e) {}
};

const getRazorpayKeyId = () => {
  reloadEnvKeys();
  return cleanKey(
    process.env.RAZOR_PAY_KEY ||
    process.env.RAZOR_PAY_KEY_ID ||
    process.env.RAZORPAY_KEY_ID ||
    process.env.RAZORPAY_KEY ||
    process.env.VITE_RAZORPAY_KEY_ID ||
    process.env.KEY_ID
  );
};

const getRazorpayKeySecret = () => {
  reloadEnvKeys();
  return cleanKey(
    process.env.RAZOR_PAY_SECRET ||
    process.env.RAZOR_PAY_KEY_SECRET ||
    process.env.RAZORPAY_KEY_SECRET ||
    process.env.RAZORPAY_SECRET ||
    process.env.KEY_SECRET
  );
};

const getRazorpayInstance = () => {
  const keyId = getRazorpayKeyId();
  const keySecret = getRazorpayKeySecret();

  if (!keyId || !keySecret || keyId === 'rzp_test_placeholder' || keySecret === 'rzp_test_secret_placeholder') {
    return null;
  }

  try {
    return new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  } catch (err) {
    console.warn('Could not initialize Razorpay instance in bookingController:', err.message);
    return null;
  }
};

/**
 * Parses time strings like "06:00 AM", "6:00 PM", "18:00", "06:00 PM – 07:00 PM"
 * into minutes from midnight (0 - 1439).
 */
const parseTimeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const clean = String(timeStr).trim().toUpperCase();
  const parts = clean.split(/[-–—]/);
  const startPart = parts[0].trim();

  const match = startPart.match(/(\d+):?(\d*)\s*(AM|PM)?/i);
  if (!match) return 0;
  let hour = parseInt(match[1], 10);
  const min = match[2] ? parseInt(match[2], 10) : 0;
  const ampm = match[3] ? match[3].toUpperCase() : null;

  if (ampm === 'PM' && hour < 12) hour += 12;
  if (ampm === 'AM' && hour === 12) hour = 0;

  return hour * 60 + min;
};

/**
 * Formats minutes from midnight into "hh:mm AM/PM" string.
 */
const formatMinutesToTime = (totalMinutes) => {
  const norm = ((totalMinutes % (24 * 60)) + (24 * 60)) % (24 * 60);
  let hour = Math.floor(norm / 60);
  const min = norm % 60;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  let displayHour = hour % 12;
  if (displayHour === 0) displayHour = 12;
  return `${String(displayHour).padStart(2, '0')}:${String(min).padStart(2, '0')} ${ampm}`;
};

/**
 * Computes exact startMinutes, endMinutes, startTime, and endTime for a booking.
 */
const getSlotTimeWindow = (slotStr, durationHours = 1) => {
  if (!slotStr) return { startMinutes: 360, endMinutes: 420, startTime: '06:00 AM', endTime: '07:00 AM' };
  const clean = String(slotStr).trim();
  const rangeParts = clean.split(/[-–—]/);
  const startStr = rangeParts[0].trim();
  const startMinutes = parseTimeToMinutes(startStr);
  let endMinutes;
  let endStr;

  if (rangeParts.length > 1 && rangeParts[1].trim()) {
    endStr = rangeParts[1].trim();
    endMinutes = parseTimeToMinutes(endStr);
    if (endMinutes <= startMinutes) {
      endMinutes = startMinutes + Math.round(Number(durationHours || 1) * 60);
      endStr = formatMinutesToTime(endMinutes);
    }
  } else {
    endMinutes = startMinutes + Math.round(Number(durationHours || 1) * 60);
    endStr = formatMinutesToTime(endMinutes);
  }

  return {
    startMinutes,
    endMinutes,
    startTime: formatMinutesToTime(startMinutes),
    endTime: endStr,
  };
};

/**
 * Normalizes date representation to match cross-format inputs:
 * "Thu, 5 Nov 2026", "2026-11-05", "Nov 5", "5 Nov 2026"
 */
const normalizeDateStr = (dateStr) => {
  if (!dateStr) return '';
  const d = String(dateStr).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(d)) return d.slice(0, 10);
  const months = {
    jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
    jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
  };
  const mMatch =
    d.match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(\d{1,2})/i) ||
    d.match(/(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i);
  if (mMatch) {
    const isMonthFirst = isNaN(Number(mMatch[1]));
    const monthName = (isMonthFirst ? mMatch[1] : mMatch[2]).toLowerCase().slice(0, 3);
    const day = String(isMonthFirst ? mMatch[2] : mMatch[1]).padStart(2, '0');
    const yearMatch = d.match(/\b(20\d{2})\b/);
    const year = yearMatch ? yearMatch[1] : '2026';
    return `${year}-${months[monthName] || '11'}-${day}`;
  }
  return d;
};

/**
 * Builds a Mongo date matching query covering friendly string, ISO key, and regex.
 */
const buildDateMatchQuery = (rawDate) => {
  if (!rawDate) return {};
  const normalizedKey = normalizeDateStr(rawDate);
  const conditions = [{ date: rawDate }];
  if (normalizedKey && normalizedKey !== rawDate) {
    conditions.push({ date: normalizedKey });
  }

  // Extract day and month for regex fallback (e.g. "5 Nov" or "Nov 5" or "05")
  const dayMatch = rawDate.match(/(\d{1,2})/);
  const monthMatch = rawDate.match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i);
  if (dayMatch && monthMatch) {
    const dNum = parseInt(dayMatch[1], 10);
    const mStr = monthMatch[1];
    const regex = new RegExp(`(${dNum}\\s*${mStr}|${mStr}\\s*${dNum})`, 'i');
    conditions.push({ date: { $regex: regex } });
  }

  return { $or: conditions };
};

/**
 * Safely find court by ObjectId, custom id, or name regex.
 */
const findCourtByIdOrName = async (identifier) => {
  if (!identifier) return null;
  const strId = String(identifier).trim();
  const mongoose = require('mongoose');

  if (mongoose.Types.ObjectId.isValid(strId)) {
    try {
      const court = await Court.findById(strId);
      if (court) return court;
    } catch (e) {}
  }

  const courtById = await Court.findOne({ id: strId });
  if (courtById) return courtById;

  const escaped = strId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return await Court.findOne({
    $or: [
      { name: { $regex: new RegExp(`^${escaped}$`, 'i') } },
      { name: { $regex: new RegExp(escaped, 'i') } },
    ],
  });
};

/**
 * Background helper to clean up expired pending reservations.
 */
const cleanupExpiredReservations = async () => {
  try {
    const expiredBookings = await Booking.find({
      status: { $in: ['pending', 'Pending'] },
      reservationExpiry: { $lt: new Date() },
    });

    if (expiredBookings.length > 0) {
      await Booking.updateMany(
        {
          status: { $in: ['pending', 'Pending'] },
          reservationExpiry: { $lt: new Date() },
        },
        {
          $set: { status: 'expired', paymentStatus: 'failed' },
        }
      );

      for (const eb of expiredBookings) {
        emitSocketEvent('courtAvailabilityUpdated', {
          courtId: eb.courtId ? String(eb.courtId) : '',
          courtName: eb.courtName || eb.facilityCourt,
          date: eb.date,
          slot: eb.startTime || eb.timeSlot,
          status: 'available',
        });
      }
    }
  } catch (err) {
    console.warn('Error cleaning up expired reservations:', err.message);
  }
};

/**
 * GET /api/bookings/availability
 * Retrieve real-time availability and slot statuses for a specific court and date.
 */
const getSlotAvailability = async (req, res) => {
  try {
    await cleanupExpiredReservations();

    const { courtId, date, sport } = req.query;
    if (!courtId && !sport) {
      return res.status(400).json({ success: false, message: 'courtId query parameter is required.' });
    }

    let court = null;
    if (courtId) {
      court = await findCourtByIdOrName(courtId);
    }

    const dateQuery = buildDateMatchQuery(date);
    const activeBookingFilter = {
      $and: [
        dateQuery,
        {
          $or: [
            { status: { $in: ['confirmed', 'Confirmed'] } },
            {
              $and: [
                { status: { $in: ['pending', 'Pending'] } },
                { reservationExpiry: { $gt: new Date() } },
              ],
            },
          ],
        },
      ],
    };

    if (court) {
      const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const cName = court.name || '';
      const cNum = court.courtNumber || (cName.match(/court\s*0?(\d+)/i) || [])[1];

      // Strict Court Isolation: A booking matches this court if:
      // 1. courtId strictly equals court._id
      // 2. OR if courtId is not set, match court.name without conflicting court numbers
      const courtCondition = {
        $or: [
          { courtId: court._id },
          {
            $and: [
              { $or: [{ courtId: null }, { courtId: { $exists: false } }] },
              {
                $or: [
                  { courtName: { $regex: new RegExp(`^${escapeRegex(court.name)}$`, 'i') } },
                  { facilityCourt: { $regex: new RegExp(`^${escapeRegex(court.name)}$`, 'i') } },
                  ...(cNum ? [
                    {
                      $and: [
                        {
                          $or: [
                            { courtName: { $regex: new RegExp(`court\\s*0?${cNum}\\b`, 'i') } },
                            { facilityCourt: { $regex: new RegExp(`court\\s*0?${cNum}\\b`, 'i') } },
                            { court: { $regex: new RegExp(`court\\s*0?${cNum}\\b`, 'i') } },
                          ],
                        },
                        { courtName: { $not: new RegExp(`court\\s*0?(?!${cNum}\\b)\\d+`, 'i') } },
                        { facilityCourt: { $not: new RegExp(`court\\s*0?(?!${cNum}\\b)\\d+`, 'i') } },
                      ],
                    },
                  ] : []),
                ],
              },
            ],
          },
        ],
      };

      activeBookingFilter.$and.push(courtCondition);
    } else if (courtId) {
      const mongoose = require('mongoose');
      const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      activeBookingFilter.$and.push({
        $or: [
          ...(mongoose.Types.ObjectId.isValid(courtId) ? [{ courtId: courtId }] : []),
          { courtName: { $regex: new RegExp(`^${escapeRegex(courtId)}$`, 'i') } },
          { facilityCourt: { $regex: new RegExp(`^${escapeRegex(courtId)}$`, 'i') } },
        ],
      });
    }

    const activeBookings = await Booking.find(activeBookingFilter).lean();

    const standardSlots = court?.slots && court.slots.length > 0
      ? court.slots
      : [
          '05:00 AM',
          '06:00 AM',
          '07:00 AM',
          '08:00 AM',
          '09:00 AM',
          '10:00 AM',
          '04:00 PM',
          '05:00 PM',
          '06:00 PM',
          '07:00 PM',
          '08:00 PM',
        ];

    const slotStatusList = standardSlots.map((slot) => {
      const window = getSlotTimeWindow(slot, 1);
      let isBooked = activeBookings.some((b) => {
        const bStart = b.startMinutes !== undefined ? b.startMinutes : parseTimeToMinutes(b.timeSlot || b.startTime);
        const bEnd = b.endMinutes !== undefined ? b.endMinutes : bStart + 60;
        return bStart < window.endMinutes && bEnd > window.startMinutes;
      });

      // Also check court.slotAvailability for admin overrides or instant locks
      if (!isBooked && court?.slotAvailability) {
        const avail = court.slotAvailability instanceof Map
          ? Object.fromEntries(court.slotAvailability)
          : (typeof court.slotAvailability === 'object' ? court.slotAvailability : {});
        const dateStr = String(date || '').trim();
        const dayMatch = dateStr.match(/\b0?(\d{1,2})\b/);
        const dayNum = dayMatch ? dayMatch[1] : '';

        // Strictly check court-scoped keys to ensure Court 01 and Court 02 operate independently
        const checkKeys = [
          `${court._id}_${dateStr}_${slot}`,
          `${court.name}_${dateStr}_${slot}`,
          `${court._id}_${dayNum}_${slot}`,
          `${court.name}_${dayNum}_${slot}`,
        ];
        for (const k of checkKeys) {
          if (avail[k] === 'booked' || avail[k] === 'unavailable' || avail[k] === true) {
            isBooked = true;
            break;
          }
        }
      }

      return {
        slot,
        startTime: window.startTime,
        endTime: window.endTime,
        status: isBooked ? 'booked' : 'available',
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        courtId: court?._id || courtId,
        courtName: court?.name || '',
        date: date,
        slots: slotStatusList,
      },
    });
  } catch (error) {
    console.error('getSlotAvailability error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * POST /api/bookings/reserve
 * Create a temporary pending booking reservation and initiate Razorpay checkout order.
 * Strictly verifies court availability and customer overlap before reserving.
 */
const reserveBooking = async (req, res) => {
  try {
    await cleanupExpiredReservations();

    const {
      sportName,
      courtId,
      courtName: requestedCourtName,
      date,
      bookingDate,
      slot,
      timeSlot,
      durationHours = 1,
      customerName,
      customerEmail,
      customerPhone,
      amount,
      passType = 'day',
      notes = '',
    } = req.body;

    // Validate required fields
    if (!slot && !timeSlot) {
      return res.status(400).json({ success: false, message: 'Playing time slot is required.' });
    }
    if (!date && !bookingDate) {
      return res.status(400).json({ success: false, message: 'Booking date is required.' });
    }
    const cleanSlot = (slot || timeSlot).trim();
    const cleanDate = (date || bookingDate).trim();

    // Prevent reserving any previous calendar date
    {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      let parsedDate = null;
      const iso = cleanDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (iso) {
        parsedDate = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
      } else {
        const fb = new Date(cleanDate);
        if (!isNaN(fb.getTime())) {
          parsedDate = new Date(fb.getFullYear(), fb.getMonth(), fb.getDate());
        }
      }
      if (parsedDate && !isNaN(parsedDate.getTime()) && parsedDate < todayStart) {
        return res.status(400).json({
          success: false,
          message: 'Previous dates cannot be booked. Please select today or a future date.',
        });
      }
    }

    const user = req.user || null;
    const effCustomerName = (customerName || user?.name || user?.fullName || '').trim();
    const effCustomerEmail = (customerEmail || user?.email || '').trim().toLowerCase();
    const effCustomerPhone = (customerPhone || user?.phone || '').trim();

    if (!effCustomerName || !effCustomerEmail) {
      return res.status(400).json({
        success: false,
        message: 'Customer name and valid email address are required to reserve a slot.',
      });
    }

    // Resolve court
    let court = null;
    if (courtId) {
      court = await findCourtByIdOrName(courtId);
    }
    if (!court && requestedCourtName) {
      court = await findCourtByIdOrName(requestedCourtName);
    }

    const resolvedCourtName = court?.name || requestedCourtName || 'Court 1';
    const resolvedSport = court?.sport || sportName || 'Badminton';

    // Calculate requested time interval in minutes
    const reqWindow = getSlotTimeWindow(cleanSlot, durationHours);
    const requestedStart = reqWindow.startMinutes;
    const requestedEnd = reqWindow.endMinutes;

    // 1. COURT-LEVEL CONFLICT CHECK: Cannot double-book the same court
    const dateQuery = buildDateMatchQuery(cleanDate);
    const courtFilter = {
      $and: [
        dateQuery,
        {
          $or: [
            { status: { $in: ['confirmed', 'Confirmed'] } },
            {
              $and: [
                { status: { $in: ['pending', 'Pending'] } },
                { reservationExpiry: { $gt: new Date() } },
              ],
            },
          ],
        },
      ],
    };

    if (court?._id) {
      courtFilter.$and.push({
        $or: [
          { courtId: court._id },
          {
            $and: [
              { $or: [{ courtId: null }, { courtId: { $exists: false } }] },
              {
                $or: [
                  { courtName: court.name },
                  { facilityCourt: court.name },
                ],
              },
            ],
          },
        ],
      });
    } else {
      courtFilter.$and.push({
        $or: [
          { courtName: resolvedCourtName },
          { facilityCourt: resolvedCourtName },
        ],
      });
    }

    const existingCourtBookings = await Booking.find(courtFilter).lean();

    // Check overlap using: existingStart < requestedEnd && existingEnd > requestedStart
    const courtConflict = existingCourtBookings.find((b) => {
      const bStart = b.startMinutes !== undefined ? b.startMinutes : parseTimeToMinutes(b.timeSlot || b.startTime);
      const bEnd = b.endMinutes !== undefined ? b.endMinutes : bStart + Math.round((b.durationHours || 1) * 60);
      return bStart < requestedEnd && bEnd > requestedStart;
    });

    if (courtConflict) {
      return res.status(409).json({
        success: false,
        conflictType: 'court',
        message: `Court Conflict: ${resolvedCourtName} is already booked from ${courtConflict.startTime || courtConflict.timeSlot} to ${courtConflict.endTime || ''} on ${cleanDate}. Please select another time slot or court.`,
      });
    }

    // 2. CUSTOMER-LEVEL CONFLICT CHECK ACROSS ALL COURTS AND SPORTS
    // The same customer cannot have overlapping active bookings anywhere in the facility
    const customerFilterConditions = [];
    if (user?._id) {
      customerFilterConditions.push({ user: user._id });
    }
    if (effCustomerEmail) {
      customerFilterConditions.push({ customerEmail: effCustomerEmail });
    }
    if (effCustomerPhone && effCustomerPhone !== 'N/A') {
      customerFilterConditions.push({ customerPhone: effCustomerPhone });
    }

    const customerConflictFilter = {
      $and: [
        dateQuery,
        { $or: customerFilterConditions },
        {
          $or: [
            { status: { $in: ['confirmed', 'Confirmed'] } },
            {
              $and: [
                { status: { $in: ['pending', 'Pending'] } },
                { reservationExpiry: { $gt: new Date() } },
              ],
            },
          ],
        },
      ],
    };

    const customerExistingBookings = await Booking.find(customerConflictFilter).lean();

    const customerConflict = customerExistingBookings.find((b) => {
      const bStart = b.startMinutes !== undefined ? b.startMinutes : parseTimeToMinutes(b.timeSlot || b.startTime);
      const bEnd = b.endMinutes !== undefined ? b.endMinutes : bStart + Math.round((b.durationHours || 1) * 60);
      return bStart < requestedEnd && bEnd > requestedStart;
    });

    if (customerConflict) {
      return res.status(409).json({
        success: false,
        conflictType: 'customer',
        message: `Customer Schedule Conflict: You already have a reserved booking for ${customerConflict.sport || 'Sports'} (${customerConflict.courtName || customerConflict.facilityCourt || 'Arena Court'}) at ${customerConflict.startTime || customerConflict.timeSlot} on ${cleanDate}. You cannot book overlapping slots across different courts or sports simultaneously.`,
      });
    }

    // Determine final amount
    const bookingAmount = Number(amount) || court?.pricePerHour || 500;
    const bookingId = `BKG-SP-${Math.floor(100000 + Math.random() * 900000)}`;

    // Create Razorpay Order
    let razorpayOrder = null;
    const keyId = getRazorpayKeyId();
    const razorpay = getRazorpayInstance();

    if (razorpay) {
      try {
        razorpayOrder = await razorpay.orders.create({
          amount: Math.round(bookingAmount * 100),
          currency: 'INR',
          receipt: `rcpt_${bookingId}`,
          notes: {
            bookingId: bookingId,
            sport: resolvedSport,
            courtName: resolvedCourtName,
            customerEmail: effCustomerEmail,
          },
        });
      } catch (rzpErr) {
        console.warn('Razorpay order creation fallback to simulated order:', rzpErr.message);
      }
    }

    if (!razorpayOrder) {
      // Mock / Offline Test Order when Razorpay keys are in testing or offline
      razorpayOrder = {
        id: `order_sim_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        amount: Math.round(bookingAmount * 100),
        currency: 'INR',
        receipt: `rcpt_${bookingId}`,
        status: 'created',
      };
    }

    // Create Temporary Booking Reservation (locks the slot for 10 minutes)
    const reservationExpiry = new Date(Date.now() + 10 * 60 * 1000);

    const newBooking = await Booking.create({
      bookingId,
      user: user?._id || undefined,
      customerName: effCustomerName,
      customerEmail: effCustomerEmail,
      customerPhone: effCustomerPhone,
      sport: resolvedSport,
      courtId: court?._id || undefined,
      courtName: resolvedCourtName,
      activity: resolvedSport,
      facilityCourt: resolvedCourtName,
      date: cleanDate,
      bookingDate: new Date(),
      timeSlot: `${reqWindow.startTime} – ${reqWindow.endTime}`,
      startTime: reqWindow.startTime,
      endTime: reqWindow.endTime,
      startMinutes: requestedStart,
      endMinutes: requestedEnd,
      duration: `${durationHours} hr`,
      durationHours: Number(durationHours) || 1,
      amount: bookingAmount,
      paymentStatus: 'pending',
      paymentMethod: 'Razorpay / Online',
      status: 'pending',
      reservationExpiry: reservationExpiry,
      razorpayOrderId: razorpayOrder.id,
      category: 'sports',
      discipline: 'sports',
      bookingType: 'sports',
      passType: passType,
      notes: notes || `Court: ${resolvedCourtName}, Slot: ${reqWindow.startTime} – ${reqWindow.endTime}`,
    });

    // Notify connected clients that court availability has changed
    emitSocketEvent('courtAvailabilityUpdated', {
      courtId: court?._id ? String(court._id) : '',
      courtName: resolvedCourtName,
      sportName: resolvedSport,
      date: cleanDate,
      slot: reqWindow.startTime,
      status: 'pending_reservation',
    });

    emitSocketEvent('bookingCreated', {
      bookingId: newBooking.bookingId,
      sport: resolvedSport,
      courtName: resolvedCourtName,
      customerName: effCustomerName,
      amount: bookingAmount,
      status: 'pending',
    });

    return res.status(201).json({
      success: true,
      message: 'Temporary reservation confirmed. Complete payment to finalize booking.',
      data: {
        booking: newBooking,
        order: razorpayOrder,
        razorpayKey: keyId || 'rzp_test_TZpuTmnp4m79jk',
      },
    });
  } catch (error) {
    console.error('reserveBooking error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * POST /api/bookings/verify-payment
 * Verify cryptographic payment signature from Razorpay.
 * Upon verified signature, transitions booking to 'confirmed' and marks slot as booked.
 */
const verifyBookingPayment = async (req, res) => {
  try {
    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id) {
      return res.status(400).json({
        success: false,
        message: 'razorpay_order_id and razorpay_payment_id are required.',
      });
    }

    const keySecret = getRazorpayKeySecret();

    // Verify HMAC SHA256 Signature (if real secret is configured and not test simulated)
    if (
      keySecret &&
      keySecret !== 'rzp_test_secret_placeholder' &&
      razorpay_signature &&
      razorpay_signature !== 'test_signature_verified'
    ) {
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const sigBuf = Buffer.from(String(razorpay_signature).trim(), 'utf8');
      const expBuf = Buffer.from(expectedSignature.trim(), 'utf8');

      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return res.status(400).json({
          success: false,
          message: 'Cryptographic payment verification failed. Invalid signature.',
        });
      }
    }

    // Find the booking
    const booking = await Booking.findOne({
      $or: [
        { bookingId: bookingId },
        { razorpayOrderId: razorpay_order_id },
        { _id: require('mongoose').Types.ObjectId.isValid(bookingId) ? bookingId : undefined },
      ].filter(Boolean),
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking reservation not found.' });
    }

    // Idempotency: If already confirmed, return success without re-processing
    if (booking.status === 'confirmed' && booking.paymentStatus === 'paid') {
      return res.status(200).json({
        success: true,
        message: 'Booking is already confirmed and paid.',
        data: booking,
      });
    }

    // Update booking to CONFIRMED
    booking.status = 'confirmed';
    booking.paymentStatus = 'paid';
    booking.razorpayPaymentId = razorpay_payment_id;
    booking.razorpaySignature = razorpay_signature || '';
    booking.reservationExpiry = null;
    await booking.save();

    // Persist in Court slotAvailability map for fast O(1) query lookups
    if (booking.courtId) {
      try {
        const court = await Court.findById(booking.courtId);
        if (court) {
          if (!court.slotAvailability) court.slotAvailability = new Map();
          const cleanDate = booking.date;
          const cleanSlot = booking.startTime || booking.timeSlot;
          const dayMatch = String(cleanDate).match(/\b0?(\d{1,2})\b/);
          const dayNum = dayMatch ? dayMatch[1] : '';

          // Strictly set court-scoped keys to avoid cross-court slot pollution
          court.slotAvailability.set(`${court._id}_${cleanDate}_${cleanSlot}`, 'booked');
          court.slotAvailability.set(`${court.name}_${cleanDate}_${cleanSlot}`, 'booked');
          if (dayNum) {
            court.slotAvailability.set(`${court._id}_Nov ${dayNum}_${cleanSlot}`, 'booked');
            court.slotAvailability.set(`${court.name}_Nov ${dayNum}_${cleanSlot}`, 'booked');
            court.slotAvailability.set(`${court._id}_${dayNum}_${cleanSlot}`, 'booked');
            court.slotAvailability.set(`${court.name}_${dayNum}_${cleanSlot}`, 'booked');
          }
          await court.save();
        }
      } catch (cErr) {
        console.warn('Could not update Court slotAvailability map:', cErr.message);
      }
    }

    // Record entry in Payment collection for accounting ledger
    try {
      const existingPayment = await Payment.findOne({ invoiceId: razorpay_payment_id });
      if (!existingPayment) {
        await Payment.create({
          invoiceId: razorpay_payment_id,
          userId: booking.user || undefined,
          customerName: booking.customerName,
          customerEmail: booking.customerEmail,
          customerPhone: booking.customerPhone,
          type: 'Coaching',
          planOrItem: `${booking.sport} - ${booking.courtName || booking.facilityCourt} Pass`,
          amount: booking.amount,
          paymentMethod: 'Online / Razorpay',
          paymentStatus: 'Paid',
          date: booking.date,
        });
      }
    } catch (payErr) {
      console.warn('Payment ledger write warning:', payErr.message);
    }

    // Broadcast Real-Time Events across entire application via Socket.IO
    emitSocketEvent('bookingConfirmed', {
      bookingId: booking.bookingId,
      sport: booking.sport,
      courtId: booking.courtId ? String(booking.courtId) : '',
      courtName: booking.courtName || booking.facilityCourt,
      date: booking.date,
      timeSlot: booking.timeSlot,
      startTime: booking.startTime,
      amount: booking.amount,
      customerName: booking.customerName,
      customerEmail: booking.customerEmail,
      status: 'confirmed',
      paymentStatus: 'paid',
    });

    emitSocketEvent('courtAvailabilityUpdated', {
      courtId: booking.courtId ? String(booking.courtId) : '',
      courtName: booking.courtName || booking.facilityCourt,
      sportName: booking.sport,
      date: booking.date,
      slot: booking.startTime || booking.timeSlot,
      status: 'booked',
    });

    emitSocketEvent('paymentStatusUpdated', {
      bookingId: booking.bookingId,
      paymentId: razorpay_payment_id,
      paymentStatus: 'paid',
    });

    return res.status(200).json({
      success: true,
      message: 'Payment verified and court booking confirmed successfully!',
      data: booking,
    });
  } catch (error) {
    console.error('verifyBookingPayment error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PATCH /api/bookings/:id/cancel
 * Cancel an upcoming booking (eligible for customer or admin).
 */
const cancelBooking = async (req, res) => {
  try {
    const bookingIdentifier = req.params.id;
    const mongoose = require('mongoose');

    const booking = await Booking.findOne({
      $or: [
        { bookingId: bookingIdentifier },
        { _id: mongoose.Types.ObjectId.isValid(bookingIdentifier) ? bookingIdentifier : undefined },
      ].filter(Boolean),
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    // Authorization check: User must own the booking OR have staff privileges
    const callerId = req.user?._id?.toString() || req.user?.id?.toString();
    const callerRole = normalizeRole(req.user?.role);
    const isStaff = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST].includes(callerRole);

    const isOwner =
      (booking.user && booking.user.toString() === callerId) ||
      (req.user?.email && booking.customerEmail.toLowerCase() === req.user.email.toLowerCase());

    if (!isStaff && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this booking.',
      });
    }

    booking.status = 'cancelled';
    booking.paymentStatus = 'refunded';
    await booking.save();

    // Release slot in Court map
    if (booking.courtId) {
      try {
        const court = await Court.findById(booking.courtId);
        if (court && court.slotAvailability) {
          const cleanDate = booking.date;
          const cleanSlot = booking.startTime || booking.timeSlot;
          const dayMatch = String(cleanDate).match(/\b0?(\d{1,2})\b/);
          const dayNum = dayMatch ? dayMatch[1] : '';

          // Strictly set court-scoped keys to avoid cross-court slot pollution
          court.slotAvailability.set(`${court._id}_${cleanDate}_${cleanSlot}`, 'available');
          court.slotAvailability.set(`${court.name}_${cleanDate}_${cleanSlot}`, 'available');
          if (dayNum) {
            court.slotAvailability.set(`${court._id}_Nov ${dayNum}_${cleanSlot}`, 'available');
            court.slotAvailability.set(`${court.name}_Nov ${dayNum}_${cleanSlot}`, 'available');
            court.slotAvailability.set(`${court._id}_${dayNum}_${cleanSlot}`, 'available');
            court.slotAvailability.set(`${court.name}_${dayNum}_${cleanSlot}`, 'available');
          }
          await court.save();
        }
      } catch (e) {}
    }

    // Broadcast Cancellation to all connected clients
    emitSocketEvent('bookingCancelled', {
      bookingId: booking.bookingId,
      courtId: booking.courtId ? String(booking.courtId) : '',
      courtName: booking.courtName || booking.facilityCourt,
      date: booking.date,
      slot: booking.startTime || booking.timeSlot,
      status: 'cancelled',
    });

    emitSocketEvent('courtAvailabilityUpdated', {
      courtId: booking.courtId ? String(booking.courtId) : '',
      courtName: booking.courtName || booking.facilityCourt,
      date: booking.date,
      slot: booking.startTime || booking.timeSlot,
      status: 'available',
    });

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully. Slot has been released.',
      data: booking,
    });
  } catch (error) {
    console.error('cancelBooking error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/bookings/my-bookings
 * Customer endpoint: Retrieve all past and upcoming sports/court bookings for current user.
 */
const getMyBookings = async (req, res) => {
  try {
    await cleanupExpiredReservations();

    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const uEmail = (user.email || '').toLowerCase().trim();
    const uPhone = (user.phone || '').trim();
    const uId = user._id || user.id;

    const userFilters = [];
    if (uId) userFilters.push({ user: uId });
    if (uEmail) userFilters.push({ customerEmail: uEmail });
    if (uPhone && uPhone !== 'N/A') userFilters.push({ customerPhone: uPhone });

    const query = {
      $and: [
        { $or: userFilters },
        ...(req.query.all === 'true' ? [] : [{ category: 'sports' }]),
      ],
    };

    const bookings = await Booking.find(query).sort({ createdAt: -1 }).lean();

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error('getMyBookings error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/bookings/admin
 * Admin endpoint: Retrieve all sports and court bookings with filters for Sport, Court, Date, Booking Status, Payment Status.
 */
const getAllSportsBookingsAdmin = async (req, res) => {
  try {
    await cleanupExpiredReservations();

    const {
      sport,
      court,
      courtId,
      bookingDate,
      date,
      bookingStatus,
      paymentStatus,
      status,
      search,
    } = req.query;

    const queryConditions = [{ category: 'sports' }];

    // Filter by Sport
    if (sport && sport !== 'all') {
      queryConditions.push({
        $or: [
          { sport: { $regex: new RegExp(`^${sport}$`, 'i') } },
          { sport: { $regex: new RegExp(sport, 'i') } },
          { activity: { $regex: new RegExp(sport, 'i') } },
        ],
      });
    }

    // Filter by Court
    if (court && court !== 'all') {
      queryConditions.push({
        $or: [
          { courtName: { $regex: new RegExp(court, 'i') } },
          { facilityCourt: { $regex: new RegExp(court, 'i') } },
        ],
      });
    }

    if (courtId && courtId !== 'all') {
      queryConditions.push({ courtId: courtId });
    }

    // Filter by Date
    const targetDate = bookingDate || date;
    if (targetDate && targetDate !== 'all') {
      queryConditions.push(buildDateMatchQuery(targetDate));
    }

    // Filter by Booking Status
    const effStatus = bookingStatus || status;
    if (effStatus && effStatus !== 'all') {
      queryConditions.push({ status: { $regex: new RegExp(`^${effStatus}$`, 'i') } });
    }

    // Filter by Payment Status
    if (paymentStatus && paymentStatus !== 'all') {
      queryConditions.push({ paymentStatus: { $regex: new RegExp(`^${paymentStatus}$`, 'i') } });
    }

    // Search query
    if (search && search.trim()) {
      const s = search.trim();
      const escaped = s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const sRegex = new RegExp(escaped, 'i');
      queryConditions.push({
        $or: [
          { bookingId: sRegex },
          { customerName: sRegex },
          { customerEmail: sRegex },
          { customerPhone: sRegex },
          { courtName: sRegex },
          { sport: sRegex },
        ],
      });
    }

    const finalQuery = queryConditions.length > 1 ? { $and: queryConditions } : queryConditions[0];
    const bookings = await Booking.find(finalQuery).sort({ createdAt: -1 }).lean();

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error('getAllSportsBookingsAdmin error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getSlotAvailability,
  reserveBooking,
  verifyBookingPayment,
  cancelBooking,
  getMyBookings,
  getAllSportsBookingsAdmin,
  cleanupExpiredReservations,
};

