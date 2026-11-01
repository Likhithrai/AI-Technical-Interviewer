# AI Interview Backend - Module 1: Foundation

Production-grade Node.js + Express backend for the AI Interview Preparation Platform.

## 🏗️ Architecture

**MVC Pattern** with clear separation of concerns:
- **Routes** - HTTP endpoint definitions
- **Controllers** - Request handlers
- **Services** - Business logic layer
- **Models** - Data schemas (placeholder)
- **Middleware** - Cross-cutting concerns
- **Utils** - Helper functions
- **Config** - Environment & constants

## 📁 Folder Structure

```
backend/
├── src/
│   ├── config/              # Configuration
│   │   ├── env.js          # Environment variables
│   │   └── constants.js    # App constants
│   ├── controllers/         # Request handlers
│   │   ├── healthController.js
│   │   └── README.md
│   ├── middleware/          # Express middleware
│   │   ├── errorHandler.js    # 🚨 Centralized error handling
│   │   ├── requestLogger.js   # Request logging
│   │   ├── security.js        # Helmet, CORS, compression
│   │   ├── rateLimit.js       # Rate limiting
│   │   └── index.js
│   ├── models/              # Data schemas (placeholder)
│   │   └── README.md
│   ├── routes/              # API routes
│   │   ├── v1/
│   │   │   ├── health.js
│   │   │   └── index.js
│   │   └── README.md
│   ├── services/            # Business logic (placeholder)
│   │   └── README.md
│   ├── utils/               # Utilities
│   │   ├── logger.js        # Centralized logging
│   │   ├── response.js      # Response formatter
│   │   └── index.js
│   └── server.js            # Express app initialization
├── .env.example             # Environment template
├── .gitignore              # Git ignore rules
├── package.json            # Dependencies & scripts
└── README.md               # This file
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Setup Environment
```bash
# Copy template
cp .env.example .env

# The .env file is ready with defaults for local development
```

### 3. Start Development Server
```bash
npm run dev
```

Output:
```
🚀 Server started successfully
  environment: development
  host: localhost
  port: 5000
  apiUrl: http://localhost:5000/api/v1
  healthCheck: http://localhost:5000/health
```

### 4. Test Health Endpoint
```bash
curl http://localhost:5000/api/v1/health
```

Response:
```json
{
  "success": true,
  "message": "Server is healthy",
  "data": {
    "status": "healthy",
    "timestamp": "2026-07-28T10:00:00.000Z",
    "uptime": 123.456,
    "environment": "development",
    "version": "1.0.0",
    "checks": {
      "memory": {
        "used": 45,
        "total": 256,
        "unit": "MB"
      },
      "database": {
        "status": "disconnected",
        "message": "Database integration pending (Module 2)"
      }
    }
  },
  "statusCode": 200,
  "timestamp": "2026-07-28T10:00:00.000Z"
}
```

## 🔧 Configuration

### Environment Variables (`.env`)

```bash
# Environment
NODE_ENV=development              # development | production | test

# Server
PORT=5000                         # API port
HOST=localhost                    # Listen address

# CORS
FRONTEND_URL=http://localhost:5173  # Frontend URL for CORS

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000      # 15 minutes in ms
RATE_LIMIT_MAX_REQUESTS=100      # Max requests per window

# Logging
LOG_LEVEL=debug                   # error | warn | info | debug

# API
API_VERSION=v1                    # Current API version
```

## 📡 API Endpoints

### Health Check
```bash
GET /api/v1/health
# Returns server status, uptime, memory usage, version
```

### TODO (Module 2+)
- Authentication endpoints (`/api/v1/auth`)
- Interview endpoints (`/api/v1/interview`)
- User endpoints (`/api/v1/user`)

## 🛡️ Security Features

✅ **Helmet** - Security HTTP headers  
✅ **CORS** - Cross-origin request handling  
✅ **Compression** - Response compression  
✅ **Rate Limiting** - Prevent abuse  
✅ **Error Handling** - Centralized, consistent error responses  
✅ **Request Logging** - All requests logged  
✅ **Cookie Parser** - Secure cookie handling  

## 🔴 Error Handling

### Centralized Error Handler

All errors are caught and formatted consistently:

```json
{
  "success": false,
  "error": {
    "type": "NOT_FOUND_ERROR",
    "message": "Resource not found",
    "statusCode": 404,
    "timestamp": "2026-07-28T10:00:00.000Z"
  }
}
```

### Custom AppError Class

Throw errors consistently:
```javascript
import { AppError } from './middleware/errorHandler.js';
import { HTTP_STATUS, ERROR_TYPES } from './config/constants.js';

throw new AppError(
  'User not found',
  HTTP_STATUS.NOT_FOUND,
  ERROR_TYPES.NOT_FOUND_ERROR
);
```

## 📊 Middleware Pipeline

```
Request
  ↓
Request ID Generator          # Add unique ID for tracing
  ↓
Morgan Logger                 # Log request
  ↓
Helmet                        # Security headers
  ↓
CORS                          # Origin validation
  ↓
Compression                   # Response compression
  ↓
Cookie Parser                 # Parse cookies
  ↓
Express JSON Parser           # Parse JSON body
  ↓
Rate Limiter                  # Prevent abuse
  ↓
Routes & Controllers          # Handle request
  ↓
404 Handler                   # Catch undefined routes
  ↓
Error Handler                 # Catch and format errors
  ↓
Response
```

## 📝 Logging

Logs are printed to console with timestamps and levels:

```
[2026-07-28T10:00:00.000Z] [INFO] Server started successfully
[2026-07-28T10:00:01.234Z] [INFO] GET /api/v1/health | Status: 200 | 5 ms
[2026-07-28T10:00:02.456Z] [DEBUG] Health check request received
```

## 📚 Project Structure References

- **Controllers** - See `src/controllers/README.md`
- **Routes** - See `src/routes/README.md`
- **Services** - See `src/services/README.md`
- **Models** - See `src/models/README.md`

## 🧪 Testing (Module 2+)

- Add Jest for unit tests
- Add Supertest for integration tests
- Add test database setup

## 📦 Dependencies

- **express** - Web framework
- **dotenv** - Environment variables
- **cors** - Cross-origin requests
- **helmet** - Security headers
- **morgan** - Request logging
- **compression** - Response compression
- **cookie-parser** - Cookie parsing
- **express-rate-limit** - Rate limiting

## 👨‍💻 Development

```bash
# Development with auto-reload
npm run dev

# Production start
npm start

# Linting (setup in Module 2)
npm run lint

# Tests (setup in Module 2)
npm test
```

## 🔄 Next Steps (Module 2+)

1. **Database Integration**
   - Choose MongoDB or PostgreSQL
   - Create models and schemas
   - Setup connection pooling

2. **Authentication**
   - JWT implementation
   - Password hashing (bcrypt)
   - Login/signup endpoints

3. **Core Features**
   - Interview management
   - Question serving
   - Answer evaluation
   - Results storage

4. **Testing**
   - Unit tests
   - Integration tests
   - E2E tests

5. **Deployment**
   - Docker containerization
   - CI/CD pipeline
   - Production environment setup

## 📝 License

MIT

---

**Module 1 Complete** ✅  
Awaiting approval before proceeding to Module 2: Database & Authentication Integration
