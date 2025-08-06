/**
 * Test suite for CSV parsing and header validation
 * This helps troubleshoot the field mapping between frontend and backend
 */

import { describe, it, expect } from 'vitest';

// Mock data representing what we expect from a Workday CSV
const mockWorkdayCSVData = [
  {
    "View Course Section: ANTH_O 100-001 - Introduction to Cultural Anthropology": "ANTH_O 100-001",
    "Academic Period": "2025-26 Winter Term 1 (UBC-O)",
    "Start Date": "2026-01-05",
    "End Date": "2026-04-09", 
    "Description": "Introduction to Cultural Anthropology course",
    "Seats": "39 of 60",
    "Status": "Open",
    "Meeting Patterns": "UBCO | Library (LIB) | Floor: 3 | Room: 305 | Mon Wed | 11:00 a.m. - 12:30 p.m. | 2026-01-05 - 2026-02-11"
  }
];

// Test the header normalization logic from parse-workday API
function normalizeHeaders(rawRow: { [key: string]: string }): { [key: string]: string } {
  const normalizedRow: { [key: string]: string } = {};
  for (const [key, value] of Object.entries(rawRow)) {
    const normalizedKey = key.replace(/^"|"$/g, '').trim().toLowerCase().replace(/\s+/g, '_');
    normalizedRow[normalizedKey] = value;
  }
  return normalizedRow;
}

// Test the frontend header validation patterns
function validateFrontendHeaders(csvData: any[]): { valid: boolean; missing: string[]; found: string[] } {
  const actualHeaders = Object.keys(csvData[0] || {});
  
  const requiredPatterns = [
    { pattern: /view course section|course/i, name: 'Course information' },
    { pattern: /academic period|term/i, name: 'Academic Period or Term' },
    { pattern: /start date/i, name: 'Start Date' },
    { pattern: /end date/i, name: 'End Date' },
    { pattern: /description/i, name: 'Description' },
    { pattern: /seats/i, name: 'Seats' },
    { pattern: /status/i, name: 'Status' },
    { pattern: /meeting patterns|meeting/i, name: 'Meeting information' }
  ];
  
  const missingPatterns = requiredPatterns.filter(({ pattern }) => 
    !actualHeaders.some(header => pattern.test(header))
  );
  
  const foundPatterns = requiredPatterns.filter(({ pattern }) => 
    actualHeaders.some(header => pattern.test(header))
  );
  
  return {
    valid: missingPatterns.length === 0,
    missing: missingPatterns.map(p => p.name),
    found: foundPatterns.map(p => p.name)
  };
}

describe('CSV Parsing Tests', () => {
  it('should normalize headers correctly', () => {
    const rawRow = mockWorkdayCSVData[0];
    const normalized = normalizeHeaders(rawRow);
    
    console.log('Raw headers:', Object.keys(rawRow));
    console.log('Normalized headers:', Object.keys(normalized));
    
    // Check that course header is normalized properly
    const courseKeys = Object.keys(normalized).filter(k => k.includes('view_course_section') || k === 'course');
    expect(courseKeys.length).toBeGreaterThan(0);
    
    // Check that academic period is normalized
    expect(normalized['academic_period']).toBe('2025-26 Winter Term 1 (UBC-O)');
    
    // Check that dates are normalized
    expect(normalized['start_date']).toBe('2026-01-05');
    expect(normalized['end_date']).toBe('2026-04-09');
  });

  it('should validate frontend headers correctly', () => {
    const validation = validateFrontendHeaders(mockWorkdayCSVData);
    
    console.log('Validation result:', validation);
    
    expect(validation.valid).toBe(true);
    expect(validation.missing).toHaveLength(0);
    expect(validation.found).toHaveLength(8); // All 8 patterns should be found
  });

  it('should identify missing headers in incomplete CSV', () => {
    const incompleteCSV = [
      {
        "View Course Section: ANTH_O 100-001 - Introduction to Cultural Anthropology": "ANTH_O 100-001",
        "": "" // Empty second column like in the error
      }
    ];
    
    const validation = validateFrontendHeaders(incompleteCSV);
    
    console.log('Incomplete CSV validation:', validation);
    console.log('Missing patterns:', validation.missing);
    console.log('Found patterns:', validation.found);
    
    expect(validation.valid).toBe(false);
    expect(validation.missing.length).toBeGreaterThan(0);
    
    // Should find course information but miss other fields
    expect(validation.found).toContain('Course information');
    expect(validation.missing).toContain('Academic Period or Term');
    expect(validation.missing).toContain('Start Date');
    expect(validation.missing).toContain('End Date');
  });

  it('should map backend field expectations', () => {
    const rawRow = mockWorkdayCSVData[0];
    const normalized = normalizeHeaders(rawRow);
    
    // Test the backend field mapping logic
    let courseFieldValue = null;
    for (const [key, value] of Object.entries(normalized)) {
      if (key.includes('view_course_section') || key === 'course') {
        courseFieldValue = value;
        break;
      }
    }
    
    expect(courseFieldValue).toBe('ANTH_O 100-001');
    
    // Test academic period mapping
    expect(normalized['academic_period']).toBe('2025-26 Winter Term 1 (UBC-O)');
    
    // Test meeting patterns mapping
    expect(normalized['meeting_patterns']).toContain('Mon Wed');
    expect(normalized['meeting_patterns']).toContain('11:00 a.m. - 12:30 p.m.');
  });
});

// Export for potential use in other tests
export { normalizeHeaders, validateFrontendHeaders, mockWorkdayCSVData };