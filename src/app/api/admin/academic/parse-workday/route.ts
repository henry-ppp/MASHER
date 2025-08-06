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
  meeting_patterns?: string; // Optional field for Meeting Patterns
}

// Interface for parsed academic period
interface ParsedAcademicPeriod {
  year: string;
  term: string;
  campus: string;
  isSummer: boolean;
  termCode: string; // New field for the converted term code
  name: string; // The parsed term name (e.g., "Winter Term 1", "Summer Term 1")
}

// Interface for summer term inference
interface SummerTermInfo {
  isSummer: boolean;
  termType: 'S1' | 'S2' | 'S1&S2' | null;
  inferredYear: string;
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
        
        // Handle both horizontal (traditional) and vertical (key-value) CSV formats
        let normalizedRow: RawWorkdayCSVRow = {};
        
        // Debug logging for first row to see structure
        if (i === 0) {
          console.log('🔍 Raw data from CSV:', rawRow);
          console.log('🔍 Raw keys:', Object.keys(rawRow));
        }
        
        // Detect if this is vertical format (key-value pairs)
        const keys = Object.keys(rawRow);
        const isVerticalFormat = keys.length === 2 && keys.some(k => 
          k.toLowerCase().includes('view course section') ||
          k.toLowerCase().includes('course') ||
          k.toLowerCase().includes('academic period')
        );
        
        if (isVerticalFormat) {
          console.log('📊 Detected VERTICAL format - using direct field mapping');
          // For vertical format, use the keys directly (they are the field names)
          normalizedRow = { ...rawRow };
        } else {
          console.log('📊 Detected HORIZONTAL format - using header normalization');
          // Traditional horizontal format - normalize headers
          for (const [key, value] of Object.entries(rawRow)) {
            const normalizedKey = key.replace(/^"|"$/g, '').trim().toLowerCase().replace(/\s+/g, '_');
            normalizedRow[normalizedKey] = value;
          }
        }
        
        if (i === 0) {
          console.log('🔄 Final normalized data:', normalizedRow);
        }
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
        // Handle both vertical and horizontal formats
        let courseFieldValue = null;
        
        // Find the course field by checking for different patterns
        // PRIORITY: "View Course Section" field first (contains section numbers)
        for (const [key, value] of Object.entries(normalizedRow)) {
          // For vertical format, check direct field names
          if (key.toLowerCase().includes('view course section')) {
            courseFieldValue = value || key; // Use key if value is empty (like in the header)
            console.log(`🎯 Found "View Course Section" field "${key}": "${courseFieldValue}"`);
            break;
          }
        }
        
        // FALLBACK: If no "View Course Section" found, look for "Course" field
        if (!courseFieldValue) {
          for (const [key, value] of Object.entries(normalizedRow)) {
            if (key.toLowerCase() === 'course' ||
                // For horizontal format, check normalized names  
                key.includes('view_course_section') || key === 'course') {
              courseFieldValue = value;
              console.log(`🎯 Found "Course" field "${key}": "${courseFieldValue}"`);
              break;
            }
          }
        }
        
