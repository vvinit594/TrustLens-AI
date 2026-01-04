"""
Pixel Analysis ML Model
======================

This Python service performs pixel-level scanning of documents (images and PDFs)
to detect authenticity and manipulation using statistical analysis and ML techniques.

Approach:
- Scans all pixels in the document
- Analyzes pixel patterns, distributions, and consistency
- Detects anomalies that suggest manipulation or AI generation
- Returns authenticity score and detailed analysis
"""

import sys
import json
import numpy as np
from PIL import Image
import cv2
from scipy import stats
from skimage import filters, feature
import base64
import io
from pdf2image import convert_from_bytes


class PixelAnalyzer:
    """ML model for pixel-level document authenticity analysis"""
    
    def __init__(self):
        self.anomaly_threshold = 0.7
        self.authenticity_threshold = 70.0
    
    def analyze_document(self, file_buffer, mime_type):
        """
        Main entry point for document analysis
        
        Args:
            file_buffer: Bytes buffer of the document
            mime_type: MIME type of the document
            
        Returns:
            dict: Analysis results with authenticity score and anomalies
        """
        try:
            # Convert PDF to images if needed
            if mime_type == 'application/pdf' or self._is_pdf(file_buffer):
                images = self._pdf_to_images(file_buffer)
            else:
                # Load image directly
                image = Image.open(io.BytesIO(file_buffer))
                images = [image]
            
            # Analyze each image/page
            analyses = []
            for img in images:
                analysis = self._analyze_image(img)
                analyses.append(analysis)
            
            # Combine results from all pages
            return self._combine_analyses(analyses)
            
        except Exception as e:
            return {
                'error': f'Analysis failed: {str(e)}',
                'authenticityScore': 0,
                'anomalyScore': 100
            }
    
    def _is_pdf(self, buffer):
        """Check if buffer is a PDF"""
        return buffer[:4] == b'%PDF'
    
    def _pdf_to_images(self, pdf_buffer):
        """Convert PDF to PIL Images"""
        try:
            images = convert_from_bytes(pdf_buffer, dpi=200)
            return images
        except Exception as e:
            raise Exception(f'PDF conversion failed: {str(e)}')
    
    def _analyze_image(self, pil_image):
        """
        Analyze a single image using pixel-level scanning
        
        Args:
            pil_image: PIL Image object
            
        Returns:
            dict: Pixel analysis results
        """
        # Convert PIL to numpy array
        img_array = np.array(pil_image)
        
        # Handle different image modes
        if len(img_array.shape) == 2:  # Grayscale
            img_array = np.stack([img_array] * 3, axis=-1)
        elif img_array.shape[2] == 4:  # RGBA
            img_array = img_array[:, :, :3]  # Convert to RGB
        
        height, width = img_array.shape[:2]
        total_pixels = width * height
        
        # Extract pixel channels
        red = img_array[:, :, 0].flatten()
        green = img_array[:, :, 1].flatten()
        blue = img_array[:, :, 2].flatten()
        
        # Calculate statistical metrics
        stats_metrics = self._calculate_statistics(red, green, blue, width, height)
        
        # Detect anomalies
        anomalies = self._detect_anomalies(img_array, red, green, blue, stats_metrics, width, height)
        
        # Calculate authenticity score
        authenticity_score = self._calculate_authenticity_score(stats_metrics, anomalies)
        
        return {
            'dimensions': {
                'width': width,
                'height': height,
                'totalPixels': total_pixels
            },
            'statistics': stats_metrics,
            'anomalies': anomalies,
            'authenticityScore': authenticity_score
        }
    
    def _calculate_statistics(self, red, green, blue, width, height):
        """Calculate statistical metrics from pixel data"""
        total_pixels = len(red)
        
        # Basic statistics
        mean_red = np.mean(red)
        mean_green = np.mean(green)
        mean_blue = np.mean(blue)
        
        std_red = np.std(red)
        std_green = np.std(green)
        std_blue = np.std(blue)
        
        # Average brightness
        average_brightness = (mean_red + mean_green + mean_blue) / 3.0
        
        # Color distribution uniformity (entropy)
        color_uniformity = self._calculate_color_uniformity(red, green, blue)
        
        # Edge density
        edge_density = self._calculate_edge_density(red, green, blue, width, height)
        
        return {
            'meanRed': float(mean_red),
            'meanGreen': float(mean_green),
            'meanBlue': float(mean_blue),
            'stdRed': float(std_red),
            'stdGreen': float(std_green),
            'stdBlue': float(std_blue),
            'averageBrightness': float(average_brightness),
            'colorUniformity': float(color_uniformity),
            'edgeDensity': float(edge_density),
            'totalPixels': total_pixels
        }
    
    def _calculate_color_uniformity(self, red, green, blue):
        """Calculate color distribution uniformity using entropy"""
        # Create histograms
        hist_red, _ = np.histogram(red, bins=256, range=(0, 256))
        hist_green, _ = np.histogram(green, bins=256, range=(0, 256))
        hist_blue, _ = np.histogram(blue, bins=256, range=(0, 256))
        
        # Normalize histograms
        hist_red = hist_red / hist_red.sum()
        hist_green = hist_green / hist_green.sum()
        hist_blue = hist_blue / hist_blue.sum()
        
        # Calculate entropy
        def entropy(hist):
            hist = hist[hist > 0]  # Remove zeros
            return -np.sum(hist * np.log2(hist))
        
        entropy_red = entropy(hist_red)
        entropy_green = entropy(hist_green)
        entropy_blue = entropy(hist_blue)
        
        return (entropy_red + entropy_green + entropy_blue) / 3.0
    
    def _calculate_edge_density(self, red, green, blue, width, height):
        """Calculate edge density using gradient analysis"""
        # Reshape arrays to image dimensions
        red_img = red.reshape(height, width)
        green_img = green.reshape(height, width)
        blue_img = blue.reshape(height, width)
        
        # Create RGB image
        rgb_img = np.stack([red_img, green_img, blue_img], axis=-1).astype(np.uint8)
        
        # Convert to grayscale for edge detection
        gray = cv2.cvtColor(rgb_img, cv2.COLOR_RGB2GRAY)
        
        # Apply Canny edge detection
        edges = cv2.Canny(gray, 50, 150)
        
        # Calculate edge density
        edge_density = np.sum(edges > 0) / (width * height)
        
        return float(edge_density)
    
    def _detect_anomalies(self, img_array, red, green, blue, stats_metrics, width, height):
        """Detect pixel-level anomalies that suggest manipulation"""
        anomalies = {
            'inconsistentRegions': 0,
            'abruptTransitions': 0,
            'compressionArtifacts': 0,
            'cloningSignatures': 0,
            'overallAnomalyScore': 0,
            'flags': []
        }
        
        # 1. Detect inconsistent regions (copy-paste areas)
        inconsistent_regions = self._detect_inconsistent_regions(img_array, stats_metrics, width, height)
        anomalies['inconsistentRegions'] = inconsistent_regions
        if inconsistent_regions > 0:
            anomalies['flags'].append(f'Detected {inconsistent_regions} inconsistent pixel regions')
        
        # 2. Detect abrupt color transitions (editing boundaries)
        abrupt_transitions = self._detect_abrupt_transitions(img_array, width, height)
        anomalies['abruptTransitions'] = abrupt_transitions
        if abrupt_transitions > 10:
            anomalies['flags'].append(f'Detected {abrupt_transitions} abrupt pixel transitions')
        
        # 3. Detect compression artifacts
        compression_artifacts = self._detect_compression_artifacts(red, green, blue)
        anomalies['compressionArtifacts'] = compression_artifacts
        if compression_artifacts > 0:
            anomalies['flags'].append('Compression artifacts detected')
        
        # 4. Detect cloning signatures (repeated patterns)
        cloning_signatures = self._detect_cloning_signatures(img_array, width, height)
        anomalies['cloningSignatures'] = cloning_signatures
        if cloning_signatures > 0:
            anomalies['flags'].append(f'Detected {cloning_signatures} potential cloning signatures')
        
        # Calculate overall anomaly score (0-100)
        anomalies['overallAnomalyScore'] = min(100,
            (anomalies['inconsistentRegions'] * 15) +
            (min(anomalies['abruptTransitions'] / 10, 1) * 25) +
            (anomalies['compressionArtifacts'] * 20) +
            (anomalies['cloningSignatures'] * 10)
        )
        
        return anomalies
    
    def _detect_inconsistent_regions(self, img_array, stats_metrics, width, height):
        """Detect regions with inconsistent pixel patterns"""
        count = 0
        threshold = stats_metrics['stdRed'] + stats_metrics['stdGreen'] + stats_metrics['stdBlue']
        
        # Sample regions
        region_size = min(width, height) // 10
        global_mean = (stats_metrics['meanRed'] + stats_metrics['meanGreen'] + stats_metrics['meanBlue']) / 3.0
        
        for y in range(0, height - region_size, region_size):
            for x in range(0, width - region_size, region_size):
                region = img_array[y:y+region_size, x:x+region_size]
                region_mean = np.mean(region)
                
                if abs(region_mean - global_mean) > threshold * 2:
                    count += 1
        
        return count
    
    def _detect_abrupt_transitions(self, img_array, width, height):
        """Detect abrupt color transitions (editing boundaries)"""
        count = 0
        threshold = 50
        
        # Check horizontal transitions
        for y in range(height):
            for x in range(1, width):
                current = img_array[y, x]
                previous = img_array[y, x-1]
                
                diff = np.abs(np.sum(current.astype(int) - previous.astype(int)))
                if diff > threshold:
                    count += 1
        
        return count
    
    def _detect_compression_artifacts(self, red, green, blue):
        """Detect compression artifacts"""
        # Look for quantization patterns
        quantized_red = np.round(red / 8) * 8
        unique_values = len(np.unique(quantized_red))
        
        # High quantization suggests compression
        if unique_values < len(red) * 0.1:
            return 1
        return 0
    
    def _detect_cloning_signatures(self, img_array, width, height):
        """Detect cloning signatures (repeated pixel patterns)"""
        count = 0
        pattern_size = 5
        patterns = {}
        
        # Sample patterns across the image
        for y in range(0, height - pattern_size, pattern_size * 2):
            for x in range(0, width - pattern_size, pattern_size * 2):
                pattern = img_array[y:y+pattern_size, x:x+pattern_size]
                pattern_key = str(hash(pattern.tobytes()))
                
                if pattern_key in patterns:
                    patterns[pattern_key] += 1
                    count += 1
                else:
                    patterns[pattern_key] = 1
        
        return count
    
    def _calculate_authenticity_score(self, stats_metrics, anomalies):
        """Calculate authenticity score based on pixel analysis"""
        score = 100.0
        
        # Deduct points for anomalies
        score -= anomalies['overallAnomalyScore'] * 0.8
        
        # Check for natural pixel distribution
        if stats_metrics['colorUniformity'] < 5:
            score -= 10  # Low uniformity suggests manipulation
        
        # Check for excessive edge density (suggests editing)
        if stats_metrics['edgeDensity'] > 0.3:
            score -= 15
        
        # Ensure score is in valid range
        return max(0.0, min(100.0, score))
    
    def _combine_analyses(self, analyses):
        """Combine analyses from multiple pages/images"""
        if not analyses:
            raise Exception('No analyses to combine')
        
        avg_authenticity = np.mean([a['authenticityScore'] for a in analyses])
        avg_anomaly = np.mean([a['anomalies']['overallAnomalyScore'] for a in analyses])
        
        all_flags = []
        for a in analyses:
            all_flags.extend(a['anomalies']['flags'])
        unique_flags = list(set(all_flags))
        
        return {
            'authenticityScore': float(avg_authenticity),
            'anomalyScore': float(avg_anomaly),
            'flags': unique_flags,
            'pageCount': len(analyses),
            'analyses': analyses
        }


def main():
    """Main entry point for Python ML service"""
    try:
        # Read input from stdin (JSON)
        input_data = json.loads(sys.stdin.read())
        
        file_buffer = base64.b64decode(input_data['fileBuffer'])
        mime_type = input_data['mimeType']
        
        # Analyze document
        analyzer = PixelAnalyzer()
        result = analyzer.analyze_document(file_buffer, mime_type)
        
        # Output result as JSON
        print(json.dumps(result))
        
    except Exception as e:
        error_result = {
            'error': str(e),
            'authenticityScore': 0,
            'anomalyScore': 100
        }
        print(json.dumps(error_result))
        sys.exit(1)


if __name__ == '__main__':
    main()

