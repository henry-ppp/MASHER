import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '../../db/db';
import { users, roles, taApplications, taRequests, courseOfferings, terms, courses, taAllocations, auditLogs, documents, instructors } from '../../db/schema';
import { eq, and } from 'drizzle-orm';

// Generate valid UUID format
const generateValidUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Generate unique test data for each test
const createTestData = () => {
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substr(2, 4);
  
  const testUsers = [
    {
      id: generateValidUUID(),
      ubcEmail: `integrity.test1.${timestamp}@ubc.ca`,
      username: `integritytest1${randomSuffix}`,
      legalFirst: 'Integrity',
      legalLast: 'Test1',
      preferredName: 'Int1',
      passwordHash: 'hashedpassword123',
      phone: '+1-604-555-0106',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=int1',
      isVerified: true,
      isDeleted: false
    },
    {
      id: generateValidUUID(),
      ubcEmail: `integrity.test2.${timestamp}@ubc.ca`,
      username: `integritytest2${randomSuffix}`,
      legalFirst: 'Integrity',
      legalLast: 'Test2',
      preferredName: 'Int2',
      passwordHash: 'hashedpassword456',
      phone: '+1-604-555-0107',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=int2',
      isVerified: true,
      isDeleted: false
    }
  ];

  const testTerms = [
    {
      id: generateValidUUID(),
      code: `2024-25-W1-${randomSuffix}`,
      name: 'Winter Term 1, 2024-25 Session',
      startDate: new Date('2024-09-02'),
      endDate: new Date('2024-12-19'),
      applicationDeadline: new Date('2024-08-15')
    }
  ];

  const testCourses = [
    {
      id: generateValidUUID(),
      subject: 'CPSC',
      number: '110',
      title: 'Computation, Programs, and Programming',
      description: 'Fundamental program and computation structures.'
    }
  ];

  // Create offerings after terms and courses are defined with their IDs
  const testOfferings = [
    {
      id: generateValidUUID(),
      courseId: testCourses[0].id,
      termId: testTerms[0].id,
      section: '001',
      seats: 200,
      status: 'open' as const,
      startDate: '2024-09-02',
      endDate: '2024-12-19',
      syllabusUrl: null,
      isDeleted: false,
      deletedAt: null,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  const testRequests = [
    {
      id: generateValidUUID(),
      offeringId: testOfferings[0].id,
      requestedBy: testUsers[0].id,
      status: 'submitted' as const,
      numberOfTAs: 3,
      totalHours: 30,
      requiredSkills: ['Java', 'Python'],
      requestedAt: new Date(),
      isDeleted: false,
      deletedAt: null,
      updatedAt: new Date()
    }
  ];

  const testApplications = [
    {
      id: generateValidUUID(),
      applicantId: testUsers[1].id,
      cvUrl: 'https://example.com/cv/test.pdf',
      coverLetter: 'Test cover letter',
      status: 'pending' as const,
      reviewedBy: null,
      reviewedAt: null,
      appliedAt: new Date(),
      totalAssignedHours: 0
    }
  ];

  return { testUsers, testTerms, testCourses, testOfferings, testRequests, testApplications };
};

describe('Data Integrity Tests', () => {
  describe('Integration Testing (I)', () => {
    beforeEach(async () => {
      // Clean up test data in correct order (respect foreign keys)
      try {
        await db.delete(taAllocations);
        await db.delete(taApplications);
        await db.delete(taRequests);
        await db.delete(auditLogs);
        await db.delete(documents);
        await db.delete(instructors);
        await db.delete(roles);
        await db.delete(users);
        await db.delete(courseOfferings);
        await db.delete(courses);
        await db.delete(terms);
      } catch (error) {
        console.log('Cleanup warning:', error.message);
      }
    });

    afterEach(async () => {
      // Clean up after tests in correct order (respect foreign keys)
      try {
        await db.delete(taAllocations);
        await db.delete(taApplications);
        await db.delete(taRequests);
        await db.delete(auditLogs);
        await db.delete(documents);
        await db.delete(instructors);
        await db.delete(roles);
        await db.delete(users);
        await db.delete(courseOfferings);
        await db.delete(courses);
        await db.delete(terms);
      } catch (error) {
        // Ignore cleanup errors - tables might be empty
        console.log('Cleanup warning:', error.message);
      }
    });

    it('should maintain referential integrity for foreign key relationships', async () => {
      const { testUsers, testTerms, testCourses, testOfferings } = createTestData();
      
      // Insert base data
      await db.insert(terms).values(testTerms);
      await db.insert(courses).values(testCourses);
      await db.insert(users).values(testUsers);
      await db.insert(courseOfferings).values(testOfferings);

      // Test that foreign key relationships are maintained
      const offering = await db.select().from(courseOfferings).where(eq(courseOfferings.id, testOfferings[0].id));
      expect(offering).toHaveLength(1);
      expect(offering[0].courseId).toBe(testCourses[0].id);
      expect(offering[0].termId).toBe(testTerms[0].id);
    });

    it('should enforce cascade delete operations correctly', async () => {
      const { testUsers, testTerms, testCourses, testOfferings, testRequests } = createTestData();
      
      // Insert data with relationships in correct order
      await db.insert(terms).values(testTerms);
      await db.insert(courses).values(testCourses);
      await db.insert(users).values(testUsers);
      await db.insert(courseOfferings).values(testOfferings);
      await db.insert(taRequests).values(testRequests);

      // Delete parent record (course offering)
      await db.delete(courseOfferings).where(eq(courseOfferings.id, testOfferings[0].id));

      // Verify cascade delete worked
      const remainingRequests = await db.select().from(taRequests).where(eq(taRequests.offeringId, testOfferings[0].id));
      expect(remainingRequests).toHaveLength(0);
    });

    it('should maintain data consistency during concurrent operations', async () => {
      const { testUsers, testTerms, testCourses, testOfferings } = createTestData();
      
      // Insert base data
      await db.insert(users).values(testUsers);
      await db.insert(terms).values(testTerms);
      await db.insert(courses).values(testCourses);
      await db.insert(courseOfferings).values(testOfferings);

      // Verify data was inserted before concurrent operations
      const initialUser = await db.select().from(users).where(eq(users.id, testUsers[0].id));
      const initialOffering = await db.select().from(courseOfferings).where(eq(courseOfferings.id, testOfferings[0].id));
      
      expect(initialUser).toHaveLength(1);
      expect(initialOffering).toHaveLength(1);

      // Simulate concurrent operations using a single transaction to ensure consistency
      const results = await db.transaction(async (tx) => {
        const operations = [
          // Operation 1: Update user
          tx.update(users)
            .set({ updatedAt: new Date() })
            .where(eq(users.id, testUsers[0].id)),
          
          // Operation 2: Read user data
          tx.select().from(users).where(eq(users.id, testUsers[0].id)),
          
          // Operation 3: Read course offering data
          tx.select().from(courseOfferings).where(eq(courseOfferings.id, testOfferings[0].id))
        ];
          // Execute operations concurrently within the transaction
        return await Promise.all(operations);
      });

      // Verify data integrity is maintained
      expect(results).toHaveLength(3);
      
      // Check that user update was successful
      expect(results[0]).toBeDefined();
  
      expect(results[1]).toHaveLength(1);
      expect(results[1][0].id).toBe(testUsers[0].id);
      
      expect(results[2]).toHaveLength(1);
      expect(results[2][0].id).toBe(testOfferings[0].id);
    });

    it('should handle transaction rollback correctly', async () => {
      const { testUsers, testTerms, testCourses, testOfferings } = createTestData();
      
      // Insert base data
      await db.insert(users).values(testUsers);
      await db.insert(terms).values(testTerms);
      await db.insert(courses).values(testCourses);

      // Test transaction rollback
      try {
        await db.transaction(async (tx) => {
          // Insert valid data
          await tx.insert(courseOfferings).values(testOfferings);
          
          // Try to insert invalid data.
          await tx.insert(courseOfferings).values({
            courseId: 'invalid-course-id', 
            termId: 'invalid-term-id', 
            section: '002',
            seats: 200,
            status: 'open' as const,
            startDate: '2024-09-02',
            endDate: '2024-12-19',
            syllabusUrl: null,
            isDeleted: false,
            deletedAt: null,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        });
      } catch (error) {
        expect(error).toBeDefined();
      }
      const offerings = await db.select().from(courseOfferings).where(eq(courseOfferings.id, testOfferings[0].id));
      expect(offerings).toHaveLength(0);
    });

    it('should handle role assignments correctly', async () => {
      const { testUsers } = createTestData();
      
      // Insert user first
      await db.insert(users).values(testUsers[0]);

      // Insert role assignment
      await db.insert(roles).values({
        userId: testUsers[0].id,
        role: 'student' as const,
        assignedBy: null,
        assignedAt: new Date()
      });

      // Verify role was assigned
      const userRoles = await db.select().from(roles).where(eq(roles.userId, testUsers[0].id));
      expect(userRoles).toHaveLength(1);
      expect(userRoles[0].role).toBe('student');
    });
  });
}); 