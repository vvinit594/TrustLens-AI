/**
 * Azure AI Vision Service
 * 
 * Integrates with Azure Computer Vision API to analyze images for:
 * - Visual anomalies and artifacts
 * - Metadata inconsistencies
 * - Image quality indicators
 * - Structural patterns that suggest AI generation
 */

const axios = require('axios');
const { visionConfig } = require('../config/azure.config');

/**
 * Analyzes an image using Azure AI Vision
 * Uses the Analyze Image API to extract comprehensive visual features
 * 
 * @param {Buffer} imageBuffer - Image file buffer
 * @returns {Promise<Object>} Analysis results with scores and flags
 */
async function analyzeImage(imageBuffer) {
  try {
    // Azure Vision Analyze API endpoint
    // Note: Send image as binary data, not base64
    const endpoint = `${visionConfig.endpoint}/vision/v3.2/analyze`;
    
    // Request parameters - focus on features that help detect AI-generated content
    const params = {
      visualFeatures: 'Categories,Description,Color,ImageType,Objects,Adult',
      details: 'Celebrities,Landmarks',
      language: 'en'
    };

    // Make API request with binary image data
    const response = await axios.post(
      endpoint,
      imageBuffer, // Send buffer directly as binary data
      {
        params: params,
        headers: {
          'Content-Type': 'application/octet-stream',
          'Ocp-Apim-Subscription-Key': visionConfig.key
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      }
    );

    // Extract relevant analysis data
    const analysis = response.data;
    
    // Build structured analysis object
    return {
      // Image metadata and type indicators
      imageType: {
        clipArtType: analysis.imageType?.clipArtType || 0, // 0=non-clipart, 1-3=clipart levels
        lineDrawingType: analysis.imageType?.lineDrawingType || 0 // 0=non-line-drawing, 1=line-drawing
      },
      
      // Color analysis - AI images often have unusual color distributions
      color: {
        dominantColors: analysis.color?.dominantColors || [],
        isBWImg: analysis.color?.isBWImg || false,
        accentColor: analysis.color?.accentColor
      },
      
      // Category analysis - AI images may have unusual category distributions
      categories: analysis.categories || [],
      
      // Description - AI models may generate inconsistent or generic descriptions
      description: {
        tags: analysis.description?.tags || [],
        captions: analysis.description?.captions || []
      },
      
      // Object detection - AI images may have inconsistent object boundaries
      objects: analysis.objects || [],
      
      // Adult content flag (sometimes AI generators produce flagged content)
      adult: {
        isAdultContent: analysis.adult?.isAdultContent || false,
        isRacyContent: analysis.adult?.isRacyContent || false,
        adultScore: analysis.adult?.adultScore || 0,
        racyScore: analysis.adult?.racyScore || 0
      },
      
      // Raw response for advanced analysis
      raw: analysis
    };
  } catch (error) {
    // Enhanced error handling for Azure Vision API
    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.error?.message || 'Azure Vision API error';
      
      throw new Error(`Azure Vision API error (${status}): ${message}`);
    }
    
    if (error.request) {
      throw new Error('Failed to connect to Azure Vision API. Please check your network connection.');
    }
    
    throw new Error(`Image analysis failed: ${error.message}`);
  }
}

/**
 * Detects visual anomalies that might indicate AI generation
 * Analyzes the Vision API results for suspicious patterns
 * 
 * @param {Object} visionAnalysis - Results from analyzeImage()
 * @returns {Object} Anomaly scores and flags
 */
function detectAnomalies(visionAnalysis) {
  const anomalies = {
    clipArtScore: 0,
    colorAnomalyScore: 0,
    descriptionInconsistencyScore: 0,
    objectBoundaryScore: 0,
    overallAnomalyScore: 0,
    flags: []
  };

  // Flag 1: Clip art or line drawing type (often used in AI generation)
  if (visionAnalysis.imageType.clipArtType > 0) {
    anomalies.clipArtScore += 30;
    anomalies.flags.push('Image type suggests digital art generation');
  }
  if (visionAnalysis.imageType.lineDrawingType > 0) {
    anomalies.clipArtScore += 20;
    anomalies.flags.push('Line drawing detected');
  }

  // Flag 2: Unusual color distribution
  if (visionAnalysis.color.isBWImg && visionAnalysis.description.tags.length > 0) {
    // Black and white images with rich descriptions might be AI-generated
    anomalies.colorAnomalyScore += 15;
  }
  if (visionAnalysis.color.dominantColors.length < 3) {
    // Limited color palette might indicate generation
    anomalies.colorAnomalyScore += 10;
  }

  // Flag 3: Generic or inconsistent descriptions
  if (visionAnalysis.description.captions.length === 0) {
    anomalies.descriptionInconsistencyScore += 25;
    anomalies.flags.push('No descriptive captions generated');
  }
  if (visionAnalysis.description.tags.length < 5) {
    // Very few tags might indicate AI generation
    anomalies.descriptionInconsistencyScore += 15;
  }

  // Flag 4: Object detection inconsistencies
  if (visionAnalysis.objects.length === 0 && visionAnalysis.description.tags.length > 3) {
    // Tags suggest objects but none detected - potential AI artifact
    anomalies.objectBoundaryScore += 20;
    anomalies.flags.push('Mismatch between detected objects and image description');
  }

  // Calculate overall anomaly score (0-100)
  anomalies.overallAnomalyScore = Math.min(100,
    anomalies.clipArtScore +
    anomalies.colorAnomalyScore +
    anomalies.descriptionInconsistencyScore +
    anomalies.objectBoundaryScore
  );

  return anomalies;
}

module.exports = {
  analyzeImage,
  detectAnomalies
};

