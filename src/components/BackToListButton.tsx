import { ListIcon } from 'lucide-react';
import React from 'react';

interface BackToListButtonProps {
  onClick: () => void;
  className?: string;
}

const BackToListButton: React.FC<BackToListButtonProps> = ({ onClick, className }) => (
  <button
    onClick={onClick}
    className={`text-sm text-gray-400 hover:text-gray-800 flex items-center px-2 py-1  rounded transition-colors ${className || ''}`}
    title="Back to List"
    aria-label="Back to List"
  >
    <ListIcon className="w-6 h-6" />
  </button>
);

export default BackToListButton; 