const mongoose = require('mongoose');
require('dotenv').config({ path: 'server/.env' });
const Booking = require('../server/src/models/Booking');

async function check() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pams');
    const bookings = await Booking.find();
    console.log('Total bookings in DB:', bookings.length);
    bookings.forEach(b => {
      console.log(`ID: ${b.bookingId}, Cat: ${b.category}, Act: ${b.activity}, Customer: ${b.customerName}`);
    });
    await mongoose.disconnect();
  } catch (e) {
    console.log('DB error:', e.message);
  }
}
check();

