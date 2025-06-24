// app/ta-application/academic-profile/page.tsx
"use client";

import React, { useState } from "react";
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
    <main className="min-h-screen bg-white px-6 py-10 md:px-20">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Academic Profile</h1>
      <AcademicProfileForm data={formData} onChange={handleFormChange} />
    </main>
  );
}
