import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  User, 
  GraduationCap, 
  BookOpen, 
  Briefcase, 
  Clock, 
  CheckCircle,
  Edit,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Shield,
  FileText
} from "lucide-react";
import { useTAApplicationLocal } from "@/lib/ta-workflow/useTAApplicationLocal";

// Custom Accordion Component
interface AccordionProps {
  title: string;
  icon: React.ReactNode;
  description: string;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  colorScheme: any;
}

const Accordion: React.FC<AccordionProps> = ({ 
  title, 
  icon, 
  description, 
  isExpanded, 
  onToggle, 
  children, 
  colorScheme 
}) => {
  return (
    <div className={`border border-gray-200 rounded-lg overflow-hidden ${!isExpanded ? colorScheme.bg : ''}`}>
      <button
        onClick={onToggle}
        className={`w-full px-6 py-4 flex items-center justify-between transition-all duration-200 ${
          isExpanded 
            ? 'bg-white border-b border-gray-200' 
            : `${colorScheme.bg} hover:${colorScheme.bg.replace('bg-', 'bg-opacity-80')}`
        }`}
      >
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            {icon}
            <div className="text-left">
              <h3 className={`font-semibold text-lg ${isExpanded ? 'text-gray-900' : colorScheme.textLight}`}>
                {title}
              </h3>
              <p className={`text-sm ${isExpanded ? 'text-gray-600' : colorScheme.textLight.replace('text-', 'text-opacity-80')}`}>
                {description}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {isExpanded ? (
            <ChevronUp className={`w-5 h-5 ${colorScheme.icon}`} />
          ) : (
            <ChevronDown className={`w-5 h-5 ${colorScheme.icon}`} />
          )}
        </div>
      </button>
      
      {isExpanded && (
        <div className="bg-white p-6">
          {children}
        </div>
      )}
    </div>
  );
};

interface ConfirmationFormProps {
  onSubmit?: () => void;
  onNavigate?: (path: string) => void;
}



