import request from 'supertest';
import express from 'express';

// Mock app for security testing
const createTestApp = () => {
  const app = express();
  app.use(express.json());
  
  // Test endpoint for security validation
  app.post('/api/test', (req, res) => {
    res.json({ message: 'Test endpoint' });
  });
  
  return app;
};

describe('Security Tests', () => {
  let app: express.Application;

  beforeEach(() => {
    app = createTestApp();
  });

  describe('Input Validation', () => {
    test('should reject malicious SQL injection attempts', async () => {
      const maliciousPayloads = [
        "'; DROP TABLE users; --",
        "1' OR '1'='1",
        "admin'--",
        "1; UPDATE users SET password='hacked'--"
      ];

      for (const payload of maliciousPayloads) {
        const response = await request(app)
          .post('/api/test')
          .send({ input: payload });
        
        // Should not return 500 or expose database errors
        expect(response.status).not.toBe(500);
        expect(response.text).not.toMatch(/sql|database|error/i);
      }
    });

    test('should reject XSS attempts', async () => {
      const xssPayloads = [
        '<script>alert("xss")</script>',
        'javascript:alert("xss")',
        '<img src="x" onerror="alert(1)">',
        '<svg onload="alert(1)">'
      ];

      for (const payload of xssPayloads) {
        const response = await request(app)
          .post('/api/test')
          .send({ input: payload });
        
        expect(response.status).not.toBe(500);
        expect(response.text).not.toContain('<script>');
      }
    });

    test('should reject oversized payloads', async () => {
      const largePayload = 'A'.repeat(1000000); // 1MB
      
      const response = await request(app)
        .post('/api/test')
        .send({ input: largePayload });
      
      expect(response.status).toBe(413); // Payload too large
    });
  });

  describe('HTTP Security Headers', () => {
    test('should include security headers', async () => {
      const response = await request(app)
        .get('/api/test');
      
      // Check for security headers
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
      expect(response.headers['x-xss-protection']).toBe('1; mode=block');
    });
  });

  describe('Authentication Security', () => {
    test('should rate limit authentication attempts', async () => {
      const attempts = Array.from({ length: 10 }, (_, i) => 
        request(app)
          .post('/api/login')
          .send({ username: 'test', password: 'wrong' })
      );

      const responses = await Promise.all(attempts);
      const rateLimited = responses.some(r => r.status === 429);
      
      expect(rateLimited).toBe(true);
    });

    test('should not expose user enumeration', async () => {
      const response1 = await request(app)
        .post('/api/login')
        .send({ username: 'nonexistent@example.com', password: 'wrong' });
      
      const response2 = await request(app)
        .post('/api/login')
        .send({ username: 'valid@example.com', password: 'wrong' });
      
      // Both should return same error message
      expect(response1.body.message).toBe(response2.body.message);
    });
  });

  describe('Data Protection', () => {
    test('should not expose sensitive data in errors', async () => {
      const response = await request(app)
        .post('/api/test')
        .send({ malformed: 'json"' });
      
      expect(response.text).not.toMatch(/password|secret|key|token/i);
      expect(response.text).not.toMatch(/database|connection|stack trace/i);
    });
  });
});