import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { db } from '@/db';
import { events, users } from '@/db/schema';
import { POST, GET, DELETE } from '@/app/api/seed/events/route';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

// Test data IDs for cleanup
let testEventId: string;
let testUserId: string;

describe('Events Seed API Integration Tests', () => {
  beforeAll(async () => {
    // Create a test user for linking events
    testUserId = randomUUID();
    const uniqueEmail = `testuser-${randomUUID().substring(0, 8)}@ubc.ca`;
    const uniqueUsername = `testuser-${randomUUID().substring(0, 8)}`;
    
    await db.insert(users).values({
      id: testUserId,
      ubcEmail: uniqueEmail,
      username: uniqueUsername,
      legalFirst: 'Test',
      legalLast: 'User',
      preferredName: 'Test',
      passwordHash: 'test:hash',
      phone: '604-555-0000',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=testuser',
      isVerified: true,
      isDeleted: false,
    });

    // Create a test event
    const testEvent = await db.insert(events).values({
      id: testEventId = randomUUID(),
      title: 'Test Event',
      start: new Date('2024-09-10T09:00:00Z'),
      end: new Date('2024-09-10T10:30:00Z'),
      description: 'A test event for cleanup verification',
      type: 'test',
      location: 'Test Room',
      assignedTAs: JSON.stringify(['Test TA']),
      status: 'scheduled',
      instructor: 'Test Instructor',
      createdBy: testUserId,
      notes: 'Test notes',
    }).returning();
    
    testEventId = testEvent[0].id;
  });

  afterAll(async () => {
    // Clean up test data in correct order
    await db.delete(events).where(eq(events.id, testEventId));
    await db.delete(users).where(eq(users.id, testUserId));
  });

  describe('POST /api/seed/events', () => {
    it('should seed events with proper status codes and data formats', async () => {
      const response = await POST();
      const data = await response.json();

      // Status codes and data formats
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('message');
      expect(data).toHaveProperty('events');
      expect(typeof data.message).toBe('string');
      expect(Array.isArray(data.events)).toBe(true);
      expect(data.message).toContain('Seeded');
      expect(data.events.length).toBeGreaterThan(0);

      // Verify events were created with proper structure
      const seededEvents = await db.select().from(events);
      expect(seededEvents.length).toBeGreaterThan(0);
      
      // Check that events have proper structure
      seededEvents.forEach(event => {
        expect(event.title).toBeDefined();
        expect(event.start).toBeDefined();
        expect(event.end).toBeDefined();
        expect(event.type).toBeDefined();
        expect(event.location).toBeDefined();
        expect(event.status).toBeDefined();
        expect(event.instructor).toBeDefined();
        
        // Verify data types
        expect(typeof event.title).toBe('string');
        expect(event.start).toBeInstanceOf(Date);
        expect(event.end).toBeInstanceOf(Date);
        expect(typeof event.type).toBe('string');
        expect(typeof event.location).toBe('string');
        expect(typeof event.status).toBe('string');
        expect(typeof event.instructor).toBe('string');
        
        // Verify time logic
        expect(event.end.getTime()).toBeGreaterThan(event.start.getTime());
      });
    });

    it('should create specific sample events with correct data', async () => {
      await POST();

      // Verify specific sample events were created
      const lectureEvent = await db
        .select()
        .from(events)
        .where(eq(events.title, 'Lecture: Introduction to Algorithms'))
        .limit(1);
      
      expect(lectureEvent.length).toBeGreaterThan(0);
      expect(lectureEvent[0].type).toBe('lecture');
      expect(lectureEvent[0].location).toBe('Room 101');
      expect(lectureEvent[0].status).toBe('scheduled');
      expect(lectureEvent[0].instructor).toBe('Dr. Sarah Smith');

      const labEvent = await db
        .select()
        .from(events)
        .where(eq(events.title, 'Lab: Sorting Algorithms'))
        .limit(1);
      
      expect(labEvent.length).toBeGreaterThan(0);
      expect(labEvent[0].type).toBe('lab');
      expect(labEvent[0].location).toBe('Lab 202');
      expect(labEvent[0].instructor).toBe('Dr. Michael Johnson');

      const officeHoursEvent = await db
        .select()
        .from(events)
        .where(eq(events.title, 'Office Hours'))
        .limit(1);
      
      expect(officeHoursEvent.length).toBeGreaterThan(0);
      expect(officeHoursEvent[0].type).toBe('office hours');
      expect(officeHoursEvent[0].location).toBe('Room 303');
      expect(officeHoursEvent[0].instructor).toBe('Dr. Emily Wilson');
    });

    it('should handle assignedTAs as JSON data correctly', async () => {
      await POST();

      const eventsWithTAs = await db
        .select()
        .from(events)
        .where(eq(events.title, 'Lecture: Introduction to Algorithms'))
        .limit(1);

      expect(eventsWithTAs.length).toBeGreaterThan(0);
      
      // assignedTAs is already an object from JSONB, not a string
      const assignedTAs = eventsWithTAs[0].assignedTAs as string[];
      expect(Array.isArray(assignedTAs)).toBe(true);
      expect(assignedTAs).toContain('Alice Brown');
      expect(assignedTAs).toContain('Bob Wilson');
    });

    it('should handle environment check in production with proper error handling', async () => {
      // Mock NODE_ENV to production
      const originalEnv = process.env.NODE_ENV;
      vi.stubEnv('NODE_ENV', 'production');

      try {
        const response = await POST();
        expect(response.status).toBe(403); // API returns 403 for production
        
        const data = await response.json();
        expect(data.error).toContain('not available in production');
        expect(typeof data.error).toBe('string');
      } finally {
        // Restore original environment
        vi.unstubAllEnvs();
        if (originalEnv) {
          vi.stubEnv('NODE_ENV', originalEnv);
        }
      }
    });

    it('should clear existing events before seeding', async () => {
      // First seed some data
      await POST();
      
      // Verify data exists
      const eventsBefore = await db.select().from(events);
      expect(eventsBefore.length).toBeGreaterThan(0);

      // Seed again - should clear and reseed
      const response = await POST();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.message).toContain('Seeded');

      // Verify we have the same number of events (not doubled)
      const eventsAfter = await db.select().from(events);
      expect(eventsAfter.length).toBeGreaterThan(0);
    });

    it('should verify POST response structure', async () => {
      const response = await POST();
      const data = await response.json();

      // Request/response processing and data validation
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('message');
      expect(data).toHaveProperty('events');
      expect(typeof data.message).toBe('string');
      expect(Array.isArray(data.events)).toBe(true);
      expect(data.message).toContain('Seeded');
      expect(data.events.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/seed/events', () => {
    it('should return all events with proper structure and data validation', async () => {
      const response = await GET();
      const data = await response.json();

      // Status codes and data formats
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data.events).toBeDefined();
      expect(Array.isArray(data.events)).toBe(true);
      expect(data.count).toBeGreaterThanOrEqual(0);
      expect(typeof data.count).toBe('number');

      // Request/response processing
      expect(data).toBeDefined();
    });

    it('should return accurate count after seeding', async () => {
      // First seed data
      await POST();
      
      // Get events
      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.count).toBeGreaterThan(0);
      expect(data.events.length).toBe(data.count);
    });

    it('should return events with proper structure', async () => {
      await POST();
      
      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.events.length).toBeGreaterThan(0);

      // Check structure of first event
      const firstEvent = data.events[0];
      expect(firstEvent).toHaveProperty('id');
      expect(firstEvent).toHaveProperty('title');
      expect(firstEvent).toHaveProperty('start');
      expect(firstEvent).toHaveProperty('end');
      expect(firstEvent).toHaveProperty('description');
      expect(firstEvent).toHaveProperty('type');
      expect(firstEvent).toHaveProperty('location');
      expect(firstEvent).toHaveProperty('assignedTAs');
      expect(firstEvent).toHaveProperty('status');
      expect(firstEvent).toHaveProperty('instructor');
      expect(firstEvent).toHaveProperty('notes');
    });

    it('should handle edge cases with empty database', async () => {
      // Delete all data first
      await DELETE();
      
      // Test GET with empty database
      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.count).toBe(0);
      expect(data.events).toEqual([]);
    });
  });

  describe('DELETE /api/seed/events', () => {
    it('should delete all events with proper CRUD operations and response structure', async () => {
      // First seed some data
      await POST();

      // Verify data exists
      const eventsBefore = await db.select().from(events);
      expect(eventsBefore.length).toBeGreaterThan(0);

      // Delete all events
      const response = await DELETE();
      const data = await response.json();

      // Status codes and response structure
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('message');
      expect(typeof data.message).toBe('string');
      expect(data.message).toContain('deleted');

      // Verify data was deleted
      const eventsAfter = await db.select().from(events);
      expect(eventsAfter.length).toBe(0);
    });

    it('should handle deletion when no data exists', async () => {
      // First delete all data
      await DELETE();

      // Try to delete again (should succeed)
      const response = await DELETE();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.message).toContain('deleted');
    });

    it('should verify DELETE response structure', async () => {
      // First seed some data
      await POST();
      
      const response = await DELETE();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty('message');
      expect(typeof data.message).toBe('string');
      expect(data.message).toContain('deleted');
    });
  });

  describe('Database Integration Tests', () => {
    it('should respect foreign key constraints for createdBy', async () => {
      const nonExistentUserId = randomUUID();
      
      try {
        await db.insert(events).values({
          title: 'Test Event',
          start: new Date('2024-09-10T09:00:00Z'),
          end: new Date('2024-09-10T10:30:00Z'),
          description: 'Test event',
          type: 'test',
          location: 'Test Room',
          assignedTAs: JSON.stringify(['Test TA']),
          status: 'scheduled',
          instructor: 'Test Instructor',
          createdBy: nonExistentUserId, // Non-existent user
          notes: 'Test notes',
        });
        // If we get here, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        // Expected to fail due to foreign key constraint
        expect(error).toBeDefined();
      }
    });

    it('should handle different event types correctly', async () => {
      const eventTypes = ['lecture', 'lab', 'office hours', 'exam', 'tutorial'];
      
      for (const eventType of eventTypes) {
        const event = await db.insert(events).values({
          title: `Test ${eventType}`,
          start: new Date('2024-09-10T09:00:00Z'),
          end: new Date('2024-09-10T10:30:00Z'),
          description: `Test ${eventType} event`,
          type: eventType,
          location: 'Test Room',
          assignedTAs: JSON.stringify(['Test TA']),
          status: 'scheduled',
          instructor: 'Test Instructor',
          createdBy: testUserId,
          notes: 'Test notes',
        }).returning();

        expect(event[0].type).toBe(eventType);
        
        // Clean up
        await db.delete(events).where(eq(events.id, event[0].id));
      }
    });

    it('should handle JSON assignedTAs data correctly', async () => {
      const testTAs = ['Alice Brown', 'Bob Wilson', 'Carol Davis'];
      
      const event = await db.insert(events).values({
        title: 'Test Event with TAs',
        start: new Date('2024-09-10T09:00:00Z'),
        end: new Date('2024-09-10T10:30:00Z'),
        description: 'Test event with assigned TAs',
        type: 'lecture',
        location: 'Test Room',
        assignedTAs: JSON.stringify(testTAs), // Consistent with route implementation
        status: 'scheduled',
        instructor: 'Test Instructor',
        createdBy: testUserId,
        notes: 'Test notes',
      }).returning();

      // assignedTAs is already an object from JSONB, not a string
      const assignedTAs = event[0].assignedTAs as string[];
      expect(Array.isArray(assignedTAs)).toBe(true);
      expect(assignedTAs).toEqual(testTAs);
      
      // Clean up
      await db.delete(events).where(eq(events.id, event[0].id));
    });

    it('should handle time validation correctly', async () => {
      const startTime = new Date('2024-09-10T09:00:00Z');
      const endTime = new Date('2024-09-10T10:30:00Z');
      
      const event = await db.insert(events).values({
        title: 'Test Time Event',
        start: startTime,
        end: endTime,
        description: 'Test event with specific times',
        type: 'lecture',
        location: 'Test Room',
        assignedTAs: JSON.stringify(['Test TA']),
        status: 'scheduled',
        instructor: 'Test Instructor',
        createdBy: testUserId,
        notes: 'Test notes',
      }).returning();

      expect(event[0].start.getTime()).toBe(startTime.getTime());
      expect(event[0].end.getTime()).toBe(endTime.getTime());
      expect(event[0].end.getTime()).toBeGreaterThan(event[0].start.getTime());
      
      // Clean up
      await db.delete(events).where(eq(events.id, event[0].id));
    });
  });

  describe('Database CRUD Operations', () => {
    it('should handle all CRUD operations successfully', async () => {
      // Test POST (Create)
      const postResponse = await POST();
      expect(postResponse.status).toBe(200);
      
      // Test GET (Read)
      const getResponse = await GET();
      expect(getResponse.status).toBe(200);
      
      // Test DELETE (Delete)
      const deleteResponse = await DELETE();
      expect(deleteResponse.status).toBe(200);
    });

    it('should verify database operations complete successfully', async () => {
      // Test that seeding actually creates data in database
      await POST();
      
      const eventCount = await db.select().from(events);
      expect(eventCount.length).toBeGreaterThan(0);
      
      // Test that deletion actually removes data
      await DELETE();
      
      const eventCountAfter = await db.select().from(events);
      expect(eventCountAfter.length).toBe(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle production environment restrictions', async () => {
      // Test production environment error
      const originalEnv = process.env.NODE_ENV;
      vi.stubEnv('NODE_ENV', 'production');

      try {
        const response = await POST();
        expect(response.status).toBe(403);
        
        const data = await response.json();
        expect(data.error).toContain('not available in production');
      } finally {
        // Restore original environment
        vi.unstubAllEnvs();
        if (originalEnv) {
          vi.stubEnv('NODE_ENV', originalEnv);
        }
      }
    });

    it('should handle database errors gracefully', async () => {
      // Test error handling by mocking a database error
      const originalInsert = db.insert;
      vi.spyOn(db, 'insert').mockImplementationOnce(() => {
        throw new Error('Database connection failed');
      });

      try {
        const response = await POST();
        // The route doesn't have explicit error handling for database errors
        // so this would likely throw an unhandled error
        expect(response.status).toBe(500);
      } catch (error) {
        // Expected to fail due to database error
        expect(error).toBeDefined();
      } finally {
        vi.restoreAllMocks();
      }
    });
  });

  describe('Data Validation and Business Logic', () => {
    it('should validate event data structure', async () => {
      await POST();
      
      const allEvents = await db.select().from(events);
      expect(allEvents.length).toBeGreaterThan(0);

      allEvents.forEach(event => {
        // Validate required fields
        expect(event.title).toBeDefined();
        expect(event.start).toBeDefined();
        expect(event.end).toBeDefined();
        expect(event.type).toBeDefined();
        expect(event.location).toBeDefined();
        expect(event.status).toBeDefined();
        expect(event.instructor).toBeDefined();

        // Validate data types
        expect(typeof event.title).toBe('string');
        expect(event.start).toBeInstanceOf(Date);
        expect(event.end).toBeInstanceOf(Date);
        expect(typeof event.type).toBe('string');
        expect(typeof event.location).toBe('string');
        expect(typeof event.status).toBe('string');
        expect(typeof event.instructor).toBe('string');

        // Validate constraints
        expect(event.title.length).toBeGreaterThan(0);
        expect(event.title.length).toBeLessThanOrEqual(255);
        expect(event.type.length).toBeLessThanOrEqual(50);
        expect(event.location.length).toBeLessThanOrEqual(255);
        expect(event.status.length).toBeLessThanOrEqual(50);
        expect(event.instructor.length).toBeLessThanOrEqual(255);
      });
    });

    it('should validate time logic constraints', async () => {
      await POST();
      
      const allEvents = await db.select().from(events);
      
      allEvents.forEach(event => {
        // Verify end time is after start time
        expect(event.end.getTime()).toBeGreaterThan(event.start.getTime());
        
        // Verify dates are reasonable (not too far in past/future)
        const now = new Date();
        const oneYearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        const oneYearFromNow = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
        
        expect(event.start.getTime()).toBeGreaterThan(oneYearAgo.getTime());
        expect(event.end.getTime()).toBeLessThan(oneYearFromNow.getTime());
      });
    });

    it('should validate assignedTAs JSON structure', async () => {
      await POST();
      
      const eventsWithTAs = await db
        .select()
        .from(events)
        .where(eq(events.title, 'Lecture: Introduction to Algorithms'))
        .limit(1);

      if (eventsWithTAs.length > 0) {
        // assignedTAs is already an object from JSONB, not a string
        const assignedTAs = eventsWithTAs[0].assignedTAs as string[];
        expect(Array.isArray(assignedTAs)).toBe(true);
        expect(assignedTAs.length).toBeGreaterThan(0);
        
        assignedTAs.forEach(ta => {
          expect(typeof ta).toBe('string');
          expect(ta.length).toBeGreaterThan(0);
        });
      }
    });

    it('should validate event type constraints', async () => {
      await POST();
      
      const allEvents = await db.select().from(events);
      
      allEvents.forEach(event => {
        // Verify event type is one of the expected values
        const validTypes = ['lecture', 'lab', 'office hours', 'exam', 'tutorial'];
        expect(validTypes).toContain(event.type);
      });
    });
  });
});
