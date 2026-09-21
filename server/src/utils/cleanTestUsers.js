const mongoose = require('mongoose');
require('dotenv').config();

async function cleanUsers() {
  try {
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pams_fitness';
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');
    
    // Clean up all non-master users or all users except superadmin auth
    const collections = await mongoose.connection.db.listCollections().toArray();
    const userCollectionExists = collections.some(c => c.name === 'users');
    
    if (userCollectionExists) {
      const usersCol = mongoose.connection.db.collection('users');
      // Delete test users like jayanth, nani, or any dummy users
      const result = await usersCol.deleteMany({
        email: { $in: ['jayanthyeswanth9@gmail.com', 'nani@gmail.com', 'karthik.reddy@gmail.com', 'priya.s@outlook.com', 'vikram.coach@pams.com', 'arjun.verma@gmail.com'] }
      });
      console.log('Removed test users count:', result.deletedCount);
    }
    
    await mongoose.disconnect();
    console.log('Disconnected');
  } catch (err) {
    console.log('MongoDB cleanup result:', err.message);
  }
}

cleanUsers();
