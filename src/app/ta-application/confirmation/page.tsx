// app/ta-application/confirmation/page.tsx
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import ConfirmationForm from "@/components/ta-application-workflow/confirmation-form/ConfirmationForm";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import ApplicationTimeline from "@/components/ta-application-workflow/ApplicationTimeline";

export default function ConfirmationPage() {
  const router = useRouter();

  const handleSubmit = () => {
    // Handle form submission - could save to database, show success message, etc.
    console.log("Application submitted successfully!");
    
    // Navigate to success page or dashboard
    router.push("/ta-application/success");
  };

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <ProfileButton />
      <NotificationsButton />
      <main className="flex-1 p-8">
        <ApplicationTimeline currentStep="Confirmation" />
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-6 text-gray-800">Confirm Your Application</h1>
          <p className="text-gray-600 mb-8">
            Please review your application and confirm that all information is accurate.
          </p>
          <ConfirmationForm onSubmit={handleSubmit} onNavigate={handleNavigate} />
        </div>
      </main>
    </div>
  );
}
