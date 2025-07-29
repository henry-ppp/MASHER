import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { availabilityBlocks } from "@/db/schema/availability";
import { terms } from "@/db/schema/academic";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    // Force UTC timezone for consistent behavior
    process.env.TZ = 'UTC';
    
    const { userId, formData } = await req.json();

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
      return NextResponse.json({ success: false, error: "No TA application found" }, { status: 404 });
    }

    // Get term ID from preferred terms (use first one or get a default term)
    let termId: string | null = null;
    if (formData.domainPreferences?.preferredTerms?.length > 0) {
      const termCode = formData.domainPreferences.preferredTerms[0];
      const term = await db.query.terms.findFirst({
        where: eq(terms.code, termCode)
      });
      termId = term?.id as string;
    }

    // If no term found, get the first available term
    if (!termId) {
      const defaultTerm = await db.query.terms.findFirst();
      termId = defaultTerm?.id as string;
    }

    if (!termId) {
      return NextResponse.json({ success: false, error: "No terms available" }, { status: 400 });
    }

    // Get current timestamp for consistent UTC time
    const now = new Date();
    console.log('🔍 Save draft - server time:', {
      serverTime: now.toISOString(),
      serverTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      serverTimeString: now.toString()
    });

    // Check if application data already exists
    const existingAppData = await db.query.applicationData.findFirst({
      where: eq(applicationData.taApplicationId, taApplication.id)
    });

    if (existingAppData) {
      // Update existing application data
      await db
        .update(applicationData)
        .set({
          termId: termId as string,
          studentNumber: formData.basicInfo?.studentNumber || '',
          programLevel: formData.academicProfile?.programLevel || '',
          yearStanding: formData.academicProfile?.yearStanding || '',
          major: formData.academicProfile?.major || '',
          gpa: formData.academicProfile?.gpa ? parseFloat(formData.academicProfile.gpa) : null,
          percentage: formData.academicProfile?.percentage ? parseFloat(formData.academicProfile.percentage) : null,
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
          status: 'draft',
          updatedAt: now,
        })
        .where(eq(applicationData.taApplicationId, taApplication.id));
    } else {
      // Create new application data
      await db
        .insert(applicationData)
        .values({
          taApplicationId: taApplication.id as string,
          termId: termId,
          studentNumber: formData.basicInfo?.studentNumber || '',
          programLevel: formData.academicProfile?.programLevel || '',
          yearStanding: formData.academicProfile?.yearStanding || '',
          major: formData.academicProfile?.major || '',
          gpa: formData.academicProfile?.gpa ? parseFloat(formData.academicProfile.gpa) : null,
          percentage: formData.academicProfile?.percentage ? parseFloat(formData.academicProfile.percentage) : null,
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
          status: 'draft',
        });
    }

    // Handle availability blocks
    if (formData.weeklyAvailability?.availability) {
      console.log('🔍 Save draft - processing weekly availability:', formData.weeklyAvailability.availability);
      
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
      
      console.log('🔍 Save draft - unavailable ranges selected by user:', unavailableRanges);
      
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
      
      console.log('🔍 Save draft - total possible time slots:', allTimeSlots.length);
      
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
      
      console.log('🔍 Save draft - available slots to store:', availableSlots.length);
      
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
      
      console.log('🔍 Save draft - grouped available ranges:', availableRanges);
      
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

      console.log('🔍 Save draft - total availability blocks to insert:', availabilityData.length);
      if (availabilityData.length > 0) {
        await db.insert(availabilityBlocks).values(availabilityData);
        console.log('🔍 Save draft - availability blocks inserted successfully');
      }
    } else {
      console.log('⚠️ No weekly availability data found in formData');
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Save draft failed:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
} 