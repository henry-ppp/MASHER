"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/ui/updateSidebar";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import { CheckCircle } from "lucide-react";
import { useTAApplicationLocal } from "@/lib/ta-workflow/useTAApplicationLocal";

export default function SuccessPage() {
  const router = useRouter();
  
  // Use our bulletproof localStorage hook
  const { formData, clearForm } = useTAApplicationLocal();
  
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

  // Don't clear form immediately - let the user navigate away first

  // Determine color scheme based on user role
  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    headerGradient: "from-emerald-600 to-teal-600",
    buttonGradient: "from-emerald-500 to-teal-500",
    buttonHover: "hover:from-emerald-600 hover:to-teal-600",
    accentColor: "text-emerald-600",
    accentBg: "bg-emerald-50",
    accentBorder: "border-emerald-200"
  } : {
    headerGradient: "from-cyan-600 to-cyan-700",
    buttonGradient: "from-cyan-500 to-cyan-600",
    buttonHover: "hover:from-cyan-600 hover:to-cyan-700",
    accentColor: "text-cyan-600",
    accentBg: "bg-cyan-50",
    accentBorder: "border-cyan-200"
  };

  const handleBackToDashboard = () => {
    router.push("/dashboard");
  };

  const handleViewApplication = () => {
    router.push("/ta-application/view-application");
  };

  const handleStartNewApplication = () => {
    router.push("/ta-application");
  };


  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <div>
            <h1 className={`text-2xl font-bold bg-gradient-to-r ${colorScheme.headerGradient} bg-clip-text text-transparent`}>
              TA Application - Success
            </h1>
            <p className="text-gray-600">Application Submitted</p>
          </div>
          <div className="flex items-center space-x-4">
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            <div className="max-w-6xl mx-auto">
              <div className="mb-8">
                <h2 className="text-3xl font-bold mb-4 text-gray-800">Application Submitted Successfully!</h2>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Thank you for submitting your TA application. Your application has been received and is currently under review.
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
                <div className="flex justify-center mb-6">
                  <CheckCircle className="w-16 h-16 text-green-500" />
                </div>
                
                <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                  We will contact you with updates regarding your application status.
                </p>
                
                <div className={`${colorScheme.accentBg} border ${colorScheme.accentBorder} rounded-lg p-6 mb-8`}>
                  <h3 className={`text-xl font-semibold mb-3 ${colorScheme.accentColor}`}>What happens next?</h3>
                  <ul className="text-left space-y-2">
                    <li className="flex items-start">
                      <span className={`w-2 h-2 ${colorScheme.accentColor.replace('text-', 'bg-')} rounded-full mt-2 mr-3 flex-shrink-0`}></span>
                      <span>Your application will be reviewed by our academic team</span>
                    </li>
                    <li className="flex items-start">
                      <span className={`w-2 h-2 ${colorScheme.accentColor.replace('text-', 'bg-')} rounded-full mt-2 mr-3 flex-shrink-0`}></span>
                      <span>You will receive an email confirmation within 24 hours</span>
                    </li>
                    <li className="flex items-start">
                      <span className={`w-2 h-2 ${colorScheme.accentColor.replace('text-', 'bg-')} rounded-full mt-2 mr-3 flex-shrink-0`}></span>
                      <span>We will contact you if additional information is needed</span>
                    </li>
                    <li className="flex items-start">
                      <span className={`w-2 h-2 ${colorScheme.accentColor.replace('text-', 'bg-')} rounded-full mt-2 mr-3 flex-shrink-0`}></span>
                      <span>Application decisions will be communicated within 2-3 weeks</span>
                    </li>
                  </ul>
                </div>
                
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <p className="text-sm text-gray-500 mb-6">
                    Need help? Contact us at{" "}
                                <a href="mailto:masher.ubc@gmail.com" className={`${colorScheme.accentColor} hover:underline`}>
              masher.ubc@gmail.com
                    </a>
                  </p>
                </div>
              </div>

              <div className="mt-8 flex justify-center">
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={handleBackToDashboard}
                    className={`px-6 py-3 bg-gradient-to-r ${colorScheme.buttonGradient} text-white rounded-md ${colorScheme.buttonHover} transition-all duration-200 shadow-md font-medium`}
                  >
                    Back to Dashboard
                  </button>
                  <button
                    onClick={handleViewApplication}
                    className={`px-6 py-3 ${colorScheme.accentColor} border ${colorScheme.accentBorder} rounded-md hover:${colorScheme.accentBg.replace('bg-', 'bg-')} transition-colors font-medium`}
                  >
                    View Application
                  </button>
                  <button
                    onClick={handleStartNewApplication}
                    className="px-6 py-3 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors font-medium"
                  >
                    Start New Application
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
} 