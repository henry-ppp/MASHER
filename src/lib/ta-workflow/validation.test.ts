import { validateBasicInfo, validateAcademicProfile } from './validation';

describe('validateBasicInfo', () => {
  it('validates a correct input', () => {
    const result = validateBasicInfo({
      firstName: 'Alice',
      lastName: "O'Connor",
      email: 'alice@ubc.ca',
      phone: '(604) 555-1234',
      studentNumber: '1234567890',
    });
    console.log('Validation errors for correct input:', result.errors);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('rejects names with invalid characters or too long', () => {
    expect(validateBasicInfo({
      firstName: 'Alice123', lastName: 'Smith', email: 'a@ubc.ca', phone: '6045551234', studentNumber: '12345678',
    }).errors).toContain('First name must be letters only (max 20 characters)');
    expect(validateBasicInfo({
      firstName: 'A'.repeat(21), lastName: 'Smith', email: 'a@ubc.ca', phone: '6045551234', studentNumber: '12345678',
    }).errors).toContain('First name must be letters only (max 20 characters)');
    expect(validateBasicInfo({
      firstName: 'Alice', lastName: 'Smith123', email: 'a@ubc.ca', phone: '6045551234', studentNumber: '12345678',
    }).errors).toContain('Last name must be letters only (max 20 characters)');
  });

  it('rejects non-UBC emails', () => {
    expect(validateBasicInfo({
      firstName: 'Alice', lastName: 'Smith', email: 'alice@gmail.com', phone: '6045551234', studentNumber: '12345678',
    }).errors).toContain('Email must be a valid UBC email (ends with @ubc.ca)');
  });

  it('rejects student numbers with non-digits or too long', () => {
    expect(validateBasicInfo({
      firstName: 'Alice', lastName: 'Smith', email: 'a@ubc.ca', phone: '6045551234', studentNumber: '12345abc',
    }).errors).toContain('Student number must be numbers only, 8 to 10 digits');
    expect(validateBasicInfo({
      firstName: 'Alice', lastName: 'Smith', email: 'a@ubc.ca', phone: '6045551234', studentNumber: '1'.repeat(11),
    }).errors).toContain('Student number must be numbers only, 8 to 10 digits');
  });

  it('rejects phone numbers with invalid characters', () => {
    expect(validateBasicInfo({
      firstName: 'Alice', lastName: 'Smith', email: 'a@ubc.ca', phone: '604-555-12@34', studentNumber: '12345678',
    }).errors).toContain('Phone number must be 10-15 digits and only contain numbers, spaces, parentheses, dashes, or plus sign');
  });

  it('accepts international phone numbers with plus sign', () => {
    const result = validateBasicInfo({
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice@ubc.ca',
      phone: '+1-604-555-0109',
      studentNumber: '12345678',
    });
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('accepts various phone number formats', () => {
    const validPhones = [
      '+1-604-555-0109',
      '(604) 555-0109',
      '604-555-0109',
      '604 555 0109',
      '+1 (604) 555-0109'
    ];

    validPhones.forEach(phone => {
      const result = validateBasicInfo({
        firstName: 'Alice',
        lastName: 'Smith',
        email: 'alice@ubc.ca',
        phone: phone,
        studentNumber: '12345678',
      });
      expect(result.isValid).toBe(true);
    });
  });

  it('sanitizes HTML/script tags in all fields', () => {
    const result = validateBasicInfo({
      firstName: '<script>alert(1)</script>',
      lastName: '<b>Smith</b>',
      email: 'alice@ubc.ca',
      phone: '6045551234',
      studentNumber: '12345678',
    });
    expect(result.errors).toContain('First name must be letters only (max 20 characters)');
  });

  it('requires student number', () => {
    const result = validateBasicInfo({
      firstName: '', lastName: '', email: '', phone: '', studentNumber: '',
    });
    expect(result.errors).toContain('Student number is required');
    // Other fields are auto-filled, so they're not required
    expect(result.errors).not.toContain('First name is required');
    expect(result.errors).not.toContain('Last name is required');
    expect(result.errors).not.toContain('Email address is required');
  });
});

describe('validateAcademicProfile', () => {
  it('validates a correct input', () => {
    const result = validateAcademicProfile({
      programLevel: 'undergrad',
      yearStanding: '2nd Year',
      major: 'Computer Science',
      gpa: '3.85',
    });
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('requires all fields', () => {
    const result = validateAcademicProfile({
      programLevel: '',
      yearStanding: '',
      major: '',
      gpa: '',
    });
    expect(result.errors).toContain('Program level is required');
    expect(result.errors).toContain('Year standing is required');
    expect(result.errors).toContain('Major is required');
    expect(result.errors).toContain('GPA is required');
  });

  it('rejects invalid GPA (non-numeric)', () => {
    const result = validateAcademicProfile({
      programLevel: 'undergrad',
      yearStanding: '2nd Year',
      major: 'Computer Science',
      gpa: 'abc',
    });
    expect(result.errors).toContain('Please enter a valid GPA between 0.0 and 4.33');
  });

  it('rejects GPA out of range', () => {
    const result = validateAcademicProfile({
      programLevel: 'undergrad',
      yearStanding: '2nd Year',
      major: 'Computer Science',
      gpa: '5.0',
    });
    expect(result.errors).toContain('Please enter a valid GPA between 0.0 and 4.33');
  });

  it('sanitizes HTML/script tags in fields', () => {
    const result = validateAcademicProfile({
      programLevel: '<script>alert(1)</script>',
      yearStanding: '<b>2nd Year</b>',
      major: '<i>Computer Science</i>',
      gpa: '<svg>3.5</svg>',
    });
    console.log('AcademicProfile sanitization errors:', result.errors);
    // After sanitization, values are valid, so no errors expected
    expect(result.errors).toHaveLength(0);
  });
}); 