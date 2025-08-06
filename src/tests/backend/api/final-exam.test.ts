import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';

// Helper functions for creating mock query chains
const createComplexQueryChainWithLimit = (result: any[]) => ({
  from: vi.fn().mockReturnValue({
    innerJoin: vi.fn().mockReturnValue({
      innerJoin: vi.fn().mockReturnValue({
        innerJoin: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue(result)
          })
        })
      })
    })
  })
});

const createComplexQueryChain = (result: any[]) => ({
  from: vi.fn().mockReturnValue({
    innerJoin: vi.fn().mockReturnValue({
      innerJoin: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue(result)
      })
    })
  })
});

const createSimpleQueryChain = (result: any[]) => ({
  from: vi.fn().mockReturnValue({
    where: vi.fn().mockReturnValue({
      limit: vi.fn().mockResolvedValue(result)
    })
  })
});

const createSimpleQueryChainWithJoin = (result: any[]) => ({
  from: vi.fn().mockReturnValue({
    innerJoin: vi.fn().mockReturnValue({
      where: vi.fn().mockReturnValue({
        limit: vi.fn().mockResolvedValue(result)
      })
    })
  })
});

// Helper for delete chain (where -> returning)
const createDeleteChain = (result: any[]) => ({
  where: vi.fn().mockReturnValue({
    returning: vi.fn().mockResolvedValue(result)
  })
});

// Helper for insert chain (values -> returning)
const createInsertChain = (result: any[]) => ({
  values: vi.fn().mockReturnValue({
    returning: vi.fn().mockResolvedValue(result)
  })
});

// Simple where chain without limit or joins
const createWhereChain = (result: any[]) => ({
  from: vi.fn().mockReturnValue({
    where: vi.fn().mockResolvedValue(result)
  })
});

// Chain with single join and where (no limit)
const createJoinWhereChain = (result: any[]) => ({
  from: vi.fn().mockReturnValue({
    innerJoin: vi.fn().mockReturnValue({
      where: vi.fn().mockResolvedValue(result)
    })
  })
});

// GroupBy chain helper
const createGroupByChain = (result: any[]) => ({
  from: vi.fn().mockReturnValue({
    innerJoin: vi.fn().mockReturnValue({
      where: vi.fn().mockReturnValue({
        groupBy: vi.fn().mockResolvedValue(result)
      })
    })
  })
});

// Mock the database with comprehensive operations
const mockDb = {
  insert: vi.fn(),
  select: vi.fn(),
  from: vi.fn(),
  where: vi.fn(),
  eq: vi.fn(),
  and: vi.fn(),
  innerJoin: vi.fn(),
  limit: vi.fn(),
  delete: vi.fn(),
  update: vi.fn(),
  query: {
    terms: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
    finalExamUnavailability: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
    finalExamSchedules: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
    finalExamAssignments: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
  },
};

vi.mock('@/db/index', () => ({
  db: mockDb,
}));

// Mock auth
vi.mock('@/lib/auth/jwt', () => ({
  verifyToken: vi.fn(),
}));

