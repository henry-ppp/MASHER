import React, { useState } from 'react';
import { Trash2, AlertTriangle, X } from 'lucide-react';

interface AssignedTA {
  id: string;
  name: string;
  email: string;
  assignedHours: number;
  dutyName?: string;
  offeringId?: string; // Add offeringId for the API call
}

interface AssignedTAsPanelProps {
  assignedTAs: AssignedTA[];
  loading?: boolean;
  courseId?: string; // Add courseId for the API call
  onUnassign?: (taId: string) => void; // Callback for parent component
  courseIdLoading?: boolean; // Add loading state for courseId
}

const AssignedTAsPanel: React.FC<AssignedTAsPanelProps> = ({ 
  assignedTAs, 
  loading = false, 
  courseId,
  onUnassign,
  courseIdLoading = false
}) => {
  const [unassigning, setUnassigning] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [taToUnassign, setTaToUnassign] = useState<AssignedTA | null>(null);

  const handleUnassignClick = (ta: AssignedTA) => {
    setTaToUnassign(ta);
    setShowConfirmModal(true);
  };

  const handleConfirmUnassign = async () => {
    if (!taToUnassign) return;

    console.log('🔍 Attempting to unassign TA:', taToUnassign.name);
    console.log('🔍 courseId:', courseId);
    console.log('🔍 offeringId:', taToUnassign.offeringId);

    if (!courseId || !taToUnassign.offeringId) {
      console.log('❌ Missing courseId or offeringId');
      console.log('❌ courseId:', courseId);
      console.log('❌ offeringId:', taToUnassign.offeringId);
      alert('Missing course information. Please try refreshing the page and try again.');
      setShowConfirmModal(false);
      setTaToUnassign(null);
      return;
    }

    setUnassigning(taToUnassign.id);

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) {
        alert('Authentication required');
        return;
      }

      const response = await fetch(
        `/api/ta-assigning/${courseId}/remove?applicantId=${taToUnassign.id}&offeringId=${taToUnassign.offeringId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to unassign TA');
      }

      // Call parent callback if provided
      if (onUnassign) {
        onUnassign(taToUnassign.id);
      }

      // Show success message
      alert(`Successfully unassigned ${taToUnassign.name} from this section.`);
      
    } catch (error: any) {
      console.error('Error unassigning TA:', error);
      alert(`Failed to unassign TA: ${error.message}`);
    } finally {
      setUnassigning(null);
      setShowConfirmModal(false);
      setTaToUnassign(null);
    }
  };

  const handleCancelUnassign = () => {
    setShowConfirmModal(false);
    setTaToUnassign(null);
  };

  return (
    <>
      <div className="w-full h-full p-3 bg-gray-50 flex flex-col min-h-0">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Currently Assigned TAs</h4>
        {loading ? (
          <div className="flex items-center justify-center py-4">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="ml-2 text-xs text-gray-500">Loading...</span>
          </div>
        ) : assignedTAs.length === 0 ? (
          <div className="text-xs text-gray-400">No TAs assigned yet.</div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-2">
            {assignedTAs.map(ta => (
              <div key={ta.id} className="bg-white rounded-lg border border-gray-200 px-3 py-2 flex flex-col relative group">
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-gray-900 text-xs truncate block">{ta.name}</span>
                    <span className="text-[11px] text-blue-700 font-semibold block">{ta.dutyName || 'Duty: N/A'}</span>
                    <span className="text-[11px] text-gray-500 truncate block">{ta.email}</span>
                    <span className="text-[11px] text-blue-700 font-semibold block">{ta.assignedHours}h/week</span>
                  </div>
                  
                  {/* Delete Button */}
                  <button
                    onClick={() => handleUnassignClick(ta)}
                    disabled={unassigning === ta.id || courseIdLoading}
                    className="ml-2 p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    title={courseIdLoading ? "Loading course information..." : "Unassign TA"}
                  >
                    {unassigning === ta.id ? (
                      <div className="w-3 h-3 border border-red-500 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <Trash2 className="w-3 h-3" />
                    )}
                  </button>
                </div>
                
                {/* Warning indicator for high load */}
                {ta.assignedHours > 8 && (
                  <div className="flex items-center gap-1 mt-1 text-[10px] text-orange-600">
                    <AlertTriangle className="w-2 h-2" />
                    <span>High load</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Custom Confirmation Modal */}
      {showConfirmModal && taToUnassign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Unassign TA</h3>
                  <p className="text-sm text-gray-600">This action cannot be undone</p>
                </div>
              </div>
              <button
                onClick={handleCancelUnassign}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="mb-6">
              <p className="text-gray-700 mb-4">
                Are you sure you want to unassign <span className="font-semibold">{taToUnassign.name}</span> from this section?
              </p>
              
              {/* TA Details */}
              <div className="bg-gray-50 rounded-lg p-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Name:</span>
                  <span className="font-medium">{taToUnassign.name}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Email:</span>
                  <span className="font-medium text-gray-900">{taToUnassign.email}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Assigned Hours:</span>
                  <span className="font-medium text-blue-600">{taToUnassign.assignedHours}h/week</span>
                </div>
                {taToUnassign.dutyName && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Duty:</span>
                    <span className="font-medium">{taToUnassign.dutyName}</span>
                  </div>
                )}
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium">Warning</p>
                    <p>This will remove the TA from all assigned duties for this section. The TA will need to be reassigned if needed.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleCancelUnassign}
                disabled={unassigning === taToUnassign.id}
                className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmUnassign}
                disabled={unassigning === taToUnassign.id}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {unassigning === taToUnassign.id ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Unassigning...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Unassign TA
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AssignedTAsPanel; 