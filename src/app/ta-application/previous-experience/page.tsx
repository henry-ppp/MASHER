"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Sidebar from "@/components/ui/sidebar";
import PreviousExperienceForm from "@/components/ta-application-workflow/previous-experience/PreviousExperienceForm";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import ApplicationTimeline from "@/components/ta-application-workflow/ApplicationTimeline";
import ValidationErrorDisplay from "@/components/ta-application-workflow/ValidationErrorDisplay";
import { useTAApplicationStore } from "@/lib/ta-workflow/useTAApplicationStore";
import { validatePreviousExperience } from "@/lib/ta-workflow/validation";


export default function PreviousExperiencePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { formData: storeFormData, updateFormData } = useTAApplicationStore();
  const [localFormData, setLocalFormData] = useState(storeFormData.previousExperience);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const fromConfirmation = searchParams.get("fromConfirmation") === "true";

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);

  useEffect(() => {
    setLocalFormData(storeFormData.previousExperience);
  }, [storeFormData.previousExperience]);

  const handleFormChange = (newData: any) => {
    setLocalFormData(newData);
    updateFormData({ previousExperience: newData });
    if (showErrors) {
      setShowErrors(false);
      setValidationErrors([]);
    }
  };

  const validateForm = () => {
    const validation = validatePreviousExperience(localFormData);
    setValidationErrors(validation.errors);
    setShowErrors(true);
    return validation.isValid;
  };

  const handleSaveDraft = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("taApplicationLastDraftPage", "/ta-application/previous-experience");
    }
    console.log("Saving draft:", localFormData);
    router.push("/ta-application");
  };

  const handleContinue = () => {
    if (validateForm()) {
      router.push("/ta-application/weekly-availability");
    }
  };

  // Determine color scheme based on user role
  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    headerGradient: "from-emerald-600 to-teal-600",
    buttonGradient: "from-emerald-500 to-teal-500",
    buttonHover: "hover:from-emerald-600 hover:to-teal-600"
  } : {
    headerGradient: "from-cyan-600 to-cyan-700",
    buttonGradient: "from-cyan-500 to-cyan-600",
    buttonHover: "hover:from-cyan-600 hover:to-cyan-700"
  };

  const handleBack = () => {
    router.push("/ta-application/domain-selection");
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <div>
            <h1 className={`text-2xl font-bold bg-gradient-to-r ${colorScheme.headerGradient} bg-clip-text text-transparent`}>
              TA Application - Previous Experience
            </h1>
            <p className="text-gray-600">Step 4: Teaching Experience</p>
          </div>
          <div className="flex items-center space-x-4">
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            <ApplicationTimeline currentStep="Previous Experience" />
            <div className="max-w-4xl mx-auto">
              <ValidationErrorDisplay errors={validationErrors} isVisible={showErrors} />
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                <PreviousExperienceForm data={localFormData} onChange={handleFormChange} />
              </div>
              
              <div className="mt-6">
                <p className="text-gray-600 text-sm">
                  Please provide details about your previous teaching experience, skills, and qualifications. This helps us assess your suitability for TA positions.
                </p>
              </div>
              
              <div className="mt-8 flex justify-between items-center">
                <button 
                  onClick={handleBack}
                  className="px-6 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <div className="flex space-x-4">
                  <button 
                    onClick={handleSaveDraft}
                    className="px-6 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Save Draft
                  </button>
                  {fromConfirmation ? (
                    <button
                      onClick={() => router.push("/ta-application/confirmation")}
                      className={`px-6 py-2 bg-gradient-to-r ${colorScheme.buttonGradient} text-white rounded-md ${colorScheme.buttonHover} transition-all duration-200 shadow-md`}
                    >
                      Return to Confirmation
                    </button>
                  ) : (
                    <button 
                      onClick={handleContinue}
                      className={`px-6 py-2 bg-gradient-to-r ${colorScheme.buttonGradient} text-white rounded-md ${colorScheme.buttonHover} transition-all duration-200 shadow-md`}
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
