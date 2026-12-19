const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const clientOrigins = new Set(
  process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map((origin) => origin.trim())
    : []
);

if (process.env.NODE_ENV !== 'production') {
  clientOrigins.add('http://localhost:5173');
  clientOrigins.add('http://127.0.0.1:5173');
}

app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    origin: Array.from(clientOrigins)
  })
);
app.use(express.json({ limit: '20kb' }));
app.use(express.urlencoded({ extended: false, limit: '20kb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/api/health', (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    message: databaseConnected
      ? 'Student Management API and database are healthy'
      : 'Student Management API is running but the database is unavailable',
    data: { database: databaseConnected ? 'connected' : 'disconnected' }
  });
});
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
