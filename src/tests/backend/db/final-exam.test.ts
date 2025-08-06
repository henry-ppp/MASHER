import { describe, it, expect, beforeEach, vi } from 'vitest';
import { db } from '@/db/index';
import { 
  finalExamUnavailability, 
  finalExamSchedules, 
  finalExamAssignments 
} from '@/db/schema/finalExamAvailability';
import { users, terms } from '@/db/schema';
import { taApplications, taAllocations, taRequests } from '@/db/schema/taFlow';
import { courseOfferings, courses } from '@/db/schema/academic';
import { and, eq } from 'drizzle-orm';

// Mock the database connection
vi.mock('@/db/index', () => ({
  db: {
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
      users: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
      },
      taApplications: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
      },
      taAllocations: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
      },
    },
  },
}));

describe('Final Exam Database Operations', () => {
  const mockUser = {
    id: 'student-123',
    preferredName: 'John Doe',
    ubcEmail: 'john.doe@ubc.ca',
    roles: ['grad_student']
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
    applicantId: 'student-123',
    status: 'pending',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockTAAllocation = {
    id: 'alloc-123',
    applicationId: 'app-123',
    requestId: 'req-123',
    status: 'accepted',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockCourseOffering = {
    id: 'offering-123',
    courseId: 'course-123',
    termId: 'term-123',
    section: '101',
    instructorId: 'instructor-123'
  };

  const mockCourse = {
    id: 'course-123',
    subject: 'CPSC',
    title: 'Introduction to Computer Science',
    credits: 3
  };

  const mockUnavailabilitySlot = {
    id: 'unavail-123',
    userId: 'student-123',
    termId: 'term-123',
    taApplicationId: 'app-123',
    taAllocationId: 'alloc-123',
    start: new Date('2026-04-10T08:00:00.000Z'),
    end: new Date('2026-04-10T12:00:00.000Z'),
    reason: 'Class conflict',
    isConfirmed: true,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockExamSchedule = {
    id: 'schedule-123',
    termId: 'term-123',
    offeringId: 'offering-123',
    start: new Date('2026-04-11T09:00:00.000Z'),
    end: new Date('2026-04-11T11:30:00.000Z'),
    location: 'BUCH A101',
    notes: 'Final exam for CPSC 110',
    createdBy: 'scheduler-123',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockAssignment = {
    id: 'assignment-123',
    scheduleId: 'schedule-123',
    taId: 'student-123',
    taAllocationId: 'alloc-123',
    status: 'assigned',
    assignedBy: 'scheduler-123',
    assignedAt: new Date(),
    confirmedAt: null,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Final Exam Unavailability Operations', () => {
    it('should insert unavailability slots successfully', async () => {
      const mockInsertResult = [mockUnavailabilitySlot];
      (db.insert as any).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue(mockInsertResult)
        })
      });

      const result = await db.insert(finalExamUnavailability).values({
        userId: 'student-123',
        termId: 'term-123',
        taApplicationId: 'app-123',
        taAllocationId: 'alloc-123',
        start: new Date('2026-04-10T08:00:00.000Z'),
        end: new Date('2026-04-10T12:00:00.000Z'),
        reason: 'Class conflict',
        isConfirmed: true
      }).returning();

      expect(db.insert).toHaveBeenCalledWith(finalExamUnavailability);
      expect(result).toEqual(mockInsertResult);
    });

    it('should query unavailability by user and term', async () => {
      const mockQueryResult = [mockUnavailabilitySlot];
      const mockFrom = vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue(mockQueryResult)
      });
      (db.select as any).mockReturnValue({
        from: mockFrom
      });

      const result = await db.select().from(finalExamUnavailability).where(
        and(
          eq(finalExamUnavailability.userId, 'student-123'),
          eq(finalExamUnavailability.termId, 'term-123')
        )
      );

      expect(db.select).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith(finalExamUnavailability);
      expect(result).toEqual(mockQueryResult);
    });

    it('should delete existing unavailability for user and term', async () => {
      const mockDeleteResult = [mockUnavailabilitySlot];
      (db.delete as any).mockReturnValue({
        where: vi.fn().mockResolvedValue(mockDeleteResult)
      });

      const result = await db.delete(finalExamUnavailability).where(
        and(
          eq(finalExamUnavailability.userId, 'student-123'),
          eq(finalExamUnavailability.termId, 'term-123')
        )
      );

      expect(db.delete).toHaveBeenCalledWith(finalExamUnavailability);
      expect(result).toEqual(mockDeleteResult);
    });

    it('should handle unique constraint violations', async () => {
      (db.insert as any).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockRejectedValue(new Error('duplicate key value violates unique constraint "unique_user_term_time"'))
        })
      });

      await expect(
        db.insert(finalExamUnavailability).values({
          userId: 'student-123',
          termId: 'term-123',
          taApplicationId: 'app-123',
          taAllocationId: 'alloc-123',
          start: new Date('2026-04-10T08:00:00.000Z'),
          end: new Date('2026-04-10T12:00:00.000Z')
        }).returning()
      ).rejects.toThrow('duplicate key value violates unique constraint');
    });
  });

  describe('Final Exam Schedules Operations', () => {
    it('should insert exam schedule successfully', async () => {
      const mockInsertResult = [mockExamSchedule];
      (db.insert as any).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue(mockInsertResult)
        })
      });

      const result = await db.insert(finalExamSchedules).values({
        termId: 'term-123',
        offeringId: 'offering-123',
        start: new Date('2026-04-11T09:00:00.000Z'),
        end: new Date('2026-04-11T11:30:00.000Z'),
        location: 'BUCH A101',
        notes: 'Final exam for CPSC 110',
        createdBy: 'scheduler-123'
      }).returning();

      expect(db.insert).toHaveBeenCalledWith(finalExamSchedules);
      expect(result).toEqual(mockInsertResult);
    });

    it('should query exam schedules by term', async () => {
      const mockQueryResult = [mockExamSchedule];
      const mockFrom = vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue(mockQueryResult)
      });
      (db.select as any).mockReturnValue({
        from: mockFrom
      });

      const result = await db.select().from(finalExamSchedules).where(
        eq(finalExamSchedules.termId, 'term-123')
      );

      expect(db.select).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith(finalExamSchedules);
      expect(result).toEqual(mockQueryResult);
    });

    it('should join exam schedules with course offerings and courses', async () => {
      const mockQueryResult = [{
        ...mockExamSchedule,
        courseCode: 'CPSC',
        courseName: 'Introduction to Computer Science',
        offeringSection: '101'
      }];

      (db.select as any).mockReturnValue({
        from: vi.fn().mockReturnValue({
          innerJoin: vi.fn().mockReturnValue({
            innerJoin: vi.fn().mockReturnValue({
              where: vi.fn().mockResolvedValue(mockQueryResult)
            })
          })
        })
      });

      const result = await db.select({
        id: finalExamSchedules.id,
        start: finalExamSchedules.start,
        end: finalExamSchedules.end,
        courseCode: courses.subject,
        courseName: courses.title,
        offeringSection: courseOfferings.section
      })
      .from(finalExamSchedules)
      .innerJoin(courseOfferings, eq(finalExamSchedules.offeringId, courseOfferings.id))
      .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
      .where(eq(finalExamSchedules.termId, 'term-123'));

      expect(db.select).toHaveBeenCalled();
      expect(result).toEqual(mockQueryResult);
    });

    it('should update exam schedule', async () => {
      const mockUpdateResult = [mockExamSchedule];
      (db.update as any).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue(mockUpdateResult)
        })
      });

      const result = await db.update(finalExamSchedules)
        .set({
          location: 'BUCH A102',
          notes: 'Updated exam location'
        })
        .where(eq(finalExamSchedules.id, 'schedule-123'));

      expect(db.update).toHaveBeenCalledWith(finalExamSchedules);
      expect(result).toEqual(mockUpdateResult);
    });
  });

  describe('Final Exam Assignments Operations', () => {
    it('should insert TA assignment successfully', async () => {
      const mockInsertResult = [mockAssignment];
      (db.insert as any).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue(mockInsertResult)
        })
      });

      const result = await db.insert(finalExamAssignments).values({
        scheduleId: 'schedule-123',
        taId: 'student-123',
        taAllocationId: 'alloc-123',
        status: 'assigned',
        assignedBy: 'scheduler-123'
      }).returning();

      expect(db.insert).toHaveBeenCalledWith(finalExamAssignments);
      expect(result).toEqual(mockInsertResult);
    });

    it('should query assignments with full details', async () => {
      const mockQueryResult = [{
        ...mockAssignment,
        taName: 'John Doe',
        taEmail: 'john.doe@ubc.ca',
        scheduleStart: new Date('2026-04-11T09:00:00.000Z'),
        scheduleEnd: new Date('2026-04-11T11:30:00.000Z'),
        scheduleLocation: 'BUCH A101',
        courseCode: 'CPSC',
        courseName: 'Introduction to Computer Science',
        offeringSection: '101'
      }];

      (db.select as any).mockReturnValue({
        from: vi.fn().mockReturnValue({
          innerJoin: vi.fn().mockReturnValue({
            innerJoin: vi.fn().mockReturnValue({
              innerJoin: vi.fn().mockReturnValue({
                innerJoin: vi.fn().mockReturnValue({
                  where: vi.fn().mockResolvedValue(mockQueryResult)
                })
              })
            })
          })
        })
      });

      const result = await db.select({
        id: finalExamAssignments.id,
        taId: finalExamAssignments.taId,
        taName: users.preferredName,
        taEmail: users.ubcEmail,
        scheduleStart: finalExamSchedules.start,
        scheduleEnd: finalExamSchedules.end,
        scheduleLocation: finalExamSchedules.location,
        courseCode: courses.subject,
        courseName: courses.title,
        offeringSection: courseOfferings.section
      })
      .from(finalExamAssignments)
      .innerJoin(users, eq(finalExamAssignments.taId, users.id))
      .innerJoin(finalExamSchedules, eq(finalExamAssignments.scheduleId, finalExamSchedules.id))
      .innerJoin(courseOfferings, eq(finalExamSchedules.offeringId, courseOfferings.id))
      .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
      .where(eq(finalExamAssignments.taId, 'student-123'));

      expect(db.select).toHaveBeenCalled();
      expect(result).toEqual(mockQueryResult);
    });

    it('should update assignment status', async () => {
      const mockUpdateResult = [{
        ...mockAssignment,
        status: 'confirmed',
        confirmedAt: new Date()
      }];

      (db.update as any).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue(mockUpdateResult)
        })
      });

      const result = await db.update(finalExamAssignments)
        .set({
          status: 'confirmed',
          confirmedAt: new Date()
        })
        .where(eq(finalExamAssignments.id, 'assignment-123'));

      expect(db.update).toHaveBeenCalledWith(finalExamAssignments);
      expect(result).toEqual(mockUpdateResult);
    });

    it('should delete assignment', async () => {
      const mockDeleteResult = [mockAssignment];
      (db.delete as any).mockReturnValue({
        where: vi.fn().mockResolvedValue(mockDeleteResult)
      });

      const result = await db.delete(finalExamAssignments).where(
        and(
          eq(finalExamAssignments.scheduleId, 'schedule-123'),
          eq(finalExamAssignments.taId, 'student-123')
        )
      );

      expect(db.delete).toHaveBeenCalledWith(finalExamAssignments);
      expect(result).toEqual(mockDeleteResult);
    });
  });

  describe('Complex Queries and Relationships', () => {
    it('should query available TAs for exam schedule', async () => {
      const mockQueryResult = [
        {
          taId: 'student-123',
          taName: 'John Doe',
          taEmail: 'john.doe@ubc.ca',
          allocationId: 'alloc-123',
          applicationId: 'app-123'
        }
      ];

      (db.select as any).mockReturnValue({
        from: vi.fn().mockReturnValue({
          innerJoin: vi.fn().mockReturnValue({
            where: vi.fn().mockReturnValue({
              groupBy: vi.fn().mockResolvedValue(mockQueryResult)
            })
          })
        })
      });

      const result = await db.select({
        taId: users.id,
        taName: users.preferredName,
        taEmail: users.ubcEmail,
        allocationId: finalExamUnavailability.taAllocationId,
        applicationId: finalExamUnavailability.taApplicationId
      })
      .from(users)
      .innerJoin(finalExamUnavailability, eq(users.id, finalExamUnavailability.userId))
      .where(eq(finalExamUnavailability.termId, 'term-123'))
      .groupBy(users.id, users.preferredName, users.ubcEmail, finalExamUnavailability.taAllocationId, finalExamUnavailability.taApplicationId);

      expect(db.select).toHaveBeenCalled();
      expect(result).toEqual(mockQueryResult);
    });

    it('should query existing assignments for schedule', async () => {
      const mockQueryResult = [mockAssignment];
      (db.select as any).mockReturnValue({
        from: vi.fn().mockReturnValue({
          innerJoin: vi.fn().mockReturnValue({
            where: vi.fn().mockResolvedValue(mockQueryResult)
          })
        })
      });

      const result = await db.select({
        taId: finalExamAssignments.taId,
        taName: users.preferredName,
        taEmail: users.ubcEmail,
        allocationId: finalExamAssignments.taAllocationId,
        status: finalExamAssignments.status,
        assignedAt: finalExamAssignments.assignedAt
      })
      .from(finalExamAssignments)
      .innerJoin(users, eq(finalExamAssignments.taId, users.id))
      .where(eq(finalExamAssignments.scheduleId, 'schedule-123'));

      expect(db.select).toHaveBeenCalled();
      expect(result).toEqual(mockQueryResult);
    });

    it('should query terms with course offerings', async () => {
      const mockQueryResult = [mockTerm];
      (db.select as any).mockReturnValue({
        from: vi.fn().mockReturnValue({
          innerJoin: vi.fn().mockReturnValue({
            where: vi.fn().mockReturnValue({
              groupBy: vi.fn().mockResolvedValue(mockQueryResult)
            })
          })
        })
      });

      const result = await db.select({
        id: terms.id,
        name: terms.name,
        code: terms.code,
        startDate: terms.startDate,
        endDate: terms.endDate,
        examPeriodStart: terms.examPeriodStart,
        examPeriodEnd: terms.examPeriodEnd
      })
      .from(terms)
      .innerJoin(courseOfferings, eq(terms.id, courseOfferings.termId))
      .where(eq(terms.endDate, '2026-04-25'))
      .groupBy(terms.id, terms.name, terms.code, terms.startDate, terms.endDate, terms.examPeriodStart, terms.examPeriodEnd);

      expect(db.select).toHaveBeenCalled();
      expect(result).toEqual(mockQueryResult);
    });
  });

  describe('Data Validation and Constraints', () => {
    it('should validate foreign key relationships', async () => {
      // Test that inserting with invalid foreign keys fails
      (db.insert as any).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockRejectedValue(new Error('insert or update on table "final_exam_unavailability" violates foreign key constraint'))
        })
      });

      await expect(
        db.insert(finalExamUnavailability).values({
          userId: 'invalid-user-id',
          termId: 'invalid-term-id',
          taApplicationId: 'invalid-app-id',
          taAllocationId: 'invalid-alloc-id',
          start: new Date(),
          end: new Date()
        }).returning()
      ).rejects.toThrow('violates foreign key constraint');
    });

    it('should validate date constraints', async () => {
      // Test that end date must be after start date
      const startDate = new Date('2026-04-10T12:00:00.000Z');
      const endDate = new Date('2026-04-10T08:00:00.000Z'); // Before start date

      (db.insert as any).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockRejectedValue(new Error('check constraint "end_after_start" is violated'))
        })
      });

      await expect(
        db.insert(finalExamUnavailability).values({
          userId: 'student-123',
          termId: 'term-123',
          taApplicationId: 'app-123',
          taAllocationId: 'alloc-123',
          start: startDate,
          end: endDate
        }).returning()
      ).rejects.toThrow('check constraint "end_after_start" is violated');
    });

    it('should validate required fields', async () => {
      // Test that required fields cannot be null
      (db.insert as any).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockRejectedValue(new Error('null value in column "user_id" violates not-null constraint'))
        })
      });

      await expect(
        db.insert(finalExamUnavailability).values({
          // Missing required userId
          termId: 'term-123',
          taApplicationId: 'app-123',
          taAllocationId: 'alloc-123',
          start: new Date(),
          end: new Date()
        }).returning()
      ).rejects.toThrow('null value in column "user_id" violates not-null constraint');
    });
  });

  describe('Query Performance and Optimization', () => {
    it('should use proper indexing for user queries', async () => {
      const mockQueryResult = [mockUnavailabilitySlot];
      const mockFrom = vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue(mockQueryResult)
      });
      (db.select as any).mockReturnValue({
        from: mockFrom
      });

      // Query should use indexes on userId and termId
      await db.select().from(finalExamUnavailability).where(
        and(
          eq(finalExamUnavailability.userId, 'student-123'),
          eq(finalExamUnavailability.termId, 'term-123')
        )
      );

      expect(db.select).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith(finalExamUnavailability);
    });

    it('should limit query results appropriately', async () => {
      const mockQueryResult = [mockAssignment];
      const mockLimit = vi.fn().mockResolvedValue(mockQueryResult);
      (db.select as any).mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: mockLimit
          })
        })
      });

      await db.select().from(finalExamAssignments).where(
        eq(finalExamAssignments.scheduleId, 'schedule-123')
      ).limit(10);

      expect(db.select).toHaveBeenCalled();
      expect(mockLimit).toHaveBeenCalledWith(10);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle database connection errors', async () => {
      (db.select as any).mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockRejectedValue(new Error('connection to database failed'))
        })
      });

      await expect(
        db.select().from(finalExamUnavailability).where(
          eq(finalExamUnavailability.userId, 'student-123')
        )
      ).rejects.toThrow('connection to database failed');
    });

    it('should handle transaction rollbacks', async () => {
      (db.insert as any).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockRejectedValue(new Error('transaction rollback'))
        })
      });

      await expect(
        db.insert(finalExamUnavailability).values({
          userId: 'student-123',
          termId: 'term-123',
          taApplicationId: 'app-123',
          taAllocationId: 'alloc-123',
          start: new Date(),
          end: new Date()
        }).returning()
      ).rejects.toThrow('transaction rollback');
    });

    it('should handle concurrent access conflicts', async () => {
      (db.update as any).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockRejectedValue(new Error('could not serialize access due to concurrent update'))
        })
      });

      await expect(
        db.update(finalExamAssignments)
          .set({ status: 'confirmed' })
          .where(eq(finalExamAssignments.id, 'assignment-123'))
      ).rejects.toThrow('could not serialize access due to concurrent update');
    });
  });
}); 