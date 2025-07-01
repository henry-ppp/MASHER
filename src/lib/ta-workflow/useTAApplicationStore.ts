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
  submitApplication: (userId: string) => Promise<{ success: boolean; error?: string }>;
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
    set({ isLoading: true, error: null });
    const { formData } = get();
    try {
      const res = await fetch("/api/ta-workflow/save-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, formData }),
      });
      const data = await res.json();
      set({ isLoading: false, error: data.error || null });
      return { success: data.success, error: data.error };
    } catch (error) {
      set({ isLoading: false, error: "Failed to save draft" });
      return { success: false, error: "Failed to save draft" };
    }
  },

  submitApplication: async (userId: string) => {
    set({ isLoading: true, error: null });
    const { formData } = get();
    try {
      const res = await fetch("/api/ta-workflow/submit-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, formData }),
      });
      const data = await res.json();
      set({ isLoading: false, error: data.error || null });
      if (data.success) {
        set((state) => ({
          formData: { ...state.formData, status: 'submitted' }
        }));
      }
      return { success: data.success, error: data.error };
    } catch (error) {
      set({ isLoading: false, error: "Failed to submit application" });
      return { success: false, error: "Failed to submit application" };
    }
  },

  loadApplication: async (userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch("/api/ta-workflow/load-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (data.success && data.formData) {
        set({
          formData: {
            ...data.formData,
            applicationId: data.applicationId,
            status: data.status,
            submittedAt: data.submittedAt,
          },
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
      return { success: data.success, error: data.error };
    } catch (error) {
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
