"use client"

import React from 'react';
import { ChevronDown } from 'lucide-react';

interface Term {
  id: string;
  code: string;
  name: string;
}

interface TermFilterProps {
  terms: Term[];
  selectedTerm: string;
  onTermChange: (termId: string) => void;
  className?: string;
}

const TermFilter: React.FC<TermFilterProps> = ({ 
  terms, 
  selectedTerm, 
  onTermChange, 
  className = "" 
}) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <label htmlFor="term-select" className="text-sm font-medium text-gray-700">
        Term:
      </label>
      <div className="relative">
        <select
          id="term-select"
          value={selectedTerm}
          onChange={(e) => onTermChange(e.target.value)}
          className="appearance-none bg-white border border-gray-300 rounded-md px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
        >
          <option value="all">All Terms</option>
          {terms.map((term) => (
            <option key={term.id} value={term.id}>
              {term.code}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );
};

export default TermFilter; 