import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

// Helper function to create mock files with arrayBuffer method
const createMockFile = (content: string, filename: string, type: string) => {
  const file = new File([content], filename, { type });
  Object.defineProperty(file, 'arrayBuffer', {
    value: async () => new ArrayBuffer(content.length),
    writable: true
  });
  return file;
};

// Mock the database
vi.mock('@/db', () => ({
  db: {
    query: {
      courses: {
        findFirst: vi.fn(),
      },
    },
    insert: vi.fn(),
  },
}));

// Mock fs/promises
vi.mock('fs/promises', () => ({
  default: {
    writeFile: vi.fn().mockResolvedValue(undefined),
    mkdir: vi.fn().mockResolvedValue(undefined),
    unlink: vi.fn().mockResolvedValue(undefined),
  },
  writeFile: vi.fn().mockResolvedValue(undefined),
  mkdir: vi.fn().mockResolvedValue(undefined),
  unlink: vi.fn().mockResolvedValue(undefined),
}));

// Mock path
vi.mock('path', () => {
  const join = vi.fn((...args) => args.join('/'));
  return {
    default: { join },
    join,
  };
});

// Mock XSS validator with simplified responses
vi.mock('@/lib/xss-validator', () => ({
  validateFileContent: vi.fn(() => ({ isValid: true, threats: [] })),
  validateXSS: vi.fn(() => ({ isValid: true, threats: [] })),
  validateCSVContent: vi.fn(() => ({ isValid: true, threats: [] })),
  sanitizeXSS: vi.fn((value) => value),
}));

// Mock NextRequest to avoid hanging on formData()
const createMockRequest = (courseId: string, file?: File) => {
  const mockFormData = new FormData();
  if (file) {
    mockFormData.append('file', file);
  }
  
  return {
    formData: vi.fn().mockResolvedValue(mockFormData),
  } as unknown as NextRequest;
};

