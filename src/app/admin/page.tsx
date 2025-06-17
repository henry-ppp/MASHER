"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AcademicManagement from '@/components/admin/sections/AcademicManagement';

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user?.roles?.includes("admin")) {
      router.push("/login");
    } else {
      setLoading(false);
    }
  }, [router]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-lg p-6 transition-all duration-500 ease-in-out">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-12 w-1 bg-gradient-to-b from-indigo-600 to-purple-600 rounded-full"></div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          </div>
          <AcademicManagement />
        </div>
      </div>
    </div>
  );
} 