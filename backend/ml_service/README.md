# Python ML Service for Pixel Analysis

This Python service performs pixel-level scanning of documents to detect authenticity using ML techniques.

## Setup

1. Install Python dependencies:
```bash
cd backend/ml_service
pip install -r requirements.txt
```

2. For PDF support, you may need to install poppler:
- **Windows**: Download from https://github.com/oschwartz10612/poppler-windows/releases
- **Linux**: `sudo apt-get install poppler-utils`
- **macOS**: `brew install poppler`

## Usage

The service can be called from Node.js backend:

```python
python pixel_analyzer.py
```

Input: JSON via stdin with base64-encoded file buffer
Output: JSON with analysis results

## Features

- Pixel-level scanning of entire documents
- Statistical analysis of pixel patterns
- Anomaly detection (inconsistent regions, transitions, artifacts)
- Support for images (JPG, PNG) and PDFs
- Authenticity scoring (0-100)

