import React, { useState } from 'react';
import { Button } from '@/components/ui/button';

interface LabSection {
  section: string;
  day: string;
  time: string;
  room: string;
  offeringId: string;
  hasConflict?: boolean;
}

interface TALabAssignSidebarProps {
  open: boolean;
  onClose: () => void;
  ta: any;
  courseId: string;
  labSections: LabSection[];
  onAssigned: () => void;
}

const TALabAssignSidebar: React.FC<TALabAssignSidebarProps> = ({ open, onClose, ta, courseId, labSections, onAssigned }) => {
  const [assigning, setAssigning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!open || !ta) return null;

  const handleAssign = async (lab: LabSection) => {
    setAssigning(lab.offeringId);
    setError(null);
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) {
        setError('Authentication required');
        setAssigning(null);
        return;
      }
      const res = await fetch(`/api/ta-assigning/${courseId}/assign`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          applicantId: ta.id,
          offeringId: lab.offeringId,
          assignedHours: ta.hoursRequested || 10,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to assign TA');
      }
      onAssigned();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAssigning(null);
    }
  };

  return (
    <aside className="fixed right-0 top-0 h-full w-[400px] bg-white shadow-lg z-40 flex flex-col border-l border-gray-200 overflow-y-auto animate-slide-in">
      <button className="self-end m-4 text-gray-500 hover:text-gray-800 text-2xl" onClick={onClose}>&times;</button>
      <div className="p-6 space-y-6">
        <h2 className="text-xl font-bold mb-2">Assign {ta.name} to Lab</h2>
        <div className="mb-4">
          <div className="font-semibold">Email:</div>
          <div className="text-gray-600 mb-1">{ta.email}</div>
          <div className="font-semibold">Hours Requested:</div>
          <div className="text-gray-600 mb-1">{ta.hoursRequested || 10} hrs</div>
        </div>
        <div>
          <h3 className="font-semibold mb-2">Available Lab Sections</h3>
          <div className="space-y-3">
            {labSections.map(lab => (
              <div key={lab.offeringId} className={`flex items-center justify-between rounded-lg px-4 py-3 ${lab.hasConflict ? 'bg-gray-100 text-gray-400' : 'bg-blue-50'} border ${lab.hasConflict ? 'border-gray-200' : 'border-blue-200'}`}>
                <div>
                  <div className="font-medium">{lab.section}</div>
                  <div className="text-sm">{lab.day}, {lab.time}</div>
                  <div className="text-sm">Room: {lab.room}</div>
                </div>
                <Button
                  className={`ml-4 px-6 ${lab.hasConflict ? 'bg-gray-300 cursor-not-allowed' : 'bg-orange-500 hover:bg-orange-600 text-white'}`}
                  disabled={lab.hasConflict || assigning === lab.offeringId}
                  onClick={() => handleAssign(lab)}
                >
                  {assigning === lab.offeringId ? 'Assigning...' : 'Assign'}
                </Button>
              </div>
            ))}
          </div>
        </div>
        {error && <div className="text-red-600 mt-2">{error}</div>}
      </div>
    </aside>
  );
};

export default TALabAssignSidebar; 