/**
 * Verification Routes
 * 
 * Defines API endpoints for image verification.
 * Handles routing and middleware integration.
 */

const express = require('express');
const router = express.Router();
const uploadMiddleware = require('../middleware/upload.middleware');
const { verifyImage } = require('../controllers/verify.controller');

/**
 * POST /api/verify
 * 
 * Accepts a document file upload (image or PDF) and returns authenticity analysis.
 * Uses pixel-level scanning to detect manipulation.
 * 
 * Request:
 *   - Method: POST
 *   - Content-Type: multipart/form-data
 *   - Body: Form field 'image' containing file (JPG, PNG, JPEG, PDF)
 * 
 * Response:
 *   {
 *     "status": "Real" | "AI-Generated",
 *     "confidence": 87,
 *     "explanation": "Clear explanation for users"
 *   }
 * 
 * Errors:
 *   - 400: Invalid file or validation error
 *   - 500: Server or pixel analysis error
 */
router.post('/verify', uploadMiddleware, verifyImage);

module.exports = router;

