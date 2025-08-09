import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { availabilityBlocks } from "@/db/schema/availability";
import { terms } from "@/db/schema/academic";
import { eq } from "drizzle-orm";
import { withSimpleAuditLog } from "@/utils/withAuditLog";

// Helper function to extract client information from request
function getClientInfo(req: Request) {
  const userAgent = req.headers.get('user-agent') || 'Unknown';
  const forwardedFor = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  const ip = forwardedFor?.split(',')[0] || realIp || 'Unknown';
  
  return {
    userAgent,
    ip,
    timestamp: new Date().toISOString()
  };
}

export async function POST(req: Request) {
  // Declare variables at function scope
  let userId: string;
  let formData: any;
  let user: any = null;
  let clientInfo: any;
  
  try {
    // Force UTC timezone for consistent behavior
    process.env.TZ = 'UTC';
    
    const requestData = await req.json();
    userId = requestData.userId;
    formData = requestData.formData;
    clientInfo = getClientInfo(req);

    // Get user information for audit logging
    try {
      // Try to get user from the request headers or token
      const authHeader = req.headers.get('authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        // In a real implementation, you would decode the JWT token here
        // For now, we'll use the userId from the request body
        user = {
          id: userId,
          email: formData.basicInfo?.email || 'unknown@ubc.ca',
          roles: ['student'], // Default role for TA applicants
          preferredName: formData.basicInfo?.preferredName || formData.basicInfo?.firstName || 'Unknown User',
          legalFirstName: formData.basicInfo?.firstName || 'Unknown User'
        };
      } else {
        // No authorization header, create user context from form data
        user = {
          id: userId,
          email: formData.basicInfo?.email || 'unknown@ubc.ca',
          roles: ['student'],
          preferredName: formData.basicInfo?.preferredName || formData.basicInfo?.firstName || 'Unknown User',
          legalFirstName: formData.basicInfo?.firstName || 'Unknown User'
        };
      }
      
      console.log('🔍 User context for audit logging:', user);
    } catch (error) {
      console.warn('Failed to get user info for audit logging:', error);
      user = {
        id: userId,
        email: formData.basicInfo?.email || 'unknown@ubc.ca',
        roles: ['student'],
        preferredName: formData.basicInfo?.preferredName || formData.basicInfo?.firstName || 'Unknown User',
        legalFirstName: formData.basicInfo?.firstName || 'Unknown User'
      };
    }

    // Use the specific application ID from formData
    let taApplication;
    
    if (formData.applicationId) {
      // Find the specific TA application by ID
      taApplication = await db.query.taApplications.findFirst({
        where: eq(taApplications.id, formData.applicationId)
      });
    }
    
    // Fallback: if no applicationId or not found, look for any application for this user
    if (!taApplication) {
      taApplication = await db.query.taApplications.findFirst({
        where: eq(taApplications.applicantId, userId)
      });
    }

    if (!taApplication) {
      // Audit log: No TA application found
      await withSimpleAuditLog(
        async () => ({ error: "No TA application found" }),
        user,
        "TA_APPLICATION_SUBMISSION_FAILED",
        "ta_application",
        {
          error: "No TA application found",
          userId: userId,
          clientInfo
        }
      );

      return NextResponse.json({ success: false, error: "No TA application found" }, { status: 404 });
    }

    // Get term ID from preferred terms (use first one or get a default term)
    let termId = null;
    if (formData.domainPreferences?.preferredTerms?.length > 0) {
      const termCode = formData.domainPreferences.preferredTerms[0];
      const term = await db.query.terms.findFirst({
        where: eq(terms.code, termCode)
      });
      termId = term?.id;
    }

    // If no term found, get the first available term
    if (!termId) {
      const defaultTerm = await db.query.terms.findFirst();
      termId = defaultTerm?.id;
    }

    if (!termId) {
      // Audit log: No terms available
      await withSimpleAuditLog(
        async () => ({ error: "No terms available" }),
        user,
        "TA_APPLICATION_SUBMISSION_FAILED",
        "ta_application",
        {
          error: "No terms available",
          userId: userId,
          clientInfo
        }
      );

      return NextResponse.json({ success: false, error: "No terms available" }, { status: 400 });
    }

    // Get current timestamp for consistent UTC time
    const now = new Date();
    console.log('🔍 Submit application - server time:', {
      serverTime: now.toISOString(),
      serverTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      serverTimeString: now.toString()
    });

    // Check if application data already exists
    const existingAppData = await db.query.applicationData.findFirst({
      where: eq(applicationData.taApplicationId, taApplication.id)
    });

    // Prepare application summary for audit logging
    const applicationSummary = {
      applicationId: taApplication.id,
      termId: termId,
      studentNumber: formData.basicInfo?.studentNumber || '',
      programLevel: formData.academicProfile?.programLevel || '',
      yearStanding: formData.academicProfile?.yearStanding || '',
      major: formData.academicProfile?.major || '',
      gpa: formData.academicProfile?.gpa || null,
      percentage: formData.academicProfile?.percentage || null,
      department: formData.academicProfile?.department || '',
      preferredDomains: formData.domainPreferences?.domains || [],
      preferredTerms: formData.domainPreferences?.preferredTerms || [],
      preferredCourses: formData.domainPreferences?.preferredCourses || [],
      coursePriorities: formData.domainPreferences?.coursePriorities || [],
      courseDisplayNames: formData.domainPreferences?.courseDisplayNames || [],
      taSummary: formData.previousExperience?.taSummary || '',
      skills: formData.previousExperience?.skills || [],
      qualifications: formData.previousExperience?.qualifications || [],
      relevantCourses: formData.previousExperience?.relevantCourses || [],
      teachingExperience: formData.previousExperience?.teachingExperience || '',
      hasAvailability: !!formData.weeklyAvailability?.availability,
      isUpdate: !!existingAppData,
      submittedAt: now.toISOString()
    };

    // Wrap the main application submission logic with audit logging
    console.log('🔍 Starting audit logging for TA application submission');
    const auditResult = await withSimpleAuditLog(
      async () => {
        console.log('🔍 Executing main application submission logic');
        if (existingAppData) {
          // Update existing application data and change status to 'submitted'
          await db
            .update(applicationData)
            .set({
              termId: termId as string,
              studentNumber: formData.basicInfo?.studentNumber || '',
              programLevel: formData.academicProfile?.programLevel || '',
              yearStanding: formData.academicProfile?.yearStanding || '',
              major: formData.academicProfile?.major || '',
              gpa: formData.academicProfile?.gpa ? formData.academicProfile.gpa : null,
              percentage: formData.academicProfile?.percentage ? formData.academicProfile.percentage : null,
              department: formData.academicProfile?.department || '',
              preferredDomains: formData.domainPreferences?.domains || [],
              preferredTerms: formData.domainPreferences?.preferredTerms || [],
              preferredCourses: formData.domainPreferences?.preferredCourses || [],
              coursePriorities: formData.domainPreferences?.coursePriorities || [],
              courseDisplayNames: formData.domainPreferences?.courseDisplayNames || [],
              taSummary: formData.previousExperience?.taSummary || '',
              skills: formData.previousExperience?.skills || [],
              qualifications: formData.previousExperience?.qualifications || [],
              relevantCourses: formData.previousExperience?.relevantCourses || [],
              teachingExperience: formData.previousExperience?.teachingExperience || '',
              status: 'submitted',
              submittedAt: now,
            })
            .where(eq(applicationData.taApplicationId, taApplication.id as string));
        } else {
          // Create new application data with submitted status
          await db
            .insert(applicationData)
            .values({
              taApplicationId: taApplication.id as string,
              termId: termId as string,
              studentNumber: formData.basicInfo?.studentNumber || '',
              programLevel: formData.academicProfile?.programLevel || '',
              yearStanding: formData.academicProfile?.yearStanding || '',
              major: formData.academicProfile?.major || '',
              gpa: formData.academicProfile?.gpa ? formData.academicProfile.gpa : null,
              percentage: formData.academicProfile?.percentage ? formData.academicProfile.percentage : null,
              department: formData.academicProfile?.department || '',
              preferredDomains: formData.domainPreferences?.domains || [],
              preferredTerms: formData.domainPreferences?.preferredTerms || [],
              preferredCourses: formData.domainPreferences?.preferredCourses || [],
              coursePriorities: formData.domainPreferences?.coursePriorities || [],
              courseDisplayNames: formData.domainPreferences?.courseDisplayNames || [],
              taSummary: formData.previousExperience?.taSummary || '',
              skills: formData.previousExperience?.skills || [],
              qualifications: formData.previousExperience?.qualifications || [],
              relevantCourses: formData.previousExperience?.relevantCourses || [],
              teachingExperience: formData.previousExperience?.teachingExperience || '',
              status: 'submitted',
              submittedAt: now,
            });
        }
        
        console.log('🔍 Application submission logic completed successfully');
        return { success: true, applicationId: taApplication.id };
      },
      user,
      "UPDATE", // Use UPDATE action to match the requirement
      "Ta_Application", // Use Ta_Application as target to match the requirement
      {
        beforeState: existingAppData ? 'draft' : 'nonexistent',
        afterState: 'submitted',
        applicantName: `${formData.basicInfo?.firstName || ''} ${formData.basicInfo?.lastName || ''}`.trim() || 'Unknown Applicant',
        preferredTerms: formData.domainPreferences?.preferredTerms || [],
        studentNumber: formData.basicInfo?.studentNumber || ''
      }
    );
    
    console.log('🔍 Audit logging result:', auditResult);

    // Handle availability blocks
    if (formData.weeklyAvailability?.availability) {
      // Delete existing availability blocks
      await db
        .delete(availabilityBlocks)
        .where(eq(availabilityBlocks.applicationId, taApplication.id));

      // Insert new availability blocks
      const availabilityData = [];
      
      // Get the unavailable ranges that user selected
      const unavailableRanges = Object.values(formData.weeklyAvailability.availability).filter(
        (range: any) => range && range.selected && range.dayOfWeek !== undefined && range.startTime && range.endTime
      );
      
      // Generate all possible time slots for the week (8 AM to 8 PM, 30-minute intervals)
      const allTimeSlots = [];
      const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      
      days.forEach((day, dayIndex) => {
        for (let hour = 8; hour < 20; hour++) {
          for (let minute = 0; minute < 60; minute += 30) {
            const startTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            const endTime = minute === 30 
              ? `${(hour + 1).toString().padStart(2, '0')}:00`
              : `${hour.toString().padStart(2, '0')}:30`;
            
            allTimeSlots.push({
              dayOfWeek: dayIndex,
              startTime,
              endTime
            });
          }
        }
      });
      
      // Filter out the unavailable slots to get available slots
      const availableSlots = allTimeSlots.filter(slot => {
        return !unavailableRanges.some((range: any) => {
          const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
          const rangeDayName = dayNames[range.dayOfWeek];
          const slotDayName = dayNames[slot.dayOfWeek];
          
          return slotDayName === rangeDayName && 
                 slot.startTime >= range.startTime && 
                 slot.endTime <= range.endTime;
        });
      });
      
      // Group consecutive available slots into ranges
      const availableRanges = [];
      const groupedByDay = {};
      
      availableSlots.forEach(slot => {
        const dayKey = slot.dayOfWeek;
        if (!groupedByDay[dayKey]) {
          groupedByDay[dayKey] = [];
        }
        groupedByDay[dayKey].push(slot);
      });
      
      // For each day, group consecutive slots into ranges
      Object.entries(groupedByDay).forEach(([dayKey, slots]: [string, any]) => {
        if (slots.length === 0) return;
        
        // Sort slots by start time
        slots.sort((a, b) => a.startTime.localeCompare(b.startTime));
        
        let currentRange = {
          dayOfWeek: Number(dayKey),
          startTime: slots[0].startTime,
          endTime: slots[0].endTime
        };
        
        for (let i = 1; i < slots.length; i++) {
          const slot = slots[i];
          if (slot.startTime === currentRange.endTime) {
            // Consecutive slot, extend the range
            currentRange.endTime = slot.endTime;
          } else {
            // Non-consecutive, save current range and start new one
            availableRanges.push({ ...currentRange });
            currentRange = {
              dayOfWeek: Number(dayKey),
              startTime: slot.startTime,
              endTime: slot.endTime
            };
          }
        }
        
        // Don't forget the last range
        availableRanges.push(currentRange);
      });
      
      // Store the available ranges in the database
      availableRanges.forEach(range => {
        const availabilityBlock = {
          applicationId: taApplication.id as string,
          dayOfWeek: range.dayOfWeek,
          startTime: range.startTime,
          endTime: range.endTime,
        };
        
        availabilityData.push(availabilityBlock);
      });

      if (availabilityData.length > 0) {
        await db.insert(availabilityBlocks).values(availabilityData);
      }
    }

    // Check if audit logging was successful
    if (!auditResult.success) {
      console.warn('Audit logging failed for TA application submission:', auditResult.error);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Submit application failed:", error);
    
    // Log audit event for failed submission
    try {
      if (user) {
        await withSimpleAuditLog(
          async () => ({ error: error.message }),
          user,
          "TA_APPLICATION_SUBMISSION_FAILED",
          "ta_application",
          {
            error: error.message,
            userId: userId,
            formDataKeys: Object.keys(formData || {}),
            clientInfo: clientInfo || getClientInfo(req)
          }
        );
      }
    } catch (auditError) {
      console.error("Failed to log audit event for failed submission:", auditError);
    }
    
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}