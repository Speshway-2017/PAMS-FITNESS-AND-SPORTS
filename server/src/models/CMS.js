const mongoose = require('mongoose');

const cmsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'landing_cms',
      unique: true,
      index: true,
    },
    brand: {
      name: { type: String, default: 'PAMS' },
      subname: { type: String, default: 'FITNESS & SPORTS' },
      tagline: { type: String, default: 'MOVE. PLAY. BECOME MORE.' },
      logo: { type: String, default: '' },
    },
    hero: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    horizontalWords: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    exploreEscape: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    supplements: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    equipment: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    footer: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    memberships: {
      type: mongoose.Schema.Types.Mixed,
      default: [],
    },
  },
  {
    timestamps: true,
    strict: false,
  }
);

module.exports = mongoose.model('CMS', cmsSchema);
