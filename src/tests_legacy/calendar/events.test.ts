import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { events } from '@/db/schema/events';
import { courses } from '@/db/schema/academic';
import { GET, POST, PUT, DELETE } from '@/app/api/calendar/events/route';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';

describe('Calendar Events API', () => {
  let testCourseId: string;
  let testEventId: string;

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

    // Create test event
    const [testEvent] = await db.insert(events).values({
      title: 'Test Event',
      start: new Date('2024-01-15T10:00:00Z'),
      end: new Date('2024-01-15T11:00:00Z'),
      description: 'A test event',
      type: 'lecture',
      location: 'Room 101',
      assignedTAs: ['ta1', 'ta2'],
      status: 'confirmed',
      instructor: 'Dr. Smith',
      createdBy: 'admin',
      notes: 'Test notes',
      courseId: testCourseId,
    }).returning();
    testEventId = testEvent.id;
  });

  afterAll(async () => {
    // Clean up test data in correct order
    await db.delete(events);
    await db.delete(courses);
  });

  // Helper function to create mock HTTP requests
  const createMockRequest = (
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    body?: any,
    courseId?: string,
    eventId?: string
  ) => {
    let url = 'http://localhost:3000/api/calendar/events';
    
    if (method === 'GET' && courseId) {
      url += `?courseId=${courseId}`;
    }
    
    return new NextRequest(url, {
      method,
      headers: {
        'content-type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  };

  describe('GET /api/calendar/events', () => {
    describe('Business Logic', () => {
      it('should return all events when no courseId provided', async () => {
        const request = createMockRequest('GET');
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data).toHaveProperty('events');
        expect(Array.isArray(data.events)).toBe(true);
        expect(data.events.length).toBeGreaterThan(0);
        
        // Should find the test event
        const testEvent = data.events.find((event: any) => event.id === testEventId);
        expect(testEvent).toBeDefined();
        expect(testEvent.title).toBe('Test Event');
        expect(testEvent.courseId).toBe(testCourseId);
      });

      it('should return events for specific courseId', async () => {
        const request = createMockRequest('GET', undefined, testCourseId);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data).toHaveProperty('events');
        expect(Array.isArray(data.events)).toBe(true);
        expect(data.events.length).toBeGreaterThan(0);
        
        // All events should belong to the specified course
        data.events.forEach((event: any) => {
          expect(event.courseId).toBe(testCourseId);
        });
      });

      it('should return empty array for non-existent courseId', async () => {
        const nonExistentCourseId = '00000000-0000-0000-0000-000000000000';
        const request = createMockRequest('GET', undefined, nonExistentCourseId);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data).toHaveProperty('events');
        expect(Array.isArray(data.events)).toBe(true);
        expect(data.events.length).toBe(0);
      });
    });

    describe('Data Structure', () => {
      it('should return events with correct structure', async () => {
        const request = createMockRequest('GET');
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        if (data.events.length > 0) {
          const event = data.events[0];
          expect(event).toHaveProperty('id');
          expect(event).toHaveProperty('title');
          expect(event).toHaveProperty('start');
          expect(event).toHaveProperty('end');
          expect(event).toHaveProperty('courseId');
          
          // Verify data types
          expect(typeof event.id).toBe('string');
          expect(typeof event.title).toBe('string');
          expect(typeof event.start).toBe('string');
          expect(typeof event.end).toBe('string'); 
          expect(typeof event.courseId).toBe('string');
        }
      });
    });
  });

  describe('POST /api/calendar/events', () => {
    describe('Input Validation', () => {
      it('should return 400 for missing title', async () => {
        const invalidData = {
          start: '2024-01-15T10:00:00Z',
          end: '2024-01-15T11:00:00Z',
          courseId: testCourseId,
          // Missing title
        };

        const request = createMockRequest('POST', invalidData);
        const response = await POST(request);
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Title is required');
      });

      it('should return 400 for missing courseId', async () => {
        const invalidData = {
          title: 'Test Event',
          start: '2024-01-15T10:00:00Z',
          end: '2024-01-15T11:00:00Z',
          // Missing courseId
        };

        const request = createMockRequest('POST', invalidData);
        const response = await POST(request);
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Course ID is required');
      });

      it('should return 400 for invalid date format', async () => {
        const invalidData = {
          title: 'Test Event',
          start: 'invalid-date',
          end: '2024-01-15T11:00:00Z',
          courseId: testCourseId,
        };

        const request = createMockRequest('POST', invalidData);
        const response = await POST(request);
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toContain('Invalid date string for start');
      });
    });

    describe('Business Logic', () => {
      it('should successfully create a new event', async () => {
        const eventData = {
          title: 'New Test Event',
          start: '2024-01-16T10:00:00Z',
          end: '2024-01-16T11:00:00Z',
          description: 'A new test event',
          type: 'lab',
          location: 'Room 202',
          assignedTAs: ['ta3'],
          status: 'tentative',
          instructor: 'Dr. Johnson',
          createdBy: 'instructor',
          notes: 'New test notes',
          courseId: testCourseId,
        };

        const request = createMockRequest('POST', eventData);
        const response = await POST(request);
        
        expect(response.status).toBe(201);
        const data = await response.json();
        
        expect(data).toHaveProperty('id');
        expect(data.title).toBe(eventData.title);
        expect(data.description).toBe(eventData.description);
        expect(data.type).toBe(eventData.type);
        expect(data.location).toBe(eventData.location);
        expect(data.assignedTAs).toEqual(eventData.assignedTAs);
        expect(data.status).toBe(eventData.status);
        expect(data.instructor).toBe(eventData.instructor);
        expect(data.createdBy).toBe(eventData.createdBy);
        expect(data.notes).toBe(eventData.notes);
        expect(data.courseId).toBe(eventData.courseId);

        // Verify event was created in database
        const createdEvent = await db.query.events.findFirst({
          where: eq(events.id, data.id)
        });
        expect(createdEvent).toBeDefined();
        expect(createdEvent!.title).toBe(eventData.title);
        expect(createdEvent!.courseId).toBe(eventData.courseId);

        // Clean up
        await db.delete(events).where(eq(events.id, data.id));
      });

      it('should handle optional fields correctly', async () => {
        const minimalEventData = {
          title: 'Minimal Event',
          start: '2024-01-17T10:00:00Z',
          end: '2024-01-17T11:00:00Z',
          courseId: testCourseId,
          // Only required fields
        };

        const request = createMockRequest('POST', minimalEventData);
        const response = await POST(request);
        
        expect(response.status).toBe(201);
        const data = await response.json();
        
        expect(data.title).toBe(minimalEventData.title);
        expect(data.description).toBeNull();
        expect(data.type).toBeNull();
        expect(data.location).toBeNull();
        expect(data.assignedTAs).toBeNull();
        expect(data.status).toBeNull();
        expect(data.instructor).toBeNull();
        expect(data.createdBy).toBeNull();
        expect(data.notes).toBeNull();

        // Clean up
        await db.delete(events).where(eq(events.id, data.id));
      });
    });
  });

  describe('PUT /api/calendar/events', () => {
    describe('Input Validation', () => {
      it('should return 400 for missing event id', async () => {
        const updateData = {
          title: 'Updated Event',
          start: '2024-01-15T10:00:00Z',
          end: '2024-01-15T11:00:00Z',
          courseId: testCourseId,
          // Missing id
        };

        const request = createMockRequest('PUT', updateData);
        const response = await PUT(request);
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Missing event id');
      });

      it('should return 404 for non-existent event', async () => {
        const nonExistentId = '00000000-0000-0000-0000-000000000000';
        const updateData = {
          id: nonExistentId,
          title: 'Updated Event',
          start: '2024-01-15T10:00:00Z',
          end: '2024-01-15T11:00:00Z',
          courseId: testCourseId,
        };

        const request = createMockRequest('PUT', updateData);
        const response = await PUT(request);
        
        expect(response.status).toBe(404);
        const data = await response.json();
        expect(data.error).toBe('Event not found');
      });
    });

    describe('Business Logic', () => {
      it('should successfully update an existing event', async () => {
        const updateData = {
          id: testEventId,
          title: 'Updated Test Event',
          start: '2024-01-15T11:00:00Z',
          end: '2024-01-15T12:00:00Z',
          description: 'Updated description',
          type: 'tutorial',
          location: 'Room 303',
          assignedTAs: ['ta1', 'ta3'],
          status: 'confirmed',
          instructor: 'Dr. Brown',
          createdBy: 'admin',
          notes: 'Updated notes',
          courseId: testCourseId,
        };

        const request = createMockRequest('PUT', updateData);
        const response = await PUT(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.id).toBe(testEventId);
        expect(data.title).toBe(updateData.title);
        expect(data.description).toBe(updateData.description);
        expect(data.type).toBe(updateData.type);
        expect(data.location).toBe(updateData.location);
        expect(data.assignedTAs).toEqual(updateData.assignedTAs);
        expect(data.status).toBe(updateData.status);
        expect(data.instructor).toBe(updateData.instructor);
        expect(data.createdBy).toBe(updateData.createdBy);
        expect(data.notes).toBe(updateData.notes);

        // Verify event was updated in database
        const updatedEvent = await db.query.events.findFirst({
          where: eq(events.id, testEventId)
        });
        expect(updatedEvent!.title).toBe(updateData.title);
        expect(updatedEvent!.description).toBe(updateData.description);
      });

      it('should handle partial updates', async () => {
        const originalEvent = await db.query.events.findFirst({
          where: eq(events.id, testEventId)
        });

        const updateData = {
          id: testEventId,
          title: 'Partial Update',
        };

        const request = createMockRequest('PUT', updateData);
        const response = await PUT(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.title).toBe(updateData.title);
        expect(data.description).toBe(originalEvent!.description); 
        expect(data.type).toBe(originalEvent!.type);
      });
    });
  });

  describe('DELETE /api/calendar/events', () => {
    describe('Input Validation', () => {
      it('should return 400 for missing event id', async () => {
        const request = createMockRequest('DELETE', {});
        const response = await DELETE(request);
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Missing event id');
      });
    });

    describe('Business Logic', () => {
      it('should successfully delete an existing event', async () => {
        // Create an event to delete
        const [eventToDelete] = await db.insert(events).values({
          title: 'Event to Delete',
          start: new Date('2024-01-18T10:00:00Z'),
          end: new Date('2024-01-18T11:00:00Z'),
          courseId: testCourseId,
        }).returning();

        const request = createMockRequest('DELETE', { id: eventToDelete.id });
        const response = await DELETE(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.success).toBe(true);

        // Verify event was deleted from database
        const deletedEvent = await db.query.events.findFirst({
          where: eq(events.id, eventToDelete.id)
        });
        expect(deletedEvent).toBeUndefined();
      });

      it('should handle non-existent event gracefully', async () => {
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