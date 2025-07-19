'use client';

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';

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
    <div className="space-y-6">
      {Object.entries(groupedByTerm).map(([term, apps]) => (
        <div
          key={term}
          className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 cursor-pointer hover:shadow-xl transition"
          onClick={() => onSelectTerm(term)}
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-bold text-cyan-800">{term} Application</h3>
            <Badge className={statusColor(apps[0].status)}>{apps[0].status}</Badge>
          </div>
          <div className="ml-2">
            {apps[0].status === 'Pending' && (
              <div className="text-yellow-700 font-medium">Application pending review</div>
            )}
            {apps[0].status === 'Assigned' && apps[0].acceptedCourses.length > 0 && (
              <div>
                <div className="font-semibold text-gray-700 mb-1">Accepted Courses/Sections:</div>
                <ul className="list-disc list-inside text-gray-700">
                  {apps[0].acceptedCourses.map((course) => (
                    <li key={course}>{course}</li>
                  ))}
                </ul>
              </div>
            )}
            {apps[0].status === 'Assigned' && apps[0].acceptedCourses.length === 0 && (
              <div className="text-gray-500">No Assignments Yet</div>
            )}
            {apps[0].status !== 'Pending' && apps[0].status !== 'Assigned' && (
              <div className="text-gray-500">No Assignments Yet</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
