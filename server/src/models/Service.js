const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a service name'],
      trim: true,
    },
    icon: {
      type: String,
      default: '🏋️',
    },
    sport: {
      type: String,
      default: '',
    },
    surface: {
      type: String,
      default: '',
    },
    courts: {
      type: Number,
      default: 0,
    },
    pricePerHour: {
      type: Number,
      default: 500,
    },
    peakPricePerHour: {
      type: Number,
      default: 700,
    },
    category: {
      type: String,
      default: 'sports',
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
      default: '06:00 AM - 10:00 PM',
    },
    capacity: {
      type: Number,
      default: 40,
    },
    dayPassPrice: {
      type: Number,
      default: 299,
    },
    monthlyPrice: {
      type: Number,
      default: 2499,
    },
    trainerName: {
      type: String,
      default: 'Head Coach',
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'maintenance', 'Active', 'Inactive', 'Maintenance', 'closed', 'Closed'],
      default: 'active',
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
  }
);

module.exports = mongoose.model('Service', serviceSchema);
