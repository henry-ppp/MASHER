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
  CheckSquare
} from "lucide-react";

interface ConfirmationFormProps {
  onSubmit?: () => void;
  onNavigate?: (path: string) => void;
}

const ConfirmationForm: React.FC<ConfirmationFormProps> = ({ onSubmit, onNavigate }) => {
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("basic-info");
  const [applicationData, setApplicationData] = useState<any>({});

  useEffect(() => {
    // Mock application data - in real app, this would come from the store or API
    const mockData = {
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
      }
    };
    setApplicationData(mockData);
  }, []);

  const sections = [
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isConfirmed && onSubmit) {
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
        // Determine the correct domain based on user's primary domain
        const primaryDomain = applicationData.domainPreferences?.primaryDomain?.toLowerCase();
        if (primaryDomain) {
          if (primaryDomain.includes("computer") || primaryDomain.includes("cs")) {
            return "/ta-application/domain-selection/computer-science";
          } else if (primaryDomain.includes("math")) {
            return "/ta-application/domain-selection/mathematics";
          } else if (primaryDomain.includes("physics")) {
            return "/ta-application/domain-selection/physics";
          } else if (primaryDomain.includes("statistics")) {
            return "/ta-application/domain-selection/statistics";
          }
        }
        // Default to computer-science if no match
        return "/ta-application/domain-selection/computer-science";
      case "previous-experience":
        return "/ta-application/previous-experience";
      case "weekly-availability":
        return "/ta-application/weekly-availability";
      default:
        return "/ta-application/basic-info";
    }
  };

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

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Confirm Your Application</h1>
            <p className="text-gray-600">Review all sections before submitting your application</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Status</p>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="font-semibold text-green-600">Ready to Submit</span>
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
                <p className="text-sm text-gray-500">Review Date</p>
                <p className="font-semibold text-gray-900">Today</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Review Status</p>
              <p className="font-semibold text-blue-600">Pending Submission</p>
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
                  <CheckCircle className="w-4 h-4 text-green-500 ml-auto" />
                </button>
              ))}
            </nav>
            
            {/* Edit Section Button */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => onNavigate && onNavigate(getEditUrl(activeSection))}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50 transition-colors"
              >
                <Edit className="w-4 h-4" />
                <span>Edit {sections.find(s => s.id === activeSection)?.title}</span>
              </button>
            </div>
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

      {/* Submission Section */}
      <div className="mt-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="mb-6">
            <div className="flex items-start space-x-3 mb-4">
              <Shield className="w-6 h-6 text-blue-600 mt-1" />
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Application Submission</h3>
                <p className="text-gray-600">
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
              className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="confirmation" className="text-sm text-gray-700">
              I confirm that all information provided is accurate and complete, and I understand that this application will be reviewed by the academic team.
            </label>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <FileText className="w-4 h-4" />
              <span>Application will be reviewed within 2-3 weeks</span>
            </div>
            
            <div className="flex space-x-4">
              <button
                type="button"
                className="px-6 py-3 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors font-medium"
              >
                Save Draft
              </button>
              <button
                type="submit"
                disabled={!isConfirmed}
                className="px-8 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium flex items-center space-x-2"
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