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
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-4 text-gray-800">Domain & Term Preferences</h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              Please select your preferred domains and terms for TA positions. This information will help us match you with suitable teaching assistant opportunities.
            </p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <ApplicationPreferencesForm />
          </div>
          
          <div className="mt-8 flex justify-end space-x-4">
            <button className="px-6 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
              Save Draft
            </button>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
              Continue
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
