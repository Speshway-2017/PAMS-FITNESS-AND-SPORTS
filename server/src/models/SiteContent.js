const mongoose = require('mongoose');

const SiteContentSchema = new mongoose.Schema(
  {
    hero: {
      announcement: {
        enabled: { type: Boolean, default: true },
        text: { type: String, default: '🔥 PAMS Arena Championships 2026: Open Registration is Now Live!' },
        badge: { type: String, default: 'Special Event' },
        link: { type: String, default: '#sports' },
      },
      slides: [
        {
          id: { type: Number, default: 0 },
          categoryTracker: { type: String, default: 'FITNESS / SPORTS / WELLNESS' },
          headlineTop: { type: String, default: 'TRAIN HARD.' },
          headlineHighlight: { type: String, default: 'PLAY HARDER.' },
          subtext: { type: String, default: 'Get access to world-class gyms, expert trainers, and multiple sports — all in one place.' },
          ctaPrimary: { type: String, default: 'Join Now' },
          ctaSecondary: { type: String, default: 'Explore Sports' },
          badge: { type: String, default: 'Strength & Performance' },
        },
        {
          id: { type: Number, default: 1 },
          categoryTracker: { type: String, default: 'CRICKET / BASKETBALL / ARENA' },
          headlineTop: { type: String, default: 'UNLEASH POWER.' },
          headlineHighlight: { type: String, default: 'OWN THE GAME.' },
          subtext: { type: String, default: 'Floodlit cricket stadiums, championship basketball courts, and professional sports coaching.' },
          ctaPrimary: { type: String, default: 'Book Slot' },
          ctaSecondary: { type: String, default: 'View Arenas' },
          badge: { type: String, default: 'Pro Sports Arena' },
        },
        {
          id: { type: Number, default: 2 },
          categoryTracker: { type: String, default: 'SWIMMING / BADMINTON / YOGA' },
          headlineTop: { type: String, default: 'CHAMPIONS RISE.' },
          headlineHighlight: { type: String, default: 'REACH NEW PEAKS.' },
          subtext: { type: String, default: 'Olympic temperature-controlled pools, precision badminton courts, and holistic wellness studios.' },
          ctaPrimary: { type: String, default: 'Start Free Trial' },
          ctaSecondary: { type: String, default: 'Meet Coaches' },
          badge: { type: String, default: 'Agility & Recovery' },
        },
      ],
    },
    sports: {
      sectionTitle: { type: String, default: 'SPORTS' },
      sectionSubtitle: { type: String, default: 'Play. Compete. Grow.' },
      items: [
        {
          id: { type: String, default: 'football' },
          name: { type: String, default: 'Football' },
          type: { type: String, default: 'Outdoor' },
          pricePerHour: { type: Number, default: 1200 },
          courtsCount: { type: Number, default: 2 },
          description: { type: String, default: 'FIFA Standard 7-a-side artificial turf with tournament floodlights' },
        },
        {
          id: { type: String, default: 'badminton' },
          name: { type: String, default: 'Badminton' },
          type: { type: String, default: 'Indoor' },
          pricePerHour: { type: Number, default: 500 },
          courtsCount: { type: Number, default: 6 },
          description: { type: String, default: 'BWF certified wooden synthetic courts with pro lighting' },
        },
        {
          id: { type: String, default: 'cricket' },
          name: { type: String, default: 'Cricket' },
          type: { type: String, default: 'Outdoor' },
          pricePerHour: { type: Number, default: 1500 },
          courtsCount: { type: Number, default: 4 },
          description: { type: String, default: 'Pro bowling machine nets & floodlit box cricket arena' },
        },
        {
          id: { type: String, default: 'basketball' },
          name: { type: String, default: 'Basketball' },
          type: { type: String, default: 'Indoor' },
          pricePerHour: { type: Number, default: 800 },
          courtsCount: { type: Number, default: 2 },
          description: { type: String, default: 'FIBA regulation hardwood court with electronic scoreboards' },
        },
        {
          id: { type: String, default: 'swimming' },
          name: { type: String, default: 'Swimming' },
          type: { type: String, default: 'Indoor' },
          pricePerHour: { type: Number, default: 400 },
          courtsCount: { type: Number, default: 1 },
          description: { type: String, default: 'Olympic 50m temperature-controlled 8-lane swimming facility' },
        },
        {
          id: { type: String, default: 'pickleball' },
          name: { type: String, default: 'Pickleball' },
          type: { type: String, default: 'Indoor' },
          pricePerHour: { type: Number, default: 600 },
          courtsCount: { type: Number, default: 3 },
          description: { type: String, default: 'Dynamic indoor pickleball courts with tournament-grade surface' },
        },
      ],
    },
    gym: {
      sectionTitle: { type: String, default: 'GYM & FITNESS' },
      sectionSubtitle: { type: String, default: 'Engineered For Peak Physical Performance' },
      stats: [
        { label: { type: String, default: 'Floor Area' }, value: { type: String, default: '15,000+ sq.ft' } },
        { label: { type: String, default: 'Pro Equipment' }, value: { type: String, default: '120+ Machines' } },
        { label: { type: String, default: 'Certified Coaches' }, value: { type: String, default: '25+ Trainers' } },
        { label: { type: String, default: 'Active Athletes' }, value: { type: String, default: '2,500+ Members' } },
      ],
    },
    contact: {
      phone: { type: String, default: '+91 98765 43210' },
      altPhone: { type: String, default: '+91 87654 32109' },
      email: { type: String, default: 'contact@pamsfitness.com' },
      supportEmail: { type: String, default: 'support@pamsfitness.com' },
      address: { type: String, default: 'Plot 42, Silicon Valley Sports Arena, Hitech City Main Road, Hyderabad, Telangana 500081' },
      workingHours: { type: String, default: 'Monday – Sunday: 5:00 AM – 11:00 PM' },
      socialLinks: {
        instagram: { type: String, default: 'https://instagram.com/pams_fitness' },
        facebook: { type: String, default: 'https://facebook.com/pamsfitness' },
        twitter: { type: String, default: 'https://x.com/pamsfitness' },
        youtube: { type: String, default: 'https://youtube.com/@pamsfitness' },
      },
      copyrightText: { type: String, default: '© 2026 PAMS Fitness & Sports Arena. All Rights Reserved.' },
    },
    lastUpdatedBy: { type: String, default: 'Super Admin' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteContent', SiteContentSchema);
