# TrustLens AI Backend

Production-quality MVP backend for detecting AI-generated or manipulated images using Microsoft Azure AI services.

## Overview

This backend API accepts image uploads, analyzes them using Azure AI Vision and Azure OpenAI, and returns authenticity assessments with confidence scores and human-readable explanations.

## Architecture

The backend follows a clean, modular service-oriented architecture:

- **Routes**: Handle HTTP traffic and route requests
- **Controllers**: Orchestrate business logic and coordinate services
- **Services**: Isolate Azure AI integrations (Vision, OpenAI, Decision Engine)
- **Middleware**: Handle file uploads, validation, and error handling
- **Utils**: Provide validation and response formatting utilities
- **Config**: Centralize Azure service configurations

## Tech Stack

- **Runtime**: Node.js (v18+) + Python 3.8+
- **Framework**: Express.js
- **ML Model**: Python-based pixel analysis service
  - NumPy, Pillow, OpenCV for image processing
  - scikit-image for advanced image analysis
  - pdf2image for PDF conversion
- **File Handling**: Multer
- **Configuration**: dotenv

## Project Structure

```
backend/
├── src/
│   ├── app.js                 # Express app configuration
│   ├── server.js              # Server entry point
│   ├── routes/
│   │   └── verify.routes.js   # API route definitions
│   ├── controllers/
│   │   └── verify.controller.js  # Verification orchestration
│   ├── services/
│   │   ├── vision.service.js     # Azure Vision API integration
│   │   ├── openai.service.js     # Azure OpenAI integration
│   │   └── decision.service.js   # Decision engine
│   ├── middleware/
│   │   ├── upload.middleware.js  # File upload handling
│   │   └── error.middleware.js   # Error handling
│   ├── utils/
│   │   ├── fileValidation.js     # File validation logic
│   │   └── responseFormatter.js  # Response formatting
│   └── config/
│       └── azure.config.js        # Azure configuration
├── .env.example              # Environment variables template
├── package.json              # Dependencies and scripts
└── README.md                 # This file
```

## Setup Instructions

### 1. Install Node.js Dependencies

```bash
cd backend
npm install
```

### 2. Install Python ML Service

```bash
cd backend/ml_service
pip install -r requirements.txt
```

**Note:** For PDF support, you also need to install poppler:
- **Windows**: Download from https://github.com/oschwartz10612/poppler-windows/releases
- **Linux**: `sudo apt-get install poppler-utils`
- **macOS**: `brew install poppler`

See `ml_service/SETUP.md` for detailed setup instructions.

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your Azure credentials:

```bash
cp .env.example .env
```

Edit `.env` with your Azure service credentials:

```env
# Azure AI Vision Configuration
AZURE_VISION_ENDPOINT=https://your-vision-resource.cognitiveservices.azure.com/
AZURE_VISION_KEY=your-vision-api-key

# Azure OpenAI Configuration
AZURE_OPENAI_ENDPOINT=https://your-openai-resource.openai.azure.com/
AZURE_OPENAI_KEY=your-openai-api-key
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4

# Server Configuration
PORT=3001

# File Upload Configuration (optional)
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=jpg,jpeg,png
```

### 4. Start the Server

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

The server will start on `http://localhost:3001` (or your configured PORT).

## API Endpoints

### Health Check

**GET** `/health`

Returns server health status.

**Response:**
```json
{
  "status": "healthy",
  "service": "TrustLens AI Backend",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Verify Image

**POST** `/api/verify`

Analyzes an uploaded image and returns authenticity assessment.

**Request:**
- **Content-Type**: `multipart/form-data`
- **Body**: Form field `image` containing image file (JPG, PNG, or JPEG)
- **Max File Size**: 5MB (configurable)

**Response:**
```json
{
  "status": "AI-Generated",
  "confidence": 87,
  "explanation": "Analysis detected technical indicators suggesting this image may be AI-generated. Key indicators: Image type suggests digital art generation, Mismatch between detected objects and image description."
}
```

**Error Responses:**

- `400 Bad Request`: Invalid file type, size, or missing file
- `500 Internal Server Error`: Azure API errors or server errors

## Testing

### Using cURL

```bash
curl -X POST http://localhost:3001/api/verify \
  -F "image=@/path/to/your/image.jpg"
```

### Using Postman

1. Create a new POST request to `http://localhost:3001/api/verify`
2. Go to the "Body" tab
3. Select "form-data"
4. Add a key named `image` with type "File"
5. Select an image file
6. Send the request

### Test Scenarios

1. **Real Camera Image**: Upload a photo taken with a smartphone or camera
   - Expected: Status "Real" with high confidence

2. **AI-Generated Image**: Upload an image created with DALL-E, Midjourney, or Stable Diffusion
   - Expected: Status "AI-Generated" with confidence based on detection quality

3. **Edited/Filtered Image**: Upload a real photo with filters or edits
   - Expected: May show lower confidence or mixed results

## How It Works

1. **File Upload & Validation**: Multer receives the image, validates type and size
2. **Vision Analysis**: Azure AI Vision analyzes the image for:
   - Image type (clip art, line drawing, photo)
   - Color distribution
   - Object detection
   - Description and tags
   - Metadata inconsistencies
3. **Anomaly Detection**: Service analyzes Vision results for suspicious patterns
4. **OpenAI Classification**: Azure OpenAI reasons over the analysis and classifies the image
5. **Decision Engine**: Combines Vision and OpenAI results, normalizes confidence
6. **Response**: Returns formatted JSON with status, confidence, and explanation

## Deployment

### Azure App Service

1. Ensure your `.env` variables are set in App Service Configuration
2. Deploy using Azure CLI or GitHub Actions
3. The app is compatible with Azure App Service Node.js runtime

### Environment Variables in Production

Set these in your hosting platform:
- `AZURE_VISION_ENDPOINT`
- `AZURE_VISION_KEY`
- `AZURE_OPENAI_ENDPOINT`
- `AZURE_OPENAI_KEY`
- `AZURE_OPENAI_DEPLOYMENT_NAME`
- `PORT` (optional, defaults to 3001)

## Error Handling

The backend includes comprehensive error handling:

- **File Validation Errors**: Clear messages for invalid files
- **Azure API Errors**: User-friendly error messages (no stack traces)
- **Network Errors**: Helpful connection error messages
- **Fallback Logic**: If OpenAI fails, uses Vision API anomaly detection

## Performance Considerations

- **File Size Limit**: 5MB default (configurable)
- **Memory Storage**: Files stored in memory for fast processing
- **API Timeouts**: Azure API calls have appropriate timeouts
- **Response Time**: Typically 3-8 seconds depending on image complexity

## Security Notes

- No authentication implemented (MVP scope)
- File type validation prevents malicious uploads
- File size limits prevent DoS attacks
- CORS configured for frontend integration
- No sensitive data logged to console in production

## Limitations (MVP Scope)

- No user authentication
- No database storage
- No request logging/analytics
- No rate limiting
- No image caching
- Single file upload only

## Troubleshooting

### "Missing required Azure configuration"
- Check your `.env` file exists and has all required variables
- Ensure no trailing spaces in variable values

### "Azure Vision API error"
- Verify your endpoint URL is correct (should end with `/`)
- Check your API key is valid
- Ensure your Azure Vision resource is active

### "Azure OpenAI API error"
- Verify deployment name matches your Azure OpenAI deployment
- Check API key and endpoint are correct
- Ensure deployment supports chat completions

### "File upload error"
- Check file size is under 5MB
- Ensure file is JPG, PNG, or JPEG
- Verify form field name is `image`

## License

MIT

## Support

For issues or questions, please refer to the main project documentation.

