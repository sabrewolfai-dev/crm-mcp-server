const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const logger = require('./utils/logger');
const supabaseService = require('./services/supabase');
const calService = require('./services/cal');
const gmailService = require('./services/gmail');
const twilioService = require('./services/twilio');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    services: {
      supabase: 'configured',
      cal: 'configured',
      gmail: 'configured',
      twilio: 'configured'
    }
  });
});

// MCP Server endpoints
app.get('/api/mcp/tools', (req, res) => {
  res.json({
    tools: [
      {
        name: 'supabase_query',
        description: 'Execute queries on Supabase database',
        parameters: {
          type: 'object',
          properties: {
            table: { type: 'string', description: 'Table name' },
            operation: { type: 'string', enum: ['select', 'insert', 'update', 'delete'] },
            data: { type: 'object', description: 'Data to insert/update' },
            filters: { type: 'object', description: 'Where conditions' }
          },
          required: ['table', 'operation']
        }
      },
      {
        name: 'cal_schedule_event',
        description: 'Schedule an event using Cal.com',
        parameters: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            startTime: { type: 'string', format: 'date-time' },
            endTime: { type: 'string', format: 'date-time' },
            attendees: { type: 'array', items: { type: 'string' } },
            description: { type: 'string' }
          },
          required: ['title', 'startTime', 'endTime']
        }
      },
      {
        name: 'gmail_send_email',
        description: 'Send email using Gmail API',
        parameters: {
          type: 'object',
          properties: {
            to: { type: 'string' },
            subject: { type: 'string' },
            body: { type: 'string' },
            attachments: { type: 'array', items: { type: 'string' } }
          },
          required: ['to', 'subject', 'body']
        }
      },
      {
        name: 'twilio_send_sms',
        description: 'Send SMS using Twilio',
        parameters: {
          type: 'object',
          properties: {
            to: { type: 'string' },
            message: { type: 'string' }
          },
          required: ['to', 'message']
        }
      }
    ]
  });
});

// Supabase endpoints
app.post('/api/supabase/query', async (req, res) => {
  try {
    const { table, operation, data, filters } = req.body;
    const result = await supabaseService.executeQuery(table, operation, data, filters);
    res.json({ success: true, data: result });
  } catch (error) {
    logger.error('Supabase query error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Cal.com endpoints
app.post('/api/cal/schedule', async (req, res) => {
  try {
    const { title, startTime, endTime, attendees, description } = req.body;
    const result = await calService.scheduleEvent(title, startTime, endTime, attendees, description);
    res.json({ success: true, data: result });
  } catch (error) {
    logger.error('Cal.com scheduling error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/cal/events', async (req, res) => {
  try {
    const events = await calService.getEvents();
    res.json({ success: true, data: events });
  } catch (error) {
    logger.error('Cal.com events fetch error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Gmail endpoints
app.post('/api/gmail/send', async (req, res) => {
  try {
    const { to, subject, body, attachments } = req.body;
    const result = await gmailService.sendEmail(to, subject, body, attachments);
    res.json({ success: true, data: result });
  } catch (error) {
    logger.error('Gmail send error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gmail/messages', async (req, res) => {
  try {
    const messages = await gmailService.getMessages();
    res.json({ success: true, data: messages });
  } catch (error) {
    logger.error('Gmail messages fetch error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gmail/auth-url', async (req, res) => {
  try {
    const authUrl = await gmailService.getAuthUrl();
    res.json({ success: true, authUrl });
  } catch (error) {
    logger.error('Gmail auth URL error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/gmail/token', async (req, res) => {
  try {
    const { code } = req.body;
    const tokens = await gmailService.getAccessToken(code);
    res.json({ success: true, tokens });
  } catch (error) {
    logger.error('Gmail token exchange error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Twilio endpoints
app.post('/api/twilio/sms', async (req, res) => {
  try {
    const { to, message } = req.body;
    const result = await twilioService.sendSMS(to, message);
    res.json({ success: true, data: result });
  } catch (error) {
    logger.error('Twilio SMS error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error:', error);
  res.status(500).json({ 
    success: false, 
    error: 'Internal server error' 
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false, 
    error: 'Endpoint not found' 
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`MCP Server running on port ${PORT}`);
  logger.info(`Health check available at http://localhost:${PORT}/health`);
});

module.exports = app;
