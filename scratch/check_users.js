const path = require('path');
const root = 'c:/Users/ABHISHEK/OneDrive/Desktop/PAMS-FITNESS-AND-SPORTS';
const mongoose = require(path.join(root, 'server/node_modules/mongoose'));
const dotenv = require(path.join(root, 'server/node_modules/dotenv'));
dotenv.config({ path: path.join(root, 'server/.env') });

async function check() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB');
    const db = mongoose.connection.db;
    const users = await db.collection('users').find({}).toArray();
    console.log(`Total users: ${users.length}`);
    users.forEach(u => {
      console.log(`User: ${u.name} | Email: ${u.email} | Role: ${u.role} | AdminDomain: ${u.adminDomain} | AssignedService: ${u.assignedService} | Activities: ${JSON.stringify(u.activities)}`);
    });

    const payments = await db.collection('payments').find({}).toArray();
    console.log(`\nTotal payments: ${payments.length}`);
    payments.forEach(p => {
      console.log(`Payment: ${p.invoiceId} | Customer: ${p.customerName} | Type: ${p.type} | Plan: ${p.planOrItem} | Amount: ${p.amount}`);
    });

    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

check();
