'use client';

import { useState } from 'react';

export default function CourseFilter() {
  const [searchTerm, setSearchTerm] = useState('');
  const courses = [
    'COSC101', 'COSC121', 'COSC222', 'COSC211', 
    'COSC221', 'COSC304', 'COSC310', 'COSC341', 'COSC499'
  ];

  return (
    <div className="w-64 bg-white p-4 rounded-lg shadow">
      <div className="mb-4">
        <label className="text-sm text-gray-600 mb-2">Filter courses</label>
        <div className="relative">
          <input
            type="text"
            placeholder="Search courses"
            className="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <svg
            className="absolute left-2 top-2.5 h-5 w-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        {courses.map((course) => (
          <label key={course} className="flex items-center space-x-3 cursor-pointer">
            <div className="relative">
              <input
                type="checkbox"
                className="peer sr-only" // Hidden original checkbox
              />
              <div className="h-5 w-5 border border-[#A1A1AA] rounded-[6px] bg-white peer-checked:bg-blue-600 peer-checked:border-blue-600 transition-colors" />
              {/* Custom checkmark */}
              <div className="absolute hidden peer-checked:block top-[3px] left-[3px] text-white">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M11.6666 3.5L5.24992 9.91667L2.33325 7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
            <span className="text-sm text-gray-700">{course}</span>
          </label>
        ))}
      </div>

      <div className="flex space-x-2">
        <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
          Apply
        </button>
        <button className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors">
          Reset
        </button>
      </div>
    </div>
  );
}