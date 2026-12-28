const mongoose = require('mongoose');
const { ALL_BOOKING_STATUS_VALUES, BOOKING_STATUSES } = require('../constants/bookingStatuses');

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
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      index: true,
    },
    trainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      default: null,
      index: true,
    },
    preferredTrainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      default: null,
    },
    preferredTrainerName: {
      type: String,
      default: '',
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
    trainingCategory: {
      type: String,
      trim: true,
      default: 'Gym Training',
      index: true,
    },
    trainingProgram: {
      type: String,
      trim: true,
      default: '',
      index: true,
    },
    trainingType: {
      type: String,
      trim: true,
      default: '1-on-1 Personal Training',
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
    bookingStatus: {
      type: String,
      enum: [...ALL_BOOKING_STATUS_VALUES, 'confirmed', 'pending', 'completed', 'cancelled', 'expired'],
      default: BOOKING_STATUSES.PENDING_APPROVAL,
      index: true,
    },
    adminApproval: {
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
      },
      reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      reviewedByName: { type: String, default: '' },
      reviewedAt: { type: Date, default: null },
      remarks: { type: String, default: '' },
    },
    trainerAcceptance: {
      status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected', 'reschedule_requested'],
        default: 'pending',
      },
      respondedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      respondedByName: { type: String, default: '' },
      respondedAt: { type: Date, default: null },
      reason: { type: String, default: '' },
    },
    rescheduleProposal: {
      proposedDate: { type: String, default: '' },
      proposedTimeSlot: { type: String, default: '' },
      requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      requestedByRole: { type: String, default: '' },
      reason: { type: String, default: '' },
      status: { type: String, enum: ['none', 'pending', 'approved', 'rejected'], default: 'none' },
      requestedAt: { type: Date, default: null },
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
    requirements: {
      type: String,
      default: '',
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

// Keep user/userId and trainingCategory/category mirrored
bookingSchema.pre('save', function () {
  if (this.userId && !this.user) this.user = this.userId;
  if (this.user && !this.userId) this.userId = this.user;
  if (this.requirements && !this.notes) this.notes = this.requirements;
  if (this.notes && !this.requirements) this.requirements = this.notes;
  if (!this.trainingProgram && this.activity) this.trainingProgram = this.activity;
  if (!this.trainingCategory) {
    this.trainingCategory = this.category === 'sports' || this.discipline === 'sports' ? 'Sports Training' : 'Gym Training';
  }
});

// Compound indexes for high-speed conflict checks and overlap queries
bookingSchema.index({ courtId: 1, date: 1, status: 1 });
bookingSchema.index({ customerEmail: 1, date: 1, status: 1 });
bookingSchema.index({ customerPhone: 1, date: 1, status: 1 });
bookingSchema.index({ user: 1, date: 1, status: 1 });
bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ trainerId: 1, date: 1, bookingStatus: 1 });
bookingSchema.index({ category: 1, createdAt: -1 });

const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
module.exports = Booking;
