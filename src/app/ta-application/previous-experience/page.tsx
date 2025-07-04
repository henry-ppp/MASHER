"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import PreviousExperienceForm from "@/components/ta-application-workflow/previous-experience/PreviousExperienceForm";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import ApplicationTimeline from "@/components/ta-application-workflow/ApplicationTimeline";
import ValidationErrorDisplay from "@/components/ta-application-workflow/ValidationErrorDisplay";
import { useTAApplicationStore } from "@/lib/ta-workflow/useTAApplicationStore";
import { validatePreviousExperience } from "@/lib/ta-workflow/validation";
import { getDomainSelectionUrl } from "@/lib/utils";

export default function PreviousExperiencePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { formData: storeFormData, updateFormData } = useTAApplicationStore();
  const [localFormData, setLocalFormData] = useState(storeFormData.previousExperience);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const fromConfirmation = searchParams.get("fromConfirmation") === "true";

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

  const handleBack = () => {
    const major = storeFormData.academicProfile?.major;
    const domainPath = getDomainSelectionUrl(major || "");
    router.push(domainPath);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <ProfileButton />
      <NotificationsButton />
      <main className="flex-1 p-8">
        <ApplicationTimeline currentStep="Previous Experience" />
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-4 text-gray-800">Previous Experience</h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              Please provide details about your previous teaching experience, skills, and qualifications. This helps us assess your suitability for TA positions.
            </p>
          </div>
          
          <ValidationErrorDisplay errors={validationErrors} isVisible={showErrors} />
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <PreviousExperienceForm data={localFormData} onChange={handleFormChange} />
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
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Return to Confirmation
                </button>
              ) : (
                <button 
                  onClick={handleContinue}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Continue
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
