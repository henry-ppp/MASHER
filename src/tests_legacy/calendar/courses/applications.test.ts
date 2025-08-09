import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { courses, courseOfferings, terms } from '@/db/schema/academic';
import { taRequests, taApplications, taAllocations } from '@/db/schema';
import { GET } from '@/app/api/calendar/courses/applications/route';
import { eq, inArray } from 'drizzle-orm';
import { NextRequest } from 'next/server';

describe('Calendar Courses Applications API', () => {
  let testOfferingId: string;
  let testRequestId: string;
  let testApplicationId: string;
  let testUserId: string;

  beforeAll(async () => {
    // Create test user
    const [testUser] = await db.insert(users).values({
      ubcEmail: 'applicant.test@ubc.ca',
      username: 'applicanttest',
      legalFirst: 'Test',
      legalLast: 'Applicant',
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
  const createMockRequest = (offeringId?: string) => {
    const url = offeringId 
      ? `http://localhost:3000/api/calendar/courses/applications?offeringId=${offeringId}`
      : 'http://localhost:3000/api/calendar/courses/applications';
    
    return new NextRequest(url, {
      method: 'GET',
      headers: {
        'content-type': 'application/json',
      },
    });
  };

  describe('GET /api/calendar/courses/applications', () => {
    describe('Input Validation', () => {
      it('should return 400 for missing offeringId', async () => {
        const request = createMockRequest();
        const response = await GET(request);
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Missing offeringId');
      });
    });

    describe('Business Logic', () => {
      it('should return applications for valid offeringId', async () => {
        const request = createMockRequest(testOfferingId);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThan(0);
        
        // Verify application structure
        const application = data[0];
        expect(application).toHaveProperty('applicationId');
        expect(application).toHaveProperty('applicantId');
        expect(application).toHaveProperty('name');
        expect(application).toHaveProperty('email');
        expect(application).toHaveProperty('status');
        
        // Verify data matches test data
        expect(application.applicationId).toBe(testApplicationId);
        expect(application.applicantId).toBe(testUserId);
        expect(application.name).toBe('Test Applicant');
        expect(application.email).toBe('applicant.test@ubc.ca');
        expect(application.status).toBe('pending');
      });

      it('should return empty array for offering with no requests', async () => {
        // Create a new offering with no requests
        const [newOffering] = await db.insert(courseOfferings).values({
          courseId: 'test-course-id',
          termId: 'test-term-id',
          section: '002',
          status: 'open',
          maxEnrollment: 50,
          currentEnrollment: 25,
        }).returning();

        const request = createMockRequest(newOffering.id);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBe(0);

        // Clean up
        await db.delete(courseOfferings).where(eq(courseOfferings.id, newOffering.id));
      });

      it('should return empty array for offering with requests but no allocations', async () => {
        // Create a new offering with request but no allocations
        const [newOffering] = await db.insert(courseOfferings).values({
          courseId: 'test-course-id',
          termId: 'test-term-id',
          section: '003',
          status: 'open',
          maxEnrollment: 50,
          currentEnrollment: 25,
        }).returning();

        const [newRequest] = await db.insert(taRequests).values({
          offeringId: newOffering.id,
          requestedBy: testUserId,
          status: 'submitted',
          numberOfTAs: 1,
          totalHours: 40,
          requiredSkills: ['Teaching'],
          requestedAt: new Date(),
          updatedAt: new Date(),
        }).returning();

        const request = createMockRequest(newOffering.id);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBe(0);

        // Clean up
        await db.delete(taRequests).where(eq(taRequests.id, newRequest.id));
        await db.delete(courseOfferings).where(eq(courseOfferings.id, newOffering.id));
      });
    });

    describe('Data Structure', () => {
      it('should return applications with correct structure', async () => {
        const request = createMockRequest(testOfferingId);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        if (data.length > 0) {
          const application = data[0];
          
          // Verify required fields
          expect(application).toHaveProperty('applicationId');
          expect(application).toHaveProperty('applicantId');
          expect(application).toHaveProperty('name');
          expect(application).toHaveProperty('email');
          expect(application).toHaveProperty('status');
          
          // Verify data types
          expect(typeof application.applicationId).toBe('string');
          expect(typeof application.applicantId).toBe('string');
          expect(typeof application.name).toBe('string');
          expect(typeof application.email).toBe('string');
          expect(typeof application.status).toBe('string');
          
          // Verify name format (first + last)
          expect(application.name).toContain(' ');
        }
      });
    });

    describe('Error Handling', () => {
      it('should handle non-existent offeringId gracefully', async () => {
        const nonExistentId = '00000000-0000-0000-0000-000000000000';
        const request = createMockRequest(nonExistentId);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBe(0);
      });
    });
  });
}); 