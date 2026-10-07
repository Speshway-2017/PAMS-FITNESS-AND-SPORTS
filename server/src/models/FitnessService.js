const mongoose = require('mongoose');

const fitnessServiceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a fitness service name'],
      trim: true,
    },
    icon: {
      type: String,
      default: 'dumbbell',
    },
    category: {
      type: String,
      default: 'fitness',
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
      default: 'Master Gym Coach',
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
    collection: 'fitness_services',
  }
);

module.exports = mongoose.model('FitnessService', fitnessServiceSchema);
