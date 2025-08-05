import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { BulkUploadRecord } from '../bulk/route';

// Interface for raw Workday CSV row (before parsing)
interface RawWorkdayCSVRow {
  [key: string]: string;
}

// Interface for parsed Workday CSV row
interface WorkdayCSVRow {
  type: string;
  subject: string;
  number: string;
  title: string;
  description: string;
  code: string;
  name: string;
  start_date: string;
  end_date: string;
  section: string;
  seats: string;
  status: string;
  syllabus_url: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
}

// Interface for parsed academic period
interface ParsedAcademicPeriod {
  year: string;
  term: string;
  campus: string;
  isSummer: boolean;
}

export async function POST(request: Request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }

    const { csvData } = await request.json();
    
    if (!csvData || !Array.isArray(csvData)) {
      return NextResponse.json(
        { message: 'CSV data must be an array' },
        { status: 400 }
      );
    }

    const errors: string[] = [];
    
    // Parse raw Workday data into structured format
    const parsedCsvData: WorkdayCSVRow[] = [];
    
    for (let i = 0; i < csvData.length; i++) {
      try {
        const rawRow = csvData[i] as RawWorkdayCSVRow;
        const parsedRow: WorkdayCSVRow = {
          type: '',
          subject: '',
          number: '',
          title: '',
          description: '',
          code: '',
          name: '',
          start_date: '',
          end_date: '',
          section: '',
          seats: '',
          status: '',
          syllabus_url: '',
          day_of_week: '',
          start_time: '',
          end_time: ''
        };

        // Parse Course field to extract subject, number, section, title
        if (rawRow.Course) {
          const courseInfo = parseCourseField(rawRow.Course);
          if (courseInfo) {
            parsedRow.subject = courseInfo.subject;
            parsedRow.number = courseInfo.number;
            parsedRow.section = courseInfo.section;
            parsedRow.title = courseInfo.title;
          }
        }

        // Parse Academic Period
        if (rawRow['Academic Period']) {
          const academicPeriod = parseAcademicPeriod(rawRow['Academic Period']);
          if (academicPeriod) {
            parsedRow.name = rawRow['Academic Period'];
            parsedRow.code = `${academicPeriod.year}-${academicPeriod.term.replace(/\s+/g, '')}`;
          }
        }

        // Parse Start/End Date (handle if combined in one cell)
        if (rawRow['Start/End Date']) {
          const dateInfo = parseStartEndDate(rawRow['Start/End Date']);
          if (dateInfo) {
            parsedRow.start_date = dateInfo.start_date;
            parsedRow.end_date = dateInfo.end_date;
          }
        } else {
          // Handle separate start and end date fields
          parsedRow.start_date = rawRow['Start Date'] || rawRow.start_date || '';
          parsedRow.end_date = rawRow['End Date'] || rawRow.end_date || '';
        }

        // Map other fields
        parsedRow.type = rawRow['Course Type'] || rawRow.type || '';
        parsedRow.description = rawRow['Description'] || rawRow.description || '';
        parsedRow.seats = rawRow['Seats'] || rawRow.seats || '';
        parsedRow.status = rawRow['Status'] || rawRow.status || '';
        parsedRow.syllabus_url = rawRow['Syllabus URL'] || rawRow.syllabus_url || '';
        parsedRow.day_of_week = rawRow['Day of Week'] || rawRow.day_of_week || '';
        parsedRow.start_time = rawRow['Start Time'] || rawRow.start_time || '';
        parsedRow.end_time = rawRow['End Time'] || rawRow.end_time || '';

        parsedCsvData.push(parsedRow);
      } catch (error) {
        errors.push(`Row ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    const bulkData: BulkUploadRecord[] = [];

    // Track unique courses and terms to avoid duplicates
    const processedCourses = new Set<string>();
    const processedTerms = new Set<string>();

    for (let i = 0; i < parsedCsvData.length; i++) {
      try {
        const row = parsedCsvData[i] as WorkdayCSVRow;
        
        // Skip non-course records (case-insensitive)
        if (!row.type || row.type.toLowerCase() !== 'course') {
          continue;
        }

        // Validate required fields
        if (!row.subject || !row.number || !row.code || !row.name) {
          errors.push(`Row ${i + 1}: Missing required fields (subject, number, code, or name)`);
          continue;
        }

        // Parse academic period to extract term information
        const academicPeriod = parseAcademicPeriod(row.name);
        if (!academicPeriod) {
          errors.push(`Row ${i + 1}: Invalid academic period format: ${row.name}`);
          continue;
        }

        // Create course record (only once per unique course)
        const courseKey = `${row.subject}-${row.number}`;
        if (!processedCourses.has(courseKey)) {
          bulkData.push({
            type: 'course',
            subject: row.subject?.trim() || null,
            number: row.number?.trim() || null,
            title: row.title?.trim() || null,
            description: row.description?.trim() || null
          });
          processedCourses.add(courseKey);
        }

        // Create term record (only once per unique term)
        if (!processedTerms.has(row.code)) {
          bulkData.push({
            type: 'term',
            code: row.code?.trim() || null,
            name: row.name?.trim() || null,
            start_date: row.start_date?.trim() || null,
            end_date: row.end_date?.trim() || null
          });
          processedTerms.add(row.code);
        }

        // Create offering record
        bulkData.push({
          type: 'offering',
          course_id: courseKey,
          term_id: row.code?.trim(),
          section: row.section?.trim() || null,
          seats: parseInt(row.seats?.toString() || '0') || 0,
          status: (row.status?.trim() || 'draft').toLowerCase(),
          start_date: row.start_date?.trim() || null,
          end_date: row.end_date?.trim() || null,
          syllabus_url: row.syllabus_url?.trim() || null
        });

        // Create meeting record if meeting data is available
        if (row.day_of_week?.toString().trim() && row.start_time?.toString().trim() && row.end_time?.toString().trim()) {
          bulkData.push({
            type: 'meeting',
            offering_id: `${row.subject}-${row.number}-${row.code}-${row.section}`,
            day_of_week: parseDayOfWeek(row.day_of_week.toString().trim()),
            start_time: row.start_time.toString().trim(),
            end_time: row.end_time.toString().trim()
          });
        }

      } catch (error) {
        errors.push(`Row ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return NextResponse.json({
      bulkData,
      errors: errors.length > 0 ? errors : undefined,
      summary: {
        courses: processedCourses.size,
        terms: processedTerms.size,
        offerings: parsedCsvData.filter(row => row.type === 'course').length,
        meetings: parsedCsvData.filter(row => row.type === 'course' && row.day_of_week && row.start_time && row.end_time).length
      }
    });

  } catch (error) {
    console.error('Error parsing Workday CSV:', error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Failed to parse CSV data' },
      { status: 500 }
    );
  }
}

/**
 * Parse academic period string to extract year, term, and campus information
 * Handles both winter terms ("2025-26 Winter Term 2 (UBC-O)") and summer sessions ("2025 Summer Session (UBC-O)")
 */
export function parseAcademicPeriod(academicPeriod: string): ParsedAcademicPeriod | null {
  if (!academicPeriod) return null;

  // Handle summer session format: "2025 Summer Session (UBC-O)"
  const summerMatch = academicPeriod.match(/^(\d{4})\s+Summer\s+Session\s+\(([^)]+)\)$/);
  if (summerMatch) {
    return {
      year: summerMatch[1],
      term: 'Summer Session',
      campus: summerMatch[2],
      isSummer: true
    };
  }

  // Handle winter term format: "2025-26 Winter Term 2 (UBC-O)"
  const winterMatch = academicPeriod.match(/^(\d{4})-(\d{2})\s+(Winter|Spring|Fall)\s+Term\s+(\d+)\s+\(([^)]+)\)$/);
  if (winterMatch) {
    return {
      year: `${winterMatch[1]}-${winterMatch[2]}`,
      term: `${winterMatch[3]} Term ${winterMatch[4]}`,
      campus: winterMatch[5],
      isSummer: false
    };
  }

  // Handle alternative winter term format: "2025-26 Winter Term 2"
  const altWinterMatch = academicPeriod.match(/^(\d{4})-(\d{2})\s+(Winter|Spring|Fall)\s+Term\s+(\d+)$/);
  if (altWinterMatch) {
    return {
      year: `${altWinterMatch[1]}-${altWinterMatch[2]}`,
      term: `${altWinterMatch[3]} Term ${altWinterMatch[4]}`,
      campus: 'UBC-O', // Default campus
      isSummer: false
    };
  }

  // Handle shortened winter term format: "2025-26-W2"
  const shortWinterMatch = academicPeriod.match(/^(\d{4})-(\d{2})-W(\d+)$/);
  if (shortWinterMatch) {
    return {
      year: `${shortWinterMatch[1]}-${shortWinterMatch[2]}`,
      term: `Winter Term ${shortWinterMatch[3]}`,
      campus: 'UBC-O', // Default campus
      isSummer: false
    };
  }

  return null;
}

