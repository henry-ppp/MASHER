"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AcademicManagement from '@/components/admin/sections/AcademicManagement';
import { UserManagement } from '@/components/admin/sections/UserManagement';
import { ImportManagement } from '@/components/admin/sections/ImportManagement';
import AnalyticsSidebar from '@/components/analytics/sidebar';
import ProfileIcon from '@/components/ProfileButton';
import LogoutButton from '@/components/LogoutButton';

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user?.roles?.includes("admin")) {
      router.push("/login");
    } else {
      setLoading(false);
      // Trigger slide-in animation after component mounts
      requestAnimationFrame(() => {
        setIsVisible(true);
      });
    }
  }, [router]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-600 to-purple-600">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
    </div>
  );

  return (
    <div className="min-h-screen relative overflow-hidden flex">
      {/* Animated Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 animate-gradient-x"></div>
      
      {/* Sidebar */}
      <AnalyticsSidebar />

      {/* Main Content Area */}
      <div className="flex-1 relative">
        {/* Profile Icon */}
        <div className="fixed top-8 right-8 z-50">
          <ProfileIcon />
        </div>

        {/* Logout Button */}
        <div className="fixed bottom-8 left-8 z-50">
          <LogoutButton />
        </div>

        {/* Main Content */}
        <div className={`container mx-auto p-6 pt-12 transition-all duration-500 ease-in-out transform relative ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}>
          <h1 className="text-4xl font-bold text-white mb-8 tracking-wide">MANAGEMENT DASHBOARD</h1>
          <div className="space-y-6">
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-6 transition-all duration-500 ease-in-out hover:shadow-3xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-12 w-1 bg-gradient-to-b from-indigo-600 to-purple-600 rounded-full"></div>
                <h2 className="text-2xl font-semibold text-gray-900">Academic Management</h2>
              </div>
              <AcademicManagement />
            </div>

            <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-6 transition-all duration-500 ease-in-out hover:shadow-3xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-12 w-1 bg-gradient-to-b from-indigo-600 to-purple-600 rounded-full"></div>
                <h2 className="text-2xl font-semibold text-gray-900">User Management</h2>
              </div>
              <UserManagement />
            </div>

            <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-6 transition-all duration-500 ease-in-out hover:shadow-3xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-12 w-1 bg-gradient-to-b from-indigo-600 to-purple-600 rounded-full"></div>
                <h2 className="text-2xl font-semibold text-gray-900">Bulk Import</h2>
              </div>
              <ImportManagement />
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes gradient-x {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 15s ease infinite;
        }
      `}</style>
    </div>
  );
} 