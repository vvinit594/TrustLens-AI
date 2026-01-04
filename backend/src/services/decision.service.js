/**
 * Decision Engine Service
 * 
 * Makes final decision about document authenticity based on pixel analysis.
 * Uses pixel-level scanning results to determine if document is real or fake.
 * Ensures consistent output format and confidence scoring.
 */

const { formatVerificationResponse } = require('../utils/responseFormatter');

/**
 * Makes final decision about image authenticity
 * Combines Vision anomaly detection with OpenAI classification
 * Normalizes and validates the final output
 * 
 * @param {Object} visionAnalysis - Results from Vision API
 * @param {Object} anomalies - Anomaly detection results
 * @param {Object} openAIClassification - OpenAI classification results
 * @returns {Object} Final verification result with status, confidence, and explanation
 */
function makeDecision(visionAnalysis, anomalies, openAIClassification) {
  // Extract values from OpenAI classification
  let status = openAIClassification.status;
  let confidence = openAIClassification.confidence;
  let explanation = openAIClassification.explanation;

  // Normalize status to match API specification
  if (status !== 'AI-Generated' && status !== 'Real') {
    // Fallback: use anomaly score to determine status
    status = anomalies.overallAnomalyScore > 50 ? 'AI-Generated' : 'Real';
  }

  // Adjust confidence based on anomaly score
  // If anomaly score is high but OpenAI confidence is low, increase confidence
  // If anomaly score is low but OpenAI says AI-Generated, decrease confidence
  if (status === 'AI-Generated' && anomalies.overallAnomalyScore > 60) {
    // Strong anomaly evidence supports AI-Generated classification
    confidence = Math.min(100, confidence + 10);
  } else if (status === 'Real' && anomalies.overallAnomalyScore < 30) {
    // Low anomaly evidence supports Real classification
    confidence = Math.min(100, confidence + 5);
  } else if (status === 'AI-Generated' && anomalies.overallAnomalyScore < 30) {
    // Contradiction: low anomalies but classified as AI-Generated
    confidence = Math.max(0, confidence - 15);
  } else if (status === 'Real' && anomalies.overallAnomalyScore > 60) {
    // Contradiction: high anomalies but classified as Real
    confidence = Math.max(0, confidence - 10);
  }

  // Enhance explanation with anomaly flags if present
  if (anomalies.flags.length > 0 && status === 'AI-Generated') {
    const flagSummary = anomalies.flags.slice(0, 2).join(', ');
    if (!explanation.toLowerCase().includes(flagSummary.toLowerCase())) {
      explanation = `${explanation} Detected indicators: ${flagSummary}.`;
    }
  }

  // Format and return final response
  return formatVerificationResponse(status, confidence, explanation);
}

/**
 * Makes decision based on pixel analysis results
 * Uses pixel-level scanning to determine if document is original or fake
 * 
 * @param {Object} pixelAnalysis - Results from pixel analysis service
 * @returns {Object} Final verification result
 */
function makePixelBasedDecision(pixelAnalysis) {
  const authenticityScore = pixelAnalysis.authenticityScore;
  const anomalyScore = pixelAnalysis.anomalyScore;
  
  // Determine status based on authenticity score
  // High authenticity score (>= 70) = Real/Original
  // Low authenticity score (< 70) = Fake/Manipulated
  const status = authenticityScore >= 70 ? 'Real' : 'AI-Generated';
  
  // Calculate confidence based on authenticity score
  // Invert for AI-Generated status (lower authenticity = higher confidence it's fake)
  let confidence;
  if (status === 'Real') {
    confidence = Math.round(authenticityScore);
  } else {
    // For fake documents, confidence is based on how low authenticity is
    confidence = Math.round(100 - authenticityScore);
  }
  
  // Ensure confidence is in valid range
  confidence = Math.max(0, Math.min(100, confidence));
  
  // Generate explanation based on pixel analysis
  let explanation;
  if (status === 'Real') {
    explanation = 'Pixel-level analysis indicates this document is original. ';
    explanation += 'Pixel patterns, distributions, and consistency match expected characteristics of authentic documents.';
    
    if (pixelAnalysis.flags.length === 0) {
      explanation += ' No manipulation indicators detected.';
    }
  } else {
    explanation = 'Pixel-level analysis detected inconsistencies suggesting this document may be manipulated or fake. ';
    
    if (pixelAnalysis.flags.length > 0) {
      explanation += `Detected issues: ${pixelAnalysis.flags.slice(0, 3).join('; ')}. `;
    }
    
    explanation += 'Pixel patterns show anomalies that deviate from expected original document characteristics.';
  }
  
  return formatVerificationResponse(status, confidence, explanation);
}

/**
 * Legacy decision maker (kept for backward compatibility)
 * Uses Vision API and OpenAI results
 * 
 * @param {Object} visionAnalysis - Results from Vision API
 * @param {Object} anomalies - Anomaly detection results
 * @param {Object} openAIClassification - OpenAI classification results
 * @returns {Object} Final verification result
 */
function makeDecision(visionAnalysis, anomalies, openAIClassification) {
  // Extract values from OpenAI classification
  let status = openAIClassification.status;
  let confidence = openAIClassification.confidence;
  let explanation = openAIClassification.explanation;

  // Normalize status to match API specification
  if (status !== 'AI-Generated' && status !== 'Real') {
    // Fallback: use anomaly score to determine status
    status = anomalies.overallAnomalyScore > 50 ? 'AI-Generated' : 'Real';
  }

  // Adjust confidence based on anomaly score
  if (status === 'AI-Generated' && anomalies.overallAnomalyScore > 60) {
    confidence = Math.min(100, confidence + 10);
  } else if (status === 'Real' && anomalies.overallAnomalyScore < 30) {
    confidence = Math.min(100, confidence + 5);
  } else if (status === 'AI-Generated' && anomalies.overallAnomalyScore < 30) {
    confidence = Math.max(0, confidence - 15);
  } else if (status === 'Real' && anomalies.overallAnomalyScore > 60) {
    confidence = Math.max(0, confidence - 10);
  }

  // Enhance explanation with anomaly flags if present
  if (anomalies.flags.length > 0 && status === 'AI-Generated') {
    const flagSummary = anomalies.flags.slice(0, 2).join(', ');
    if (!explanation.toLowerCase().includes(flagSummary.toLowerCase())) {
      explanation = `${explanation} Detected indicators: ${flagSummary}.`;
    }
  }

  return formatVerificationResponse(status, confidence, explanation);
}

module.exports = {
  makePixelBasedDecision,
  makeDecision
};

