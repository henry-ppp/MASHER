import { BasicInfo, AcademicProfile, DomainPreferences, PreviousExperience, WeeklyAvailability } from './useTAApplicationStore';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// Basic Info validation
export const validateBasicInfo = (data: BasicInfo): ValidationResult => {
  const errors: string[] = [];

  if (!data.firstName?.trim()) {
    errors.push("First name is required");
  }

  if (!data.lastName?.trim()) {
    errors.push("Last name is required");
  }

  if (!data.email?.trim()) {
    errors.push("Email address is required");
  } else if (!isValidEmail(data.email)) {
    errors.push("Please enter a valid email address");
  }

  if (!data.phone?.trim()) {
    errors.push("Phone number is required");
  } else if (!isValidPhone(data.phone)) {
    errors.push("Please enter a valid phone number");
  }

  if (!data.studentNumber?.trim()) {
    errors.push("Student number is required");
  } else if (!isValidStudentNumber(data.studentNumber)) {
    errors.push("Please enter a valid 8-digit student number");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Academic Profile validation
export const validateAcademicProfile = (data: AcademicProfile): ValidationResult => {
  const errors: string[] = [];

  if (!data.programLevel) {
    errors.push("Program level is required");
  }

  if (!data.yearStanding) {
    errors.push("Year standing is required");
  }

  if (!data.major) {
    errors.push("Major is required");
  }

  if (!data.gpa?.trim()) {
    errors.push("GPA is required");
  } else if (!isValidGPA(data.gpa)) {
    errors.push("Please enter a valid GPA between 0.0 and 4.33");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Domain Preferences validation
export const validateDomainPreferences = (data: DomainPreferences): ValidationResult => {
  const errors: string[] = [];

  if (!data.domains || data.domains.length === 0) {
    errors.push("Please select at least one domain preference");
  }

  if (!data.applicationType) {
    errors.push("Please select an application type (UTA or GTA)");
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
  } else if (data.taSummary.length < 50) {
    errors.push("TA experience summary must be at least 50 characters (minimum 50 characters required)");
  }

  if (!data.skills || data.skills.length === 0) {
    errors.push("Please add at least one skill");
  }

  if (!data.qualifications || data.qualifications.length === 0) {
    errors.push("Please add at least one qualification");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Weekly Availability validation
export const validateWeeklyAvailability = (data: WeeklyAvailability): ValidationResult => {
  const errors: string[] = [];

  const selectedSlots = Object.values(data.availability || {}).filter(slot => slot.selected);
  
  if (selectedSlots.length === 0) {
    errors.push("Please select at least one time slot for availability");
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

const isValidPhone = (phone: string): boolean => {
  // Remove all non-digit characters
  const digitsOnly = phone.replace(/\D/g, '');
  // Check if it has 10-15 digits (allowing for country codes)
  return digitsOnly.length >= 10 && digitsOnly.length <= 15;
};

const isValidStudentNumber = (studentNumber: string): boolean => {
  // Remove any non-digit characters
  const digitsOnly = studentNumber.replace(/\D/g, '');
  // Check if it's exactly 8 digits
  return digitsOnly.length === 8;
};

const isValidGPA = (gpa: string): boolean => {
  const gpaValue = parseFloat(gpa);
  return !isNaN(gpaValue) && gpaValue >= 0.0 && gpaValue <= 4.33;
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