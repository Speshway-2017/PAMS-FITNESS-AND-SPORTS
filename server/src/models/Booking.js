const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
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
    },
    customerPhone: {
      type: String,
      trim: true,
      default: '',
    },
    activity: {
      type: String,
      required: true,
    },
    facilityCourt: {
      type: String,
      default: 'Court 1 / Main Arena',
    },
    date: {
      type: String,
      required: true,
    },
    timeSlot: {
      type: String,
      required: true,
    },
    duration: {
      type: String,
      default: '60 mins',
    },
    amount: {
      type: Number,
      required: true,
      default: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['paid', 'pending', 'refunded', 'failed'],
      default: 'paid',
    },
    paymentMethod: {
      type: String,
      default: 'UPI / Online',
    },
    status: {
      type: String,
      enum: ['confirmed', 'pending', 'completed', 'cancelled'],
      default: 'confirmed',
    },
    trainerAssigned: {
      type: String,
      default: 'None',
    },
    category: {
      type: String,
      enum: ['fitness', 'sports'],
      default: 'fitness',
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
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Booking = mongoose.model('Booking', bookingSchema);
module.exports = Booking;
