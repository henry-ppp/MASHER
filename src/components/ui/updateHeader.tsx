'use client';

import { useState, useEffect } from 'react';
import ProfileButton from '@/components/ProfileButton';

interface UpdateHeaderProps {
  heading: string;
  subheading?: string;
}

export default function UpdateHeader({ heading, subheading }: UpdateHeaderProps) {
  const [userRoles, setUserRoles] = useState<string[]>([]);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);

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
    <header className="sticky top-0 z-10 pl-2 pr-6 py-4 flex justify-between items-center">
      <div className={`bg-gradient-to-r ${theme.bg} backdrop-blur-xl border border-white/20 rounded-3xl px-4 py-4 flex justify-between items-center w-full shadow-2xl ${theme.glow}`}
           style={{
             boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1)'
           }}>
        <div className="flex items-center space-x-4">
          {/* Role-based accent line */}
          <div className="w-1 h-12 rounded-full bg-white/30"></div>
          
          {/* Content */}
          <div>
            <h1 className={`text-2xl font-bold ${theme.text}`}>{heading}</h1>
            {subheading && (
              <p className="text-white/80 mt-1">{subheading}</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <ProfileButton />
        </div>
      </div>
    </header>
  );
} 