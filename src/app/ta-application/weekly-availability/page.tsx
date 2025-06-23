"use client";

import React from "react";
import WeeklyAvailabilityForm from "../../../components/ta-application-workflow/weekly-availabilty-form/WeeklyAvailabilityForm";

export default function WeeklyAvailabilityPage() {
  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6">Weekly Availability</h1>
      <WeeklyAvailabilityForm />
    </div>
  );
}
