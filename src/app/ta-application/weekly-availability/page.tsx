"use client";

import React from "react";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import WeeklyAvailabilityForm from "../../../components/ta-application-workflow/weekly-availabilty-form/WeeklyAvailabilityForm";

export default function WeeklyAvailabilityPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-6 text-gray-800">Weekly Availability</h1>
          <p className="text-gray-600 mb-8">
            Please indicate your weekly availability for TA positions.
          </p>
          <WeeklyAvailabilityForm />
        </div>
      </main>
    </div>
  );
}
