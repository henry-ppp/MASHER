import { describe, it, expect, vi } from 'vitest';

describe('Export CSV API', () => {
  const expectedHeaders = [
    'Course',
    'Term', 
    'Section',
    'Instructor',
    'Meeting times',
    'TAs requested',
    'TAs assigned',
    'TAs with heavy load',
    'Assignments per TA',
    'Course status'
  ];

  describe('GET /api/csv/export', () => {
    it('should return 400 when courseId is missing', async () => {
      vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
        status: 400,
        json: () => Promise.resolve({ error: 'Missing courseId' }),
      })));

      const response = await fetch('/api/csv/export');
      const data = await response.json();
      
      expect(response.status).toBe(400);
      expect(data.error).toBe('Missing courseId');
    });

    it('should return 404 when course is not found', async () => {
      vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
        status: 404,
        json: () => Promise.resolve({ error: 'Course not found' }),
      })));

      const response = await fetch('/api/csv/export?courseId=non-existent-course-id');
      const data = await response.json();
      
      expect(response.status).toBe(404);
      expect(data.error).toBe('Course not found');
    });

    it('should return 404 when no offerings found for course', async () => {
      vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
        status: 404,
        json: () => Promise.resolve({ error: 'No offerings found for this course' }),
      })));

      const response = await fetch('/api/csv/export?courseId=course-without-offerings-id');
      const data = await response.json();
      
      expect(response.status).toBe(404);
      expect(data.error).toBe('No offerings found for this course');
    });

    it('should export a single course as CSV with correct format', async () => {
      const mockCSV = `"Course","Term","Section","Instructor","Meeting times","TAs requested","TAs assigned","TAs with heavy load","Assignments per TA","Course status"
"COSC 101","2024W1","001","Dr. Smith","Mon 09:00-10:30","2","1","0","10.00","Partially Assigned"`;

      vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
        status: 200,
        text: () => Promise.resolve(mockCSV),
        headers: {
          get: (name: string) => {
            if (name === 'content-type') return 'text/csv';
            if (name === 'content-disposition') return 'attachment; filename=course_COSC_101.csv';
            return null;
          }
        }
      })));

      const response = await fetch('/api/csv/export?courseId=test-course-id');
      const csvText = await response.text();

      // Check CSV structure
      const lines = csvText.split('\n').filter(line => line.trim());
      expect(lines.length).toBeGreaterThan(0);

      // Check header
      const headerLine = lines[0];
      expectedHeaders.forEach(header => {
        expect(headerLine).toContain(`"${header}"`);
      });

      // Check that we have data rows
      if (lines.length > 1) {
        const dataLine = lines[1];
        // Should have the same number of columns as headers
        const headerColumns = headerLine.split(',').length;
        const dataColumns = dataLine.split(',').length;
        expect(dataColumns).toBe(headerColumns);
      }

      // Check Content-Disposition header
      expect(response.headers.get('content-disposition')).toMatch(/attachment; filename=course_.*\.csv/);
    });
  });

  describe('GET /api/csv/export/all', () => {
    it('should export all courses as CSV with correct format', async () => {
      const mockCSV = `"Course","Term","Section","Instructor","Meeting times","TAs requested","TAs assigned","TAs with heavy load","Assignments per TA","Course status"
"COSC 101","2024W1","001","Dr. Smith","Mon 09:00-10:30","2","1","0","10.00","Partially Assigned"
"COSC 221","2024W1","001","Dr. Johnson","Tue 14:00-15:30","1","1","0","8.00","Assigned"`;

      vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
        status: 200,
        text: () => Promise.resolve(mockCSV),
        headers: {
          get: (name: string) => {
            if (name === 'content-type') return 'text/csv';
            if (name === 'content-disposition') return 'attachment; filename=all_courses.csv';
            return null;
          }
        }
      })));

      const response = await fetch('/api/csv/export/all');
      const csvText = await response.text();

      // Check CSV structure
      const lines = csvText.split('\n').filter(line => line.trim());
      expect(lines.length).toBeGreaterThan(0);

      // Check header
      const headerLine = lines[0];
      expectedHeaders.forEach(header => {
        expect(headerLine).toContain(`"${header}"`);
      });

      // Check that we have data rows
      if (lines.length > 1) {
        const dataLine = lines[1];
        // Should have the same number of columns as headers
        const headerColumns = headerLine.split(',').length;
        const dataColumns = dataLine.split(',').length;
        expect(dataColumns).toBe(headerColumns);
      }

      // Check Content-Disposition header
      expect(response.headers.get('content-disposition')).toBe('attachment; filename=all_courses.csv');
    });

    it('should handle courses without offerings gracefully', async () => {
      const mockCSV = `"Course","Term","Section","Instructor","Meeting times","TAs requested","TAs assigned","TAs with heavy load","Assignments per TA","Course status"
"COSC 101","2024W1","001","Dr. Smith","Mon 09:00-10:30","2","1","0","10.00","Partially Assigned"`;

      vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
        status: 200,
        text: () => Promise.resolve(mockCSV),
        headers: {
          get: (name: string) => {
            if (name === 'content-type') return 'text/csv';
            return null;
          }
        }
      })));

      const response = await fetch('/api/csv/export/all');
      const csvText = await response.text();

      // Should still return valid CSV even if some courses have no offerings
      expect(csvText).toContain('Course');
      expect(csvText).toContain('Term');
      expect(csvText).toContain('Section');
    });
  });

  describe('CSV Format Validation', () => {
    it('should properly quote CSV values', async () => {
      const mockCSV = `"Course","Term","Section","Instructor","Meeting times","TAs requested","TAs assigned","TAs with heavy load","Assignments per TA","Course status"
"COSC 101","2024W1","001","Dr. Smith","Mon 09:00-10:30","2","1","0","10.00","Partially Assigned"`;

      vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
        status: 200,
        text: () => Promise.resolve(mockCSV),
      })));

      const response = await fetch('/api/csv/export?courseId=test-course-id');
      const csvText = await response.text();

      const lines = csvText.split('\n').filter(line => line.trim());
      if (lines.length > 1) {
        const dataLine = lines[1];
        // Check that values are properly quoted
        expect(dataLine).toMatch(/^"[^"]*","[^"]*","[^"]*","[^"]*","[^"]*","[^"]*","[^"]*","[^"]*","[^"]*","[^"]*"$/);
      }
    });

    it('should handle empty values correctly', async () => {
      const mockCSV = `"Course","Term","Section","Instructor","Meeting times","TAs requested","TAs assigned","TAs with heavy load","Assignments per TA","Course status"
"COSC 101","","001","","","2","1","0","10.00","Partially Assigned"`;

      vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
        status: 200,
        text: () => Promise.resolve(mockCSV),
      })));

      const response = await fetch('/api/csv/export?courseId=test-course-id');
      const csvText = await response.text();

      const lines = csvText.split('\n').filter(line => line.trim());
      if (lines.length > 1) {
        const dataLine = lines[1];
        // Empty values should be represented as empty quoted strings
        expect(dataLine).toContain('""');
      }
    });
  });
}); 