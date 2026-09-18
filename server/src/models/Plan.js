const mongoose = require('mongoose');

const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    tier: {
      type: String,
      enum: ['standard', 'pro', 'elite', 'corporate'],
      default: 'pro',
    },
    price: {
      type: Number,
      required: true,
    },
    billingCycle: {
      type: String,
      enum: ['day', 'monthly', 'quarterly', 'annual'],
      default: 'monthly',
    },
    popular: {
      type: Boolean,
      default: false,
    },
    features: {
      type: [String],
      default: [],
    },
    activeSubscribers: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

const Plan = mongoose.model('Plan', planSchema);
module.exports = Plan;
