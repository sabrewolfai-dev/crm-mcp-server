#!/bin/bash

# MCP Server Setup Script
echo "🚀 Setting up MCP Server with API integrations..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Create logs directory
echo "📁 Creating logs directory..."
mkdir -p logs

# Copy environment template
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp env.example .env
    echo "✅ .env file created. Please edit it with your API credentials."
else
    echo "⚠️  .env file already exists. Skipping creation."
fi

# Create .env.local for local overrides (optional)
if [ ! -f .env.local ]; then
    echo "# Local environment overrides" > .env.local
    echo "# This file is ignored by git and can be used for local development" >> .env.local
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your API credentials:"
echo "   - Supabase URL and API key"
echo "   - Cal.com API key"
echo "   - Google OAuth credentials"
echo "   - Twilio credentials"
echo ""
echo "2. Start the development server:"
echo "   npm run dev"
echo ""
echo "3. Test the server:"
echo "   curl http://localhost:3000/health"
echo ""
echo "4. For Gmail integration, complete OAuth flow:"
echo "   curl http://localhost:3000/api/gmail/auth-url"
echo ""
echo "📚 See README.md for detailed setup instructions for each service."
