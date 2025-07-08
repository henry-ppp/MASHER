// app/ta-application/confirmation/page.tsx
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/ui/sidebar";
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
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
              TA Application - Confirmation
            </h1>
            <p className="text-gray-600">Final Step: Review & Submit</p>
          </div>
          <div className="flex items-center space-x-4">
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            <ApplicationTimeline currentStep="Confirmation" />
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-6 text-gray-800">Confirm Your Application</h2>
              <p className="text-gray-600 mb-8">
                Please review your application and confirm that all information is accurate.
              </p>
              <ConfirmationForm onSubmit={handleSubmit} onNavigate={handleNavigate} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
