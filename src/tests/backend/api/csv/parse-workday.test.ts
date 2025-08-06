import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { parseAcademicPeriod, parseDayOfWeek, parseCourseField, parseStartEndDate, inferSummerTermFromDates, validateDescription, parseSeats, parseMeetingPatterns } from '@/app/api/admin/academic/parse-workday/route';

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
           'Course': 'COSC_O 499-201 - Capstone Project',
           'Course Type': 'course',
           'Academic Period': '2025-26 Winter Term 2 (UBC-O)',
           'Start Date': '2025-01-06',
           'End Date': '2025-04-11',
           'Description': 'Final year project',
           'Seats': '30',
           'Status': 'Active',
           'Syllabus URL': 'https://example.com',
           'Day of Week': '1',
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

      // Verify term record with converted term code
      const termRecord = data.bulkData.find((record: any) => record.type === 'term');
      expect(termRecord).toEqual({
        type: 'term',
        code: '2025-26-W2', // Converted from "2025-26 Winter Term 2 (UBC-O)"
        name: 'Winter Term 2', // Parsed term name
        start_date: '2025-01-06', // Keep YYYY-MM-DD format as expected by system
        end_date: '2025-04-11' // Keep YYYY-MM-DD format as expected by system
      });

             // Verify offering record
       const offeringRecord = data.bulkData.find((record: any) => record.type === 'offering');
                               expect(offeringRecord).toEqual({
           type: 'offering',
           course_id: 'COSC-499',
           term_id: '2025-26-W2', // Uses converted term code
           section: '201', // Section from course format
           seats: 30, // Parsed from "15 of 30"
           status: 'active',
           start_date: '2025-01-06', // Keep YYYY-MM-DD format as expected by system
           end_date: '2025-04-11', // Keep YYYY-MM-DD format as expected by system
           syllabus_url: 'https://example.com'
         });

       // Verify meeting record
       const meetingRecord = data.bulkData.find((record: any) => record.type === 'meeting');
       expect(meetingRecord).toEqual({
         type: 'meeting',
         offering_id: 'COSC-499-2025-26-W2-201', // Uses converted term code with section
         day_of_week: 1,
         start_time: '09:00',
         end_time: '10:30'
       });
    });

    it('should parse summer session Workday CSV data correctly', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
             const workdayCSVData = [
         {
           'Course': 'MATH_O 101-101 - Calculus I',
           'Course Type': 'course',
           'Academic Period': '2025 Summer Session (UBC-O)',
           'Start Date': '2025-05-01',
           'End Date': '2025-06-30',
                     'Description': 'Introduction to calculus',
          'Seats': '10 of 25',
          'Status': 'Active',
           'Syllabus URL': 'https://example.com/math101',
           'Day of Week': 'Mon',
           'Start Time': '10:00',
           'End Time': '11:30'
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

      // Verify term record with summer term inference
      const termRecord = data.bulkData.find((record: any) => record.type === 'term');
      expect(termRecord).toEqual({
        type: 'term',
        code: '2024-25-S1', // Converted from "2025 Summer Session (UBC-O)" with S1 inference
        name: 'Summer Term S1', // Parsed term name
        start_date: '2025-05-01', // Keep YYYY-MM-DD format as expected by system
        end_date: '2025-06-30' // Keep YYYY-MM-DD format as expected by system
      });

             // Verify meeting record with text day of week
       const meetingRecord = data.bulkData.find((record: any) => record.type === 'meeting');
       expect(meetingRecord).toEqual({
         type: 'meeting',
         offering_id: 'MATH-101-2024-25-S1-101', // Uses converted term code with section
         day_of_week: 1, // 'Mon' should be converted to 1
         start_time: '10:00',
         end_time: '11:30'
       });
    });

    it('should handle full summer course (S1 & S2) correctly', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
             const workdayCSVData = [
         {
           'Course': 'PHYS_O 101-101 - Physics I',
           'Course Type': 'course',
           'Academic Period': '2025 Summer Session (UBC-O)',
           'Start Date': '2025-05-01',
           'End Date': '2025-08-31', // Full summer (May-August)
           'Description': 'Introduction to physics',
           'Seats': '30',
           'Status': 'Active',
           'Syllabus URL': 'https://example.com/physics101',
           'Day of Week': 'Monday',
           'Start Time': '14:00',
           'End Time': '15:30'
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
      expect(data.bulkData).toHaveLength(7); // 1 course + 2 terms (S1 & S2) + 2 offerings + 2 meetings (one for each offering)
      expect(data.errors).toBeUndefined();

      // Verify two separate term records for S1 & S2
      const termRecords = data.bulkData.filter((record: any) => record.type === 'term');
      expect(termRecords).toHaveLength(2);
      
      const s1Term = termRecords.find((term: any) => term.code === '2024-25-S1');
      const s2Term = termRecords.find((term: any) => term.code === '2024-25-S2');
      
      expect(s1Term).toBeDefined();
      expect(s2Term).toBeDefined();
      expect(s1Term.name).toBe('Summer Term S1');
      expect(s2Term.name).toBe('Summer Term S2');

      // Verify two separate offering records
      const offeringRecords = data.bulkData.filter((record: any) => record.type === 'offering');
      expect(offeringRecords).toHaveLength(2);
      
      const s1Offering = offeringRecords.find((offering: any) => offering.term_id === '2024-25-S1');
      const s2Offering = offeringRecords.find((offering: any) => offering.term_id === '2024-25-S2');
      
      expect(s1Offering).toBeDefined();
      expect(s2Offering).toBeDefined();
      expect(s1Offering.course_id).toBe('PHYS-101');
      expect(s2Offering.course_id).toBe('PHYS-101');
    });

    it('should skip non-course records', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
             const workdayCSVData = [
         {
           'Course': 'COSC_O 499-201 - Capstone Project',
           'Course Type': 'instructor',
           'Academic Period': '2025-26 Winter Term 2 (UBC-O)',
           'Start Date': '2025-01-06',
           'End Date': '2025-04-11',
           'Description': 'Final year project',
           'Seats': '30',
           'Status': 'Active',
           'Syllabus URL': 'https://example.com',
           'Day of Week': '1',
           'Start Time': '09:00',
           'End Time': '10:30'
         },
         {
           'Course': 'COSC_O 499-201 - Capstone Project',
           'Course Type': 'course',
           'Academic Period': '2025-26 Winter Term 2 (UBC-O)',
           'Start Date': '2025-01-06',
           'End Date': '2025-04-11',
           'Description': 'Final year project',
           'Seats': '30',
           'Status': 'Active',
           'Syllabus URL': 'https://example.com',
           'Day of Week': '1',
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
      expect(data.bulkData).toHaveLength(4); // Only the course record should be processed
      expect(data.summary.courses).toBe(1);
      expect(data.summary.offerings).toBe(1);
    });

    it('should handle duplicate courses and terms', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
      const workdayCSVData = [
        {
          'Course': 'View Course Section: COSC_O 499-001 - Capstone Project',
          'Course Type': 'course',
          'Academic Period': '2025-26 Winter Term 2 (UBC-O)',
          'Start Date': '2025-01-06',
          'End Date': '2025-04-11',
          'Description': 'Final year project',
          'Seats': '15 of 30',
          'Status': 'Active',
          'Syllabus URL': 'https://example.com',
          'Day of Week': '1',
          'Start Time': '09:00',
          'End Time': '10:30'
        },
        {
          'Course': 'View Course Section: COSC_O 499-002 - Capstone Project',
          'Course Type': 'course',
          'Academic Period': '2025-26 Winter Term 2 (UBC-O)',
          'Start Date': '2025-01-06',
          'End Date': '2025-04-11',
          'Description': 'Final year project',
          'Seats': '25',
          'Status': 'Active',
          'Syllabus URL': 'https://example.com',
          'Day of Week': '2',
          'Start Time': '14:00',
          'End Time': '15:30'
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

      // Verify offering records have correct sections
      const offeringRecords = data.bulkData.filter((record: any) => record.type === 'offering');
      expect(offeringRecords).toHaveLength(2);
      
      const section001Offering = offeringRecords.find((offering: any) => offering.section === '001');
      const section002Offering = offeringRecords.find((offering: any) => offering.section === '002');
      
      expect(section001Offering).toBeDefined();
      expect(section002Offering).toBeDefined();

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
           'Course': 'COSC_O 499-201 - Capstone Project',
           'Course Type': 'course',
           'Academic Period': '2025-26 Winter Term 2 (UBC-O)',
           'Start Date': '2025-01-06',
           'End Date': '2025-04-11',
           'Description': 'Final year project',
           'Seats': '30',
           'Status': 'Active',
           'Syllabus URL': 'https://example.com',
           'Day of Week': '',
           'Start Time': '',
           'End Time': ''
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
           'Course': 'COSC_O 499-201 - Capstone Project',
           'Course Type': 'course',
           'Academic Period': 'Invalid Format',
           'Start Date': '2025-01-06',
           'End Date': '2025-04-11',
           'Description': 'Final year project',
           'Seats': '30',
           'Status': 'Active',
           'Syllabus URL': 'https://example.com',
           'Day of Week': '1',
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
           'Course': 'COSC_O 499-201 - Capstone Project',
           'Course Type': 'course',
           'Academic Period': '2025-26 Winter Term 2 (UBC-O)',
           'Start Date': '2025-01-06',
           'End Date': '2025-04-11',
           'Description': '',
           'Seats': '',
           'Status': '',
           'Syllabus URL': '',
           'Day of Week': '',
           'Start Time': '',
           'End Time': ''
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
           code: '2025-26-W2', // Converted from "2025-26-W2"
           name: 'Winter Term 2', // Parsed term name
           start_date: '2026-01-05', // Keep YYYY-MM-DD format as expected by system
           end_date: '2026-04-09' // Keep YYYY-MM-DD format as expected by system
         });

      // Verify offering record
      const offeringRecord = data.bulkData.find((record: any) => record.type === 'offering');
                            expect(offeringRecord).toEqual({
           type: 'offering',
           course_id: 'ANTH-100',
           term_id: '2025-26-W2',
           section: '001',
           seats: 45,
           status: 'active',
           start_date: '2026-01-05', // Keep YYYY-MM-DD format as expected by system
           end_date: '2026-04-09', // Keep YYYY-MM-DD format as expected by system
           syllabus_url: 'https://example.com/syllabus'
         });

      // Verify meeting record
      const meetingRecord = data.bulkData.find((record: any) => record.type === 'meeting');
      expect(meetingRecord).toEqual({
        type: 'meeting',
        offering_id: 'ANTH-100-2025-26-W2-001',
        day_of_week: 1,
        start_time: '09:00',
        end_time: '10:30'
      });
    });

    it('should parse Workday CSV with dash-separated dates', async () => {
      const { POST } = await import('@/app/api/admin/academic/parse-workday/route');
      
             const workdayCSVData = [
         {
           'Course': 'COSC_O 310-101 - Software Engineering',
           'Course Type': 'course',
           'Academic Period': '2025 Summer Session (UBC-O)',
           'Start/End Date': '2025-05-12 - 2025-06-19',
           'Description': 'Software engineering principles',
           'Seats': '40',
           'Status': 'Active',
           'Syllabus URL': 'https://example.com/cosc310',
           'Day of Week': 'Tuesday',
           'Start Time': '13:00',
           'End Time': '14:30'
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

      // Verify term record with S1 inference from dates
      const termRecord = data.bulkData.find((record: any) => record.type === 'term');
      expect(termRecord).toEqual({
        type: 'term',
        code: '2024-25-S1', // Converted from "2025 Summer Session (UBC-O)" with S1 inference
        name: 'Summer Term S1', // Parsed term name
        start_date: '2025-05-12', // Keep YYYY-MM-DD format as expected by system
        end_date: '2025-06-19' // Keep YYYY-MM-DD format as expected by system
      });

             // Verify offering record
       const offeringRecord = data.bulkData.find((record: any) => record.type === 'offering');
                               expect(offeringRecord).toEqual({
           type: 'offering',
           course_id: 'COSC-310',
           term_id: '2024-25-S1',
           section: '101', // Section from course format
           seats: 40,
           status: 'active',
           start_date: '2025-05-12', // Keep YYYY-MM-DD format as expected by system
           end_date: '2025-06-19', // Keep YYYY-MM-DD format as expected by system
           syllabus_url: 'https://example.com/cosc310'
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
        isSummer: false,
        termCode: '2025-26-W2',
        name: 'Winter Term 2'
      });
    });

    it('should parse summer session format correctly with S1 inference', () => {
      const result = parseAcademicPeriod('2025 Summer Session (UBC-O)', '2025-05-01', '2025-06-30');
      expect(result).toEqual({
        year: '2024-25',
        term: 'Summer Term S1',
        campus: 'UBC-O',
        isSummer: true,
        termCode: '2024-25-S1',
        name: 'Summer Term S1'
      });
    });

    it('should parse summer session format correctly with S2 inference', () => {
      const result = parseAcademicPeriod('2025 Summer Session (UBC-O)', '2025-07-01', '2025-08-31');
      expect(result).toEqual({
        year: '2024-25',
        term: 'Summer Term S2',
        campus: 'UBC-O',
        isSummer: true,
        termCode: '2024-25-S2',
        name: 'Summer Term S2'
      });
    });

    it('should parse summer session format correctly with S1&S2 inference', () => {
      const result = parseAcademicPeriod('2025 Summer Session (UBC-O)', '2025-05-01', '2025-08-31');
      expect(result).toEqual({
        year: '2024-25',
        term: 'Summer Term S1&S2',
        campus: 'UBC-O',
        isSummer: true,
        termCode: '2024-25-S1&S2',
        name: 'Summer Term S1&S2'
      });
    });

    it('should parse shortened winter term format correctly', () => {
      const result = parseAcademicPeriod('2025-26-W2');
      expect(result).toEqual({
        year: '2025-26',
        term: 'Winter Term 2',
        campus: 'UBC-O',
        isSummer: false,
        termCode: '2025-26-W2',
        name: 'Winter Term 2'
      });
    });

    it('should parse alternative winter term format correctly', () => {
      const result = parseAcademicPeriod('2025-26 Winter Term 2');
      expect(result).toEqual({
        year: '2025-26',
        term: 'Winter Term 2',
        campus: 'UBC-O',
        isSummer: false,
        termCode: '2025-26-W2',
        name: 'Winter Term 2'
      });
    });

    it('should return null for invalid format', () => {
      const result = parseAcademicPeriod('Invalid Format');
      expect(result).toBeNull();
    });
  });

  describe('inferSummerTermFromDates', () => {
    it('should infer S1 from May-June dates', () => {
      const result = inferSummerTermFromDates('2025-05-01', '2025-06-30', '2025');
      expect(result).toEqual({
        isSummer: true,
        termType: 'S1',
        inferredYear: '2025'
      });
    });

    it('should infer S2 from July-August dates', () => {
      const result = inferSummerTermFromDates('2025-07-01', '2025-08-31', '2025');
      expect(result).toEqual({
        isSummer: true,
        termType: 'S2',
        inferredYear: '2025'
      });
    });

    it('should infer S1&S2 from May-August dates', () => {
      const result = inferSummerTermFromDates('2025-05-01', '2025-08-31', '2025');
      expect(result).toEqual({
        isSummer: true,
        termType: 'S1&S2',
        inferredYear: '2025'
      });
    });

    it('should return non-summer for winter dates', () => {
      const result = inferSummerTermFromDates('2025-01-01', '2025-04-30', '2025');
      expect(result).toEqual({
        isSummer: false,
        termType: null,
        inferredYear: '2025'
      });
    });

    it('should handle missing dates', () => {
      const result = inferSummerTermFromDates('', '', '2025');
      expect(result).toEqual({
        isSummer: false,
        termType: null,
        inferredYear: '2025'
      });
    });

    it('should handle invalid date formats gracefully', () => {
      const result = inferSummerTermFromDates('invalid-date', 'invalid-date', '2025');
      expect(result).toEqual({
        isSummer: false,
        termType: null,
        inferredYear: '2025'
      });
    });
  });

  describe('validateDescription', () => {
    it('should return empty string for null/undefined', () => {
      expect(validateDescription('')).toBe('');
      expect(validateDescription(null as any)).toBe('');
    });

    it('should return description within limit', () => {
      const shortDesc = 'Short description';
      expect(validateDescription(shortDesc)).toBe(shortDesc);
    });

    it('should truncate description exceeding limit', () => {
      const longDesc = 'A'.repeat(1001);
      const result = validateDescription(longDesc);
      expect(result.length).toBe(1000);
      expect(result).toBe('A'.repeat(1000));
    });

    it('should handle exact limit', () => {
      const exactDesc = 'A'.repeat(1000);
      expect(validateDescription(exactDesc)).toBe(exactDesc);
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

         it('should parse course format with section correctly', () => {
       const result = parseCourseField('COSC_O 310-101 - Software Engineering');
       expect(result).toEqual({
         subject: 'COSC',
         number: '310',
         section: '101',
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
    it('should parse slash-separated date format correctly', () => {
      const result = parseStartEndDate('2026-01-05 / 2026-04-09');
      expect(result).toEqual({
        start_date: '2026-01-05', // Keep YYYY-MM-DD format as expected by system
        end_date: '2026-04-09' // Keep YYYY-MM-DD format as expected by system
      });
    });

    it('should parse dash-separated date format correctly', () => {
      const result = parseStartEndDate('2025-05-12 - 2025-06-19');
      expect(result).toEqual({
        start_date: '2025-05-12', // Keep YYYY-MM-DD format as expected by system
        end_date: '2025-06-19' // Keep YYYY-MM-DD format as expected by system
      });
    });

    it('should handle variations in spacing', () => {
      const result = parseStartEndDate('2026-01-05  /  2026-04-09');
      expect(result).toEqual({
        start_date: '2026-01-05', // Keep YYYY-MM-DD format as expected by system
        end_date: '2026-04-09' // Keep YYYY-MM-DD format as expected by system
      });
    });

    it('should handle dash format with spacing', () => {
      const result = parseStartEndDate('2025-05-12  -  2025-06-19');
      expect(result).toEqual({
        start_date: '2025-05-12', // Keep YYYY-MM-DD format as expected by system
        end_date: '2025-06-19' // Keep YYYY-MM-DD format as expected by system
      });
    });

    it('should return null for invalid formats', () => {
      expect(parseStartEndDate('2026-01-05')).toBeNull();
      expect(parseStartEndDate('Invalid Date Format')).toBeNull();
      expect(parseStartEndDate('')).toBeNull();
      expect(parseStartEndDate(null as any)).toBeNull();
    });

    it('should return null for single date', () => {
      expect(parseStartEndDate('2026-01-05')).toBeNull();
    });

    it('should return null for malformed dates', () => {
      expect(parseStartEndDate('2026-01-05 / invalid')).toBeNull();
      expect(parseStartEndDate('invalid / 2026-04-09')).toBeNull();
    });
  });

  describe('term name parsing from academic period', () => {
    it('should parse winter term name correctly', () => {
      const result = parseAcademicPeriod('2025-26 Winter Term 1 (UBC-O)');
      expect(result?.name).toBe('Winter Term 1');
    });

    it('should parse winter term 2 name correctly', () => {
      const result = parseAcademicPeriod('2026-27 Winter Term 2 (UBC-O)');
      expect(result?.name).toBe('Winter Term 2');
    });

    it('should parse summer term 1 name correctly', () => {
      const result = parseAcademicPeriod('2025 Summer Session (UBC-O)', '2025-05-01', '2025-06-30');
      expect(result?.name).toBe('Summer Term S1');
    });

    it('should parse summer term 2 name correctly', () => {
      const result = parseAcademicPeriod('2025 Summer Session (UBC-O)', '2025-07-01', '2025-08-31');
      expect(result?.name).toBe('Summer Term S2');
    });

    it('should parse full summer term name correctly', () => {
      const result = parseAcademicPeriod('2025 Summer Session (UBC-O)', '2025-05-01', '2025-08-31');
      expect(result?.name).toBe('Summer Term S1&S2');
    });
  });

  describe('parseSeats', () => {
    it('should parse "X of Y" format correctly', () => {
      expect(parseSeats('39 of 60')).toBe(60);
      expect(parseSeats('0 of 150')).toBe(150);
      expect(parseSeats('25 of 30')).toBe(30);
    });

    it('should handle direct number format', () => {
      expect(parseSeats('60')).toBe(60);
      expect(parseSeats('150')).toBe(150);
      expect(parseSeats('0')).toBe(0);
    });

    it('should handle variations in spacing', () => {
      expect(parseSeats('39  of  60')).toBe(60);
      expect(parseSeats('0   of   150')).toBe(150);
    });

    it('should return 0 for invalid formats', () => {
      expect(parseSeats('Invalid')).toBe(0);
      expect(parseSeats('')).toBe(0);
      expect(parseSeats('of 60')).toBe(0);
      expect(parseSeats('39 of')).toBe(0);
    });

    it('should handle null/undefined values', () => {
      expect(parseSeats(null as any)).toBe(0);
      expect(parseSeats(undefined as any)).toBe(0);
    });
  });

  describe('parseMeetingPatterns', () => {
    it('should parse meeting patterns with single day correctly', () => {
      const result = parseMeetingPatterns('UBCO | Library (LIB) | Floor: 3 | Room: 305 | Mon | 11:00 a.m. - 12:30 p.m. | 2026-01-05 - 2026-02-11');
      expect(result).toEqual([
        {
          day_of_week: 1, // Monday
          start_time: '11:00',
          end_time: '12:30'
        }
      ]);
    });

    it('should parse meeting patterns with multiple days correctly', () => {
      const result = parseMeetingPatterns('UBCO | Library (LIB) | Floor: 3 | Room: 305 | Mon Wed | 11:00 a.m. - 12:30 p.m. | 2026-01-05 - 2026-02-11');
      expect(result).toEqual([
        {
          day_of_week: 1, // Monday
          start_time: '11:00',
          end_time: '12:30'
        },
        {
          day_of_week: 3, // Wednesday
          start_time: '11:00',
          end_time: '12:30'
        }
      ]);
    });

    it('should parse meeting patterns with three days correctly', () => {
      const result = parseMeetingPatterns('UBCO | Charles E. Fipke Centre for Innovative Research (FIP) | Floor: 1 | Room: 121 | Mon Wed Thu | 12:30 p.m. - 3:00 p.m. | 2025-05-12 - 2025-06-19');
      expect(result).toEqual([
        {
          day_of_week: 1, // Monday
          start_time: '12:30',
          end_time: '15:00'
        },
        {
          day_of_week: 3, // Wednesday
          start_time: '12:30',
          end_time: '15:00'
        },
        {
          day_of_week: 4, // Thursday
          start_time: '12:30',
          end_time: '15:00'
        }
      ]);
    });

    it('should handle 12-hour time conversion correctly', () => {
      const result = parseMeetingPatterns('Location | Mon Wed | 12:30 p.m. - 2:00 p.m. | 2025-09-02 - 2025-11-05');
      expect(result).toEqual([
        {
          day_of_week: 1, // Monday
          start_time: '12:30',
          end_time: '14:00'
        },
        {
          day_of_week: 3, // Wednesday
          start_time: '12:30',
          end_time: '14:00'
        }
      ]);
    });

    it('should handle midnight times correctly', () => {
      const result = parseMeetingPatterns('Location | Mon | 12:00 a.m. - 1:00 a.m. | 2025-01-01 - 2025-01-31');
      expect(result).toEqual([
        {
          day_of_week: 1, // Monday
          start_time: '00:00',
          end_time: '01:00'
        }
      ]);
    });

    it('should handle noon times correctly', () => {
      const result = parseMeetingPatterns('Location | Fri | 12:00 p.m. - 1:00 p.m. | 2025-01-01 - 2025-01-31');
      expect(result).toEqual([
        {
          day_of_week: 5, // Friday
          start_time: '12:00',
          end_time: '13:00'
        }
      ]);
    });

    it('should return empty array for invalid formats', () => {
      expect(parseMeetingPatterns('Invalid format')).toEqual([]);
      expect(parseMeetingPatterns('No time info | Mon Wed')).toEqual([]);
      expect(parseMeetingPatterns('No days | 11:00 a.m. - 12:30 p.m.')).toEqual([]);
      expect(parseMeetingPatterns('')).toEqual([]);
    });

    it('should handle null/undefined values', () => {
      expect(parseMeetingPatterns(null as any)).toEqual([]);
      expect(parseMeetingPatterns(undefined as any)).toEqual([]);
    });
  });
}); 