/**
 * Response Formatter Utility
 * 
 * Standardizes API responses to ensure consistent format across all endpoints.
 * Formats success responses and error messages according to API specification.
 */

/**
 * Formats a successful verification response
 * @param {string} status - "Real" or "AI-Generated"
 * @param {number} confidence - Confidence score (0-100)
 * @param {string} explanation - Human-readable explanation
 * @returns {Object} Formatted response object
 */
function formatVerificationResponse(status, confidence, explanation) {
  // Ensure status is valid
  const validStatus = status === 'AI-Generated' ? 'AI-Generated' : 'Real';
  
  // Clamp confidence to 0-100 range
  const clampedConfidence = Math.max(0, Math.min(100, Math.round(confidence)));
  
  return {
    status: validStatus,
    confidence: clampedConfidence,
    explanation: explanation || 'Analysis completed.'
  };
}

/**
 * Formats an error response
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code
 * @returns {Object} Formatted error response
 */
function formatErrorResponse(message, statusCode = 500) {
  return {
    error: message || 'An unexpected error occurred.',
    statusCode
  };
}

/**
 * Formats a health check response
 * @returns {Object} Health check response
 */
function formatHealthResponse() {
  return {
    status: 'healthy',
    service: 'TrustLens AI Backend',
    timestamp: new Date().toISOString()
  };
}

module.exports = {
  formatVerificationResponse,
  formatErrorResponse,
  formatHealthResponse
};

