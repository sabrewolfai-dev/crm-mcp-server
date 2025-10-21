const request = require('supertest');
const app = require('../server');

describe('MCP Server', () => {
  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);

      expect(res.body).toHaveProperty('status', 'healthy');
      expect(res.body).toHaveProperty('timestamp');
      expect(res.body).toHaveProperty('services');
    });
  });

  describe('GET /api/mcp/tools', () => {
    it('should return available tools', async () => {
      const res = await request(app)
        .get('/api/mcp/tools')
        .expect(200);

      expect(res.body).toHaveProperty('tools');
      expect(Array.isArray(res.body.tools)).toBe(true);
      expect(res.body.tools.length).toBeGreaterThan(0);
    });
  });

  describe('POST /api/supabase/query', () => {
    it('should handle missing credentials gracefully', async () => {
      const res = await request(app)
        .post('/api/supabase/query')
        .send({
          table: 'test',
          operation: 'select'
        })
        .expect(500);

      expect(res.body).toHaveProperty('success', false);
      expect(res.body).toHaveProperty('error');
    });
  });

  describe('POST /api/twilio/sms', () => {
    it('should handle missing credentials gracefully', async () => {
      const res = await request(app)
        .post('/api/twilio/sms')
        .send({
          to: '+1234567890',
          message: 'Test message'
        })
        .expect(500);

      expect(res.body).toHaveProperty('success', false);
      expect(res.body).toHaveProperty('error');
    });
  });
});
