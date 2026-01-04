/**
 * Error Handling Middleware
 * 
 * Centralized error handling for the entire application.
 * Catches all errors, formats them appropriately, and sends user-friendly responses.
 * Never exposes stack traces or sensitive information to clients.
 */

const multer = require('multer');
const { formatErrorResponse } = require('../utils/responseFormatter');

/**
 * Global error handling middleware
 * Must be used as the last middleware in the Express app
 * 
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
function errorHandler(err, req, res, next) {
  // Log error for debugging (in production, send to logging service)
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Handle Multer errors (file upload errors)
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json(
        formatErrorResponse('File size exceeds maximum allowed limit.', 400)
      );
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json(
        formatErrorResponse('Unexpected file field. Use "image" as the field name.', 400)
      );
    }
    return res.status(400).json(
      formatErrorResponse('File upload error: ' + err.message, 400)
    );
  }

  // Handle validation errors
  if (err.message && err.message.includes('Invalid file')) {
    return res.status(400).json(
      formatErrorResponse(err.message, 400)
    );
  }

  // Handle Azure API errors
  if (err.response && err.response.status) {
    const statusCode = err.response.status;
    const errorMessage = err.response.data?.error?.message || 'Azure service error occurred.';
    
    return res.status(statusCode).json(
      formatErrorResponse(`AI service error: ${errorMessage}`, statusCode)
    );
  }

  // Handle generic errors
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 
    ? 'An internal server error occurred. Please try again later.'
    : err.message || 'An error occurred.';

  res.status(statusCode).json(formatErrorResponse(message, statusCode));
}

/**
 * 404 Not Found handler
 * Catches requests to non-existent routes
 */
function notFoundHandler(req, res) {
  res.status(404).json(
    formatErrorResponse(`Route ${req.method} ${req.path} not found.`, 404)
  );
}

module.exports = {
  errorHandler,
  notFoundHandler
};

