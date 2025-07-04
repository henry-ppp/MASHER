"use client";

import React from "react";
import { useRouter } from "next/navigation";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import { CheckCircle } from "lucide-react";

export default function SuccessPage() {
  const router = useRouter();

  const handleBackToDashboard = () => {
    router.push("/student-dashboard");
  };

  const handleViewApplication = () => {
    router.push("/ta-application/view-application");
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <ProfileButton />
      <NotificationsButton />
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <div className="flex justify-center mb-6">
              <CheckCircle className="w-16 h-16 text-green-500" />
            </div>
            
            <h1 className="text-3xl font-bold mb-4 text-gray-800">
              Application Submitted Successfully!
            </h1>
            
            <p className="text-gray-600 text-lg mb-8 leading-relaxed">
              Thank you for submitting your TA application. Your application has been received and is currently under review. 
              We will contact you with updates regarding your application status.
            </p>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
              <h2 className="text-xl font-semibold mb-3 text-blue-800">What happens next?</h2>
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
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleBackToDashboard}
                className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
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
            
            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                Need help? Contact us at{" "}
                <a href="mailto:ta-applications@university.edu" className="text-blue-600 hover:underline">
                  ta-applications@university.edu
                </a>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
} 