/**
 * Python ML Service Integration
 * 
 * Integrates with Python ML model for pixel-level document analysis.
 * Calls Python script and processes results.
 */

const { spawn } = require('child_process');
const path = require('path');

/**
 * Analyzes document using Python ML model
 * 
 * @param {Buffer} fileBuffer - Document buffer (image or PDF)
 * @param {string} mimeType - MIME type of the file
 * @returns {Promise<Object>} Pixel analysis results from Python ML model
 */
async function analyzeWithPythonML(fileBuffer, mimeType) {
  return new Promise((resolve, reject) => {
    try {
      // Get path to Python script
      const pythonScriptPath = path.join(__dirname, '../../ml_service/pixel_analyzer.py');
      
      // Prepare input data
      const inputData = {
        fileBuffer: fileBuffer.toString('base64'),
        mimeType: mimeType
      };
      
      // Spawn Python process
      const pythonProcess = spawn('python', [pythonScriptPath], {
        cwd: path.join(__dirname, '../../ml_service')
      });
      
      let stdout = '';
      let stderr = '';
      
      // Collect stdout
      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });
      
      // Collect stderr
      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });
      
      // Handle process completion
      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          console.error('Python ML service error:', stderr);
          reject(new Error(`Python ML service failed with code ${code}: ${stderr}`));
          return;
        }
        
        try {
          // Parse JSON output from Python
          const result = JSON.parse(stdout);
          
          // Check for errors in result
          if (result.error) {
            reject(new Error(result.error));
            return;
          }
          
          resolve(result);
        } catch (parseError) {
          reject(new Error(`Failed to parse Python ML output: ${parseError.message}`));
        }
      });
      
      // Handle process errors
      pythonProcess.on('error', (error) => {
        reject(new Error(`Failed to start Python ML service: ${error.message}`));
      });
      
      // Send input data to Python process
      pythonProcess.stdin.write(JSON.stringify(inputData));
      pythonProcess.stdin.end();
      
    } catch (error) {
      reject(new Error(`Python ML integration error: ${error.message}`));
    }
  });
}

/**
 * Checks if Python ML service is available
 * 
 * @returns {Promise<boolean>} True if Python service is available
 */
async function isPythonMLAvailable() {
  return new Promise((resolve) => {
    const pythonProcess = spawn('python', ['--version']);
    
    pythonProcess.on('close', (code) => {
      resolve(code === 0);
    });
    
    pythonProcess.on('error', () => {
      resolve(false);
    });
  });
}

module.exports = {
  analyzeWithPythonML,
  isPythonMLAvailable
};

