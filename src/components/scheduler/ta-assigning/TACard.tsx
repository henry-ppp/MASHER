import React from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export default function TACard({ 
  ta, 
  isSelected, 
  onSelect, 
  onViewApplication, 
  onAssign, 
  onUnassign 
}: {
  ta: any;
  isSelected: boolean;
  onSelect: () => void;
  onViewApplication: (e: React.MouseEvent) => void;
  onAssign?: () => void;
  onUnassign?: () => void;
}) {
  return (
    <div
      className={`rounded-xl border p-4 shadow-sm flex flex-col gap-2 relative ${isSelected ? "bg-orange-50 border-orange-400" : "bg-white border-gray-200"}`}
      onClick={onSelect}
      style={{ cursor: 'pointer' }}
    >
      {/* Unassign button for assigned TAs */}
      {ta.isAssigned && onUnassign && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onUnassign();
          }}
          className="absolute top-2 right-2 p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
          title="Unassign TA"
        >
          <X size={16} />
        </button>
      )}
      
      <div className="flex items-center gap-2 mb-1">
        <input type="checkbox" checked={isSelected} readOnly className="accent-orange-600" />
        <span className="font-semibold text-lg">{ta.name}</span>
      </div>
      <div className="text-sm text-gray-700">Conflicts: <span className="text-gray-500">None</span></div>
      <div className="text-sm text-gray-700">Hours Requested: {ta.hoursRequested || 0} hrs</div>
      <div className="text-sm text-gray-700">Hours Assigned: {ta.hoursAssigned} hrs</div>
      
      {/* Show different buttons based on assignment status */}
      {ta.isAssigned ? (
        <div className="text-sm text-green-600 font-medium">✓ Assigned</div>
      ) : (
        <Button 
          variant={isSelected ? "default" : "outline"} 
          className="mt-2 w-fit bg-orange-500 hover:bg-orange-600 text-white" 
          onClick={(e) => {
            e.stopPropagation();
            onViewApplication(e);
          }}
        >
          View Application
        </Button>
      )}
    </div>
  );
} 