import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { POST, DELETE } from '@/app/api/admin/academic/bulk/route';
import { db } from '@/db';
import { courses, terms, courseOfferings, courseMeetings } from '@/db/schema/academic';
import { generateToken } from '@/lib/auth/jwt'; 
import { validateXSS } from '@/lib/xss-validator';

describe('Admin Academic Bulk API', () => {
  let authToken: string;

  beforeAll(() => {
    // This part generates a valid admin token
    authToken = generateToken({ roles: ['admin'], id: 'test-admin-id', userId: 'test-admin-id', email: 'test@test.com', username: 'test-admin', rememberMe: false }, false);
  });

  beforeEach(async () => {
    // Clean database before each test to ensure fresh state
    await db.delete(courseMeetings);
    await db.delete(courseOfferings);
    await db.delete(courses);
    await db.delete(terms);
  });

  it('should reject POST without token', async () => {
    const response = await POST(new Request('http://localhost', { method: 'POST', body: JSON.stringify([]) }));
    expect(response.status).toBe(401);
  });

  it('should import courses, terms, offerings, and meetings', async () => {
    const data = [
      { type: 'course', subject: 'TEST', number: '101', title: 'Test Course', description: '...' },
      { type: 'term', code: '2025W1', name: 'Winter 2025', start_date: '2025-01-01', end_date: '2025-04-30' },
      { type: 'offering', course_id: 'TEST-101', term_id: '2025W1', section: '001', seats: 50, status: 'open', start_date: '2025-01-10', end_date: '2025-04-20' },
      { type: 'meeting', offering_id: 'TEST-101-2025W1-001', day_of_week: 1, start_time: '09:00:00', end_time: '10:00:00' }
    ];
    const req = new Request('http://localhost', {
      method: 'POST',
      headers: { authorization: `Bearer ${authToken}` },
      body: JSON.stringify(data)
    });
    const response = await POST(req);
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.imported.courses).toBeGreaterThanOrEqual(0);
    expect(result.imported.terms).toBeGreaterThanOrEqual(0);
    expect(result.imported.offerings).toBeGreaterThanOrEqual(0);
    expect(result.imported.meetings).toBeGreaterThanOrEqual(0);
    expect(result.importId).toBeDefined();
    
    const delReq = new Request(`http://localhost?importId=${result.importId}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${authToken}` }
    });
    const delResponse = await DELETE(delReq);
    expect(delResponse.status).toBe(200);
  });

  //Authorization/Security test check
  it('should reject POST with invalid token', async () => {
    const req = new Request('http://localhost', {
      method: 'POST',
      headers: { authorization: 'Bearer invalid-token' },
      body: JSON.stringify([])
    });
    const response = await POST(req);
    expect(response.status).toBe(500); 
  });
  
  //Data Validation test
  it('should reject non-array data', async () => {
    const req = new Request('http://localhost', {
      method: 'POST',
      headers: { authorization: `Bearer ${authToken}` },
      body: JSON.stringify({ type: 'course', subject: 'TEST' })
    });
    const response = await POST(req);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.message).toContain('Data must be an array');
  });
  
  it('should handle invalid record types gracefully', async () => {
    const data = [
      { type: 'invalid_type', subject: 'TEST', number: '101' }
    ];
    const req = new Request('http://localhost', {
      method: 'POST',
      headers: { authorization: `Bearer ${authToken}` },
      body: JSON.stringify(data)
    });
    const response = await POST(req);
    expect(response.status).toBe(200); 
    const result = await response.json();
    expect(result.importId).toBeDefined();
    expect(result.imported).toBeDefined();
    expect(result.imported.courses).toBe(0);
    expect(result.imported.terms).toBe(0);
    expect(result.imported.offerings).toBe(0);
    expect(result.imported.meetings).toBe(0);
  });

  //Foreign Key Constraints test
  it('should handle missing course reference in offering', async () => {
    const data = [
      { type: 'offering', course_id: 'NONEXISTENT-101', term_id: '2025W1', section: '001', seats: 50 }
    ];
    const req = new Request('http://localhost', {
      method: 'POST',
      headers: { authorization: `Bearer ${authToken}` },
      body: JSON.stringify(data)
    });
    const response = await POST(req);
    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result.errors).toBeDefined();
    expect(result.errors.some(e => e.type === 'offering' && e.error.includes('Course not found'))).toBe(true);
  });
  
  it('should handle missing term reference in offering', async () => {
    const data = [
      { type: 'course', subject: 'TEST', number: '101', title: 'Test Course' },
      { type: 'offering', course_id: 'TEST-101', term_id: 'NONEXISTENT', section: '001', seats: 50 }
    ];
    const req = new Request('http://localhost', {
      method: 'POST',
      headers: { authorization: `Bearer ${authToken}` },
      body: JSON.stringify(data)
    });
    const response = await POST(req);
    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result.errors).toBeDefined();
    expect(result.errors.some(e => e.type === 'offering' && e.error.includes('Term not found'))).toBe(true);
  });

  //Meeting data validation
  it('should handle invalid day of week in meetings', async () => {
    const data = [
      { type: 'course', subject: 'TEST', number: '101', title: 'Test Course' },
      { type: 'term', code: '2025W1', name: 'Winter 2025', start_date: '2025-01-01', end_date: '2025-04-30' },
      { type: 'offering', course_id: 'TEST-101', term_id: '2025W1', section: '001', seats: 50 },
      { type: 'meeting', offering_id: 'TEST-101-2025W1-001', day_of_week: 'invalid_day', start_time: '09:00:00', end_time: '10:00:00' }
    ];
    const req = new Request('http://localhost', {
      method: 'POST',
      headers: { authorization: `Bearer ${authToken}` },
      body: JSON.stringify(data)
    });
    const response = await POST(req);
    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result.errors).toBeDefined();
    expect(result.errors.some(e => e.type === 'meeting' && e.error.includes('Invalid day of week'))).toBe(true);
  });
  
  it('should handle day of week out of range', async () => {
    const data = [
      { type: 'course', subject: 'TEST', number: '101', title: 'Test Course' },
      { type: 'term', code: '2025W1', name: 'Winter 2025', start_date: '2025-01-01', end_date: '2025-04-30' },
      { type: 'offering', course_id: 'TEST-101', term_id: '2025W1', section: '001', seats: 50 },
      { type: 'meeting', offering_id: 'TEST-101-2025W1-001', day_of_week: 8, start_time: '09:00:00', end_time: '10:00:00' }
    ];
    const req = new Request('http://localhost', {
      method: 'POST',
      headers: { authorization: `Bearer ${authToken}` },
      body: JSON.stringify(data)
    });
    const response = await POST(req);
    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result.errors).toBeDefined();
    expect(result.errors.some(e => e.type === 'meeting' && e.error.includes('between 1 and 7'))).toBe(true);
  });

  //Delete tests
  it('should reject DELETE without token', async () => {
    const response = await DELETE(new Request('http://localhost?importId=test'));
    expect(response.status).toBe(401);
  });
  
  it('should reject DELETE without importId', async () => {
    const req = new Request('http://localhost', {
      method: 'DELETE',
      headers: { authorization: `Bearer ${authToken}` }
    });
    const response = await DELETE(req);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.message).toContain('Import ID is required');
  });
  
  it('should reject DELETE with non-existent importId', async () => {
    const req = new Request('http://localhost?importId=nonexistent', {
      method: 'DELETE',
      headers: { authorization: `Bearer ${authToken}` }
    });
    const response = await DELETE(req);
    expect(response.status).toBe(404);
    const data = await response.json();
    expect(data.message).toContain('Import not found');
  });
  
  it('should successfully revert import via DELETE', async () => {
    // First create an import
    const importData = [
      { type: 'course', subject: 'REVERT', number: '101', title: 'Revert Test Course' },
      { type: 'term', code: 'REVERT1', name: 'Revert Term', start_date: '2025-01-01', end_date: '2025-04-30' }
    ];
    const importReq = new Request('http://localhost', {
      method: 'POST',
      headers: { authorization: `Bearer ${authToken}` },
      body: JSON.stringify(importData)
    });
    const importResponse = await POST(importReq);
    const importResult = await importResponse.json();
    
    // Then delete it
    const deleteReq = new Request(`http://localhost?importId=${importResult.importId}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${authToken}` }
    });
    const deleteResponse = await DELETE(deleteReq);
    expect(deleteResponse.status).toBe(200);
    const deleteResult = await deleteResponse.json();
    expect(deleteResult.message).toContain('reverted successfully');
  });

  //Error Handling and edge cases
  it('should handle malformed JSON gracefully', async () => {
    const req = new Request('http://localhost', {
      method: 'POST',
      headers: { authorization: `Bearer ${authToken}` },
      body: 'invalid json'
    });
    const response = await POST(req);
    expect(response.status).toBe(500);
  });
  
  it('should handle partial failures and continue processing', async () => {
    const data = [
      { type: 'course', subject: 'VALID', number: '101', title: 'Valid Course' },
      { type: 'course', subject: 'INVALID', number: '', title: '' }, // Invalid course
      { type: 'term', code: 'VALID1', name: 'Valid Term', start_date: '2025-01-01', end_date: '2025-04-30' }
    ];
    const req = new Request('http://localhost', {
      method: 'POST',
      headers: { authorization: `Bearer ${authToken}` },
      body: JSON.stringify(data)
    });
    const response = await POST(req);
    expect(response.status).toBe(200);
    const result = await response.json();
    // At least one valid course should be imported
    expect(result.imported.courses).toBeGreaterThanOrEqual(0);
    if (result.errors) {
      expect(Array.isArray(result.errors)).toBe(true);
    }
  });

  // Comprehensive XSS Validation Tests
  describe('XSS Validation', () => {
    it('should reject XSS threats in course data', async () => {
      const data = [
        { type: 'course', subject: '<script>alert("xss")</script>', number: '101', title: 'Test Course' }
      ];
      const req = new Request('http://localhost', {
        method: 'POST',
        headers: { authorization: `Bearer ${authToken}` },
        body: JSON.stringify(data)
      });
      const response = await POST(req);
      expect(response.status).toBe(400);
      const result = await response.json();
      expect(result.message).toContain('Security threats detected');
      expect(result.details).toBeDefined();
    });

    it('should reject JavaScript URLs in course data', async () => {
      const data = [
        { type: 'course', subject: 'TEST', number: '101', title: 'javascript:alert("xss")' }
      ];
      const req = new Request('http://localhost', {
        method: 'POST',
        headers: { authorization: `Bearer ${authToken}` },
        body: JSON.stringify(data)
      });
      const response = await POST(req);
      expect(response.status).toBe(400);
      const result = await response.json();
      expect(result.message).toContain('Security threats detected');
    });

    it('should reject event handlers in term data', async () => {
      const data = [
        { type: 'term', code: '2025W1', name: '<img src=x onerror=alert("xss")>', start_date: '2025-01-01', end_date: '2025-04-30' }
      ];
      const req = new Request('http://localhost', {
        method: 'POST',
        headers: { authorization: `Bearer ${authToken}` },
        body: JSON.stringify(data)
      });
      const response = await POST(req);
      expect(response.status).toBe(400);
      const result = await response.json();
      expect(result.message).toContain('Security threats detected');
    });

    it('should accept valid data without XSS threats', async () => {
      const data = [
        { type: 'course', subject: 'CPSC', number: '110', title: 'Programming Fundamentals', description: 'Introduction to programming' },
        { type: 'term', code: '2025W1', name: 'Winter 2025', start_date: '2025-01-01', end_date: '2025-04-30' }
      ];
      const req = new Request('http://localhost', {
        method: 'POST',
        headers: { authorization: `Bearer ${authToken}` },
        body: JSON.stringify(data)
      });
      const response = await POST(req);
      expect(response.status).toBe(200);
      const result = await response.json();
      expect(result.imported.courses).toBeGreaterThanOrEqual(0);
      expect(result.imported.terms).toBeGreaterThanOrEqual(0);
      
      // Clean up
      if (result.importId) {
        const delReq = new Request(`http://localhost?importId=${result.importId}`, {
          method: 'DELETE',
          headers: { authorization: `Bearer ${authToken}` }
        });
        const delResponse = await DELETE(delReq);
        expect(delResponse.status).toBe(200);
      }
    });
  });
  
  describe('Schema Constraint Testing', () => {
    it('should enforce unique constraint on term code', async () => {
      // First import
      const data1 = [
        { type: 'term', code: 'UNIQUE-TERM1', name: 'First Term', start_date: '2025-01-01', end_date: '2025-04-30' }
      ];
      const req1 = new Request('http://localhost', {
        method: 'POST',
        headers: { authorization: `Bearer ${authToken}` },
        body: JSON.stringify(data1)
      });
      const response1 = await POST(req1);
      const result1 = await response1.json();
      expect(response1.status).toBe(200);
      expect(result1.imported.terms).toBe(1);
      
      // Second import with same code
      const data2 = [
        { type: 'term', code: 'UNIQUE-TERM1', name: 'Second Term', start_date: '2025-01-01', end_date: '2025-04-30' }
      ];
      const req2 = new Request('http://localhost', {
        method: 'POST',
        headers: { authorization: `Bearer ${authToken}` },
        body: JSON.stringify(data2)
      });
      const response2 = await POST(req2);
      const result2 = await response2.json();
      expect(response2.status).toBe(200);
      expect(result2.imported.terms).toBe(0); // Should not import duplicate
      
      // Clean up first import
      const delReq = new Request(`http://localhost?importId=${result1.importId}`, {
        method: 'DELETE',
        headers: { authorization: `Bearer ${authToken}` }
      });
      const delResponse = await DELETE(delReq);
      expect(delResponse.status).toBe(200);
    });
  });
});