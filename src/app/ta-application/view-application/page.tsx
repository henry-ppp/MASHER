"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/ui/sidebar";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import { useTAApplicationLocal } from "@/lib/ta-workflow/useTAApplicationLocal";
import { 
  User, 
  GraduationCap, 
  BookOpen, 
  Briefcase, 
  Clock, 
  FileText,
  CheckCircle,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Award,
  Star
} from "lucide-react";

interface ApplicationSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  status: "completed" | "pending" | "incomplete";
  data: any;
}

export default function ViewApplicationPage() {
  const router = useRouter();
  
  // Use our bulletproof localStorage hook
  const { formData, error: hookError, resetError } = useTAApplicationLocal();
  
  // Local state for UI
  const [activeSection, setActiveSection] = useState<string>("basic-info");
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

  const applicationData = {
    basicInfo: formData.basicInfo,
    academicProfile: formData.academicProfile,
    domainPreferences: formData.domainPreferences,
    previousExperience: formData.previousExperience,
    weeklyAvailability: formData.weeklyAvailability,
  };

  const sections: ApplicationSection[] = [
    {
      id: "basic-info",
      title: "Basic Information",
      icon: <User className="w-5 h-5" />,
      status: "completed",
      data: applicationData.basicInfo
    },
    {
      id: "academic-profile",
      title: "Academic Profile",
      icon: <GraduationCap className="w-5 h-5" />,
      status: "completed",
      data: applicationData.academicProfile
    },
    {
      id: "domain-preferences",
      title: "Domain & Preferences",
      icon: <BookOpen className="w-5 h-5" />,
      status: "completed",
      data: applicationData.domainPreferences
    },
    {
      id: "previous-experience",
      title: "Previous Experience",
      icon: <Briefcase className="w-5 h-5" />,
      status: "completed",
      data: applicationData.previousExperience
    },
    {
      id: "weekly-availability",
      title: "Weekly Availability",
      icon: <Clock className="w-5 h-5" />,
      status: "completed",
      data: applicationData.weeklyAvailability
    }
  ];

  const renderBasicInfo = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">First Name</label>
            <p className="text-lg font-semibold text-gray-900">{applicationData.basicInfo?.firstName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Last Name</label>
            <p className="text-lg font-semibold text-gray-900">{applicationData.basicInfo?.lastName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Email</label>
            <p className="text-gray-900">{applicationData.basicInfo?.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Phone</label>
            <p className="text-gray-900">{applicationData.basicInfo?.phone}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Student Number</label>
            <p className="text-lg font-semibold text-gray-900">{applicationData.basicInfo?.studentNumber}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAcademicProfile = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">Program Level</label>
            <p className="text-lg font-semibold text-gray-900">{applicationData.academicProfile?.programLevel}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Year Standing</label>
            <p className="text-gray-900">{applicationData.academicProfile?.yearStanding}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Major</label>
            <p className="text-gray-900">{applicationData.academicProfile?.major}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">GPA</label>
            <p className="text-lg font-semibold text-gray-900">{applicationData.academicProfile?.gpa}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderDomainPreferences = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">Application Type</label>
            <p className="text-gray-900">TA Application</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Domains</label>
            <div className="flex flex-wrap gap-2">
              {applicationData.domainPreferences?.domains?.map((domain: string, idx: number) => (
                <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">{domain}</span>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Preferred Terms</label>
            <div className="flex flex-wrap gap-2">
              {applicationData.domainPreferences?.preferredTerms?.map((term: string, idx: number) => (
                <span key={idx} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">{term}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPreviousExperience = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-500">TA Summary</label>
          <p className="text-gray-900">{applicationData.previousExperience?.taSummary}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500">Skills</label>
          <div className="flex flex-wrap gap-2">
            {applicationData.previousExperience?.skills?.map((skill: string, idx: number) => (
              <span key={idx} className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">{skill}</span>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500">Qualifications</label>
          <div className="flex flex-wrap gap-2">
            {applicationData.previousExperience?.qualifications?.map((q: string, idx: number) => (
              <span key={idx} className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">{q}</span>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500">Relevant Courses</label>
          <div className="flex flex-wrap gap-2">
            {applicationData.previousExperience?.relevantCourses?.map((c: string, idx: number) => (
              <span key={idx} className="px-3 py-1 bg-pink-100 text-pink-800 rounded-full text-sm">{c}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderWeeklyAvailability = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-500">Weekly Schedule</label>
          <div className="grid grid-cols-7 gap-2">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
              const slots = Object.values(applicationData.weeklyAvailability?.availability || {}).filter(
                (slot: any) => slot.day === day
              );
              return (
                <div key={day} className="text-center">
                  <div className="font-medium text-sm text-gray-700">{day.slice(0,3)}</div>
                  <div className="text-xs text-gray-500">
                    {slots.length > 0
                      ? slots.map((slot: any, idx: number) => <span key={idx}>{slot.time}</span>)
                      : 'Unavailable'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  const renderSectionContent = () => {
    switch (activeSection) {
      case "basic-info":
        return renderBasicInfo();
      case "academic-profile":
        return renderAcademicProfile();
      case "domain-preferences":
        return renderDomainPreferences();
      case "previous-experience":
        return renderPreviousExperience();
      case "weekly-availability":
        return renderWeeklyAvailability();
      default:
        return renderBasicInfo();
    }
  };

  const handleBackToDashboard = () => {
    router.push("/dashboard");
  };



  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <div>
            <h1 className={`text-2xl font-bold bg-gradient-to-r ${colorScheme.headerGradient} bg-clip-text text-transparent`}>
              TA Application - View Application
            </h1>
            <p className="text-gray-600">Review Your Submitted Application</p>
          </div>
          <div className="flex items-center space-x-4">
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            <div className="max-w-6xl mx-auto">
              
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

              <div className="mb-8">
                <h2 className="text-3xl font-bold mb-4 text-gray-800">Your TA Application</h2>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Review your submitted application details below.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Sidebar Navigation */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">Application Sections</h3>
                    <nav className="space-y-2">
                      {sections.map((section) => (
                        <button
                          key={section.id}
                          onClick={() => setActiveSection(section.id)}
                          className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left transition-colors ${
                            activeSection === section.id
                              ? `bg-gradient-to-r ${colorScheme.buttonGradient} text-white`
                              : "text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          {section.icon}
                          <span className="font-medium">{section.title}</span>
                          {section.status === "completed" && (
                            <CheckCircle className="w-4 h-4 ml-auto" />
                          )}
                        </button>
                      ))}
                    </nav>
                  </div>
                </div>

                {/* Main Content */}
                <div className="lg:col-span-3">
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                    {renderSectionContent()}
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-center">
                <button
                  onClick={handleBackToDashboard}
                  className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-md hover:from-cyan-600 hover:to-blue-600 transition-all duration-200 shadow-md font-medium"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
} 