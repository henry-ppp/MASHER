// app/ta-application/basic-info/page.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import BasicInfoForm from "@/components/ta-application-workflow/basic-info/BasicInfoForm";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import ApplicationTimeline from "@/components/ta-application-workflow/ApplicationTimeline";
import ValidationErrorDisplay from "@/components/ta-application-workflow/ValidationErrorDisplay";
import { useTAApplicationStore } from "@/lib/ta-workflow/useTAApplicationStore";
import { validateBasicInfo } from "@/lib/ta-workflow/validation";

export default function BasicInfoPage() {
  const router = useRouter();
  const { updateFormData } = useTAApplicationStore();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    studentNumber: "",
  });
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showErrors, setShowErrors] = useState(false);

  const handleFormChange = (newData: any) => {
    setFormData(newData);
    // Also update the global store
    updateFormData({ basicInfo: newData });
    
    // Clear validation errors when user starts typing
    if (showErrors) {
      setShowErrors(false);
      setValidationErrors([]);
    }
  };

  const validateForm = () => {
    const validation = validateBasicInfo(formData);
    setValidationErrors(validation.errors);
    setShowErrors(true);
    return validation.isValid;
  };

  const handleSaveDraft = () => {
    // TODO: Implement save draft functionality
    if (typeof window !== "undefined") {
      localStorage.setItem("taApplicationLastDraftPage", "/ta-application/basic-info");
    }
    console.log("Saving draft:", formData);
    // Redirect to main ta-application page after saving
    router.push("/ta-application");
  };

  const handleContinue = () => {
    if (validateForm()) {
      router.push("/ta-application/academic-profile");
    }
  };

  const handleBack = () => {
    router.push("/ta-application");
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <ProfileButton />
      <NotificationsButton />
      <main className="flex-1 p-8">
        <ApplicationTimeline currentStep="Basic Information" />
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-4 text-gray-800">Basic Information</h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              Please provide your personal details and contact information. This information will be used for your TA application.
            </p>
          </div>
          
          <ValidationErrorDisplay errors={validationErrors} isVisible={showErrors} />
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <BasicInfoForm data={formData} onChange={handleFormChange} />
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
              <button 
                onClick={handleContinue}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
