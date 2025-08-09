'use client';
import { ChevronDown, X } from 'lucide-react';
import { useMemo } from 'react';
import { CourseData, Filters } from '@/types/ta-scheduler';

interface SchedulerFiltersProps {
  filters: Filters;
  setFilters: (fn: (prev: Filters) => Filters) => void;
  courseData: CourseData[];
}

const FilterDropdown = ({ label, options, value, onChange }: { 
  label: string; 
  options: string[]; 
  value: string; 
  onChange: (value: string) => void;
}) => (
  <select 
    value={value} 
    onChange={(e) => onChange(e.target.value)}
    className="flex items-center gap-2 px-4 py-2 border border-orange-300 rounded-lg bg-white text-gray-700 hover:bg-orange-50 focus:border-orange-500 focus:ring-orange-500"
  >
    <option value="">{label}</option>
    {options.map((option) => (
      <option key={option} value={option}>{option}</option>
    ))}
  </select>
);

const FilterTag = ({ label, onRemove }: { label: string; onRemove: () => void }) => (
    <button 
      onClick={onRemove}
      className="flex items-center gap-2 pl-4 pr-2 py-2 border border-red-300 rounded-lg bg-red-50 text-red-700 hover:bg-red-100"
    >
      <span className="text-red-500 font-bold text-xs">!</span>
      {label}
      <X className="w-4 h-4" />
    </button>
);

const Checkbox = ({ label, checked, onChange }: { 
  label: string; 
  checked: boolean; 
  onChange: (checked: boolean) => void;
}) => (
  <label className="flex items-center gap-2 text-gray-600">
    <input 
      type="checkbox" 
      className="w-4 h-4 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500" 
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
    {label}
  </label>
);

export default function SchedulerFilters({ filters, setFilters, courseData }: SchedulerFiltersProps) {
  // Extract unique values for filter options
  const filterOptions = useMemo(() => ({
    courses: Array.from(new Set(courseData.map(c => c.course))).sort(),
    terms: Array.from(new Set(courseData.map(c => c.term))).sort(),
  }), [courseData]);

  const activeFilters = [
    filters.course && `Course: ${filters.course}`,
    filters.term && `Term: ${filters.term}`,
    filters.heavyLoad && 'Heavy Load',
    filters.conflict && 'Conflict',
  ].filter(Boolean);

  return (
    <section className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <span className="text-gray-700 font-medium">Filters:</span>
        <FilterDropdown 
          label="Course" 
          options={filterOptions.courses}
          value={filters.course}
          onChange={(value) => setFilters(prev => ({ ...prev, course: value }))}
        />
        <FilterDropdown 
          label="Term" 
          options={filterOptions.terms}
          value={filters.term}
          onChange={(value) => setFilters(prev => ({ ...prev, term: value }))}
        />
        <button 
          className={`px-4 py-2 border rounded-lg ${
            filters.heavyLoad 
              ? 'border-orange-600 bg-orange-600 text-white' 
              : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
          }`}
          onClick={() => setFilters(prev => ({ ...prev, heavyLoad: !prev.heavyLoad }))}
        >
          Heavy Load
        </button>
        <button 
          className={`px-4 py-2 border rounded-lg ${
            filters.conflict 
              ? 'border-red-600 bg-red-600 text-white' 
              : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
          }`}
          onClick={() => setFilters(prev => ({ ...prev, conflict: !prev.conflict }))}
        >
          Conflict
        </button>
        {activeFilters.map((filter, index) => (
          <FilterTag 
            key={index} 
            label={filter!} 
            onRemove={() => {
              if (filter?.startsWith('Course:')) {
                setFilters(prev => ({ ...prev, course: '' }));
              } else if (filter?.startsWith('Term:')) {
                setFilters(prev => ({ ...prev, term: '' }));
              } else if (filter === 'Heavy Load') {
                setFilters(prev => ({ ...prev, heavyLoad: false }));
              } else if (filter === 'Conflict') {
                setFilters(prev => ({ ...prev, conflict: false }));
              }
            }}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="text-gray-700 font-medium">Status:</span>
        <Checkbox 
          label="Assigned" 
          checked={filters.status.assigned}
          onChange={(checked) => setFilters(prev => ({ 
            ...prev, 
            status: { ...prev.status, assigned: checked }
          }))}
        />
        <Checkbox 
          label="Partially Assigned" 
          checked={filters.status.partiallyAssigned}
          onChange={(checked) => setFilters(prev => ({ 
            ...prev, 
            status: { ...prev.status, partiallyAssigned: checked }
          }))}
        />
        <Checkbox 
          label="Over Assigned" 
          checked={filters.status.overAssigned}
          onChange={(checked) => setFilters(prev => ({ 
            ...prev, 
            status: { ...prev.status, overAssigned: checked }
          }))}
        />
        <Checkbox 
          label="Unassigned" 
          checked={filters.status.unassigned}
          onChange={(checked) => setFilters(prev => ({ 
            ...prev, 
            status: { ...prev.status, unassigned: checked }
          }))}
        />
        <Checkbox 
          label="Instructor not assigned" 
          checked={filters.status.instructorNotAssigned}
          onChange={(checked) => setFilters(prev => ({ 
            ...prev, 
            status: { ...prev.status, instructorNotAssigned: checked }
          }))}
        />
        <Checkbox 
          label="Pending TA request" 
          checked={filters.status.pendingTARequest}
          onChange={(checked) => setFilters(prev => ({ 
            ...prev, 
            status: { ...prev.status, pendingTARequest: checked }
          }))}
        />
        <Checkbox 
          label="Conflicts" 
          checked={filters.status.conflicts}
          onChange={(checked) => setFilters(prev => ({ 
            ...prev, 
            status: { ...prev.status, conflicts: checked }
          }))}
        />
      </div>
    </section>
  );
}