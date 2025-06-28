"use client";

import React from "react";
import { useRouter } from "next/navigation";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import ApplicationPreferencesForm from "@/components/ta-application-workflow/applications-preferences/ApplicationPreferencesForm";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import ApplicationTimeline from "@/components/ta-application-workflow/ApplicationTimeline";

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

  const handleBack = () => {
    router.push("/ta-application/academic-profile");
  };

  const handleContinue = () => {
    router.push("/ta-application/previous-experience");
  };

  const handleSaveDraft = () => {
    // TODO: Implement save draft functionality
    console.log("Saving draft");
    // Redirect to main ta-application page after saving
    router.push("/ta-application");
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <ProfileButton />
      <NotificationsButton />
      <main className="flex-1 p-8">
        <ApplicationTimeline currentStep="Domain Selection" />
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-4 text-gray-800">Statistics Domain Preferences</h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              Please select your preferred domains in Statistics for TA positions. This information will help us match you with suitable teaching assistant opportunities.
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <ApplicationPreferencesForm domains={STATISTICS_DOMAINS} />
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
              <button className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors" onClick={handleContinue}>
                Continue
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
} 