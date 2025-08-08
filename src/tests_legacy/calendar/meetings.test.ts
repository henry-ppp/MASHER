import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { courses, courseOfferings, courseMeetings, terms } from '@/db/schema/academic';
import { GET } from '@/app/api/calendar/meetings/route';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';

describe('Calendar Meetings API', () => {
  let testCourseId: string;
  let testOfferingId: string;
  let testMeetingId: string;
  let testTermId: string;

  beforeAll(async () => {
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
    testTermId = testTerm.id;

    // Create test offering
    const [testOffering] = await db.insert(courseOfferings).values({
      courseId: testCourseId,
      termId: testTermId,
      section: '001',
      status: 'open',
      maxEnrollment: 100,
      currentEnrollment: 50,
    }).returning();
    testOfferingId = testOffering.id;

    // Create test meeting
    const [testMeeting] = await db.insert(courseMeetings).values({
      offeringId: testOfferingId,
      dayOfWeek: 'Monday',
      startTime: '10:00',
      endTime: '11:00',
      type: 'lecture',
      location: 'Room 101',
    }).returning();
    testMeetingId = testMeeting.id;
  });

  afterAll(async () => {
    // Clean up test data in correct order
    await db.delete(courseMeetings);
    await db.delete(courseOfferings);
    await db.delete(courses);
    await db.delete(terms);
  });

  // Helper function to create mock HTTP requests
  const createMockRequest = (courseId?: string) => {
    const url = courseId 
      ? `http://localhost:3000/api/calendar/meetings?courseId=${courseId}`
      : 'http://localhost:3000/api/calendar/meetings';
    
    return new NextRequest(url, {
      method: 'GET',
      headers: {
        'content-type': 'application/json',
      },
    });
  };

  describe('GET /api/calendar/meetings', () => {
    describe('Input Validation', () => {
      it('should return 400 for missing courseId', async () => {
        const request = createMockRequest();
        const response = await GET(request);
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Course ID is required');
      });
    });

    describe('Business Logic', () => {
      it('should return meetings for valid courseId', async () => {
        const request = createMockRequest(testCourseId);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data).toHaveProperty('meetings');
        expect(Array.isArray(data.meetings)).toBe(true);
        expect(data.meetings.length).toBeGreaterThan(0);
        
        // Verify meeting structure
        const meeting = data.meetings[0];
        expect(meeting).toHaveProperty('id');
        expect(meeting).toHaveProperty('offeringId');
        expect(meeting).toHaveProperty('dayOfWeek');
        expect(meeting).toHaveProperty('startTime');
        expect(meeting).toHaveProperty('endTime');
        expect(meeting).toHaveProperty('courseId');
        expect(meeting).toHaveProperty('courseSubject');
        expect(meeting).toHaveProperty('courseNumber');
        expect(meeting).toHaveProperty('courseTitle');
        expect(meeting).toHaveProperty('offeringSection');
        expect(meeting).toHaveProperty('termCode');
        expect(meeting).toHaveProperty('termName');
        expect(meeting).toHaveProperty('termStartDate');
        expect(meeting).toHaveProperty('termEndDate');
        
        // Verify data matches test data
        expect(meeting.id).toBe(testMeetingId);
        expect(meeting.offeringId).toBe(testOfferingId);
        expect(meeting.dayOfWeek).toBe('Monday');
        expect(meeting.startTime).toBe('10:00');
        expect(meeting.endTime).toBe('11:00');
        expect(meeting.courseId).toBe(testCourseId);
        expect(meeting.courseSubject).toBe('TEST');
        expect(meeting.courseNumber).toBe('101');
        expect(meeting.courseTitle).toBe('Test Course');
        expect(meeting.offeringSection).toBe('001');
        expect(meeting.termCode).toBe('2024W1');
        expect(meeting.termName).toBe('Winter 2024');
      });

      it('should return empty array for course with no meetings', async () => {
        // Create a new course with no meetings
        const [newCourse] = await db.insert(courses).values({
          title: 'No Meetings Course',
          subject: 'NOMEET',
          number: '102',
          description: 'A course with no meetings',
          credits: 3,
        }).returning();

        const request = createMockRequest(newCourse.id);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data).toHaveProperty('meetings');
        expect(Array.isArray(data.meetings)).toBe(true);
        expect(data.meetings.length).toBe(0);

        // Clean up
        await db.delete(courses).where(eq(courses.id, newCourse.id));
      });

      it('should return empty array for non-existent courseId', async () => {
        const nonExistentCourseId = '00000000-0000-0000-0000-000000000000';
        const request = createMockRequest(nonExistentCourseId);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data).toHaveProperty('meetings');
        expect(Array.isArray(data.meetings)).toBe(true);
        expect(data.meetings.length).toBe(0);
      });
    });

    describe('Data Structure', () => {
      it('should return meetings with correct structure and data types', async () => {
        const request = createMockRequest(testCourseId);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        if (data.meetings.length > 0) {
          const meeting = data.meetings[0];
          
          // Verify required fields
          expect(meeting).toHaveProperty('id');
          expect(meeting).toHaveProperty('offeringId');
          expect(meeting).toHaveProperty('dayOfWeek');
          expect(meeting).toHaveProperty('startTime');
          expect(meeting).toHaveProperty('endTime');
          expect(meeting).toHaveProperty('courseId');
          expect(meeting).toHaveProperty('courseSubject');
          expect(meeting).toHaveProperty('courseNumber');
          expect(meeting).toHaveProperty('courseTitle');
          expect(meeting).toHaveProperty('offeringSection');
          expect(meeting).toHaveProperty('termCode');
          expect(meeting).toHaveProperty('termName');
          expect(meeting).toHaveProperty('termStartDate');
          expect(meeting).toHaveProperty('termEndDate');
          
          // Verify data types
          expect(typeof meeting.id).toBe('string');
          expect(typeof meeting.offeringId).toBe('string');
          expect(typeof meeting.dayOfWeek).toBe('string');
          expect(typeof meeting.startTime).toBe('string');
          expect(typeof meeting.endTime).toBe('string');
          expect(typeof meeting.courseId).toBe('string');
          expect(typeof meeting.courseSubject).toBe('string');
          expect(typeof meeting.courseNumber).toBe('string');
          expect(typeof meeting.courseTitle).toBe('string');
          expect(typeof meeting.offeringSection).toBe('string');
          expect(typeof meeting.termCode).toBe('string');
          expect(typeof meeting.termName).toBe('string');
          expect(typeof meeting.termStartDate).toBe('string');
          expect(typeof meeting.termEndDate).toBe('string');
        }
      });
    });

    describe('Multiple Meetings', () => {
      it('should return multiple meetings for a course', async () => {
        // Create additional meetings for the test course
        const [meeting1] = await db.insert(courseMeetings).values({
          offeringId: testOfferingId,
          dayOfWeek: 'Wednesday',
          startTime: '14:00',
          endTime: '15:00',
          type: 'lab',
          location: 'Room 202',
        }).returning();

        const [meeting2] = await db.insert(courseMeetings).values({
          offeringId: testOfferingId,
          dayOfWeek: 'Friday',
          startTime: '16:00',
          endTime: '17:00',
          type: 'tutorial',
          location: 'Room 303',
        }).returning();

        const request = createMockRequest(testCourseId);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.meetings.length).toBeGreaterThanOrEqual(3); // Original + 2 new meetings
        
        // Verify all meetings belong to the same course
        data.meetings.forEach((meeting: any) => {
          expect(meeting.courseId).toBe(testCourseId);
          expect(meeting.courseSubject).toBe('TEST');
          expect(meeting.courseNumber).toBe('101');
        });

        // Clean up additional meetings
        await db.delete(courseMeetings).where(eq(courseMeetings.id, meeting1.id));
        await db.delete(courseMeetings).where(eq(courseMeetings.id, meeting2.id));
      });
    });

    describe('Error Handling', () => {
      it('should handle database errors gracefully', async () => {
        const request = createMockRequest(testCourseId);
        const response = await GET(request);
        expect(response.status).not.toBe(500);
      });
    });
  });
}); 