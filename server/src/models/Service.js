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
    category: {
      type: String,
      enum: ['fitness', 'yoga', 'dance', 'sports', 'wellness', 'other'],
      default: 'fitness',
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
  }
);

module.exports = mongoose.model('Service', serviceSchema);
