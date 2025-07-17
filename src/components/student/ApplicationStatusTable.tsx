'use client';

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';

//Gets the current date for date calculation
const today = new Date();

interface Application {
  id: string;
  status: string;
  appliedAt: string;
  formDataPreview: {
    major: string;
    programLevel: string;
    gpa: string;
    domains: string[];
    preferredTerms: string[];
  };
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

export default function ApplicationStatusTable({ previewCount = 3 }: { previewCount?: number }) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        setError('No authentication token found');
        return;
      }

      const response = await fetch('/api/ta-workflow/list-applications?limit=10', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch applications');
      }

      const data = await response.json();
      if (data.success) {
        setApplications(data.applications.slice(0, previewCount));
      } else {
        setError(data.error || 'Failed to load applications');
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [previewCount]);

  const handleDeleteApplication = async (applicationId: string) => {
    try {
      setDeletingId(applicationId);
      const token = localStorage.getItem('token');
      if (!token) {
        setError('No authentication token found');
        return;
      }

      const response = await fetch(`/api/ta-workflow/delete-application?applicationId=${applicationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete application');
      }

      const data = await response.json();
      if (data.success) {
        // Refresh the applications list
        await fetchApplications();
      } else {
        setError(data.error || 'Failed to delete application');
      }
    } catch (error) {
      console.error('Error deleting application:', error);
      setError(error instanceof Error ? error.message : 'Failed to delete application');
    } finally {
      setDeletingId(null);
      setShowDeleteConfirm(null);
    }
  };

  if (typeof previewCount !== 'number' || previewCount <= 0) return null;
  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 h-full">
        <h3 className="text-lg font-bold mb-2 text-cyan-800">Recent Applications</h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
          <span className="ml-3 text-gray-600">Loading applications...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 h-full">
        <h3 className="text-lg font-bold mb-2 text-cyan-800">Recent Applications</h3>
        <div className="text-red-600 text-center py-4">{error}</div>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 h-full">
        <h3 className="text-lg font-bold mb-2 text-cyan-800">Recent Applications</h3>
        <div className="text-gray-500 text-center py-4">No applications found</div>
      </div>
    );
  }
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 h-full">
      {/*Has white background with rounded corners and padding*/}
      <h3 className="text-lg font-bold mb-2 text-cyan-800">Recent Applications</h3>
      {/*Header with cyan text styling*/}
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-cyan-700">
            <th className="py-2">Application</th>
            <th className="py-2">Applied Date</th>
            <th className="py-2 text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr key={app.id} className="border-t border-gray-100 hover:bg-cyan-50 transition">
              <td className="py-2 font-medium">
                <div className="flex items-center gap-2">
                  <Badge className={statusColor(app.status)}>
                    {app.status}
                  </Badge>
                  <span>{app.formDataPreview.major || 'N/A'}</span>
                </div>
              </td>
              <td className="py-2">{new Date(app.appliedAt).toLocaleDateString()}</td>
              <td className="py-2 text-center">
                <div className="flex items-center justify-center gap-3">
                  <a href={`/ta-application/view-application?id=${app.id}`} className="text-cyan-600 hover:underline">View</a>
                  <button
                    onClick={() => setShowDeleteConfirm(app.id)}
                    className="text-red-600 hover:underline"
                    disabled={deletingId === app.id}
                  >
                    {deletingId === app.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-end mt-2">
        <a href="/student-dashboard/applications" className="text-cyan-600 hover:underline font-medium">
          See All Applications &rarr;
        </a>
        {/*Link to view all applications*/}
      </div>
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Delete Application</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this application? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                disabled={deletingId === showDeleteConfirm}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteApplication(showDeleteConfirm)}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                disabled={deletingId === showDeleteConfirm}
              >
                {deletingId === showDeleteConfirm ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
