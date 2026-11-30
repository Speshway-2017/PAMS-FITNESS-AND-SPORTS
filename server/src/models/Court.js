const mongoose = require('mongoose');

const courtSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a court name'],
      trim: true,
    },
    sportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SportsService',
      required: false,
    },
    facility: {
      type: String,
      default: 'Badminton',
      trim: true,
    },
    sport: {
      type: String,
      required: [true, 'Please specify the sport for this court'],
      trim: true,
      index: true,
    },
    courtType: {
      type: String,
      enum: ['Indoor', 'Outdoor', 'indoor', 'outdoor'],
      default: 'Indoor',
    },
    surface: {
      type: String,
      default: 'Synthetic Cushion Floor',
      trim: true,
    },
    courts: {
      type: Number,
      default: 1,
    },
    capacity: {
      type: Number,
      default: 16,
    },
    pricePerHour: {
      type: Number,
      default: 500,
    },
    peakPricePerHour: {
      type: Number,
      default: 700,
    },
    timings: {
      type: String,
      default: '05:30 AM – 11:00 PM',
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive', 'Maintenance', 'active', 'inactive', 'maintenance'],
      default: 'Active',
      index: true,
    },
    description: {
      type: String,
      default: '',
    },
    image: {
      type: String,
      default: '',
    },
    slots: {
      type: [String],
      default: [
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
      ],
    },
    // Map of key `${courtId}_${date}_${slot}` => 'available' | 'booked' | 'unavailable'
    slotAvailability: {
      type: Map,
      of: String,
      default: {},
    },
  },
  {
    timestamps: true,
    collection: 'courts',
  }
);

// Indexes for fast lookup by sport and active status
courtSchema.index({ sport: 1, status: 1 });

module.exports = mongoose.model('Court', courtSchema);
