import { Button } from "@/components/ui/button";
import TACard from "./TACard";
import { useEffect, useState } from "react";

export default function TAPanel({ 
  taList, 
  selectedTab, 
  setSelectedTab, 
  selectedTA, 
  setSelectedTA, 
  setViewingTA,
  courseId,
  onAssignTA,
}: {
  taList: any[];
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
  selectedTA: number | null;
  setSelectedTA: (idx: number | null) => void;
  setViewingTA: (idx: number) => void;
  courseId: string;
  onAssignTA?: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [showHoursModal, setShowHoursModal] = useState(false);
  const [assignedHours, setAssignedHours] = useState(10);

  // Ensure Applicants tab is selected by default
  useEffect(() => {
    if (selectedTab !== "Applicants") {
      setSelectedTab("Applicants");
    }
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filter TA list based on selected tab
  const filteredTAs = taList.filter(ta =>
    selectedTab === "Applicants" ? !ta.isAssigned : ta.isAssigned
  );

  const handleAssign = async () => {
    if (selectedTA === null) return;
    
    const ta = filteredTAs[selectedTA];
    if (!ta || ta.isAssigned) return;

    if (onAssignTA) {
      onAssignTA();
      return;
    }

    setShowHoursModal(true);
  };

  const confirmAssign = async () => {
    if (selectedTA === null) return;
    
    const ta = filteredTAs[selectedTA];
    if (!ta || ta.isAssigned) return;

    setLoading(true);
    setShowHoursModal(false);
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) {
        alert('Authentication required');
        return;
      }

      const response = await fetch(`/api/ta-assigning/${courseId}/assign`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          applicantId: ta.id,
          offeringId: ta.offeringId,
          assignedHours: assignedHours,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to assign TA');
      }

      // Refresh the page to update the data
      window.location.reload();
    } catch (error) {
      console.error('Error assigning TA:', error);
      alert(`Failed to assign TA: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUnassign = async (ta: any) => {
    if (!confirm('Are you sure you want to unassign this TA?')) {
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) {
        alert('Authentication required');
        return;
      }

      const response = await fetch(`/api/ta-assigning/${courseId}/remove?applicantId=${ta.id}&offeringId=${ta.offeringId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to unassign TA');
      }

      // Refresh the page to update the data
      window.location.reload();
    } catch (error) {
      console.error('Error unassigning TA:', error);
      alert(`Failed to unassign TA: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <aside className="w-[370px] flex flex-col bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <div className="flex mb-4 rounded-lg overflow-hidden border border-gray-200">
          <button onClick={() => setSelectedTab("Applicants")} className={`flex-1 py-2 text-sm font-semibold ${selectedTab === "Applicants" ? "bg-orange-500 text-white" : "bg-white text-gray-700"}`}>Applicants</button>
          <button onClick={() => setSelectedTab("Assigned")} className={`flex-1 py-2 text-sm font-semibold ${selectedTab === "Assigned" ? "bg-orange-500 text-white" : "bg-white text-gray-700"}`}>Assigned</button>
      </div>
      <div className="flex flex-col gap-4 mb-6">
          {filteredTAs.map((ta, idx) => (
          <div key={ta.name}>
            <TACard
              ta={ta}
              isSelected={idx === selectedTA}
              onSelect={() => setSelectedTA(idx)}
              onViewApplication={e => { e.stopPropagation(); setViewingTA(idx); }}
                onUnassign={() => handleUnassign(ta)}
            />
          </div>
        ))}
      </div>
        {selectedTA !== null && !filteredTAs[selectedTA]?.isAssigned && (
        <div className="flex gap-3 mt-auto">
          <Button variant="outline" className="flex-1" onClick={() => setSelectedTA(null)}>Cancel</Button>
            <Button 
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
              onClick={handleAssign}
              disabled={loading}
            >
              {loading ? 'Assigning...' : 'Assign'}
            </Button>
          </div>
        )}
      </aside>

      {/* Hours Assignment Modal */}
      {showHoursModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 xl:pl-64">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">Assign Hours</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Hours to assign:</label>
              <input
                type="number"
                min="1"
                max="40"
                value={assignedHours}
                onChange={(e) => setAssignedHours(parseInt(e.target.value) || 1)}
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowHoursModal(false)} className="flex-1">
                Cancel
              </Button>
              <Button 
                onClick={confirmAssign}
                disabled={loading}
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
              >
                {loading ? 'Assigning...' : 'Assign'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}