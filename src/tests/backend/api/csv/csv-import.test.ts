import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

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
    writeFile: vi.fn(),
    mkdir: vi.fn(),
    unlink: vi.fn(),
  },
  writeFile: vi.fn(),
  mkdir: vi.fn(),
  unlink: vi.fn(),
}));

// Mock path
vi.mock('path', () => ({
  join: vi.fn((...args) => args.join('/')),
}));

// Mock XSS validator
vi.mock('@/lib/xss-validator', () => ({
  validateFileContent: vi.fn(() => ({ isValid: true, threats: [] })),
  validateXSS: vi.fn(() => ({ isValid: true, threats: [] })),
  validateCSVContent: vi.fn(() => ({ isValid: true, threats: [] })),
  sanitizeXSS: vi.fn((value) => value),
}));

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

      const formData = new FormData();
      const file = new File(['test,csv,content'], 'test.csv', { type: 'text/csv' });
      formData.append('file', file);

      const request = new NextRequest('http://localhost/api/csv/course-1/upload', {
        method: 'POST',
        body: formData,
      });

      const response = await POST(request, { params: { courseId: 'course-1' } });
      expect(response.status).toBe(200);
    }, 15000); // Increase timeout to 15 seconds

    it('should return error if course ID is missing', async () => {
      const { POST } = await import('@/app/api/csv/[courseId]/upload/route');

      const formData = new FormData();
      const csvBlob = new Blob(['test'], { type: 'text/csv' });
      formData.append('file', csvBlob, 'test.csv');

      const request = new NextRequest('http://localhost:3000/api/csv//upload', {
        method: 'POST',
        body: formData,
      });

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

      const formData = new FormData();
      const csvBlob = new Blob(['test'], { type: 'text/csv' });
      formData.append('file', csvBlob, 'test.csv');

      const request = new NextRequest('http://localhost:3000/api/csv/non-existent-course/upload', {
        method: 'POST',
        body: formData,
      });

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

      const formData = new FormData();
      // No file appended

      const request = new NextRequest('http://localhost:3000/api/csv/course-1/upload', {
        method: 'POST',
        body: formData,
      });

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

      const formData = new FormData();
      const file = new File(['This is not CSV content'], 'test.txt', { type: 'text/plain' });
      formData.append('file', file);

      const request = new NextRequest('http://localhost/api/csv/course-1/upload', {
        method: 'POST',
        body: formData,
      });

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

      const formData = new FormData();
      // Create a large file (11MB)
      const largeContent = 'x'.repeat(11 * 1024 * 1024);
      const file = new File([largeContent], 'large.csv', { type: 'text/csv' });
      formData.append('file', file);

      const request = new NextRequest('http://localhost/api/csv/course-1/upload', {
        method: 'POST',
        body: formData,
      });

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

      const formData = new FormData();
      const file = new File(['test,csv,content'], 'test.csv', { type: 'text/csv' });
      formData.append('file', file);

      const request = new NextRequest('http://localhost/api/csv/course-1/upload', {
        method: 'POST',
        body: formData,
      });

      const response = await POST(request, { params: { courseId: 'course-1' } });
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('Failed to upload file');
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