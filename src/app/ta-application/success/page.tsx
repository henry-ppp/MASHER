"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/ui/sidebar";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import { CheckCircle } from "lucide-react";

export default function SuccessPage() {
  const router = useRouter();

  const handleBackToDashboard = () => {
    router.push("/dashboard");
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
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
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
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
                  <h3 className="text-xl font-semibold mb-3 text-blue-800">What happens next?</h3>
                  <ul className="text-left text-blue-700 space-y-2">
                    <li className="flex items-start">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      <span>Your application will be reviewed by our academic team</span>
                    </li>
                    <li className="flex items-start">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      <span>You will receive an email confirmation within 24 hours</span>
                    </li>
                    <li className="flex items-start">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      <span>We will contact you if additional information is needed</span>
                    </li>
                    <li className="flex items-start">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      <span>Application decisions will be communicated within 2-3 weeks</span>
                    </li>
                  </ul>
                </div>
                
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <p className="text-sm text-gray-500 mb-6">
                    Need help? Contact us at{" "}
                    <a href="mailto:ta-applications@university.edu" className="text-blue-600 hover:underline">
                      ta-applications@university.edu
                    </a>
                  </p>
                </div>
              </div>

              <div className="mt-8 flex justify-center">
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={handleBackToDashboard}
                    className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-md hover:from-cyan-600 hover:to-blue-600 transition-all duration-200 shadow-md font-medium"
                  >
                    Back to Dashboard
                  </button>
                  <button
                    onClick={handleViewApplication}
                    className="px-6 py-3 text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50 transition-colors font-medium"
                  >
                    View Application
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