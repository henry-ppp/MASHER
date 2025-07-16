import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { users } from "@/db/schema/users";
import { eq, or } from "drizzle-orm";
import { validateAcademicProfile } from "@/lib/ta-workflow/validation";

// --- Validation and Sanitization Helpers ---
const sanitizeInput = (input) => typeof input === 'string' ? input.replace(/<[^>]*>/g, "") : input;
const allowedTextRegex = /^[a-zA-Z0-9 .,'\-@()!?:;]*$/;
const isValidName = (name) => /^[a-zA-Z\-' ]{1,20}$/.test(name);
const isValidUBCEmail = (email) => /^[a-zA-Z0-9._%+-]+@ubc\.ca$/.test(email);
const allowedPhoneRegex = /^[0-9 ()-]+$/;
const isValidPhone = (phone) => allowedPhoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10 && phone.replace(/\D/g, '').length <= 15;
const isValidStudentNumber = (studentNumber) => {
  const digitsOnly = studentNumber.replace(/\D/g, '');
  return digitsOnly.length >= 8 && digitsOnly.length <= 10;
};

function validateAndSanitize(formData) {
  const errors = [];
  // Sanitize
  const firstName = sanitizeInput(formData.firstName || "");
  const lastName = sanitizeInput(formData.lastName || "");
  const email = sanitizeInput(formData.email || "");
  const phone = sanitizeInput(formData.phone || "");
  const studentNumber = sanitizeInput(formData.studentNumber || "");

  // Validate
  if (!firstName.trim()) errors.push("First name is required");
  else {
    if (!isValidName(firstName)) errors.push("First name must be letters only (max 20 characters)");
    if (!allowedTextRegex.test(firstName)) errors.push("First name contains invalid characters");
  }
  if (!lastName.trim()) errors.push("Last name is required");
  else {
    if (!isValidName(lastName)) errors.push("Last name must be letters only (max 20 characters)");
    if (!allowedTextRegex.test(lastName)) errors.push("Last name contains invalid characters");
  }
  if (!email.trim()) errors.push("Email address is required");
  else {
    if (!isValidUBCEmail(email)) errors.push("Email must be a valid UBC email (ends with @ubc.ca)");
    if (!allowedTextRegex.test(email)) errors.push("Email contains invalid characters");
  }
  if (!phone.trim()) errors.push("Phone number is required");
  else {
    if (!isValidPhone(phone)) errors.push("Phone number must be 10-15 digits and only contain numbers, spaces, parentheses, or dashes");
  }
  if (!studentNumber.trim()) errors.push("Student number is required");
  else {
    if (!isValidStudentNumber(studentNumber)) errors.push("Student number must be numbers only, 8 to 10 digits");
    if (!allowedTextRegex.test(studentNumber)) errors.push("Student number contains invalid characters");
  }
  // Return sanitized data and errors
  return {
    sanitized: { ...formData, firstName, lastName, email, phone, studentNumber },
    errors
  };
}

export async function POST(req: Request) {
  try {
    const { userId, formData } = await req.json();

    // Validate and sanitize
    const { sanitized, errors } = validateAndSanitize(formData);
    if (errors.length > 0) {
      return NextResponse.json({ success: false, errors }, { status: 400 });
    }

    // Academic Profile validation
    const academicProfileResult = validateAcademicProfile(formData.academicProfile || {});
    if (!academicProfileResult.isValid) {
      return NextResponse.json({ success: false, errors: academicProfileResult.errors }, { status: 400 });
    }

    // Sanitize academic profile fields
    const sanitizedAcademicProfile = {
      programLevel: sanitizeInput(formData.academicProfile?.programLevel || ""),
      yearStanding: sanitizeInput(formData.academicProfile?.yearStanding || ""),
      major: sanitizeInput(formData.academicProfile?.major || ""),
      gpa: sanitizeInput(formData.academicProfile?.gpa || ""),
    };
    sanitized.academicProfile = sanitizedAcademicProfile;

    // Duplicate check for username and ubcEmail
    const duplicateUser = await db.query.users.findFirst({
      where: or(
        eq(users.username, sanitized.username),
        eq(users.ubcEmail, sanitized.ubcEmail)
      )
    });
    if (duplicateUser && duplicateUser.id !== userId) {
      return NextResponse.json({ success: false, errors: ["Duplicate username or UBC email found."] }, { status: 400 });
    }

    // Check if application already exists
    const existingApplication = await db.query.taApplications.findFirst({
      where: eq(taApplications.applicantId, userId)
    });

    if (existingApplication) {
      // Update existing application
      await db
        .update(taApplications)
        .set({
          coverLetter: JSON.stringify(sanitized),
          status: 'pending',
          appliedAt: new Date(),
        })
        .where(eq(taApplications.applicantId, userId));
    } else {
      // Create new application
      await db
        .insert(taApplications)
        .values({
          applicantId: userId,
          coverLetter: JSON.stringify(sanitized),
          status: 'pending',
          appliedAt: new Date(),
        })
        .returning();
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Submit application failed:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}