# Python ML Service Setup Guide

## Prerequisites

1. **Python 3.8+** installed on your system
2. **pip** package manager
3. **poppler** (for PDF support)

## Installation Steps

### 1. Install Python Dependencies

```bash
cd backend/ml_service
pip install -r requirements.txt
```

### 2. Install Poppler (for PDF support)

**Windows:**
- Download from: https://github.com/oschwartz10612/poppler-windows/releases
- Extract and add to PATH, or place in `backend/ml_service/poppler/`

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install poppler-utils
```

**macOS:**
```bash
brew install poppler
```

### 3. Verify Installation

Test Python service:
```bash
cd backend/ml_service
python pixel_analyzer.py
```

If it waits for input, the service is ready.

## Testing

The service will be automatically called by the Node.js backend when documents are uploaded.

## Troubleshooting

### "python: command not found"
- Use `python3` instead of `python`
- Update `pythonML.service.js` to use `python3`

### "pdf2image: poppler not found"
- Ensure poppler is installed and in PATH
- Or specify poppler path in code

### "Module not found"
- Run `pip install -r requirements.txt` again
- Check Python version: `python --version` (should be 3.8+)

