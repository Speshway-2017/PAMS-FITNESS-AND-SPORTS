const mongoose = require('mongoose');

const trainerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      index: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    specialty: {
      type: String,
      required: true,
    },
    specialization: {
      type: String,
      default: '',
    },
    trainingCategory: {
      type: String,
      enum: ['gym', 'sports', 'Gym Training', 'Sports Training'],
      default: 'gym',
      index: true,
    },
    experience: {
      type: String,
      required: true,
    },
    availability: {
      shift: { type: String, default: '06:00 AM - 02:00 PM' },
      days: { type: [String], default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] },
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
    profileImage: {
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
