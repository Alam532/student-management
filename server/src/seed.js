require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const connectDatabase = require('./config/db');

async function seedAdmin() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = process.env.ADMIN_NAME || 'System Administrator';

  if (!email) throw new Error('ADMIN_EMAIL is required');
  if (password.length < 8) throw new Error('ADMIN_PASSWORD must be at least 8 characters');

  await connectDatabase();
  const existingAccount = await User.findOne({ email }).select('role');
  if (existingAccount) {
    if (existingAccount.role !== 'admin') {
      throw new Error(`The account ${email} already exists without the admin role; choose another ADMIN_EMAIL`);
    }
    console.info(`Admin account already exists: ${email}`);
    return;
  }

  await User.create({ name, email, password, role: 'admin' });
  console.info(`Admin account created: ${email}`);
}

seedAdmin()
  .catch((error) => {
    console.error('Unable to seed admin account', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
