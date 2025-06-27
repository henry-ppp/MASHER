'use client';
import { ChevronDown, X } from 'lucide-react';

const FilterDropdown = ({ label }: { label: string }) => (
  <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50">
    {label}
    <ChevronDown className="w-4 h-4" />
  </button>
);

const FilterTag = ({ label }: { label: string }) => (
    <button className="flex items-center gap-2 pl-4 pr-2 py-2 border border-red-300 rounded-lg bg-red-50 text-red-700 hover:bg-red-100">
      <span className="text-red-500 font-bold text-xs">!</span>
      {label}
      <X className="w-4 h-4" />
    </button>
);

const Checkbox = ({ label, checked = false }: { label: string, checked?: boolean }) => (
  <label className="flex items-center gap-2 text-gray-600">
    <input type="checkbox" className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500" defaultChecked={checked} />
    {label}
  </label>
);

export default function SchedulerFilters() {
  return (
    <section className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <span className="text-gray-700 font-medium">Filters:</span>
        <FilterDropdown label="Term" />
        <button className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50">Heavy Load</button>
        <FilterDropdown label="Course" />
        <FilterDropdown label="Instructor" />
        <FilterTag label="Conflict" /> 
        <div className="ml-auto text-gray-600 font-medium">
          Found <span className="text-gray-800 font-bold">611</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="text-gray-700 font-medium">Status:</span>
        <Checkbox label="in progress" checked={true} />
        <Checkbox label="Unassigned" />
        <Checkbox label="Suspended" />
        <Checkbox label="Anticipated" />
      </div>
    </section>
  );
} 