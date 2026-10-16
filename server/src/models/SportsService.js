const mongoose = require('mongoose');

const sportsServiceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a sports arena name'],
      trim: true,
    },
    sport: {
      type: String,
      default: 'Badminton',
      trim: true,
    },
    surface: {
      type: String,
      default: 'Standard Synthetic Floor',
    },
    courts: {
      type: Number,
      default: 2,
    },
    pricePerHour: {
      type: Number,
      default: 500,
    },
    peakPricePerHour: {
      type: Number,
      default: 700,
    },
    icon: {
      type: String,
      default: 'badminton',
    },
    category: {
      type: String,
      default: 'Indoor Courts',
      trim: true,
    },
    tagline: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
    timings: {
      type: String,
      default: '05:30 AM - 11:00 PM',
    },
    capacity: {
      type: Number,
      default: 24,
    },
    dayPassPrice: {
      type: Number,
      default: 499,
    },
    monthlyPrice: {
      type: Number,
      default: 3499,
    },
    trainerName: {
      type: String,
      default: 'Head Arena Coach',
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'maintenance', 'Active', 'Inactive', 'Maintenance', 'closed', 'Closed'],
      default: 'Active',
    },
    features: {
      type: [String],
      default: [],
    },
    badge: {
      type: String,
      default: '',
    },
    image: {
      type: String,
      default: '',
    },
    imageKey: {
      type: String,
      default: '',
    },
    slots: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'sports_services',
  }
);

module.exports = mongoose.model('SportsService', sportsServiceSchema);
