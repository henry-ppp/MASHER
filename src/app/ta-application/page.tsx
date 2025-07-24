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
    error: hookError,
    resetError
  } = useTAApplicationLocal();

  // Local state for UI
  const [userRoles, setUserRoles] = useState<string[]>([]);

  // Load user info and roles
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setUserRoles(user.roles || []);
    } catch (error) {
      console.error('Failed to load user data from localStorage:', error);
    }
  }, []);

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

  const handleStartApplication = () => {
    router.push("/ta-application/basic-info");
  };

  const handleViewApplication = () => {
    router.push("/ta-application/view-application");
  };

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
            {hookError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-700 text-sm">⚠️ {hookError}</p>
                <button 
                  onClick={resetError}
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
                  {formData.status === 'submitted' ? 'Start New Application' : 'Start Application'}
                </button>
                
                <button
                  onClick={handleViewApplication}
                  disabled={formData.status !== 'submitted'}
                  className={`px-8 py-3 rounded-lg transition-all duration-200 shadow-md text-lg font-medium ${
                    formData.status === 'submitted'
                      ? `bg-gradient-to-r ${colorScheme.buttonGradient} text-white ${colorScheme.buttonHover}`
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  View Submitted Application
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
