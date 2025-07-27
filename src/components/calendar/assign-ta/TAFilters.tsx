'use client';

import React from 'react';
import { Filter, Search } from 'lucide-react';
import { Filters } from './types';

interface TAFiltersProps {
  filters: Filters;
  onFiltersChange: (updates: Partial<Filters>) => void;
  totalHours: number;
}

const TAFilters: React.FC<TAFiltersProps> = ({
  filters,
  onFiltersChange,
  totalHours
}) => {
  const validateAndUpdateFilters = (updates: Partial<Filters>) => {
    const newFilters = { ...filters, ...updates };
    
    // Ensure min is never greater than max
    if (newFilters.minHours > newFilters.maxHours) {
      if (updates.minHours !== undefined) {
        newFilters.maxHours = newFilters.minHours;
      } else if (updates.maxHours !== undefined) {
        newFilters.minHours = newFilters.maxHours;
      }
    }
    
    // Ensure min is never less than 0
    if (newFilters.minHours < 0) {
      newFilters.minHours = 0;
    }
    
    // Ensure max is never less than 0
    if (newFilters.maxHours < 0) {
      newFilters.maxHours = 0;
    }
    
    onFiltersChange(newFilters);
  };

  return (
    <div className="bg-gray-50 rounded-lg p-3">
      <h3 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <Filter className="w-4 h-4 text-gray-600" />
        Filter Available TAs
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Available Hours Range</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              max="12"
              value={Math.floor(filters.minHours)}
              onChange={(e) => validateAndUpdateFilters({ minHours: +e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Min"
            />
            <span className="text-gray-500 text-xs">-</span>
            <input
              type="number"
              min="0"
              max={Math.max(12, Math.floor(totalHours))}
              value={filters.maxHours}
              onChange={(e) => validateAndUpdateFilters({ maxHours: +e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Max"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Academic Level</label>
          <select
            value={filters.qualification}
            onChange={(e) => onFiltersChange({ qualification: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Levels</option>
            <option value="undergrad">Undergraduate</option>
            <option value="masters">Masters</option>
            <option value="phd">PhD</option>
          </select>
        </div>
      </div>

      <div className="mt-3">
        <label className="block text-xs font-medium text-gray-700 mb-1">Search TAs</label>
        <div className="relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={filters.search}
            onChange={(e) => onFiltersChange({ search: e.target.value })}
            className="w-full border border-gray-300 rounded-lg pl-8 pr-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>
    </div>
  );
};

export default TAFilters; 