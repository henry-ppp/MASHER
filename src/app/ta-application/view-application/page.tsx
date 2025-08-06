"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AnalyticsSidebar from "@/components/ui/updateSidebar";
import UpdateHeader from "@/components/ui/updateHeader";
import { NotificationsButton } from "@/components/NotificationsButton";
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
  MapPin,
  Award,
  Star,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
  Download,
  ArrowLeft,
  ArrowRight,
  TrendingUp,
  CalendarDays,
  Building2,
  BookOpenCheck,
  Users,
  Target,
  Zap,
  Sparkles,
  Trophy,
  BadgeCheck,
  FileCheck,
  FileX,
  FileClock
} from "lucide-react";

interface Application {
  id: string;
  status: 'draft' | 'submitted' | 'reviewed' | 'accepted' | 'rejected';
  submittedAt: string;
  term: string;
  sections: {
    basicInfo: boolean;
    academicProfile: boolean;
    domainPreferences: boolean;
    previousExperience: boolean;
    weeklyAvailability: boolean;
  };
  data: any;
}

export default function ViewApplicationPage() {
  const router = useRouter();
  
  // Local state for UI
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState<Application | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  // Load applications
  const loadApplications = async () => {
    if (!userId) return;
    
    try {
      const response = await fetch(`/api/ta-workflow/load-all-applications?userId=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setApplications(data.applications || []);
      }
    } catch (error) {
      console.error('Failed to load applications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, [userId]);

  // Determine color scheme based on user role
  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    headerGradient: "from-emerald-600 to-teal-600",
    buttonGradient: "from-emerald-500 to-teal-500",
    buttonHover: "hover:from-emerald-600 hover:to-teal-600",
    accentColor: "text-emerald-600",
    accentBg: "bg-emerald-50",
    accentBorder: "border-emerald-200",
    cardBg: "bg-gradient-to-br from-emerald-50 to-teal-50",
    cardBorder: "border-emerald-200",
    cardHover: "hover:border-emerald-300",
    successColor: "text-emerald-600",
    successBg: "bg-emerald-100",
    warningColor: "text-amber-600",
    warningBg: "bg-amber-100",
    errorColor: "text-red-600",
    errorBg: "bg-red-100",
    infoColor: "text-blue-600",
    infoBg: "bg-blue-100"
  } : {
    headerGradient: "from-cyan-600 to-cyan-700",
    buttonGradient: "from-cyan-500 to-cyan-600",
    buttonHover: "hover:from-cyan-600 hover:to-cyan-700",
    accentColor: "text-cyan-600",
    accentBg: "bg-cyan-50",
    accentBorder: "border-cyan-200",
    cardBg: "bg-gradient-to-br from-cyan-50 to-blue-50",
    cardBorder: "border-cyan-200",
    cardHover: "hover:border-cyan-300",
    successColor: "text-cyan-600",
    successBg: "bg-cyan-100",
    warningColor: "text-amber-600",
    warningBg: "bg-amber-100",
    errorColor: "text-red-600",
    errorBg: "bg-red-100",
    infoColor: "text-blue-600",
    infoBg: "bg-blue-100"
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'submitted':
        return {
          icon: <FileCheck className="w-5 h-5" />,
          color: colorScheme.infoColor,
          bg: colorScheme.infoBg,
          label: 'Submitted',
          description: 'Application submitted and under review'
        };
      case 'reviewed':
        return {
          icon: <Eye className="w-5 h-5" />,
          color: colorScheme.warningColor,
          bg: colorScheme.warningBg,
          label: 'Reviewed',
          description: 'Application has been reviewed'
        };
      case 'accepted':
        return {
          icon: <Trophy className="w-5 h-5" />,
          color: colorScheme.successColor,
          bg: colorScheme.successBg,
          label: 'Accepted',
          description: 'Application accepted!'
        };
      case 'rejected':
        return {
          icon: <XCircle className="w-5 h-5" />,
          color: colorScheme.errorColor,
          bg: colorScheme.errorBg,
          label: 'Rejected',
          description: 'Application was not accepted'
        };
      case 'draft':
        return {
          icon: <FileClock className="w-5 h-5" />,
          color: colorScheme.warningColor,
          bg: colorScheme.warningBg,
          label: 'Draft',
          description: 'Application in progress'
        };
      default:
        return {
          icon: <AlertCircle className="w-5 h-5" />,
          color: colorScheme.errorColor,
          bg: colorScheme.errorBg,
          label: 'Unknown',
          description: 'Status unknown'
        };
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCompletionPercentage = (sections: any, status?: string) => {
    // Use the same logic as the progress bar for consistency
    const sectionOrder = ['basicInfo', 'academicProfile', 'domainPreferences', 'previousExperience', 'weeklyAvailability'];
    let completedCount = 0;
    
    sectionOrder.forEach(sectionKey => {
      let completed = sections[sectionKey];
      
      // Special handling for weekly availability in draft applications
      if (sectionKey === 'weeklyAvailability' && status === 'draft') {
        completed = false; // Always show as incomplete for draft applications
      }
      
      if (completed) {
        completedCount++;
      }
    });
    
    return Math.round((completedCount / sectionOrder.length) * 100);
  };

  const getProgramLevelDisplay = (programLevel: string) => {
    switch (programLevel) {
      case 'masters':
        return 'Graduate Student';
      case 'undergrad':
        return 'Undergraduate Student';
      default:
        return programLevel;
    }
  };


  const handleViewApplication = (application: Application) => {
    setSelectedApplication(application);
    setViewMode('detail');
  };

  const handleBackToList = () => {
    setViewMode('list');
    setSelectedApplication(null);
  };

  const handleDeleteApplication = (application: Application) => {
    setApplicationToDelete(application);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!applicationToDelete || !userId) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/ta-workflow/delete-application?applicationId=${applicationToDelete.id}&userId=${userId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        // Remove from local state
        setApplications(prev => prev.filter(app => app.id !== applicationToDelete.id));
        setShowDeleteModal(false);
        setApplicationToDelete(null);
        
        // If we're currently viewing the deleted application, go back to list view
        if (selectedApplication && selectedApplication.id === applicationToDelete.id) {
          setSelectedApplication(null);
          setViewMode('list');
        }
        
        // Refresh the applications data
        await loadApplications();
        
        // Show success message
        console.log('Application deleted successfully');
      } else {
        const errorData = await response.json();
        console.error('Failed to delete application:', errorData.error);
        alert('Failed to delete application. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting application:', error);
      alert('Failed to delete application. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setApplicationToDelete(null);
  };

  const handleBackToDashboard = () => {
    router.push("/dashboard");
  };

  if (isLoading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <AnalyticsSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Loading your applications...</p>
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === 'detail' && selectedApplication) {
    return (
      <div className="flex h-screen overflow-hidden">
        <AnalyticsSidebar />
        <div className="flex-1 flex flex-col relative">
          <UpdateHeader 
            heading="Application Details"
            subheading={`Submitted on ${formatDate(selectedApplication.submittedAt)}`}
          />
          
          <main className="flex-1 overflow-y-auto relative z-10">
            <div className="p-8">
              <div className="max-w-6xl mx-auto">
                {/* Back Button */}
                <div className="mb-6">
                  <button
                    onClick={handleBackToList}
                    className={`inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r ${colorScheme.buttonGradient} text-white rounded-lg ${colorScheme.buttonHover} transition-all duration-200 shadow-md font-medium`}
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Applications</span>
                  </button>
                </div>
                
                {/* Application Header */}
                <div className={`${colorScheme.cardBg} ${colorScheme.cardBorder} border rounded-2xl p-8 mb-8`}>
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-3xl font-bold text-gray-800 mb-2">TA Application</h2>
                      <p className="text-gray-600 text-lg">Term: {selectedApplication.term}</p>
                    </div>
                    <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full ${getStatusConfig(selectedApplication.status).bg} ${getStatusConfig(selectedApplication.status).color}`}>
                      {getStatusConfig(selectedApplication.status).icon}
                      <span className="font-semibold">{getStatusConfig(selectedApplication.status).label}</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className={`w-16 h-16 mx-auto mb-3 rounded-full ${colorScheme.accentBg} flex items-center justify-center`}>
                        <Calendar className={`w-8 h-8 ${colorScheme.accentColor}`} />
                      </div>
                      <h3 className="font-semibold text-gray-800">Submitted</h3>
                      <p className="text-gray-600">{formatDate(selectedApplication.submittedAt)}</p>
                    </div>
                    <div className="text-center">
                      <div className={`w-16 h-16 mx-auto mb-3 rounded-full ${colorScheme.accentBg} flex items-center justify-center`}>
                        <Target className={`w-8 h-8 ${colorScheme.accentColor}`} />
                      </div>
                      <h3 className="font-semibold text-gray-800">Completion</h3>
                      <p className="text-gray-600">{getCompletionPercentage(selectedApplication.sections, selectedApplication.status)}% Complete</p>
                    </div>
                    <div className="text-center">
                      <div className={`w-16 h-16 mx-auto mb-3 rounded-full ${colorScheme.accentBg} flex items-center justify-center`}>
                        <FileText className={`w-8 h-8 ${colorScheme.accentColor}`} />
                      </div>
                      <h3 className="font-semibold text-gray-800">Application ID</h3>
                      <p className="text-gray-600 font-mono text-sm">{selectedApplication.id.slice(0, 8)}...</p>
                    </div>
                  </div>
                </div>

                {/* Application Content */}
                <div className="grid grid-cols-1 gap-8">
                  {/* Content */}
                  <div className="lg:col-span-4">
                    <div className={`${colorScheme.cardBg} ${colorScheme.cardBorder} border rounded-2xl p-8`}>
                      <div className="space-y-8">
                        {/* Basic Information */}
                        <div>
                          <div className="flex items-center space-x-3 mb-6">
                            <div className={`w-10 h-10 rounded-full ${colorScheme.accentBg} flex items-center justify-center`}>
                              <User className={`w-5 h-5 ${colorScheme.accentColor}`} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800">Basic Information</h3>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
                              <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                              <p className="text-lg font-semibold text-gray-900">
                                {selectedApplication.data.basicInfo.firstName} {selectedApplication.data.basicInfo.lastName}
                              </p>
          </div>
          <div>
                              <label className="block text-sm font-medium text-gray-500 mb-1">Student Number</label>
                              <p className="text-lg font-semibold text-gray-900">{selectedApplication.data.basicInfo.studentNumber}</p>
          </div>
          <div>
                              <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                              <p className="text-gray-900">{selectedApplication.data.basicInfo.email}</p>
          </div>

        </div>
      </div>

                        {/* Academic Profile */}
                        <div>
                          <div className="flex items-center space-x-3 mb-6">
                            <div className={`w-10 h-10 rounded-full ${colorScheme.accentBg} flex items-center justify-center`}>
                              <GraduationCap className={`w-5 h-5 ${colorScheme.accentColor}`} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800">Academic Profile</h3>
    </div>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Program Level</label>
            <p className="text-lg font-semibold text-gray-900">{getProgramLevelDisplay(selectedApplication.data.academicProfile.programLevel)}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Year Standing</label>
            <p className="text-gray-900">{selectedApplication.data.academicProfile.yearStanding}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Major</label>
            <p className="text-gray-900">{selectedApplication.data.academicProfile.major}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">GPA</label>
            <p className="text-lg font-semibold text-gray-900">{selectedApplication.data.academicProfile.gpa}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Percentage</label>
            <p className="text-lg font-semibold text-gray-900">{selectedApplication.data.academicProfile.percentage}</p>
          </div>
          {selectedApplication.data.academicProfile.department && (
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Department</label>
              <p className="text-gray-900">{selectedApplication.data.academicProfile.department}</p>
            </div>
          )}
        </div>
        
        {/* Documents Section */}
        <div className="pt-4 border-t border-gray-200">
          <label className="block text-sm font-medium text-gray-500 mb-3">Uploaded Documents</label>
          <div className="space-y-2">
            {selectedApplication.data.academicProfile.documents?.resume ? (
              <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-md">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-700">Resume: {selectedApplication.data.academicProfile.documents.resume.fileName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => window.open(`/api/ta-application/document/${selectedApplication.data.academicProfile.documents.resume.id}`, '_blank')}
                  className="text-xs text-blue-600 hover:text-blue-800 underline"
                >
                  View
                </button>
              </div>
            ) : (
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                <span className="text-sm text-gray-500">No resume uploaded</span>
              </div>
            )}
            {selectedApplication.data.academicProfile.documents?.transcript ? (
              <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-md">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-700">Transcript: {selectedApplication.data.academicProfile.documents.transcript.fileName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => window.open(`/api/ta-application/document/${selectedApplication.data.academicProfile.documents.transcript.id}`, '_blank')}
                  className="text-xs text-blue-600 hover:text-blue-800 underline"
                >
                  View
                </button>
              </div>
            ) : (
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                <span className="text-sm text-gray-500">No transcript uploaded</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>

                                                 {/* Domain Preferences */}
                         <div>
                           <div className="flex items-center space-x-3 mb-6">
                             <div className={`w-10 h-10 rounded-full ${colorScheme.accentBg} flex items-center justify-center`}>
                               <BookOpen className={`w-5 h-5 ${colorScheme.accentColor}`} />
                             </div>
                             <h3 className="text-xl font-bold text-gray-800">Domain & Preferences</h3>
                           </div>
    <div className="space-y-6">
          <div>
                               <label className="block text-sm font-medium text-gray-500 mb-3">Selected Term</label>
                               <div className="flex flex-wrap gap-3">
                                 {selectedApplication.data.domainPreferences.preferredTerms.map((term: string, idx: number) => (
                                   <div key={idx} className={`px-4 py-2 bg-gradient-to-r ${colorScheme.buttonGradient} text-white rounded-lg font-semibold shadow-md`}>
                                     <div className="flex items-center space-x-2">
                                       <CalendarDays className="w-4 h-4" />
                                       <span>{term}</span>
                                     </div>
          </div>
              ))}
            </div>
          </div>
          <div>
                               <label className="block text-sm font-medium text-gray-500 mb-3">Course Preferences</label>
                               <div className="space-y-3">
                                 {selectedApplication.data.domainPreferences.courseDisplayNames.map((course: string, idx: number) => (
                                   <div key={idx} className={`p-4 border-2 ${colorScheme.cardBorder} rounded-xl bg-white shadow-sm hover:shadow-md transition-all duration-200`}>
                                     <div className="flex items-center justify-between">
                                       <div className="flex items-center space-x-4">
                                         <div className={`w-8 h-8 rounded-full ${colorScheme.accentBg} flex items-center justify-center`}>
                                           <span className={`text-sm font-bold ${colorScheme.accentColor}`}>
                                             {selectedApplication.data.domainPreferences.coursePriorities[idx]}
                                           </span>
                                         </div>
                                         <div>
                                           <h4 className="font-semibold text-gray-800 text-lg">{course}</h4>
                                           <p className="text-gray-500 text-sm">Priority {selectedApplication.data.domainPreferences.coursePriorities[idx]} choice</p>
                                         </div>
                                       </div>
                                       <div className={`px-3 py-1 rounded-full ${colorScheme.accentBg} ${colorScheme.accentColor} text-sm font-medium`}>
                                         #{selectedApplication.data.domainPreferences.coursePriorities[idx]}
                                       </div>
                                     </div>
                                   </div>
              ))}
            </div>
          </div>
        </div>
      </div>

                                                 {/* Previous Experience */}
                         <div>
                           <div className="flex items-center space-x-3 mb-6">
                             <div className={`w-10 h-10 rounded-full ${colorScheme.accentBg} flex items-center justify-center`}>
                               <Briefcase className={`w-5 h-5 ${colorScheme.accentColor}`} />
                             </div>
                             <h3 className="text-xl font-bold text-gray-800">Previous Experience</h3>
    </div>
    <div className="space-y-6">
        <div>
                               <label className="block text-sm font-medium text-gray-500 mb-3">Teaching Experience Summary</label>
                               <div className={`p-6 border-2 ${colorScheme.cardBorder} rounded-xl bg-white shadow-sm`}>
                                 <div className="flex items-start space-x-3">
                                   <div className={`w-8 h-8 rounded-full ${colorScheme.accentBg} flex items-center justify-center flex-shrink-0 mt-1`}>
                                     <FileText className={`w-4 h-4 ${colorScheme.accentColor}`} />
                                   </div>
                                   <div className="flex-1">
                                     <p className="text-gray-800 leading-relaxed text-lg">{selectedApplication.data.previousExperience.taSummary}</p>
                                   </div>
                                 </div>
                               </div>
        </div>
                             {selectedApplication.data.previousExperience.skills.length > 0 && (
        <div>
                                 <label className="block text-sm font-medium text-gray-500 mb-3">Skills & Expertise</label>
                                 <div className="flex flex-wrap gap-3">
                                   {selectedApplication.data.previousExperience.skills.map((skill: string, idx: number) => (
                                     <div key={idx} className={`px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg font-medium shadow-md flex items-center space-x-2`}>
                                       <Star className="w-4 h-4" />
                                       <span>{skill}</span>
                                     </div>
            ))}
          </div>
        </div>
                             )}
                             {selectedApplication.data.previousExperience.qualifications.length > 0 && (
        <div>
                                 <label className="block text-sm font-medium text-gray-500 mb-3">Qualifications & Certifications</label>
                                 <div className="flex flex-wrap gap-3">
                                   {selectedApplication.data.previousExperience.qualifications.map((qual: string, idx: number) => (
                                     <div key={idx} className={`px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg font-medium shadow-md flex items-center space-x-2`}>
                                       <Award className="w-4 h-4" />
                                       <span>{qual}</span>
                                     </div>
            ))}
          </div>
        </div>
                             )}
                             {selectedApplication.data.previousExperience.relevantCourses.length > 0 && (
        <div>
                                 <label className="block text-sm font-medium text-gray-500 mb-3">Relevant Course Experience</label>
                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                   {selectedApplication.data.previousExperience.relevantCourses.map((course: string, idx: number) => (
                                     <div key={idx} className={`p-3 border-2 ${colorScheme.cardBorder} rounded-lg bg-white shadow-sm hover:shadow-md transition-all duration-200`}>
                                       <div className="flex items-center space-x-2">
                                         <BookOpenCheck className="w-4 h-4 text-pink-600" />
                                         <span className="font-medium text-gray-800">{course}</span>
                                       </div>
                                     </div>
            ))}
          </div>
        </div>
                             )}
      </div>
    </div>

                                                 {/* Weekly Availability */}
                         <div>
                           <div className="flex items-center space-x-3 mb-6">
                             <div className={`w-10 h-10 rounded-full ${colorScheme.accentBg} flex items-center justify-center`}>
                               <Clock className={`w-5 h-5 ${colorScheme.accentColor}`} />
                             </div>
                             <h3 className="text-xl font-bold text-gray-800">Weekly Availability</h3>
                           </div>
                           <div>
                             <div className="flex items-center justify-between mb-4">
                               <label className="block text-sm font-medium text-gray-500">Weekly Schedule</label>
                               {(() => {
                                 const availabilityBlocks = selectedApplication.data.availabilityBlocks || [];
                                 if (availabilityBlocks.length === 0) return null;
                                 
                                 const availabilityByDay = {};
                                 availabilityBlocks.forEach((block: any) => {
                                   if (!availabilityByDay[block.dayOfWeek]) {
                                     availabilityByDay[block.dayOfWeek] = [];
                                   }
                                   availabilityByDay[block.dayOfWeek].push(block);
                                 });
                                 
                                 const totalHours = availabilityBlocks.reduce((total: number, block: any) => {
                                   const [startHour, startMin] = block.startTime.split(':').map(Number);
                                   const [endHour, endMin] = block.endTime.split(':').map(Number);
                                   const startMinutes = startHour * 60 + startMin;
                                   const endMinutes = endHour * 60 + endMin;
                                   return total + (endMinutes - startMinutes) / 60;
                                 }, 0);
                                 
                                 const availableDays = Object.keys(availabilityByDay).length;
                                 const avgHoursPerDay = availableDays > 0 ? (totalHours / availableDays).toFixed(1) : 0;
                                 
                                 return (
                                   <div className={`px-3 py-1 rounded-full ${colorScheme.successBg} ${colorScheme.successColor} font-semibold text-sm`}>
                                     {availableDays} days • {avgHoursPerDay}h/day
                                   </div>
                                 );
                               })()}
                             </div>
                             <div className={`p-6 border-2 ${colorScheme.cardBorder} rounded-xl bg-white shadow-sm`}>
                               {(() => {
                                 // Get the availability blocks from the database data
                                 const availabilityBlocks = selectedApplication.data.availabilityBlocks || [];
                                 
                                 if (availabilityBlocks.length === 0) {
                                   return (
                                     <div className="text-center py-8">
                                       <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center`}>
                                         <XCircle className={`w-8 h-8 text-red-600`} />
                                       </div>
                                       <h4 className="text-lg font-semibold text-gray-800 mb-2">No Availability Data</h4>
                                       <p className="text-gray-600">No weekly availability information has been recorded.</p>
                                     </div>
                                   );
                                 }
                                 
                                 const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                                 const dayShortNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                                 
                                 // Group availability blocks by day
                                 const availabilityByDay = {};
                                 availabilityBlocks.forEach((block: any) => {
                                   if (!availabilityByDay[block.dayOfWeek]) {
                                     availabilityByDay[block.dayOfWeek] = [];
                                   }
                                   availabilityByDay[block.dayOfWeek].push(block);
                                 });
                                 
                                 // Format time for display
                                 const formatTime = (timeString: string) => {
                                   const [hours, minutes] = timeString.split(':');
                                   const hour = parseInt(hours);
                                   const ampm = hour >= 12 ? 'PM' : 'AM';
                                   const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
                                   return `${displayHour}:${minutes} ${ampm}`;
                                 };
                                 
                                 return (
                                   <div className="space-y-6">
                                     
                                     {/* Weekly Calendar Grid */}
                                     <div className="grid grid-cols-7 gap-3">
                                       {dayShortNames.map((dayName, dayIndex) => {
                                         const dayBlocks = availabilityByDay[dayIndex] || [];
                                         const isAvailable = dayBlocks.length > 0;
                                         
                                         return (
                                           <div key={dayIndex} className="text-center">
                                             {/* Day Header */}
                                             <div className={`font-semibold text-sm mb-2 p-2 rounded-lg ${
                                               isAvailable 
                                                 ? `${colorScheme.accentBg} ${colorScheme.accentColor}` 
                                                 : 'bg-gray-100 text-gray-500'
                                             }`}>
                                               {dayName}
                                             </div>
                                             
                                             {/* Time Slots */}
                                             <div className="space-y-1">
                                               {isAvailable ? (
                                                 dayBlocks.map((block: any, blockIndex: number) => (
                                                   <div key={blockIndex} className={`p-2 rounded-lg text-xs font-medium border-2 ${colorScheme.successBg} ${colorScheme.successColor} border-green-300`}>
                                                     <div className="font-bold">
                                                       {formatTime(block.startTime)}
                                                     </div>
                                                     <div className="text-xs opacity-75">
                                                       to {formatTime(block.endTime)}
                                                     </div>
                                                   </div>
                                                 ))
                                               ) : (
                                                 <div className="p-2 rounded-lg text-xs font-medium bg-red-50 text-red-700 border-2 border-red-200">
                                                   <div className="font-bold">Unavailable</div>
                                                   <div className="text-xs opacity-75">All day</div>
                                                 </div>
                                               )}
                                             </div>
                                           </div>
                                         );
                                       })}
                                     </div>
                                     
                                     {/* Legend and Summary */}
                                     <div className="pt-4 border-t border-gray-200">
                                       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                         <div className="flex items-center space-x-6 text-sm">
                                           <div className="flex items-center space-x-2">
                                             <div className={`w-3 h-3 rounded-full ${colorScheme.successBg} border-2 border-green-300`}></div>
                                             <span className="text-gray-600">Available</span>
                                           </div>

                                           <div className="flex items-center space-x-2">
                                             <div className="w-3 h-3 rounded-full bg-red-50 border-2 border-red-200"></div>
                                             <span className="text-gray-600">Unavailable</span>
                                           </div>
                                         </div>
                                         <div className="text-sm text-gray-600">
                                           <span className="font-medium">{availabilityBlocks.length}</span> time blocks across <span className="font-medium">{Object.keys(availabilityByDay).length}</span> days
                                         </div>
                                       </div>
                                     </div>
                                   </div>
                                 );
                               })()}
                             </div>
                           </div>
                         </div>
                      </div>
                    </div>
                  </div>

                  {/* Delete Button */}
                  <div className="mt-8 lg:col-span-4">
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-200 shadow-lg">
                      {/* Background Pattern */}
                      <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-red-300 rounded-full -translate-y-16 translate-x-16"></div>
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-red-400 rounded-full translate-y-12 -translate-x-12"></div>
                      </div>
                      
                      <div className="relative p-8">
                        <div className="flex items-start space-x-4 mb-6">
                          <div className="flex-shrink-0">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg">
                              <AlertCircle className="w-8 h-8 text-white" />
                            </div>
                          </div>
                          <div className="flex-1">
                            <h4 className="text-2xl font-bold text-gray-900 mb-2">Danger Zone</h4>
                            <p className="text-gray-700 leading-relaxed">
                              This action will permanently delete your application and all associated data. 
                              This process cannot be undone and will remove your application from the system.
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                              <span>Permanent deletion</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                              <span>No recovery possible</span>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => handleDeleteApplication(selectedApplication)}
                            className="group relative px-8 py-4 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border-2 border-red-600 hover:border-red-700 overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-red-700 to-red-800 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="relative flex items-center space-x-3">
                              <XCircle className="w-5 h-5" />
                              <span>Delete Application</span>
                            </div>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>

          {/* Delete Confirmation Modal */}
          {showDeleteModal && applicationToDelete && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
                <div className="text-center">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-full ${colorScheme.errorBg} flex items-center justify-center`}>
                    <AlertCircle className={`w-8 h-8 ${colorScheme.errorColor}`} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Delete Application</h3>
                  <p className="text-gray-600 mb-6">
                    Are you sure you want to delete this application? This action cannot be undone and all data will be permanently removed.
                  </p>
                  <div className="flex space-x-4">
                    <button
                      onClick={handleCancelDelete}
                      disabled={isDeleting}
                      className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmDelete}
                      disabled={isDeleting}
                      className={`flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 ${isDeleting ? 'cursor-not-allowed' : ''}`}
                    >
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
      </div>
    </div>
  );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <AnalyticsSidebar />
      <div className="flex-1 flex flex-col relative">
        <UpdateHeader 
          heading="My Applications"
          subheading="Track and manage your TA applications"
        />
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            <div className="max-w-7xl mx-auto">
              
              {/* Stats Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className={`${colorScheme.cardBg} ${colorScheme.cardBorder} border rounded-2xl p-6`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Total Applications</p>
                      <p className="text-3xl font-bold text-gray-800">{applications.length}</p>
                    </div>
                    <div className={`w-12 h-12 rounded-full ${colorScheme.accentBg} flex items-center justify-center`}>
                      <FileText className={`w-6 h-6 ${colorScheme.accentColor}`} />
                    </div>
                  </div>
                </div>
                
                <div className={`${colorScheme.cardBg} ${colorScheme.cardBorder} border rounded-2xl p-6`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Submitted</p>
                      <p className="text-3xl font-bold text-gray-800">
                        {applications.filter(app => app.status === 'submitted').length}
                      </p>
                    </div>
                    <div className={`w-12 h-12 rounded-full ${colorScheme.infoBg} flex items-center justify-center`}>
                      <FileCheck className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
              </div>

                <div className={`${colorScheme.cardBg} ${colorScheme.cardBorder} border rounded-2xl p-6`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Accepted</p>
                      <p className="text-3xl font-bold text-gray-800">
                        {applications.filter(app => app.status === 'accepted').length}
                      </p>
                    </div>
                    <div className={`w-12 h-12 rounded-full ${colorScheme.successBg} flex items-center justify-center`}>
                      <Trophy className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </div>

                <div className={`${colorScheme.cardBg} ${colorScheme.cardBorder} border rounded-2xl p-6`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Drafts</p>
                      <p className="text-3xl font-bold text-gray-800">
                        {applications.filter(app => app.status === 'draft').length}
                      </p>
                    </div>
                    <div className={`w-12 h-12 rounded-full ${colorScheme.warningBg} flex items-center justify-center`}>
                      <FileClock className="w-6 h-6 text-amber-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Applications List */}
              {applications.length === 0 ? (
                <div className={`${colorScheme.cardBg} ${colorScheme.cardBorder} border rounded-2xl p-12 text-center`}>
                  <div className={`w-24 h-24 mx-auto mb-6 rounded-full ${colorScheme.accentBg} flex items-center justify-center`}>
                    <FileText className={`w-12 h-12 ${colorScheme.accentColor}`} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">No Applications Yet</h3>
                  <p className="text-gray-600 mb-6">You haven't submitted any TA applications yet.</p>
                  <button
                    onClick={() => router.push('/ta-application')}
                    className={`px-6 py-3 bg-gradient-to-r ${colorScheme.buttonGradient} text-white rounded-lg ${colorScheme.buttonHover} transition-all duration-200 shadow-md font-medium`}
                  >
                    Start Your First Application
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {applications.map((application) => {
                    const statusConfig = getStatusConfig(application.status);
                    return (
                      <div
                        key={application.id}
                        className={`${colorScheme.cardBg} ${colorScheme.cardBorder} ${colorScheme.cardHover} border rounded-2xl p-6 transition-all duration-300 cursor-pointer group hover:shadow-xl`}
                        onClick={() => handleViewApplication(application)}
                      >
                        {/* Header */}
                        <div className="flex items-center justify-between mb-4">
                          <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full ${statusConfig.bg} ${statusConfig.color}`}>
                            {statusConfig.icon}
                            <span className="font-semibold text-sm">{statusConfig.label}</span>
                          </div>
                          <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteApplication(application);
                              }}
                              className="p-1 rounded-full hover:bg-red-100 text-red-500 hover:text-red-600 transition-colors"
                              title="Delete application"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                            <Eye className="w-5 h-5 text-gray-400" />
                          </div>
                        </div>

                        {/* Content */}
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-xl font-bold text-gray-800 mb-1">TA Application</h3>
                            <p className="text-gray-600">Term: {application.term}</p>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-500">Submitted</span>
                              <span className="font-medium">{formatDate(application.submittedAt)}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-500">Completion</span>
                              <span className="font-medium">{getCompletionPercentage(application.sections, application.status)}%</span>
                            </div>
                          </div>

                          {/* Dynamic Progress Bar */}
                          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div className="flex h-full">
                              {(() => {
                                // Define the correct order of sections
                                const sectionOrder = ['basicInfo', 'academicProfile', 'domainPreferences', 'previousExperience', 'weeklyAvailability'];
                                
                                
                                
                                return sectionOrder.map((sectionKey, index) => {
                                  let completed = application.sections[sectionKey];
                                  
                                  // Special handling for weekly availability in draft applications
                                  if (sectionKey === 'weeklyAvailability' && application.status === 'draft') {
                                    completed = false; // Always show as incomplete for draft applications
                                  }
                                  const getSectionDisplayName = (sectionKey: string) => {
                                    switch (sectionKey) {
                                      case 'basicInfo': return 'Basic';
                                      case 'academicProfile': return 'Academic';
                                      case 'domainPreferences': return 'Domain';
                                      case 'previousExperience': return 'Previous';
                                      case 'weeklyAvailability': return 'Weekly';
                                      default: return sectionKey.replace(/([A-Z])/g, ' $1').trim().split(' ')[0];
                                    }
                                  };
                                  

                                  
                                  return (
                                    <div
                                      key={sectionKey}
                                      className={`flex-1 transition-all duration-300 ${
                                        completed 
                                          ? `bg-gradient-to-r ${colorScheme.buttonGradient}` 
                                          : 'bg-gray-300'
                                      } ${index === 0 ? 'rounded-l-full' : ''} ${
                                        index === sectionOrder.length - 1 ? 'rounded-r-full' : ''
                                      }`}
                                      title={`${getSectionDisplayName(sectionKey)}: ${completed ? 'Completed' : 'Incomplete'}`}
                                    />
                                  );
                                });
                              })()}
                            </div>
                          </div>

                          {/* Sections Status */}
                          <div className="grid grid-cols-5 gap-1">
                            {(() => {
                              // Define the correct order of sections (same as progress bar)
                              const sectionOrder = ['basicInfo', 'academicProfile', 'domainPreferences', 'previousExperience', 'weeklyAvailability'];
                              

                              
                              return sectionOrder.map((sectionKey) => {
                                let completed = application.sections[sectionKey];
                                
                                // Special handling for weekly availability in draft applications
                                if (sectionKey === 'weeklyAvailability' && application.status === 'draft') {
                                  completed = false; // Always show as incomplete for draft applications
                                }
                                const getSectionDisplayName = (sectionKey: string) => {
                                  switch (sectionKey) {
                                    case 'basicInfo': return 'Basic';
                                    case 'academicProfile': return 'Academic';
                                    case 'domainPreferences': return 'Domain';
                                    case 'previousExperience': return 'Previous';
                                    case 'weeklyAvailability': return 'Weekly';
                                    default: return sectionKey.replace(/([A-Z])/g, ' $1').trim().split(' ')[0];
                                  }
                                };
                                

                                
                                return (
                                  <div key={sectionKey} className="text-center">
                                    <div className={`w-6 h-6 mx-auto rounded-full flex items-center justify-center ${
                                      completed ? 'bg-green-100' : 'bg-red-100'
                                    }`}>
                                      {completed ? (
                                        <CheckCircle2 className="w-3 h-3 text-green-600" />
                                      ) : (
                                        <XCircle className="w-3 h-3 text-red-600" />
                                      )}
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1 font-medium">
                                      {getSectionDisplayName(sectionKey)}
                                    </p>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        </div>

                        {/* Footer */}
                        <div className="mt-6 pt-4 border-t border-gray-200">
                          <p className="text-sm text-gray-500">{statusConfig.description}</p>
                          
                          {/* Continue Application Button for Drafts */}
                          {application.status === 'draft' && (
                            <div className="mt-4">
                              <button
                                onClick={() => {
                                  // Store the application ID in localStorage so the main page knows to continue this draft
                                  localStorage.setItem('taApplicationData', JSON.stringify({
                                    applicationId: application.id,
                                    status: 'draft'
                                  }));
                                  router.push('/ta-application/basic-info');
                                }}
                                className={`w-full px-4 py-2 bg-gradient-to-r ${colorScheme.buttonGradient} text-white rounded-lg ${colorScheme.buttonHover} transition-all duration-200 shadow-md font-medium flex items-center justify-center space-x-2`}
                              >
                                <span>Continue Application</span>
                                <ArrowRight className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-12 text-center space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={() => router.push('/ta-application')}
                    className={`px-8 py-3 bg-gradient-to-r ${colorScheme.buttonGradient} text-white rounded-lg ${colorScheme.buttonHover} transition-all duration-200 shadow-md font-medium`}
                  >
                    Back to Application
                  </button>
                  <button
                    onClick={handleBackToDashboard}
                    className={`px-8 py-3 bg-gradient-to-r ${colorScheme.buttonGradient} text-white rounded-lg ${colorScheme.buttonHover} transition-all duration-200 shadow-md font-medium`}
                  >
                    Back to Dashboard
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && applicationToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="text-center">
              <div className={`w-16 h-16 mx-auto mb-4 rounded-full ${colorScheme.errorBg} flex items-center justify-center`}>
                <AlertCircle className={`w-8 h-8 ${colorScheme.errorColor}`} />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Delete Application</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete this application? This action cannot be undone and all data will be permanently removed.
              </p>
              <div className="flex space-x-4">
                <button
                  onClick={handleCancelDelete}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className={`flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 ${isDeleting ? 'cursor-not-allowed' : ''}`}
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 