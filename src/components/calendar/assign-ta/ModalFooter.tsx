'use client';

import React from 'react';
import { UserPlus, CheckCircle } from 'lucide-react';
import { DetailedTAData } from './types';

interface ModalFooterProps {
  selectedTA: string | null;
  selectedTAData?: DetailedTAData | null;
  totalHours: number;
  onClose: () => void;
  onConfirm: () => void;
  isAssigning?: boolean;
  assignError?: string | null;
}

const ModalFooter: React.FC<ModalFooterProps> = ({
  selectedTA,
  selectedTAData,
  totalHours,
  onClose,
  onConfirm,
  isAssigning = false,
  assignError = null
}) => {
  return (
    <div className="flex items-center justify-between gap-2 p-3 border-t border-gray-200 bg-gray-50">
      {/* Left side - Buttons */}
      <div className="flex items-center gap-2">
        <button
          disabled={!selectedTA || isAssigning}
          onClick={onConfirm}
          className="px-3 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center gap-1"
        >
          {isAssigning ? (
            <>
              <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Assigning...
            </>
          ) : (
            <>
              <UserPlus className="w-3 h-3" />
              Assign TA
            </>
          )}
        </button>
        <button
          onClick={onClose}
          disabled={isAssigning}
          className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed rounded-lg transition-colors"
        >
          Cancel
        </button>
      </div>

      {/* Right side - Warnings and TA info */}
      <div className="flex items-center gap-2">
        {totalHours === 0 && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-2 py-1">
            Warning: 0 hours per week will be assigned to this TA.
          </div>
        )}
        {assignError && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-2 py-1">
            Error: {assignError}
          </div>
        )}
        {selectedTAData && (
          <div className="flex items-center gap-2 px-2 py-1 bg-green-50 rounded border border-green-200 text-xs text-green-800 min-w-0">
            <CheckCircle className="w-3 h-3 text-green-600 flex-shrink-0" />
            <span className="font-medium truncate max-w-[80px]">{selectedTAData.name}</span>
            <span className="truncate max-w-[100px]">{selectedTAData.email}</span>
            <span className="ml-1">{selectedTAData.availableHours}h/{totalHours}h</span>
            <span className={`font-medium ml-1 ${selectedTAData.availableHours >= totalHours ? 'text-green-600' : 'text-red-600'}`}>{selectedTAData.availableHours >= totalHours ? '✓' : '⚠'}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModalFooter; 