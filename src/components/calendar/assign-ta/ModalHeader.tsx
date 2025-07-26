'use client';

import React from 'react';
import { X, Calendar, Clock } from 'lucide-react';
import { CourseMeeting } from './types';

interface ModalHeaderProps {
  currentSectionData: CourseMeeting[];
  loadingSectionData: boolean;
  onClose: () => void;
}

const ModalHeader: React.FC<ModalHeaderProps> = ({
  currentSectionData,
  loadingSectionData,
  onClose
}) => {
  return (
    <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Assign Teaching Assistant</h2>
        <div className="flex items-center gap-3 mt-1 text-xs text-gray-600">
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {currentSectionData[0]?.courseTitle} - Section {currentSectionData[0]?.offeringSection || currentSectionData[0]?.section}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {loadingSectionData ? (
              <span>Loading section data...</span>
            ) : (
              <span>{currentSectionData.length} meeting{currentSectionData.length !== 1 ? 's' : ''} per week</span>
            )}
          </span>
        </div>
      </div>
      <button
        onClick={onClose}
        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        title="Close"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
};

export default ModalHeader; 