// app/ta-application/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/ui/sidebar";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import { useTAApplicationLocal } from "@/lib/ta-workflow/useTAApplicationLocal";

export default function TAApplicationPage() {
  const router = useRouter();
  
  // Use our bulletproof localStorage hook
  const { 
    formData, 
    error, 
    lastSaved, 
    saveDraft, 
    submitApplication, 
    loadApplication, 
    clearForm,
    startFreshApplication
  } = useTAApplicationLocal();

  // Local state for UI
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [hasSubmittedApplication, setHasSubmittedApplication] = useState<boolean>(false);
  const [hasDraftApplication, setHasDraftApplication] = useState<boolean>(false);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user info and roles
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setUserRoles(user.roles || []);
      setUserId(user.id || '');
    } catch (error) {
      console.error('Failed to load user data from localStorage:', error);
    }
  }, []);

  // Check if user has a submitted application
  useEffect(() => {
    const checkSubmittedApplication = async () => {
      if (!userId) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/ta-workflow/check-submitted-application?userId=${userId}`);
        if (response.ok) {
          const data = await response.json();
          console.log('🔍 Check submitted application response:', data);
          setHasSubmittedApplication(data.hasSubmittedApplication);
          setHasDraftApplication(data.hasDraftApplication);
          setApplicationId(data.applicationId);
        } else {
          console.error('Failed to check submitted application');
        }
      } catch (error) {
        console.error('Error checking submitted application:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkSubmittedApplication();
  }, [userId]);

  // Determine color scheme based on user role
  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    headerGradient: "from-emerald-600 to-teal-600",
    buttonGradient: "from-emerald-500 to-teal-500",
    buttonHover: "hover:from-emerald-600 hover:to-teal-600",
    titleGradient: "from-emerald-600 to-teal-600"
  } : {
    headerGradient: "from-cyan-600 to-cyan-700",
    buttonGradient: "from-cyan-500 to-cyan-600",
    buttonHover: "hover:from-cyan-600 hover:to-cyan-700",
    titleGradient: "from-cyan-600 to-cyan-700"
  };

  const handleStartApplication = async () => {
    console.log('🔍 handleStartApplication called with:', {
      hasDraftApplication,
      hasSubmittedApplication,
      applicationId
    });
    
    if (hasDraftApplication && applicationId) {
      console.log('🔄 Loading existing draft application...');
      // Load existing draft application
      const result = await loadApplication(userId, applicationId);
      if (result.success) {
        // Navigate to basic info page to continue
        router.push("/ta-application/basic-info");
      } else {
        alert(`Failed to load draft application: ${result.error}`);
      }
    } else {
      console.log('🆕 Starting fresh application...');
      // Start a fresh application (creates new TA application record)
      const result = await startFreshApplication(userId);
      
      if (result.success) {
        // Navigate to basic info page
        router.push("/ta-application/basic-info");
      } else {
        alert(`Failed to start new application: ${result.error}`);
      }
    }
  };

  const handleViewApplication = () => {
    router.push("/ta-application/view-application");
  };

  if (isLoading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col relative">
          <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
            <div>
              <h1 className={`text-3xl font-bold bg-gradient-to-r ${colorScheme.titleGradient} bg-clip-text text-transparent`}>
                TA Application
              </h1>
              <p className="text-gray-600 text-lg">Complete your Teaching Assistant application</p>
            </div>
            <div className="flex items-center space-x-4">
              <NotificationsButton />
              <ProfileButton />
            </div>
          </header>
          <main className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading...</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <div>
            <h1 className={`text-3xl font-bold bg-gradient-to-r ${colorScheme.titleGradient} bg-clip-text text-transparent`}>
              TA Application
            </h1>
            <p className="text-gray-600 text-lg">Complete your Teaching Assistant application</p>
          </div>
          <div className="flex items-center space-x-4">
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            
            {/* Show hook errors */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-700 text-sm">⚠️ {error}</p>
                <button 
                  onClick={clearForm}
                  className="mt-2 text-red-600 hover:text-red-800 text-sm underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div className="max-w-4xl mx-auto">
              
              {/* Action Buttons */}
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={handleStartApplication}
                  className={`px-8 py-3 bg-gradient-to-r ${colorScheme.buttonGradient} text-white rounded-lg ${colorScheme.buttonHover} transition-all duration-200 shadow-md text-lg font-medium`}
                >
                  {hasDraftApplication 
                    ? 'Continue Application' 
                    : hasSubmittedApplication 
                      ? 'Start New Application' 
                      : 'Start Application'
                  }
                </button>
                
                <button
                  onClick={handleViewApplication}
                  disabled={!hasSubmittedApplication}
                  className={`px-8 py-3 rounded-lg transition-all duration-200 shadow-md text-lg font-medium ${
                    hasSubmittedApplication
                      ? `bg-gradient-to-r ${colorScheme.buttonGradient} text-white ${colorScheme.buttonHover}`
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  View Submitted Applications
                </button>
              </div>

              {/* Information Section */}
              <div className="mt-12 bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Application Information</h3>
                <div className="grid md:grid-cols-2 gap-6 text-gray-600">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">What you'll need:</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Personal and contact information</li>
                      <li>• Academic background and GPA</li>
                      <li>• Course preferences and priorities</li>
                      <li>• Previous teaching experience</li>
                      <li>• Weekly availability schedule</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Application Timeline:</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Complete all 5 sections</li>
                      <li>• Review and submit your application</li>
                      <li>• Applications reviewed within 2-3 weeks</li>
                      <li>• Selected candidates will be contacted</li>
                      <li>• TA assignments confirmed before term starts</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
