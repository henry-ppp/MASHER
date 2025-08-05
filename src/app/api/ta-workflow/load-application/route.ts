import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { availabilityBlocks } from "@/db/schema/availability";
import { users } from "@/db/schema/users";
import { documents } from "@/db/schema/documents";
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

    // Find the documents for this TA application
    const applicationDocuments = await db.query.documents.findMany({
      where: eq(documents.entityId, taApplication.id)
    });
    const resumeDoc = applicationDocuments.find(doc => doc.fileName.startsWith('resume_'));
    const transcriptDoc = applicationDocuments.find(doc => doc.fileName.startsWith('transcript_'));

    // Transform availability data to the format expected by the frontend (selectedRanges format)
    const availability = {};
    console.log('🔍 Load application - availabilityData from DB:', availabilityData);
    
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
    
    console.log('🔍 Load application - available ranges from DB:', availableRanges);
    
    // Find unavailable slots (everything that's NOT in available ranges)
    const unavailableSlots = allTimeSlots.filter(slot => {
      const isAvailable = availableRanges.some(range => {
        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const rangeDayName = dayNames[range.dayOfWeek];
        const slotDayName = dayNames[slot.dayOfWeek];
        
        const dayMatch = slotDayName === rangeDayName;
        
        // Normalize time formats for comparison (remove seconds if present)
        const normalizeTime = (time: string) => time.split(':').slice(0, 2).join(':');
        const slotStart = normalizeTime(slot.startTime);
        const slotEnd = normalizeTime(slot.endTime);
        const rangeStart = normalizeTime(range.startTime);
        const rangeEnd = normalizeTime(range.endTime);
        
        const timeMatch = slotStart >= rangeStart && slotEnd <= rangeEnd;
        
        // Debug logging for 8:00-8:30 AM slots
        if (slot.startTime === '08:00' && slot.endTime === '08:30') {
          console.log('🔍 Debug 8:00-8:30 slot:', {
            slot: { day: slotDayName, start: slot.startTime, end: slot.endTime },
            range: { day: rangeDayName, start: range.startTime, end: range.endTime },
            dayMatch,
            timeMatch,
            isInRange: dayMatch && timeMatch
          });
        }
        
        return dayMatch && timeMatch;
      });
      
      return !isAvailable;
    });
    
    console.log('�� Load application - unavailable slots calculated:', unavailableSlots.length);
    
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
          // Generate individual slots for this range
          const rangeSlots = [];
          const startHour = parseInt(currentRange.startTime.split(':')[0]);
          const startMinute = parseInt(currentRange.startTime.split(':')[1]);
          const endHour = parseInt(currentRange.endTime.split(':')[0]);
          const endMinute = parseInt(currentRange.endTime.split(':')[1]);
          
          let currentHour = startHour;
          let currentMinute = startMinute;
          
          while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
            const slotId = `${days[currentRange.dayOfWeek].toLowerCase()}-${currentHour}-${currentMinute}`;
            rangeSlots.push({
              id: slotId,
              day: days[currentRange.dayOfWeek],
              time: `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')} - ${currentMinute === 30 ? (currentHour + 1).toString().padStart(2, '0') : currentHour.toString().padStart(2, '0')}:${currentMinute === 30 ? '00' : '30'}`,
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
          
          availability[rangeKey] = {
            id: rangeKey,
            dayOfWeek: currentRange.dayOfWeek,
            startTime: currentRange.startTime,
            endTime: currentRange.endTime,
            selected: true,
            slots: rangeSlots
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
      
      // Generate individual slots for this range
      const rangeSlots = [];
      const startHour = parseInt(currentRange.startTime.split(':')[0]);
      const startMinute = parseInt(currentRange.startTime.split(':')[1]);
      const endHour = parseInt(currentRange.endTime.split(':')[0]);
      const endMinute = parseInt(currentRange.endTime.split(':')[1]);
      
      let currentHour = startHour;
      let currentMinute = startMinute;
      
      while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
        const slotId = `${days[currentRange.dayOfWeek].toLowerCase()}-${currentHour}-${currentMinute}`;
        rangeSlots.push({
          id: slotId,
          day: days[currentRange.dayOfWeek],
          time: `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')} - ${currentMinute === 30 ? (currentHour + 1).toString().padStart(2, '0') : currentHour.toString().padStart(2, '0')}:${currentMinute === 30 ? '00' : '30'}`,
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
      
      availability[rangeKey] = {
        id: rangeKey,
        dayOfWeek: currentRange.dayOfWeek,
        startTime: currentRange.startTime,
        endTime: currentRange.endTime,
        selected: true,
        slots: rangeSlots
      };
    });
    
    console.log('🔍 Load application - transformed available ranges for frontend:', availability);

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