/**
 * Express Application Setup
 * 
 * Configures the Express application with middleware,
 * routes, and error handling. This is the core application file.
 */

const express = require('express');
const cors = require('cors');
const { formatHealthResponse } = require('./utils/responseFormatter');
const verifyRoutes = require('./routes/verify.routes');
const { errorHandler, notFoundHandler } = require('./middleware/error.middleware');

// Initialize Express app
const app = express();

// ============================================
// MIDDLEWARE CONFIGURATION
// ============================================

// CORS - Allow cross-origin requests (for frontend integration)
app.use(cors({
  origin: process.env.FRONTEND_URL || '*', // Configure allowed origins in production
  credentials: true
}));

// Body parser - Parse JSON request bodies
app.use(express.json());

// URL encoder - Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

// Request logging (simple console logging for MVP)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ============================================
// ROUTES
// ============================================

/**
 * Health Check Endpoint
 * GET /health
 * 
 * Returns service health status for monitoring and deployment checks.
 */
app.get('/health', (req, res) => {
  res.status(200).json(formatHealthResponse());
});

/**
 * Root Endpoint
 * GET /
 * 
 * Simple welcome message and API information.
 */
app.get('/', (req, res) => {
  res.status(200).json({
    service: 'TrustLens AI Backend',
    version: '1.0.0',
    status: 'operational',
    endpoints: {
      health: '/health',
      verify: 'POST /api/verify'
    }
  });
});

// API Routes
app.use('/api', verifyRoutes);

// ============================================
// ERROR HANDLING
// ============================================

// 404 Handler - Must be before error handler
app.use(notFoundHandler);

// Global Error Handler - Must be last middleware
app.use(errorHandler);

module.exports = app;