        if (courseFieldValue) {
          console.log(`🎯 Attempting to parse course field: "${courseFieldValue}"`);
          console.log(`🔍 Course field type: ${typeof courseFieldValue}, length: ${courseFieldValue.length}`);
          
          const courseInfo = parseCourseField(courseFieldValue);
          if (courseInfo) {
            parsedRow.subject = courseInfo.subject;
            parsedRow.number = courseInfo.number;
            parsedRow.section = courseInfo.section;
            parsedRow.title = courseInfo.title;
            console.log(`✅ Parsed course info:`, courseInfo);
          } else {
            console.log(`❌ Failed to parse course field: "${courseFieldValue}"`);
            console.log(`🔍 Testing regex patterns:`);
            console.log(`  Pattern 1 (View Course Section): ${/View Course Section:\s*([A-Z]+)_O\s+(\d+)-(\d+)\s*-\s*(.+)/.test(courseFieldValue)}`);
            console.log(`  Pattern 2 (With Section): ${/^([A-Z]+)_O\s+(\d+)-(\d+)\s*-\s*(.+)$/.test(courseFieldValue)}`);
            console.log(`  Pattern 3 (Without Section): ${/^([A-Z]+)_O\s+(\d+)\s*-\s*(.+)$/.test(courseFieldValue)}`);
            
            // Show the actual regex matches for debugging
            const viewSectionTest = courseFieldValue.match(/View Course Section:\s*([A-Z]+)_O\s+(\d+)-(\d+)\s*-\s*(.+)/);
            if (viewSectionTest) {
              console.log(`🔍 View Course Section match found:`, viewSectionTest);
            }
          }
        } else if (normalizedRow.subject && normalizedRow.number) {
          // Handle pre-parsed format
          parsedRow.subject = normalizedRow.subject;
          parsedRow.number = normalizedRow.number;
          parsedRow.section = normalizedRow.section || '';
          parsedRow.title = normalizedRow.title || '';
          console.log(`✅ Using pre-parsed format:`, { subject: parsedRow.subject, number: parsedRow.number });
        } else {
          console.log(`❌ No course information found in row ${i + 1}`);
          console.log('Available keys:', Object.keys(normalizedRow));
        }

        // Parse Start/End Date first (needed for summer term inference)
        // Handle both vertical and horizontal date formats
        let startEndDateField = null;
        let startDateField = null;
        let endDateField = null;
        
        for (const [key, value] of Object.entries(normalizedRow)) {
          const lowerKey = key.toLowerCase();
          if (lowerKey.includes('start') && lowerKey.includes('end') && lowerKey.includes('date')) {
            startEndDateField = value;
          } else if (lowerKey.includes('start') && lowerKey.includes('date')) {
            startDateField = value;
          } else if (lowerKey.includes('end') && lowerKey.includes('date')) {
            endDateField = value;
          }
        }
        
        if (startEndDateField) {
          console.log(`🎯 Found combined start/end date: "${startEndDateField}"`);
          const dateInfo = parseStartEndDate(startEndDateField);
          if (dateInfo) {
            parsedRow.start_date = dateInfo.start_date;
            parsedRow.end_date = dateInfo.end_date;
          }
        } else if (startDateField || endDateField) {
          console.log(`🎯 Found separate date fields - Start: "${startDateField}", End: "${endDateField}"`);
          parsedRow.start_date = startDateField || '';
          parsedRow.end_date = endDateField || '';
        } else {
          // Fallback to normalized field names
          parsedRow.start_date = normalizedRow['start_date'] || normalizedRow.start_date || '';
          parsedRow.end_date = normalizedRow['end_date'] || normalizedRow.end_date || '';
        }

        // Parse Academic Period with summer term inference - handle both formats
        let academicPeriodValue = null;
        
        // Find academic period field in both vertical and horizontal formats
        console.log(`🔍 Searching for academic period in row ${i + 1}. Available keys:`, Object.keys(normalizedRow));
        
        for (const [key, value] of Object.entries(normalizedRow)) {
          const lowerKey = key.toLowerCase();
          // Be more specific - avoid matching date fields
          if (lowerKey === 'academic period' || 
              lowerKey === 'academic_period' ||
              (lowerKey.includes('academic') && lowerKey.includes('period')) ||
              (lowerKey === 'term' && !lowerKey.includes('date'))) {
            academicPeriodValue = value;
            console.log(`🎯 Found academic period field "${key}": "${academicPeriodValue}"`);
            break;
          }
        }
        
        if (!academicPeriodValue) {
          console.log(`⚠️ No academic period field found. Checking for alternative patterns...`);
          // Look for any field that might contain academic period info
          for (const [key, value] of Object.entries(normalizedRow)) {
            if (value && (value.includes('Winter Term') || value.includes('Summer Session') || value.includes('Fall Term'))) {
              academicPeriodValue = value;
              console.log(`🎯 Found academic period in "${key}": "${academicPeriodValue}"`);
              break;
            }
          }
        }
        