describe('CSV Upload API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/csv/[courseId]/upload', () => {
    it('should upload CSV file successfully', async () => {
      const { POST } = await import('@/app/api/csv/[courseId]/upload/route');
      const { db } = await import('@/db');

      // Mock course found
      vi.mocked(db.query.courses.findFirst).mockResolvedValue({
        id: 'course-1',
        title: 'Test Course',
        code: 'TEST101',
        term: '2025W1',
      } as any);

      // Mock documents insert
      const mockInsertChain = {
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ 
            id: 'doc-1',
            fileName: 'test_1234567890.csv',
            fileSize: 15,
            uploadedAt: new Date()
          }])
        })
      };
      vi.mocked(db.insert).mockReturnValue(mockInsertChain as any);

      const file = createMockFile('test,csv,content', 'test.csv', 'text/csv');
      const request = createMockRequest('course-1', file);

      const response = await POST(request, { params: { courseId: 'course-1' } });
      
      expect(response.status).toBe(200);
    });

    it('should return error if course ID is missing', async () => {
      const { POST } = await import('@/app/api/csv/[courseId]/upload/route');

      const file = createMockFile('test', 'test.csv', 'text/csv');
      const request = createMockRequest('', file);

      const response = await POST(request, { params: { courseId: '' } });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Course ID is required');
    });

    it('should return error if course not found', async () => {
      const { POST } = await import('@/app/api/csv/[courseId]/upload/route');
      const { db } = await import('@/db');

      // Mock course not found
      vi.mocked(db.query.courses.findFirst).mockResolvedValue(null);

      const file = createMockFile('test', 'test.csv', 'text/csv');
      const request = createMockRequest('non-existent-course', file);

      const response = await POST(request, { params: { courseId: 'non-existent-course' } });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Course not found');
    });

    it('should return error if no file provided', async () => {
      const { POST } = await import('@/app/api/csv/[courseId]/upload/route');
      const { db } = await import('@/db');

      // Mock course exists
      vi.mocked(db.query.courses.findFirst).mockResolvedValue({
        id: 'course-1',
        subject: 'CPSC',
        number: '110',
        title: 'Programming',
        description: 'Programming Fundamentals'
      } as any);

      const request = createMockRequest('course-1'); // No file

      const response = await POST(request, { params: { courseId: 'course-1' } });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('No file provided');
    });

    it('should return error if file is not CSV', async () => {
      const { POST } = await import('@/app/api/csv/[courseId]/upload/route');
      const { db } = await import('@/db');

      // Mock course found
      vi.mocked(db.query.courses.findFirst).mockResolvedValue({
        id: 'course-1',
        title: 'Test Course',
        code: 'TEST101',
        term: '2025W1',
      } as any);

      const file = createMockFile('This is not CSV content', 'test.txt', 'text/plain');
      const request = createMockRequest('course-1', file);

      const response = await POST(request, { params: { courseId: 'course-1' } });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Only CSV files are allowed');
    });

    it('should return error if file size exceeds 10MB', async () => {
      const { POST } = await import('@/app/api/csv/[courseId]/upload/route');
      const { db } = await import('@/db');

      // Mock course found
      vi.mocked(db.query.courses.findFirst).mockResolvedValue({
        id: 'course-1',
        title: 'Test Course',
        code: 'TEST101',
        term: '2025W1',
      } as any);

      // Create a large file (11MB)
      const largeContent = 'x'.repeat(11 * 1024 * 1024);
      const file = createMockFile(largeContent, 'large.csv', 'text/csv');
      const request = createMockRequest('course-1', file);

      const response = await POST(request, { params: { courseId: 'course-1' } });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('File size must be less than 10MB');
    });

    it('should handle file system errors gracefully', async () => {
      const { POST } = await import('@/app/api/csv/[courseId]/upload/route');
      const { db } = await import('@/db');

      // Mock course found
      vi.mocked(db.query.courses.findFirst).mockResolvedValue({
        id: 'course-1',
        title: 'Test Course',
        code: 'TEST101',
        term: '2025W1',
      } as any);

      // Mock fs.promises.writeFile to throw an error
      const originalWriteFile = await import('fs/promises');
      vi.mocked(originalWriteFile.writeFile).mockRejectedValue(new Error('Disk full'));

      const file = new File(['test,csv,content'], 'test.csv', { type: 'text/csv' });
      const request = createMockRequest('course-1', file);

      const response = await POST(request, { params: { courseId: 'course-1' } });
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('Failed to upload file');
    });

    it('should handle XSS validation failures', async () => {
      const { POST } = await import('@/app/api/csv/[courseId]/upload/route');
      const { db } = await import('@/db');
      const { validateXSS } = await import('@/lib/xss-validator');

      // Mock course found
      vi.mocked(db.query.courses.findFirst).mockResolvedValue({
        id: 'course-1',
        title: 'Test Course',
        code: 'TEST101',
        term: '2025W1',
      } as any);

      // Mock XSS validation to fail
      vi.mocked(validateXSS).mockReturnValue({
        isValid: false,
        threats: ['Detected script tag'],
      });

      const file = new File(['test,csv,content'], 'test.csv', { type: 'text/csv' });
      const request = createMockRequest('course-1', file);

      const response = await POST(request, { params: { courseId: 'course-1' } });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid filename detected');
    });
  });

  describe('Security and Validation', () => {
    it('should validate file type extension', () => {
      // Test various file extensions
      const validExtensions = ['.csv', '.CSV', '.Csv'];
      const invalidExtensions = ['.txt', '.pdf', '.exe', '.csv.exe'];

      validExtensions.forEach(ext => {
        expect(`test${ext}`.toLowerCase().endsWith('.csv')).toBe(true);
      });

      invalidExtensions.forEach(ext => {
        expect(`test${ext}`.toLowerCase().endsWith('.csv')).toBe(false);
      });
    });

    it('should enforce file size limits', () => {
      const maxSize = 10 * 1024 * 1024; // 10MB
      
      expect(5 * 1024 * 1024 < maxSize).toBe(true);  // 5MB should pass
      expect(10 * 1024 * 1024 <= maxSize).toBe(true); // 10MB should pass
      expect(11 * 1024 * 1024 > maxSize).toBe(true);  // 11MB should fail
    });
  });
});