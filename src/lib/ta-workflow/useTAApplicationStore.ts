// stores/useTAApplicationStore.ts
import { create } from "zustand";
import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { users } from "@/db/schema/users";
import { eq } from "drizzle-orm";

// Type definitions for TA application data
export interface BasicInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  studentNumber: string;
}

export interface AcademicProfile {
  programLevel: string;
  yearStanding: string;
  major: string;
  gpa: string;
}

export interface DomainPreferences {
  domains: string[];
  applicationType: string;
  preferredTerms: string[];
}

export interface PreviousExperience {
  taSummary: string;
  skills: string[];
  qualifications: string[];
  relevantCourses: string[];
}

export interface WeeklyAvailability {
  availability: Record<string, {
    id: string;
    day: string;
    time: string;
    selected: boolean;
  }>;
}

export interface TAApplicationData {
  basicInfo: BasicInfo;
  academicProfile: AcademicProfile;
  domainPreferences: DomainPreferences;
  previousExperience: PreviousExperience;
  weeklyAvailability: WeeklyAvailability;
  status: 'draft' | 'submitted' | 'pending' | 'interview' | 'offered' | 'rejected' | 'withdrawn';
  submittedAt?: Date;
  applicationId?: string;
}

interface TAApplicationStore {
  formData: TAApplicationData;
  isLoading: boolean;
  error: string | null;
  
  // Form data management
  updateFormData: (data: Partial<TAApplicationData>) => void;
  updateBasicInfo: (data: Partial<BasicInfo>) => void;
  updateAcademicProfile: (data: Partial<AcademicProfile>) => void;
  updateDomainPreferences: (data: Partial<DomainPreferences>) => void;
  updatePreviousExperience: (data: Partial<PreviousExperience>) => void;
  updateWeeklyAvailability: (data: Partial<WeeklyAvailability>) => void;
  
  // Database operations
  saveDraft: (userId: string) => Promise<{ success: boolean; error?: string }>;
  submitApplication: (userId: string) => Promise<{ success: boolean; error?: string; applicationId?: string }>;
  loadApplication: (userId: string) => Promise<{ success: boolean; error?: string }>;
  
  // Utility methods
  clearForm: () => void;
  resetError: () => void;
}

const initialFormData: TAApplicationData = {
  basicInfo: {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    studentNumber: '',
  },
  academicProfile: {
    programLevel: '',
    yearStanding: '',
    major: '',
    gpa: '',
  },
  domainPreferences: {
    domains: [],
    applicationType: '',
    preferredTerms: [],
  },
  previousExperience: {
    taSummary: '',
    skills: [],
    qualifications: [],
    relevantCourses: [],
  },
  weeklyAvailability: {
    availability: {},
  },
  status: 'draft',
};

export const useTAApplicationStore = create<TAApplicationStore>((set, get) => ({
  formData: initialFormData,
  isLoading: false,
  error: null,

  // Form data management
  updateFormData: (data) => set((state) => ({
    formData: { ...state.formData, ...data }
  })),

  updateBasicInfo: (data) => set((state) => ({
    formData: {
      ...state.formData,
      basicInfo: { ...state.formData.basicInfo, ...data }
    }
  })),

  updateAcademicProfile: (data) => set((state) => ({
    formData: {
      ...state.formData,
      academicProfile: { ...state.formData.academicProfile, ...data }
    }
  })),

  updateDomainPreferences: (data) => set((state) => ({
    formData: {
      ...state.formData,
      domainPreferences: { ...state.formData.domainPreferences, ...data }
    }
  })),

  updatePreviousExperience: (data) => set((state) => ({
    formData: {
      ...state.formData,
      previousExperience: { ...state.formData.previousExperience, ...data }
    }
  })),

  updateWeeklyAvailability: (data) => set((state) => ({
    formData: {
      ...state.formData,
      weeklyAvailability: { ...state.formData.weeklyAvailability, ...data }
    }
  })),

  // Database operations following auth patterns
  saveDraft: async (userId: string) => {
    try {
      set({ isLoading: true, error: null });
      
      const { formData } = get();
      
      // Check if application already exists
      const existingApplication = await db.query.taApplications.findFirst({
        where: eq(taApplications.applicantId, userId)
      });

      if (existingApplication) {
        // Update existing application
        await db
          .update(taApplications)
          .set({
            coverLetter: JSON.stringify(formData), // Store form data as JSON in coverLetter field
            status: 'pending',
            appliedAt: new Date(),
          })
          .where(eq(taApplications.applicantId, userId));
      } else {
        // Create new application
        const [application] = await db
          .insert(taApplications)
          .values({
            applicantId: userId,
            coverLetter: JSON.stringify(formData), // Store form data as JSON in coverLetter field
            status: 'pending',
            appliedAt: new Date(),
          })
          .returning();

        set((state) => ({
          formData: { ...state.formData, applicationId: application.id }
        }));
      }

      set({ isLoading: false });
      return { success: true };
    } catch (error) {
      console.error("Save draft failed:", error);
      set({ isLoading: false, error: "Failed to save draft" });
      return { success: false, error: "Failed to save draft" };
    }
  },

  submitApplication: async (userId: string) => {
    try {
      set({ isLoading: true, error: null });
      
      const { formData } = get();
      
      // Validate required fields
      if (!formData.basicInfo.firstName || !formData.basicInfo.lastName || !formData.basicInfo.email) {
        set({ isLoading: false, error: "Please complete all required fields" });
        return { success: false, error: "Please complete all required fields" };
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
            coverLetter: JSON.stringify(formData),
            status: 'submitted',
            appliedAt: new Date(),
          })
          .where(eq(taApplications.applicantId, userId));
      } else {
        // Create new application
        const [application] = await db
          .insert(taApplications)
          .values({
            applicantId: userId,
            coverLetter: JSON.stringify(formData),
            status: 'submitted',
            appliedAt: new Date(),
          })
          .returning();

        set((state) => ({
          formData: { 
            ...state.formData, 
            applicationId: application.id,
            status: 'submitted',
            submittedAt: new Date()
          }
        }));
      }

      set({ isLoading: false });
      return { success: true, applicationId: existingApplication?.id || get().formData.applicationId };
    } catch (error) {
      console.error("Submit application failed:", error);
      set({ isLoading: false, error: "Failed to submit application" });
      return { success: false, error: "Failed to submit application" };
    }
  },

  loadApplication: async (userId: string) => {
    try {
      set({ isLoading: true, error: null });
      
      const application = await db.query.taApplications.findFirst({
        where: eq(taApplications.applicantId, userId)
      });

      if (application && application.coverLetter) {
        const formData = JSON.parse(application.coverLetter);
        set({
          formData: {
            ...formData,
            applicationId: application.id,
            status: application.status,
            submittedAt: application.appliedAt
          },
          isLoading: false
        });
        return { success: true };
      } else {
        set({ isLoading: false });
        return { success: true }; // No existing application, use default form data
      }
    } catch (error) {
      console.error("Load application failed:", error);
      set({ isLoading: false, error: "Failed to load application" });
      return { success: false, error: "Failed to load application" };
    }
  },

  // Utility methods
  clearForm: () => set({
    formData: initialFormData,
    error: null
  }),

  resetError: () => set({ error: null }),
}));
