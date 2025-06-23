// app/ta-application/basic-info/page.tsx
"use client";

import React from "react";
import PreviousExperienceForm from "../../../components/ta-application-workflow/previous-experience/PreviousExperienceForm";

export default function BasicInfoPage() {
  return (
    <div className="min-h-screen bg-white p-10">
      <h1 className="text-3xl font-bold mb-6">TA Application: Basic Information</h1>
      <PreviousExperienceForm />
    </div>
  );
}
