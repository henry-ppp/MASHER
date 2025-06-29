// app/ta-application/academic-profile/page.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import AcademicProfileForm from "@/components/ta-application-workflow/academic-profile/AcademicProfileForm";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import ApplicationTimeline from "@/components/ta-application-workflow/ApplicationTimeline";
import { useTAApplicationStore } from "@/lib/useTAApplicationStore";
import { getDomainSelectionUrl } from "@/lib/utils";

export default function AcademicProfilePage() {
  const router = useRouter();
  const { updateFormData } = useTAApplicationStore();
  const [formData, setFormData] = useState({
    programLevel: "",
    yearStanding: "",
    major: "",
    gpa: "",
  });

  const handleFormChange = (newData: any) => {
    setFormData(newData);
    // Also update the global store
    updateFormData({ academicProfile: newData });
  };

  const handleSaveDraft = () => {
    // TODO: Implement save draft functionality
    console.log("Saving draft:", formData);
    // Redirect to main ta-application page after saving
    router.push("/ta-application");
  };

  const handleContinue = () => {
    const domainPath = getDomainSelectionUrl(formData.major);
    router.push(domainPath);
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
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <AcademicProfileForm data={formData} onChange={handleFormChange} />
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
                disabled={!formData.major}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                Continue
              </button>
            </div>
            {!formData.major && (
              <p className="text-sm text-gray-500 mt-2">
                Please select a major to continue to domain selection
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
