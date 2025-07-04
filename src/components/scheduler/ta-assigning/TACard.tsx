import React from "react";
import { Button } from "@/components/ui/button";

export default function TACard({ ta, isSelected, onSelect, onViewApplication }: {
  ta: any;
  isSelected: boolean;
  onSelect: () => void;
  onViewApplication: (e: React.MouseEvent) => void;
}) {
  return (
    <div
      className={`rounded-xl border p-4 shadow-sm flex flex-col gap-2 relative ${isSelected ? "bg-orange-50 border-orange-400" : "bg-white border-gray-200"}`}
      onClick={onSelect}
      style={{ cursor: 'pointer' }}
    >
      <div className="flex items-center gap-2 mb-1">
        <input type="checkbox" checked={isSelected} readOnly className="accent-orange-600" />
        <span className="font-semibold text-lg">{ta.name}</span>
      </div>
      <div className="text-sm text-gray-700">Conflicts: <span className="text-gray-500">None</span></div>
      <div className="text-sm text-gray-700">Hours Requested: {ta.hoursRequested} hrs</div>
      <div className="text-sm text-gray-700">Hours Assigned: {ta.hoursAssigned} hrs</div>
      <Button variant={isSelected ? "default" : "outline"} className="mt-2 w-fit bg-orange-500 hover:bg-orange-600 text-white" onClick={onViewApplication}>View Application</Button>
    </div>
  );
} 