/**
 * Parse day of week from various formats
 * Handles both numeric (1-7) and text formats (Mon, Monday, etc.)
 */
export function parseDayOfWeek(dayOfWeek: string): number | string {
  if (!dayOfWeek) return null;

  // Try to parse as number first
  const numericDay = parseInt(dayOfWeek);
  if (!isNaN(numericDay) && numericDay >= 1 && numericDay <= 7) {
    return numericDay;
  }

  // Parse text formats
  const dayMap: { [key: string]: number } = {
    'monday': 1, 'mon': 1,
    'tuesday': 2, 'tue': 2,
    'wednesday': 3, 'wed': 3,
    'thursday': 4, 'thu': 4,
    'friday': 5, 'fri': 5,
    'saturday': 6, 'sat': 6,
    'sunday': 7, 'sun': 7
  };

  const dayName = dayOfWeek.toLowerCase().trim();
  const mappedDay = dayMap[dayName];
  
  if (mappedDay) {
    return mappedDay;
  }

  // If we can't parse it, return the original string
  return dayOfWeek;
}

/**
 * Parse Course field to extract subject, number, section, and title
 * Handles formats like:
 * - "View Course Section: ANTH_O 100-001 - Introduction to Cultural Anthropology"
 * - "COSC_O 310 - Software Engineering"
 */
