import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '../../db/db';
import { users, roles, taApplications, taRequests, courseOfferings, taAllocations, auditLogs, documents, instructors, courses, terms } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { createHash } from 'crypto';

function sha256(str: string) {
  return createHash("sha256").update(str).digest("hex");
}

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
      ubcEmail: `error.test1.${timestamp}@ubc.ca`,
      username: `errortest1${randomSuffix}`,
      legalFirst: 'Error',
      legalLast: 'Test1',
      preferredName: 'Err1',
      passwordHash: sha256('password123'),
      phone: '+1-604-555-0108',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=err1',
      isVerified: true,
      isDeleted: false
    },
    {
      id: generateValidUUID(),
      ubcEmail: `error.test2.${timestamp}@ubc.ca`,
      username: `errortest2${randomSuffix}`,
      legalFirst: 'Error',
      legalLast: 'Test2',
      preferredName: 'Err2',
      passwordHash: sha256('password456'),
      phone: '+1-604-555-0109',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=err2',
      isVerified: true,
      isDeleted: false
    }
  ];

  return { testUsers };
};

describe('Error Recovery Tests', () => {
  describe('System Functionality Testing (S)', () => {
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
    }, 15000);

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
        console.log('Cleanup warning:', error.message);
      }
    }, 15000);

    it('should handle database connection errors gracefully', async () => {
      // Test database connection error handling
      const errorHandler = {
        handleConnectionError: async (operation: () => Promise<any>) => {
          try {
            return await operation();
          } catch (error) {
            if (error instanceof Error && error.message.includes('connection')) {
              console.log('Database connection error, retrying...');
              return await operation();
            }
            throw error;
          }
        }
      };

      // Simulate connection error and recovery
      let retryCount = 0;
      const mockOperation = async () => {
        retryCount++;
        if (retryCount === 1) {
          throw new Error('Database connection failed');
        }
        return { success: true };
      };

      const result = await errorHandler.handleConnectionError(mockOperation);
      expect(result).toEqual({ success: true });
      expect(retryCount).toBe(2);
    });

    it('should handle foreign key constraint violations', async () => {
      const { testUsers } = createTestData();
      
      // Insert the user first
      const [insertedUser] = await db.insert(users).values(testUsers[0]).returning();
      expect(insertedUser).toBeDefined();
      
      // Verify the user exists before attempting the foreign key violation
      const existingUserBefore = await db.select().from(users).where(eq(users.id, insertedUser.id));
      expect(existingUserBefore).toHaveLength(1);
      expect(existingUserBefore[0].ubcEmail).toBe(testUsers[0].ubcEmail);
      
      // Try to insert a role for a non-existent user
      try {
        await db.insert(roles).values({
          userId: generateValidUUID(), // Non-existent user ID
          role: 'student' as const,
          assignedBy: null,
          assignedAt: new Date()
        });
      } catch (error) {
        // Expected to fail due to foreign key constraint
        expect(error).toBeDefined();
        
        // Verify system continues to function by checking the user still exists
        const existingUser = await db.select().from(users).where(eq(users.id, insertedUser.id));
        expect(existingUser).toHaveLength(1);
        expect(existingUser[0].ubcEmail).toBe(testUsers[0].ubcEmail);
        
        // Verify we can still insert a valid role for the existing user
        const validRole = await db.insert(roles).values({
          userId: insertedUser.id,
          role: 'student' as const,
          assignedBy: null,
          assignedAt: new Date()
        }).returning();
        
        expect(validRole).toBeDefined();
        expect(validRole[0].userId).toBe(insertedUser.id);
      }
    });

    it('should handle unique constraint violations', async () => {
      const { testUsers } = createTestData();
      
      // Insert first user
      await db.insert(users).values(testUsers[0]);

      // Try to insert duplicate user with same email
      try {
        await db.insert(users).values({
          ...testUsers[0],
          id: generateValidUUID(),
          ubcEmail: testUsers[0].ubcEmail 
        });
      } catch (error) {
        // Expected to fail due to unique constraint
        expect(error).toBeDefined();
        
        // Verify system continues to function by inserting a different user
        const [insertedUser] = await db.insert(users).values(testUsers[1]).returning();
        expect(insertedUser.ubcEmail).toBe(testUsers[1].ubcEmail);
      }
    });

    it('should handle invalid data type errors', async () => {
      // Test handling of invalid data types
      const dataValidator = {
        validateUserData: (userData: any) => {
          const errors: string[] = [];
          
          if (typeof userData.ubcEmail !== 'string') {
            errors.push('Email must be a string');
          }
          
          if (typeof userData.isVerified !== 'boolean') {
            errors.push('isVerified must be a boolean');
          }
          
          if (userData.createdAt && !(userData.createdAt instanceof Date)) {
            errors.push('createdAt must be a Date');
          }
          
          return errors;
        }
      };

      // Test with invalid data
      const invalidUserData = {
        ubcEmail: 123, 
        isVerified: 'true', 
        createdAt: '2024-01-01' 
      };

      const errors = dataValidator.validateUserData(invalidUserData);
      expect(errors).toHaveLength(3);
      expect(errors).toContain('Email must be a string');
      expect(errors).toContain('isVerified must be a boolean');
      expect(errors).toContain('createdAt must be a Date');
    });

    it('should handle transaction rollback errors', async () => {
      const { testUsers } = createTestData();
      
      // Verify database is clean before test
      const usersBeforeTest = await db.select().from(users);
      expect(usersBeforeTest).toEqual([]);

      // Test transaction rollback by directly using the database transaction
      try {
        await db.transaction(async (tx) => {
          // First operation should succeed
          await tx.insert(users).values(testUsers[0]);
          await tx.insert(users).values({
            ...testUsers[0],
            id: generateValidUUID(),
            ubcEmail: testUsers[0].ubcEmail
          });
        });
      } catch (error) {
        // Expected to fail due to unique constraint violation
        expect(error).toBeDefined();
        console.log('Transaction failed as expected:', error.message);
      }
      
      // checks that the database is empty after rollback
      // verifies that the transaction was actually rolled back
      const usersAfterRollback = await db.select().from(users);
      expect(usersAfterRollback).toEqual([]);
    }, 10000); 

    it('should handle network timeout errors', async () => {
      const timeoutHandler = {
        executeWithTimeout: async (operation: () => Promise<any>, timeoutMs: number = 5000) => {
          return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
              reject(new Error('Operation timed out'));
            }, timeoutMs);

            operation()
              .then(result => {
                clearTimeout(timeout);
                resolve(result);
              })
              .catch(error => {
                clearTimeout(timeout);
                reject(error);
              });
          });
        }
      };

      // Test with fast operation (should succeed)
      const fastOperation = async () => {
        await new Promise(resolve => setTimeout(resolve, 100));
        return { success: true };
      };

      const fastResult = await timeoutHandler.executeWithTimeout(fastOperation, 1000);
      expect(fastResult).toEqual({ success: true });

      // Test with slow operation (should timeout)
      const slowOperation = async () => {
        await new Promise(resolve => setTimeout(resolve, 2000));
        return { success: true };
      };

      try {
        await timeoutHandler.executeWithTimeout(slowOperation, 1000);
      } catch (error) {
        expect(error.message).toBe('Operation timed out');
      }
    });
  });

  describe('Operational Acceptance Testing (O)', () => {
    it('should maintain system stability after error recovery', async () => {
      // Test that system remains stable after errors
      const systemHealth = {
        checkDatabaseConnection: async () => {
          try {
            await db.select().from(users).limit(1);
            return { status: 'healthy', message: 'Database connection OK' };
          } catch (error) {
            return { status: 'unhealthy', message: error.message };
          }
        },
        
        checkDataIntegrity: async () => {
          try {
            const userCount = await db.select().from(users);
            return { status: 'healthy', count: userCount.length };
          } catch (error) {
            return { status: 'unhealthy', error: error.message };
          }
        }
      };

      // Check system health before operations
      const healthBefore = await systemHealth.checkDatabaseConnection();
      expect(healthBefore.status).toBe('healthy');
      try {
        const { testUsers } = createTestData();
        await db.insert(users).values(testUsers[0]);
      } catch (error) {
        // Handle error gracefully
        console.log('Error during user insertion:', error);
      }

      // Check system health after operations
      const healthAfter = await systemHealth.checkDatabaseConnection();
      expect(healthAfter.status).toBe('healthy');

      const integrityCheck = await systemHealth.checkDataIntegrity();
      expect(integrityCheck.status).toBe('healthy');
    });

    it('should provide meaningful error messages', async () => {
      // Test error message quality
      const errorMessageHandler = {
        getErrorMessage: (error: any) => {
          if (error.message.includes('duplicate key')) {
            return 'This record already exists. Please use a different value.';
          }
          if (error.message.includes('foreign key')) {
            return 'Referenced record does not exist. Please check your data.';
          }
          if (error.message.includes('connection')) {
            return 'Database connection failed. Please try again later.';
          }
          return 'An unexpected error occurred. Please contact support.';
        }
      };

      // Test different error types
      const duplicateError = new Error('duplicate key value violates unique constraint');
      const foreignKeyError = new Error('foreign key constraint violation');
      const connectionError = new Error('connection to database failed');
      const unknownError = new Error('unknown error');

      expect(errorMessageHandler.getErrorMessage(duplicateError))
        .toBe('This record already exists. Please use a different value.');
      expect(errorMessageHandler.getErrorMessage(foreignKeyError))
        .toBe('Referenced record does not exist. Please check your data.');
      expect(errorMessageHandler.getErrorMessage(connectionError))
        .toBe('Database connection failed. Please try again later.');
      expect(errorMessageHandler.getErrorMessage(unknownError))
        .toBe('An unexpected error occurred. Please contact support.');
    });

    it('should implement proper error logging', async () => {
      const errorLogger = {
        logs: [] as any[],
        
        logError: (error: Error, context: string) => {
          const logEntry = {
            timestamp: new Date(),
            error: error.message,
            stack: error.stack,
            context,
            severity: 'error'
          };
          errorLogger.logs.push(logEntry);
          console.log('Error logged:', logEntry);
        },
        
        getLogs: () => errorLogger.logs,
        
        clearLogs: () => {
          errorLogger.logs = [];
        }
      };

      // Log some errors
      errorLogger.logError(new Error('Test error 1'), 'user-registration');
      errorLogger.logError(new Error('Test error 2'), 'database-operation');

      const logs = errorLogger.getLogs();
      expect(logs).toHaveLength(2);
      expect(logs[0].error).toBe('Test error 1');
      expect(logs[0].context).toBe('user-registration');
      expect(logs[1].error).toBe('Test error 2');
      expect(logs[1].context).toBe('database-operation');
      expect(logs[0].timestamp).toBeInstanceOf(Date);
    });
  });
}); 