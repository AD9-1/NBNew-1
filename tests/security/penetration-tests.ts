// Comprehensive Penetration Testing Suite for NeuroBridge
import request from 'supertest';

describe('Penetration Testing Suite', () => {
  const baseURL = 'http://localhost:5000';

  describe('Authentication Bypass Tests', () => {
    test('should prevent JWT manipulation', async () => {
      const maliciousTokens = [
        'Bearer none',
        'Bearer null',
        'Bearer undefined',
        'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJub25lIn0.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.',
        'Bearer ../../../etc/passwd'
      ];

      for (const token of maliciousTokens) {
        const response = await request(baseURL)
          .get('/api/auth/user')
          .set('Authorization', token);
        
        expect(response.status).toBe(401);
        expect(response.body.message).toBe('Unauthorized');
      }
    });

    test('should prevent session fixation attacks', async () => {
      const response1 = await request(baseURL)
        .get('/api/auth/user');
      
      const sessionCookie = response1.headers['set-cookie'];
      
      const response2 = await request(baseURL)
        .post('/api/login')
        .set('Cookie', sessionCookie)
        .send({ username: 'attacker', password: 'password' });
      
      expect(response2.status).not.toBe(200);
    });
  });

  describe('SQL Injection Tests', () => {
    test('should prevent SQL injection in user queries', async () => {
      const sqlPayloads = [
        "'; DROP TABLE users; --",
        "1' UNION SELECT * FROM users--",
        "admin'/**/OR/**/1=1--",
        "1'; INSERT INTO users VALUES('hacker','pass')--",
        "' OR 1=1#",
        "'; EXEC xp_cmdshell('dir')--"
      ];

      for (const payload of sqlPayloads) {
        const response = await request(baseURL)
          .get(`/api/assessments?userId=${encodeURIComponent(payload)}`);
        
        expect(response.status).not.toBe(500);
        expect(response.text).not.toMatch(/sql|database|syntax|error/i);
      }
    });
  });

  describe('Cross-Site Scripting (XSS) Tests', () => {
    test('should prevent reflected XSS', async () => {
      const xssPayloads = [
        '<script>alert("XSS")</script>',
        '<img src=x onerror=alert("XSS")>',
        'javascript:alert("XSS")',
        '<svg onload=alert("XSS")>',
        '"><script>alert("XSS")</script>',
        "'><script>alert('XSS')</script>",
        '<iframe src="javascript:alert(`XSS`)"></iframe>'
      ];

      for (const payload of xssPayloads) {
        const response = await request(baseURL)
          .post('/api/chat/message')
          .send({ message: payload });
        
        expect(response.text).not.toContain('<script>');
        expect(response.text).not.toContain('javascript:');
        expect(response.text).not.toContain('onerror=');
      }
    });

    test('should prevent stored XSS in user data', async () => {
      const xssPayload = '<script>document.cookie="stolen="+document.cookie</script>';
      
      const response = await request(baseURL)
        .post('/api/assessments')
        .send({
          type: 'phq-9',
          responses: [xssPayload, '2', '3'],
          totalScore: 5
        });
      
      expect(response.status).toBe(401); // Should require auth
    });
  });

  describe('Path Traversal Tests', () => {
    test('should prevent directory traversal attacks', async () => {
      const traversalPayloads = [
        '../../../etc/passwd',
        '..\\..\\..\\windows\\system32\\config\\sam',
        '/etc/shadow',
        '....//....//....//etc/passwd',
        '%2e%2e%2f%2e%2e%2f%2e%2e%2fetc%2fpasswd'
      ];

      for (const payload of traversalPayloads) {
        const response = await request(baseURL)
          .get(`/api/files/${encodeURIComponent(payload)}`);
        
        expect(response.status).toBe(404);
        expect(response.text).not.toMatch(/root:x:|admin:|password/);
      }
    });
  });

  describe('Command Injection Tests', () => {
    test('should prevent OS command injection', async () => {
      const commandPayloads = [
        '; ls -la',
        '| cat /etc/passwd',
        '&& whoami',
        '; rm -rf /',
        '`id`',
        '$(whoami)',
        '; ping google.com'
      ];

      for (const payload of commandPayloads) {
        const response = await request(baseURL)
          .post('/api/chat/message')
          .send({ message: payload });
        
        expect(response.text).not.toMatch(/uid=|gid=|root|bin|daemon/);
        expect(response.status).not.toBe(500);
      }
    });
  });

  describe('HTTP Header Injection Tests', () => {
    test('should prevent header injection attacks', async () => {
      const headerPayloads = [
        'test\r\nX-Injected: true',
        'test\nSet-Cookie: admin=true',
        'test%0d%0aX-Injected: true',
        'test\r\n\r\n<script>alert("XSS")</script>'
      ];

      for (const payload of headerPayloads) {
        const response = await request(baseURL)
          .get('/api/health')
          .set('X-Custom-Header', payload);
        
        expect(response.headers['x-injected']).toBeUndefined();
        expect(response.headers['set-cookie']).not.toContain('admin=true');
      }
    });
  });

  describe('Rate Limiting Tests', () => {
    test('should enforce rate limits on API endpoints', async () => {
      const requests = Array.from({ length: 20 }, () =>
        request(baseURL)
          .get('/api/health')
      );

      const responses = await Promise.all(requests);
      const rateLimited = responses.some(r => r.status === 429);
      
      expect(rateLimited).toBe(true);
    });

    test('should enforce stricter limits on auth endpoints', async () => {
      const authRequests = Array.from({ length: 10 }, () =>
        request(baseURL)
          .post('/api/login')
          .send({ username: 'test', password: 'wrong' })
      );

      const responses = await Promise.all(authRequests);
      const rateLimited = responses.some(r => r.status === 429);
      
      expect(rateLimited).toBe(true);
    });
  });

  describe('File Upload Security Tests', () => {
    test('should prevent malicious file uploads', async () => {
      const maliciousFiles = [
        { name: 'test.php', content: '<?php system($_GET["cmd"]); ?>' },
        { name: 'test.jsp', content: '<% Runtime.getRuntime().exec(request.getParameter("cmd")); %>' },
        { name: 'test.exe', content: 'MZ\x90\x00\x03\x00\x00\x00' },
        { name: '../../../evil.txt', content: 'path traversal' }
      ];

      for (const file of maliciousFiles) {
        const response = await request(baseURL)
          .post('/api/upload')
          .attach('file', Buffer.from(file.content), file.name);
        
        expect([400, 403, 415, 422]).toContain(response.status);
      }
    });
  });

  describe('Session Security Tests', () => {
    test('should have secure session configuration', async () => {
      const response = await request(baseURL)
        .get('/api/health');
      
      const cookies = response.headers['set-cookie'];
      if (cookies) {
        expect(cookies.some((cookie: string) => cookie.includes('HttpOnly'))).toBe(true);
        expect(cookies.some((cookie: string) => cookie.includes('Secure'))).toBe(true);
        expect(cookies.some((cookie: string) => cookie.includes('SameSite'))).toBe(true);
      }
    });
  });

  describe('Information Disclosure Tests', () => {
    test('should not expose sensitive information in errors', async () => {
      const response = await request(baseURL)
        .get('/api/nonexistent-endpoint');
      
      expect(response.text).not.toMatch(/stack trace|database|connection|password|secret|key/i);
      expect(response.text).not.toMatch(/node_modules|server\.js|\.env/i);
    });

    test('should not expose server information', async () => {
      const response = await request(baseURL)
        .get('/api/health');
      
      expect(response.headers['server']).toBeUndefined();
      expect(response.headers['x-powered-by']).toBeUndefined();
    });
  });

  describe('Business Logic Tests', () => {
    test('should prevent privilege escalation', async () => {
      const response = await request(baseURL)
        .get('/api/admin/users')
        .set('Authorization', 'Bearer fake-user-token');
      
      expect(response.status).toBe(401);
    });

    test('should validate assessment score manipulation', async () => {
      const response = await request(baseURL)
        .post('/api/assessments')
        .send({
          type: 'phq-9',
          responses: ['1', '1', '1'],
          totalScore: 999999 // Manipulated score
        });
      
      expect(response.status).toBe(401); // Should require auth first
    });
  });
});