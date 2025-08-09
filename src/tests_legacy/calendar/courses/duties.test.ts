import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { courses, courseOfferings, terms } from '@/db/schema/academic';
import { taRequests, taApplications, taAllocations } from '@/db/schema';
import { GET, POST, PATCH, DELETE } from '@/app/api/calendar/courses/duties/route';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';

describe('Calendar Courses Duties API', () => {
  let testOfferingId: string;
  let testRequestId: string;
  let testApplicationId: string;
  let testUserId: string;
  let testAllocationId: string;

  beforeAll(async () => {
    // Create test user
    const [testUser] = await db.insert(users).values({
      ubcEmail: 'duty.test@ubc.ca',
      username: 'dutytest',
      legalFirst: 'Duty',
      legalLast: 'Test',
      passwordHash: 'hash',
      isVerified: true,
    }).returning();
    testUserId = testUser.id;

    // Create student role
    await db.insert(roles).values({
      userId: testUserId,
      role: 'student',
      assignedBy: testUserId,
    });

    // Create test course
    const [testCourse] = await db.insert(courses).values({
      title: 'Test Course',
      subject: 'TEST',
      number: '101',
      description: 'A test course',
      credits: 3,
    }).returning();

    // Create test term
    const [testTerm] = await db.insert(terms).values({
      code: '2024W1',
      name: 'Winter 2024',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-04-30'),
      isActive: true,
    }).returning();

    // Create test offering
    const [testOffering] = await db.insert(courseOfferings).values({
      courseId: testCourse.id,
      termId: testTerm.id,
      section: '001',
      status: 'open',
      maxEnrollment: 100,
      currentEnrollment: 50,
    }).returning();
    testOfferingId = testOffering.id;

    // Create test TA request
    const [testRequest] = await db.insert(taRequests).values({
      offeringId: testOfferingId,
      requestedBy: testUserId,
      status: 'submitted',
      numberOfTAs: 2,
      totalHours: 80,
      requiredSkills: ['Programming', 'Teaching'],
      requestedAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    testRequestId = testRequest.id;

    // Create test TA application
    const [testApplication] = await db.insert(taApplications).values({
      applicantId: testUserId,
      status: 'pending',
      submittedAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    testApplicationId = testApplication.id;

    // Create test TA allocation
    const [testAllocation] = await db.insert(taAllocations).values({
      applicationId: testApplicationId,
      requestId: testRequestId,
      dutyName: 'Lab Assistant',
      assignedHours: 40,
      useCourseMeetingTime: true,
      status: 'pending',
      conflictChecked: false,
      assignedAt: new Date(),
    }).returning();
    testAllocationId = testAllocation.id;
  });

  afterAll(async () => {
    // Clean up test data in correct order
    await db.delete(taAllocations);
    await db.delete(taApplications);
    await db.delete(taRequests);
    await db.delete(courseOfferings);
    await db.delete(courses);
    await db.delete(terms);
    await db.delete(roles);
    await db.delete(users);
  });

  // Helper function to create mock HTTP requests
  const createMockRequest = (
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    body?: any,
    offeringId?: string,
    allocationId?: string
  ) => {
    let url = 'http://localhost:3000/api/calendar/courses/duties';
    
    if (method === 'GET' && offeringId) {
      url += `?offeringId=${offeringId}`;
    } else if (method === 'DELETE' && allocationId) {
      url += `?id=${allocationId}`;
    }
    
    return new NextRequest(url, {
      method,
      headers: {
        'content-type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  };

  describe('GET /api/calendar/courses/duties', () => {
    describe('Input Validation', () => {
      it('should return 400 for missing offeringId', async () => {
        const request = createMockRequest('GET');
        const response = await GET(request);
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Missing offeringId');
      });
    });

    describe('Business Logic', () => {
      it('should return duties for valid offeringId', async () => {
        const request = createMockRequest('GET', undefined, testOfferingId);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThan(0);
        
        // Verify duty structure
        const duty = data[0];
        expect(duty).toHaveProperty('id');
        expect(duty).toHaveProperty('dutyName');
        expect(duty).toHaveProperty('assignedHours');
        expect(duty).toHaveProperty('useCourseMeetingTime');
        expect(duty).toHaveProperty('ta');
        expect(duty).toHaveProperty('status');
        
        // Verify TA structure
        expect(duty.ta).toHaveProperty('id');
        expect(duty.ta).toHaveProperty('name');
        expect(duty.ta).toHaveProperty('email');
        
        // Verify data matches test data
        expect(duty.id).toBe(testAllocationId);
        expect(duty.dutyName).toBe('Lab Assistant');
        expect(duty.assignedHours).toBe(40);
        expect(duty.useCourseMeetingTime).toBe(true);
        expect(duty.status).toBe('pending');
        expect(duty.ta.id).toBe(testUserId);
        expect(duty.ta.name).toBe('Duty Test');
        expect(duty.ta.email).toBe('duty.test@ubc.ca');
      });

      it('should return empty array for offering with no duties', async () => {
        // Create a new offering with no duties
        const [newOffering] = await db.insert(courseOfferings).values({
          courseId: 'test-course-id',
          termId: 'test-term-id',
          section: '002',
          status: 'open',
          maxEnrollment: 50,
          currentEnrollment: 25,
        }).returning();

        const request = createMockRequest('GET', undefined, newOffering.id);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBe(0);

        // Clean up
        await db.delete(courseOfferings).where(eq(courseOfferings.id, newOffering.id));
      });
    });
  });

  describe('POST /api/calendar/courses/duties', () => {
    describe('Input Validation', () => {
      it('should return 400 for missing required fields', async () => {
        const invalidData = {
          applicationId: testApplicationId,
          // Missing requestId, dutyName, assignedHours
        };

        const request = createMockRequest('POST', invalidData);
        const response = await POST(request);
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Missing required fields');
      });

      it('should return 400 for missing applicationId', async () => {
        const invalidData = {
          requestId: testRequestId,
          dutyName: 'Test Duty',
          assignedHours: 20,
        };

        const request = createMockRequest('POST', invalidData);
        const response = await POST(request);
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Missing required fields');
      });
    });

    describe('Business Logic', () => {
      it('should successfully create a new duty with requestId', async () => {
        const dutyData = {
          applicationId: testApplicationId,
          requestId: testRequestId,
          dutyName: 'New Duty',
          assignedHours: 25,
          useCourseMeetingTime: false,
        };

        const request = createMockRequest('POST', dutyData);
        const response = await POST(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data).toHaveProperty('id');
        expect(data.dutyName).toBe(dutyData.dutyName);
        expect(data.assignedHours).toBe(dutyData.assignedHours);
        expect(data.useCourseMeetingTime).toBe(dutyData.useCourseMeetingTime);
        expect(data.status).toBe('pending');
        expect(data.conflictChecked).toBe(true);

        // Verify duty was created in database
        const createdDuty = await db.query.taAllocations.findFirst({
          where: eq(taAllocations.id, data.id)
        });
        expect(createdDuty).toBeDefined();
        expect(createdDuty!.dutyName).toBe(dutyData.dutyName);
        expect(createdDuty!.assignedHours).toBe(dutyData.assignedHours);

        // Clean up
        await db.delete(taAllocations).where(eq(taAllocations.id, data.id));
      });

      it('should successfully create a new duty with offeringId', async () => {
        const dutyData = {
          applicationId: testApplicationId,
          offeringId: testOfferingId,
          dutyName: 'Offering Duty',
          assignedHours: 30,
          useCourseMeetingTime: true,
        };

        const request = createMockRequest('POST', dutyData);
        const response = await POST(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data).toHaveProperty('id');
        expect(data.dutyName).toBe(dutyData.dutyName);
        expect(data.assignedHours).toBe(dutyData.assignedHours);
        expect(data.useCourseMeetingTime).toBe(dutyData.useCourseMeetingTime);

        // Clean up
        await db.delete(taAllocations).where(eq(taAllocations.id, data.id));
      });
    });
  });

  describe('PATCH /api/calendar/courses/duties', () => {
    describe('Input Validation', () => {
      it('should return 400 for missing id', async () => {
        const updateData = {
          dutyName: 'Updated Duty',
          assignedHours: 50,
        };

        const request = createMockRequest('PATCH', updateData);
        const response = await PATCH(request);
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Missing id');
      });
    });

    describe('Business Logic', () => {
      it('should successfully update a duty', async () => {
        const updateData = {
          id: testAllocationId,
          dutyName: 'Updated Lab Assistant',
          assignedHours: 45,
          useCourseMeetingTime: false,
        };

        const request = createMockRequest('PATCH', updateData);
        const response = await PATCH(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.id).toBe(testAllocationId);
        expect(data.dutyName).toBe(updateData.dutyName);
        expect(data.assignedHours).toBe(updateData.assignedHours);
        expect(data.useCourseMeetingTime).toBe(updateData.useCourseMeetingTime);

        // Verify duty was updated in database
        const updatedDuty = await db.query.taAllocations.findFirst({
          where: eq(taAllocations.id, testAllocationId)
        });
        expect(updatedDuty!.dutyName).toBe(updateData.dutyName);
        expect(updatedDuty!.assignedHours).toBe(updateData.assignedHours);
        expect(updatedDuty!.useCourseMeetingTime).toBe(updateData.useCourseMeetingTime);
      });

      it('should handle partial updates', async () => {
        const originalDuty = await db.query.taAllocations.findFirst({
          where: eq(taAllocations.id, testAllocationId)
        });

        const updateData = {
          id: testAllocationId,
          dutyName: 'Partial Update',
          // Only updating dutyName, leaving other fields unchanged
        };

        const request = createMockRequest('PATCH', updateData);
        const response = await PATCH(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.dutyName).toBe(updateData.dutyName);
        expect(data.assignedHours).toBe(originalDuty!.assignedHours); // Should remain unchanged
        expect(data.useCourseMeetingTime).toBe(originalDuty!.useCourseMeetingTime); // Should remain unchanged
      });
    });
  });

  describe('DELETE /api/calendar/courses/duties', () => {
    describe('Input Validation', () => {
      it('should return 400 for missing id', async () => {
        const request = createMockRequest('DELETE');
        const response = await DELETE(request);
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Missing id');
      });
    });

    describe('Business Logic', () => {
      it('should successfully delete a duty', async () => {
        // Create a duty to delete
        const [dutyToDelete] = await db.insert(taAllocations).values({
          applicationId: testApplicationId,
          requestId: testRequestId,
          dutyName: 'Duty to Delete',
          assignedHours: 20,
          useCourseMeetingTime: true,
          status: 'pending',
          conflictChecked: false,
          assignedAt: new Date(),
        }).returning();

        const request = createMockRequest('DELETE', undefined, undefined, dutyToDelete.id);
        const response = await DELETE(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.success).toBe(true);

        // Verify duty was deleted from database
        const deletedDuty = await db.query.taAllocations.findFirst({
          where: eq(taAllocations.id, dutyToDelete.id)
        });
        expect(deletedDuty).toBeUndefined();
      });

      it('should handle non-existent duty gracefully', async () => {
        const nonExistentId = '00000000-0000-0000-0000-000000000000';
        const request = createMockRequest('DELETE', undefined, undefined, nonExistentId);
        const response = await DELETE(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.success).toBe(true);
      });
    });
  });
}); 