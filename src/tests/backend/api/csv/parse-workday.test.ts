import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { parseAcademicPeriod, parseDayOfWeek, parseCourseField, parseStartEndDate } from '@/app/api/admin/academic/parse-workday/route';

// Mock JWT verification
vi.mock('@/lib/auth/jwt', () => ({
  verifyToken: vi.fn(() => ({ userId: 'test-user', role: 'admin' })),
}));

describe('/api/admin/academic/parse-workday', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST', () => {
    it('should return error if no CSV data provided', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
      const request = new NextRequest('http://localhost/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.message).toBe('CSV data must be an array');
    });

    it('should return error if CSV data is not an array', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
      const request = new NextRequest('http://localhost/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ csvData: 'not-an-array' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.message).toBe('CSV data must be an array');
    });

    it('should parse winter term Workday CSV data correctly', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
      const workdayCSVData = [
        {
          type: 'course',
          subject: 'COSC',
          number: '499',
          title: 'Capstone Project',
          description: 'Final year project',
          code: '2025-26 Winter Term 2 (UBC-O)',
          name: '2025-26 Winter Term 2 (UBC-O)',
          start_date: '2025-01-06',
          end_date: '2025-04-11',
          section: '001',
          seats: '30',
          status: 'Active',
          syllabus_url: 'https://example.com',
          day_of_week: '1',
          start_time: '09:00',
          end_time: '10:30'
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ csvData: workdayCSVData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toHaveLength(4); // course, term, offering, meeting
      expect(data.errors).toBeUndefined();
      expect(data.summary).toEqual({
        courses: 1,
        terms: 1,
        offerings: 1,
        meetings: 1
      });

      // Verify course record
      const courseRecord = data.bulkData.find((record: any) => record.type === 'course');
      expect(courseRecord).toEqual({
        type: 'course',
        subject: 'COSC',
        number: '499',
        title: 'Capstone Project',
        description: 'Final year project'
      });

      // Verify term record
      const termRecord = data.bulkData.find((record: any) => record.type === 'term');
      expect(termRecord).toEqual({
        type: 'term',
        code: '2025-26 Winter Term 2 (UBC-O)',
        name: '2025-26 Winter Term 2 (UBC-O)',
        start_date: '2025-01-06',
        end_date: '2025-04-11'
      });

      // Verify offering record
      const offeringRecord = data.bulkData.find((record: any) => record.type === 'offering');
      expect(offeringRecord).toEqual({
        type: 'offering',
        course_id: 'COSC-499',
        term_id: '2025-26 Winter Term 2 (UBC-O)',
        section: '001',
        seats: 30,
        status: 'active', // Now lowercase due to .toLowerCase() in the API
        start_date: '2025-01-06',
        end_date: '2025-04-11',
        syllabus_url: 'https://example.com'
      });

      // Verify meeting record
      const meetingRecord = data.bulkData.find((record: any) => record.type === 'meeting');
      expect(meetingRecord).toEqual({
        type: 'meeting',
        offering_id: 'COSC-499-2025-26 Winter Term 2 (UBC-O)-001',
        day_of_week: 1,
        start_time: '09:00',
        end_time: '10:30'
      });
    });

    it('should parse summer session Workday CSV data correctly', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
      const workdayCSVData = [
        {
          type: 'course',
          subject: 'MATH',
          number: '101',
          title: 'Calculus I',
          description: 'Introduction to calculus',
          code: '2025 Summer Session (UBC-O)',
          name: '2025 Summer Session (UBC-O)',
          start_date: '2025-05-01',
          end_date: '2025-08-15',
          section: '001',
          seats: '25',
          status: 'Active',
          syllabus_url: 'https://example.com/math101',
          day_of_week: 'Mon',
          start_time: '10:00',
          end_time: '11:30'
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ csvData: workdayCSVData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toHaveLength(4); // course, term, offering, meeting
      expect(data.errors).toBeUndefined();

      // Verify meeting record with text day of week
      const meetingRecord = data.bulkData.find((record: any) => record.type === 'meeting');
      expect(meetingRecord).toEqual({
        type: 'meeting',
        offering_id: 'MATH-101-2025 Summer Session (UBC-O)-001',
        day_of_week: 1, // 'Mon' should be converted to 1
        start_time: '10:00',
        end_time: '11:30'
      });
    });

    it('should skip non-course records', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
      const workdayCSVData = [
        {
          type: 'instructor',
          subject: 'COSC',
          number: '499',
          title: 'Capstone Project',
          description: 'Final year project',
          code: '2025-26 Winter Term 2 (UBC-O)',
          name: '2025-26 Winter Term 2 (UBC-O)',
          start_date: '2025-01-06',
          end_date: '2025-04-11',
          section: '001',
          seats: '30',
          status: 'Active',
          syllabus_url: 'https://example.com',
          day_of_week: '1',
          start_time: '09:00',
          end_time: '10:30'
        },
        {
          type: 'course',
          subject: 'COSC',
          number: '499',
          title: 'Capstone Project',
          description: 'Final year project',
          code: '2025-26 Winter Term 2 (UBC-O)',
          name: '2025-26 Winter Term 2 (UBC-O)',
          start_date: '2025-01-06',
          end_date: '2025-04-11',
          section: '001',
          seats: '30',
          status: 'Active',
          syllabus_url: 'https://example.com',
          day_of_week: '1',
          start_time: '09:00',
          end_time: '10:30'
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ csvData: workdayCSVData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toHaveLength(4); // Only the course record should be processed
      expect(data.summary.courses).toBe(1);
      expect(data.summary.offerings).toBe(1);
    });

    it('should handle duplicate courses and terms', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
      const workdayCSVData = [
        {
          type: 'course',
          subject: 'COSC',
          number: '499',
          title: 'Capstone Project',
          description: 'Final year project',
          code: '2025-26 Winter Term 2 (UBC-O)',
          name: '2025-26 Winter Term 2 (UBC-O)',
          start_date: '2025-01-06',
          end_date: '2025-04-11',
          section: '001',
          seats: '30',
          status: 'Active',
          syllabus_url: 'https://example.com',
          day_of_week: '1',
          start_time: '09:00',
          end_time: '10:30'
        },
        {
          type: 'course',
          subject: 'COSC',
          number: '499',
          title: 'Capstone Project',
          description: 'Final year project',
          code: '2025-26 Winter Term 2 (UBC-O)',
          name: '2025-26 Winter Term 2 (UBC-O)',
          start_date: '2025-01-06',
          end_date: '2025-04-11',
          section: '002',
          seats: '25',
          status: 'Active',
          syllabus_url: 'https://example.com',
          day_of_week: '2',
          start_time: '14:00',
          end_time: '15:30'
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ csvData: workdayCSVData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toHaveLength(6); // 1 course + 1 term + 2 offerings + 2 meetings
      expect(data.summary.courses).toBe(1); // Only one unique course
      expect(data.summary.terms).toBe(1); // Only one unique term
      expect(data.summary.offerings).toBe(2); // Two different sections
      expect(data.summary.meetings).toBe(2); // Two different meetings

      // Verify only one course record exists
      const courseRecords = data.bulkData.filter((record: any) => record.type === 'course');
      expect(courseRecords).toHaveLength(1);

      // Verify only one term record exists
      const termRecords = data.bulkData.filter((record: any) => record.type === 'term');
      expect(termRecords).toHaveLength(1);
    });

    it('should handle missing meeting data', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
      const workdayCSVData = [
        {
          type: 'course',
          subject: 'COSC',
          number: '499',
          title: 'Capstone Project',
          description: 'Final year project',
          code: '2025-26 Winter Term 2 (UBC-O)',
          name: '2025-26 Winter Term 2 (UBC-O)',
          start_date: '2025-01-06',
          end_date: '2025-04-11',
          section: '001',
          seats: '30',
          status: 'Active',
          syllabus_url: 'https://example.com',
          day_of_week: '',
          start_time: '',
          end_time: ''
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ csvData: workdayCSVData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toHaveLength(3); // course, term, offering (no meeting)
      expect(data.summary.meetings).toBe(0);

      // Verify no meeting record exists
      const meetingRecords = data.bulkData.filter((record: any) => record.type === 'meeting');
      expect(meetingRecords).toHaveLength(0);
    });

    it('should handle invalid academic period format', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
      const workdayCSVData = [
        {
          type: 'course',
          subject: 'COSC',
          number: '499',
          title: 'Capstone Project',
          description: 'Final year project',
          code: 'Invalid Format',
          name: 'Invalid Format',
          start_date: '2025-01-06',
          end_date: '2025-04-11',
          section: '001',
          seats: '30',
          status: 'Active',
          syllabus_url: 'https://example.com',
          day_of_week: '1',
          start_time: '09:00',
          end_time: '10:30'
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ csvData: workdayCSVData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toHaveLength(0); // No valid data should be processed
      expect(data.errors).toContain('Row 1: Invalid academic period format: Invalid Format');
    });

    it('should handle headers with different casing and whitespace', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
      const workdayCSVData = [
        {
          'TYPE': 'course',
          'Subject ': 'COSC',
          'NUMBER': '499',
          'Title': 'Capstone Project',
          'Description': 'Final year project',
          'CODE': '2025-26 Winter Term 2 (UBC-O)',
          'Name': '2025-26 Winter Term 2 (UBC-O)',
          'START_DATE': '2025-01-06',
          'END_DATE': '2025-04-11',
          'Section': '001',
          'Seats': '30',
          'Status': 'Active',
          'Syllabus_URL': 'https://example.com',
          'DAY_OF_WEEK': '1',
          'Start_Time': '09:00',
          'End_Time': '10:30'
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ csvData: workdayCSVData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toHaveLength(4); // course, term, offering, meeting
      expect(data.errors).toBeUndefined();

      // Verify course record
      const courseRecord = data.bulkData.find((record: any) => record.type === 'course');
      expect(courseRecord).toEqual({
        type: 'course',
        subject: 'COSC',
        number: '499',
        title: 'Capstone Project',
        description: 'Final year project'
      });
    });

    it('should handle quoted headers and values', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
      const workdayCSVData = [
        {
          '"type"': 'course',
          '"subject"': 'COSC',
          '"number"': '499',
          '"title"': 'Capstone Project',
          '"description"': 'Final year project',
          '"code"': '2025-26 Winter Term 2 (UBC-O)',
          '"name"': '2025-26 Winter Term 2 (UBC-O)',
          '"start_date"': '2025-01-06',
          '"end_date"': '2025-04-11',
          '"section"': '001',
          '"seats"': '30',
          '"status"': 'Active',
          '"syllabus_url"': 'https://example.com',
          '"day_of_week"': '1',
          '"start_time"': '09:00',
          '"end_time"': '10:30'
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ csvData: workdayCSVData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toHaveLength(4); // course, term, offering, meeting
      expect(data.errors).toBeUndefined();
    });

    it('should handle missing optional fields gracefully', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
      const workdayCSVData = [
        {
          type: 'course',
          subject: 'COSC',
          number: '499',
          title: 'Capstone Project',
          description: '',
          code: '2025-26 Winter Term 2 (UBC-O)',
          name: '2025-26 Winter Term 2 (UBC-O)',
          start_date: '2025-01-06',
          end_date: '2025-04-11',
          section: '001',
          seats: '',
          status: '',
          syllabus_url: '',
          day_of_week: '',
          start_time: '',
          end_time: ''
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ csvData: workdayCSVData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toHaveLength(3); // course, term, offering (no meeting due to empty meeting fields)
      expect(data.errors).toBeUndefined();

      // Verify offering record with default values
      const offeringRecord = data.bulkData.find((record: any) => record.type === 'offering');
      expect(offeringRecord.seats).toBe(0);
      expect(offeringRecord.status).toBe('draft');
    });

    it('should parse intricate Workday CSV format with combined fields', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
      const workdayCSVData = [
        {
          'Course': 'View Course Section: ANTH_O 100-001 - Introduction to Cultural Anthropology',
          'Course Type': 'course',
          'Academic Period': '2025-26-W2',
          'Start/End Date': '2026-01-05 / 2026-04-09',
          'Description': 'Introduction to cultural anthropology concepts',
          'Seats': '45',
          'Status': 'Active',
          'Syllabus URL': 'https://example.com/syllabus',
          'Day of Week': 'Monday',
          'Start Time': '09:00',
          'End Time': '10:30'
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ csvData: workdayCSVData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toHaveLength(4); // course, term, offering, meeting
      expect(data.errors).toBeUndefined();

      // Verify course record
      const courseRecord = data.bulkData.find((record: any) => record.type === 'course');
      expect(courseRecord).toEqual({
        type: 'course',
        subject: 'ANTH',
        number: '100',
        title: 'Introduction to Cultural Anthropology',
        description: 'Introduction to cultural anthropology concepts'
      });

      // Verify term record
      const termRecord = data.bulkData.find((record: any) => record.type === 'term');
      expect(termRecord).toEqual({
        type: 'term',
        code: '2025-26-WinterTerm2',
        name: '2025-26-W2',
        start_date: '2026-01-05',
        end_date: '2026-04-09'
      });

      // Verify offering record
      const offeringRecord = data.bulkData.find((record: any) => record.type === 'offering');
      expect(offeringRecord).toEqual({
        type: 'offering',
        course_id: 'ANTH-100',
        term_id: '2025-26-WinterTerm2',
        section: '001',
        seats: 45,
        status: 'active',
        start_date: '2026-01-05',
        end_date: '2026-04-09',
        syllabus_url: 'https://example.com/syllabus'
      });

      // Verify meeting record
      const meetingRecord = data.bulkData.find((record: any) => record.type === 'meeting');
      expect(meetingRecord).toEqual({
        type: 'meeting',
        offering_id: 'ANTH-100-2025-26-WinterTerm2-001',
        day_of_week: 1,
        start_time: '09:00',
        end_time: '10:30'
      });
    });
  });

  describe('parseAcademicPeriod', () => {
    it('should parse winter term format correctly', () => {
      const result = parseAcademicPeriod('2025-26 Winter Term 2 (UBC-O)');
      expect(result).toEqual({
        year: '2025-26',
        term: 'Winter Term 2',
        campus: 'UBC-O',
        isSummer: false
      });
    });

    it('should parse summer session format correctly', () => {
      const result = parseAcademicPeriod('2025 Summer Session (UBC-O)');
      expect(result).toEqual({
        year: '2025',
        term: 'Summer Session',
        campus: 'UBC-O',
        isSummer: true
      });
    });

    it('should parse shortened winter term format correctly', () => {
      const result = parseAcademicPeriod('2025-26-W2');
      expect(result).toEqual({
        year: '2025-26',
        term: 'Winter Term 2',
        campus: 'UBC-O',
        isSummer: false
      });
    });

    it('should return null for invalid format', () => {
      const result = parseAcademicPeriod('Invalid Format');
      expect(result).toBeNull();
    });
  });

  describe('parseDayOfWeek function', () => {
    it('should parse numeric days correctly', async () => {
      const { parseDayOfWeek } = await import('@/app/api/admin/academic/parse-workday/route');
      
      expect(parseDayOfWeek('1')).toBe(1);
      expect(parseDayOfWeek('7')).toBe(7);
    });

    it('should parse text days correctly', async () => {
      const { parseDayOfWeek } = await import('@/app/api/admin/academic/parse-workday/route');
      
      expect(parseDayOfWeek('Monday')).toBe(1);
      expect(parseDayOfWeek('Mon')).toBe(1);
      expect(parseDayOfWeek('TUESDAY')).toBe(2);
      expect(parseDayOfWeek('Wed')).toBe(3);
      expect(parseDayOfWeek('Thursday')).toBe(4);
      expect(parseDayOfWeek('Fri')).toBe(5);
      expect(parseDayOfWeek('Saturday')).toBe(6);
      expect(parseDayOfWeek('Sun')).toBe(7);
    });

    it('should return original string for unparseable values', async () => {
      const { parseDayOfWeek } = await import('@/app/api/admin/academic/parse-workday/route');
      
      expect(parseDayOfWeek('Invalid')).toBe('Invalid');
      expect(parseDayOfWeek('8')).toBe('8'); // Out of range
      expect(parseDayOfWeek('0')).toBe('0'); // Out of range
    });

    it('should handle empty values', async () => {
      const { parseDayOfWeek } = await import('@/app/api/admin/academic/parse-workday/route');
      
      expect(parseDayOfWeek('')).toBeNull();
      expect(parseDayOfWeek(null as any)).toBeNull();
    });
  });

  describe('parseCourseField', () => {
    it('should parse "View Course Section" format correctly', () => {
      const result = parseCourseField('View Course Section: ANTH_O 100-001 - Introduction to Cultural Anthropology');
      expect(result).toEqual({
        subject: 'ANTH',
        number: '100',
        section: '001',
        title: 'Introduction to Cultural Anthropology'
      });
    });

    it('should parse simple course format correctly', () => {
      const result = parseCourseField('COSC_O 310 - Software Engineering');
      expect(result).toEqual({
        subject: 'COSC',
        number: '310',
        section: null,
        title: 'Software Engineering'
      });
    });

    it('should handle variations in spacing', () => {
      const result = parseCourseField('View Course Section:  MATH_O  201-002  -  Advanced Calculus');
      expect(result).toEqual({
        subject: 'MATH',
        number: '201',
        section: '002',
        title: 'Advanced Calculus'
      });
    });

    it('should return null for invalid formats', () => {
      expect(parseCourseField('Invalid Course Format')).toBeNull();
      expect(parseCourseField('')).toBeNull();
      expect(parseCourseField(null as any)).toBeNull();
    });
  });

  describe('parseStartEndDate', () => {
    it('should parse combined date format correctly', () => {
      const result = parseStartEndDate('2026-01-05 / 2026-04-09');
      expect(result).toEqual({
        start_date: '2026-01-05',
        end_date: '2026-04-09'
      });
    });

    it('should handle variations in spacing', () => {
      const result = parseStartEndDate('2026-01-05  /  2026-04-09');
      expect(result).toEqual({
        start_date: '2026-01-05',
        end_date: '2026-04-09'
      });
    });

    it('should return null for invalid formats', () => {
      expect(parseStartEndDate('2026-01-05')).toBeNull();
      expect(parseStartEndDate('Invalid Date Format')).toBeNull();
      expect(parseStartEndDate('')).toBeNull();
      expect(parseStartEndDate(null as any)).toBeNull();
    });
  });
}); 