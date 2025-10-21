@echo off
echo 🚀 Setting up MCP Server with API integrations...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ first.
    echo    Visit: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js detected
node --version

REM Install dependencies
echo 📦 Installing dependencies...
npm install

if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully

REM Create logs directory
echo 📁 Creating logs directory...
if not exist logs mkdir logs

REM Copy environment template
if not exist .env (
    echo 📝 Creating .env file from template...
    copy env.example .env
    echo ✅ .env file created. Please edit it with your API credentials.
) else (
    echo ⚠️  .env file already exists. Skipping creation.
)

REM Create .env.local for local overrides (optional)
if not exist .env.local (
    echo # Local environment overrides > .env.local
    echo # This file is ignored by git and can be used for local development >> .env.local
)

echo.
echo 🎉 Setup completed successfully!
echo.
echo Next steps:
echo 1. Edit .env file with your API credentials:
echo    - Supabase URL and API key
echo    - Cal.com API key
echo    - Google OAuth credentials
echo    - Twilio credentials
echo.
echo 2. Start the development server:
echo    npm run dev
echo.
echo 3. Test the server:
echo    curl http://localhost:3000/health
echo.
echo 4. For Gmail integration, complete OAuth flow:
echo    curl http://localhost:3000/api/gmail/auth-url
echo.
echo 📚 See README.md for detailed setup instructions for each service.
pause
