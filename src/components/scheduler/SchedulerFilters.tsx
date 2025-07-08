'use client';
import { ChevronDown, X } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';

interface CourseData {
  course: string;
  instructor: string;
  tas: string;
  heavyLoad: string;
  weeklyHours: number;
  assignmentsPerTA: number;
  courseStatus: string;
  offeringId: string;
}

interface SchedulerFiltersProps {
  courseData: CourseData[];
  onFilterChange: (filteredData: CourseData[]) => void;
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
    className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50"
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

export default function SchedulerFilters({ courseData, onFilterChange }: SchedulerFiltersProps) {
  const [filters, setFilters] = useState({
    course: '',
    instructor: '',
    heavyLoad: false,
    status: {
      assigned: true,
      unassigned: true,
      conflicts: true,
      pending: true,
    }
  });

  // Extract unique values for filter options
  const filterOptions = useMemo(() => ({
    courses: Array.from(new Set(courseData.map(c => c.course))).sort(),
    instructors: Array.from(new Set(courseData.map(c => c.instructor))).sort(),
  }), [courseData]);

  // Apply filters to data
  const filteredData = useMemo(() => {
    return courseData.filter(course => {
      // Course filter
      if (filters.course && course.course !== filters.course) return false;
      
      // Instructor filter
      if (filters.instructor && course.instructor !== filters.instructor) return false;
      
      // Heavy load filter
      if (filters.heavyLoad && course.heavyLoad !== 'Yes') return false;
      
      // Status filters
      const status = course.courseStatus.toLowerCase();
      if (!filters.status.assigned && status.includes('assigned')) return false;
      if (!filters.status.unassigned && status.includes('unassigned')) return false;
      if (!filters.status.conflicts && status.includes('conflicts')) return false;
      if (!filters.status.pending && status.includes('pending')) return false;
      
      return true;
    });
  }, [courseData, filters]);

  // Notify parent of filtered data changes
  useEffect(() => {
    onFilterChange(filteredData);
  }, [filteredData, onFilterChange]);

  const activeFilters = [
    filters.course && `Course: ${filters.course}`,
    filters.instructor && `Instructor: ${filters.instructor}`,
    filters.heavyLoad && 'Heavy Load',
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
          label="Instructor" 
          options={filterOptions.instructors}
          value={filters.instructor}
          onChange={(value) => setFilters(prev => ({ ...prev, instructor: value }))}
        />
        <button 
          className={`px-4 py-2 border rounded-lg ${
            filters.heavyLoad 
              ? 'border-orange-500 bg-orange-500 text-white' 
              : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
          }`}
          onClick={() => setFilters(prev => ({ ...prev, heavyLoad: !prev.heavyLoad }))}
        >
          Heavy Load
        </button>
        {activeFilters.map((filter, index) => (
          <FilterTag 
            key={index} 
            label={filter!} 
            onRemove={() => {
              if (filter?.startsWith('Course:')) {
                setFilters(prev => ({ ...prev, course: '' }));
              } else if (filter?.startsWith('Instructor:')) {
                setFilters(prev => ({ ...prev, instructor: '' }));
              } else if (filter === 'Heavy Load') {
                setFilters(prev => ({ ...prev, heavyLoad: false }));
              }
            }}
          />
        ))}
        <div className="ml-auto text-gray-600 font-medium">
          Found <span className="text-gray-800 font-bold">{filteredData.length}</span>
        </div>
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
          label="Unassigned" 
          checked={filters.status.unassigned}
          onChange={(checked) => setFilters(prev => ({ 
            ...prev, 
            status: { ...prev.status, unassigned: checked }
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
        <Checkbox 
          label="Pending" 
          checked={filters.status.pending}
          onChange={(checked) => setFilters(prev => ({ 
            ...prev, 
            status: { ...prev.status, pending: checked }
          }))}
        />
      </div>
    </section>
  );
} 