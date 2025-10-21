const axios = require('axios');
const logger = require('../utils/logger');

class CalService {
  constructor() {
    this.apiKey = process.env.CAL_API_KEY;
    this.baseURL = process.env.CAL_BASE_URL || 'https://api.cal.com/v1';
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      }
    });
  }

  async scheduleEvent(title, startTime, endTime, attendees = [], description = '') {
    try {
      const eventData = {
        title,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        attendees: attendees.map(email => ({ email })),
        description,
        timeZone: process.env.TIMEZONE || 'UTC'
      };

      const response = await this.client.post('/bookings', eventData);
      logger.info('Event scheduled successfully:', response.data);
      return response.data;
    } catch (error) {
      logger.error('Error scheduling event:', error.response?.data || error.message);
      throw new Error(`Failed to schedule event: ${error.response?.data?.message || error.message}`);
    }
  }

  async getEvents(startDate = null, endDate = null) {
    try {
      const params = {};
      if (startDate) params.startDate = new Date(startDate).toISOString();
      if (endDate) params.endDate = new Date(endDate).toISOString();

      const response = await this.client.get('/bookings', { params });
      return response.data;
    } catch (error) {
      logger.error('Error fetching events:', error.response?.data || error.message);
      throw new Error(`Failed to fetch events: ${error.response?.data?.message || error.message}`);
    }
  }

  async cancelEvent(bookingId) {
    try {
      const response = await this.client.delete(`/bookings/${bookingId}`);
      logger.info('Event cancelled successfully:', bookingId);
      return response.data;
    } catch (error) {
      logger.error('Error cancelling event:', error.response?.data || error.message);
      throw new Error(`Failed to cancel event: ${error.response?.data?.message || error.message}`);
    }
  }

  async getAvailability(startDate, endDate) {
    try {
      const params = {
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString()
      };

      const response = await this.client.get('/availability', { params });
      return response.data;
    } catch (error) {
      logger.error('Error fetching availability:', error.response?.data || error.message);
      throw new Error(`Failed to fetch availability: ${error.response?.data?.message || error.message}`);
    }
  }
}

module.exports = new CalService();
