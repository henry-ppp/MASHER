"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Sidebar from "@/components/ui/sidebar";
import WeeklyAvailabilityForm from "../../../components/ta-application-workflow/weekly-availabilty-form/WeeklyAvailabilityForm";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import ApplicationTimeline from "@/components/ta-application-workflow/ApplicationTimeline";
import ValidationErrorDisplay from "@/components/ta-application-workflow/ValidationErrorDisplay";
import { useTAApplicationStore } from "@/lib/ta-workflow/useTAApplicationStore";
import { validateWeeklyAvailability } from "@/lib/ta-workflow/validation";

export default function WeeklyAvailabilityPage() {
  const router = useRouter();
  const { formData, updateFormData } = useTAApplicationStore();
  const [localFormData, setLocalFormData] = useState(formData.weeklyAvailability);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const searchParams = useSearchParams();
  const fromConfirmation = searchParams.get("fromConfirmation") === "true";

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);

  useEffect(() => {
    setLocalFormData(formData.weeklyAvailability);
  }, [formData.weeklyAvailability]);

  const handleFormChange = (newData: any) => {
    setLocalFormData(newData);
    updateFormData({ weeklyAvailability: newData });
    if (showErrors) {
      setShowErrors(false);
      setValidationErrors([]);
    }
  };

  const validateForm = () => {
    const validation = validateWeeklyAvailability(localFormData);
    setValidationErrors(validation.errors);
    setShowErrors(true);
    return validation.isValid;
  };

  const handleSaveDraft = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("taApplicationLastDraftPage", "/ta-application/weekly-availability");
    }
    console.log("Saving draft:", localFormData);
    router.push("/ta-application");
  };

  const handleContinue = () => {
    if (validateForm()) {
      router.push("/ta-application/confirmation");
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
    router.push("/ta-application/previous-experience");
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <div>
            <h1 className={`text-2xl font-bold bg-gradient-to-r ${colorScheme.headerGradient} bg-clip-text text-transparent`}>
              TA Application - Weekly Availability
            </h1>
            <p className="text-gray-600">Step 5: Schedule Preferences</p>
          </div>
          <div className="flex items-center space-x-4">
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            <ApplicationTimeline currentStep="Weekly Availability" />
            <div className="max-w-4xl mx-auto">
              <ValidationErrorDisplay errors={validationErrors} isVisible={showErrors} />
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                <WeeklyAvailabilityForm data={localFormData} onChange={handleFormChange} />
              </div>
              
              <div className="mt-6">
                <p className="text-gray-600 text-sm">
                  Please indicate your weekly availability for TA positions. This helps us schedule you for appropriate teaching assignments.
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
