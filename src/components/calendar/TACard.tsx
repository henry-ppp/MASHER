import React from "react";

interface TACardProps {
  ta: {
    id: string;
    name: string;
    email?: string;
    assignedHours?: number;
    status?: string;
  };
  onDragStart?: (ta: any) => void;
}

const TACard: React.FC<TACardProps> = ({ ta, onDragStart }) => {
  return (
    <div
      className="rounded-xl border p-4 shadow-sm flex flex-col gap-2 bg-blue-50 border-gray-200 min-w-[220px] max-w-xs cursor-grab hover:shadow-md transition"
      draggable
      onDragStart={e => {
        e.dataTransfer.setData('text/plain', ta.id);
        if (onDragStart) onDragStart(ta);
      }}
      title={ta.name + (ta.assignedHours ? ` - ${ta.assignedHours}h` : '')}
    >
      <div className="font-semibold text-lg text-blue-900 mb-1">{ta.name}</div>
      {ta.email && <div className="text-sm text-gray-600 mb-1">{ta.email}</div>}
      <div className="flex flex-row gap-4 text-sm text-gray-700 mb-1">
        <div>
          <span className="font-medium">Assigned:</span> {ta.assignedHours ?? 0}h
        </div>
        {ta.status && (
          <div>
            <span className="font-medium">Status:</span> {ta.status}
          </div>
        )}
      </div>
    </div>
  );
};

export default TACard; 