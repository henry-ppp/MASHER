import { BasicInfo, AcademicProfile, DomainPreferences, PreviousExperience, WeeklyAvailability } from './useTAApplicationStore';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// Basic Info validation
export const validateBasicInfo = (data: BasicInfo): ValidationResult => {
  const errors: string[] = [];

  // Sanitize all fields
  const firstName = sanitizeInput(data.firstName || "");
  const lastName = sanitizeInput(data.lastName || "");
  const email = sanitizeInput(data.email || "");
  const phone = sanitizeInput(data.phone || "");
  const studentNumber = sanitizeInput(data.studentNumber || "");

  // First Name
  if (!firstName.trim()) {
    errors.push("First name is required");
  } else {
    if (!isValidName(firstName)) {
      errors.push("First name must be letters only (max 20 characters)");
    }
    if (!allowedTextRegex.test(firstName)) {
      errors.push("First name contains invalid characters");
    }
  }

  // Last Name
  if (!lastName.trim()) {
    errors.push("Last name is required");
  } else {
    if (!isValidName(lastName)) {
      errors.push("Last name must be letters only (max 20 characters)");
    }
    if (!allowedTextRegex.test(lastName)) {
      errors.push("Last name contains invalid characters");
    }
  }

  // Email
  if (!email.trim()) {
    errors.push("Email address is required");
  } else {
    if (!isValidUBCEmail(email)) {
      errors.push("Email must be a valid UBC email (ends with @ubc.ca)");
    }
    if (!allowedTextRegex.test(email)) {
      errors.push("Email contains invalid characters");
    }
  }

  // Phone (optional)
  if (phone.trim() && !isValidPhone(phone)) {
    errors.push("Phone number must be 10-15 digits and only contain numbers, spaces, parentheses, or dashes");
  }

  // Student Number
  if (!studentNumber.trim()) {
    errors.push("Student number is required");
  } else {
    if (!isValidStudentNumber(studentNumber)) {
      errors.push("Student number must be numbers only, 8 to 10 digits");
    }
    if (!allowedTextRegex.test(studentNumber)) {
      errors.push("Student number contains invalid characters");
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Academic Profile validation
export const validateAcademicProfile = (data: AcademicProfile): ValidationResult => {
  const errors: string[] = [];

  // Sanitize all fields
  const programLevel = sanitizeInput(data.programLevel || "");
  const yearStanding = sanitizeInput(data.yearStanding || "");
  const major = sanitizeInput(data.major || "");
  const gpa = sanitizeInput(data.gpa || "");

  // Program level is auto-set based on user role, so no validation needed

  if (!yearStanding) {
    errors.push("Year standing is required");
  }

  if (!major) {
    errors.push("Major is required");
  }

  if (!gpa.trim()) {
    errors.push("GPA is required");
  } else if (!isValidGPA(gpa)) {
    errors.push("Please enter a valid GPA between 0.0 and 4.33");
  }

  console.log('validateAcademicProfile debug:', { programLevel, yearStanding, major, gpa, errors });
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Domain Preferences validation
export const validateDomainPreferences = (data: DomainPreferences): ValidationResult => {
  const errors: string[] = [];

  // Course preferences are optional - no validation required
  // Check for duplicate domains only if domains are selected
  if (data.domains && data.domains.length > 0 && new Set(data.domains).size !== data.domains.length) {
    errors.push("You cannot select the same course more than once.");
  }

  if (!data.preferredTerms || data.preferredTerms.length === 0) {
    errors.push("Please select at least one term you are available to work as a TA");
  } else if (data.preferredTerms.length > 4) {
    errors.push("You can select up to 4 terms maximum");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Previous Experience validation
export const validatePreviousExperience = (data: PreviousExperience): ValidationResult => {
  const errors: string[] = [];

  if (!data.taSummary?.trim()) {
    errors.push("TA experience summary is required");
  } else if (data.taSummary.length < 20) {
    errors.push("TA experience summary must be at least 20 characters");
  } else if (data.taSummary.length > 250) {
    errors.push("TA experience summary must be at most 250 characters");
  }

  // Skills and qualifications are optional - only validate if they exist
  if (data.skills && data.skills.length > 0) {
    // Validate each skill
    for (const skill of data.skills) {
      if (skill.length > 50) {
        errors.push("Each skill must be at most 50 characters");
        break;
      }
      if (!/^[a-zA-Z\s\-()]+$/.test(skill)) {
        errors.push("Skills can only contain letters, spaces, hyphens, and parentheses (use commas to separate multiple skills)");
        break;
      }
    }
  }

  if (data.qualifications && data.qualifications.length > 0) {
    // Validate each qualification
    for (const qualification of data.qualifications) {
      if (qualification.length > 80) {
        errors.push("Each qualification must be at most 80 characters");
        break;
      }
      if (!/^[a-zA-Z\s\-()]+$/.test(qualification)) {
        errors.push("Qualifications can only contain letters, spaces, hyphens, and parentheses (use commas to separate multiple qualifications)");
        break;
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Weekly Availability validation
export const validateWeeklyAvailability = (data: WeeklyAvailability): ValidationResult => {
  const errors: string[] = [];

  const validSlotIds = new Set([
    // Monday
    "monday-9am","monday-10am","monday-11am","monday-12pm","monday-1pm","monday-2pm","monday-3pm","monday-4pm",
    // Tuesday
    "tuesday-9am","tuesday-10am","tuesday-11am","tuesday-12pm","tuesday-1pm","tuesday-2pm","tuesday-3pm","tuesday-4pm",
    // Wednesday
    "wednesday-9am","wednesday-10am","wednesday-11am","wednesday-12pm","wednesday-1pm","wednesday-2pm","wednesday-3pm","wednesday-4pm",
    // Thursday
    "thursday-9am","thursday-10am","thursday-11am","thursday-12pm","thursday-1pm","thursday-2pm","thursday-3pm","thursday-4pm",
    // Friday
    "friday-9am","friday-10am","friday-11am","friday-12pm","friday-1pm","friday-2pm","friday-3pm","friday-4pm",
    // Saturday
    "saturday-9am","saturday-10am","saturday-11am","saturday-12pm","saturday-1pm","saturday-2pm","saturday-3pm","saturday-4pm",
    // Sunday
    "sunday-9am","sunday-10am","sunday-11am","sunday-12pm","sunday-1pm","sunday-2pm","sunday-3pm","sunday-4pm"
  ]);

  const selectedSlots = Object.values(data.availability || {}).filter(slot => slot.selected);
  const slotIds = selectedSlots.map(slot => slot.id);

  if (selectedSlots.length === 0) {
    errors.push("Please select at least one time slot for availability");
  }

  // Check for duplicate slot IDs
  if (new Set(slotIds).size !== slotIds.length) {
    errors.push("Duplicate time slot entries are not allowed");
  }

  // Check for invalid slot IDs
  const invalidSlots = slotIds.filter(id => !validSlotIds.has(id));
  if (invalidSlots.length > 0) {
    errors.push("Invalid time slot(s) selected");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Helper validation functions
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Helper: check allowed phone characters (digits, spaces, parentheses, dashes)
const allowedPhoneRegex = /^[0-9 ()-]+$/;

// Helper: check if phone is valid (allowed chars, digit count)
const isValidPhone = (phone: string): boolean => {
  if (!allowedPhoneRegex.test(phone)) return false;
  const digitsOnly = phone.replace(/\D/g, '');
  return digitsOnly.length >= 10 && digitsOnly.length <= 15;
};

// Helper: student number (numbers only, 8-10 digits)
const isValidStudentNumber = (studentNumber: string): boolean => {
  const digitsOnly = studentNumber.replace(/\D/g, '');
  return digitsOnly.length >= 8 && digitsOnly.length <= 10;
};

const isValidGPA = (gpa: string): boolean => {
  const gpaValue = parseFloat(gpa);
  return !isNaN(gpaValue) && gpaValue >= 0.0 && gpaValue <= 4.33;
};

// Helper: sanitize input by removing HTML tags/scripts
const sanitizeInput = (input: string): string => {
  // Remove HTML tags
  return input.replace(/<[^>]*>/g, "");
};

// Helper: check allowed characters (letters, numbers, basic punctuation, apostrophes, hyphens)
const allowedTextRegex = /^[a-zA-Z0-9 .,'\-@()!?:;]*$/;

// Helper: check if name is valid (letters, hyphen, apostrophe, max 20 chars)
const isValidName = (name: string): boolean => {
  return /^[a-zA-Z\-' ]{1,20}$/.test(name);
};

// Helper: UBC email
const isValidUBCEmail = (email: string): boolean => {
  return /^[a-zA-Z0-9._%+-]+@ubc\.ca$/.test(email);
};

// Get validation function by form type
export const getValidationFunction = (formType: string) => {
  switch (formType) {
    case 'basicInfo':
      return validateBasicInfo;
    case 'academicProfile':
      return validateAcademicProfile;
    case 'domainPreferences':
      return validateDomainPreferences;
    case 'previousExperience':
      return validatePreviousExperience;
    case 'weeklyAvailability':
      return validateWeeklyAvailability;
    default:
      return () => ({ isValid: true, errors: [] });
  }
}; 