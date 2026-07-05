const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { initDatabase } = require('./config/db');

// Route Imports
const authRoutes = require('./routes/auth');
const guardRoutes = require('./routes/guards');
const siteRoutes = require('./routes/sites');
const assignmentRoutes = require('./routes/assignments');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON Parsing
app.use(cors());
app.use(express.json());

// Root endpoint for status check
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Security HRMS API',
    status: 'Healthy',
    timestamp: new Date()
  });
});

// Mounting API Routes
app.use('/api/auth', authRoutes);
app.use('/api/guards', guardRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/assignments', assignmentRoutes);

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'An internal server error occurred',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// Initialize DB and start server
const startServer = async () => {
  await initDatabase();
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