describe('Final Exam API Endpoints', () => {
  const mockStudent = {
    id: 'student-123',
    email: 'student@ubc.ca',
    roles: ['grad_student']
  };

  const mockScheduler = {
    id: 'scheduler-123',
    email: 'scheduler@ubc.ca',
    roles: ['ta_scheduler']
  };

  const mockTerm = {
    id: 'term-123',
    name: '2026 Winter Term 1',
    code: '2026W1',
    startDate: new Date('2026-01-06'),
    endDate: new Date('2026-04-25'),
    examPeriodStart: new Date('2026-04-08'),
    examPeriodEnd: new Date('2026-04-22')
  };

  const mockTAApplication = {
    id: 'app-123',
    status: 'pending',
    applicantId: 'student-123'
  };

  const mockTAAllocation = {
    id: 'alloc-123',
    status: 'accepted',
    applicationId: 'app-123',
    requestId: 'req-123'
  };

  const mockUnavailabilitySlots = [
    {
      start: '2026-04-10T08:00:00.000Z',
      end: '2026-04-10T12:00:00.000Z',
      reason: 'Class conflict'
    },
    {
      start: '2026-04-12T14:00:00.000Z',
      end: '2026-04-12T18:00:00.000Z',
      reason: 'Doctor appointment'
    }
  ];

  const mockExamSchedule = {
    id: 'schedule-123',
    termId: 'term-123',
    offeringId: 'offering-123',
    start: new Date('2026-04-11T09:00:00.000Z'),
    end: new Date('2026-04-11T11:30:00.000Z'),
    location: 'BUCH A101',
    notes: 'Final exam for CPSC 110'
  };

  const mockAssignment = {
    id: 'assignment-123',
    scheduleId: 'schedule-123',
    taId: 'student-123',
    taAllocationId: 'alloc-123',
    status: 'assigned',
    assignedAt: new Date(),
    confirmedAt: null
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/final-exam/check-eligibility', () => {
    it('should return eligible for valid student with pending application and accepted allocation', async () => {
      const { GET } = await import('@/app/api/final-exam/check-eligibility/route');
      const { db } = await import('@/db/index');

      // Mock the term query
      vi.mocked(db.query.terms.findFirst).mockResolvedValue(mockTerm);
      
      // Mock the first query (TA application check) - returns pending application
      const taApplicationResult = [{
        applicationId: 'app-123',
        applicationStatus: 'pending',
        applicantId: 'student-123'
      }];
      
      // Mock the second query (TA allocations check) - returns accepted allocation
      const taAllocationResult = [{
        allocationId: 'alloc-123',
        allocationStatus: 'accepted',
        requestId: 'req-123',
        offeringId: 'offering-123'
      }];
      
      // Mock the unavailability check
      vi.mocked(db.query.finalExamUnavailability.findFirst).mockResolvedValue(null);
      
      // Set up the select mocks to return different chains for different calls
      vi.mocked(db.select)
        .mockReturnValueOnce(createComplexQueryChainWithLimit(taApplicationResult))
        .mockReturnValueOnce(createComplexQueryChain(taAllocationResult));

      const request = new Request('http://localhost/api/final-exam/check-eligibility?userId=student-123&termId=term-123');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.eligible).toBe(true);
      expect(data.term).toEqual({
        id: mockTerm.id,
        name: mockTerm.name,
        code: mockTerm.code,
        startDate: mockTerm.startDate.toISOString(),
        endDate: mockTerm.endDate.toISOString()
      });
    });

    it('should return not eligible for student without pending application', async () => {
      const { GET } = await import('@/app/api/final-exam/check-eligibility/route');
      const { db } = await import('@/db/index');

      vi.mocked(db.query.terms.findFirst).mockResolvedValue(mockTerm);
      
      // Mock empty result for TA application check
      vi.mocked(mockDb.select).mockReturnValue(createComplexQueryChainWithLimit([]));

      const request = new Request('http://localhost/api/final-exam/check-eligibility?userId=student-123&termId=term-123');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.eligible).toBe(false);
      expect(data.reason).toBe('No pending TA application found for this term');
    });

    it('should return not eligible for student without accepted allocations', async () => {
      const { GET } = await import('@/app/api/final-exam/check-eligibility/route');
      const { db } = await import('@/db/index');

      vi.mocked(db.query.terms.findFirst).mockResolvedValue(mockTerm);
      
      // Mock the first query (TA application check) - returns a pending application
      const taApplicationResult = [{
        applicationId: 'app-123',
        applicationStatus: 'pending',
        applicantId: 'student-123'
      }];
      
      // Mock the second query (TA allocations check) - returns empty
      const taAllocationResult = [];
      
      // Set up the select mocks to return different chains for different calls
      vi.mocked(mockDb.select)
        .mockReturnValueOnce(createComplexQueryChainWithLimit(taApplicationResult)) // First call for TA application
        .mockReturnValueOnce(createComplexQueryChain(taAllocationResult)); // Second call for TA allocation

      const request = new Request('http://localhost/api/final-exam/check-eligibility?userId=student-123&termId=term-123');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.eligible).toBe(false);
      expect(data.reason).toBe('No accepted TA allocations found for this term');
    });

    it('should return 400 for missing parameters', async () => {
      const { GET } = await import('@/app/api/final-exam/check-eligibility/route');

      const request = new Request('http://localhost/api/final-exam/check-eligibility');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('userId and termId are required');
    });

    it('should return 404 for non-existent term', async () => {
      const { GET } = await import('@/app/api/final-exam/check-eligibility/route');
      const { db } = await import('@/db/index');

      vi.mocked(db.query.terms.findFirst).mockResolvedValue(null);

      const request = new Request('http://localhost/api/final-exam/check-eligibility?userId=student-123&termId=invalid-term');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Term not found');
    });
  });

  describe('POST /api/final-exam/save-availability', () => {
    it('should successfully save unavailability slots', async () => {
      const { POST } = await import('@/app/api/final-exam/save-availability/route');
      const { verifyToken } = await import('@/lib/auth/jwt');
      const { db } = await import('@/db/index');

      // Mock authentication
      vi.mocked(verifyToken).mockReturnValue({
        id: 'student-123',
        roles: ['grad_student']
      });

      // Mock the first query (TA application check) - simple select with where
      const taApplicationResult = [{
        id: 'app-123',
        applicantId: 'student-123',
        status: 'pending'
      }];

      // Mock the second query (TA allocation check) - select with innerJoin
      const taAllocationResult = [{
        id: 'alloc-123',
        applicationId: 'app-123',
        requestId: 'req-123'
      }];

      // Set up the mocks
      vi.mocked(mockDb.select)
        .mockReturnValueOnce(createSimpleQueryChain(taApplicationResult)) // First call for TA application
        .mockReturnValueOnce(createSimpleQueryChainWithJoin(taAllocationResult)); // Second call for TA allocation
      
      vi.mocked(mockDb.delete).mockReturnValue(createDeleteChain([]));
      vi.mocked(mockDb.insert).mockReturnValue(createInsertChain([{ id: 'new-id' }]));

      const request = new Request('http://localhost/api/final-exam/save-availability', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token'
        },
        body: JSON.stringify({
          termId: 'term-123',
          unavailableSlots: [
            {
              start: '2024-04-15 09:00:00',
              end: '2024-04-15 12:00:00',
              reason: 'Doctor appointment'
            }
          ]
        })
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.message).toContain('Final exam availability saved successfully');
    });

    it('should return 400 for missing required fields', async () => {
      const { POST } = await import('@/app/api/final-exam/save-availability/route');
      const { verifyToken } = await import('@/lib/auth/jwt');

      // Mock authentication
      vi.mocked(verifyToken).mockReturnValue({
        id: 'student-123',
        roles: ['grad_student']
      });

      const request = new Request('http://localhost/api/final-exam/save-availability', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token'
        },
        body: JSON.stringify({
          // Missing termId and unavailableSlots
        })
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid request. termId and unavailableSlots array required.');
    });

    it('should return 400 when no accepted allocation found', async () => {
      const { POST } = await import('@/app/api/final-exam/save-availability/route');
      const { verifyToken } = await import('@/lib/auth/jwt');
      const { db } = await import('@/db/index');

      // Mock authentication
      vi.mocked(verifyToken).mockReturnValue({
        id: 'student-123',
        roles: ['grad_student']
      });

      // Mock the first query (TA application check) - returns a pending application
      const mockLimit1 = vi.fn().mockResolvedValue([{
        id: 'app-123',
        applicantId: 'student-123',
        status: 'pending'
      }]);
      
      const mockWhere1 = vi.fn().mockReturnValue({
        limit: mockLimit1
      });
      
      const mockFrom1 = vi.fn().mockReturnValue({
        where: mockWhere1
      });

      // Mock the second query (TA allocation check) - returns empty
      const mockLimit2 = vi.fn().mockResolvedValue([]);
      const mockWhere2 = vi.fn().mockReturnValue({
        limit: mockLimit2
      });
      
      const mockInnerJoin = vi.fn().mockReturnValue({
        where: mockWhere2
      });
      
      const mockFrom2 = vi.fn().mockReturnValue({
        innerJoin: mockInnerJoin
      });

      // Set up the mocks
      vi.mocked(mockDb.select)
        .mockReturnValueOnce({ from: mockFrom1 }) // First call for TA application
        .mockReturnValueOnce({ from: mockFrom2 }); // Second call for TA allocation

      const request = new Request('http://localhost/api/final-exam/save-availability', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token'
        },
        body: JSON.stringify({
          termId: 'term-123',
          unavailableSlots: [
            {
              start: '2024-04-15 09:00:00',
              end: '2024-04-15 12:00:00',
              reason: 'Doctor appointment'
            }
          ]
        })
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('No accepted TA allocation found. You must have an accepted allocation to submit availability.');
    });
  });

  describe('GET /api/final-exam/assignments', () => {
    it('should return assignments for scheduler', async () => {
      const { GET } = await import('@/app/api/final-exam/assignments/route');
      const { verifyToken } = await import('@/lib/auth/jwt');

      vi.mocked(verifyToken).mockReturnValue(mockScheduler);

      vi.mocked(mockDb.select).mockReturnValue({
        from: vi.fn().mockReturnValue({
          innerJoin: vi.fn().mockReturnValue({
            innerJoin: vi.fn().mockReturnValue({
              innerJoin: vi.fn().mockReturnValue({
                innerJoin: vi.fn().mockReturnValue({
                  where: vi.fn().mockResolvedValue([mockAssignment])
                })
              })
            })
          })
        })
      } as any);

      const request = new Request('http://localhost/api/final-exam/assignments?termId=term-123', {
        headers: { 'Authorization': 'Bearer valid-token' }
      });

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.assignments).toHaveLength(1);
      expect(data.assignments[0].id).toBe('assignment-123');
    });

    it('should return assignments for student (own assignments only)', async () => {
      const { GET } = await import('@/app/api/final-exam/assignments/route');
      const { verifyToken } = await import('@/lib/auth/jwt');

      vi.mocked(verifyToken).mockReturnValue(mockStudent);

      vi.mocked(mockDb.select).mockReturnValue({
        from: vi.fn().mockReturnValue({
          innerJoin: vi.fn().mockReturnValue({
            innerJoin: vi.fn().mockReturnValue({
              innerJoin: vi.fn().mockReturnValue({
                innerJoin: vi.fn().mockReturnValue({
                  where: vi.fn().mockResolvedValue([mockAssignment])
                })
              })
            })
          })
        })
      } as any);

      const request = new Request('http://localhost/api/final-exam/assignments?userId=student-123', {
        headers: { 'Authorization': 'Bearer valid-token' }
      });

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.assignments).toHaveLength(1);
    });

    it('should return 403 for unauthorized access', async () => {
      const { GET } = await import('@/app/api/final-exam/assignments/route');
      const { verifyToken } = await import('@/lib/auth/jwt');

      vi.mocked(verifyToken).mockReturnValue({
        id: 'user-123',
        roles: ['instructor'] // Not allowed role
      });

      const request = new Request('http://localhost/api/final-exam/assignments', {
        headers: { 'Authorization': 'Bearer valid-token' }
      });

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(403);
      expect(data.error).toBe('Access denied. Student, TA, or Scheduler role required.');
    });

    it('should return 403 when student tries to access other user assignments', async () => {
      const { GET } = await import('@/app/api/final-exam/assignments/route');
      const { verifyToken } = await import('@/lib/auth/jwt');

      vi.mocked(verifyToken).mockReturnValue(mockStudent);

      const request = new Request('http://localhost/api/final-exam/assignments?userId=other-student-123', {
        headers: { 'Authorization': 'Bearer valid-token' }
      });

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(403);
      expect(data.error).toBe('Access denied. You can only view your own assignments.');
    });
  });

  describe('GET /api/final-exam/available-tas', () => {
    it('should return available TAs for exam schedule', async () => {
      const { GET } = await import('@/app/api/final-exam/available-tas/route');
      const { verifyToken } = await import('@/lib/auth/jwt');

      vi.mocked(verifyToken).mockReturnValue(mockScheduler);

      // Mock exam schedule
      vi.mocked(mockDb.select).mockReturnValueOnce(createSimpleQueryChain([mockExamSchedule]));

      // Mock TAs with unavailability
      vi.mocked(mockDb.select).mockReturnValueOnce(createGroupByChain([
        {
          taId: 'student-123',
          taName: 'John Doe',
          taEmail: 'john@ubc.ca',
          allocationId: 'alloc-123',
          applicationId: 'app-123'
        }
      ]));

      // Mock unavailability data
      vi.mocked(mockDb.select).mockReturnValueOnce(createWhereChain([
        {
          userId: 'student-123',
          start: new Date('2026-04-10T08:00:00.000Z'),
          end: new Date('2026-04-10T12:00:00.000Z')
        }
      ]));

      // Mock existing assignments (none)
      vi.mocked(mockDb.select).mockReturnValueOnce(createJoinWhereChain([]));

      const request = new Request('http://localhost/api/final-exam/available-tas?scheduleId=schedule-123', {
        headers: { 'Authorization': 'Bearer valid-token' }
      });

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.availableTAs).toBeDefined();
      expect(data.unavailableTAs).toBeDefined();
      expect(data.assignedTAs).toBeDefined();
    });

    it('should return 400 for missing schedule ID', async () => {
      const { GET } = await import('@/app/api/final-exam/available-tas/route');
      const { verifyToken } = await import('@/lib/auth/jwt');

      vi.mocked(verifyToken).mockReturnValue(mockScheduler);

      const request = new Request('http://localhost/api/final-exam/available-tas', {
        headers: { 'Authorization': 'Bearer valid-token' }
      });

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Schedule ID is required');
    });

    it('should return 404 for non-existent schedule', async () => {
      const { GET } = await import('@/app/api/final-exam/available-tas/route');
      const { verifyToken } = await import('@/lib/auth/jwt');

      vi.mocked(verifyToken).mockReturnValue(mockScheduler); 

      vi.mocked(mockDb.select).mockReturnValueOnce(createSimpleQueryChain([]));

      const request = new Request('http://localhost/api/final-exam/available-tas?scheduleId=invalid-schedule', {
        headers: { 'Authorization': 'Bearer valid-token' }
      });

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Exam schedule not found');
    });
  });

  describe('POST /api/final-exam/assignments', () => {
    it('should successfully assign TA to exam schedule', async () => {
      const { POST } = await import('@/app/api/final-exam/assignments/route');
      const { verifyToken } = await import('@/lib/auth/jwt');

      vi.mocked(verifyToken).mockReturnValue(mockScheduler);

      // Mock existing assignment check (no existing assignment)
      vi.mocked(mockDb.select).mockReturnValue(createSimpleQueryChain([]));

      vi.mocked(mockDb.insert).mockReturnValue(createInsertChain([mockAssignment]));

      const requestBody = {
        scheduleId: 'schedule-123',
        taId: 'student-123',
        taAllocationId: 'alloc-123'
      };

      const request = new Request('http://localhost/api/final-exam/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer valid-token' },
        body: JSON.stringify(requestBody)
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.message).toBe('TA assigned successfully');
    });

    it('should return 400 for missing required fields', async () => {
      const { POST } = await import('@/app/api/final-exam/assignments/route');
      const { verifyToken } = await import('@/lib/auth/jwt');

      vi.mocked(verifyToken).mockReturnValue(mockScheduler);

      const requestBody = {
        scheduleId: 'schedule-123'
        // Missing taId and taAllocationId
      };

      const request = new Request('http://localhost/api/final-exam/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer valid-token' },
        body: JSON.stringify(requestBody)
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Missing required fields: scheduleId, taId, taAllocationId');
    });
  });

  describe('DELETE /api/final-exam/assignments/[scheduleId]/[taId]', () => {
    it('should successfully remove TA assignment', async () => {
      const { DELETE } = await import('@/app/api/final-exam/assignments/[scheduleId]/[taId]/route');
      const { verifyToken } = await import('@/lib/auth/jwt');

      vi.mocked(verifyToken).mockReturnValue(mockScheduler);

      vi.mocked(mockDb.delete).mockReturnValue(createDeleteChain([mockAssignment]));

      const request = new Request('http://localhost/api/final-exam/assignments/schedule-123/student-123', {
        method: 'DELETE',
        headers: { 'Authorization': 'Bearer valid-token' }
      });

      const response = await DELETE(request, { params: { scheduleId: 'schedule-123', taId: 'student-123' } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.message).toBe('TA assignment removed successfully');
    });

    it('should return 404 for non-existent assignment', async () => {
      const { DELETE } = await import('@/app/api/final-exam/assignments/[scheduleId]/[taId]/route');
      const { verifyToken } = await import('@/lib/auth/jwt');

      vi.mocked(verifyToken).mockReturnValue(mockScheduler);

      vi.mocked(mockDb.delete).mockReturnValue(createDeleteChain([]));

      const request = new Request('http://localhost/api/final-exam/assignments/invalid-schedule/invalid-ta', {
        method: 'DELETE',
        headers: { 'Authorization': 'Bearer valid-token' }
      });

      const response = await DELETE(request, { params: { scheduleId: 'invalid-schedule', taId: 'invalid-ta' } });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Assignment not found');
    });
  });

  describe('Error Handling', () => {
    it('should handle database errors gracefully', async () => {
      const { GET } = await import('@/app/api/final-exam/check-eligibility/route');
      const { db } = await import('@/db/index');

      vi.mocked(db.query.terms.findFirst).mockRejectedValue(new Error('Database connection failed'));

      const request = new Request('http://localhost/api/final-exam/check-eligibility?userId=student-123&termId=term-123');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('Database connection failed');
    });

    it('should handle invalid JWT tokens', async () => {
      const { GET } = await import('@/app/api/final-exam/assignments/route');
      const { verifyToken } = await import('@/lib/auth/jwt');

      vi.mocked(verifyToken).mockReturnValue(null);

      const request = new Request('http://localhost/api/final-exam/assignments', {
        headers: { 'Authorization': 'Bearer invalid-token' }
      });

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe('Unauthorized');
    });

    it('should handle missing authorization header', async () => {
      const { GET } = await import('@/app/api/final-exam/assignments/route');

      const request = new Request('http://localhost/api/final-exam/assignments');

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe('Unauthorized');
    });
  });
}); 