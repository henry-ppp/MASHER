"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AnalyticsSidebar from '@/components/ui/sidebar';
import ProfileButton from '@/components/ProfileButton';

const MOCK_TERMS = [
  { label: '2025 Winter 1 Finals', value: '2025W1' },
  { label: '2025 Winter 2 Finals', value: '2025W2' },
];

const MOCK_EXAM_PERIOD = {
  '2025W2': { start: 'Apr 6, 2025', end: 'Apr 19, 2025' },
  '2025W1': { start: 'Dec 1, 2024', end: 'Dec 15, 2024' },
};

const MOCK_UNAVAILABLE = [
  { id: 1, date: 'Mon, Apr 10', time: '1:00 PM – 3:00 PM' },
  { id: 2, date: 'Thu, Apr 13', time: '8:00 AM – 11:00 AM' },
  { id: 3, date: 'Thu, Apr 13', time: '5:00 PM – 7:00 PM' },
];

export default function FinalExamAvailabilityPage() {
  const router = useRouter();
  const [selectedTerm, setSelectedTerm] = useState('2025W2');
  const [unavailable, setUnavailable] = useState(MOCK_UNAVAILABLE);
  const [confirmed, setConfirmed] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const examPeriod = MOCK_EXAM_PERIOD[selectedTerm];

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      if (!token || !user) {
        router.push('/login');
        return;
      }
      try {
        const userData = JSON.parse(user);
        if (!userData.id) {
          router.push('/login');
          return;
        }
        const userRoles = userData.roles || [];
        const isStudent = userRoles.includes('student') || userRoles.includes('ta');
        if (!isStudent) {
          if (userRoles.includes('admin')) {
            router.push('/admin');
          } else if (userRoles.includes('instructor')) {
            router.push('/instructor');
          } else if (userRoles.includes('ta_scheduler')) {
            router.push('/ta-scheduler');
          } else {
            router.push('/dashboard');
          }
          return;
        }
        setIsAuthenticated(true);
      } catch (error) {
        router.push('/login');
        return;
      }
    };
    checkAuth();
    setIsLoading(false);
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
        <span className="ml-3 text-gray-600">Loading...</span>
      </div>
    );
  }
  if (!isAuthenticated) {
    return null;
  }

  const handleDelete = (id: number) => {
    setUnavailable(unavailable.filter(slot => slot.id !== id));
  };

  const handleClearAll = () => {
    setUnavailable([]);
  };

  const handleMarkAllAvailable = () => {
    setUnavailable([]);
  };

  const handleSave = () => {
    // Save logic here
    alert('Availability saved!');
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <AnalyticsSidebar />
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-[#dfdfdf] p-4 flex justify-between items-center flex-shrink-0">
          <h1 className="text-2xl font-bold">Final Exam Availability</h1>
          <div className="flex items-center gap-4">
            <ProfileButton />
          </div>
        </header>
        {/* Page Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow p-8 mt-8">
            <p className="text-gray-700 mb-6">
              Please indicate when you are <b>NOT available</b> during the final exam period. Most exams will be scheduled on weekdays between 8:00 AM and 9:00 PM. Your availability will help us assign invigilation duties appropriately.
            </p>
            <div className="flex flex-wrap items-center gap-4 mb-4">
              <select
                className="border rounded px-3 py-2"
                value={selectedTerm}
                onChange={e => setSelectedTerm(e.target.value)}
              >
                {MOCK_TERMS.map(term => (
                  <option key={term.value} value={term.value}>{term.label}</option>
                ))}
              </select>
              <span className="text-gray-600">Exam period</span>
              <span className="font-medium">{examPeriod.start} – {examPeriod.end}</span>
              <button className="border rounded px-3 py-2 ml-4" onClick={handleClearAll}>Clear All</button>
              <button className="border rounded px-3 py-2" onClick={handleMarkAllAvailable}>Mark All as Available</button>
            </div>
            <div className="flex items-center gap-4 mb-2">
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 bg-red-500 rounded inline-block"></span>
                <span className="text-gray-700">Not Available</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 bg-green-200 rounded inline-block border border-green-400"></span>
                <span className="text-gray-700">Available</span>
              </span>
            </div>
            <div className="flex gap-8">
              {/* Calendar grid placeholder - replace with your actual calendar component */}
              <div className="flex-1">
                <div className="bg-gray-50 rounded-lg p-4 min-h-[300px] flex items-center justify-center text-gray-400">
                  {/* <CalendarComponent ... /> */}
                  Calendar goes here
                </div>
              </div>
              {/* Summary Panel */}
              <div className="w-72 bg-gray-50 rounded-lg p-4 border border-gray-200">
                <h2 className="font-semibold mb-2">Summary</h2>
                <ul className="mb-2">
                  {unavailable.map(slot => (
                    <li key={slot.id} className="flex items-center justify-between text-red-600 mb-1">
                      <span>
                        <span className="font-medium">{slot.date}</span>
                        <br />
                        <span className="text-black font-normal">{slot.time}</span>
                      </span>
                      <button onClick={() => handleDelete(slot.id)} className="ml-2 text-gray-400 hover:text-red-600">
                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6h18M9 6v12a2 2 0 002 2h2a2 2 0 002-2V6m-6 0V4a2 2 0 012-2h2a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="text-gray-700 text-sm mt-2">{unavailable.length} of 72 hours not available</div>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-8">
              <button
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded shadow disabled:bg-gray-300"
                onClick={handleSave}
                disabled={!confirmed}
              >
                Save Availability
              </button>
              <label className="flex items-center gap-2 text-gray-700">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={e => setConfirmed(e.target.checked)}
                />
                I confirm this is my tinal availability for the exam period.
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 