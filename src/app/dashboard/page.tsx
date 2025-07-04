'use client';

import { useEffect, useState } from 'react';
import Sidebar from '@/components/ui/sidebar';
import Calendar from '@/components/Calendar';
import ProfileIcon from '@/components/ProfileButton';
import TaskToday from '@/components/ui/task-today';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    setUser(userData);
  }, []);

  const isInstructor = user?.roles?.includes('instructor');

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-auto">
        <header className="bg-white border-b border-[#dfdfdf] p-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">
              {isInstructor ? 'Instructor Dashboard' : 'Dashboard'}
            </h1>
            {isInstructor && (
              <p className="text-gray-600">
                Welcome back, {user?.legal_first_name || user?.preferred_name || 'Instructor'}
              </p>
            )}
          </div>
          <ProfileIcon />
        </header>
        <main className="flex-1 p-6 flex gap-6">
          <div className="flex-1">
            <Calendar />
          </div>
          <div className="w-80">
            <TaskToday />
          </div>
        </main>
      </div>
    </div>
  );
}
