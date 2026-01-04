# Backend Overview - What Was Built

## 📁 Complete Backend Structure

```
backend/
├── src/
│   ├── server.js              ✅ Server entry point
│   ├── app.js                 ✅ Express app configuration
│   ├── routes/
│   │   └── verify.routes.js   ✅ API route definitions
│   ├── controllers/
│   │   └── verify.controller.js ✅ Business logic orchestration
│   ├── services/
│   │   ├── vision.service.js     ✅ Azure AI Vision integration
│   │   ├── openai.service.js      ✅ Azure OpenAI integration
│   │   └── decision.service.js    ✅ Decision engine
│   ├── middleware/
│   │   ├── upload.middleware.js   ✅ File upload handling
│   │   └── error.middleware.js    ✅ Error handling
│   ├── utils/
│   │   ├── fileValidation.js     ✅ File validation
│   │   └── responseFormatter.js   ✅ Response formatting
│   └── config/
│       └── azure.config.js        ✅ Azure configuration
├── package.json              ✅ Dependencies
├── .env.example              ✅ Environment template
├── .gitignore               ✅ Git ignore rules
└── README.md                ✅ Documentation
```

---

## 🔧 Core Components

### 1. **Server Entry Point** (`server.js`)
- ✅ Starts Express server on configured port (default: 3001)
- ✅ Loads environment variables
- ✅ Graceful shutdown handling (SIGTERM, SIGINT)
- ✅ Error handling for unhandled rejections
- ✅ Console logging for server status

**What it does:**
- Initializes the Express application
- Starts listening on port 3001
- Handles process signals for clean shutdown
- Logs server information on startup

---

### 2. **Express Application** (`app.js`)
- ✅ CORS configuration for frontend integration
- ✅ JSON body parser
- ✅ URL-encoded body parser
- ✅ Request logging middleware
- ✅ Health check endpoint (`GET /health`)
- ✅ Root endpoint (`GET /`)
- ✅ API routes (`/api/*`)
- ✅ 404 handler for unknown routes
- ✅ Global error handler

**What it does:**
- Configures all Express middleware
- Sets up routes
- Handles errors globally
- Provides health monitoring endpoint

---

### 3. **API Routes** (`routes/verify.routes.js`)
- ✅ `POST /api/verify` endpoint
- ✅ File upload middleware integration
- ✅ Route documentation

**What it does:**
- Defines the main API endpoint
- Connects upload middleware to controller
- Handles routing for image verification

---

### 4. **Controller** (`controllers/verify.controller.js`)
**Main Function:** `verifyImage()`

**Flow:**
1. ✅ Validates uploaded file (type, size)
2. ✅ Analyzes image with Azure Vision API
3. ✅ Detects anomalies from Vision results
4. ✅ Classifies with Azure OpenAI
5. ✅ Makes final decision combining results
6. ✅ Returns formatted response

**Error Handling:**
- ✅ File validation errors → 400 Bad Request
- ✅ Vision API errors → 500 with fallback
- ✅ OpenAI errors → Fallback to anomaly-based decision
- ✅ Generic errors → Passed to error middleware

**What it does:**
- Orchestrates the entire verification workflow
- Coordinates between services
- Handles errors gracefully
- Returns standardized responses

---

### 5. **Azure AI Vision Service** (`services/vision.service.js`)

**Functions:**
- `analyzeImage(imageBuffer)` - Calls Azure Vision API
- `detectAnomalies(visionAnalysis)` - Analyzes results for AI indicators

**What it analyzes:**
- ✅ Image type (clip art, line drawing, photo)
- ✅ Color distribution and patterns
- ✅ Image categories
- ✅ Description and tags
- ✅ Object detection
- ✅ Adult content flags

**Anomaly Detection:**
- ✅ Clip art indicators (AI generation flag)
- ✅ Color distribution anomalies
- ✅ Description inconsistencies
- ✅ Object boundary mismatches
- ✅ Overall anomaly score (0-100)

**What it does:**
- Sends image to Azure Computer Vision API
- Extracts visual features
- Detects patterns suggesting AI generation
- Returns structured analysis data

---

### 6. **Azure OpenAI Service** (`services/openai.service.js`)

**Functions:**
- `classifyImage(visionAnalysis, anomalies)` - Classifies image using GPT-4
- `buildClassificationPrompt()` - Constructs analysis prompt

**What it does:**
- ✅ Takes Vision API results and anomaly scores
- ✅ Constructs detailed prompt for GPT-4
- ✅ Asks OpenAI to classify as "Real" or "AI-Generated"
- ✅ Requests confidence score (0-100)
- ✅ Requests human-readable explanation
- ✅ Returns structured JSON response

**Prompt Engineering:**
- System message defines role as authenticity analyst
- User message includes all Vision analysis data
- Forces JSON response format
- Low temperature (0.3) for deterministic results

---

### 7. **Decision Engine** (`services/decision.service.js`)

**Functions:**
- `makeDecision()` - Combines Vision + OpenAI results
- `makeFallbackDecision()` - Uses only anomaly detection

**What it does:**
- ✅ Combines Vision anomaly scores with OpenAI classification
- ✅ Adjusts confidence based on agreement/disagreement
- ✅ Normalizes status to "Real" or "AI-Generated"
- ✅ Enhances explanations with anomaly flags
- ✅ Provides fallback if OpenAI fails

**Confidence Adjustment Logic:**
- High anomaly score + AI-Generated → Increase confidence
- Low anomaly score + Real → Increase confidence
- Contradictions → Decrease confidence
- Ensures confidence stays in 0-100 range

---

### 8. **File Upload Middleware** (`middleware/upload.middleware.js`)
- ✅ Multer configuration
- ✅ Memory storage (no disk I/O)
- ✅ File type validation (JPG, PNG, JPEG)
- ✅ File size limits (5MB default)
- ✅ Single file upload (`image` field)

