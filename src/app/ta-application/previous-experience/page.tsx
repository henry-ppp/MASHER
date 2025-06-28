"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import PreviousExperienceForm from "@/components/ta-application-workflow/previous-experience/PreviousExperienceForm";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import ApplicationTimeline from "@/components/ta-application-workflow/ApplicationTimeline";

export default function PreviousExperiencePage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    taExperience: "",
    teachingExperience: "",
    relevantSkills: "",
    qualifications: "",
    certifications: "",
    availability: {
      fall: false,
      spring: false,
      summer: false,
    },
  });

  const handleFormChange = (newData: any) => {
    setFormData(newData);
  };

  const handleSaveDraft = () => {
    // TODO: Implement save draft functionality
    console.log("Saving draft:", formData);
    // Redirect to main ta-application page after saving
    router.push("/ta-application");
  };

  const handleContinue = () => {
    router.push("/ta-application/weekly-availability");
  };

  const handleBack = () => {
    router.push("/ta-application/domain-selection/computer-science");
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
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <PreviousExperienceForm />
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
