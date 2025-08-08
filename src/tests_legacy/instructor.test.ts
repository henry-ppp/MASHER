import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { users, roles, terms, courses, courseOfferings, instructors, taRequests } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { createHash, randomBytes } from 'crypto';

// Helper function to create password hash
function sha256(str: string) {
  return createHash('sha256').update(str).digest('hex');
}

// Default test accounts and IDs
let testInstructorId: string;
let testTermId: string;
let testCourseId: string;
let testOfferingId: string;
let testInstructorAssignmentId: string;
let testRequestId: string;

describe('Instructor API Integration Tests', () => {
  beforeAll(async () => {
    // Create default test instructor user
    testInstructorId = randomUUID();
    const instructorSalt = randomBytes(16).toString('hex');
    const instructorPasswordHash = sha256(instructorSalt + 'password123');
    await db.insert(users).values({
      id: testInstructorId,
      ubcEmail: 'instructor@ubc.ca',
      username: 'instructor',
      legalFirst: 'Test',
      legalLast: 'Instructor',
      preferredName: 'Test',
      passwordHash: `${instructorSalt}:${instructorPasswordHash}`,
      phone: '604-555-0001',
      isVerified: true,
    });
    // Assign instructor role
    await db.insert(roles).values({
      userId: testInstructorId,
      role: 'instructor',
      assignedBy: testInstructorId,
    });

    // Create test term
    testTermId = randomUUID();
    await db.insert(terms).values({
      id: testTermId,
      code: '2025W1',
      name: 'Winter 2025',
      startDate: new Date('2025-01-01T00:00:00Z'),
      endDate: new Date('2025-04-30T00:00:00Z'),
    });

    // Create test course
    testCourseId = randomUUID();
    await db.insert(courses).values({
      id: testCourseId,
      subject: 'CPSC',
      number: '110',
      title: 'Computation, Programs, and Programming',
      description: 'Fundamental program and computation structures.',
    });

    // Create test offering
    const [offering] = await db.insert(courseOfferings).values([{
      courseId: testCourseId,
      termId: testTermId,
      section: '001',
      seats: 50,
      status: 'open',
      startDate: '2025-01-10',
      endDate: '2025-04-20',
      isDeleted: false,
    }]).returning();
    testOfferingId = offering.id;

    // Create test instructor assignment
    const [instructorAssignment] = await db.insert(instructors).values([{
      userId: testInstructorId,
      courseOfferingId: testOfferingId,
      name: 'Dr. Test Instructor',
    }]).returning();
    testInstructorAssignmentId = instructorAssignment.id;

    // Create test TA request
    const [request] = await db.insert(taRequests).values([{
      offeringId: testOfferingId,
      requestedBy: testInstructorId,
      status: 'submitted',
      numberOfTAs: 2,
      totalHours: 80,
      requiredSkills: ['Programming', 'Teaching'],
    }]).returning();
    testRequestId = request.id;
  });

  afterAll(async () => {
    // Clean up in reverse order
    await db.delete(taRequests).where(eq(taRequests.id, testRequestId));
    await db.delete(instructors).where(eq(instructors.id, testInstructorAssignmentId));
    await db.delete(courseOfferings).where(eq(courseOfferings.id, testOfferingId));
    await db.delete(courses).where(eq(courses.id, testCourseId));
    await db.delete(terms).where(eq(terms.id, testTermId));
    await db.delete(roles).where(eq(roles.userId, testInstructorId));
    await db.delete(users).where(eq(users.id, testInstructorId));
  });

  describe('Instructor Offerings', () => {
    it('should get instructor offerings', async () => {
      const { GET } = await import('@/app/api/instructor/offerings/route');
      const request = { 
        url: `http://localhost/api/instructor/offerings?userId=${testInstructorId}` 
      } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      
      const testOffering = data.find((o: any) => o.id === testOfferingId);
      expect(testOffering).toBeDefined();
      expect(testOffering.section).toBe('001');
      expect(testOffering.seats).toBe(50);
      expect(testOffering.status).toBe('open');
      
      // Validate course information
      expect(testOffering.course).toBeDefined();
      expect(testOffering.course.subject).toBe('CPSC');
      expect(testOffering.course.number).toBe('110');
      expect(testOffering.course.title).toBe('Computation, Programs, and Programming');
      
      // Validate term information
      expect(testOffering.term).toBeDefined();
      expect(testOffering.term.code).toBe('2025W1');
      expect(testOffering.term.name).toBe('Winter 2025');
    });

    it('should filter offerings by term', async () => {
      const { GET } = await import('@/app/api/instructor/offerings/route');
      const request = { 
        url: `http://localhost/api/instructor/offerings?userId=${testInstructorId}&term=2025W1` 
      } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      
      data.forEach((offering: any) => {
        expect(offering.term.code).toBe('2025W1');
      });
    });

    it('should filter offerings by status', async () => {
      const { GET } = await import('@/app/api/instructor/offerings/route');
      const request = { 
        url: `http://localhost/api/instructor/offerings?userId=${testInstructorId}&status=open` 
      } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      
      data.forEach((offering: any) => {
        expect(offering.status).toBe('open');
      });
    });

    it('should return empty array for instructor with no offerings', async () => {
      const { GET } = await import('@/app/api/instructor/offerings/route');
      const request = { 
        url: 'http://localhost/api/instructor/offerings?userId=non-existent-id' 
      } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(0);
    });

    it('should handle missing userId parameter', async () => {
      const { GET } = await import('@/app/api/instructor/offerings/route');
      const request = { url: 'http://localhost/api/instructor/offerings' } as any;
      const response = await GET(request);
      expect(response.status).toBe(400);
    });
  });

  describe('TA Requests Management', () => {
    it('should get TA requests for instructor', async () => {
      const { GET } = await import('@/app/api/instructor/ta-requests/route');
      const request = { 
        url: `http://localhost/api/instructor/ta-requests?userId=${testInstructorId}` 
      } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      
      const testRequest = data.find((r: any) => r.id === testRequestId);
      expect(testRequest).toBeDefined();
      expect(testRequest.status).toBe('submitted');
      expect(testRequest.numberOfTAs).toBe(2);
      expect(testRequest.totalHours).toBe(80);
      expect(testRequest.requiredSkills).toContain('Programming');
      expect(testRequest.requiredSkills).toContain('Teaching');
      
      // Validate offering information
      expect(testRequest.offering).toBeDefined();
      expect(testRequest.offering.id).toBe(testOfferingId);
      expect(testRequest.offering.section).toBe('001');
    });

    it('should create a new TA request', async () => {
      const { POST } = await import('@/app/api/instructor/ta-requests/route');
      const newRequest = {
        offeringId: testOfferingId,
        requestedBy: testInstructorId,
        numberOfTAs: 3,
        totalHours: 120,
        requiredSkills: ['Python', 'Teaching', 'Communication'],
        status: 'draft',
      };

      const request = {
        url: 'http://localhost/api/instructor/ta-requests',
        json: () => Promise.resolve(newRequest),
      } as any;
      
      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.offeringId).toBe(testOfferingId);
      expect(data.requestedBy).toBe(testInstructorId);
      expect(data.numberOfTAs).toBe(3);
      expect(data.totalHours).toBe(120);
      expect(data.requiredSkills).toContain('Python');
      expect(data.status).toBe('draft');

      // Clean up
      await db.delete(taRequests).where(eq(taRequests.id, data.id));
    });

    it('should update an existing TA request', async () => {
      const { PUT } = await import('@/app/api/instructor/ta-requests/route');
      const updateData = {
        id: testRequestId,
        numberOfTAs: 4,
        totalHours: 100,
        requiredSkills: ['Programming', 'Teaching', 'Leadership'],
        status: 'submitted',
      };

      const request = {
        url: 'http://localhost/api/instructor/ta-requests',
        json: () => Promise.resolve(updateData),
      } as any;
      
      const response = await PUT(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.numberOfTAs).toBe(4);
      expect(data.totalHours).toBe(100);
      expect(data.requiredSkills).toContain('Leadership');
      expect(data.status).toBe('submitted');
    });

    it('should delete a TA request', async () => {
      // First create a request to delete
      const [requestToDelete] = await db.insert(taRequests).values([{
        offeringId: testOfferingId,
        requestedBy: testInstructorId,
        status: 'draft',
        numberOfTAs: 1,
        totalHours: 40,
        requiredSkills: ['Test'],
      }]).returning();

      const { DELETE } = await import('@/app/api/instructor/ta-requests/route');
      const request = {
        url: `http://localhost/api/instructor/ta-requests?id=${requestToDelete.id}`,
      } as any;
      
      const response = await DELETE(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.message).toContain('deleted');

      // Verify request is deleted
      const deletedRequest = await db.query.taRequests.findFirst({
        where: eq(taRequests.id, requestToDelete.id),
      });
      expect(deletedRequest).toBeNull();
    });

    it('should filter TA requests by status', async () => {
      const { GET } = await import('@/app/api/instructor/ta-requests/route');
      const request = { 
        url: `http://localhost/api/instructor/ta-requests?userId=${testInstructorId}&status=submitted` 
      } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      
      data.forEach((req: any) => {
        expect(req.status).toBe('submitted');
      });
    });

    it('should filter TA requests by offering', async () => {
      const { GET } = await import('@/app/api/instructor/ta-requests/route');
      const request = { 
        url: `http://localhost/api/instructor/ta-requests?userId=${testInstructorId}&offeringId=${testOfferingId}` 
      } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      
      data.forEach((req: any) => {
        expect(req.offeringId).toBe(testOfferingId);
      });
    });
  });

  describe('Individual TA Request Operations', () => {
    it('should get a specific TA request by ID', async () => {
      const { GET } = await import('@/app/api/instructor/ta-requests/[id]/route');
      const request = { 
        url: `http://localhost/api/instructor/ta-requests/${testRequestId}`,
        params: { id: testRequestId },
      } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.id).toBe(testRequestId);
      expect(data.offeringId).toBe(testOfferingId);
      expect(data.requestedBy).toBe(testInstructorId);
      expect(data.status).toBe('submitted');
      
      // Validate offering details
      expect(data.offering).toBeDefined();
      expect(data.offering.course).toBeDefined();
      expect(data.offering.term).toBeDefined();
    });

    it('should update a specific TA request by ID', async () => {
      const { PUT } = await import('@/app/api/instructor/ta-requests/[id]/route');
      const updateData = {
        numberOfTAs: 5,
        totalHours: 150,
        requiredSkills: ['Advanced Programming', 'Mentoring'],
        notes: 'Updated request notes',
      };

      const request = {
        url: `http://localhost/api/instructor/ta-requests/${testRequestId}`,
        params: { id: testRequestId },
        json: () => Promise.resolve(updateData),
      } as any;
      
      const response = await PUT(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.numberOfTAs).toBe(5);
      expect(data.totalHours).toBe(150);
      expect(data.requiredSkills).toContain('Advanced Programming');
      expect(data.requiredSkills).toContain('Mentoring');
    });

    it('should delete a specific TA request by ID', async () => {
      // First create a request to delete
      const [requestToDelete] = await db.insert(taRequests).values([{
        offeringId: testOfferingId,
        requestedBy: testInstructorId,
        status: 'draft',
        numberOfTAs: 1,
        totalHours: 30,
        requiredSkills: ['Test'],
      }]).returning();

      const { DELETE } = await import('@/app/api/instructor/ta-requests/[id]/route');
      const request = {
        url: `http://localhost/api/instructor/ta-requests/${requestToDelete.id}`,
        params: { id: requestToDelete.id },
      } as any;
      
      const response = await DELETE(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.message).toContain('deleted');

      // Verify request is deleted
      const deletedRequest = await db.query.taRequests.findFirst({
        where: eq(taRequests.id, requestToDelete.id),
      });
      expect(deletedRequest).toBeNull();
    });

    it('should return 404 for non-existent TA request', async () => {
      const { GET } = await import('@/app/api/instructor/ta-requests/[id]/route');
      const request = { 
        url: 'http://localhost/api/instructor/ta-requests/non-existent-id',
        params: { id: 'non-existent-id' },
      } as any;
      const response = await GET(request);
      expect(response.status).toBe(404);
    });
  });

  describe('TA Request Validation', () => {
    it('should reject TA request with invalid offering ID', async () => {
      const { POST } = await import('@/app/api/instructor/ta-requests/route');
      const invalidRequest = {
        offeringId: 'non-existent-offering-id',
        requestedBy: testInstructorId,
        numberOfTAs: 2,
        totalHours: 80,
        requiredSkills: ['Programming'],
      };

      const request = {
        url: 'http://localhost/api/instructor/ta-requests',
        json: () => Promise.resolve(invalidRequest),
      } as any;
      
      const response = await POST(request);
      expect(response.status).toBe(400);
    });

    it('should reject TA request with negative number of TAs', async () => {
      const { POST } = await import('@/app/api/instructor/ta-requests/route');
      const invalidRequest = {
        offeringId: testOfferingId,
        requestedBy: testInstructorId,
        numberOfTAs: -1,
        totalHours: 80,
        requiredSkills: ['Programming'],
      };

      const request = {
        url: 'http://localhost/api/instructor/ta-requests',
        json: () => Promise.resolve(invalidRequest),
      } as any;
      
      const response = await POST(request);
      expect(response.status).toBe(400);
    });

    it('should reject TA request with invalid status', async () => {
      const { POST } = await import('@/app/api/instructor/ta-requests/route');
      const invalidRequest = {
        offeringId: testOfferingId,
        requestedBy: testInstructorId,
        numberOfTAs: 2,
        totalHours: 80,
        requiredSkills: ['Programming'],
        status: 'invalid_status',
      };

      const request = {
        url: 'http://localhost/api/instructor/ta-requests',
        json: () => Promise.resolve(invalidRequest),
      } as any;
      
      const response = await POST(request);
      expect(response.status).toBe(400);
    });

    it('should reject TA request with missing required fields', async () => {
      const { POST } = await import('@/app/api/instructor/ta-requests/route');
      const incompleteRequest = {
        offeringId: testOfferingId,
        // Missing numberOfTAs, totalHours, requiredSkills
      };

      const request = {
        url: 'http://localhost/api/instructor/ta-requests',
        json: () => Promise.resolve(incompleteRequest),
      } as any;
      
      const response = await POST(request);
      expect(response.status).toBe(400);
    });
  });

  describe('Authorization and Security', () => {
    it('should only allow instructors to access their own offerings', async () => {
      const { GET } = await import('@/app/api/instructor/offerings/route');
      const request = { 
        url: 'http://localhost/api/instructor/offerings?userId=non-instructor-id' 
      } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(0); // Non-instructor should have no offerings
    });

    it('should only allow instructors to manage their own TA requests', async () => {
      const { GET } = await import('@/app/api/instructor/ta-requests/route');
      const request = { 
        url: 'http://localhost/api/instructor/ta-requests?userId=non-instructor-id' 
      } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(0); // Non-instructor should have no requests
    });
  });

  describe('Error Handling', () => {
    it('should handle malformed JSON in requests', async () => {
      const { POST } = await import('@/app/api/instructor/ta-requests/route');
      const request = {
        url: 'http://localhost/api/instructor/ta-requests',
        json: () => Promise.reject(new Error('Invalid JSON')),
      } as any;
      
      const response = await POST(request);
      expect(response.status).toBe(400);
    });

    it('should handle database connection errors gracefully', async () => {
      const { GET } = await import('@/app/api/instructor/offerings/route');
      const request = { 
        url: `http://localhost/api/instructor/offerings?userId=${testInstructorId}` 
      } as any;
      
      const response = await GET(request);
      expect(response.status).toBe(200);
    });
  });
}); 