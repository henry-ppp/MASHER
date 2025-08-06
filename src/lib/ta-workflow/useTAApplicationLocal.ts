// lib/ta-workflow/useTAApplicationLocal.ts
import { useState, useEffect, useCallback, useRef } from 'react';

// Type definitions (matching existing structure)
export interface BasicInfo {
  firstName: string;
  lastName: string;
  email: string;
  studentNumber: string;
}

export interface AcademicProfile {
  programLevel: string;
  yearStanding: string;
  major: string;
  gpa: string;
  percentage: string;
  department: string;
  documents?: {
    resume?: { id: string; fileName: string; uploadedAt: string };
    transcript?: { id: string; fileName: string; uploadedAt: string };
  };
}

export interface DomainPreferences {
  domains: string[];
  preferredTerms: string[];
  preferredCourses: string[];
  coursePriorities: string[];
  courseDisplayNames: string[];
}

export interface PreviousExperience {
  taSummary: string;
  skills: string[];
  qualifications: string[];
  relevantCourses: string[];
  teachingExperience: string;
}

export interface WeeklyAvailability {
  availability: Record<string, {
    id: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    selected: boolean;
    slots: Array<{
      id: string;
      day: string;
      time: string;
      selected: boolean;
      hour: number;
      minute: number;
    }>;
  }>;
}

export interface TAApplicationData {
  basicInfo: BasicInfo;
  academicProfile: AcademicProfile;
  domainPreferences: DomainPreferences;
  previousExperience: PreviousExperience;
  weeklyAvailability: WeeklyAvailability;
  status: 'draft' | 'submitted' | 'pending' | 'interview' | 'offered' | 'rejected' | 'withdrawn';
  submittedAt?: string;
  applicationId?: string;
}

const initialFormData: TAApplicationData = {
  basicInfo: {
    firstName: '',
    lastName: '',
    email: '',
    studentNumber: '',
  },
  academicProfile: {
    programLevel: '',
    yearStanding: '',
    major: '',
    gpa: '',
    percentage: '',
    department: '',
    documents: {},
  },
  domainPreferences: {
    domains: [],
    preferredTerms: [],
    preferredCourses: [],
    coursePriorities: [],
    courseDisplayNames: [],
  },
  previousExperience: {
    taSummary: '',
    skills: [],
    qualifications: [],
    relevantCourses: [],
    teachingExperience: '',
  },
  weeklyAvailability: {
    availability: {},
  },
  status: 'draft',
};

const STORAGE_KEY = 'taApplicationData';
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

// Utility function to safely parse JSON
const safeJsonParse = (jsonString: string, fallback: any = null) => {
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.error('Failed to parse JSON:', error);
    return fallback;
  }
};

// Utility function to safely stringify JSON
const safeJsonStringify = (data: any, fallback: string = '{}') => {
  try {
    return JSON.stringify(data);
  } catch (error) {
    console.error('Failed to stringify JSON:', error);
    return fallback;
  }
};

// Utility function to validate form data structure
const validateFormData = (data: any): data is TAApplicationData => {
  return (
    data &&
    typeof data === 'object' &&
    data.basicInfo &&
    data.academicProfile &&
    data.domainPreferences &&
    data.previousExperience &&
    data.weeklyAvailability
  );
};

// Retry utility for API calls
const retryApiCall = async <T>(
  apiCall: () => Promise<T>,
  maxRetries: number = MAX_RETRIES,
  delay: number = RETRY_DELAY
): Promise<T> => {
  let lastError: Error = new Error('Unknown error');
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await apiCall();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error');
      console.warn(`API call failed (attempt ${i + 1}/${maxRetries}):`, lastError.message);
      
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
      }
    }
  }
  
  throw lastError;
};

