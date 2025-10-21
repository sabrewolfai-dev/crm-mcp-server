const { google } = require('googleapis');
const logger = require('../utils/logger');

class GmailService {
  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    // Set credentials if refresh token is available
    if (process.env.GOOGLE_REFRESH_TOKEN) {
      this.oauth2Client.setCredentials({
        refresh_token: process.env.GOOGLE_REFRESH_TOKEN
      });
    }

    this.gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
  }

  async sendEmail(to, subject, body, attachments = []) {
    try {
      // Create email message
      const message = this.createEmailMessage(to, subject, body, attachments);
      
      const response = await this.gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: message
        }
      });

      logger.info('Email sent successfully:', response.data);
      return response.data;
    } catch (error) {
      logger.error('Error sending email:', error.message);
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }

  createEmailMessage(to, subject, body, attachments = []) {
    const boundary = '----=_Part_' + Math.random().toString(36).substr(2, 9);
    let message = [
      `To: ${to}`,
      `Subject: ${subject}`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/mixed; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/html; charset=utf-8',
      '',
      body,
      ''
    ];

    // Add attachments if any
    attachments.forEach(attachment => {
      message.push(`--${boundary}`);
      message.push('Content-Type: application/octet-stream');
      message.push('Content-Disposition: attachment');
      message.push('');
      message.push(attachment);
      message.push('');
    });

    message.push(`--${boundary}--`);

    return Buffer.from(message.join('\n')).toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  async getMessages(maxResults = 10, query = '') {
    try {
      const response = await this.gmail.users.messages.list({
        userId: 'me',
        maxResults,
        q: query
      });

      const messages = [];
      if (response.data.messages) {
        for (const message of response.data.messages) {
          const messageDetail = await this.gmail.users.messages.get({
            userId: 'me',
            id: message.id,
            format: 'full'
          });
          messages.push(this.formatMessage(messageDetail.data));
        }
      }

      return messages;
    } catch (error) {
      logger.error('Error fetching messages:', error.message);
      throw new Error(`Failed to fetch messages: ${error.message}`);
    }
  }

  formatMessage(message) {
    const headers = message.payload.headers;
    const getHeader = (name) => headers.find(h => h.name.toLowerCase() === name.toLowerCase())?.value;

    return {
      id: message.id,
      threadId: message.threadId,
      subject: getHeader('Subject'),
      from: getHeader('From'),
      to: getHeader('To'),
      date: getHeader('Date'),
      snippet: message.snippet,
      body: this.extractBody(message.payload)
    };
  }

  extractBody(payload) {
    if (payload.body && payload.body.data) {
      return Buffer.from(payload.body.data, 'base64').toString();
    }

    if (payload.parts) {
      for (const part of payload.parts) {
        if (part.mimeType === 'text/plain' && part.body && part.body.data) {
          return Buffer.from(part.body.data, 'base64').toString();
        }
        if (part.mimeType === 'text/html' && part.body && part.body.data) {
          return Buffer.from(part.body.data, 'base64').toString();
        }
      }
    }

    return '';
  }

  async getAuthUrl() {
    const scopes = ['https://www.googleapis.com/auth/gmail.send', 'https://www.googleapis.com/auth/gmail.readonly'];
    
    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    });
  }

  async getAccessToken(code) {
    try {
      const { tokens } = await this.oauth2Client.getToken(code);
      this.oauth2Client.setCredentials(tokens);
      return tokens;
    } catch (error) {
      logger.error('Error getting access token:', error.message);
      throw new Error(`Failed to get access token: ${error.message}`);
    }
  }
}

module.exports = new GmailService();
