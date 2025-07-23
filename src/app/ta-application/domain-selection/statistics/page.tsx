"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Sidebar from "@/components/ui/sidebar";
import ApplicationPreferencesForm from "@/components/ta-application-workflow/applications-preferences/ApplicationPreferencesForm";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import ApplicationTimeline from "@/components/ta-application-workflow/ApplicationTimeline";
import ValidationErrorDisplay from "@/components/ta-application-workflow/ValidationErrorDisplay";
import { useTAApplicationStore } from "@/lib/ta-workflow/useTAApplicationStore";
import { validateDomainPreferences } from "@/lib/ta-workflow/validation";

const STATISTICS_DOMAINS = [
  "Descriptive Statistics",
  "Inferential Statistics",
  "Regression Analysis",
  "Probability Theory",
  "Bayesian Statistics",
  "Statistical Computing",
  "Experimental Design",
  "Multivariate Statistics"
];

export default function StatisticsDomainSelectionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromConfirmation = searchParams.get("fromConfirmation") === "true";
  const { formData, updateFormData } = useTAApplicationStore();
  const [localFormData, setLocalFormData] = useState(formData.domainPreferences);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    setLocalFormData(formData.domainPreferences);
  }, [formData.domainPreferences]);

  const handleFormChange = (newData: any) => {
    setLocalFormData(newData);
    updateFormData({ domainPreferences: newData });
    if (showErrors) {
      setShowErrors(false);
      setValidationErrors([]);
    }
  };

  const validateForm = () => {
    const validation = validateDomainPreferences(localFormData);
    setValidationErrors(validation.errors);
    setShowErrors(true);
    return validation.isValid;
  };

  const handleBack = () => {
    router.push("/ta-application/academic-profile");
  };

  const handleContinue = () => {
    if (validateForm()) {
      router.push("/ta-application/previous-experience");
    }
  };

  const handleSaveDraft = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("taApplicationLastDraftPage", "/ta-application/domain-selection/statistics");
    }
    console.log("Saving draft:", localFormData);
    router.push("/ta-application");
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
              TA Application - Term & Course Preferences
            </h1>
            <p className="text-gray-600">Step 3: Statistics Preferences</p>
          </div>
          <div className="flex items-center space-x-4">
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            <ApplicationTimeline currentStep="Term & Course Preferences" />
            <div className="max-w-4xl mx-auto">
              <div className="mb-8">
                <h2 className="text-3xl font-bold mb-4 text-gray-800">Statistics Domain Preferences</h2>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Please select your preferred domains in Statistics for TA positions. This information will help us match you with suitable teaching assistant opportunities.
                </p>
              </div>
              
              <ValidationErrorDisplay errors={validationErrors} isVisible={showErrors} />
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                <ApplicationPreferencesForm 
                  domains={STATISTICS_DOMAINS}
                  data={localFormData}
                  onChange={handleFormChange}
                />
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
                      className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-md hover:from-cyan-600 hover:to-blue-600 transition-all duration-200 shadow-md"
                    >
                      Return to Confirmation
                    </button>
                  ) : (
                    <button 
                      onClick={handleContinue}
                      className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-md hover:from-cyan-600 hover:to-blue-600 transition-all duration-200 shadow-md"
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