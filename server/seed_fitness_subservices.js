const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const Service = require('./src/models/Service');
const FitnessService = require('./src/models/FitnessService');

const SUB_SERVICES = [
  {
    name: 'GYM & STRENGTH TRAINING',
    category: 'fitness',
    icon: 'dumbbell',
    tagline: 'HYPERTROPHY, FREE WEIGHTS & POWERLIFTING ARENA',
    description: 'Full-body hypertrophy, Olympic barbells, plate-loaded machines, and advanced strength conditioning.',
    timings: '06:00 AM – 10:00 PM',
    capacity: 50,
    dayPassPrice: 299,
    monthlyPrice: 2499,
    trainerName: 'Senior Strength Coach',
    status: 'active',
  },
  {
    name: 'ZUMBA FITNESS STUDIO',
    category: 'fitness',
    icon: 'zumba',
    tagline: 'HIGH-ENERGY LATIN CARDIO, DANCE WORKOUTS & TONING',
    description: 'High-intensity Latin dance choreography, cardio burnout, rhythmic toning, and full-body aerobic fitness.',
    timings: '07:00 AM – 09:00 PM',
    capacity: 35,
    dayPassPrice: 349,
    monthlyPrice: 2199,
    trainerName: 'Certified Zumba Specialist',
    status: 'active',
  },
  {
    name: 'CARDIO & HIIT ZONE',
    category: 'fitness',
    icon: 'cardio',
    tagline: 'TREADMILL SPRINTS, ROWERS, ASSAULT BIKES & METABOLIC CIRCUITS',
    description: 'Commercial curve treadmills, Concept2 rowing ergometers, assault air bikes, and heart-rate zone conditioning.',
    timings: '06:00 AM – 10:00 PM',
    capacity: 40,
    dayPassPrice: 249,
    monthlyPrice: 1999,
    trainerName: 'Endurance Performance Coach',
    status: 'active',
  },
  {
    name: 'CROSSFIT & FUNCTIONAL ARENA',
    category: 'fitness',
    icon: 'crossfit',
    tagline: 'OLYMPIC LIFTING, KETTLEBELLS, SLED PUSHES & CALISTHENICS',
    description: 'Functional rig cage, gymnastics rings, medicine ball slams, plyometric boxes, kettlebell complexes, and daily WOD sessions.',
    timings: '06:00 AM – 09:30 PM',
    capacity: 30,
    dayPassPrice: 399,
    monthlyPrice: 2999,
    trainerName: 'Level-2 CrossFit Instructor',
    status: 'active',
  },
  {
    name: 'YOGA & MINDFULNESS SANCTUARY',
    category: 'fitness',
    icon: 'yoga',
    tagline: 'VINYASA FLOW, HATHA ALIGNMENT, FLEXIBILITY & PRANAYAMA',
    description: 'Serene bamboo floor studio, restorative Yin yoga, Ashtanga flow, core balance, and guided mindfulness meditation.',
    timings: '06:00 AM – 08:30 PM',
    capacity: 30,
    dayPassPrice: 299,
    monthlyPrice: 2299,
    trainerName: 'Master Yoga Acharya',
    status: 'active',
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    for (const sub of SUB_SERVICES) {
      // Upsert in FitnessService
      const existingFit = await FitnessService.findOne({ name: sub.name });
      if (!existingFit) {
        await FitnessService.create(sub);
        console.log(`Created FitnessService: ${sub.name}`);
      } else {
        await FitnessService.updateOne({ _id: existingFit._id }, { $set: sub });
        console.log(`Updated FitnessService: ${sub.name}`);
      }

      // Upsert in Service
      const existingGen = await Service.findOne({ name: sub.name });
      if (!existingGen) {
        await Service.create(sub);
        console.log(`Created Service: ${sub.name}`);
      } else {
        await Service.updateOne({ _id: existingGen._id }, { $set: sub });
        console.log(`Updated Service: ${sub.name}`);
      }
    }

    // Clean up generic/redundant "GYM" if it has typo "STRENGHT"
    const oldGym = await Service.findOne({ name: 'GYM' });
    if (oldGym) {
      await Service.deleteOne({ _id: oldGym._id });
      await FitnessService.deleteOne({ name: 'GYM' });
      console.log('Cleaned up legacy single GYM card in favor of GYM & STRENGTH TRAINING');
    }

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seed();
