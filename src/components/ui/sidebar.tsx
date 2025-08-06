'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import LogoutButton from '@/components/LogoutButton';
import { useRouter } from 'next/navigation';

export default function AnalyticsSidebar() {
  const [isCoursesExpanded, setIsCoursesExpanded] = useState(false);
  const [isAdminExpanded, setIsAdminExpanded] = useState(false);
  const [isSchedulerExpanded, setIsSchedulerExpanded] = useState(false);
  const [isFinalExamExpanded, setIsFinalExamExpanded] = useState(false);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [visibleSection, setVisibleSection] = useState<string>('');
  const pathname = usePathname();
  const router = useRouter();

  // Mobile sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);
  
  const departments = [
    { name: 'Computer Science', path: 'computer-science', color: 'bg-blue-500', hoverColor: 'hover:bg-blue-600', textColor: 'text-blue-700', bgColor: 'bg-blue-100' },
    { name: 'Math', path: 'math', color: 'bg-purple-500', hoverColor: 'hover:bg-purple-600', textColor: 'text-purple-700', bgColor: 'bg-purple-100' },
    { name: 'Physics', path: 'physics', color: 'bg-yellow-500', hoverColor: 'hover:bg-yellow-600', textColor: 'text-yellow-700', bgColor: 'bg-yellow-100' },
    { name: 'Statistics', path: 'statistics', color: 'bg-green-500', hoverColor: 'hover:bg-green-600', textColor: 'text-green-700', bgColor: 'bg-green-100' }
  ];

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);

  // Keep dropdown open when on course pages, close when on other pages
  useEffect(() => {
    const isOnCoursesPage = pathname === '/courses' || pathname.startsWith('/courses/');
    const isOnAdminPage = pathname === '/admin';
    const isOnSchedulerPage = pathname === '/ta-scheduler/manage-courses-instructors';
    const isOnFinalExamPage = pathname.startsWith('/student-dashboard/final-exam');
    
    if (isOnCoursesPage) {
      setIsCoursesExpanded(true);
    } else {
      setIsCoursesExpanded(false);
    }
    
    if (isOnAdminPage) {
      setIsAdminExpanded(true);
    } else {
      setIsAdminExpanded(false);
    }
    
    if (isOnSchedulerPage) {
      setIsSchedulerExpanded(true);
    } else {
      setIsSchedulerExpanded(false);
    }
    
    if (isOnFinalExamPage) {
      setIsFinalExamExpanded(true);
    } else {
      setIsFinalExamExpanded(false);
    }
  }, [pathname]);

  // Intersection Observer to track visible sections
  useEffect(() => {
    if (!pathname.includes('/admin') && !pathname.includes('/ta-scheduler/manage-courses-instructors')) {
      return;
    }

    const sections = [
      'instructor-assignment',
      'academic-management', 
      'user-management',
      'import-management',
      'session-management',
      'deadline-management'
    ];

    const observers: IntersectionObserver[] = [];
    const timeoutIds: NodeJS.Timeout[] = [];
    let allowIntersectionChanges = false;

    // Wait for DOM to be ready
    const initialTimeout = setTimeout(() => {
      // Check if document exists (for test environments)
      if (typeof document === 'undefined') {
        return;
      }

      let firstFoundSection = '';
      let foundSections: string[] = [];
      
      sections.forEach(sectionId => {
        const element = document.getElementById(sectionId);
        
        if (element) {
          foundSections.push(sectionId);
          if (!firstFoundSection) {
            firstFoundSection = sectionId;
          }
          
          const observer = new IntersectionObserver(
            (entries) => {
              entries.forEach(entry => {
                if (entry.isIntersecting && allowIntersectionChanges) {
                  setVisibleSection(sectionId);
                }
              });
            },
            {
              rootMargin: '-33% 0px -67% 0px',
              threshold: [0, 0.1, 0.5, 1.0]
            }
          );
          
          observer.observe(element);
          observers.push(observer);
        }
      });

      // Set instructor-assignment as default immediately
      if (typeof document !== 'undefined') {
        const instructorSection = document.getElementById('instructor-assignment');
        if (instructorSection && !visibleSection) {
          setVisibleSection('instructor-assignment');
        }
      }

      // After 2 seconds, allow intersection observer to take over
      const secondaryTimeout = setTimeout(() => {
        // Check if document exists (for test environments)
        if (typeof document === 'undefined') {
          return;
        }

        allowIntersectionChanges = true;
        // Only change if no section is currently intersecting
        if (!visibleSection) {
          const instructorSection = document.getElementById('instructor-assignment');
          if (instructorSection) {
            setVisibleSection('instructor-assignment');
          }
        }
      }, 2000);

      timeoutIds.push(secondaryTimeout);
    }, 100);

    timeoutIds.push(initialTimeout);

    // Cleanup observers and timeouts on unmount
    return () => {
      observers.forEach(observer => observer.disconnect());
      timeoutIds.forEach(timeoutId => clearTimeout(timeoutId));
    };
  }, [pathname]); // Removed visibleSection from dependencies

  // Detect screen size to automatically collapse sidebar on small screens
  useEffect(() => {
    // Check if window exists (for test environments)
    if (typeof window === 'undefined') {
      return;
    }

    const handleResize = () => {
      const mobile = window.innerWidth < 1280; // Tailwind md breakpoint
      setIsMobile(mobile);
      if (mobile) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isInstructor = userRoles.includes('instructor');
  const isScheduler = userRoles.includes('ta_scheduler');

  // Check if we're on any course-related page
  const isOnCoursesPage = pathname === '/courses' || pathname.startsWith('/courses/');
  
  // Get the current department color
  const getCurrentDepartmentColor = () => {
    const currentDept = departments.find(dept => pathname === `/courses/${dept.path}`);
    return currentDept || { color: 'bg-indigo-500', hoverColor: 'hover:bg-indigo-600' };
  };

  const currentDeptColor = getCurrentDepartmentColor();

  return (
    <>
      {/* Sidebar toggle arrow - positioned at right edge of sidebar */}
      <button
        onClick={toggleSidebar}
        className="fixed left-64 top-1/2 -translate-y-1/2 z-50 p-1 rounded-r-md bg-white border border-l-0 shadow-md xl:hidden transition-all duration-300 hover:bg-gray-50 hover:shadow-lg"
        aria-label={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        style={{ left: isSidebarOpen ? '256px' : '0px', transition: 'left 300ms ease-in-out' }}
      >
        {isSidebarOpen ? '✕' : '☰'}
      </button>

      {/* Overlay */}
      {isMobile && isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 xl:hidden"
          onClick={toggleSidebar}
        />
      )}

      
    <aside
        className={`fixed xl:static z-40 h-screen bg-white border-r border-[#dfdfdf] flex flex-col flex-shrink-0 w-64 transform transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'}`}
      >
      {/* Logo Header */}
      <div className="p-4 border-b border-[#dfdfdf] flex-shrink-0">
        <Link href="/dashboard" className={`font-bold text-2xl flex items-center transition-colors ${
          userRoles.includes('super_admin')
            ? 'hover:text-purple-700'
            : userRoles.includes('admin') 
            ? 'hover:text-pink-600' 
            : userRoles.includes('instructor')
            ? 'hover:text-blue-600'
            : userRoles.includes('ta_scheduler')
            ? 'hover:text-orange-600'
            : userRoles.includes('grad_student')
            ? 'hover:text-emerald-600'
            : 'hover:text-cyan-600'
        }`}>
          MASHER 
          <span className={`text-xs ml-2 px-2 py-1 rounded-lg ${
            userRoles.includes('super_admin')
              ? 'bg-purple-200 text-purple-700'
              : userRoles.includes('admin') 
              ? 'bg-pink-100 text-pink-600' 
              : userRoles.includes('instructor')
              ? 'bg-blue-100 text-blue-600'
              : userRoles.includes('ta_scheduler')
              ? 'bg-orange-100 text-orange-600'
              : userRoles.includes('grad_student')
              ? 'bg-emerald-100 text-emerald-600'
              : 'bg-cyan-100 text-cyan-600'
          }`}>
            {userRoles.includes('super_admin') ? 'Head Admin' : 
             userRoles.includes('admin') ? 'Admin' : 
             userRoles.includes('instructor') ? 'Instructor' : 
             userRoles.includes('ta_scheduler') ? 'Scheduler' :
             userRoles.includes('grad_student') ? 'Graduate' :
             'User'}
          </span>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {/* CMPS Dropdown - show for all users */}
        <div>
          <button 
            onClick={() => setIsCoursesExpanded(!isCoursesExpanded)}
            className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg transition-colors ${
              isOnCoursesPage ? 'bg-indigo-500 text-white hover:bg-indigo-600' : 'text-[#71717a] hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <span>CMPS</span>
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
            <div className="mt-1 ml-4 space-y-1">
              {departments.map(dept => (
                <Link 
                  key={dept.path}
                  href={`/courses/${dept.path}`}
                  className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                    pathname === `/courses/${dept.path}` 
                      ? `${dept.bgColor} ${dept.textColor} font-medium` 
                      : 'text-[#71717a] hover:text-[#1d4ed8] hover:bg-gray-50'
                  }`}
                >
                  {dept.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Role-specific navigation */}
        {userRoles.includes('super_admin') ? (
          /* Super Admin navigation - show all admin and scheduler tools */
          <>
            <Link 
              href="/dashboard"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/dashboard' ? 'bg-purple-200 text-purple-700 font-semibold' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Dashboard
            </Link>

            <div>
              <button 
                onClick={() => {
                  setIsAdminExpanded(true);
                  router.push('/admin');
                }}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg transition-colors ${
                  pathname === '/admin' ? 'bg-purple-200 text-purple-700 font-semibold' : 'text-[#71717a] hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Management</span>
                </div>
                <svg 
                  className={`w-4 h-4 transition-transform ${isAdminExpanded ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {/* Admin Management Subsections */}
              {isAdminExpanded && (
                <div className="mt-1 ml-4 space-y-1">
                  <Link 
                    href="/admin#instructor-assignment"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'instructor-assignment' 
                        ? 'bg-purple-100 text-purple-700 font-medium' 
                        : 'text-[#71717a] hover:text-purple-700 hover:bg-gray-50'
                    }`}
                  >
                    Instructor Assignment
                  </Link>
                  <Link 
                    href="/admin#academic-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'academic-management' 
                        ? 'bg-purple-100 text-purple-700 font-medium' 
                        : 'text-[#71717a] hover:text-purple-700 hover:bg-gray-50'
                    }`}
                  >
                    Academic Management
                  </Link>
                  <Link 
                    href="/admin#user-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'user-management' 
                        ? 'bg-purple-100 text-purple-700 font-medium' 
                        : 'text-[#71717a] hover:text-purple-700 hover:bg-gray-50'
                    }`}
                  >
                    User Management
                  </Link>
                  <Link 
                    href="/admin#import-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'import-management' 
                        ? 'bg-purple-100 text-purple-700 font-medium' 
                        : 'text-[#71717a] hover:text-purple-700 hover:bg-gray-50'
                    }`}
                  >
                    Import Management
                  </Link>
                  <Link 
                    href="/admin#session-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'session-management' 
                        ? 'bg-purple-100 text-purple-700 font-medium' 
                        : 'text-[#71717a] hover:text-purple-700 hover:bg-gray-50'
                    }`}
                  >
                    Session Management
                  </Link>
                  <Link 
                    href="/admin#deadline-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'deadline-management' 
                        ? 'bg-purple-100 text-purple-700 font-medium' 
                        : 'text-[#71717a] hover:text-purple-700 hover:bg-gray-50'
                    }`}
                  >
                    Deadline Management
                  </Link>
                </div>
              )}
            </div>

            <Link 
              href="/admin/audit-logs"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/admin/audit-logs' ? 'bg-purple-200 text-purple-700 font-semibold' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Audit Logs
            </Link>

            <Link 
              href="/ta-scheduler"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/ta-scheduler' ? 'bg-purple-200 text-purple-700 font-semibold' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Analytics
            </Link>

            <Link 
              href="/ta-scheduler/final-exam-assignments"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/ta-scheduler/final-exam-assignments' ? 'bg-purple-200 text-purple-700 font-semibold' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              Final Exam Assignments
            </Link>

            <Link 
              href="/ta-scheduler/final-exam-assignments"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/ta-scheduler/final-exam-assignments' ? 'bg-purple-200 text-purple-700 font-semibold' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              Final Exam Assignments
            </Link>
          </>
        ) : userRoles.includes('admin') ? (
          /* Admin navigation - show Dashboard and Management */
          <>
            <Link 
              href="/dashboard"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/dashboard' ? 'bg-pink-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Dashboard
            </Link>

            <div>
              <button 
                onClick={() => {
                  setIsAdminExpanded(true);
                  router.push('/admin');
                }}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg transition-colors ${
                  pathname === '/admin' ? 'bg-pink-500 text-white' : 'text-[#71717a] hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Management</span>
                </div>
                <svg 
                  className={`w-4 h-4 transition-transform ${isAdminExpanded ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {/* Admin Management Subsections */}
              {isAdminExpanded && (
                <div className="mt-1 ml-4 space-y-1">
                  <Link 
                    href="/admin#instructor-assignment"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'instructor-assignment' 
                        ? 'bg-pink-100 text-pink-700 font-medium' 
                        : 'text-[#71717a] hover:text-pink-700 hover:bg-gray-50'
                    }`}
                  >
                    Instructor Assignment
                  </Link>
                  <Link 
                    href="/admin#academic-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'academic-management' 
                        ? 'bg-pink-100 text-pink-700 font-medium' 
                        : 'text-[#71717a] hover:text-pink-700 hover:bg-gray-50'
                    }`}
                  >
                    Academic Management
                  </Link>
                  <Link 
                    href="/admin#user-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'user-management' 
                        ? 'bg-pink-100 text-pink-700 font-medium' 
                        : 'text-[#71717a] hover:text-pink-700 hover:bg-gray-50'
                    }`}
                  >
                    User Management
                  </Link>
                  <Link 
                    href="/admin#import-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'import-management' 
                        ? 'bg-pink-100 text-pink-700 font-medium' 
                        : 'text-[#71717a] hover:text-pink-700 hover:bg-gray-50'
                    }`}
                  >
                    Import Management
                  </Link>
                  <Link 
                    href="/admin#session-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'session-management' 
                        ? 'bg-pink-100 text-pink-700 font-medium' 
                        : 'text-[#71717a] hover:text-pink-700 hover:bg-gray-50'
                    }`}
                  >
                    Session Management
                  </Link>
                  <Link 
                    href="/admin#deadline-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'deadline-management' 
                        ? 'bg-pink-100 text-pink-700 font-medium' 
                        : 'text-[#71717a] hover:text-pink-700 hover:bg-gray-50'
                    }`}
                  >
                    Deadline Management
                  </Link>
                </div>
              )}
            </div>

            <Link 
              href="/ta-scheduler"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/ta-scheduler' ? 'bg-orange-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Analytics
            </Link>

            <Link 
              href="/admin/audit-logs"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/admin/audit-logs' ? 'bg-pink-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Audit Logs
            </Link>
          </>
        ) : isScheduler ? (
          /* Scheduler navigation - show Dashboard and Scheduler tools */
          <>
            <Link 
              href="/ta-scheduler"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/ta-scheduler' ? 'bg-orange-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Scheduler Dashboard
            </Link>

            <Link 
              href="/ta-assigning"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/ta-assigning' ? 'bg-orange-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
              Assign TAs
            </Link>

            <Link 
              href="/ta-scheduler/final-exam-assignments"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/ta-scheduler/final-exam-assignments' ? 'bg-orange-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              Final Exam Assignments
            </Link>

            <Link 
              href="/ta-review"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/ta-review' ? 'bg-orange-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              TA Review
            </Link>
            <div>
              <button 
                onClick={() => {
                  setIsSchedulerExpanded(true);
                  router.push('/ta-scheduler/manage-courses-instructors');
                }}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg transition-colors ${
                  pathname === '/ta-scheduler/manage-courses-instructors' ? 'bg-orange-500 text-white' : 'text-[#71717a] hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Management</span>
                </div>
                <svg 
                  className={`w-4 h-4 transition-transform ${isSchedulerExpanded ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {/* Scheduler Management Subsections */}
              {isSchedulerExpanded && (
                <div className="mt-1 ml-4 space-y-1">
                  <Link 
                    href="/ta-scheduler/manage-courses-instructors#instructor-assignment"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'instructor-assignment' 
                        ? 'bg-orange-100 text-orange-700 font-medium' 
                        : 'text-[#71717a] hover:text-orange-700 hover:bg-gray-50'
                    }`}
                  >
                    Instructor Assignment
                  </Link>
                  <Link 
                    href="/ta-scheduler/manage-courses-instructors#academic-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'academic-management' 
                        ? 'bg-orange-100 text-orange-700 font-medium' 
                        : 'text-[#71717a] hover:text-orange-700 hover:bg-gray-50'
                    }`}
                  >
                    Academic Management
                  </Link>
                  <Link 
                    href="/ta-scheduler/manage-courses-instructors#session-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'session-management' 
                        ? 'bg-orange-100 text-orange-700 font-medium' 
                        : 'text-[#71717a] hover:text-orange-700 hover:bg-gray-50'
                    }`}
                  >
                    Session Management
                  </Link>
                  <Link 
                    href="/ta-scheduler/manage-courses-instructors#deadline-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                      visibleSection === 'deadline-management' 
                        ? 'bg-orange-100 text-orange-700 font-medium' 
                        : 'text-[#71717a] hover:text-orange-700 hover:bg-gray-50'
                    }`}
                  >
                    Deadline Management
                  </Link>
                </div>
              )}
            </div>
          </>
        ) : isInstructor ? (
          /* Instructor navigation - show Dashboard, TA Requests, and TA Assignments */
          <>
            <Link 
              href="/dashboard"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/dashboard' ? 'bg-blue-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Dashboard
            </Link>

            <Link 
              href="/instructor"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/instructor' ? 'bg-blue-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              TA Requests
            </Link>

            <Link 
              href="/instructor/ta-assignments"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/instructor/ta-assignments' ? 'bg-blue-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              TA Assignments
            </Link>
          </>
        ) : userRoles.includes('grad_student') ? (
          /* Graduate Student navigation - show Dashboard and TA Application (same as regular user) */
          <>
            <Link 
              href="/dashboard"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/dashboard' ? 'bg-emerald-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Dashboard
            </Link>

            <Link 
              href="/ta-application"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname.startsWith('/ta-application') ? 'bg-emerald-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              TA Application
            </Link>
            {/* Final Exam Assignments Dropdown */}
            <div className="space-y-1">
              <button
                onClick={() => setIsFinalExamExpanded(!isFinalExamExpanded)}
                className={`flex items-center justify-between w-full px-3 py-2 rounded-lg transition-colors ${
                  pathname.startsWith('/student-dashboard/final-exam') 
                    ? 'bg-emerald-500 text-white' 
                    : 'text-[#71717a] hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Final Exam Assignments</span>
                </div>
                <svg 
                  className={`w-4 h-4 transition-transform ${isFinalExamExpanded ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {isFinalExamExpanded && (
                <div className="ml-6 space-y-1">
                  <Link 
                    href="/student-dashboard/final-exam-availability"
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm ${
                      pathname === '/student-dashboard/final-exam-availability' 
                        ? 'bg-emerald-400 text-white' 
                        : 'text-[#71717a] hover:bg-gray-50'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Apply
                  </Link>
                  
                  <Link 
                    href="/student-dashboard/final-exam-assignments"
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm ${
                      pathname === '/student-dashboard/final-exam-assignments' 
                        ? 'bg-emerald-400 text-white' 
                        : 'text-[#71717a] hover:bg-gray-50'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    View My Assignments
                  </Link>
                </div>
              )}
            </div>
          </>
        ) : (
          /* Regular user navigation - show Dashboard and TA Application */
          <>
            <Link 
              href="/dashboard"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === '/dashboard' ? 'bg-cyan-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Dashboard
            </Link>

            <Link 
              href="/ta-application"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname.startsWith('/student-dashboard/applications') ? 'bg-cyan-500 text-white' : 'text-[#71717a] hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              TA Application
            </Link>
          </>
        )}
      </nav>

      {/* Profile Link - only show when on profile page */}
      {pathname === '/profile' && (
        <div className="px-4 py-2">
          <Link 
            href="/profile"
            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
              pathname === '/profile' 
                ? userRoles.includes('super_admin')
                ? 'bg-purple-200 text-purple-700 font-semibold'
                : userRoles.includes('admin')
                  ? 'bg-pink-500 text-white'
                  : userRoles.includes('instructor')
                  ? 'bg-blue-500 text-white'
                  : userRoles.includes('ta_scheduler')
                  ? 'bg-orange-500 text-white'
                : userRoles.includes('grad_student')
                ? 'bg-emerald-500 text-white'
                  : 'bg-cyan-500 text-white'
                : 'text-[#71717a] hover:bg-gray-50'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Profile
          </Link>
        </div>
      )}

      {/* Logout Button */}
      <div className="px-4 py-2 border-t border-[#dfdfdf]">
        <LogoutButton />
      </div>
      
    </aside>
</>
  );
}