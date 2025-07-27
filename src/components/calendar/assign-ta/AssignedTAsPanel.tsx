import React from 'react';

interface AssignedTA {
  id: string;
  name: string;
  email: string;
  assignedHours: number;
  dutyName?: string;
}

interface AssignedTAsPanelProps {
  assignedTAs: AssignedTA[];
  loading?: boolean;
}

const AssignedTAsPanel: React.FC<AssignedTAsPanelProps> = ({ assignedTAs, loading = false }) => {
  return (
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
            <div key={ta.id} className="bg-white rounded-lg border border-gray-200 px-3 py-2 flex flex-col">
              <span className="font-medium text-gray-900 text-xs truncate">{ta.name}</span>
              <span className="text-[11px] text-blue-700 font-semibold">{ta.dutyName || 'Duty: N/A'}</span>
              <span className="text-[11px] text-gray-500 truncate">{ta.email}</span>
              <span className="text-[11px] text-blue-700 font-semibold">{ta.assignedHours}h/week</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AssignedTAsPanel; 