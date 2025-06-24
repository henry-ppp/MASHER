// app/ta-application/basic-info/page.tsx
"use client";

import React, { useState } from "react";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import BasicInfoForm from "@/components/ta-application-workflow/basic-info/BasicInfoForm";

export default function BasicInfoPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    studentNumber: "",
  });

  const handleFormChange = (newData: any) => {
    setFormData(newData);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-6 text-gray-800">Basic Information</h1>
          <p className="text-gray-600 mb-8">
            Please provide your personal details and contact information.
          </p>
          <BasicInfoForm data={formData} onChange={handleFormChange} />
        </div>
      </main>
    </div>
  );
}
