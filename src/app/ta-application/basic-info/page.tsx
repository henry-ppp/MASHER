// app/ta-application/basic-info/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Sidebar from "@/components/ui/updateSidebar";
import UpdateHeader from "@/components/ui/updateHeader";
import BasicInfoForm from "@/components/ta-application-workflow/basic-info/BasicInfoForm";
import { NotificationsButton } from "@/components/NotificationsButton";
import ApplicationTimeline from "@/components/ta-application-workflow/ApplicationTimeline";
import ValidationErrorDisplay from "@/components/ta-application-workflow/ValidationErrorDisplay";
import { useTAApplicationLocal } from "@/lib/ta-workflow/useTAApplicationLocal";
import { validateBasicInfo } from "@/lib/ta-workflow/validation";

// Simple validation function for localStorage data
const validateFormData = (data: any): boolean => {
  return (
    data &&
    typeof data === 'object' &&
    data.basicInfo &&
    data.academicProfile &&
    data.domainPreferences &&
    data.previousExperience &&
    data.weeklyAvailability &&
    data.applicationId
  );
};

export default function BasicInfoPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromConfirmation = searchParams.get("fromConfirmation") === "true";
  
  // Use our bulletproof localStorage hook
  const {
    formData,
    error: hookError,
    updateBasicInfo,
    saveDraft,
    loadApplication,
    verifyDatabaseConsistency,
    resetError,
    getCurrentStep
  } = useTAApplicationLocal();

  // Local state for validation and UI
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isLoadingUserInfo, setIsLoadingUserInfo] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingApplication, setIsLoadingApplication] = useState(true);

  // Load user info and roles
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setUserRoles(user.roles || []);
      setUserId(user.id || '');
      
      if (user.id) {
        loadUserProfile(user.id);
        
        // Check if we're continuing a draft application
        const taApplicationData = localStorage.getItem('taApplicationData');
        let applicationId: string | undefined;
        
        if (taApplicationData) {
          try {
            const parsedData = JSON.parse(taApplicationData);
            if (parsedData.applicationId && parsedData.status === 'draft' && validateFormData(parsedData)) {
              console.log('✅ Found valid existing application data with ID:', parsedData.applicationId);
              setIsLoadingApplication(false); // Set loading to false since we have valid data
              return; // Don't call loadApplication if we already have valid data
            } else if (parsedData.applicationId && parsedData.status === 'draft') {
              applicationId = parsedData.applicationId;
              console.log('Continuing draft application:', applicationId);
            }
          } catch (error) {
            console.error('Failed to parse taApplicationData:', error);
          }
        }
        
        setIsLoadingApplication(true);
        loadApplication(user.id, applicationId).then(() => {
          setIsLoadingApplication(false);
        }).catch(err => {
          console.log('No existing application found, starting fresh');
          setIsLoadingApplication(false);
        });
      }
    } catch (error) {
      console.error('Failed to load user data from localStorage:', error);
    }
  }, []);

  // Debug form data changes
  useEffect(() => {
    console.log('🔍 Form data changed:', formData);
    console.log('🔍 Basic info data:', formData.basicInfo);
  }, [formData]);

  // Load user profile for pre-population
  const loadUserProfile = async (userId: string) => {
    setIsLoadingUserInfo(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUserInfo(userData);
      }
    } catch (error) {
      console.error('Failed to load user profile:', error);
    } finally {
      setIsLoadingUserInfo(false);
    }
  };

  // Pre-populate form with user data when available
  useEffect(() => {
    if (userInfo && !isLoadingUserInfo) {
      // Try to extract student number from UBC email (format: studentnumber@ubc.ca)
      let extractedStudentNumber = "";
      if (userInfo.ubcEmail) {
        const emailParts = userInfo.ubcEmail.split('@');
        if (emailParts[0] && /^\d{8,10}$/.test(emailParts[0])) {
          extractedStudentNumber = emailParts[0];
        }
      }

      const updatedBasicInfo = {
        firstName: userInfo.legalFirst || formData.basicInfo.firstName,
        lastName: userInfo.legalLast || formData.basicInfo.lastName,
        email: userInfo.ubcEmail || formData.basicInfo.email,
        studentNumber: extractedStudentNumber || formData.basicInfo.studentNumber,
      };
      
      // Only update if there are actual changes to avoid infinite loops
      const hasChanges = Object.keys(updatedBasicInfo).some(
        key => updatedBasicInfo[key] !== formData.basicInfo[key]
      );
      
      if (hasChanges) {
        updateBasicInfo(updatedBasicInfo);
      }
    }
  }, [userInfo, isLoadingUserInfo, formData.basicInfo, updateBasicInfo]);

  // Determine color scheme based on user role
  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    headerGradient: "from-emerald-600 to-teal-600",
    buttonGradient: "from-emerald-500 to-teal-500",
    buttonHover: "hover:from-emerald-600 hover:to-teal-600",
    titleGradient: "from-emerald-600 to-teal-600"
  } : {
    headerGradient: "from-cyan-600 to-cyan-700",
    buttonGradient: "from-cyan-500 to-cyan-600",
    buttonHover: "hover:from-cyan-600 hover:to-cyan-700",
    titleGradient: "from-cyan-600 to-cyan-700"
  };

  const handleFormChange = async (newData: any) => {
    updateBasicInfo(newData);
    if (showErrors) {
      setShowErrors(false);
      setValidationErrors([]);
    }
    resetError();
    
    // Auto-save to database after a short delay
    if (userId) {
      setTimeout(async () => {
        try {
          const result = await saveDraft(userId);
          if (result.success) {
            console.log("✅ Auto-saved to database");
          } else {
            console.error("❌ Auto-save failed:", result.error);
          }
        } catch (error) {
          console.error("❌ Auto-save error:", error);
        }
      }, 1000); // 1 second delay to avoid too many API calls
    }
  };

  const validateForm = () => {
    const validation = validateBasicInfo(formData.basicInfo);
    setValidationErrors(validation.errors);
    setShowErrors(true);
    return validation.isValid;
  };

  const handleSaveDraft = async () => {
    if (!userId) {
      alert('Please log in to save your application');
      return;
    }

    setIsSaving(true);
    try {
      // Save last visited page for resuming later
      localStorage.setItem("taApplicationLastDraftPage", "/ta-application/basic-info");
      
      const result = await saveDraft(userId);
      if (result.success) {
        console.log("Draft saved successfully");
        // Navigate back to main page
        router.push("/ta-application");
      } else {
        alert(`Failed to save draft: ${result.error}`);
      }
    } catch (error) {
      console.error('Save draft error:', error);
      alert('Failed to save draft. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleContinue = async () => {
    if (validateForm()) {
      // Save data synchronously before navigating to prevent race conditions
      if (userId) {
        setIsSaving(true);
        try {
          // Force immediate localStorage save to prevent race conditions
          const dataToSave = JSON.stringify(formData);
          localStorage.setItem('taApplicationData', dataToSave);
          console.log("💾 Forced localStorage save before navigation");
          
          // Step 1: Save to database
          const saveResult = await saveDraft(userId);
          if (!saveResult.success) {
            console.error("❌ Failed to save before navigation:", saveResult.error);
            alert(`Failed to save your data: ${saveResult.error}. Please try again.`);
            return;
          }
          
          // Step 2: Verify database consistency
          console.log("🔍 Verifying database consistency...");
          const verifyResult = await verifyDatabaseConsistency(userId, formData);
          if (!verifyResult.success) {
            console.error("❌ Database verification failed:", verifyResult.error);
            alert(`Database verification failed: ${verifyResult.error}. Please try again.`);
            return;
          }
          
          if (!verifyResult.isConsistent) {
            console.error("❌ Database inconsistency detected");
            alert("Database inconsistency detected. Please try again or contact support.");
            return;
          }
          
          console.log("✅ Database consistency verified, proceeding to next page");
          router.push("/ta-application/academic-profile");
        } catch (error) {
          console.error("❌ Error in continue process:", error);
          alert('Failed to save your data. Please try again.');
        } finally {
          setIsSaving(false);
        }
      } else {
        // If no userId, just navigate (shouldn't happen in normal flow)
        router.push("/ta-application/academic-profile");
      }
    }
  };

  const handleBack = () => {
    router.push("/ta-application");
  };

  const handleReturnToConfirmation = async () => {
    if (userId) {
      setIsSaving(true);
      try {
        // Force immediate localStorage save to prevent race conditions
        const dataToSave = JSON.stringify(formData);
        localStorage.setItem('taApplicationData', dataToSave);
        console.log("💾 Forced localStorage save before returning to confirmation");
        
        // Step 1: Save to database
        const saveResult = await saveDraft(userId);
        if (!saveResult.success) {
          console.error("❌ Failed to save before returning to confirmation:", saveResult.error);
          alert(`Failed to save your data: ${saveResult.error}. Please try again.`);
          return;
        }
        
        // Step 2: Verify database consistency
        console.log("🔍 Verifying database consistency before returning to confirmation...");
        const verifyResult = await verifyDatabaseConsistency(userId, formData);
        if (!verifyResult.success) {
          console.error("❌ Database verification failed:", verifyResult.error);
          alert(`Database verification failed: ${verifyResult.error}. Please try again.`);
          return;
        }
        
        if (!verifyResult.isConsistent) {
          console.error("❌ Database inconsistency detected");
          alert("Database inconsistency detected. Please try again or contact support.");
          return;
        }
        
        console.log("✅ Database consistency verified, returning to confirmation");
        router.push("/ta-application/confirmation?fromSection=basic-info");
      } catch (error) {
        console.error("❌ Error in return to confirmation process:", error);
        alert('Failed to save your data. Please try again.');
      } finally {
        setIsSaving(false);
      }
    } else {
      // If no userId, just navigate (shouldn't happen in normal flow)
      router.push("/ta-application/confirmation?fromSection=basic-info");
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <UpdateHeader 
          heading="TA Application - Basic Information"
          subheading="Step 1: Personal Details"
        />
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            <ApplicationTimeline currentStep="Basic Information" />
            <div className="max-w-4xl mx-auto">
              
              {/* Show hook errors */}
              {hookError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-red-700 text-sm">⚠️ {hookError}</p>
                  <button 
                    onClick={resetError}
                    className="mt-2 text-red-600 hover:text-red-800 text-sm underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}
              
              {isLoadingApplication ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                    <span className="ml-3 text-gray-600">Loading application data...</span>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                  <BasicInfoForm 
                    data={formData.basicInfo} 
                    onChange={handleFormChange}
                  />
                </div>
              )}

              <div className="mt-8 mb-8">
                <p className="text-gray-600 text-lg leading-relaxed">
                  Please provide your personal details and contact information. This information will be used for your TA application.
                </p>
              </div>

              <ValidationErrorDisplay errors={validationErrors} isVisible={showErrors} />

              <div className="mt-8 flex justify-between items-center">
                <button 
                  onClick={handleBack}
                  className="px-6 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                  disabled={isSaving || isLoadingApplication}
                >
                  Back
                </button>
                <div className="flex space-x-4">
                  <button 
                    onClick={handleSaveDraft}
                    className="px-6 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
                    disabled={isSaving || !userId || isLoadingApplication}
                  >
                    {isSaving ? 'Saving...' : 'Save Draft'}
                  </button>
                  {fromConfirmation ? (
                    <button
                      onClick={handleReturnToConfirmation}
                      className={`px-6 py-2 bg-gradient-to-r ${colorScheme.buttonGradient} text-white rounded-md ${colorScheme.buttonHover} transition-all duration-200 shadow-md disabled:opacity-50`}
                      disabled={isSaving}
                    >
                      Return to Confirmation
                    </button>
                  ) : (
                    <button 
                      onClick={handleContinue}
                      className={`px-6 py-2 bg-gradient-to-r ${colorScheme.buttonGradient} text-white rounded-md ${colorScheme.buttonHover} transition-all duration-200 shadow-md disabled:opacity-50`}
                      disabled={isSaving || isLoadingApplication}
                    >
                      Continue
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
