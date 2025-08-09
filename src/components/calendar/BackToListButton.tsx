import { ArrowLeft } from 'lucide-react';
import React from 'react';

interface BackToListButtonProps {
  onClick: () => void;
  className?: string;
}

const BackToListButton: React.FC<BackToListButtonProps> = ({ onClick, className }) => (
  <button
    onClick={onClick}
    className={`text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 flex items-center gap-2 px-4 py-2.5 rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 ${className || ''}`}
    title="Back to List"
    aria-label="Back to List"
  >
    <ArrowLeft className="w-4 h-4" />
    <span>Back</span>
  </button>
);

export default BackToListButton; 