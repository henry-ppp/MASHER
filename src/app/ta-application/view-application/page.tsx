"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import { useTAApplicationStore } from "@/lib/ta-workflow/useTAApplicationStore";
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
  const { formData } = useTAApplicationStore();
  const [activeSection, setActiveSection] = useState<string>("basic-info");
  const [applicationData, setApplicationData] = useState<any>({});

  useEffect(() => {
    // In a real application, you would fetch the application data from the database
    // For now, we'll use mock data or the store data
    const mockApplicationData = {
      basicInfo: {
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@university.edu",
        phone: "(555) 123-4567",
        studentNumber: "12345678",
        address: "123 University Ave, City, State 12345"
      },
      academicProfile: {
        programLevel: "Undergraduate",
        yearStanding: "3rd Year",
        major: "Computer Science",
        gpa: "3.8",
        minor: "Mathematics",
        expectedGraduation: "Spring 2025"
      },
      domainPreferences: {
        primaryDomain: "Computer Science",
        preferredDomains: ["Data Structures", "Algorithms", "Software Engineering"],
        applicationType: "UTA",
        preferredTerms: ["Fall 2024", "Spring 2025"]
      },
      previousExperience: {
        taExperience: "I have served as a TA for CS 101 (Introduction to Programming) for two semesters, helping students with debugging, code reviews, and office hours.",
        teachingExperience: "Led study groups for Data Structures course, organized review sessions for 50+ students.",
        relevantSkills: "Python, Java, JavaScript, React, Node.js, Git, Docker",
        qualifications: "Dean's List recipient, Academic Excellence Award",
        certifications: "AWS Certified Developer, Google Cloud Platform Fundamentals"
      },
      weeklyAvailability: {
        monday: ["9:00 AM - 11:00 AM", "2:00 PM - 4:00 PM"],
        tuesday: ["10:00 AM - 12:00 PM", "3:00 PM - 5:00 PM"],
        wednesday: ["9:00 AM - 11:00 AM", "2:00 PM - 4:00 PM"],
        thursday: ["10:00 AM - 12:00 PM", "3:00 PM - 5:00 PM"],
        friday: ["9:00 AM - 11:00 AM", "2:00 PM - 4:00 PM"],
        saturday: [],
        sunday: []
      },
      applicationStatus: {
        status: "Submitted",
        submittedDate: "2024-01-15",
        applicationId: "TA-2024-001",
        reviewStatus: "Under Review"
      }
    };

    setApplicationData(mockApplicationData);
  }, []);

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
            <label className="block text-sm font-medium text-gray-500">Full Name</label>
            <p className="text-lg font-semibold text-gray-900">
              {applicationData.basicInfo?.firstName} {applicationData.basicInfo?.lastName}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Email</label>
            <div className="flex items-center space-x-2">
              <Mail className="w-4 h-4 text-gray-400" />
              <p className="text-gray-900">{applicationData.basicInfo?.email}</p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Phone</label>
            <div className="flex items-center space-x-2">
              <Phone className="w-4 h-4 text-gray-400" />
              <p className="text-gray-900">{applicationData.basicInfo?.phone}</p>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">Student Number</label>
            <p className="text-lg font-semibold text-gray-900">{applicationData.basicInfo?.studentNumber}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Address</label>
            <div className="flex items-start space-x-2">
              <MapPin className="w-4 h-4 text-gray-400 mt-1" />
              <p className="text-gray-900">{applicationData.basicInfo?.address}</p>
            </div>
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
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">GPA</label>
            <div className="flex items-center space-x-2">
              <Star className="w-4 h-4 text-yellow-500" />
              <p className="text-lg font-semibold text-gray-900">{applicationData.academicProfile?.gpa}</p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Minor</label>
            <p className="text-gray-900">{applicationData.academicProfile?.minor}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Expected Graduation</label>
            <p className="text-gray-900">{applicationData.academicProfile?.expectedGraduation}</p>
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
            <label className="block text-sm font-medium text-gray-500">Primary Domain</label>
            <p className="text-lg font-semibold text-gray-900">{applicationData.domainPreferences?.primaryDomain}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Application Type</label>
            <p className="text-gray-900">{applicationData.domainPreferences?.applicationType}</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">Preferred Domains</label>
            <div className="flex flex-wrap gap-2">
              {applicationData.domainPreferences?.preferredDomains?.map((domain: string, index: number) => (
                <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                  {domain}
                </span>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Preferred Terms</label>
            <div className="flex flex-wrap gap-2">
              {applicationData.domainPreferences?.preferredTerms?.map((term: string, index: number) => (
                <span key={index} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                  {term}
                </span>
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
          <label className="block text-sm font-medium text-gray-500 mb-2">TA Experience</label>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-900 leading-relaxed">{applicationData.previousExperience?.taExperience}</p>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-2">Teaching Experience</label>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-900 leading-relaxed">{applicationData.previousExperience?.teachingExperience}</p>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-2">Relevant Skills</label>
          <div className="flex flex-wrap gap-2">
            {applicationData.previousExperience?.relevantSkills?.split(", ").map((skill: string, index: number) => (
              <span key={index} className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-2">Qualifications & Awards</label>
          <div className="flex items-center space-x-2">
            <Award className="w-4 h-4 text-yellow-500" />
            <p className="text-gray-900">{applicationData.previousExperience?.qualifications}</p>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-2">Certifications</label>
          <div className="flex flex-wrap gap-2">
            {applicationData.previousExperience?.certifications?.split(", ").map((cert: string, index: number) => (
              <span key={index} className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm">
                {cert}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderWeeklyAvailability = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"].map((day) => (
          <div key={day} className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium text-gray-900 capitalize mb-2">{day}</h4>
            {applicationData.weeklyAvailability?.[day]?.length > 0 ? (
              <div className="space-y-1">
                {applicationData.weeklyAvailability[day].map((timeSlot: string, index: number) => (
                  <div key={index} className="text-sm text-gray-700 bg-white px-2 py-1 rounded">
                    {timeSlot}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 italic">No availability</p>
            )}
          </div>
        ))}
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
    router.push("/");
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <ProfileButton />
      <NotificationsButton />
      <main className="flex-1 p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-800">View Application</h1>
                <p className="text-gray-600">Review your submitted TA application</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Application ID</p>
                  <p className="font-semibold text-gray-900">{applicationData.applicationStatus?.applicationId}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Status</p>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="font-semibold text-green-600">{applicationData.applicationStatus?.status}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Application Status Bar */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Submitted on</p>
                    <p className="font-semibold text-gray-900">{applicationData.applicationStatus?.submittedDate}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Review Status</p>
                  <p className="font-semibold text-blue-600">{applicationData.applicationStatus?.reviewStatus}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Application Sections</h2>
                <nav className="space-y-2">
                  {sections.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left transition-colors ${
                        activeSection === section.id
                          ? "bg-blue-50 text-blue-700 border border-blue-200"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {section.icon}
                      <span className="font-medium">{section.title}</span>
                      {section.status === "completed" && (
                        <CheckCircle className="w-4 h-4 text-green-500 ml-auto" />
                      )}
                    </button>
                  ))}
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                <div className="mb-6">
                  <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                    {sections.find(s => s.id === activeSection)?.title}
                  </h2>
                  <div className="w-16 h-1 bg-blue-600 rounded"></div>
                </div>
                
                <div className="space-y-6">
                  {renderSectionContent()}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={handleBackToDashboard}
              className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </main>
    </div>
  );
} 