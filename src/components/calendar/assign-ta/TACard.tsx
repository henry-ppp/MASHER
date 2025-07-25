'use client';

import React from 'react';
import { CheckCircle } from 'lucide-react';
import { TAData } from './types';

interface TACardProps {
  ta: TAData;
  isSelected: boolean;
  onSelect: (taId: string) => void;
  onViewDetails: (taId: string) => void;
}

const TACard: React.FC<TACardProps> = ({
  ta,
  isSelected,
  onSelect,
  onViewDetails
}) => {
  return (
    <div
      className={`border rounded-lg p-3 cursor-pointer transition-all ${
        isSelected 
          ? 'border-blue-500 bg-blue-50 shadow-md' 
          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
      }`}
      onClick={() => onSelect(ta.id)}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-gray-900 text-sm">{ta.name}</h4>
            {isSelected && (
              <CheckCircle className="w-4 h-4 text-blue-600" />
            )}
          </div>
          <p className="text-xs text-gray-600 mb-1">{ta.email}</p>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="capitalize">{ta.qualification}</span>
            <span>•</span>
            <span>Current: {ta.currentLoad}h</span>
            <span>•</span>
            <span className="font-medium text-green-600">Available: {ta.availableHours}h</span>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onViewDetails(ta.id);
          }}
          className="text-blue-600 hover:text-blue-800 text-xs font-medium px-2 py-1 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
        >
          View Details
        </button>
      </div>
    </div>
  );
};

export default TACard; 