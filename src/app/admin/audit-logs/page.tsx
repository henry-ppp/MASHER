"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuditLogs } from '@/components/admin/audit/AuditLogs';
import Sidebar from '@/components/ui/updateSidebar';
import ProfileButton from '@/components/ProfileButton';

export default function AuditLogsPage() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      if (!userData?.roles?.includes('admin') && !userData?.roles?.includes('super_admin')) {
        router.push('/login');
      } else {
        setUser(userData);
        setLoading(false);
      }
    } catch (e) {
      router.push('/login');
    }
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-pink-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading audit logs...</p>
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
            <h1 className="text-2xl font-bold">Audit Logs</h1>
            <p className="text-gray-600">
              Welcome back, {user?.legal_first_name || user?.preferred_name || 'Administrator'}
            </p>
          </div>
          <ProfileButton />
        </header>
        
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            <AuditLogs />
          </div>
        </main>
      </div>
    </div>
  );
} 