        if (academicPeriodValue) {
          const academicPeriod = parseAcademicPeriod(academicPeriodValue, parsedRow.start_date, parsedRow.end_date);
          if (academicPeriod) {
            parsedRow.name = academicPeriod.name; // Use the parsed term name instead of full academic period
            parsedRow.code = academicPeriod.termCode;
            console.log(`✅ Parsed academic period:`, academicPeriod);
          } else {
            // If academic period parsing fails, add error and skip this row
            console.log(`❌ Failed to parse academic period: "${academicPeriodValue}"`);
            errors.push(`Row ${i + 1}: Invalid academic period format: ${academicPeriodValue}`);
            continue;
          }
        } else if (normalizedRow.code && normalizedRow.name) {
          // Handle pre-parsed format
          parsedRow.code = normalizedRow.code;
          parsedRow.name = normalizedRow.name;
          console.log(`✅ Using pre-parsed term:`, { code: parsedRow.code, name: parsedRow.name });
        } else {
          console.log(`❌ No academic period found in row ${i + 1}`);
          console.log('Available keys for academic period:', Object.keys(normalizedRow).filter(k => k.toLowerCase().includes('academic') || k.toLowerCase().includes('period') || k.toLowerCase().includes('term')));
          
          // Fallback: create a default term based on dates if available
          if (parsedRow.start_date) {
            console.log(`🔧 Creating fallback term from start date: ${parsedRow.start_date}`);
            const year = parsedRow.start_date.substring(0, 4);
            const month = parseInt(parsedRow.start_date.substring(5, 7));
            
            // Determine term based on start month
            if (month >= 9 || month <= 12) {
              // Fall/Winter term
              const academicYear = month >= 9 ? `${year}-${(parseInt(year) + 1).toString().slice(-2)}` : `${parseInt(year) - 1}-${year.slice(-2)}`;
              parsedRow.code = `${academicYear}-W1`;
              parsedRow.name = 'Winter Term 1';
            } else if (month >= 1 && month <= 4) {
              // Winter term 2
              const academicYear = `${parseInt(year) - 1}-${year.slice(-2)}`;
              parsedRow.code = `${academicYear}-W2`;
              parsedRow.name = 'Winter Term 2';
            } else if (month >= 5 && month <= 8) {
              // Summer term
              const academicYear = `${parseInt(year) - 1}-${year.slice(-2)}`;
              parsedRow.code = `${academicYear}-S1`;
              parsedRow.name = 'Summer Term S1';
            }
            
            console.log(`✅ Created fallback term: ${parsedRow.name} (${parsedRow.code})`);
          }
        }

        // Map other fields with validation - handle both vertical and horizontal formats
        
        // Find course type field
        let courseTypeValue = '';
        for (const [key, value] of Object.entries(normalizedRow)) {
          if (key.toLowerCase().includes('course type') || 
              key.toLowerCase().includes('type')) {
            courseTypeValue = value;
            console.log(`🎯 Found course type field "${key}": "${courseTypeValue}"`);
            break;
          }
        }
        
        // Set the type - use the found value or default to 'course'
        parsedRow.type = courseTypeValue || 'course';
        console.log(`📋 Set course type to: "${parsedRow.type}"`);
        
        // Find description field
        let descriptionValue = '';
        for (const [key, value] of Object.entries(normalizedRow)) {
          if (key.toLowerCase().includes('description')) {
            descriptionValue = value;
            break;
          }
        }
        parsedRow.description = validateDescription(descriptionValue);
        
        // Find seats/capacity field
        let seatsValue = '';
        for (const [key, value] of Object.entries(normalizedRow)) {
          if (key.toLowerCase().includes('seats') || 
              key.toLowerCase().includes('capacity') ||
              key.toLowerCase().includes('total section capacity')) {
            seatsValue = value;
            console.log(`🎯 Found seats field "${key}": "${seatsValue}"`);
            break;
          }
        }
        parsedRow.seats = parseSeats(seatsValue).toString();
        
