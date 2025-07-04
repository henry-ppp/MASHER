// app/ta-application/academic-profile/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import AcademicProfileForm from "@/components/ta-application-workflow/academic-profile/AcademicProfileForm";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import ApplicationTimeline from "@/components/ta-application-workflow/ApplicationTimeline";
import ValidationErrorDisplay from "@/components/ta-application-workflow/ValidationErrorDisplay";
import { useTAApplicationStore } from "@/lib/ta-workflow/useTAApplicationStore";
import { validateAcademicProfile } from "@/lib/ta-workflow/validation";
import { getDomainSelectionUrl } from "@/lib/utils";

export default function AcademicProfilePage() {
  const router = useRouter();
  const { formData, updateFormData } = useTAApplicationStore();
  const [localFormData, setLocalFormData] = useState(formData.academicProfile);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const searchParams = useSearchParams();
  const fromConfirmation = searchParams.get("fromConfirmation") === "true";

  useEffect(() => {
    setLocalFormData(formData.academicProfile);
  }, [formData.academicProfile]);

  const handleFormChange = (newData: any) => {
    setLocalFormData(newData);
    updateFormData({ academicProfile: newData });
    if (showErrors) {
      setShowErrors(false);
      setValidationErrors([]);
    }
  };

  const validateForm = () => {
    const validation = validateAcademicProfile(localFormData);
    setValidationErrors(validation.errors);
    setShowErrors(true);
    return validation.isValid;
  };

  const handleSaveDraft = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("taApplicationLastDraftPage", "/ta-application/academic-profile");
    }
    console.log("Saving draft:", localFormData);
    router.push("/ta-application");
  };

  const handleContinue = () => {
    if (validateForm()) {
      const domainPath = getDomainSelectionUrl(localFormData.major);
      router.push(domainPath);
    }
  };

  const handleBack = () => {
    router.push("/ta-application/basic-info");
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <ProfileButton />
      <NotificationsButton />
      <main className="flex-1 p-8">
        <ApplicationTimeline currentStep="Academic Profile" />
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-4 text-gray-800">Academic Profile</h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              Please provide your academic information and background. This helps us understand your educational qualifications.
            </p>
          </div>
          
          <ValidationErrorDisplay errors={validationErrors} isVisible={showErrors} />
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <AcademicProfileForm data={localFormData} onChange={handleFormChange} />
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
