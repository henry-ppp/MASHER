'use client';

import Link from 'next/link';
import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { usePathname } from 'next/navigation';
import LogoutButton from '@/components/LogoutButton';
import { useRouter } from 'next/navigation';
import { useGlobalLogoutModal } from './GlobalLogoutModal';

interface AnalyticsSidebarProps {
}

const AnalyticsSidebar = ({ }: AnalyticsSidebarProps) => {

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
  const [isCollapsed, setIsCollapsed] = useState(() => {
    // Initialize with saved state immediately to prevent flash
    if (typeof window !== 'undefined') {
      const savedCollapsedState = localStorage.getItem('sidebarCollapsed');
      return savedCollapsedState !== null ? JSON.parse(savedCollapsedState) : false;
    }
    return false;
  });
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showBrandText, setShowBrandText] = useState(false);
  const { showLogoutModal } = useGlobalLogoutModal();

  // Set initial brand text state after mount to avoid hydration mismatch
  useEffect(() => {
    const savedCollapsedState = localStorage.getItem('sidebarCollapsed');
    const isCollapsed = savedCollapsedState !== null ? JSON.parse(savedCollapsedState) : false;
    setShowBrandText(!isCollapsed);
  }, []);

  // Listen for sidebar toggle events from header
  useEffect(() => {
    const handleToggleSidebar = (event: CustomEvent) => {
      const newCollapsedState = event.detail;
      setIsCollapsed(newCollapsedState);
      
      // Control brand text visibility
      if (newCollapsedState) {
        // Collapsing - hide text immediately
        setShowBrandText(false);
      } else {
        // Expanding - show text after delay
        setTimeout(() => {
          setShowBrandText(true);
        }, 181);
      }
    };

    window.addEventListener('toggleSidebar', handleToggleSidebar as EventListener);
    return () => {
      window.removeEventListener('toggleSidebar', handleToggleSidebar as EventListener);
    };
  }, []);

  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);
  const toggleCollapsed = () => {
    const newCollapsedState = !isCollapsed;
    setIsCollapsed(newCollapsedState);
    localStorage.setItem('sidebarCollapsed', JSON.stringify(newCollapsedState));
    
    // Control brand text visibility
    if (newCollapsedState) {
      // Collapsing - hide text immediately
      setShowBrandText(false);
    } else {
      // Expanding - show text after delay
      setTimeout(() => {
        setShowBrandText(true);
      }, 181);
    }
  };




  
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
    const isOnSchedulerPage = pathname === '/ta-scheduler/manage-courses-instructors' || pathname === '/ta-scheduler/final-exam-assignments';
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
    let allowIntersectionChanges = false;

    // Wait for DOM to be ready
    setTimeout(() => {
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
      const instructorSection = document.getElementById('instructor-assignment');
      if (instructorSection && !visibleSection) {
        setVisibleSection('instructor-assignment');
      }

      // After 2 seconds, allow intersection observer to take over
      setTimeout(() => {
        allowIntersectionChanges = true;
        // Only change if no section is currently intersecting
        if (!visibleSection) {
          const instructorSection = document.getElementById('instructor-assignment');
          if (instructorSection) {
            setVisibleSection('instructor-assignment');
          }
        }
      }, 2000);
    }, 100);

    // Cleanup observers on unmount
    return () => {
      observers.forEach(observer => observer.disconnect());
    };
  }, [pathname]); // Removed visibleSection from dependencies

  // Detect screen size to automatically collapse sidebar on small screens
  useEffect(() => {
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

  // Get role-based theme colors
  const getRoleTheme = () => {
    if (userRoles.includes('super_admin')) {
      return {
        bg: 'from-purple-900 via-purple-800 to-purple-900',
        accent: 'purple-600',
        hover: 'hover:bg-white/20',
        active: 'bg-white/30 backdrop-blur-sm border border-white/30',
        text: 'text-purple-600',
        glow: 'shadow-purple-500/30'
      };
    } else if (userRoles.includes('admin')) {
      return {
        bg: 'from-pink-900 via-pink-800 to-pink-900',
        accent: 'pink-600',
        hover: 'hover:bg-white/20',
        active: 'bg-white/30 backdrop-blur-sm border border-white/30',
        text: 'text-pink-600',
        glow: 'shadow-pink-500/30'
      };
    } else if (userRoles.includes('ta_scheduler')) {
      return {
        bg: 'from-orange-900 via-orange-800 to-orange-900',
        accent: 'orange-600',
        hover: 'hover:bg-white/20',
        active: 'bg-white/30 backdrop-blur-sm border border-white/30',
        text: 'text-orange-600',
        glow: 'shadow-orange-500/30'
      };
    } else if (userRoles.includes('instructor')) {
      return {
        bg: 'from-blue-900 via-blue-800 to-blue-900',
        accent: 'blue-600',
        hover: 'hover:bg-white/20',
        active: 'bg-white/30 backdrop-blur-sm border border-white/30',
        text: 'text-blue-600',
        glow: 'shadow-blue-500/30'
      };
    } else if (userRoles.includes('grad_student')) {
      return {
        bg: 'from-emerald-900 via-emerald-800 to-emerald-900',
        accent: 'emerald-600',
        hover: 'hover:bg-white/20',
        active: 'bg-white/30 backdrop-blur-sm border border-white/30',
        text: 'text-emerald-600',
        glow: 'shadow-emerald-500/30'
      };
    } else if (userRoles.includes('student')) {
      return {
        bg: 'from-cyan-900 via-cyan-800 to-cyan-900',
        accent: 'cyan-600',
        hover: 'hover:bg-white/20',
        active: 'bg-white/30 backdrop-blur-sm border border-white/30',
        text: 'text-cyan-600',
        glow: 'shadow-cyan-500/30'
      };
    } else {
      return {
        bg: 'from-slate-900 via-slate-800 to-slate-900',
        accent: 'slate-600',
        hover: 'hover:bg-white/20',
        active: 'bg-white/30 backdrop-blur-sm border border-white/30',
        text: 'text-slate-600',
        glow: 'shadow-slate-500/30'
      };
    }
  };

  const theme = getRoleTheme();

  return (
    <>
      {/* Sidebar toggle arrow - positioned at right edge of sidebar */}
      <button
        onClick={toggleSidebar}
        className={`fixed left-64 top-1/2 -translate-y-1/2 z-50 p-2 rounded-r-xl bg-gradient-to-r ${theme.bg} text-white border-none shadow-lg xl:hidden transition-all duration-300 hover:shadow-xl ${theme.glow}`}
        aria-label={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        style={{ left: isSidebarOpen ? '256px' : '0px', transition: 'left 300ms ease-in-out' }}
      >
        {isSidebarOpen ? (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>



      {/* Overlay */}
      {isMobile && isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 xl:hidden backdrop-blur-sm"
          onClick={toggleSidebar}
        />
      )}

      {isCollapsed ? (
        <aside
          className={`fixed xl:static z-40 h-screen bg-gradient-to-b ${theme.bg} backdrop-blur-xl border border-white/20 flex flex-col flex-shrink-0 w-20 transform transition-all duration-500 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'} shadow-2xl ${theme.glow} ml-4 mb-4 mr-4 rounded-b-3xl`}
          style={{
            height: 'calc(100vh - 2rem)',
            top: '0',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1)'
          }}
        >
          {/* Logo Header - Collapsed */}
          <div className="p-6 border-b border-white/20 flex-shrink-0">
            <Link href="/dashboard" className="group">
              <div className="flex items-center justify-center">
                {/* Logo Icon */}
                <div className={`w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center group-hover:scale-110 transition-all duration-300 shadow-lg`}>
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
            </Link>
          </div>

          {/* Navigation Links - Collapsed */}
          <nav className="flex-1 p-4 space-y-3 overflow-y-auto">


            {/* Dashboard - show for all users */}
            <Link 
              href="/dashboard"
              className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/dashboard' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/dashboard' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </Link>

            {/* Role-specific navigation - Collapsed */}
            {userRoles.includes('instructor') && (
              <>
                <Link 
                  href="/instructor"
                  className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/instructor' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/instructor' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                </Link>

                <Link 
                  href="/instructor/history"
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/instructor/history' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/instructor/history' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <span className="font-medium">History</span>
                </Link>

                <Link 
                  href="/instructor/ta-assignments"
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/instructor/ta-assignments' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/instructor/ta-assignments' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <span className="font-medium">TA Assignments</span>
                </Link>
              </>
            )}

            {/* Admin navigation - Collapsed */}
            {userRoles.includes('admin') && (
              <>
                <Link 
                  href="/admin"
                  className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/admin' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/admin' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                </Link>

                <Link 
                  href="/ta-scheduler"
                  className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/ta-scheduler' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/ta-scheduler' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <span className="font-medium">Analytics</span>
                </Link>

                <Link 
                  href="/admin/audit-logs"
                  className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/admin/audit-logs' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/admin/audit-logs' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </Link>
              </>
            )}

            {/* TA Scheduler navigation - Collapsed */}
            {userRoles.includes('ta_scheduler') && (
              <>
                <Link 
                  href="/dashboard"
                  className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/dashboard' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/dashboard' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                </Link>

                <Link 
                  href="/ta-scheduler"
                  className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/ta-scheduler' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/ta-scheduler' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <span className="font-medium">Analytics</span>
                </Link>

                <Link 
                  href="/ta-assigning"
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/ta-assigning' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/ta-assigning' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    </svg>
                  </div>
                  <span className="font-medium">Assign TAs</span>
                </Link>

                <Link 
                  href="/ta-review"
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/ta-review' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/ta-review' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <span className="font-medium">TA Review</span>
                </Link>
              </>
            )}

            {/* Student navigation - Collapsed */}
            {userRoles.includes('student') && (
              <Link 
                href="/ta-application"
                className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                  pathname.startsWith('/ta-application') 
                    ? `${theme.active} text-white shadow-lg` 
                    : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                }`}
              >
                <div className={`p-1.5 rounded-lg ${pathname.startsWith('/ta-application') ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span className="font-medium">TA Application</span>
              </Link>
            )}

            {/* Graduate Student navigation - Collapsed */}
            {userRoles.includes('grad_student') && (
              <>
                <Link 
                  href="/ta-application"
                  className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname.startsWith('/ta-application') 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname.startsWith('/ta-application') ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <span className="font-medium">TA Application</span>
                </Link>

                <Link 
                  href="/student-dashboard/final-exam-availability"
                  className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname.startsWith('/student-dashboard/final-exam-availability') 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname.startsWith('/student-dashboard/final-exam-availability') ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <span className="font-medium">Final Exam Availability</span>
                </Link>
              </>
            )}

            {/* Super Admin navigation - Collapsed */}
            {userRoles.includes('super_admin') && (
              <>
                <Link 
                  href="/admin"
                  className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/admin' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/admin' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                </Link>

                <Link 
                  href="/admin/audit-logs"
                  className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/admin/audit-logs' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/admin/audit-logs' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </Link>

                <Link 
                  href="/ta-scheduler"
                  className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/ta-scheduler' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/ta-scheduler' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <span className="font-medium">Analytics</span>
                </Link>

                <Link 
                  href="/admin/ended-sessions"
                  className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === '/admin/ended-sessions' 
                      ? `${theme.active} text-white shadow-lg` 
                      : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${pathname === '/admin/ended-sessions' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <span className="font-medium">Archived Data</span>
                </Link>
              </>
            )}
          </nav>

          {/* Logout Button - Collapsed */}
          <div className="px-4 py-4 border-t border-white/20">
            <div className="bg-white/10 backdrop-blur-sm border border-white/30 rounded-xl p-1">
              <button
                onClick={showLogoutModal}
                className="w-full flex items-center justify-center p-3 rounded-lg text-white hover:bg-white/20 transition-all duration-200 hover:shadow-md active:scale-95"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </aside>
      ) : (
        <aside
          className={`fixed xl:static z-40 h-screen bg-gradient-to-b ${theme.bg} backdrop-blur-xl border border-white/20 flex flex-col flex-shrink-0 w-64 transform transition-all duration-700 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'} shadow-2xl ${theme.glow} ml-4 mb-4 mr-4 rounded-b-3xl`}
          style={{
            height: 'calc(100vh - 2rem)',
            top: '0',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1)'
          }}
        >

      {/* Logo Header */}
      <div className="p-6 border-b border-white/20 flex-shrink-0">
        <Link href="/dashboard" className="group">
          <div className="flex items-center space-x-3">
            {/* Logo Icon */}
            <div className={`w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center group-hover:scale-110 transition-all duration-300 shadow-lg`}>
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            
            {/* Brand Text */}
            <div className={`flex flex-col transition-all duration-300 ${showBrandText && !isCollapsed ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
              <span className="font-bold text-xl text-white group-hover:text-white/90 transition-colors duration-300">
                MASHER
              </span>
              <span className={`text-xs font-medium px-2 py-1 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white/90 mt-1 inline-block w-fit`}>
                {userRoles.includes('super_admin') ? 'Head Admin' : 
                 userRoles.includes('admin') ? 'Admin' : 
                 userRoles.includes('instructor') ? 'Instructor' : 
                 userRoles.includes('ta_scheduler') ? 'Scheduler' :
                 userRoles.includes('grad_student') ? 'Graduate' :
                 'User'}
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-3 overflow-y-auto">


        {/* Role-specific navigation */}
        {userRoles.includes('super_admin') ? (
          /* Super Admin navigation - show all admin and scheduler tools */
          <>
            <Link 
              href="/dashboard"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/dashboard' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/dashboard' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-medium">Dashboard</span>
            </Link>

            <div>
              <button 
                onClick={() => {
                  setIsAdminExpanded(true);
                  router.push('/admin');
                }}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                  pathname === '/admin' 
                    ? `${theme.active} text-white shadow-lg` 
                    : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-lg ${pathname === '/admin' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <span className="font-medium">Management</span>
                </div>
                <svg 
                  className={`w-4 h-4 transition-transform duration-300 ${isAdminExpanded ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {/* Admin Management Subsections */}
              {isAdminExpanded && (
                <div className="mt-2 ml-6 space-y-1">
                  <Link 
                    href="/admin#instructor-assignment"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'instructor-assignment' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Instructor Assignment
                  </Link>
                  <Link 
                    href="/admin#academic-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'academic-management' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Academic Management
                  </Link>
                  <Link 
                    href="/admin#user-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'user-management' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    User Management
                  </Link>
                  <Link 
                    href="/admin#import-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'import-management' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Import Management
                  </Link>
                  <Link 
                    href="/admin#session-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'session-management' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Session Management
                  </Link>
                  <Link 
                    href="/admin#deadline-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'deadline-management' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Deadline Management
                  </Link>
                  <Link 
                    href="/admin/ended-sessions"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      pathname === '/admin/ended-sessions' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Archived Data
                  </Link>
                </div>
              )}
            </div>

            <Link 
              href="/admin/audit-logs"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/admin/audit-logs' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/admin/audit-logs' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-medium">Audit Logs</span>
            </Link>

            <Link 
              href="/ta-scheduler"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/ta-scheduler' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/ta-scheduler' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-medium">Analytics</span>
            </Link>
          </>
        ) : userRoles.includes('admin') ? (
          /* Admin navigation - show Dashboard and Management */
          <>
            <Link 
              href="/dashboard"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/dashboard' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/dashboard' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-medium">Dashboard</span>
            </Link>

            <div>
              <button 
                onClick={() => {
                  setIsAdminExpanded(true);
                  router.push('/admin');
                }}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                  pathname === '/admin' 
                    ? `${theme.active} text-white shadow-lg` 
                    : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-lg ${pathname === '/admin' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <span className="font-medium">Management</span>
                </div>
                <svg 
                  className={`w-4 h-4 transition-transform duration-300 ${isAdminExpanded ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {/* Admin Management Subsections */}
              {isAdminExpanded && (
                <div className="mt-2 ml-6 space-y-1">
                  <Link 
                    href="/admin#instructor-assignment"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'instructor-assignment' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Instructor Assignment
                  </Link>
                  <Link 
                    href="/admin#academic-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'academic-management' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Academic Management
                  </Link>
                  <Link 
                    href="/admin#user-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'user-management' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    User Management
                  </Link>
                  <Link 
                    href="/admin#import-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'import-management' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Import Management
                  </Link>
                  <Link 
                    href="/admin#session-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'session-management' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Session Management
                  </Link>
                  <Link 
                    href="/admin#deadline-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'deadline-management' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Deadline Management
                  </Link>
                  <Link 
                    href="/admin/ended-sessions"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      pathname === '/admin/ended-sessions' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Archived Data
                  </Link>
                </div>
              )}
            </div>

            <Link 
              href="/ta-scheduler"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/ta-scheduler' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/ta-scheduler' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-medium">Analytics</span>
            </Link>

            <Link 
              href="/admin/audit-logs"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/admin/audit-logs' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/admin/audit-logs' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-medium">Audit Logs</span>
            </Link>
          </>
        ) : isScheduler ? (
          /* Scheduler navigation - show Dashboard and Scheduler tools */
          <>
            <Link 
              href="/dashboard"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/dashboard' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/dashboard' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-medium">Dashboard</span>
            </Link>

            <Link 
              href="/ta-scheduler"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/ta-scheduler' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/ta-scheduler' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-medium">Analytics</span>
            </Link>

            <Link 
              href="/ta-assigning"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/ta-assigning' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/ta-assigning' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <span className="font-medium">Assign TAs</span>
            </Link>

            <Link 
              href="/ta-review"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/ta-review' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/ta-review' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-medium">TA Review</span>
            </Link>

            <Link 
              href="/ta-scheduler/final-exam-assignments"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/ta-scheduler/final-exam-assignments' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/ta-scheduler/final-exam-assignments' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-medium">Final Exam Assignments</span>
            </Link>
            <div>
              <button 
                onClick={() => {
                  setIsSchedulerExpanded(true);
                  router.push('/ta-scheduler/manage-courses-instructors');
                }}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                  pathname === '/ta-scheduler/manage-courses-instructors' 
                    ? `${theme.active} text-white shadow-lg` 
                    : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-lg ${pathname === '/ta-scheduler/manage-courses-instructors' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <span className="font-medium">Management</span>
                </div>
                <svg 
                  className={`w-4 h-4 transition-transform duration-300 ${isSchedulerExpanded ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {/* Scheduler Management Subsections */}
              {isSchedulerExpanded && (
                <div className="mt-2 ml-6 space-y-1">
                  <Link 
                    href="/ta-scheduler/manage-courses-instructors#instructor-assignment"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'instructor-assignment' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Instructor Assignment
                  </Link>
                  <Link 
                    href="/ta-scheduler/manage-courses-instructors#academic-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'academic-management' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Academic Management
                  </Link>
                  <Link 
                    href="/ta-scheduler/manage-courses-instructors#session-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'session-management' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Session Management
                  </Link>
                  <Link 
                    href="/ta-scheduler/manage-courses-instructors#deadline-management"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      visibleSection === 'deadline-management' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Deadline Management
                  </Link>
                  <Link 
                    href="/admin/ended-sessions"
                    className={`block px-3 py-2 text-sm rounded-lg transition-all duration-300 ${
                      pathname === '/admin/ended-sessions' 
                        ? `bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium shadow-sm` 
                        : 'text-white/80 hover:text-white hover:bg-white/20 hover:backdrop-blur-sm'
                    }`}
                  >
                    Archived Data
                  </Link>

                </div>
              )}
            </div>
          </>
        ) : isInstructor ? (
          /* Instructor navigation - show Dashboard and TA Requests */
          <>
            <Link 
              href="/dashboard"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/dashboard' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/dashboard' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-medium">Dashboard</span>
            </Link>

            <Link 
              href="/instructor"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/instructor' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/instructor' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <span className="font-medium">TA Requests</span>
            </Link>

            <Link 
              href="/instructor/history"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/instructor/history' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/instructor/history' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="font-medium">History</span>
            </Link>

            <Link 
              href="/instructor/ta-assignments"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/instructor/ta-assignments' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/instructor/ta-assignments' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <span className="font-medium">TA Assignments</span>
            </Link>
          </>
        ) : userRoles.includes('grad_student') ? (
          /* Graduate Student navigation - show Dashboard and TA Application (same as regular user) */
          <>
            <Link 
              href="/dashboard"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/dashboard' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/dashboard' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-medium">Dashboard</span>
            </Link>

            <Link 
              href="/ta-application"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname.startsWith('/ta-application') 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname.startsWith('/ta-application') ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-medium">TA Application</span>
            </Link>
            {/* Final Exam Assignments Dropdown */}
            <div className="space-y-2">
              <button
                onClick={() => setIsFinalExamExpanded(!isFinalExamExpanded)}
                className={`flex items-center justify-between w-full px-4 py-3 rounded-xl transition-all duration-300 group ${
                  pathname.startsWith('/student-dashboard/final-exam') 
                    ? `${theme.active} text-white shadow-lg` 
                    : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-lg ${pathname.startsWith('/student-dashboard/final-exam') ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <span className="font-medium">Final Exam Assignments</span>
                </div>
                <svg 
                  className={`w-4 h-4 transition-transform duration-300 ${isFinalExamExpanded ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {isFinalExamExpanded && (
                <div className="ml-6 space-y-2">
                  <Link 
                    href="/student-dashboard/final-exam-availability"
                    className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-300 group text-sm ${
                      pathname === '/student-dashboard/final-exam-availability' 
                        ? `${theme.active} text-white shadow-md` 
                        : `text-white/80 ${theme.hover} hover:shadow-md hover:scale-[1.01]`
                    }`}
                  >
                    <div className={`p-1 rounded-md ${pathname === '/student-dashboard/final-exam-availability' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    </div>
                    <span className="font-medium">Apply</span>
                  </Link>
                  
                  <Link 
                    href="/student-dashboard/final-exam-assignments"
                    className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-300 group text-sm ${
                      pathname === '/student-dashboard/final-exam-assignments' 
                        ? `${theme.active} text-white shadow-md` 
                        : `text-white/80 ${theme.hover} hover:shadow-md hover:scale-[1.01]`
                    }`}
                  >
                    <div className={`p-1 rounded-md ${pathname === '/student-dashboard/final-exam-assignments' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <span className="font-medium">View My Assignments</span>
                  </Link>
                </div>
              )}
            </div>
          </>
        ) : userRoles.includes('student') ? (
          /* Regular user navigation - show Dashboard and TA Application */
          <>
            <Link 
              href="/dashboard"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/dashboard' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/dashboard' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-medium">Dashboard</span>
            </Link>

            <Link 
              href="/ta-application"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname.startsWith('/ta-application') 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname.startsWith('/ta-application') ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-medium">TA Application</span>
            </Link>
          </>
        ) : (
          /* Default navigation for unknown roles - show only Profile */
          <>
            <Link 
              href="/profile"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                pathname === '/profile' 
                  ? `${theme.active} text-white shadow-lg` 
                  : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
              }`}
            >
              <div className={`p-1.5 rounded-lg ${pathname === '/profile' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <span className="font-medium">Profile</span>
            </Link>
          </>
        )}
      </nav>

      {/* Profile Link - show for all users when on profile page */}
      {pathname === '/profile' && (
        <div className="px-4 py-2">
          <Link 
            href="/profile"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
              pathname === '/profile' 
                ? `${theme.active} text-white shadow-lg` 
                : `text-white/90 ${theme.hover} hover:shadow-lg hover:scale-[1.02]`
            }`}
          >
            <div className={`p-1.5 rounded-lg ${pathname === '/profile' ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'} transition-all duration-300`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <span className="font-medium">Profile</span>
          </Link>
        </div>
      )}

      {/* Logout Button */}
      <div className="px-4 py-4 border-t border-white/20">
        <div className="bg-white/10 backdrop-blur-sm border border-white/30 rounded-xl p-1">
          <LogoutButton />
        </div>
      </div>
      
        </aside>
      )}


    </>
  );
}

export default AnalyticsSidebar;