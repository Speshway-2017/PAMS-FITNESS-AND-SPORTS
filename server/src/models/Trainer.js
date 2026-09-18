const mongoose = require('mongoose');

const trainerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    specialty: {
      type: String,
      required: true,
    },
    experience: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      default: 4.9,
    },
    reviewsCount: {
      type: Number,
      default: 40,
    },
    hourlyRate: {
      type: Number,
      default: 1200,
    },
    activeClients: {
      type: Number,
      default: 15,
    },
    status: {
      type: String,
      enum: ['available', 'busy', 'on_leave', 'inactive'],
      default: 'available',
    },
    image: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      default: '',
    },
    certifications: {
      type: [String],
      default: ['Certified Elite Fitness Coach'],
    },
  },
  {
    timestamps: true,
  }
);

const Trainer = mongoose.model('Trainer', trainerSchema);
module.exports = Trainer;
