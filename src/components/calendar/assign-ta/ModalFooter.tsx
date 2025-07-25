'use client';

import React from 'react';
import { UserPlus } from 'lucide-react';

interface ModalFooterProps {
  selectedTA: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

const ModalFooter: React.FC<ModalFooterProps> = ({
  selectedTA,
  onClose,
  onConfirm
}) => {
  return (
    <div className="flex justify-end gap-3 p-4 border-t border-gray-200 bg-gray-50">
      <button
        onClick={onClose}
        className="px-4 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
      >
        Cancel
      </button>
      <button
        disabled={!selectedTA}
        onClick={onConfirm}
        className="px-4 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center gap-2"
      >
        <UserPlus className="w-3 h-3" />
        Assign TA
      </button>
    </div>
  );
};

export default ModalFooter; 