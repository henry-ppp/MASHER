// app/ta-application/academic-profile/page.tsx
"use client";

import React, { useState } from "react";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import AcademicProfileForm from "@/components/ta-application-workflow/academic-profile/AcademicProfileForm";

export default function AcademicProfilePage() {
  const [formData, setFormData] = useState({
    programLevel: "",
    yearStanding: "",
    major: "",
    gpa: "",
  });

  const handleFormChange = (newData: any) => {
    setFormData(newData);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-6 text-gray-800">Academic Profile</h1>
          <p className="text-gray-600 mb-8">
            Please provide your academic information and background.
          </p>
          <AcademicProfileForm data={formData} onChange={handleFormChange} />
        </div>
      </main>
    </div>
  );
}
