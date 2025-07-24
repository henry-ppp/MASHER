import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { availabilityBlocks } from "@/db/schema/availability";
import { terms } from "@/db/schema/academic";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  try {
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

    // Check if application data already exists
    const existingAppData = await db.query.applicationData.findFirst({
      where: eq(applicationData.taApplicationId, taApplication.id)
    });

    if (existingAppData) {
      // Update existing application data
      await db
        .update(applicationData)
        .set({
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
          updatedAt: new Date(),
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
      console.log('🔍 Weekly availability data received:', formData.weeklyAvailability);
      
      // Delete existing availability blocks
      await db
        .delete(availabilityBlocks)
        .where(eq(availabilityBlocks.applicationId, taApplication.id));

      // Insert new availability blocks
      const availabilityData = [];
      
      // Handle the flat structure from WeeklyAvailabilityForm
      // Each slot has an ID like "monday-9-0" and contains the full slot data
      Object.entries(formData.weeklyAvailability.availability).forEach(([slotId, slot]: [string, any]) => {
        console.log('🔍 Processing slot:', slotId, slot);
        if (slot && slot.selected) {
          const [startTime, endTime] = slot.time.split(' - ');
          const dayMap: Record<string, number> = {
            'sunday': 0, 'monday': 1, 'tuesday': 2, 'wednesday': 3,
            'thursday': 4, 'friday': 5, 'saturday': 6
          };
          
          // Extract day from slotId (e.g., "monday-9-0" -> "monday")
          const dayName = slotId.split('-')[0].toLowerCase();
          
          const availabilityBlock = {
            applicationId: taApplication.id as string,
            dayOfWeek: dayMap[dayName] || 0,
            startTime: startTime,
            endTime: endTime,
          };
          
          console.log('🔍 Adding availability block:', availabilityBlock);
          availabilityData.push(availabilityBlock);
        }
      });

      console.log('🔍 Total availability blocks to insert:', availabilityData.length);
      if (availabilityData.length > 0) {
        await db.insert(availabilityBlocks).values(availabilityData);
        console.log('✅ Weekly availability blocks saved to database');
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