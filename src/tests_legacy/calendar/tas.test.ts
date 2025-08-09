import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { courses, courseOfferings, terms } from '@/db/schema/academic';
import { taRequests, taApplications, taAllocations } from '@/db/schema';
import { GET, PUT, DELETE } from '@/app/api/calendar/tas/route';
import { eq, and, or } from 'drizzle-orm';
import { NextRequest } from 'next/server';

describe('Calendar TAs API', () => {
  let testCourseId: string;
  let testOfferingId: string;
  let testRequestId: string;
  let testApplicationId: string;
  let testUserId: string;
  let testGradUserId: string;

  beforeAll(async () => {
    // Create test student user
    const [testUser] = await db.insert(users).values({
      ubcEmail: 'ta.test@ubc.ca',
      username: 'tatest',
      legalFirst: 'TA',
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

    // Create test grad student user
    const [testGradUser] = await db.insert(users).values({
      ubcEmail: 'grad.ta@ubc.ca',
      username: 'gradta',
      legalFirst: 'Grad',
      legalLast: 'TA',
      passwordHash: 'hash',
      isVerified: true,
    }).returning();
    testGradUserId = testGradUser.id;

    // Create grad_student role
    await db.insert(roles).values({
      userId: testGradUserId,
      role: 'grad_student',
      assignedBy: testGradUserId,
    });

    // Create test course
    const [testCourse] = await db.insert(courses).values({
      title: 'Test Course',
      subject: 'TEST',
      number: '101',
      description: 'A test course',
      credits: 3,
    }).returning();
    testCourseId = testCourse.id;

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
      courseId: testCourseId,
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
    await db.insert(taAllocations).values({
      applicationId: testApplicationId,
      requestId: testRequestId,
      dutyName: 'Lab Assistant',
      assignedHours: 40,
      useCourseMeetingTime: true,
      status: 'pending',
      conflictChecked: false,
      assignedAt: new Date(),
    });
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
    method: 'GET' | 'PUT' | 'DELETE',
    body?: any,
    offeringId?: string,
    courseId?: string
  ) => {
    let url = 'http://localhost:3000/api/calendar/tas';
    
    if (method === 'GET') {
      if (offeringId) {
        url += `?offeringId=${offeringId}`;
      } else if (courseId) {
        url += `?courseId=${courseId}`;
      }
    }
    
    return new NextRequest(url, {
      method,
      headers: {
        'content-type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  };

  describe('GET /api/calendar/tas', () => {
    describe('Business Logic', () => {
      it('should return TAs for specific offeringId', async () => {
        const request = createMockRequest('GET', undefined, testOfferingId);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThan(0);
        
        // Verify TA structure
        const ta = data[0];
        expect(ta).toHaveProperty('id');
        expect(ta).toHaveProperty('firstName');
        expect(ta).toHaveProperty('lastName');
        expect(ta).toHaveProperty('name');
        expect(ta).toHaveProperty('email');
        expect(ta).toHaveProperty('role');
        expect(ta).toHaveProperty('assignedHours');
        expect(ta).toHaveProperty('dutyName');
        expect(ta).toHaveProperty('status');
        expect(ta).toHaveProperty('section');
        
        // Verify data matches test data
        expect(ta.id).toBe(testUserId);
        expect(ta.firstName).toBe('TA');
        expect(ta.lastName).toBe('Test');
        expect(ta.name).toBe('TA Test');
        expect(ta.email).toBe('ta.test@ubc.ca');
        expect(ta.role).toBe('student');
        expect(ta.assignedHours).toBe(40);
        expect(ta.dutyName).toBe('Lab Assistant');
        expect(ta.status).toBe('pending');
        expect(ta.section).toBe('TEST 101 - 001');
      });

      it('should return TAs for specific courseId', async () => {
        const request = createMockRequest('GET', undefined, undefined, testCourseId);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThan(0);
        
        // Verify all TAs belong to the specified course
        data.forEach((ta: any) => {
          expect(ta.section).toContain('TEST 101');
        });
      });

      it('should return all TAs when no parameters provided', async () => {
        const request = createMockRequest('GET');
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThan(0);
        
        // Should include both student and grad_student TAs
        const studentTAs = data.filter((ta: any) => ta.role === 'student');
        const gradTAs = data.filter((ta: any) => ta.role === 'grad_student');
        
        expect(studentTAs.length).toBeGreaterThan(0);
        expect(gradTAs.length).toBeGreaterThan(0);
      });

      it('should return empty array for offering with no TAs', async () => {
        // Create a new offering with no TAs
        const [newOffering] = await db.insert(courseOfferings).values({
          courseId: testCourseId,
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

    describe('Data Structure', () => {
      it('should return TAs with correct structure and data types', async () => {
        const request = createMockRequest('GET');
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        if (data.length > 0) {
          const ta = data[0];
          
          // Verify required fields
          expect(ta).toHaveProperty('id');
          expect(ta).toHaveProperty('firstName');
          expect(ta).toHaveProperty('lastName');
          expect(ta).toHaveProperty('name');
          expect(ta).toHaveProperty('email');
          expect(ta).toHaveProperty('role');
          
          // Verify data types
          expect(typeof ta.id).toBe('string');
          expect(typeof ta.firstName).toBe('string');
          expect(typeof ta.lastName).toBe('string');
          expect(typeof ta.name).toBe('string');
          expect(typeof ta.email).toBe('string');
          expect(typeof ta.role).toBe('string');
          
          // Verify name format (first + last)
          expect(ta.name).toBe(`${ta.firstName} ${ta.lastName}`.trim());
          
          // Verify role is either student or grad_student
          expect(['student', 'grad_student']).toContain(ta.role);
        }
      });
    });
  });

  describe('PUT /api/calendar/tas', () => {
    describe('Business Logic', () => {
      it('should successfully update a TA', async () => {
        const updateData = {
          id: testUserId,
          name: 'Updated TA Name',
          email: 'updated.ta@ubc.ca',
        };

        const request = createMockRequest('PUT', updateData);
        const response = await PUT(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.id).toBe(testUserId);
        expect(data.legalFirst).toBe(updateData.name);
        expect(data.ubcEmail).toBe(updateData.email);

        // Verify TA was updated in database
        const updatedTA = await db.query.users.findFirst({
          where: eq(users.id, testUserId)
        });
        expect(updatedTA!.legalFirst).toBe(updateData.name);
        expect(updatedTA!.ubcEmail).toBe(updateData.email);
      });

      it('should return 404 for non-existent TA', async () => {
        const nonExistentId = '00000000-0000-0000-0000-000000000000';
        const updateData = {
          id: nonExistentId,
          name: 'Non-existent TA',
          email: 'nonexistent@ubc.ca',
        };

        const request = createMockRequest('PUT', updateData);
        const response = await PUT(request);
        
        expect(response.status).toBe(404);
        const data = await response.json();
        expect(data.error).toBe('TA not found');
      });
    });
  });

  describe('DELETE /api/calendar/tas', () => {
    describe('Business Logic', () => {
      it('should successfully delete a TA', async () => {
        // Create a TA to delete
        const [taToDelete] = await db.insert(users).values({
          ubcEmail: 'delete.ta@ubc.ca',
          username: 'deleteta',
          legalFirst: 'Delete',
          legalLast: 'TA',
          passwordHash: 'hash',
          isVerified: true,
        }).returning();

        // Create student role for the TA
        await db.insert(roles).values({
          userId: taToDelete.id,
          role: 'student',
          assignedBy: taToDelete.id,
        });

        const request = createMockRequest('DELETE', { id: taToDelete.id });
        const response = await DELETE(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.success).toBe(true);

        // Verify TA role was removed
        const deletedRole = await db.query.roles.findFirst({
          where: and(
            eq(roles.userId, taToDelete.id),
            or(eq(roles.role, 'student'), eq(roles.role, 'grad_student'))
          )
        });
        expect(deletedRole).toBeUndefined();

        // Verify user was soft deleted
        const deletedUser = await db.query.users.findFirst({
          where: eq(users.id, taToDelete.id)
        });
        expect(deletedUser!.isDeleted).toBe(true);
      });

      it('should handle non-existent TA gracefully', async () => {
        const nonExistentId = '00000000-0000-0000-0000-000000000000';
        const request = createMockRequest('DELETE', { id: nonExistentId });
        const response = await DELETE(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.success).toBe(true);
      });
    });
  });
}); 