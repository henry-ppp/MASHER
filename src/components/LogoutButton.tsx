'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { LogOut } from 'lucide-react';

export default function LogoutButton() {
  const router = useRouter();
  const [userRoles, setUserRoles] = useState<string[]>([]);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);

  const handleLogout = async () => {
    console.log('=== LOGOUT PROCESS STARTED ===');
    
    try {
      // Get JWT token from localStorage
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      
      if (token && user.email) {
        console.log('Calling logout API for user:', user.email);
        
        // Call logout API with JWT token
        const response = await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          console.log('Logout API call successful');
        } else {
          console.warn('Logout API call failed:', response.status);
        }
      } else {
        console.warn('No token or user email found for logout API call');
      }
    } catch (error) {
      console.error('Error calling logout API:', error);
    }
    
    console.log('Before logout - sessionStorage:', {
      hasVisitedInstructor: sessionStorage.getItem('hasVisitedInstructor'),
      hasVisitedDashboard: sessionStorage.getItem('hasVisitedDashboard')
    });
    
    // Destroy session tracking
    try {
      const { destroySessionTracker } = await import('@/lib/session-tracker');
      destroySessionTracker();
      console.log('Session tracking destroyed');
    } catch (error) {
      console.warn('Failed to destroy session tracking:', error);
    }

    // Clear JWT and user data from localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Clear session storage to reset animation states
    sessionStorage.removeItem('hasVisitedInstructor');
    sessionStorage.removeItem('hasVisitedDashboard');
    
    console.log('After logout - sessionStorage:', {
      hasVisitedInstructor: sessionStorage.getItem('hasVisitedInstructor'),
      hasVisitedDashboard: sessionStorage.getItem('hasVisitedDashboard')
    });
    console.log('Logout complete, redirecting to login...');
    
    // Redirect to login page
    router.push('/login');
  };

  const getButtonStyles = () => {
    if (userRoles.includes('admin')) {
      return 'bg-pink-50 hover:bg-pink-100 text-pink-700 border-pink-200 hover:border-pink-300';
    } else if (userRoles.includes('instructor')) {
      return 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200 hover:border-blue-300';
    } else {
      return 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200 hover:border-gray-300';
    }
  };

  return (
    <button
      onClick={handleLogout}
      className={`w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg border transition-all duration-200 hover:shadow-md active:scale-95 ${getButtonStyles()}`}
    >
      <LogOut className="w-5 h-5" />
      <span className="font-medium">Logout</span>
    </button>
  );
} 