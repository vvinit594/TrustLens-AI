/**
 * Azure OpenAI Service
 * 
 * Uses Azure OpenAI to reason over Vision API results and make
 * a final determination about image authenticity.
 * Provides human-readable explanations and confidence scores.
 */

const axios = require('axios');
const { openAIConfig } = require('../config/azure.config');

/**
 * Analyzes Vision API results using Azure OpenAI
 * Constructs a prompt that guides the model to classify the image
 * and provide reasoning based on the Vision analysis
 * 
 * @param {Object} visionAnalysis - Results from Vision API
 * @param {Object} anomalies - Anomaly detection results
 * @returns {Promise<Object>} Classification with status, confidence, and explanation
 */
async function classifyImage(visionAnalysis, anomalies) {
  try {
    // Construct a structured prompt for the OpenAI model
    const prompt = buildClassificationPrompt(visionAnalysis, anomalies);
    
    // Azure OpenAI Chat Completions API endpoint
    const endpoint = `${openAIConfig.endpoint}/openai/deployments/${openAIConfig.deploymentName}/chat/completions`;
    
    // API request payload
    const requestBody = {
      messages: [
        {
          role: 'system',
          content: `You are an expert image authenticity analyst. Your task is to determine if an image is real (captured by a camera) or AI-generated based on technical analysis data. 
          
You must respond ONLY with a valid JSON object in this exact format:
{
  "status": "Real" or "AI-Generated",
  "confidence": <number between 0-100>,
  "explanation": "<clear, concise explanation for non-technical users>"
}

Be objective and base your decision on the technical evidence provided.`
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3, // Lower temperature for more deterministic results
      max_tokens: 300,
      response_format: { type: "json_object" } // Force JSON response
    };

    // Make API request
    const response = await axios.post(
      endpoint,
      requestBody,
      {
        headers: {
          'Content-Type': 'application/json',
          'api-key': openAIConfig.key
        }
      }
    );

    // Extract the classification from the response
    const content = response.data.choices[0].message.content;
    
    // Parse JSON response
    let classification;
    try {
      classification = JSON.parse(content);
    } catch (parseError) {
      // Fallback if JSON parsing fails
      throw new Error('Failed to parse OpenAI response as JSON');
    }

    // Validate response structure
    if (!classification.status || !classification.confidence || !classification.explanation) {
      throw new Error('OpenAI response missing required fields');
    }

    return {
      status: classification.status,
      confidence: parseFloat(classification.confidence),
      explanation: classification.explanation
    };
  } catch (error) {
    // Enhanced error handling
    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.error?.message || 'Azure OpenAI API error';
      
      throw new Error(`Azure OpenAI API error (${status}): ${message}`);
    }
    
    if (error.request) {
      throw new Error('Failed to connect to Azure OpenAI API. Please check your network connection.');
    }
    
    throw new Error(`Image classification failed: ${error.message}`);
  }
}

/**
 * Builds a comprehensive prompt for OpenAI classification
 * Includes all relevant Vision API analysis and anomaly detection results
 * 
 * @param {Object} visionAnalysis - Vision API analysis results
 * @param {Object} anomalies - Anomaly detection results
 * @returns {string} Formatted prompt for OpenAI
 */
function buildClassificationPrompt(visionAnalysis, anomalies) {
  return `Analyze the following image analysis data and determine if the image is REAL (captured by a camera) or AI-GENERATED.

IMAGE ANALYSIS DATA:

1. Image Type:
   - Clip Art Type: ${visionAnalysis.imageType.clipArtType} (0=normal photo, 1-3=digital art)
   - Line Drawing Type: ${visionAnalysis.imageType.lineDrawingType} (0=normal, 1=line drawing)

2. Color Analysis:
   - Dominant Colors: ${visionAnalysis.color.dominantColors.length} colors detected
   - Is Black & White: ${visionAnalysis.color.isBWImg}
   - Accent Color: ${visionAnalysis.color.accentColor || 'N/A'}

3. Description:
   - Tags: ${visionAnalysis.description.tags.slice(0, 10).join(', ') || 'None'}
   - Captions: ${visionAnalysis.description.captions.map(c => c.text).join('; ') || 'None'}

4. Objects Detected: ${visionAnalysis.objects.length} objects

5. Anomaly Detection:
   - Overall Anomaly Score: ${anomalies.overallAnomalyScore}/100
   - Flags: ${anomalies.flags.length > 0 ? anomalies.flags.join('; ') : 'None detected'}

ANALYSIS INSTRUCTIONS:
- Real photos typically have: natural color distributions, consistent object boundaries, rich metadata, and coherent descriptions
- AI-generated images often show: digital art indicators, unusual color patterns, generic descriptions, inconsistent object detection, or anomaly flags
- Consider the anomaly score: Higher scores (>50) suggest AI generation, lower scores (<30) suggest real images
- Base your confidence on the strength of the evidence

Respond with JSON containing: status ("Real" or "AI-Generated"), confidence (0-100), and a clear explanation.`;
}

module.exports = {
  classifyImage
};

