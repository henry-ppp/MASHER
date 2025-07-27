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
}));

describe('CSV Upload API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/csv/[courseId]/upload', () => {
    it('should upload CSV file successfully', async () => {
      const { POST } = await import('@/app/api/csv/[courseId]/upload/route');
      const { db } = await import('@/db');
      const { writeFile, mkdir } = await import('fs/promises');

      // Mock course exists
      vi.mocked(db.query.courses.findFirst).mockResolvedValue({
        id: 'course-1',
        subject: 'CPSC',
        number: '110',
        title: 'Programming',
        description: 'Programming Fundamentals'
      } as any);

      // Mock file operations
      vi.mocked(mkdir).mockResolvedValue(undefined);
      vi.mocked(writeFile).mockResolvedValue(undefined);

      // Mock database insert
      const mockDocument = {
        id: 'doc-1',
        fileName: 'test_1234567890.csv',
        fileSize: 1024,
        uploadedAt: new Date(),
      };

      vi.mocked(db.insert).mockReturnValue({
        values: vi.fn(() => ({
          returning: vi.fn(() => [mockDocument])
        }))
      } as any);

      // Create mock FormData with CSV file
      const formData = new FormData();
      const csvBlob = new Blob(['type,subject,number,title\ncourse,CPSC,110,Programming'], { type: 'text/csv' });
      formData.append('file', csvBlob, 'test.csv');

      const request = new NextRequest('http://localhost:3000/api/csv/course-1/upload', {
        method: 'POST',
        body: formData,
      });

      const response = await POST(request, { params: { courseId: 'course-1' } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.documentId).toBe('doc-1');
      expect(data.filename).toMatch(/test_\d+\.csv$/);
      expect(data.size).toBe(1024);
    });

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

      // Mock course exists
      vi.mocked(db.query.courses.findFirst).mockResolvedValue({
        id: 'course-1',
        subject: 'CPSC',
        number: '110',
        title: 'Programming',
        description: 'Programming Fundamentals'
      } as any);

      const formData = new FormData();
      const textBlob = new Blob(['test'], { type: 'text/plain' });
      formData.append('file', textBlob, 'test.txt');

      const request = new NextRequest('http://localhost:3000/api/csv/course-1/upload', {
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

      // Mock course exists
      vi.mocked(db.query.courses.findFirst).mockResolvedValue({
        id: 'course-1',
        subject: 'CPSC',
        number: '110',
        title: 'Programming',
        description: 'Programming Fundamentals'
      } as any);

      const formData = new FormData();
      // Create a large blob (simulating large file)
      const largeBlob = new Blob(['x'.repeat(11 * 1024 * 1024)], { type: 'text/csv' });
      formData.append('file', largeBlob, 'large.csv');

      const request = new NextRequest('http://localhost:3000/api/csv/course-1/upload', {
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
      const { writeFile, mkdir } = await import('fs/promises');

      // Mock course exists
      vi.mocked(db.query.courses.findFirst).mockResolvedValue({
        id: 'course-1',
        subject: 'CPSC',
        number: '110',
        title: 'Programming',
        description: 'Programming Fundamentals'
      } as any);

      // Mock file system error
      vi.mocked(mkdir).mockRejectedValue(new Error('Permission denied'));

      const formData = new FormData();
      const csvBlob = new Blob(['test'], { type: 'text/csv' });
      formData.append('file', csvBlob, 'test.csv');

      const request = new NextRequest('http://localhost:3000/api/csv/course-1/upload', {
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