        // Find status field
        let statusValue = '';
        for (const [key, value] of Object.entries(normalizedRow)) {
          if (key.toLowerCase().includes('status')) {
            statusValue = value;
            break;
          }
        }
        parsedRow.status = statusValue;
        
        parsedRow.syllabus_url = ''; // Not typically in Workday exports
        
        // Debug: check what fields we found
        console.log(`📋 Mapped fields for row ${i + 1}:`, {
          type: parsedRow.type,
          description: parsedRow.description ? 'Found' : 'Missing',
          seats: parsedRow.seats,
          status: parsedRow.status,
          syllabus_url: parsedRow.syllabus_url ? 'Found' : 'Missing'
        });
        
        // Find Meeting Patterns field
        let meetingPatternsValue = '';
        for (const [key, value] of Object.entries(normalizedRow)) {
          if (key.toLowerCase().includes('meeting patterns') || 
              key.toLowerCase().includes('meeting_patterns')) {
            meetingPatternsValue = value;
            console.log(`🎯 Found meeting patterns field "${key}": "${meetingPatternsValue}"`);
            break;
          }
        }
        
        if (meetingPatternsValue) {
          // Parse meeting patterns - this will be handled later in bulk data creation
          parsedRow.meeting_patterns = meetingPatternsValue;
          parsedRow.day_of_week = ''; // Will be populated from meeting patterns
          parsedRow.start_time = '';
          parsedRow.end_time = '';
        } else {
          // Handle individual day/time fields (fallback)
          parsedRow.day_of_week = normalizedRow['day_of_week'] || normalizedRow.day_of_week || '';
          parsedRow.start_time = normalizedRow['start_time'] || normalizedRow.start_time || '';
          parsedRow.end_time = normalizedRow['end_time'] || normalizedRow.end_time || '';
          console.log(`📋 Individual time fields:`, {
            day_of_week: parsedRow.day_of_week,
            start_time: parsedRow.start_time,
            end_time: parsedRow.end_time
          });
        }

        // Debug: show final parsed row before adding to array
        console.log(`🎯 Final parsed row ${i + 1}:`, {
          type: parsedRow.type,
          subject: parsedRow.subject,
          number: parsedRow.number,
          section: parsedRow.section,
          title: parsedRow.title,
          code: parsedRow.code,
          name: parsedRow.name,
          start_date: parsedRow.start_date,
          end_date: parsedRow.end_date,
          description: parsedRow.description ? `${parsedRow.description.substring(0, 50)}...` : 'EMPTY',
          seats: parsedRow.seats,
          status: parsedRow.status,
          meeting_patterns: parsedRow.meeting_patterns ? 'Found' : 'Missing'
        });

