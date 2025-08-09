'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface GlobalLogoutModalContextType {
  showLogoutModal: () => void;
  hideLogoutModal: () => void;
}

const GlobalLogoutModalContext = createContext<GlobalLogoutModalContextType | undefined>(undefined);

export const useGlobalLogoutModal = () => {
  const context = useContext(GlobalLogoutModalContext);
  if (!context) {
    throw new Error('useGlobalLogoutModal must be used within a GlobalLogoutModalProvider');
  }
  return context;
};

interface GlobalLogoutModalProviderProps {
  children: ReactNode;
}

export function GlobalLogoutModalProvider({ children }: GlobalLogoutModalProviderProps) {
  const [isOpen, setIsOpen] = useState(false);

  const showLogoutModal = () => setIsOpen(true);
  const hideLogoutModal = () => setIsOpen(false);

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
    
    // Clear JWT and user data from localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Clear session storage to reset animation states
    sessionStorage.removeItem('hasVisitedInstructor');
    sessionStorage.removeItem('hasVisitedDashboard');
    
    console.log('Logout complete, redirecting to login...');
    
    // Redirect to login page
    window.location.href = '/login';
  };

  return (
    <GlobalLogoutModalContext.Provider value={{ showLogoutModal, hideLogoutModal }}>
      {children}
      
      {/* Global Logout Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/20 z-[9999] flex items-center justify-center">
          <div className="bg-white rounded-xl p-8 max-w-2xl shadow-2xl border border-gray-200">
            <div className="flex items-center gap-5 mb-6">
              <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center">
                <svg className="w-7 h-7 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Confirm Logout</h3>
                <p className="text-base text-gray-600 mt-1">Are you sure you want to logout?</p>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                onClick={hideLogoutModal}
                className="flex-1 px-6 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  hideLogoutModal();
                  handleLogout();
                }}
                className="flex-1 px-6 py-3 text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors duration-200 font-semibold"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </GlobalLogoutModalContext.Provider>
  );
} 