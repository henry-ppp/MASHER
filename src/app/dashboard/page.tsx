'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '@/components/ui/sidebar';
import Calendar from '@/components/Calendar';
import ProfileButton from '@/components/ProfileButton';
import { NotificationsButton } from '@/components/NotificationsButton';
import TaskToday from '@/components/ui/task-today';
import CalendarWithEvents from '@/components/calendar/CalendarWithEvents';
import {
  Calendar as CalendarIcon,
  CheckSquare,
  Clock,
  TrendingUp,
  Users,
  BarChart3
} from 'lucide-react';

// Animated Loading Component
const DashboardLoadingAnimation = () => (
  <div className="flex h-screen overflow-hidden">
    <Sidebar />
    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-100 overflow-auto">
      <div className="text-center max-w-lg">
        {/* Animated Icon */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, type: "spring" }}
          className="mb-8"
        >
          <div className="relative">
            <motion.div
              animate={{
                rotate: 360,
                scale: [1, 1.1, 1]
              }}
              transition={{
                rotate: { duration: 4, repeat: Infinity, ease: "linear" },
                scale: { duration: 3, repeat: Infinity, ease: "easeInOut" }
              }}
              className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full blur-xl opacity-30"
            />
            <div className="relative bg-gradient-to-r from-indigo-600 to-purple-700 text-white p-8 rounded-2xl shadow-2xl">
              <CalendarIcon className="w-16 h-16 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Dashboard</h2>
              <p className="text-indigo-100">Loading your workspace...</p>
            </div>
          </div>
        </motion.div>

        {/* Loading Steps */}
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center justify-center space-x-3"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <CalendarIcon className="w-5 h-5 text-indigo-600" />
            </motion.div>
            <span className="text-gray-700">Initializing calendar...</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="flex items-center justify-center space-x-3"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear", delay: 0.2 }}
            >
              <CheckSquare className="w-5 h-5 text-purple-600" />
            </motion.div>
            <span className="text-gray-700">Loading tasks...</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="flex items-center justify-center space-x-3"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear", delay: 0.4 }}
            >
              <TrendingUp className="w-5 h-5 text-pink-600" />
            </motion.div>
            <span className="text-gray-700">Preparing analytics...</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 }}
            className="flex items-center justify-center space-x-3"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear", delay: 0.6 }}
            >
              <Users className="w-5 h-5 text-blue-600" />
            </motion.div>
            <span className="text-gray-700">Setting up your profile...</span>
          </motion.div>
        </div>

        {/* Progress Bar */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ duration: 2.5, ease: "easeInOut" }}
          className="mt-8 h-2 bg-indigo-200 rounded-full overflow-hidden"
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 2.5, ease: "easeInOut" }}
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-600"
          />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="mt-4 text-sm text-gray-600"
        >
          Welcome back! Your dashboard is ready...
        </motion.p>
      </div>
    </div>
  </div>
);

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    setUser(userData);

    // Check if user has already visited dashboard in this session
    const hasVisitedDashboard = sessionStorage.getItem('hasVisitedDashboard');
    console.log('Dashboard: Has visited before:', hasVisitedDashboard);

    if (hasVisitedDashboard === 'true') {
      // Fast load for subsequent visits
      console.log('Dashboard: Subsequent visit - fast loading');
      setLoading(false);
    } else {
      // First visit - show full animation
      console.log('Dashboard: First visit - showing full animation');

      // Set session storage after animation starts, not immediately
      setTimeout(() => {
        console.log('Dashboard: Setting session storage to true after animation starts');
        sessionStorage.setItem('hasVisitedDashboard', 'true');
      }, 1000);

      // Simulate loading time for better UX
      const timer = setTimeout(() => {
        console.log('Dashboard: Loading animation complete');
        setLoading(false);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, []);

  const isInstructor = user?.roles?.includes('instructor');

  if (loading) {
    return <DashboardLoadingAnimation />;
  }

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
          <div className="flex items-center space-x-4">
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>
        <main className="flex-1 p-6 flex gap-6">
          <CalendarWithEvents />
        </main>
      </div>
    </div>
  );
}