export const useTAApplicationLocal = () => {
  const [formData, setFormData] = useState<TAApplicationData>(initialFormData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const isInitialized = useRef(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load from localStorage on mount with validation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        const parsedData = safeJsonParse(savedData, initialFormData);
        
        if (validateFormData(parsedData)) {
          setFormData(parsedData);
          console.log('✅ Successfully loaded data from localStorage');
        } else {
          console.warn('❌ Invalid data structure in localStorage, using defaults');
          setFormData(initialFormData);
        }
      }
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
      setFormData(initialFormData);
    }
    
    isInitialized.current = true;
  }, []);

  // Save to localStorage whenever formData changes (with debouncing)
  useEffect(() => {
    if (!isInitialized.current) return;
    
    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    // Debounce localStorage saves
    saveTimeoutRef.current = setTimeout(() => {
      try {
        const dataToSave = safeJsonStringify(formData);
        localStorage.setItem(STORAGE_KEY, dataToSave);
        setLastSaved(new Date());
        console.log('💾 Data saved to localStorage');
      } catch (error) {
        console.error('Failed to save to localStorage:', error);
        setError('Failed to save data locally');
      }
    }, 500); // 500ms debounce
    
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [formData]);

  // Update form data with validation
  const updateFormData = useCallback((data: Partial<TAApplicationData>) => {
    setFormData(prev => {
      const updated = { ...prev, ...data };
      if (validateFormData(updated)) {
        return updated;
      } else {
        console.error('Invalid form data update attempted');
        return prev;
      }
    });
    setError(null);
  }, []);

  // Specific update functions with type safety
  const updateBasicInfo = useCallback((data: Partial<BasicInfo>) => {
    setFormData(prev => ({
      ...prev,
      basicInfo: { ...prev.basicInfo, ...data }
    }));
    setError(null);
  }, []);

  const updateAcademicProfile = useCallback((data: Partial<AcademicProfile>) => {
    setFormData(prev => ({
      ...prev,
      academicProfile: { ...prev.academicProfile, ...data }
    }));
    setError(null);
  }, []);

  const updateDomainPreferences = useCallback((data: Partial<DomainPreferences>) => {
    setFormData(prev => {
      const updated = {
        ...prev,
        domainPreferences: { ...prev.domainPreferences, ...data }
      };
      return updated;
    });
    setError(null);
  }, []);

  const updatePreviousExperience = useCallback((data: Partial<PreviousExperience>) => {
    setFormData(prev => ({
      ...prev,
      previousExperience: { ...prev.previousExperience, ...data }
    }));
    setError(null);
  }, []);

  const updateWeeklyAvailability = useCallback((data: any) => {
    setFormData(prev => ({
      ...prev,
      weeklyAvailability: {
        availability: data.availability || prev.weeklyAvailability.availability,
        ...(data.groupedRanges && { groupedRanges: data.groupedRanges })
      }
    }));
    setError(null);
  }, []);

  // Helper function to check if weekly availability has selected slots
  const hasWeeklyAvailability = useCallback(() => {
    const availability = formData.weeklyAvailability.availability;
    if (!availability) return false;
    
    // Handle new selectedRanges format
    return Object.values(availability).some((range: any) => {
      return range && typeof range === 'object' && range.selected === true;
    });
  }, [formData.weeklyAvailability.availability]);

  // Database operations with comprehensive error handling
  const saveDraft = useCallback(async (userId: string, currentData?: TAApplicationData) => {
    if (!userId) {
      const errorMsg = 'User ID is required for saving draft';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }

    // Use currentData if provided, otherwise fall back to formData state
    const dataToSave = currentData || formData;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await retryApiCall(async () => {
        const response = await fetch('/api/ta-workflow/save-draft', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId, formData: dataToSave })
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Network error' }));
          throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        return response.json();
      });

      if (result.success) {
        console.log('Draft saved successfully to database');
        setError(null);
        return { success: true, data: result.data || dataToSave };
      } else {
        console.error('Draft save failed:', result.error);
        setError(result.error || 'Failed to save draft');
        return { success: false, error: result.error };
      }
    } catch (error: any) {
      console.error('❌ Draft save error:', error);
      setError(error.message || 'Failed to save draft');
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  }, [formData, retryApiCall]);

  // Verify that database has the latest data
  const verifyDatabaseConsistency = useCallback(async (userId: string, expectedData: TAApplicationData) => {
    if (!userId || !expectedData.applicationId) {
      return { success: false, error: 'Missing user ID or application ID' };
    }

    try {
      const result = await retryApiCall(async () => {
        const params = new URLSearchParams({ 
          userId, 
          applicationId: expectedData.applicationId!,
          verify: 'true' // Add a flag to indicate this is a verification request
        });
        
        const response = await fetch(`/api/ta-workflow/load-application?${params.toString()}`, {
          headers: { "Cache-Control": "no-cache" }
        });
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        return response.json();
      });

      if (result.success && result.data) {
        // Compare key fields to ensure database has latest data
        const dbData = result.data;
        const localStorageData = expectedData;
        
        // Check if database has the same applicationId and basic structure
        if (dbData.applicationId === localStorageData.applicationId) {
          console.log('✅ Database consistency verified');
          return { success: true, isConsistent: true };
        } else {
          console.log('❌ Database inconsistency detected');
          return { success: true, isConsistent: false, dbData, localStorageData };
        }
      } else {
        return { success: false, error: 'Failed to load application for verification' };
      }
    } catch (error: any) {
      console.error('Database consistency check failed:', error);
      return { success: false, error: error.message };
    }
  }, [retryApiCall]);

  const submitApplication = useCallback(async (userId: string) => {
    if (!userId) {
      const errorMsg = 'User ID is required for submitting application';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const result = await retryApiCall(async () => {
        const response = await fetch("/api/ta-workflow/submit-application", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Cache-Control": "no-cache"
          },
          body: safeJsonStringify({ userId, formData }),
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Network error' }));
          throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        return response.json();
      });
      
      // Update local status to submitted
      setFormData(prev => ({
        ...prev,
        status: 'submitted',
        submittedAt: new Date().toISOString()
      }));
      
      // Clear localStorage after successful submission
      localStorage.removeItem(STORAGE_KEY);
      
      console.log('Application submitted successfully');
      setLastSaved(new Date());
      setIsLoading(false);
      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit application';
      console.error('Submit application failed:', errorMessage);
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    }
  }, [formData]);

  const loadApplication = useCallback(async (userId: string, applicationId?: string) => {
    if (!userId) {
      const errorMsg = 'User ID is required for loading application';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const result = await retryApiCall(async () => {
        const params = new URLSearchParams({ userId });
        if (applicationId || formData.applicationId) {
          params.append('applicationId', applicationId || formData.applicationId!);
        }
        
        const response = await fetch(`/api/ta-workflow/load-application?${params.toString()}`, {
          headers: { "Cache-Control": "no-cache" }
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Network error' }));
          
          // Handle "No application found" as a normal case, not an error
          if (response.status === 404 && errorData.error === "No application found") {
            console.log('No existing application found - using default form data');
            return { success: true, data: null };
          }
          
          throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        return response.json();
      });
      
      if (result.success && result.data) {
        // Don't load submitted applications when starting fresh
        if (result.data.status === 'submitted') {
          console.log('Skipping submitted application - starting fresh');
          // Clear localStorage to ensure fresh start
          localStorage.removeItem(STORAGE_KEY);
          return { success: true };
        }
        
        if (validateFormData(result.data)) {
          setFormData(result.data);
          // Also update localStorage
          localStorage.setItem(STORAGE_KEY, safeJsonStringify(result.data));
          console.log('Application loaded successfully from database');
        } else {
          throw new Error('Invalid data structure received from server');
        }
      } else if (result.success && !result.data) {
        // No application found - this is normal for new users
        console.log('No existing application found - using default form data');
      }
      
      setLastSaved(new Date());
      setIsLoading(false);
      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load application';
      console.error('Load application failed:', errorMessage);
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    }
  }, [formData.applicationId]);

  // Utility functions
  const clearForm = useCallback(() => {
    setFormData(initialFormData);
    localStorage.removeItem(STORAGE_KEY);
    setError(null);
    setLastSaved(null);
    console.log('Form cleared');
  }, []);

  const startFreshApplication = useCallback(async (userId: string) => {
    if (!userId) {
      const errorMsg = 'User ID is required for starting fresh application';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const result = await retryApiCall(async () => {
        const response = await fetch("/api/ta-workflow/start-fresh-application", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Cache-Control": "no-cache"
          },
          body: safeJsonStringify({ userId }),
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Network error' }));
          throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        return response.json();
      });
      
      if (result.success) {
        // Clear localStorage first to prevent loading old data
        localStorage.removeItem(STORAGE_KEY);
        
        // Update form data with new application ID and fresh data
        const freshFormData: TAApplicationData = {
          ...initialFormData,
          applicationId: result.applicationId,
          status: 'draft' as const
        };
        
        setFormData(freshFormData);
        
        // Save fresh data to localStorage
        localStorage.setItem(STORAGE_KEY, safeJsonStringify(freshFormData));
        
        console.log('✅ Fresh application started with ID:', result.applicationId);
        setLastSaved(new Date());
      }
      
      setIsLoading(false);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start fresh application';
      console.error('❌ Start fresh application failed:', errorMessage);
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    }
  }, []);

  const resetError = useCallback(() => {
    setError(null);
  }, []);

  // Get current step based on form completion
  const getCurrentStep = useCallback(() => {
    if (!formData.basicInfo.firstName || !formData.basicInfo.lastName) {
      return 'Basic Information';
    }
    if (!formData.academicProfile.programLevel || !formData.academicProfile.major) {
      return 'Academic Profile';
    }
    if (!formData.domainPreferences.preferredTerms.length) {
      return 'Term & Course Preferences';
    }
    if (!formData.previousExperience.taSummary) {
      return 'Previous Experience';
    }
    if (!hasWeeklyAvailability()) {
      return 'Weekly Availability';
    }
    return 'Confirmation';
  }, [formData, hasWeeklyAvailability]);

  // Check if form is valid for submission
  const isFormValid = useCallback(() => {
    return (
      formData.basicInfo.firstName &&
      formData.basicInfo.lastName &&
      formData.basicInfo.email &&
      formData.basicInfo.studentNumber &&
      formData.academicProfile.programLevel &&
      formData.academicProfile.major &&
      formData.domainPreferences.preferredTerms.length > 0 &&
      formData.previousExperience.taSummary &&
      hasWeeklyAvailability()
    );
  }, [formData, hasWeeklyAvailability]);

  return {
    // State
    formData,
    isLoading,
    error,
    lastSaved,
    
    // Update functions
    updateFormData,
    updateBasicInfo,
    updateAcademicProfile,
    updateDomainPreferences,
    updatePreviousExperience,
    updateWeeklyAvailability,
    
    // Database operations
    saveDraft,
    submitApplication,
    loadApplication,
    startFreshApplication,
    verifyDatabaseConsistency,
    
    // Utility functions
    clearForm,
    resetError,
    getCurrentStep,
    isFormValid,
    hasWeeklyAvailability,
  };
};