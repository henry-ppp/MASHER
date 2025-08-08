import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('../../../../lib/audit', () => ({
  logAuditEvent: vi.fn(),
}));

describe('Audit Create API Integration Tests', () => {
  const mockUser = {
    id: 'test-user-id',
    ubcEmail: 'test.audit@ubc.ca',
    username: 'testaudituser',
    legalFirst: 'Test',
    legalLast: 'Audit',
    passwordHash: 'hashedpassword123',
    isVerified: true
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/audit/create', () => {
    it('should create an audit log successfully with valid data', async () => {
      const { logAuditEvent } = await import('../../../../lib/audit');
      (logAuditEvent as any).mockResolvedValue(undefined);
      const { POST } = await import('../../../../app/api/audit/create/route');
      const auditData = {
        actor: mockUser.ubcEmail,
        role: 'admin',
        action: 'create_course',
        target: 'course:CS101',
        details: 'Created new computer science course'
      };
      const request = new NextRequest('http://localhost/api/audit/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(auditData),
      });
      const response = await POST(request);
      const data = await response.json();
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(logAuditEvent).toHaveBeenCalledWith({
        actor: mockUser.ubcEmail,
        role: 'admin',
        action: 'create_course',
        target: 'course:CS101',
        details: 'Created new computer science course'
      });
    });
    it('should create an audit log with minimal required fields', async () => {
      const { logAuditEvent } = await import('../../../../lib/audit');
      (logAuditEvent as any).mockResolvedValue(undefined);
      const { POST } = await import('../../../../app/api/audit/create/route');
      const auditData = {
        actor: 'minimal.test@ubc.ca',
        role: 'instructor',
        action: 'view_dashboard',
        target: 'dashboard'
      };
      const request = new NextRequest('http://localhost/api/audit/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(auditData),
      });
      const response = await POST(request);
      const data = await response.json();
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(logAuditEvent).toHaveBeenCalledWith({
        actor: 'minimal.test@ubc.ca',
        role: 'instructor',
        action: 'view_dashboard',
        target: 'dashboard',
        details: ''
      });
    });
    it('should return 400 error when actor is missing', async () => {
      const { POST } = await import('../../../../app/api/audit/create/route');
      const auditData = {
        role: 'admin',
        action: 'create_course',
        target: 'course:CS101',
        details: 'Missing actor field'
      };
      const request = new NextRequest('http://localhost/api/audit/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(auditData),
      });
      const response = await POST(request);
      const data = await response.json();
      expect(response.status).toBe(400);
      expect(data.error).toContain('Missing required fields');
      expect(data.error).toContain('actor');
    });
    it('should return 400 error when role is missing', async () => {
      const { POST } = await import('../../../../app/api/audit/create/route');
      const auditData = {
        actor: mockUser.ubcEmail,
        action: 'create_course',
        target: 'course:CS101',
        details: 'Missing role field'
      };
      const request = new NextRequest('http://localhost/api/audit/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(auditData),
      });
      const response = await POST(request);
      const data = await response.json();
      expect(response.status).toBe(400);
      expect(data.error).toContain('Missing required fields');
      expect(data.error).toContain('role');
    });
    it('should return 400 error when action is missing', async () => {
      const { POST } = await import('../../../../app/api/audit/create/route');
      const auditData = {
        actor: mockUser.ubcEmail,
        role: 'admin',
        target: 'course:CS101',
        details: 'Missing action field'
      };
      const request = new NextRequest('http://localhost/api/audit/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(auditData),
      });
      const response = await POST(request);
      const data = await response.json();
      expect(response.status).toBe(400);
      expect(data.error).toContain('Missing required fields');
      expect(data.error).toContain('action');
    });
    it('should return 400 error when target is missing', async () => {
      const { POST } = await import('../../../../app/api/audit/create/route');
      const auditData = {
        actor: mockUser.ubcEmail,
        role: 'admin',
        action: 'create_course',
        details: 'Missing target field'
      };
      const request = new NextRequest('http://localhost/api/audit/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(auditData),
      });
      const response = await POST(request);
      const data = await response.json();
      expect(response.status).toBe(400);
      expect(data.error).toContain('Missing required fields');
      expect(data.error).toContain('target');
    });
    it('should return 400 error when multiple required fields are missing', async () => {
      const { POST } = await import('../../../../app/api/audit/create/route');
      const auditData = {
        actor: mockUser.ubcEmail,
        details: 'Missing multiple required fields'
      };
      const request = new NextRequest('http://localhost/api/audit/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(auditData),
      });
      const response = await POST(request);
      const data = await response.json();
      expect(response.status).toBe(400);
      expect(data.error).toContain('Missing required fields');
      expect(data.error).toContain('role');
      expect(data.error).toContain('action');
      expect(data.error).toContain('target');
    });
    it('should handle empty string values for required fields', async () => {
      const { POST } = await import('../../../../app/api/audit/create/route');
      const auditData = {
        actor: '',
        role: '',
        action: '',
        target: '',
        details: 'Empty string values'
      };
      const request = new NextRequest('http://localhost/api/audit/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(auditData),
      });
      const response = await POST(request);
      const data = await response.json();
      expect(response.status).toBe(400);
      expect(data.error).toContain('Missing required fields');
    });
    it('should handle malformed JSON request', async () => {
      const { POST } = await import('../../../../app/api/audit/create/route');
      const request = new NextRequest('http://localhost/api/audit/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: 'invalid json {',
      });
      const response = await POST(request);
      const data = await response.json();
      expect(response.status).toBe(500);
      expect(data.error).toBe('Failed to create audit log');
    });
    it('should handle different user roles and actions', async () => {
      const { logAuditEvent } = await import('../../../../lib/audit');
      (logAuditEvent as any).mockResolvedValue(undefined);
      const { POST } = await import('../../../../app/api/audit/create/route');
      const testCases = [
        {
          actor: 'ta.scheduler@ubc.ca',
          role: 'ta_scheduler',
          action: 'assign_ta',
          target: 'assignment:TA001',
          details: 'Assigned TA to course'
        },
        {
          actor: 'instructor.math@ubc.ca',
          role: 'instructor',
          action: 'submit_request',
          target: 'request:REQ001',
          details: 'Submitted TA request for MATH 101'
        },
        {
          actor: 'student.applicant@ubc.ca',
          role: 'student',
          action: 'apply_position',
          target: 'application:APP001',
          details: 'Applied for TA position'
        }
      ];
      for (const testCase of testCases) {
        const request = new NextRequest('http://localhost/api/audit/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(testCase),
        });
        const response = await POST(request);
        const data = await response.json();
        expect(response.status).toBe(200);
        expect(data.success).toBe(true);
      }
      expect(logAuditEvent).toHaveBeenCalledTimes(3);
    });
    it('should handle object details field', async () => {
      const { logAuditEvent } = await import('../../../../lib/audit');
      (logAuditEvent as any).mockResolvedValue(undefined);
      const { POST } = await import('../../../../app/api/audit/create/route');
      const auditData = {
        actor: mockUser.ubcEmail,
        role: 'admin',
        action: 'bulk_import',
        target: 'users:batch_001',
        details: {
          count: 50,
          source: 'csv_upload',
          timestamp: new Date().toISOString()
        }
      };
      const request = new NextRequest('http://localhost/api/audit/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(auditData),
      });
      const response = await POST(request);
      const data = await response.json();
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(logAuditEvent).toHaveBeenCalledWith({
        actor: mockUser.ubcEmail,
        role: 'admin',
        action: 'bulk_import',
        target: 'users:batch_001',
        details: auditData.details
      });
    });
  });
});
