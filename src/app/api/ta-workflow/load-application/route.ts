import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { availabilityBlocks } from "@/db/schema/availability";
import { users } from "@/db/schema/users";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const applicationId = searchParams.get('applicationId');

    if (!userId) {
      return NextResponse.json({ success: false, error: "User ID is required" }, { status: 400 });
    }

    // Find the user data first
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId)
    });

    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    // Find the TA application - prioritize applicationId if provided
    let taApplication;
    if (applicationId) {
      taApplication = await db.query.taApplications.findFirst({
        where: eq(taApplications.id, applicationId)
      });
    }
    
    // Fall back to finding by userId if no applicationId or not found
    if (!taApplication) {
      taApplication = await db.query.taApplications.findFirst({
        where: eq(taApplications.applicantId, userId)
      });
    }

    if (!taApplication) {
      return NextResponse.json({ success: false, error: "No application found" }, { status: 404 });
    }

    // Find the application data
    const appData = await db.query.applicationData.findFirst({
      where: eq(applicationData.taApplicationId, taApplication.id)
    });

    if (!appData) {
      return NextResponse.json({ success: false, error: "No application data found" }, { status: 404 });
    }

    // Find the availability blocks for this TA application
    const availabilityData = await db.query.availabilityBlocks.findMany({
      where: eq(availabilityBlocks.applicationId, taApplication.id)
    });

    // Transform availability data to the format expected by the frontend (selectedRanges format)
    const availability = {};
    availabilityData.forEach(block => {
      const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const dayName = dayNames[block.dayOfWeek];
      const startTime = block.startTime;
      const endTime = block.endTime;
      
      // Parse start time to get hour and minute for the range key
      const [startHour, startMinute] = startTime.split(':').map(Number);
      
      // Create range key in the format expected by frontend (e.g., "monday-9-0")
      const rangeKey = `${dayName}-${startHour}-${startMinute}`;
      
      // Create the range object with the new format
      availability[rangeKey] = {
        id: rangeKey,
        dayOfWeek: block.dayOfWeek,
        startTime: startTime,
        endTime: endTime,
        selected: true,
        slots: [] // We'll populate this with the individual slots that make up this range
      };
      
      // Generate the individual 30-minute slots that make up this range
      const slots = [];
      const [startHourNum, startMinuteNum] = startTime.split(':').map(Number);
      const [endHourNum, endMinuteNum] = endTime.split(':').map(Number);
      
      let currentHour = startHourNum;
      let currentMinute = startMinuteNum;
      
      while (currentHour < endHourNum || (currentHour === endHourNum && currentMinute < endMinuteNum)) {
        const slotId = `${dayName}-${currentHour}-${currentMinute}`;
        const slotTime = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')} - ${
          currentMinute === 30 
            ? `${(currentHour + 1).toString().padStart(2, '0')}:00`
            : `${currentHour.toString().padStart(2, '0')}:30`
        }`;
        
        slots.push({
          id: slotId,
          day: dayName,
          time: slotTime,
          selected: true,
          hour: currentHour,
          minute: currentMinute
        });
        
        // Move to next 30-minute slot
        if (currentMinute === 30) {
          currentHour++;
          currentMinute = 0;
        } else {
          currentMinute = 30;
        }
      }
      
      availability[rangeKey].slots = slots;
    });

    // Build the form data structure that matches the frontend expectations
    const formData = {
      basicInfo: {
        firstName: user.legalFirst || '',
        lastName: user.legalLast || '',
        email: user.ubcEmail || '',
        phone: user.phone || '',
        studentNumber: appData.studentNumber || '',
      },
      academicProfile: {
        programLevel: appData.programLevel || '',
        yearStanding: appData.yearStanding || '',
        major: appData.major || '',
        gpa: appData.gpa?.toString() || '',
        percentage: appData.percentage?.toString() || '',
        department: appData.department || '',
      },
      domainPreferences: {
        domains: appData.preferredDomains || [],
        preferredTerms: appData.preferredTerms || [],
        preferredCourses: appData.preferredCourses || [],
        coursePriorities: appData.coursePriorities || [],
        courseDisplayNames: appData.courseDisplayNames || [],
      },
      previousExperience: {
        taSummary: appData.taSummary || '',
        skills: appData.skills || [],
        qualifications: appData.qualifications || [],
        relevantCourses: appData.relevantCourses || [],
        teachingExperience: appData.teachingExperience || '',
      },
      weeklyAvailability: {
        availability: availability
      },
      status: appData.status || 'draft',
      submittedAt: appData.submittedAt?.toISOString(),
      applicationId: taApplication.id,
    };

    return NextResponse.json({ 
      success: true, 
      data: formData
    });
  } catch (error: any) {
    console.error("Load application failed:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
} 