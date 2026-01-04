# Python ML Model Integration

## Overview

The backend uses a **Python-based ML model** for pixel-level document analysis instead of JavaScript. This provides better performance and access to advanced ML libraries.

## Architecture

```
Node.js Backend (Express)
    ↓
Python ML Service (pixel_analyzer.py)
    ↓
Pixel Analysis Results
    ↓
Decision Engine
    ↓
API Response
```

## How It Works

1. **Node.js receives** document upload (image or PDF)
2. **Sends to Python** via subprocess with base64-encoded buffer
3. **Python analyzes** using ML libraries (NumPy, OpenCV, scikit-image)
4. **Returns JSON** with analysis results
5. **Node.js processes** results and returns API response

## Python ML Service

### Location
`backend/ml_service/pixel_analyzer.py`

### Features
- ✅ Pixel-level scanning of entire documents
- ✅ Statistical analysis (mean, std dev, entropy)
- ✅ Anomaly detection:
  - Inconsistent regions (copy-paste)
  - Abrupt transitions (editing)
  - Compression artifacts
  - Cloning signatures
- ✅ Support for images (JPG, PNG) and PDFs
- ✅ Authenticity scoring (0-100)

### Dependencies
- `numpy` - Numerical computing
- `Pillow` - Image processing
- `opencv-python` - Computer vision
- `scikit-image` - Advanced image analysis
- `scipy` - Scientific computing
- `pdf2image` - PDF to image conversion

## Integration

The Node.js backend calls Python via `child_process.spawn()`:

```javascript
const pythonProcess = spawn('python', [pythonScriptPath]);
// Send JSON input via stdin
// Receive JSON output via stdout
```

## Setup

1. **Install Python 3.8+**
2. **Install dependencies:**
   ```bash
   cd backend/ml_service
   pip install -r requirements.txt
   ```
3. **Install poppler** (for PDF support)
4. **Test:**
   ```bash
   python pixel_analyzer.py
   ```

## Advantages of Python ML

- ✅ Better performance for numerical operations
- ✅ Access to advanced ML libraries (scikit-learn, OpenCV)
- ✅ More efficient image processing
- ✅ Better PDF handling
- ✅ Easier to extend with ML models

## Troubleshooting

### Python not found
- Use `python3` instead of `python`
- Update `pythonML.service.js` line 31: `spawn('python3', ...)`

### Module not found
- Run `pip install -r requirements.txt`
- Check Python version: `python --version`

### PDF conversion fails
- Install poppler and add to PATH
- See `ml_service/SETUP.md` for details

