const mongoose = require('mongoose');

const sportsServiceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a sports arena name'],
      trim: true,
    },
    icon: {
      type: String,
      default: 'badminton',
    },
    category: {
      type: String,
      default: 'sports',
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
      default: 48,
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
      enum: ['active', 'inactive', 'maintenance'],
      default: 'active',
    },
    features: {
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
