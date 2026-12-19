const mongoose = require('mongoose');

async function connectDatabase() {
  const { MONGO_URI } = process.env;
  if (!MONGO_URI) {
    throw new Error('MONGO_URI is required');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(MONGO_URI);
  console.info(`MongoDB connected: ${mongoose.connection.host}`);
}

module.exports = connectDatabase;
