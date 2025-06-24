"use client";

import React, { useState } from "react";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import PreviousExperienceForm from "@/components/ta-application-workflow/previous-experience/PreviousExperienceForm";

export default function PreviousExperiencePage() {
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

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-6 text-gray-800">Previous Experience</h1>
          <p className="text-gray-600 mb-8">
            Please provide details about your previous teaching experience, skills, and qualifications.
          </p>
          <PreviousExperienceForm />
        </div>
      </main>
    </div>
  );
}
