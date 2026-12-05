/**
 * Express Application Configuration
 * Orchestrates middleware pipeline, static asset serving, routes, and error handling
 */
const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config/env.config');
const routes = require('./routes');
const requestLogger = require('./middleware/logger.middleware');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');

const app = express();

// ==========================================
// 1. Core Security & Parsing Middleware
// ==========================================
app.use(cors({
  origin: config.cors.origin,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ==========================================
// 2. Logging & Diagnostic Middleware
// ==========================================
app.use(requestLogger);

// ==========================================
// 3. Static Public Assets (Portal Web Dashboard)
// ==========================================
app.use(express.static(path.join(__dirname, '../public'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html') || filePath.endsWith('.js')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
  }
}));
app.use('/assets', express.static(path.join(__dirname, '../assets')));

// ==========================================
// 4. API Routes Mounting (/api/v1)
// ==========================================
app.use(config.apiPrefix, routes);

// Base API landing redirect or information
app.get('/api', (req, res) => {
  res.json({
    message: 'Welcome to the Student Portal Enterprise Base Layer API',
    version: 'v1',
    docs: `${config.apiPrefix}/health`,
    endpoints: [
      `${config.apiPrefix}/auth/login`,
      `${config.apiPrefix}/auth/me`,
      `${config.apiPrefix}/students/profile`,
      `${config.apiPrefix}/students/deadlines`,
      `${config.apiPrefix}/schedule (Timetable & Admin Reconfiguration)`,
      `${config.apiPrefix}/faculty (Directory & Office Hours Advising)`,
      `${config.apiPrefix}/assignments (Submissions & Grading)`,
      `${config.apiPrefix}/fees (Tuition Ledger & Payment)`,
      `${config.apiPrefix}/hall-tickets (Admit Cards & Clearance)`,
      `${config.apiPrefix}/courses`,
      `${config.apiPrefix}/grades`,
      `${config.apiPrefix}/grades/transcript`,
      `${config.apiPrefix}/attendance`,
    ],
  });
});

// ==========================================
// 5. Error & Fallback Middleware
// ==========================================
// Catch 404 for undefined routes
app.use(notFoundHandler);

// Central error handler (must be last middleware)
app.use(errorHandler);

module.exports = app;
