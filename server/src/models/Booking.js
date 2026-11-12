const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    customerPhone: {
      type: String,
      trim: true,
      default: '',
      index: true,
    },
    sport: {
      type: String,
      trim: true,
      default: '',
      index: true,
    },
    sportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SportsService',
      required: false,
    },
    courtId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Court',
      required: false,
      index: true,
    },
    courtName: {
      type: String,
      trim: true,
      default: '',
    },
    activity: {
      type: String,
      required: true,
      trim: true,
    },
    facilityCourt: {
      type: String,
      default: 'Court 1 / Main Arena',
      trim: true,
    },
    date: {
      type: String,
      required: true,
      index: true,
    },
    bookingDate: {
      type: Date,
      index: true,
    },
    timeSlot: {
      type: String,
      required: true,
    },
    startTime: {
      type: String,
      default: '',
    },
    endTime: {
      type: String,
      default: '',
    },
    startMinutes: {
      type: Number,
      default: 0,
      index: true,
    },
    endMinutes: {
      type: Number,
      default: 0,
      index: true,
    },
    duration: {
      type: String,
      default: '60 mins',
    },
    durationHours: {
      type: Number,
      default: 1,
    },
    amount: {
      type: Number,
      required: true,
      default: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['paid', 'pending', 'refunded', 'failed', 'Paid', 'Pending', 'Refunded', 'Failed'],
      default: 'pending',
      index: true,
    },
    paymentMethod: {
      type: String,
      default: 'Razorpay / Online',
    },
    status: {
      type: String,
      enum: ['confirmed', 'pending', 'completed', 'cancelled', 'expired', 'Confirmed', 'Pending', 'Completed', 'Cancelled', 'Expired'],
      default: 'pending',
      index: true,
    },
    reservationExpiry: {
      type: Date,
      index: true,
    },
    razorpayOrderId: {
      type: String,
      default: '',
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      default: '',
      index: true,
    },
    razorpaySignature: {
      type: String,
      default: '',
    },
    idempotencyKey: {
      type: String,
      default: '',
      index: true,
    },
    trainerAssigned: {
      type: String,
      default: 'None',
    },
    category: {
      type: String,
      enum: ['fitness', 'sports'],
      default: 'fitness',
      index: true,
    },
    discipline: {
      type: String,
      enum: ['fitness', 'sports'],
      default: 'fitness',
    },
    bookingType: {
      type: String,
      default: 'general',
    },
    passType: {
      type: String,
      default: 'day',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for high-speed conflict checks and overlap queries
bookingSchema.index({ courtId: 1, date: 1, status: 1 });
bookingSchema.index({ customerEmail: 1, date: 1, status: 1 });
bookingSchema.index({ customerPhone: 1, date: 1, status: 1 });
bookingSchema.index({ user: 1, date: 1, status: 1 });
bookingSchema.index({ category: 1, createdAt: -1 });

const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
module.exports = Booking;
