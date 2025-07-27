import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { availabilityBlocks } from "@/db/schema/availability";
import { terms } from "@/db/schema/academic";
import { users } from "@/db/schema/users";
import { eq, inArray } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ success: false, error: "User ID is required" }, { status: 400 });
    }

    // Find all TA applications for this user
    const userApplications = await db.query.taApplications.findMany({
      where: eq(taApplications.applicantId, userId),
      orderBy: (taApplications, { desc }) => [desc(taApplications.appliedAt)]
    });

    if (userApplications.length === 0) {
      return NextResponse.json({ 
        success: true, 
        applications: []
      });
    }

    // Get all application data for these applications
    const allApplicationData = await db.query.applicationData.findMany({
      where: inArray(applicationData.taApplicationId, userApplications.map(app => app.id))
    });

    // Get all availability blocks for these applications
    const allAvailabilityBlocks = await db.query.availabilityBlocks.findMany({
      where: inArray(availabilityBlocks.applicationId, userApplications.map(app => app.id))
    });

    // Get user data
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId)
    });

    // Transform the data into the format expected by the frontend
    const applications = userApplications
      .map(taApp => {
        const appData = allApplicationData.find(data => data.taApplicationId === taApp.id);
        
        // Skip applications that don't have application data (orphaned records)
        if (!appData) {
          return null;
        }
        
        const availabilityData = allAvailabilityBlocks.filter(block => block.applicationId === taApp.id);

        // Transform availability data to the format expected by the frontend
        const availability = {};
        availabilityData.forEach(block => {
          const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
          const dayName = dayNames[block.dayOfWeek];
          const startTime = block.startTime;
          const endTime = block.endTime;
          
          // Parse start time to get hour and minute
          const [startHour, startMinute] = startTime.split(':').map(Number);
          
          // Create flat structure with time slot ID as key (matching form format)
          const timeSlotId = `${dayName}-${startHour}-${startMinute}`;
          availability[timeSlotId] = {
            id: timeSlotId,
            day: dayName,
            time: `${startTime} - ${endTime}`,
            selected: true
          };
        });

        // Build the form data structure
        const formData = {
          basicInfo: {
            firstName: user?.legalFirst || '',
            lastName: user?.legalLast || '',
            email: user?.ubcEmail || '',
            phone: user?.phone || '',
            studentNumber: appData?.studentNumber || '',
          },
          academicProfile: {
            programLevel: appData?.programLevel || '',
            yearStanding: appData?.yearStanding || '',
            major: appData?.major || '',
            gpa: appData?.gpa?.toString() || '',
            percentage: appData?.percentage?.toString() || '',
            department: appData?.department || '',
          },
          domainPreferences: {
            domains: appData?.preferredDomains || [],
            preferredTerms: appData?.preferredTerms || [],
            preferredCourses: appData?.preferredCourses || [],
            coursePriorities: appData?.coursePriorities || [],
            courseDisplayNames: appData?.courseDisplayNames || [],
          },
          previousExperience: {
            taSummary: appData?.taSummary || '',
            skills: appData?.skills || [],
            qualifications: appData?.qualifications || [],
            relevantCourses: appData?.relevantCourses || [],
            teachingExperience: appData?.teachingExperience || '',
          },
          weeklyAvailability: {
            availability: availability
          },
          status: appData?.status || 'draft',
          submittedAt: appData?.submittedAt?.toISOString(),
          applicationId: taApp.id,
        };

        // Determine which sections are completed
        const sections = {
          basicInfo: !!(formData.basicInfo.firstName && formData.basicInfo.lastName && formData.basicInfo.studentNumber),
          academicProfile: !!(formData.academicProfile.programLevel && formData.academicProfile.major),
          domainPreferences: !!(formData.domainPreferences.preferredTerms.length > 0),
          previousExperience: !!(formData.previousExperience.taSummary),
          weeklyAvailability: !!(Object.keys(formData.weeklyAvailability.availability).length > 0)
        };

        return {
          id: taApp.id,
          status: appData?.status || 'draft',
          submittedAt: appData?.submittedAt?.toISOString() || taApp.appliedAt?.toISOString() || new Date().toISOString(),
          term: appData?.preferredTerms?.[0] || 'Unknown Term',
          sections: sections,
          data: formData
        };
      })
      .filter(app => app !== null); // Remove null entries (orphaned applications)

    return NextResponse.json({ 
      success: true, 
      applications: applications
    });
  } catch (error: any) {
    console.error("Load all applications failed:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
} 