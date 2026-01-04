/**
 * Azure Configuration Module
 * 
 * Centralizes all Azure service configurations and credentials.
 * Loads environment variables and exports configured clients.
 */

require('dotenv').config();

/**
 * Validates that all required Azure environment variables are present
 * @throws {Error} If any required configuration is missing
 */
function validateAzureConfig() {
  const required = [
    'AZURE_VISION_ENDPOINT',
    'AZURE_VISION_KEY',
    'AZURE_OPENAI_ENDPOINT',
    'AZURE_OPENAI_KEY',
    'AZURE_OPENAI_DEPLOYMENT_NAME'
  ];

  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required Azure configuration: ${missing.join(', ')}\n` +
      'Please check your .env file.'
    );
  }
}

// Validate configuration on module load
validateAzureConfig();

/**
 * Azure AI Vision Configuration
 */
const visionConfig = {
  endpoint: process.env.AZURE_VISION_ENDPOINT.replace(/\/$/, ''), // Remove trailing slash
  key: process.env.AZURE_VISION_KEY,
  apiVersion: '2024-02-01' // Latest stable version
};

/**
 * Azure OpenAI Configuration
 */
const openAIConfig = {
  endpoint: process.env.AZURE_OPENAI_ENDPOINT.replace(/\/$/, ''),
  key: process.env.AZURE_OPENAI_KEY,
  deploymentName: process.env.AZURE_OPENAI_DEPLOYMENT_NAME,
  apiVersion: '2024-02-15-preview' // Latest version with vision capabilities
};

/**
 * Server Configuration
 */
const serverConfig = {
  port: process.env.PORT || 3001,
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760, // 10MB default (for PDFs)
  allowedFileTypes: (process.env.ALLOWED_FILE_TYPES || 'jpg,jpeg,png,pdf').split(',')
};

module.exports = {
  visionConfig,
  openAIConfig,
  serverConfig
};

