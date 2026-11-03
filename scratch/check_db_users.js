require('dotenv').config({ path: 'server/.env' });
const mongoose = require('mongoose');

async function checkUsers() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/pams-fitness-sports';
    await mongoose.connect(mongoUri);
    console.log('Connected to DB');
    const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
    const allUsers = await User.find({}).lean();
    console.log('Total users:', allUsers.length);
    const admins = allUsers.filter(u => {
      const r = (u.role || '').toLowerCase();
      return r.includes('admin');
    });
    console.log('Admins count:', admins.length);
    admins.forEach(a => {
      console.log({
        name: a.name,
        email: a.email,
        role: a.role,
        assignedService: a.assignedService,
        adminDomain: a.adminDomain,
        category: a.category
      });
    });
  } catch (err) {
    console.error('DB error:', err.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkUsers();

