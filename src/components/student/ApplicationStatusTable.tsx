'use client';

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import AssignmentSummaryModal from './AssignmentSummaryModal';

interface Application {
  id: string;
  status: string;
  appliedAt: string;
  term: string;
  acceptedCourses: string[];
  // ...other fields as needed
}

interface ApplicationStatusTableProps {
  onSelectTerm: (term: string) => void;
}

interface AssignmentSummary {
  courseCode: string;
  section: string;
  duty: string;
  daysMet: string;
  time: string;
  hoursPerWeek: number;
  additionalTasks: string;
}

function statusColor(status: string) {
  switch (status) {
    case 'Pending':
      return 'bg-yellow-500 text-white';
    case 'Interview':
      return 'bg-blue-500 text-white';
    case 'Assigned':
      return 'bg-green-500 text-white';
    case 'Declined':
      return 'bg-red-500 text-white';
    default:
      return 'bg-gray-200 text-gray-800';
  }
}

export default function ApplicationStatusTable({ onSelectTerm }: ApplicationStatusTableProps) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentSummary | null>(null);

  // Mock data for demonstration
  const mockApplications: Application[] = [
    {
      id: '1',
      status: 'Assigned',
      appliedAt: '2025-01-15',
      term: '2025W1',
      acceptedCourses: ['Course COM 348 LLC', 'MATH 101 L10']
    },
    {
      id: '2',
      status: 'Pending',
      appliedAt: '2025-01-20',
      term: '2025W2',
      acceptedCourses: []
    }
  ];

  // Mock assignment summary data
  const getAssignmentSummary = (courseName: string, labSection: string): AssignmentSummary => {
    if (courseName.includes('COM 348')) {
      return {
        courseCode: 'COM 348',
        section: 'LLC',
        duty: 'Course Support / Marking',
        daysMet: 'Tuesday',
        time: '12:00 PM – 2:00 PM',
        hoursPerWeek: 2,
        additionalTasks: 'Lab Prep'
      };
    } else if (courseName.includes('MATH 101')) {
      return {
        courseCode: 'MATH 101',
        section: 'L10',
        duty: 'Tutorial Support',
        daysMet: 'Thursday',
        time: '10:00 AM – 12:00 PM',
        hoursPerWeek: 2,
        additionalTasks: 'Office Hours'
      };
    }
    return {
      courseCode: courseName,
      section: labSection,
      duty: 'Course Support',
      daysMet: 'TBD',
      time: 'TBD',
      hoursPerWeek: 0,
      additionalTasks: 'TBD'
    };
  };

  // Fetch all applications for the current user
  const fetchApplications = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        // For demo purposes, use mock data when no token
        setApplications(mockApplications);
        setLoading(false);
        return;
      }
      
      // NOTE: This endpoint should return all applications, grouped by term
      const response = await fetch('/api/ta-workflow/list-applications', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        // For demo purposes, use mock data when endpoint fails
        setApplications(mockApplications);
        setLoading(false);
        return;
      }
      const data = await response.json();
      if (data.success) {
        setApplications(data.applications);
      } else {
        // For demo purposes, use mock data when API returns error
        setApplications(mockApplications);
      }
    } catch (error) {
      // For demo purposes, use mock data when fetch fails
      setApplications(mockApplications);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Group applications by term
  const groupedByTerm = applications.reduce<Record<string, Application[]>>((acc, app) => {
    if (!acc[app.term]) acc[app.term] = [];
    acc[app.term].push(app);
    return acc;
  }, {});

  const handleViewAssignment = (courseName: string, labSection: string) => {
    const summary = getAssignmentSummary(courseName, labSection);
    setSelectedAssignment(summary);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedAssignment(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
        <span className="ml-3 text-gray-600">Loading applications...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-600 text-center py-4">{error}</div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="text-gray-500 text-center py-4">No applications</div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {Object.entries(groupedByTerm).map(([term, apps]) => (
          <div
            key={term}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 cursor-pointer hover:shadow-xl transition"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-cyan-800">{term}</h3>
            </div>
            
            {apps[0].status === 'Pending' && (
              <div className="text-yellow-700 font-medium">Application pending review</div>
            )}
            
            {apps[0].status === 'Assigned' && apps[0].acceptedCourses.length > 0 && (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-3 ml-auto">
                    <Badge className={statusColor(apps[0].status)}>{apps[0].status}</Badge>
                    <button 
                      className="bg-cyan-600 hover:bg-cyan-700 text-white text-sm px-4 py-2 rounded"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTerm(term);
                      }}
                    >
                      View Application
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 font-medium text-gray-700">Course</th>
                        <th className="text-left py-2 font-medium text-gray-700">Lab Section</th>
                        <th className="text-right py-2 font-medium text-gray-700">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {apps[0].acceptedCourses.map((course, index) => {
                        // Parse course string to extract course name and lab section
                        const courseMatch = course.match(/^(.+?)\s+(.+)$/);
                        const courseName = courseMatch ? courseMatch[1] : course;
                        const labSection = courseMatch ? courseMatch[2] : '';
                        
                        return (
                          <tr key={index} className="border-b border-gray-100">
                            <td className="py-2 text-gray-800">{courseName}</td>
                            <td className="py-2 text-gray-600">{labSection}</td>
                            <td className="py-2 text-right">
                              <button 
                                className="bg-cyan-600 hover:bg-cyan-700 text-white text-xs px-3 py-1 rounded"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleViewAssignment(courseName, labSection);
                                }}
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            
            {apps[0].status === 'Assigned' && apps[0].acceptedCourses.length === 0 && (
              <div className="text-gray-500">No Assignments Yet</div>
            )}
            
            {apps[0].status !== 'Pending' && apps[0].status !== 'Assigned' && (
              <div className="text-gray-500">No Assignments Yet</div>
            )}
          </div>
        ))}
      </div>

      <AssignmentSummaryModal 
        isOpen={showModal}
        onClose={closeModal}
        assignment={selectedAssignment}
      />
    </>
  );
}