        parsedCsvData.push(parsedRow);
      } catch (error) {
        console.error(`❌ Error processing row ${i + 1}:`, error);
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

        // Validate required fields - with detailed debugging
        const missingFields = [];
        if (!row.subject) missingFields.push('subject');
        if (!row.number) missingFields.push('number');
        if (!row.code) missingFields.push('code');
        if (!row.name) missingFields.push('name');
        
        if (missingFields.length > 0) {
          console.log(`❌ Validation failed for row ${i + 1}:`);
          console.log('  Missing fields:', missingFields);
          console.log('  Row data:', {
            subject: row.subject || 'MISSING',
            number: row.number || 'MISSING', 
            code: row.code || 'MISSING',
            name: row.name || 'MISSING',
            type: row.type || 'MISSING'
          });
          errors.push(`Row ${i + 1}: Missing required fields (${missingFields.join(', ')})`);
          continue;
        }
        
        console.log(`✅ Validation passed for row ${i + 1}: ${row.subject} ${row.number} - ${row.name} (${row.code})`);
        

        // We already parsed the academic period in the first loop, so we can use the stored values
        // row.code contains the termCode and row.name contains the term name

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

        // Handle summer terms - create separate offerings for S1 & S2
        if (row.code && row.code.includes('S1&S2')) {
          // Create two separate term offerings for full summer course
          const s1TermCode = row.code.replace('S1&S2', 'S1');
          const s2TermCode = row.code.replace('S1&S2', 'S2');
          
          // Extract year from the term code (e.g., "2024-25-S1&S2" -> "2024-25")
          const yearMatch = row.code.match(/^(\d{4}-\d{2})-/);
          const year = yearMatch ? yearMatch[1] : '2024-25';
          
          // Create S1 term if not already processed
          if (!processedTerms.has(s1TermCode)) {
            bulkData.push({
              type: 'term',
              code: s1TermCode,
              name: 'Summer Term S1',
              start_date: row.start_date?.trim() || null,
              end_date: row.end_date?.trim() || null
            });
            processedTerms.add(s1TermCode);
          }

          // Create S2 term if not already processed
          if (!processedTerms.has(s2TermCode)) {
            bulkData.push({
              type: 'term',
              code: s2TermCode,
              name: 'Summer Term S2',
              start_date: row.start_date?.trim() || null,
              end_date: row.end_date?.trim() || null
            });
            processedTerms.add(s2TermCode);
          }

          // Create S1 offering
          bulkData.push({
            type: 'offering',
            course_id: courseKey,
            term_id: s1TermCode,
            section: row.section?.trim() || null,
            seats: parseInt(row.seats?.toString() || '0') || 0,
            status: (row.status?.trim() || 'draft').toLowerCase(),
            start_date: row.start_date?.trim() || null,
            end_date: row.end_date?.trim() || null,
            syllabus_url: row.syllabus_url?.trim() || null
          });

          // Create S2 offering
          bulkData.push({
            type: 'offering',
            course_id: courseKey,
            term_id: s2TermCode,
            section: row.section?.trim() || null,
            seats: parseInt(row.seats?.toString() || '0') || 0,
            status: (row.status?.trim() || 'draft').toLowerCase(),
            start_date: row.start_date?.trim() || null,
            end_date: row.end_date?.trim() || null,
            syllabus_url: row.syllabus_url?.trim() || null
          });

          // Create meeting records for both offerings
          if (row.meeting_patterns) {
            // Parse meeting patterns and create multiple meeting records for each term
            const meetingInfos = parseMeetingPatterns(row.meeting_patterns);
            for (const meetingInfo of meetingInfos) {
              // S1 meeting
              bulkData.push({
                type: 'meeting',
                offering_id: `${row.subject}-${row.number}-${s1TermCode}-${row.section}`,
                day_of_week: meetingInfo.day_of_week,
                start_time: meetingInfo.start_time,
                end_time: meetingInfo.end_time
              });

              // S2 meeting
              bulkData.push({
                type: 'meeting',
                offering_id: `${row.subject}-${row.number}-${s2TermCode}-${row.section}`,
                day_of_week: meetingInfo.day_of_week,
                start_time: meetingInfo.start_time,
                end_time: meetingInfo.end_time
              });
            }
          } else if (row.day_of_week?.toString().trim() && row.start_time?.toString().trim() && row.end_time?.toString().trim()) {
            // Handle individual day/time fields
            // S1 meeting
            bulkData.push({
              type: 'meeting',
              offering_id: `${row.subject}-${row.number}-${s1TermCode}-${row.section}`,
              day_of_week: parseDayOfWeek(row.day_of_week.toString().trim()),
              start_time: row.start_time.toString().trim(),
              end_time: row.end_time.toString().trim()
            });

            // S2 meeting
            bulkData.push({
              type: 'meeting',
              offering_id: `${row.subject}-${row.number}-${s2TermCode}-${row.section}`,
              day_of_week: parseDayOfWeek(row.day_of_week.toString().trim()),
              start_time: row.start_time.toString().trim(),
              end_time: row.end_time.toString().trim()
            });
          }
        } else {
          // Regular term handling (non-S1&S2)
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

          // Create meeting records
          if (row.meeting_patterns) {
            // Parse meeting patterns and create multiple meeting records
            const meetingInfos = parseMeetingPatterns(row.meeting_patterns);
            for (const meetingInfo of meetingInfos) {
              bulkData.push({
                type: 'meeting',
                offering_id: `${row.subject}-${row.number}-${row.code}-${row.section}`,
                day_of_week: meetingInfo.day_of_week,
                start_time: meetingInfo.start_time,
                end_time: meetingInfo.end_time
              });
            }
          } else if (row.day_of_week?.toString().trim() && row.start_time?.toString().trim() && row.end_time?.toString().trim()) {
            // Handle individual day/time fields
            bulkData.push({
              type: 'meeting',
              offering_id: `${row.subject}-${row.number}-${row.code}-${row.section}`,
              day_of_week: parseDayOfWeek(row.day_of_week.toString().trim()),
              start_time: row.start_time.toString().trim(),
              end_time: row.end_time.toString().trim()
            });
          }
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
 * Now includes summer term inference from dates and proper term code conversion
 */
export function parseAcademicPeriod(academicPeriod: string, startDate?: string, endDate?: string): ParsedAcademicPeriod | null {
  if (!academicPeriod) return null;

  // Handle summer session format: "2025 Summer Session (UBC-O)"
  const summerMatch = academicPeriod.match(/^(\d{4})\s+Summer\s+Session\s+\(([^)]+)\)$/);
  if (summerMatch) {
    const year = summerMatch[1];
    const campus = summerMatch[2];
    
    // Infer summer term type from dates
    const summerTermInfo = inferSummerTermFromDates(startDate, endDate, year);
    
    return {
      year: `${parseInt(year) - 1}-${year.slice(-2)}`, // Convert to "2024-25" format
      term: `Summer Term ${summerTermInfo.termType}`,
      campus: campus,
      isSummer: true,
      termCode: `${parseInt(year) - 1}-${year.slice(-2)}-${summerTermInfo.termType}`,
      name: `Summer Term ${summerTermInfo.termType}`
    };
  }

  // Handle winter term format: "2025-26 Winter Term 2 (UBC-O)"
  const winterMatch = academicPeriod.match(/^(\d{4})-(\d{2})\s+(Winter|Spring|Fall)\s+Term\s+(\d+)\s+\(([^)]+)\)$/);
  if (winterMatch) {
    const year = `${winterMatch[1]}-${winterMatch[2]}`;
    const termType = winterMatch[3];
    const termNumber = winterMatch[4];
    const campus = winterMatch[5];
    
    return {
      year: year,
      term: `${termType} Term ${termNumber}`,
      campus: campus,
      isSummer: false,
      termCode: `${year}-W${termNumber}`,
      name: `${termType} Term ${termNumber}`
    };
  }

  // Handle alternative winter term format: "2025-26 Winter Term 2"
  const altWinterMatch = academicPeriod.match(/^(\d{4})-(\d{2})\s+(Winter|Spring|Fall)\s+Term\s+(\d+)$/);
  if (altWinterMatch) {
    const year = `${altWinterMatch[1]}-${altWinterMatch[2]}`;
    const termType = altWinterMatch[3];
    const termNumber = altWinterMatch[4];
    
    return {
      year: year,
      term: `${termType} Term ${termNumber}`,
      campus: 'UBC-O', // Default campus
      isSummer: false,
      termCode: `${year}-W${termNumber}`,
      name: `${termType} Term ${termNumber}`
    };
  }

  // Handle shortened winter term format: "2025-26-W2"
  const shortWinterMatch = academicPeriod.match(/^(\d{4})-(\d{2})-W(\d+)$/);
  if (shortWinterMatch) {
    const year = `${shortWinterMatch[1]}-${shortWinterMatch[2]}`;
    const termNumber = shortWinterMatch[3];
    
    return {
      year: year,
      term: `Winter Term ${termNumber}`,
      campus: 'UBC-O', // Default campus
      isSummer: false,
      termCode: `${year}-W${termNumber}`,
      name: `Winter Term ${termNumber}`
    };
  }

  return null;
}

