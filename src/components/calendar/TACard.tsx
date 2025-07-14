import React from "react";

interface TACardProps {
  ta: {
    id: string;
    name: string;
    email?: string;
    assignedHours?: number;
    status?: string;
    section?: string; // Added section to the interface
  };
  onDragStart?: (ta: any) => void;
}

const TACard: React.FC<TACardProps> = ({ ta, onDragStart }) => {
  return (
    <div
      className="rounded-xl border p-4 shadow-sm flex flex-col gap-1 bg-blue-50 border-gray-200 min-w-[220px] max-w-xs cursor-grab hover:shadow-md transition"
      draggable
      onDragStart={e => {
        e.dataTransfer.setData('text/plain', ta.id);
        if (onDragStart) onDragStart(ta);
      }}
      title={ta.name + (ta.assignedHours ? ` - ${ta.assignedHours}h` : '')}
    >
      <div className="font-semibold text-lg text-blue-900 mb-1">{ta.name}</div>
      {ta.section && (
        <div className="flex text-sm text-gray-700 mb-0.5">
          <span className="font-semibold w-20">Section:</span>
          <span className="ml-1">{ta.section}</span>
        </div>
      )}
      {ta.email && (
        <div className="flex text-sm text-gray-700 mb-0.5">
          <span className="font-semibold w-20">Email:</span>
          <span className="ml-1">{ta.email}</span>
        </div>
      )}
      <div className="flex text-sm text-gray-700 mb-0.5">
        <span className="font-semibold w-20">Assigned:</span>
        <span className="ml-1">{ta.assignedHours ?? 0}h</span>
      </div>
      {ta.status && (
        <div className="flex text-sm text-gray-700 mb-0.5">
          <span className="font-semibold w-20">Status:</span>
          <span className="ml-1">{ta.status}</span>
        </div>
      )}
    </div>
  );
};

export default TACard; 