const twilio = require('twilio');
const logger = require('../utils/logger');

class TwilioService {
  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID;
    this.authToken = process.env.TWILIO_AUTH_TOKEN;
    this.phoneNumber = process.env.TWILIO_PHONE_NUMBER;
    
    this.client = twilio(this.accountSid, this.authToken);
  }

  async sendSMS(to, message) {
    try {
      const response = await this.client.messages.create({
        body: message,
        from: this.phoneNumber,
        to: to
      });

      logger.info('SMS sent successfully:', response.sid);
      return {
        sid: response.sid,
        status: response.status,
        to: response.to,
        from: response.from,
        body: response.body,
        dateCreated: response.dateCreated
      };
    } catch (error) {
      logger.error('Error sending SMS:', error.message);
      throw new Error(`Failed to send SMS: ${error.message}`);
    }
  }

  async sendWhatsApp(to, message) {
    try {
      const whatsappTo = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;
      const whatsappFrom = `whatsapp:${this.phoneNumber}`;

      const response = await this.client.messages.create({
        body: message,
        from: whatsappFrom,
        to: whatsappTo
      });

      logger.info('WhatsApp message sent successfully:', response.sid);
      return {
        sid: response.sid,
        status: response.status,
        to: response.to,
        from: response.from,
        body: response.body,
        dateCreated: response.dateCreated
      };
    } catch (error) {
      logger.error('Error sending WhatsApp message:', error.message);
      throw new Error(`Failed to send WhatsApp message: ${error.message}`);
    }
  }

  async makeCall(to, url) {
    try {
      const response = await this.client.calls.create({
        twiml: `<Response><Say>Hello, this is a call from your MCP server.</Say></Response>`,
        to: to,
        from: this.phoneNumber
      });

      logger.info('Call initiated successfully:', response.sid);
      return {
        sid: response.sid,
        status: response.status,
        to: response.to,
        from: response.from,
        dateCreated: response.dateCreated
      };
    } catch (error) {
      logger.error('Error making call:', error.message);
      throw new Error(`Failed to make call: ${error.message}`);
    }
  }

  async getMessageStatus(messageSid) {
    try {
      const message = await this.client.messages(messageSid).fetch();
      return {
        sid: message.sid,
        status: message.status,
        errorCode: message.errorCode,
        errorMessage: message.errorMessage,
        dateCreated: message.dateCreated,
        dateUpdated: message.dateUpdated
      };
    } catch (error) {
      logger.error('Error fetching message status:', error.message);
      throw new Error(`Failed to fetch message status: ${error.message}`);
    }
  }

  async getAccountInfo() {
    try {
      const account = await this.client.api.accounts(this.accountSid).fetch();
      return {
        sid: account.sid,
        friendlyName: account.friendlyName,
        status: account.status,
        type: account.type
      };
    } catch (error) {
      logger.error('Error fetching account info:', error.message);
      throw new Error(`Failed to fetch account info: ${error.message}`);
    }
  }
}

module.exports = new TwilioService();
