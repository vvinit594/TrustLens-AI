/**
 * Server Entry Point
 * 
 * Starts the Express server and handles graceful shutdown.
 * Loads environment variables and initializes the application.
 */

require('dotenv').config();
const app = require('./app');
const { serverConfig } = require('./config/azure.config');

// Get port from configuration
const PORT = serverConfig.port;

// Start server
const server = app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('TrustLens AI Backend Server');
  console.log('='.repeat(60));
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`API endpoint: http://localhost:${PORT}/api/verify`);
  console.log('='.repeat(60));
  console.log('Environment:', process.env.NODE_ENV || 'development');
  console.log('Ready to accept image verification requests.');
  console.log('='.repeat(60));
});

// Graceful shutdown handler
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\nSIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

