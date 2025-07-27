"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AcademicManagement from '@/components/admin/sections/AcademicManagement';
import { UserManagement } from '@/components/admin/sections/UserManagement';
import { SessionManagement } from '@/components/admin/sections/SessionManagement';
import { DeadlineManagement } from '@/components/admin/sections/DeadlineManagement';
import { ImportManagement } from '@/components/admin/sections/ImportManagement';
import InstructorAssignment from '@/components/admin/sections/InstructorAssignment';
import Sidebar from '@/components/ui/sidebar';
import ProfileButton from '@/components/ProfileButton';

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    console.log("Admin page - User data:", userData);
    console.log("Admin page - User roles:", userData?.roles);
    
    if (!userData?.roles?.includes("admin") && !userData?.roles?.includes("super_admin")) {
      console.log("Admin page - User not authorized, redirecting to login");
      router.push("/login");
      return;
    }
    console.log("Admin page - User authorized, setting user");
    setUser(userData);
    setLoading(false);
  }, [router]);

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-pink-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading admin dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b border-[#dfdfdf] p-4 flex justify-between items-center flex-shrink-0">
          <div>
            <h1 className="text-2xl font-bold">Management Dashboard</h1>
            <p className="text-gray-600">
              Welcome back, {user?.legal_first_name || user?.preferred_name || 'Administrator'}
            </p>
          </div>
          <ProfileButton />
        </header>
        
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            <div className="space-y-6">

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-12 w-1 bg-gradient-to-b from-pink-600 to-purple-600 rounded-full"></div>
                  <h2 className="text-2xl font-semibold text-gray-900">Instructor Assignment</h2>
                </div>
                <InstructorAssignment />
              </div>


              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-12 w-1 bg-gradient-to-b from-pink-600 to-purple-600 rounded-full"></div>
                  <h2 className="text-2xl font-semibold text-gray-900">Academic Management</h2>
                </div>
                <AcademicManagement />
              </div>


              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-12 w-1 bg-gradient-to-b from-pink-600 to-purple-600 rounded-full"></div>
                  <h2 className="text-2xl font-semibold text-gray-900">User Management</h2>
                </div>
                <UserManagement />
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-12 w-1 bg-gradient-to-b from-pink-600 to-purple-600 rounded-full"></div>
                  <h2 className="text-2xl font-semibold text-gray-900">Bulk Import</h2>
                </div>
                <ImportManagement />
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <SessionManagement />
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <DeadlineManagement />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
} 