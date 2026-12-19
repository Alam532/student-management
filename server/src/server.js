require('dotenv').config();
const app = require('./app');
const connectDatabase = require('./config/db');

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set to a secret of at least 32 characters');
  }

  await connectDatabase();
  const server = app.listen(port, () => {
    console.info(`API listening on port ${port}`);
  });

  const shutdown = (signal) => {
    console.info(`${signal} received; closing server`);
    server.close(async (error) => {
      if (error) {
        console.error('Error closing HTTP server', error);
        process.exitCode = 1;
      }
      const mongoose = require('mongoose');
      try {
        await mongoose.disconnect();
      } catch (disconnectError) {
        console.error('Error disconnecting from MongoDB', disconnectError);
        process.exitCode = 1;
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((error) => {
  console.error('Unable to start API', error);
  process.exitCode = 1;
});
