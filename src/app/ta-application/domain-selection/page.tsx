"use client";

import React from "react";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import ApplicationPreferencesForm from "../../../components/ta-application-workflow/applications-preferences/ApplicationPreferencesForm";

export default function DomainSelectionPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-6 text-gray-800">Domain & Term Preferences</h1>
          <p className="text-gray-600 mb-8">
            Please select your preferred domains and terms for TA positions.
          </p>
          <ApplicationPreferencesForm />
        </div>
      </main>
    </div>
  );
}