const ConfirmationForm: React.FC<ConfirmationFormProps> = ({ onSubmit, onNavigate }) => {
  const router = useRouter();
  const { formData } = useTAApplicationLocal();
  const [isConfirmed, setIsConfirmed] = useState(false);

  // Get user roles for color scheme
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [isGraduate, setIsGraduate] = useState(false);

  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const roles = user.roles || [];
      setUserRoles(roles);
      setIsGraduate(roles.includes('grad_student'));
    } catch (error) {
      console.error('Failed to load user data from localStorage:', error);
    }
  }, []);

  // Determine color scheme based on user role
  const colorScheme = isGraduate ? {
    bg: "bg-emerald-100",
    textLight: "text-emerald-800",
    border: "border-emerald-200",
    icon: "text-emerald-600",
    button: "bg-emerald-600 hover:bg-emerald-700",
    buttonBorder: "border-emerald-600",
    buttonHover: "hover:bg-emerald-50",
    divider: "bg-emerald-600",
    cardBg: "bg-gradient-to-br from-emerald-50 to-teal-50",
    cardBorder: "border-emerald-200",
    cardHover: "hover:border-emerald-300"
  } : {
    bg: "bg-cyan-100",
    textLight: "text-cyan-800",
    border: "border-cyan-200",
    icon: "text-cyan-600",
    button: "bg-cyan-600 hover:bg-cyan-700",
    buttonBorder: "border-cyan-600",
    buttonHover: "hover:bg-cyan-50",
    divider: "bg-cyan-600",
    cardBg: "bg-gradient-to-br from-cyan-50 to-blue-50",
    cardBorder: "border-cyan-200",
    cardHover: "hover:border-cyan-300"
  };

  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['basic-info']));

  // Detect which section was edited from URL parameters
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const fromSection = urlParams.get('fromSection');
      
      if (fromSection) {
        // Map the section name to the correct ID
        const sectionMap: { [key: string]: string } = {
          'basic-info': 'basic-info',
          'academic-profile': 'academic-profile', 
          'domain-selection': 'domain-preferences',
          'previous-experience': 'previous-experience',
          'weekly-availability': 'weekly-availability'
        };
        
        const sectionId = sectionMap[fromSection];
        if (sectionId) {
          console.log(`📋 Expanding section: ${sectionId} (returned from edit)`);
          setExpandedSections(new Set([sectionId]));
        }
      }
    }
  }, []);

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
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

  const handleEditClick = (sectionId: string) => {
    const editUrl = getEditUrl(sectionId) + '?fromConfirmation=true&fromSection=' + sectionId;
    
    // Try onNavigate first, then fallback to router
    if (onNavigate) {
      onNavigate(editUrl);
    } else if (router) {
      router.push(editUrl);
    } else {
      // Fallback to window.location
      window.location.href = editUrl;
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
        <label className="text-sm font-medium text-gray-500">Student Number</label>
        <p className="text-gray-900 font-medium">{data?.studentNumber || "Not provided"}</p>
      </div>
    </div>
  );

  const renderAcademicProfile = (data: any) => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-500">Major</label>
          <p className="text-gray-900 font-medium">{data?.major || "Not provided"}</p>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-500">Year Standing</label>
          <p className="text-gray-900 font-medium">{data?.yearStanding || "Not provided"}</p>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-500">GPA</label>
          <p className="text-gray-900 font-medium">{data?.gpa || "Not provided"}</p>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-500">Percentage</label>
          <p className="text-gray-900 font-medium">{data?.percentage || "Not provided"}</p>
        </div>
      </div>
      
      {/* Documents Section */}
      {(data?.documents?.resume || data?.documents?.transcript) && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <label className="text-sm font-medium text-gray-500 mb-3 block">Uploaded Documents</label>
          <div className="space-y-2">
            {data.documents.resume && (
              <div className="flex items-center justify-between p-2 bg-green-50 border border-green-200 rounded-md">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-700">Resume: {data.documents.resume.fileName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => window.open(`/api/ta-application/document/${data.documents.resume.id}`, '_blank')}
                  className="text-xs text-blue-600 hover:text-blue-800 underline"
                >
                  View
                </button>
              </div>
            )}
            {data.documents.transcript && (
              <div className="flex items-center justify-between p-2 bg-green-50 border border-green-200 rounded-md">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-700">Transcript: {data.documents.transcript.fileName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => window.open(`/api/ta-application/document/${data.documents.transcript.id}`, '_blank')}
                  className="text-xs text-blue-600 hover:text-blue-800 underline"
                >
                  View
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const renderDomainPreferences = (data: any) => {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-500">Selected Term</label>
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
            {(data?.courseDisplayNames?.length > 0 ? data.courseDisplayNames : data?.domains?.length > 0 ? data.domains : [])?.map((course: string, index: number) => {
              const priority = data?.coursePriorities?.[index] || (index + 1);
              return (
                <span key={index} className={`px-3 py-1 rounded-full text-sm ${colorScheme.bg} ${colorScheme.textLight} border ${colorScheme.border} flex items-center gap-1`}>
                  <span className="font-bold text-xs">#{priority}</span>
                  {course}
                </span>
              );
            }) || <p className="text-gray-500">No courses selected</p>}
          </div>
        </div>
      </div>
    );
  };

  const renderPreviousExperience = (data: any) => (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Teaching Experience</label>
        <p className="text-gray-900">{data?.taSummary || "No teaching experience provided"}</p>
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
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500">Qualifications</label>
        <div className="flex flex-wrap gap-2">
          {data?.qualifications?.map((qualification: string, index: number) => (
            <span key={index} className={`px-3 py-1 rounded-full text-sm ${colorScheme.bg} ${colorScheme.textLight} border ${colorScheme.border}`}>
              {qualification}
            </span>
          )) || <p className="text-gray-500">No qualifications listed</p>}
        </div>
      </div>
    </div>
  );

  const renderWeeklyAvailability = (data: any) => {
    // Handle the new selectedRanges format
    let groupedRanges: any[] = [];
    if (data?.availability) {
      const availability = data.availability;
      
      // Check if this is the new selectedRanges format
      if (typeof availability === 'object' && Object.values(availability).some((range: any) => range && range.startTime && range.endTime)) {
        // New format: selectedRanges with startTime and endTime
        Object.values(availability).forEach((range: any) => {
          if (range && range.selected && range.startTime && range.endTime) {
            const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
            const dayName = dayNames[range.dayOfWeek] || 'unknown';
            
            groupedRanges.push({
              day: dayName.charAt(0).toUpperCase() + dayName.slice(1), // Capitalize first letter
              startTime: range.startTime,
              endTime: range.endTime
            });
          }
        });
      } else {
        // Fallback: old format with individual slots
        const dayGroups: Record<string, any[]> = {};
        Object.values(availability).forEach((slot: any) => {
          if (slot && slot.selected) {
            const day = slot.day;
            if (!dayGroups[day]) dayGroups[day] = [];
            dayGroups[day].push(slot);
          }
        });
        
        // For each day, group continuous ranges using the same logic as view application
        Object.entries(dayGroups).forEach(([day, slots]) => {
          if (slots.length === 0) return;
          // Sort slots by start time
          const sortedSlots = slots.sort((a, b) => {
            const aStart = a.time.split(' - ')[0];
            const bStart = b.time.split(' - ')[0];
            return aStart.localeCompare(bStart);
          });
          let currentRange = {
            day,
            startTime: sortedSlots[0].time.split(' - ')[0],
            endTime: sortedSlots[0].time.split(' - ')[1]
          };
          for (let i = 1; i < sortedSlots.length; i++) {
            const slot = sortedSlots[i];
            const slotStart = slot.time.split(' - ')[0];
            const slotEnd = slot.time.split(' - ')[1];
            if (slotStart === currentRange.endTime) {
              currentRange.endTime = slotEnd;
            } else {
              groupedRanges.push({ ...currentRange });
              currentRange = {
                day,
                startTime: slotStart,
                endTime: slotEnd
              };
            }
          }
          groupedRanges.push(currentRange);
        });
      }
    } else if (data?.groupedRanges) {
      groupedRanges = data.groupedRanges;
    }
    
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-500">Unavailable Time Slots</label>
          {groupedRanges && groupedRanges.length > 0 ? (
            <div className="space-y-2">
              {groupedRanges.map((range: any, index: number) => (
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
  };



  // Define sections with render functions
  const sections = [
    {
      id: "basic-info",
      title: "Basic Information",
      icon: <User className={`w-6 h-6 ${colorScheme.icon}`} />,
      description: "Personal details and contact information",
      data: formData.basicInfo,
      renderContent: renderBasicInfo
    },
    {
      id: "academic-profile",
      title: "Academic Profile",
      icon: <GraduationCap className={`w-6 h-6 ${colorScheme.icon}`} />,
      description: "Educational background and qualifications",
      data: formData.academicProfile,
      renderContent: renderAcademicProfile
    },
    {
      id: "domain-preferences",
      title: "Domain & Preferences",
      icon: <BookOpen className={`w-6 h-6 ${colorScheme.icon}`} />,
      description: "Preferred terms and course selections",
      data: formData.domainPreferences,
      renderContent: renderDomainPreferences
    },
    {
      id: "previous-experience",
      title: "Previous Experience",
      icon: <Briefcase className={`w-6 h-6 ${colorScheme.icon}`} />,
      description: "Teaching and work experience",
      data: formData.previousExperience,
      renderContent: renderPreviousExperience
    },
    {
      id: "weekly-availability",
      title: "Weekly Availability",
      icon: <Clock className={`w-6 h-6 ${colorScheme.icon}`} />,
      description: "Schedule and time commitments",
      data: formData.weeklyAvailability,
      renderContent: renderWeeklyAvailability
    }
  ];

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
          <Accordion
            key={section.id}
            title={section.title}
            icon={section.icon}
            description={section.description}
            isExpanded={expandedSections.has(section.id)}
            onToggle={() => toggleSection(section.id)}
            colorScheme={colorScheme}
          >
            <div className="space-y-4">
              {/* Edit button */}
              <div className="flex justify-end">
                <button
                  onClick={() => handleEditClick(section.id)}
                  className={`px-4 py-2 rounded-lg ${colorScheme.buttonBorder} border ${colorScheme.buttonHover} transition-colors hover:shadow-md cursor-pointer flex items-center space-x-2`}
                  title={`Edit ${section.title}`}
                  type="button"
                >
                  <Edit className={`w-4 h-4 ${colorScheme.icon}`} />
                  <span className={`text-sm ${colorScheme.textLight}`}>Edit</span>
                </button>
              </div>
              
              {/* Section content */}
              {section.renderContent(section.data)}
            </div>
          </Accordion>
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
                <CheckCircle className="w-4 h-4" />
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