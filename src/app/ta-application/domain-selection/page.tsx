"use client";

import React from "react";
import ApplicationPreferencesForm from "../../../components/ta-application-workflow/applications-preferences/ApplicationPreferencesForm";

export default function DomainSelectionPage() {
  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6">TA Application: Domain & Term Preferences</h1>
      <ApplicationPreferencesForm />
    </div>
  );
}
