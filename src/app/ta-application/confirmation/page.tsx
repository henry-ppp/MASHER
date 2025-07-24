// app/ta-application/confirmation/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/ui/sidebar";
import ConfirmationForm from "@/components/ta-application-workflow/confirmation-form/ConfirmationForm";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import ApplicationTimeline from "@/components/ta-application-workflow/ApplicationTimeline";
import { useTAApplicationLocal } from "@/lib/ta-workflow/useTAApplicationLocal";

export default function ConfirmationPage() {
  const router = useRouter();
  
  // Use our bulletproof localStorage hook
  const {
    formData,
    error: hookError,
    submitApplication,
    loadApplication,
    resetError,
    isFormValid,
    clearForm
  } = useTAApplicationLocal();

  // Local state for UI
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Load user info and roles
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setUserRoles(user.roles || []);
      setUserId(user.id || '');
      
      // Try to load existing application data
      if (user.id) {
        loadApplication(user.id).catch(err => {
          console.log('No existing application found, starting fresh');
        });
      }
    } catch (error) {
      console.error('Failed to load user data from localStorage:', error);
    }
  }, [loadApplication]);

  // Determine color scheme based on user role
  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    headerGradient: "from-emerald-600 to-teal-600",
    titleGradient: "from-emerald-600 to-teal-600",
    subtitleColor: "text-emerald-600"
  } : {
    headerGradient: "from-cyan-600 to-cyan-700",
    titleGradient: "from-cyan-600 to-cyan-700",
    subtitleColor: "text-cyan-600"
  };

  const handleSubmitApplication = async () => {
    if (!userId) {
      setSubmitError('Please log in to submit your application');
      return;
    }

    // Debug: Log form data to see what's missing
    console.log('🔍 Form validation debug:');
    console.log('🔍 Basic Info:', formData.basicInfo);
    console.log('🔍 Academic Profile:', formData.academicProfile);
    console.log('🔍 Domain Preferences:', formData.domainPreferences);
    console.log('🔍 Previous Experience:', formData.previousExperience);
    console.log('🔍 Weekly Availability:', formData.weeklyAvailability);
    console.log('🔍 Is form valid:', isFormValid());

    if (!isFormValid()) {
      // Check which specific fields are missing
      const missingFields = [];
      
      if (!formData.basicInfo.firstName) missingFields.push('First Name');
      if (!formData.basicInfo.lastName) missingFields.push('Last Name');
      if (!formData.basicInfo.email) missingFields.push('Email');
      if (!formData.basicInfo.studentNumber) missingFields.push('Student Number');
      if (!formData.academicProfile.programLevel) missingFields.push('Program Level');
      if (!formData.academicProfile.major) missingFields.push('Major');
      if (!formData.domainPreferences.preferredTerms.length) missingFields.push('Preferred Terms');
      if (!formData.previousExperience.taSummary) missingFields.push('Teaching Experience');
      
      // Check weekly availability
      const hasWeeklyAvailability = () => {
        const availability = formData.weeklyAvailability.availability;
        if (!availability) return false;
        return Object.values(availability).some((daySlots: any) => {
          if (!daySlots || typeof daySlots !== 'object') return false;
          return Object.values(daySlots).some((slot: any) => slot.selected);
        });
      };
      
      if (!hasWeeklyAvailability()) missingFields.push('Weekly Availability');
      
      setSubmitError(`⚠️ Please complete the following required fields: ${missingFields.join(', ')}`);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    
    try {
      const result = await submitApplication(userId);
      if (result.success) {
        console.log("✅ Application submitted successfully");
        
        // Clear the form data so user can start a new application
        clearForm();
        console.log("🗑️ Form data cleared for new application");
        
        // Navigate to success page
        router.push("/ta-application/success");
      } else {
        setSubmitError(`Failed to submit application: ${result.error}`);
      }
    } catch (error) {
      console.error('Submit application error:', error);
      setSubmitError('Failed to submit application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <div>
            <h1 className={`text-2xl font-bold bg-gradient-to-r ${colorScheme.titleGradient} bg-clip-text text-transparent`}>
              TA Application - Confirmation
            </h1>
            <p className={`${colorScheme.subtitleColor} text-lg font-medium`}>
              Final Step: Review & Submit
            </p>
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
              
              {/* Show hook errors */}
              {hookError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-red-700 text-sm">⚠️ {hookError}</p>
                  <button 
                    onClick={resetError}
                    className="mt-2 text-red-600 hover:text-red-800 text-sm underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Show submit errors */}
              {submitError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-red-700 text-sm">⚠️ {submitError}</p>
                  <button 
                    onClick={() => setSubmitError(null)}
                    className="mt-2 text-red-600 hover:text-red-800 text-sm underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Show form completion status */}
              {!isFormValid() && (
                <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-yellow-700 text-sm">
                    ⚠️ Please complete all required fields before submitting your application.
                  </p>
                </div>
              )}
              
              <ConfirmationForm 
                onSubmit={handleSubmitApplication}
                onNavigate={(path: string) => router.push(path)}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
