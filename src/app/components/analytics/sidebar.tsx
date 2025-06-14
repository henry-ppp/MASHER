'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function AnalyticsSidebar() {
  const [isCoursesExpanded, setIsCoursesExpanded] = useState(false);
  
  const courses = [
    'COSC101', 'COSC121', 'COSC222', 'COSC211', 
    'COSC221', 'COSC304', 'COSC310', 'COSC341', 'COSC499'
  ];

  return (
    <aside className="min-h-screen w-64 bg-white border-r border-[#dfdfdf] flex flex-col">
      {/* Logo Header */}
      <div className="p-4 border-b border-[#dfdfdf]">
        <div className="font-bold text-2xl flex items-center">
          MASHER 
          <span className="text-xs ml-2 bg-pink-100 text-pink-600 px-2 py-1 rounded-lg">
            Admin
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-2">
        {/* CMPS Dropdown */}
        <div>
          <button 
            onClick={() => setIsCoursesExpanded(!isCoursesExpanded)}
            className="w-full flex items-center justify-between gap-3 px-3 py-2 text-[#71717a] hover:bg-gray-50 rounded-lg transition-colors"
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              CMPS
            </div>
            <svg 
              className={`w-4 h-4 transition-transform ${isCoursesExpanded ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          {/* Course List */}
          {isCoursesExpanded && (
            <div className="mt-1 ml-9 space-y-1">
              {courses.map(course => (
                <Link 
                  key={course}
                  href={`/courses/${course.toLowerCase()}`}
                  className="block px-3 py-2 text-sm text-[#71717a] hover:text-[#1d4ed8] hover:bg-gray-50 rounded-lg transition-colors"
                >
                  {course}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Other Navigation Items */}
        <Link 
          href="/tasks"
          className="flex items-center gap-3 px-3 py-2 text-[#71717a] hover:bg-gray-50 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          Tasks
        </Link>

        <Link 
          href="/analytics"
          className="flex items-center gap-3 px-3 py-2 bg-pink-500 text-white rounded-lg"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Analytics
        </Link>

        <Link 
          href="/calendar"
          className="flex items-center gap-3 px-3 py-2 text-[#71717a] hover:bg-gray-50 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Calendar
        </Link>

        <Link 
          href="/create-task"
          className="flex items-center gap-3 px-3 py-2 text-[#71717a] hover:bg-gray-50 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create Task
        </Link>
      </nav>
    </aside>
  );
}