/**
 * Infer summer term type (S1, S2, or S1&S2) from start and end dates
 * S1: May-June (05-06)
 * S2: July-August (07-08)
 * S1&S2: May-August (05-08)
 */
export function inferSummerTermFromDates(startDate: string, endDate: string, year: string): SummerTermInfo {
  if (!startDate || !endDate) {
    return { isSummer: false, termType: null, inferredYear: year };
  }

  try {
    // Parse dates more robustly
    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T00:00:00');
    
    // Check if dates are valid
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return { isSummer: false, termType: null, inferredYear: year };
    }
    
    const startMonth = start.getMonth() + 1; // getMonth() returns 0-11
    const endMonth = end.getMonth() + 1;
    
    // Check if it's a summer course (May-August)
    if (startMonth >= 5 && startMonth <= 8 && endMonth >= 5 && endMonth <= 8) {
      if (startMonth === 5 && endMonth === 6) {
        return { isSummer: true, termType: 'S1', inferredYear: year };
      } else if (startMonth === 7 && endMonth === 8) {
        return { isSummer: true, termType: 'S2', inferredYear: year };
      } else if (startMonth === 5 && endMonth === 8) {
        return { isSummer: true, termType: 'S1&S2', inferredYear: year };
      } else {
        // For other summer date ranges, default to S1
        return { isSummer: true, termType: 'S1', inferredYear: year };
      }
    }
    
    return { isSummer: false, termType: null, inferredYear: year };
  } catch (error) {
    return { isSummer: false, termType: null, inferredYear: year };
  }
}

