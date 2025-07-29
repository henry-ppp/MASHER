'use client';

import React, { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { Duty } from './types';

interface DutyCardProps {
  duty: Duty;
  index: number;
  onUpdate: (id: string, updates: Partial<Duty>) => void;
  onRemove: (id: string) => void;
  onTimeOptionChange: (id: string, useSectionTime: boolean) => void;
  canRemove: boolean;
}

const DutyCard: React.FC<DutyCardProps> = ({
  duty,
  index,
  onUpdate,
  onRemove,
  onTimeOptionChange,
  canRemove
}) => {
  // Local state for hours input as string
  const [hoursInput, setHoursInput] = useState(duty.hoursPerWeek.toString());

  // Sync local input if duty.hoursPerWeek changes from parent
  useEffect(() => {
    setHoursInput(duty.hoursPerWeek.toString());
  }, [duty.hoursPerWeek]);

  return (
    <div className="border border-blue-200 rounded-lg p-3 bg-blue-50 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-2">
      <div className="flex justify-between items-center mb-1">
        <div className="flex-1 min-w-0 flex items-center gap-2">
          <div className="w-5 h-5 bg-blue-200 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">
            {index + 1}
          </div>
          <input
            value={duty.name}
            onChange={e => onUpdate(duty.id, { name: e.target.value })}
            className="flex-1 font-semibold text-blue-900 bg-white/70 border border-blue-200 rounded px-2 py-1 outline-none text-sm focus:bg-white focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-all placeholder:text-blue-400/70"
            placeholder="Duty Name (e.g., Office Hours, Marking, etc.)"
          />
        </div>
        {canRemove && (
          <button
            onClick={() => onRemove(duty.id)}
            className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
            title="Remove duty"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
      </div>
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-700 mb-1">Hours per Week</label>
          <input
            type="number"
            step="0.5"
            min="0"
            value={hoursInput}
            onChange={e => {
              setHoursInput(e.target.value);
              const val = parseFloat(e.target.value);
              if (!isNaN(val)) {
                onUpdate(duty.id, { hoursPerWeek: val });
              }
            }}
            onBlur={() => {
              const val = parseFloat(hoursInput);
              if (isNaN(val)) {
                setHoursInput(duty.hoursPerWeek.toString());
              }
            }}
            className="w-full border border-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="e.g., 4"
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-700 mb-1">Meeting Time</label>
          <div className="flex gap-2 items-center">
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="radio"
                name={`time-${duty.id}`}
                checked={duty.useSectionTime}
                onChange={() => onTimeOptionChange(duty.id, true)}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span className="text-xs font-medium">Section Time</span>
            </label>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="radio"
                name={`time-${duty.id}`}
                checked={!duty.useSectionTime}
                onChange={() => onTimeOptionChange(duty.id, false)}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span className="text-xs font-medium">Flexible</span>
            </label>
          </div>
          {duty.useSectionTime ? (
            <div className="mt-1 text-xs text-blue-800">
              Section meeting times will be used.
            </div>
          ) : (
            <div className="mt-1 text-xs text-gray-600">
              No specific meeting time required.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DutyCard; 