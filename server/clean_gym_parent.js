const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const FitnessService = require('./src/models/FitnessService');
const Service = require('./src/models/Service');

async function clean() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');
  const res1 = await FitnessService.deleteMany({
    name: { $in: ['GYM', 'GYM & STRENGTH TRAINING', 'GYM & FITNESS ARENA', 'Gym & Strength Training'] }
  });
  const res2 = await Service.deleteMany({
    name: { $in: ['GYM', 'GYM & STRENGTH TRAINING', 'GYM & FITNESS ARENA', 'Gym & Strength Training'] }
  });
  console.log('Removed from FitnessService:', res1.deletedCount);
  console.log('Removed from Service:', res2.deletedCount);

  const remaining = await FitnessService.find({});
  console.log('Remaining Gym sub-services in DB:', remaining.map(s => s.name));
  process.exit(0);
}

clean().catch(err => {
  console.error(err);
  process.exit(1);
});
