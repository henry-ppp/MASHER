import React, { useState, useEffect } from "react";
import { 
  User, 
  GraduationCap, 
  BookOpen, 
  Briefcase, 
  Clock, 
  CheckCircle,
  Edit,
  AlertCircle,
  FileText,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Award,
  Star,
  Shield,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff
} from "lucide-react";
import { useTAApplicationStore } from "@/lib/ta-workflow/useTAApplicationStore";

interface ConfirmationFormProps {
  onSubmit?: () => void;
  onNavigate?: (path: string) => void;
}

interface Section {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  data: any;
  isExpanded: boolean;
}

const ConfirmationForm: React.FC<ConfirmationFormProps> = ({ onSubmit, onNavigate }) => {
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const { formData } = useTAApplicationStore();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);

  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    primary: "from-emerald-600 to-teal-600",
    secondary: "from-emerald-500 to-teal-500",
    accent: "from-emerald-400 to-teal-400",
    text: "text-emerald-700",
    textLight: "text-emerald-600",
    border: "border-emerald-200",
    bg: "bg-emerald-50",
    hover: "hover:bg-emerald-100",
    icon: "text-emerald-600",
    button: "bg-emerald-600 hover:bg-emerald-700",
    buttonBorder: "border-emerald-600",
    buttonHover: "hover:bg-emerald-50",
    divider: "bg-emerald-600",
    cardBg: "bg-gradient-to-br from-emerald-50 to-teal-50",
    cardBorder: "border-emerald-200",
    cardHover: "hover:border-emerald-300"
  } : {
    primary: "from-cyan-600 to-blue-600",
    secondary: "from-cyan-500 to-blue-500",
    accent: "from-cyan-400 to-blue-400",
    text: "text-cyan-700",
    textLight: "text-cyan-600",
    border: "border-cyan-200",
    bg: "bg-cyan-50",
    hover: "hover:bg-cyan-100",
    icon: "text-cyan-600",
    button: "bg-cyan-600 hover:bg-cyan-700",
    buttonBorder: "border-cyan-600",
    buttonHover: "hover:bg-cyan-50",
    divider: "bg-cyan-600",
    cardBg: "bg-gradient-to-br from-cyan-50 to-blue-50",
    cardBorder: "border-cyan-200",
    cardHover: "hover:border-cyan-300"
  };

  const applicationData = {
    basicInfo: formData.basicInfo,
    academicProfile: formData.academicProfile,
    domainPreferences: formData.domainPreferences,
    previousExperience: formData.previousExperience,
    weeklyAvailability: formData.weeklyAvailability,
  };

  const [sections, setSections] = useState<Section[]>([]);

  // Update sections when colorScheme is available
  useEffect(() => {
    setSections(prevSections => {
      const newSections = [
        {
          id: "basic-info",
          title: "Basic Information",
          icon: <User className={`w-6 h-6 ${colorScheme.icon}`} />,
          description: "Personal details and contact information",
          data: applicationData.basicInfo,
          isExpanded: prevSections.length === 0 ? true : prevSections.find(s => s.id === "basic-info")?.isExpanded || false
        },
        {
          id: "academic-profile",
          title: "Academic Profile",
          icon: <GraduationCap className={`w-6 h-6 ${colorScheme.icon}`} />,
          description: "Educational background and qualifications",
          data: applicationData.academicProfile,
          isExpanded: prevSections.length === 0 ? false : prevSections.find(s => s.id === "academic-profile")?.isExpanded || false
        },
        {
          id: "domain-preferences",
          title: "Domain & Preferences",
          icon: <BookOpen className={`w-6 h-6 ${colorScheme.icon}`} />,
          description: "Preferred terms and course selections",
          data: applicationData.domainPreferences,
          isExpanded: prevSections.length === 0 ? false : prevSections.find(s => s.id === "domain-preferences")?.isExpanded || false
        },
        {
          id: "previous-experience",
          title: "Previous Experience",
          icon: <Briefcase className={`w-6 h-6 ${colorScheme.icon}`} />,
          description: "Teaching and work experience",
          data: applicationData.previousExperience,
          isExpanded: prevSections.length === 0 ? false : prevSections.find(s => s.id === "previous-experience")?.isExpanded || false
        },
        {
          id: "weekly-availability",
          title: "Weekly Availability",
          icon: <Clock className={`w-6 h-6 ${colorScheme.icon}`} />,
          description: "Schedule and time commitments",
          data: applicationData.weeklyAvailability,
          isExpanded: prevSections.length === 0 ? false : prevSections.find(s => s.id === "weekly-availability")?.isExpanded || false
        }
      ];
      return newSections;
    });
  }, [colorScheme.icon, applicationData]);

  const toggleSection = (sectionId: string) => {
    setSections(prev => prev.map(section => 
      section.id === sectionId 
        ? { ...section, isExpanded: !section.isExpanded }
        : section
    ));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isConfirmed && onSubmit) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("taApplicationLastDraftPage");
      }
      onSubmit();
    }
  };

  const getEditUrl = (sectionId: string) => {
    switch (sectionId) {
      case "basic-info":
        return "/ta-application/basic-info";
      case "academic-profile":
        return "/ta-application/academic-profile";
      case "domain-preferences":
        return "/ta-application/domain-selection";
      case "previous-experience":
        return "/ta-application/previous-experience";
      case "weekly-availability":
        return "/ta-application/weekly-availability";
      default:
        return "/ta-application";
    }
  };

  const renderBasicInfo = (data: any) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">First Name</label>
        <p className="text-gray-900 font-medium">{data?.firstName || "Not provided"}</p>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Last Name</label>
        <p className="text-gray-900 font-medium">{data?.lastName || "Not provided"}</p>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Email</label>
        <p className="text-gray-900 font-medium">{data?.email || "Not provided"}</p>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Phone</label>
        <p className="text-gray-900 font-medium">{data?.phone || "Not provided"}</p>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Student Number</label>
        <p className="text-gray-900 font-medium">{data?.studentNumber || "Not provided"}</p>
      </div>
    </div>
  );

  const renderAcademicProfile = (data: any) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Program</label>
        <p className="text-gray-900 font-medium">{data?.program || "Not provided"}</p>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Academic Level</label>
        <p className="text-gray-900 font-medium">{data?.academicLevel || "Not provided"}</p>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">GPA</label>
        <p className="text-gray-900 font-medium">{data?.gpa || "Not provided"}</p>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Expected Graduation</label>
        <p className="text-gray-900 font-medium">{data?.expectedGraduation || "Not provided"}</p>
      </div>
    </div>
  );

  const renderDomainPreferences = (data: any) => (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Preferred Terms</label>
        <div className="flex flex-wrap gap-2">
          {data?.preferredTerms?.map((term: string, index: number) => (
            <span key={index} className={`px-3 py-1 rounded-full text-sm ${colorScheme.bg} ${colorScheme.textLight} border ${colorScheme.border}`}>
              {term}
            </span>
          )) || <p className="text-gray-500">No terms selected</p>}
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Course Preferences</label>
        <div className="flex flex-wrap gap-2">
          {data?.coursePreferences?.map((course: string, index: number) => (
            <span key={index} className={`px-3 py-1 rounded-full text-sm ${colorScheme.bg} ${colorScheme.textLight} border ${colorScheme.border}`}>
              {course}
            </span>
          )) || <p className="text-gray-500">No courses selected</p>}
        </div>
      </div>
    </div>
  );

  const renderPreviousExperience = (data: any) => (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Teaching Experience</label>
        <p className="text-gray-900">{data?.teachingExperience || "No teaching experience provided"}</p>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Relevant Skills</label>
        <div className="flex flex-wrap gap-2">
          {data?.skills?.map((skill: string, index: number) => (
            <span key={index} className={`px-3 py-1 rounded-full text-sm ${colorScheme.bg} ${colorScheme.textLight} border ${colorScheme.border}`}>
              {skill}
            </span>
          )) || <p className="text-gray-500">No skills listed</p>}
        </div>
      </div>
    </div>
  );

  const renderWeeklyAvailability = (data: any) => (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Unavailable Time Slots</label>
        {data?.groupedRanges && data.groupedRanges.length > 0 ? (
          <div className="space-y-2">
            {data.groupedRanges.map((range: any, index: number) => (
              <div key={index} className={`flex justify-between items-center py-2 px-3 rounded-lg ${colorScheme.bg} border ${colorScheme.border}`}>
                <span className="font-medium text-gray-700">{range.day}</span>
                <span className={`${colorScheme.textLight}`}>{range.startTime} - {range.endTime}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No unavailable time slots selected</p>
        )}
      </div>
    </div>
  );

  const renderSectionContent = (section: Section) => {
    switch (section.id) {
      case "basic-info":
        return renderBasicInfo(section.data);
      case "academic-profile":
        return renderAcademicProfile(section.data);
      case "domain-preferences":
        return renderDomainPreferences(section.data);
      case "previous-experience":
        return renderPreviousExperience(section.data);
      case "weekly-availability":
        return renderWeeklyAvailability(section.data);
      default:
        return <p className="text-gray-500">No data available</p>;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Confirm Your Application</h1>
        <p className="text-gray-600 mt-2">Review all sections before submitting your application</p>
      </div>

      {/* Application Sections */}
      <div className="space-y-4">
        {sections.map((section) => (
          <div
            key={section.id}
            className={`${colorScheme.cardBg} ${colorScheme.cardBorder} ${colorScheme.cardHover} border rounded-xl shadow-sm transition-all duration-300 overflow-hidden`}
          >
            {/* Section Header */}
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-lg ${colorScheme.bg} border ${colorScheme.border}`}>
                    {section.icon}
                  </div>
                                     <div>
                     <h3 className="text-xl font-semibold text-gray-800">{section.title}</h3>
                     <p className={`text-sm ${colorScheme.textLight}`}>{section.description}</p>
                   </div>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <button
                    onClick={() => onNavigate && onNavigate(getEditUrl(section.id) + '?fromConfirmation=true')}
                    className={`p-2 rounded-lg ${colorScheme.buttonBorder} border ${colorScheme.buttonHover} transition-colors`}
                  >
                    <Edit className={`w-4 h-4 ${colorScheme.icon}`} />
                  </button>
                  <button
                    onClick={() => toggleSection(section.id)}
                    className={`p-2 rounded-lg ${colorScheme.buttonBorder} border ${colorScheme.buttonHover} transition-colors`}
                  >
                    {section.isExpanded ? (
                      <ChevronUp className={`w-4 h-4 ${colorScheme.icon}`} />
                    ) : (
                      <ChevronDown className={`w-4 h-4 ${colorScheme.icon}`} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Section Content */}
            {section.isExpanded && (
              <div className="px-6 pb-6 border-t border-gray-100">
                <div className="pt-4">
                  {renderSectionContent(section)}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Submission Section */}
      <div className="mt-8">
        <form onSubmit={handleSubmit} className={`${colorScheme.cardBg} ${colorScheme.cardBorder} border rounded-xl shadow-sm p-6`}>
          <div className="mb-6">
            <div className="flex items-start space-x-3 mb-4">
              <Shield className={`w-6 h-6 ${colorScheme.icon} mt-1`} />
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Application Submission</h3>
                <p className="text-gray-700">
                  By submitting this application, you confirm that all information provided is accurate and complete. 
                  Once submitted, you will not be able to make changes to your application.
                </p>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-800 mb-1">Important Notice</h4>
                  <p className="text-sm text-yellow-700">
                    Please ensure all information is correct before submission. You can review and edit any section above.
                    After submission, your application will be reviewed by the academic team.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 mb-6">
            <input
              type="checkbox"
              id="confirmation"
              checked={isConfirmed}
              onChange={(e) => setIsConfirmed(e.target.checked)}
              className={`h-5 w-5 ${colorScheme.textLight} focus:ring-${isGraduate ? 'emerald' : 'cyan'}-500 border-gray-300 rounded`}
            />
            <label htmlFor="confirmation" className="text-sm text-gray-700">
              I confirm that all information provided is accurate and complete, and I understand that this application will be reviewed by the academic team.
            </label>
          </div>

          <div className="flex flex-col sm:flex-row justify-end items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="flex space-x-4">
              <button
                type="button"
                className="px-6 py-3 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors font-medium"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.setItem("taApplicationLastDraftPage", "/ta-application/confirmation");
                  }
                  window.location.href = "/ta-application";
                }}
              >
                Save Draft
              </button>
              <button
                type="submit"
                disabled={!isConfirmed}
                className={`px-8 py-3 ${colorScheme.button} text-white rounded-md disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium flex items-center space-x-2`}
              >
                <CheckSquare className="w-4 h-4" />
                <span>Submit Application</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConfirmationForm; 