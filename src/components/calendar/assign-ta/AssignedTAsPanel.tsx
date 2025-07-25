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
}

const AssignedTAsPanel: React.FC<AssignedTAsPanelProps> = ({ assignedTAs }) => {
  return (
    <div className="w-56 p-3 border-r border-gray-200 bg-gray-50 flex flex-col min-h-0 overflow-y-auto">
      <h4 className="text-sm font-semibold text-gray-700 mb-2">Assigned TAs</h4>
      {assignedTAs.length === 0 ? (
        <div className="text-xs text-gray-400">No TAs assigned yet.</div>
      ) : (
        <ul className="space-y-2">
          {assignedTAs.map(ta => (
            <li key={ta.id} className="bg-white rounded-lg border border-gray-200 px-2 py-1 flex flex-col">
              <span className="font-medium text-gray-900 text-xs truncate">{ta.name}</span>
              <span className="text-[11px] text-blue-700 font-semibold">{ta.dutyName || 'Duty: N/A'}</span>
              <span className="text-[11px] text-gray-500 truncate">{ta.email}</span>
              <span className="text-[11px] text-blue-700 font-semibold">{ta.assignedHours}h/week</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AssignedTAsPanel; 