/**
 * Validate and truncate description to character limit
 */
export function validateDescription(description: string): string {
  if (!description) return '';
  
  const maxLength = 1000; // Adjust this limit as needed
  return description.length > maxLength ? description.substring(0, maxLength) : description;
}

/**
 * Parse seats from Workday format like "39 of 60" or "0 of 150"
 * Always returns the total capacity (second number)
 */
export function parseSeats(seatsField: string): number {
  if (!seatsField) return 0;
  
  const trimmedField = seatsField.trim();
  
  // Pattern: "39 of 60" or "0 of 150" - extract the second number
  const match = trimmedField.match(/^\d+\s+of\s+(\d+)$/);
  if (match) {
    return parseInt(match[1], 10);
  }
  
  // If it's just a number (and nothing else), use it directly
  const directNumberMatch = trimmedField.match(/^\d+$/);
  if (directNumberMatch) {
    return parseInt(trimmedField, 10);
  }
  
  return 0;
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
 * - "ANTH_O 100-001 - Introduction to Cultural Anthropology"
 * - "COSC_O 499-201 - Capstone Project"
 * - "MATH_O 101-101 - Calculus I"
 * - "COSC_O 310-101 - Software Engineering"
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



  // Pattern 2: "ANTH_O 100-001 - Introduction to Cultural Anthropology" (with section)
  const withSectionMatch = courseField.match(/^([A-Z]+)_O\s+(\d+)-(\d+)\s*-\s*(.+)$/);
  if (withSectionMatch) {
    return {
      subject: withSectionMatch[1],
      number: withSectionMatch[2],
      section: withSectionMatch[3],
      title: withSectionMatch[4].trim()
    };
  }

  // Pattern 3: "ANTH_O 100 - Introduction to Cultural Anthropology" (without section)
  const withoutSectionMatch = courseField.match(/^([A-Z]+)_O\s+(\d+)\s*-\s*(.+)$/);
  if (withoutSectionMatch) {
    return {
      subject: withoutSectionMatch[1],
      number: withoutSectionMatch[2],
      section: '001', // Default section
      title: withoutSectionMatch[3].trim()
    };
  }

  return null;
}

