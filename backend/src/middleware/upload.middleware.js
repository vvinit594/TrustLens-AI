/**
 * Upload Middleware
 * 
 * Handles multipart/form-data file uploads using Multer.
 * Configures file storage and validation before processing.
 */

const multer = require('multer');
const { serverConfig } = require('../config/azure.config');

/**
 * Configure Multer to store files in memory (no disk I/O)
 * This is optimal for Azure AI services which accept base64 or buffer data
 */
const storage = multer.memoryStorage();

/**
 * File filter function to validate uploads before they're processed
 * @param {Object} req - Express request object
 * @param {Object} file - Multer file object
 * @param {Function} cb - Multer callback
 */
const fileFilter = (req, file, cb) => {
  // Check MIME type - allow images and PDFs
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
  
  if (allowedMimeTypes.includes(file.mimetype.toLowerCase())) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPG, JPEG, PNG images and PDF documents are allowed.'), false);
  }
};

/**
 * Multer upload configuration
 * - Single file upload with field name 'image'
 * - Maximum file size from config
 * - Memory storage for efficient processing
 * - File type validation
 */
const upload = multer({
  storage: storage,
  limits: {
    fileSize: serverConfig.maxFileSize
  },
  fileFilter: fileFilter
});

/**
 * Middleware to handle single image upload
 * Expects form field name: 'image'
 */
const uploadMiddleware = upload.single('image');

module.exports = uploadMiddleware;