export function parseCourseField(courseField: string): { subject: string; number: string; section: string; title: string } | null {
  if (!courseField) return null;

  // Pattern 1: "View Course Section: ANTH_O 100-001 - Introduction to Cultural Anthropology"
  const viewSectionMatch = courseField.match(/View Course Section:\s*([A-Z]+)_O\s+(\d+)-(\d+)\s*-\s*(.+)/);
  if (viewSectionMatch) {
    return {
      subject: viewSectionMatch[1],
      number: viewSectionMatch[2],
      section: viewSectionMatch[3],
      title: viewSectionMatch[4].trim()
    };
  }

  // Pattern 2: "COSC_O 310 - Software Engineering" (without section)
  const simpleMatch = courseField.match(/^([A-Z]+)_O\s+(\d+)\s*-\s*(.+)$/);
  if (simpleMatch) {
    return {
      subject: simpleMatch[1],
      number: simpleMatch[2],
      section: null,
      title: simpleMatch[3].trim()
    };
  }

  return null;
}

/**
 * Parse Start/End Date field if they are combined in one cell
 * Handles formats like: "2026-01-05 / 2026-04-09"
 */
export function parseStartEndDate(dateField: string): { start_date: string; end_date: string } | null {
  if (!dateField) return null;

  // Pattern: "2026-01-05 / 2026-04-09"
  const dateMatch = dateField.match(/^(\d{4}-\d{2}-\d{2})\s*\/\s*(\d{4}-\d{2}-\d{2})$/);
  if (dateMatch) {
    return {
      start_date: dateMatch[1],
      end_date: dateMatch[2]
    };
  }

  return null;
} 