/**
 * Parse Start/End Date field if they are combined in one cell
 * Handles formats like: "2026-01-05 / 2026-04-09" and "2025-05-12 - 2025-06-19"
 * Keeps the YYYY-MM-DD format as expected by the system
 */
export function parseStartEndDate(dateField: string): { start_date: string; end_date: string } | null {
  if (!dateField) return null;

  // Pattern 1: "2026-01-05 / 2026-04-09"
  const slashMatch = dateField.match(/^(\d{4}-\d{2}-\d{2})\s*\/\s*(\d{4}-\d{2}-\d{2})$/);
  if (slashMatch) {
    return {
      start_date: slashMatch[1],
      end_date: slashMatch[2]
    };
  }

  // Pattern 2: "2025-05-12 - 2025-06-19"
  const dashMatch = dateField.match(/^(\d{4}-\d{2}-\d{2})\s*-\s*(\d{4}-\d{2}-\d{2})$/);
  if (dashMatch) {
    return {
      start_date: dashMatch[1],
      end_date: dashMatch[2]
    };
  }

  return null;
}

/**
 * Parse Meeting Patterns field from Workday format
 * Example: "UBCO | Library (LIB) | Floor: 3 | Room: 305 | Mon Wed | 11:00 a.m. - 12:30 p.m. | 2026-01-05 - 2026-02-11"
 * Returns array of meeting info for each day
 */
export function parseMeetingPatterns(meetingField: string): Array<{
  day_of_week: number;
  start_time: string;
  end_time: string;
}> {
  if (!meetingField) return [];
  
  try {
    // Split by | and find the relevant parts
    const parts = meetingField.split('|').map(part => part.trim());
    
    // Find days part (contains day abbreviations)
    let daysStr = '';
    let timeStr = '';
    
    for (const part of parts) {
      // Look for days pattern (contains day abbreviations like "Mon Wed")
      if (/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/i.test(part) && !part.includes('.m.')) {
        daysStr = part;
      }
      // Look for time pattern (contains a.m. or p.m.)
      else if (part.includes('a.m.') || part.includes('p.m.')) {
        timeStr = part;
      }
    }
    
    if (!daysStr || !timeStr) return [];
    
    // Parse days
    const dayAbbreviations = daysStr.match(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/gi) || [];
    const days = dayAbbreviations.map(day => {
      const dayNum = parseDayOfWeek(day);
      return typeof dayNum === 'number' ? dayNum : 0;
    }).filter(day => day > 0);
    
    // Parse time range
    const timeMatch = timeStr.match(/(\d{1,2}):(\d{2})\s*(a\.m\.|p\.m\.)\s*-\s*(\d{1,2}):(\d{2})\s*(a\.m\.|p\.m\.)/i);
    if (!timeMatch) return [];
    
    const [, startHour, startMin, startPeriod, endHour, endMin, endPeriod] = timeMatch;
    
    // Convert to 24-hour format
    const start24Hour = convertTo24Hour(parseInt(startHour), parseInt(startMin), startPeriod);
    const end24Hour = convertTo24Hour(parseInt(endHour), parseInt(endMin), endPeriod);
    
    // Create meeting records for each day
    return days.map(day => ({
      day_of_week: day,
      start_time: start24Hour,
      end_time: end24Hour
    }));
    
  } catch (error) {
    return [];
  }
}

/**
 * Convert 12-hour time to 24-hour format
 */
function convertTo24Hour(hour: number, minute: number, period: string): string {
  let hour24 = hour;
  
  if (period.toLowerCase().includes('p.m.') && hour !== 12) {
    hour24 += 12;
  } else if (period.toLowerCase().includes('a.m.') && hour === 12) {
    hour24 = 0;
  }
  
  return `${hour24.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
} 