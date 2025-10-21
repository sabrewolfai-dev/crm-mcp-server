# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Node.js 18+ installed
- API accounts for Supabase, Cal.com, Gmail, and Twilio

### 1. Setup
```bash
# Windows
setup.bat

# Linux/Mac
./setup.sh
```

### 2. Configure Environment
Edit `.env` file with your API credentials:
```bash
# Copy the template
cp env.example .env

# Edit with your credentials
# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_key

# Cal.com
CAL_API_KEY=your_cal_api_key

# Gmail (requires OAuth setup)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Twilio
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=your_twilio_number
```

### 3. Start Server
```bash
npm run dev
```

### 4. Test
```bash
curl http://localhost:3000/health
```

## 🔧 API Setup Guides

### Supabase Setup
1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Get URL and anon key from Settings > API
4. Add to `.env`

### Cal.com Setup
1. Go to [cal.com](https://cal.com)
2. Create account
3. Generate API key from Settings > Developer
4. Add to `.env`

### Gmail Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create project and enable Gmail API
3. Create OAuth 2.0 credentials
4. Complete OAuth flow:
   ```bash
   curl http://localhost:3000/api/gmail/auth-url
   # Visit URL, authorize, get code
   curl -X POST http://localhost:3000/api/gmail/token -d '{"code":"YOUR_CODE"}'
   ```

### Twilio Setup
1. Go to [twilio.com](https://twilio.com)
2. Get Account SID and Auth Token
3. Purchase phone number
4. Add credentials to `.env`

## 📡 API Examples

### Send SMS
```bash
curl -X POST http://localhost:3000/api/twilio/sms \
  -H "Content-Type: application/json" \
  -d '{"to":"+1234567890","message":"Hello!"}'
```

### Send Email
```bash
curl -X POST http://localhost:3000/api/gmail/send \
  -H "Content-Type: application/json" \
  -d '{"to":"user@example.com","subject":"Test","body":"Hello!"}'
```

### Schedule Event
```bash
curl -X POST http://localhost:3000/api/cal/schedule \
  -H "Content-Type: application/json" \
  -d '{"title":"Meeting","startTime":"2024-01-15T10:00:00Z","endTime":"2024-01-15T11:00:00Z"}'
```

### Query Database
```bash
curl -X POST http://localhost:3000/api/supabase/query \
  -H "Content-Type: application/json" \
  -d '{"table":"users","operation":"select"}'
```

## 🐳 Docker Deployment
```bash
# Build image
npm run docker:build

# Run container
npm run docker:run
```

## 🧪 Testing
```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 📚 Full Documentation
See [README.md](README.md) for complete setup instructions and API documentation.
