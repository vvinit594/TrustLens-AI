/**
 * Verification Controller
 * 
 * Orchestrates the complete document verification flow:
 * 1. Validates uploaded file (image or PDF)
 * 2. Analyzes document using pixel-level scanning
 * 3. Detects pixel anomalies and inconsistencies
 * 4. Makes final decision based on pixel analysis
 * 5. Returns formatted response
 */

const { validateFile } = require('../utils/fileValidation');
const pythonMLService = require('../services/pythonML.service');
const decisionService = require('../services/decision.service');
const { formatErrorResponse } = require('../utils/responseFormatter');

/**
 * Main verification handler
 * Processes document upload (image or PDF) and returns authenticity analysis
 * Uses pixel-level scanning to detect manipulation
 * 
 * @param {Object} req - Express request object (with file from Multer)
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
async function verifyImage(req, res, next) {
  try {
    // Step 1: Validate uploaded file
    const validation = validateFile(req.file);
    if (!validation.valid) {
      return res.status(400).json(formatErrorResponse(validation.error, 400));
    }

    const fileBuffer = req.file.buffer;
    const mimeType = req.file.mimetype;

    // Step 2: Analyze document using Python ML model (pixel-level scanning)
    let pixelAnalysis;
    try {
      pixelAnalysis = await pythonMLService.analyzeWithPythonML(fileBuffer, mimeType);
    } catch (error) {
      console.error('Python ML analysis error:', error.message);
      return res.status(500).json(
        formatErrorResponse('Failed to analyze document. Please ensure Python ML service is set up correctly.', 500)
      );
    }

    // Step 3: Make final decision based on pixel analysis
    const result = decisionService.makePixelBasedDecision(pixelAnalysis);

    // Step 4: Return formatted response
    res.status(200).json(result);

  } catch (error) {
    // Pass error to error handling middleware
    next(error);
  }
}

module.exports = {
  verifyImage
};

