'use client';

import { useState, useEffect } from 'react';
import ProfileButton from '@/components/ProfileButton';
import { NotificationsButton } from '@/components/NotificationsButton';
import { ChevronLeft } from 'lucide-react';

interface BreadcrumbItem {
  name: string;
  active: boolean;
  onClick?: () => void;
}

interface UpdateHeaderProps {
  heading: string;
  subheading?: string;
  breadcrumbs?: BreadcrumbItem[];
  showBreadcrumbsOnly?: boolean;
}

export default function UpdateHeader({ heading, subheading, breadcrumbs, showBreadcrumbsOnly = false }: UpdateHeaderProps) {
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedCollapsedState = localStorage.getItem('sidebarCollapsed');
      return savedCollapsedState !== null ? JSON.parse(savedCollapsedState) : false;
    }
    return false;
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);

  const toggleSidebar = () => {
    const newCollapsedState = !isCollapsed;
    setIsCollapsed(newCollapsedState);
    localStorage.setItem('sidebarCollapsed', JSON.stringify(newCollapsedState));
    
    // Dispatch custom event to notify sidebar
    window.dispatchEvent(new CustomEvent('toggleSidebar', { detail: newCollapsedState }));
  };

  const getRoleTheme = () => {
    if (userRoles.includes('super_admin')) {
      return {
        bg: 'from-purple-900 via-purple-800 to-purple-900',
        accent: 'purple-600',
        text: 'text-white',
        glow: 'shadow-purple-500/30'
      };
    } else if (userRoles.includes('admin')) {
      return {
        bg: 'from-pink-900 via-pink-800 to-pink-900',
        accent: 'pink-600',
        text: 'text-white',
        glow: 'shadow-pink-500/30'
      };
    } else if (userRoles.includes('ta_scheduler')) {
      return {
        bg: 'from-orange-900 via-orange-800 to-orange-900',
        accent: 'orange-600',
        text: 'text-white',
        glow: 'shadow-orange-500/30'
      };
    } else if (userRoles.includes('instructor')) {
      return {
        bg: 'from-blue-900 via-blue-800 to-blue-900',
        accent: 'blue-600',
        text: 'text-white',
        glow: 'shadow-blue-500/30'
      };
    } else if (userRoles.includes('grad_student')) {
      return {
        bg: 'from-emerald-900 via-emerald-800 to-emerald-900',
        accent: 'emerald-600',
        text: 'text-white',
        glow: 'shadow-emerald-500/30'
      };
    } else if (userRoles.includes('student')) {
      return {
        bg: 'from-cyan-900 via-cyan-800 to-cyan-900',
        accent: 'cyan-600',
        text: 'text-white',
        glow: 'shadow-cyan-500/30'
      };
    } else {
      return {
        bg: 'from-slate-900 via-slate-800 to-slate-900',
        accent: 'slate-600',
        text: 'text-white',
        glow: 'shadow-slate-500/30'
      };
    }
  };

  const theme = getRoleTheme();

  return (
    <header className="sticky top-0 z-10 flex justify-between items-center">
      <div className={`bg-gradient-to-r ${theme.bg} backdrop-blur-xl border-b border-white/20 px-4 py-4 flex justify-between items-center w-full ${theme.glow} rounded-bl-lg`}>
        <div className="flex items-center space-x-4">
          {/* Sidebar Toggle Button */}
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors duration-200 text-white"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <svg width="24" height="24" viewBox="0 0 64 64" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
              <path d="M49.984,56l-35.989,0c-3.309,0 -5.995,-2.686 -5.995,-5.995l0,-36.011c0,-3.308 2.686,-5.995 5.995,-5.995l35.989,0c3.309,0 5.995,2.687 5.995,5.995l0,36.011c0,3.309 -2.686,5.995 -5.995,5.995Zm-25.984,-4.001l0,-39.999l-9.012,0c-1.65,0 -2.989,1.339 -2.989,2.989l0,34.021c0,1.65 1.339,2.989 2.989,2.989l9.012,0Zm24.991,-39.999l-20.991,0l0,39.999l20.991,0c1.65,0 2.989,-1.339 2.989,-2.989l0,-34.021c0,-1.65 -1.339,-2.989 -2.989,-2.989Z"/>
            </svg>
          </button>
          
          {/* Role-based accent line */}
          <div className="w-1 h-12 rounded-full bg-white/30"></div>
          
          {/* Content with Breadcrumbs */}
          <div className="flex flex-col">
            {/* Breadcrumbs */}
            {breadcrumbs && breadcrumbs.length > 0 && (
              <nav className="flex items-center space-x-2 text-lg text-white/70 mb-2">
                {breadcrumbs.map((crumb, index) => (
                  <div key={index} className="flex items-center">
                    {index > 0 && <ChevronLeft className="w-5 h-5 mx-3" />}
                    {crumb.onClick ? (
                      <button
                        onClick={crumb.onClick}
                        className="hover:text-white transition-colors text-lg font-medium"
                      >
                        {crumb.name}
                      </button>
                    ) : (
                      <span className={`text-lg font-medium ${crumb.active ? 'text-white' : 'text-white/70'}`}>
                        {crumb.name}
                      </span>
                    )}
                  </div>
                ))}
              </nav>
            )}
            
            {/* Main Content - Only show if not breadcrumbs only */}
            {!showBreadcrumbsOnly && (
              <div>
                <h1 className={`text-2xl font-bold ${theme.text}`}>{heading}</h1>
                {subheading && (
                  <p className="text-white/80 mt-1">{subheading}</p>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <NotificationsButton />
          <ProfileButton />
        </div>
      </div>
    </header>
  );
} 