**What it does:**
- Handles multipart/form-data uploads
- Validates files before processing
- Stores files in memory for fast access
- Rejects invalid files early

---

### 9. **Error Handling Middleware** (`middleware/error.middleware.js`)

**Functions:**
- `errorHandler()` - Global error handler
- `notFoundHandler()` - 404 handler

**What it handles:**
- ✅ Multer upload errors (file size, type)
- ✅ Validation errors
- ✅ Azure API errors (Vision, OpenAI)
- ✅ Network errors
- ✅ Generic server errors

**Features:**
- User-friendly error messages
- No stack traces exposed
- Proper HTTP status codes
- Error logging for debugging

---

### 10. **File Validation Utility** (`utils/fileValidation.js`)

**Functions:**
- `validateFile(file)` - Comprehensive validation
- `isValidFileType()` - MIME type check
- `isValidFileExtension()` - Extension check
- `isValidFileSize()` - Size check

**What it validates:**
- ✅ File exists
- ✅ File size (0 < size <= 5MB)
- ✅ MIME type (image/jpeg, image/png)
- ✅ File extension (.jpg, .jpeg, .png)

**Returns:**
- `{ valid: boolean, error: string | null }`

---

### 11. **Response Formatter Utility** (`utils/responseFormatter.js`)

**Functions:**
- `formatVerificationResponse()` - Formats success response
- `formatErrorResponse()` - Formats error response
- `formatHealthResponse()` - Formats health check

**What it does:**
- ✅ Ensures consistent API response format
- ✅ Validates status values
- ✅ Clamps confidence to 0-100
- ✅ Standardizes error messages

**Response Format:**
```json
{
  "status": "Real" | "AI-Generated",
  "confidence": 87,
  "explanation": "Clear explanation"
}
```

---

### 12. **Azure Configuration** (`config/azure.config.js`)

**What it does:**
- ✅ Loads environment variables
- ✅ Validates required Azure credentials
- ✅ Configures Vision API client
- ✅ Configures OpenAI API client
- ✅ Configures server settings
- ✅ Exports configuration objects

**Configuration Objects:**
- `visionConfig` - Vision API endpoint, key, version
- `openAIConfig` - OpenAI endpoint, key, deployment, version
- `serverConfig` - Port, file size limits, allowed types

---

## 🔄 Complete Request Flow

```
1. Client uploads image → POST /api/verify
   ↓
2. Upload Middleware (Multer)
   - Validates file type/size
   - Stores in memory
   ↓
3. Controller (verify.controller.js)
   - Validates file again
   ↓
4. Vision Service
   - Sends to Azure Vision API
   - Analyzes image features
   - Detects anomalies
   ↓
5. OpenAI Service
   - Sends analysis to GPT-4
   - Gets classification + explanation
   ↓
6. Decision Engine
   - Combines Vision + OpenAI results
   - Adjusts confidence
   - Normalizes response
   ↓
7. Response Formatter
   - Formats final response
   ↓
8. Client receives JSON
   {
     "status": "Real" | "AI-Generated",
     "confidence": 87,
     "explanation": "..."
   }
```

---

## 🛡️ Error Handling Strategy

1. **File Validation Errors** → 400 Bad Request (immediate)
2. **Vision API Errors** → 500 with user-friendly message
3. **OpenAI API Errors** → Fallback to anomaly-based decision (200 OK)
4. **Network Errors** → 500 with connection error message
5. **Unknown Errors** → 500 with generic message

**Fallback Logic:**
- If OpenAI fails, uses Vision anomaly detection only
- Still returns valid response (not an error)
- Lower accuracy but functional

---

## 📦 Dependencies

```json
{
  "express": "^4.18.2",      // Web framework
  "multer": "^1.4.5-lts.1",  // File upload handling
  "dotenv": "^16.3.1",       // Environment variables
  "axios": "^1.6.2",         // HTTP client for Azure APIs
  "cors": "^2.8.5"           // Cross-origin requests
}
```

---

## 🎯 Key Features

✅ **Modular Architecture** - Clean separation of concerns  
✅ **Error Resilience** - Fallback mechanisms  
✅ **Production Ready** - Proper error handling, logging  
✅ **Scalable** - Service-oriented design  
✅ **Well Documented** - Comments and README  
✅ **Azure Integration** - Vision + OpenAI services  
✅ **File Validation** - Type, size, format checks  
✅ **Standardized Responses** - Consistent API format  

---

## 🚀 API Endpoints

### `GET /health`
- Returns server health status
- Used for monitoring and deployment checks

### `GET /`
- Returns API information
- Lists available endpoints

### `POST /api/verify`
- Main verification endpoint
- Accepts: multipart/form-data with `image` field
- Returns: `{ status, confidence, explanation }`

---

## 📝 Environment Variables Required

```env
AZURE_VISION_ENDPOINT=https://...
AZURE_VISION_KEY=...
AZURE_OPENAI_ENDPOINT=https://...
AZURE_OPENAI_KEY=...
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4
PORT=3001
```

---

## ✨ Summary

**Total Files Created:** 12 core files  
**Lines of Code:** ~800+ lines  
**Services Integrated:** 2 (Azure Vision + OpenAI)  
**API Endpoints:** 3 (health, root, verify)  
**Error Handlers:** 2 (global + 404)  
**Utilities:** 2 (validation + formatting)  

**Status:** ✅ **COMPLETE & PRODUCTION-READY**

The backend is a fully functional, production-quality REST API that integrates Azure AI services to detect AI-generated images. It follows enterprise best practices with proper error handling, modular architecture, and comprehensive documentation.

