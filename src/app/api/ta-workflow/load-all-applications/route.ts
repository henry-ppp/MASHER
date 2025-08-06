import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { availabilityBlocks } from "@/db/schema/availability";
import { terms } from "@/db/schema/academic";
import { users } from "@/db/schema/users";
import { documents } from "@/db/schema/documents";
import { eq, inArray } from "drizzle-orm";

// Map database status to frontend status
function mapDatabaseStatusToFrontend(dbStatus: string | null): 'draft' | 'submitted' | 'reviewed' | 'accepted' | 'rejected' {
  if (!dbStatus) return 'draft';
  
  switch (dbStatus) {
    case 'pending':
      return 'submitted';
    case 'interview':
      return 'reviewed';
    case 'offered':
      return 'accepted';
    case 'rejected':
      return 'rejected';
    case 'withdrawn':
      return 'rejected';
    default:
      return 'draft';
  }
}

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

    // Get all documents for these applications
    const allDocuments = await db.query.documents.findMany({
      where: inArray(documents.entityId, userApplications.map(app => app.id))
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
        
        // Get documents for this application
        const applicationDocuments = allDocuments.filter(doc => doc.entityId === taApp.id);
        const resumeDoc = applicationDocuments.find(doc => doc.fileName.startsWith('resume_'));
        const transcriptDoc = applicationDocuments.find(doc => doc.fileName.startsWith('transcript_'));
        
        console.log('🔍 Load all applications - Application ID:', taApp.id);
        console.log('🔍 Load all applications - All documents:', allDocuments.map(d => ({ id: d.id, entityId: d.entityId, fileName: d.fileName })));
        console.log('🔍 Load all applications - Application documents:', applicationDocuments.map(d => ({ id: d.id, entityId: d.entityId, fileName: d.fileName })));
        console.log('🔍 Load all applications - Resume doc:', resumeDoc);
        console.log('🔍 Load all applications - Transcript doc:', transcriptDoc);

        // Transform availability data to the format expected by the frontend (selectedRanges format)
        const availability = {};
        console.log('🔍 Load all applications - availabilityData from DB:', availabilityData);
        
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
        
        // Get the available ranges from the database
        const availableRanges = availabilityData.map(block => ({
          dayOfWeek: block.dayOfWeek,
          startTime: block.startTime,
          endTime: block.endTime
        }));
        
        console.log('🔍 Load all applications - available ranges from DB:', availableRanges);
        
        // Find unavailable slots (everything that's not in available ranges)
        const unavailableSlots = allTimeSlots.filter(slot => {
          return !availableRanges.some(range => {
            const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
            const rangeDayName = dayNames[range.dayOfWeek];
            const slotDayName = dayNames[slot.dayOfWeek];
            
            return slotDayName === rangeDayName && 
                   slot.startTime >= range.startTime && 
                   slot.endTime <= range.endTime;
          });
        });
        
        console.log('🔍 Load all applications - unavailable slots calculated:', unavailableSlots.length);
        
        // Group consecutive unavailable slots into ranges for frontend
        const groupedByDay = {};
        
        unavailableSlots.forEach(slot => {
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
              const rangeKey = `${days[currentRange.dayOfWeek]}-${currentRange.startTime.split(':')[0]}-${currentRange.startTime.split(':')[1]}`;
              availability[rangeKey] = {
                id: rangeKey,
                dayOfWeek: currentRange.dayOfWeek,
                startTime: currentRange.startTime,
                endTime: currentRange.endTime,
                selected: true,
                slots: [] // We'll populate this with the individual slots that make up this range
              };
              
              currentRange = {
                dayOfWeek: Number(dayKey),
                startTime: slot.startTime,
                endTime: slot.endTime
              };
            }
          }
          
          // Don't forget the last range
          const rangeKey = `${days[currentRange.dayOfWeek]}-${currentRange.startTime.split(':')[0]}-${currentRange.startTime.split(':')[1]}`;
          availability[rangeKey] = {
            id: rangeKey,
            dayOfWeek: currentRange.dayOfWeek,
            startTime: currentRange.startTime,
            endTime: currentRange.endTime,
            selected: true,
            slots: [] // We'll populate this with the individual slots that make up this range
          };
        });
        
        console.log('🔍 Load all applications - transformed unavailable ranges for frontend:', availability);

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
            documents: {
              resume: resumeDoc ? {
                id: resumeDoc.id,
                fileName: resumeDoc.fileName,
                uploadedAt: resumeDoc.uploadedAt?.toISOString() || ''
              } : undefined,
              transcript: transcriptDoc ? {
                id: transcriptDoc.id,
                fileName: transcriptDoc.fileName,
                uploadedAt: transcriptDoc.uploadedAt?.toISOString() || ''
              } : undefined
            }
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
          availabilityBlocks: availabilityData, // Add raw availability blocks data
          status: mapDatabaseStatusToFrontend(taApp.status),
          submittedAt: appData?.submittedAt?.toISOString(),
          applicationId: taApp.id,
        };

        // Determine which sections are completed
        const sections = {
          basicInfo: !!(formData.basicInfo.firstName && formData.basicInfo.lastName && formData.basicInfo.studentNumber),
          academicProfile: !!(formData.academicProfile.programLevel && formData.academicProfile.major),
          domainPreferences: !!(formData.domainPreferences.preferredTerms.length > 0),
          previousExperience: !!(formData.previousExperience.taSummary),
          // For weekly availability: mark as complete if there are availability blocks
          // The view-application page will handle the draft vs submitted logic separately
          weeklyAvailability: !!(availabilityData.length > 0)
        };



        return {
          id: taApp.id,
          status: mapDatabaseStatusToFrontend(taApp.status),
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