import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { GET, POST, PUT, DELETE } from '@/app/api/admin/terms/route';
import { eq } from 'drizzle-orm';
import { generateToken } from '@/lib/auth/jwt';

// Test data for isolation
let adminToken: string;
let schedulerToken: string;
let superAdminToken: string;
let userToken: string;
let testTermId: string;

// Test data cleanup tracking
const testDataIds = {
  terms: [] as string[],
  users: [] as string[],
  roles: [] as string[]
};

// Helper function to clean up test data
const cleanupTestData = async () => {
  try {
    // Clean up terms in reverse order of how it was made
    for (let i = testDataIds.terms.length - 1; i >= 0; i--) {
      await db.delete(terms).where(eq(terms.id, testDataIds.terms[i]));
    }
    testDataIds.terms = [];
  } catch (error) {
  }
};

describe('Term Route API Integration Tests', () => {
  beforeAll(async () => {
    // Generate test tokens
    adminToken = generateToken({ 
      id: 'admin', 
      userId: 'admin', 
      email: 'admin@ubc.ca', 
      username: 'admin', 
      roles: ['admin'],
      rememberMe: false
    }, false);
    schedulerToken = generateToken({ 
      id: 'sched', 
      userId: 'sched', 
      email: 'sched@ubc.ca', 
      username: 'sched', 
      roles: ['ta_scheduler'],
      rememberMe: false
    }, false);
    superAdminToken = generateToken({ 
      id: 'super', 
      userId: 'super', 
      email: 'super@ubc.ca', 
      username: 'super', 
      roles: ['super_admin'],
      rememberMe: false
    }, false);
    userToken = generateToken({ 
      id: 'user', 
      userId: 'user', 
      email: 'user@ubc.ca', 
      username: 'user', 
      roles: ['student'],
      rememberMe: false
    }, false);

    // Create test term
    const uniqueSuffix = Math.random().toString(36).substring(2, 8);
    const [term] = await db.insert(terms).values({
      code: `TEST1${uniqueSuffix}`,
      name: 'Test Term 1',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-04-30'),
    }).returning();
    testTermId = term.id;
    testDataIds.terms.push(testTermId);
  });

  afterAll(async () => {
    // Clean up all test data
    await cleanupTestData();
  });

  beforeEach(async () => {
    // Clean up any terms created in previous tests except the main test term
    if (testDataIds.terms.length > 1) {
      const termsToDelete = testDataIds.terms.slice(1);
      for (const termId of termsToDelete) {
        try {
          await db.delete(terms).where(eq(terms.id, termId));
        } catch (error) {
          // Ignore cleanup errors
        }
      }
      testDataIds.terms = [testTermId];
    }
  });

  describe('GET /api/admin/terms', () => {
    it('should retrieve all terms with proper authentication and authorization (admin role)', async () => {
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
      } as any;

      const response = await GET(mockRequest);
      const data = await response.json();

      // Status codes and data formats
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      
      // Verify term structure
      const firstTerm = data[0];
      expect(firstTerm).toHaveProperty('id');
      expect(firstTerm).toHaveProperty('code');
      expect(firstTerm).toHaveProperty('name');
      expect(firstTerm).toHaveProperty('startDate');
      expect(firstTerm).toHaveProperty('endDate');
      
      // Verify dates are ISO strings
      expect(typeof firstTerm.startDate).toBe('string');
      expect(typeof firstTerm.endDate).toBe('string');
    });

    it('should retrieve all terms with ta_scheduler role authorization', async () => {
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${schedulerToken}`;
            }
            return null;
          },
        },
      } as any;

      const response = await GET(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
    });

    it('should retrieve all terms with super_admin role authorization', async () => {
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${superAdminToken}`;
            }
            return null;
          },
        },
      } as any;

      const response = await GET(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
    });

    it('should handle missing authorization header with proper error handling', async () => {
      const mockRequest = {
        headers: {
          get: (header: string) => null,
        },
      } as any;

      const response = await GET(mockRequest);

      // Error handling with proper messages and status codes
      expect(response.status).toBe(401);
      const errorText = await response.text();
      expect(errorText).toBe('Unauthorized');
    });

    it('should handle insufficient role permissions with proper error handling', async () => {
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${userToken}`;
            }
            return null;
          },
        },
      } as any;

      const response = await GET(mockRequest);

      expect(response.status).toBe(401);
      const errorText = await response.text();
      expect(errorText).toBe('Unauthorized');
    });
  });

  describe('POST /api/admin/terms', () => {
    it('should create term with admin role authorization', async () => {
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        json: async () => ({
          code: `2025W1${uniqueSuffix}`,
          name: 'Winter 2025',
          startDate: '2025-01-06T00:00:00.000Z',
          endDate: '2025-04-25T23:59:59.000Z',
        }),
      } as any;

      const response = await POST(mockRequest);
      const data = await response.json();

      // Status codes and data formats
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('id');
      expect(data).toHaveProperty('code');
      expect(data).toHaveProperty('name');
      expect(data).toHaveProperty('startDate');
      expect(data).toHaveProperty('endDate');
      expect(data.code).toBe(`2025W1${uniqueSuffix}`);
      expect(data.name).toBe('Winter 2025');

      // Verify database was updated
      const createdTerm = await db.select().from(terms).where(eq(terms.code, `2025W1${uniqueSuffix}`));
      expect(createdTerm.length).toBe(1);
      expect(createdTerm[0].name).toBe('Winter 2025');
      testDataIds.terms.push(createdTerm[0].id);
    });

    it('should handle missing authorization header with proper error handling', async () => {
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const mockRequest = {
        headers: {
          get: (header: string) => null,
        },
        json: async () => ({
          code: `2025W1${uniqueSuffix}`,
          name: 'Winter 2025',
          startDate: '2025-01-06T00:00:00.000Z',
          endDate: '2025-04-25T23:59:59.000Z',
        }),
      } as any;

      const response = await POST(mockRequest);

      expect(response.status).toBe(401);
      const errorText = await response.text();
      expect(errorText).toBe('Unauthorized');
    });

    it('should handle insufficient role permissions with proper error handling', async () => {
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${userToken}`;
            }
            return null;
          },
        },
        json: async () => ({
          code: `2025W1${uniqueSuffix}`,
          name: 'Winter 2025',
          startDate: '2025-01-06T00:00:00.000Z',
          endDate: '2025-04-25T23:59:59.000Z',
        }),
      } as any;

      const response = await POST(mockRequest);

      expect(response.status).toBe(401);
      const errorText = await response.text();
      expect(errorText).toBe('Unauthorized');
    });

    it('should handle missing required fields with proper validation', async () => {
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        json: async () => ({
          code: `2025W1${uniqueSuffix}`,
          // Missing name, startDate, endDate
        }),
      } as any;

      const response = await POST(mockRequest);

      expect(response.status).toBe(400);
      const errorText = await response.text();
      expect(errorText).toBe('Missing required fields');
    });

    it('should handle invalid date format gracefully', async () => {
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        json: async () => ({
          code: `2025W2${uniqueSuffix}`,
          name: 'Winter 2025',
          startDate: 'invalid-date',
          endDate: '2025-04-25T23:59:59.000Z',
        }),
      } as any;

      const response = await POST(mockRequest);
      
      // Should handle invalid date gracefully
      expect([400, 500]).toContain(response.status);
    });
  });

  describe('PUT /api/admin/terms', () => {
    it('should update term with admin role authorization', async () => {
      const uniqueSuffix = Math.random().toString(36).substring(2, 4);
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        json: async () => ({
          code: `2025S1${uniqueSuffix}`,
          name: 'Summer 2025',
          startDate: '2025-05-01T00:00:00.000Z',
          endDate: '2025-08-15T23:59:59.000Z',
        }),
        url: `http://localhost:3000/api/admin/terms?id=${testTermId}`,
      } as any;

      const response = await PUT(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty('id');
      expect(data).toHaveProperty('code');
      expect(data).toHaveProperty('name');
      expect(data.code).toBe(`2025S1${uniqueSuffix}`);
      expect(data.name).toBe('Summer 2025');

      // Verify database was updated
      const updatedTerm = await db.select().from(terms).where(eq(terms.id, testTermId));
      expect(updatedTerm[0].code).toBe(`2025S1${uniqueSuffix}`);
      expect(updatedTerm[0].name).toBe('Summer 2025');
    });

    it('should handle missing term ID with proper error handling', async () => {
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        json: async () => ({
          code: `2025S1${uniqueSuffix}`,
          name: 'Summer 2025',
          startDate: '2025-05-01T00:00:00.000Z',
          endDate: '2025-08-15T23:59:59.000Z',
        }),
        url: 'http://localhost:3000/api/admin/terms',
      } as any;

      const response = await PUT(mockRequest);

      expect(response.status).toBe(400);
      const errorText = await response.text();
      expect(errorText).toBe('Term ID is required');
    });

    it('should handle non-existent term with proper error handling', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        json: async () => ({
          code: `2025S1${uniqueSuffix}`,
          name: 'Summer 2025',
          startDate: '2025-05-01T00:00:00.000Z',
          endDate: '2025-08-15T23:59:59.000Z',
        }),
        url: `http://localhost:3000/api/admin/terms?id=${nonExistentId}`,
      } as any;

      const response = await PUT(mockRequest);

      expect(response.status).toBe(404);
      const errorText = await response.text();
      expect(errorText).toBe('Term not found');
    });
  });

  describe('DELETE /api/admin/terms', () => {
    it('should delete term with admin role authorization', async () => {
      // Create a new term to delete
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const [termToDelete] = await db.insert(terms).values({
        code: `DELETE1${uniqueSuffix}`,
        name: 'Term to Delete',
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-04-30'),
      }).returning();
      testDataIds.terms.push(termToDelete.id);

      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        url: `http://localhost:3000/api/admin/terms?id=${termToDelete.id}`,
      } as any;

      const response = await DELETE(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty('id');
      expect(data).toHaveProperty('code');
      expect(data).toHaveProperty('name');
      expect(data.code).toBe(`DELETE1${uniqueSuffix}`);
      expect(data.name).toBe('Term to Delete');

      // Verify term was deleted from database
      const deletedTerm = await db.select().from(terms).where(eq(terms.id, termToDelete.id));
      expect(deletedTerm.length).toBe(0);
    });

    it('should handle missing term ID with proper error handling', async () => {
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        url: 'http://localhost:3000/api/admin/terms', // No ID parameter
      } as any;

      const response = await DELETE(mockRequest);

      expect(response.status).toBe(400);
      const errorText = await response.text();
      expect(errorText).toBe('Term ID is required');
    });

    it('should handle non-existent term with proper error handling', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        url: `http://localhost:3000/api/admin/terms?id=${nonExistentId}`,
      } as any;

      const response = await DELETE(mockRequest);

      expect(response.status).toBe(404);
      const errorText = await response.text();
      expect(errorText).toBe('Term not found');
    });
  });

  describe('Database Integration Tests', () => {
    it('should handle unique constraint violations for term codes', async () => {
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      // Create a term with a specific code
      const [existingTerm] = await db.insert(terms).values({
        code: `UNIQUE1${uniqueSuffix}`,
        name: 'Unique Term 1',
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-04-30'),
      }).returning();
      testDataIds.terms.push(existingTerm.id);

      // Try to create another term with the same code
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        json: async () => ({
          code: `UNIQUE1${uniqueSuffix}`, 
          name: 'Unique Term 2',
          startDate: '2025-05-01T00:00:00.000Z',
          endDate: '2025-08-15T23:59:59.000Z',
        }),
      } as any;

      const response = await POST(mockRequest);
      
      // Should handle unique constraint violation
      expect(response.status).toBe(500);
    });

    it('should handle date validation and conversion', async () => {
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        json: async () => ({
          code: `DATE1${uniqueSuffix}`,
          name: 'Date Test Term',
          startDate: '2025-01-06T00:00:00.000Z',
          endDate: '2025-04-25T23:59:59.000Z',
        }),
      } as any;

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(200);
      
      // Verify dates are properly stored in database
      const createdTerm = await db.select().from(terms).where(eq(terms.code, `DATE1${uniqueSuffix}`));
      expect(createdTerm[0].startDate).toBeInstanceOf(Date);
      expect(createdTerm[0].endDate).toBeInstanceOf(Date);
      expect(createdTerm[0].startDate.getTime()).toBe(new Date('2025-01-06T00:00:00.000Z').getTime());
      expect(createdTerm[0].endDate.getTime()).toBe(new Date('2025-04-25T23:59:59.000Z').getTime());
      testDataIds.terms.push(createdTerm[0].id);
    });
  });

  describe('Database CRUD Operations', () => {
    it('should handle all CRUD operations successfully', async () => {
      // Test CREATE (POST)
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const mockPostRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        json: async () => ({
          code: `CRUD1${uniqueSuffix}`,
          name: 'CRUD Test Term',
          startDate: '2025-01-06T00:00:00.000Z',
          endDate: '2025-04-25T23:59:59.000Z',
        }),
      } as any;

      const postResponse = await POST(mockPostRequest);
      expect(postResponse.status).toBe(200);

      // Test READ (GET)
      const mockGetRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
      } as any;

      const getResponse = await GET(mockGetRequest);
      expect(getResponse.status).toBe(200);

      // Test UPDATE (PUT)
      const createdTermData = await postResponse.json();
      const mockPutRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        json: async () => ({
          code: `CRUD1${uniqueSuffix}`,
          name: 'CRUD Test Term Updated',
          startDate: '2025-05-01T00:00:00.000Z',
          endDate: '2025-08-15T23:59:59.000Z',
        }),
        url: `http://localhost:3000/api/admin/terms?id=${createdTermData.id}`,
      } as any;

      const putResponse = await PUT(mockPutRequest);
      expect(putResponse.status).toBe(200);

      // Test DELETE
      const mockDeleteRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        url: `http://localhost:3000/api/admin/terms?id=${createdTermData.id}`,
      } as any;

      const deleteResponse = await DELETE(mockDeleteRequest);
      expect(deleteResponse.status).toBe(200);

      // Verify database operations
      const deletedTerm = await db.select().from(terms).where(eq(terms.id, createdTermData.id));
      expect(deletedTerm.length).toBe(0);
    });
  });

  describe('Data Validation and Business Logic', () => {
    it('should validate term data structure', async () => {
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        json: async () => ({
          code: `VALID1${uniqueSuffix}`,
          name: 'Valid Term',
          startDate: '2025-01-06T00:00:00.000Z',
          endDate: '2025-04-25T23:59:59.000Z',
        }),
      } as any;

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(200);
      
      // Validate data structure
      expect(data).toHaveProperty('id');
      expect(data).toHaveProperty('code');
      expect(data).toHaveProperty('name');
      expect(data).toHaveProperty('startDate');
      expect(data).toHaveProperty('endDate');
      
      // Validate data types
      expect(typeof data.code).toBe('string');
      expect(typeof data.name).toBe('string');
      expect(data.code.length).toBeLessThanOrEqual(15);
      expect(data.name.length).toBeLessThanOrEqual(64);
      testDataIds.terms.push(data.id);
    });

    it('should handle date validation', async () => {
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const mockRequest = {
        headers: {
          get: (header: string) => {
            if (header === 'authorization') {
              return `Bearer ${adminToken}`;
            }
            return null;
          },
        },
        json: async () => ({
          code: `DATE2${uniqueSuffix}`,
          name: 'Date Validation Term',
          startDate: '2025-01-06T00:00:00.000Z',
          endDate: '2025-04-25T23:59:59.000Z',
        }),
      } as any;

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(200);
      
      // Verify dates are valid
      const startDate = new Date(data.startDate);
      const endDate = new Date(data.endDate);
      expect(startDate.getTime()).toBeGreaterThan(0);
      expect(endDate.getTime()).toBeGreaterThan(0);
      expect(endDate.getTime()).toBeGreaterThan(startDate.getTime());
      testDataIds.terms.push(data.id);
    });
  });
});
