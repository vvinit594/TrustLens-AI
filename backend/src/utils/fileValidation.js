/**
 * File Validation Utility
 * 
 * Validates uploaded image files for type, size, and basic integrity.
 * Ensures only safe, processable images are accepted.
 */

const { serverConfig } = require('../config/azure.config');

/**
 * Validates file MIME type against allowed types
 * @param {string} mimetype - The MIME type of the uploaded file
 * @returns {boolean} True if the file type is allowed
 */
function isValidFileType(mimetype) {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'application/pdf'
  ];
  
  return allowedMimeTypes.includes(mimetype.toLowerCase());
}

/**
 * Validates file extension against allowed extensions
 * @param {string} filename - The original filename
 * @returns {boolean} True if the file extension is allowed
 */
function isValidFileExtension(filename) {
  if (!filename) return false;
  
  const extension = filename.toLowerCase().split('.').pop();
  return serverConfig.allowedFileTypes
    .map(type => type.toLowerCase())
    .includes(extension);
}

/**
 * Validates file size against maximum allowed size
 * @param {number} size - File size in bytes
 * @returns {boolean} True if file size is within limits
 */
function isValidFileSize(size) {
  return size > 0 && size <= serverConfig.maxFileSize;
}

/**
 * Comprehensive file validation
 * @param {Object} file - Multer file object
 * @returns {Object} { valid: boolean, error: string|null }
 */
function validateFile(file) {
  if (!file) {
    return {
      valid: false,
      error: 'No file provided. Please upload an image or PDF file.'
    };
  }

  // Check file size
  if (!isValidFileSize(file.size)) {
    const maxSizeMB = (serverConfig.maxFileSize / 1024 / 1024).toFixed(1);
    return {
      valid: false,
      error: `File size exceeds maximum allowed size of ${maxSizeMB}MB.`
    };
  }

  // Check MIME type
  if (!isValidFileType(file.mimetype)) {
    return {
      valid: false,
      error: 'Invalid file type. Only JPG, JPEG, PNG images and PDF documents are allowed.'
    };
  }

  // Check file extension
  if (!isValidFileExtension(file.originalname)) {
    return {
      valid: false,
      error: 'Invalid file extension. Only .jpg, .jpeg, .png, and .pdf files are allowed.'
    };
  }

  return {
    valid: true,
    error: null
  };
}

module.exports = {
  validateFile,
  isValidFileType,
  isValidFileExtension,
  isValidFileSize
};

