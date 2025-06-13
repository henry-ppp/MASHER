'use client';
import React from "react";
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./globals.css";

const locales = {
  'en-US': require('date-fns/locale/en-US'),
}

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

// Sample events for demonstration
const events = [
  {
    title: 'TA Office Hours',
    start: new Date(2024, 2, 20, 10, 0), // March 20, 2024, 10:00 AM
    end: new Date(2024, 2, 20, 11, 0),   // March 20, 2024, 11:00 AM
  },
  {
    title: 'Team Meeting',
    start: new Date(2024, 2, 21, 14, 0), // March 21, 2024, 2:00 PM
    end: new Date(2024, 2, 21, 15, 0),   // March 21, 2024, 3:00 PM
  },
];

export default function Home() {
  // 🟣 TypeScript Test – Uncomment to test type error
  // const number: number = "oops"; // ❌ Type error should be caught

  // 🟡 ESLint Test – Uncomment to test ESLint unused var
  const unused = 42;

  return (
    <div className="min-h-screen bg-[#f7f9fb] flex flex-col">
      {/* Topbar */}
      <div className="flex items-center justify-between px-8 py-4 bg-white shadow-sm">
        <div className="flex items-center gap-4">
          <div className="text-2xl font-bold border-2 border-blue-700 rounded-xl px-4 py-1 text-blue-700 bg-white">MASHER <span className="text-xs ml-2 bg-blue-100 text-blue-700 px-2 py-0.5 rounded">Instructor</span></div>
          <button className="ml-6 px-4 py-2 bg-blue-700 text-white rounded-lg font-semibold">Dashboard</button>
        </div>
        <div className="flex-1 max-w-lg mx-8">
          <input type="text" placeholder="Search" className="w-full px-4 py-2 rounded-full border border-gray-200 focus:outline-none" />
        </div>
        <div className="flex items-center gap-4">
          <button className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
            <span className="material-icons text-gray-500">notifications</span>
          </button>
          <button className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
            <span className="material-icons text-gray-500">person</span>
          </button>
        </div>
      </div>
      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-56 bg-white shadow-md flex flex-col py-8 px-4 gap-2">
          <nav className="flex flex-col gap-2">
            <button className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-blue-50 text-blue-700 font-semibold bg-blue-100 border-l-4 border-blue-700">
              <span className="material-icons">calendar_today</span> Calendar
            </button>
            <button className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-blue-50 text-gray-700">
              <span className="material-icons">menu_book</span> Courses
            </button>
            <button className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-blue-50 text-gray-700">
              <span className="material-icons">check_circle</span> Tasks
            </button>
            <button className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-blue-50 text-gray-700">
              <span className="material-icons">groups</span> TA
            </button>
          </nav>
          <button className="mt-8 flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-700 text-white font-semibold hover:bg-blue-800">
            <span className="material-icons">add</span> Create Task
          </button>
        </aside>
        {/* Main Content (Calendar) */}
        <main className="flex-1 flex flex-col items-center justify-start py-8 px-6 overflow-y-auto">
          <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6">
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              style={{ height: '600px' }}
              views={['month', 'week', 'day']}
              defaultView="month"
            />
          </div>
          {/* Activity Graph Placeholder */}
          <div className="w-full max-w-4xl mt-8 bg-white rounded-xl shadow p-6">
            <div className="font-semibold mb-2">Activity</div>
            <div className="h-32 flex items-center justify-center text-gray-400">[Activity Graph Placeholder]</div>
          </div>
        </main>
        {/* Right Panel */}
        <aside className="w-80 bg-white shadow-md flex flex-col py-8 px-6 gap-6">
          <div>
            <div className="font-semibold text-gray-700 mb-2">Today</div>
            <div className="text-lg font-bold">Thursday, 26 January 2025</div>
            <div className="flex gap-2 mt-4 mb-2">
              {/* Day pills */}
              {["Thu 26", "Fri 27", "Sat 28", "Sun 29", "Mon 30", "Tue 31", "Wed 01"].map(day => (
                <span key={day} className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-semibold">{day}</span>
              ))}
            </div>
            {/* Time blocks placeholder */}
            <div className="mt-4 flex flex-col gap-3">
              {[8, 9.75, 10.83, 14.67, 16, 18].map((time, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-14 text-xs text-gray-400">{`${String(Math.floor(time)).padStart(2, '0')}:` + (time % 1 === 0 ? '00' : String(Math.round((time % 1) * 60)).padStart(2, '0')) + ' am'}</span>
                  <div className="flex-1 h-6 rounded bg-blue-100" style={{ backgroundColor: ["#b7e4c7", "#ffd6a5", "#ffadad", "#cdb4db", "#a0c4ff", "#bdb2ff"][idx] }}></div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
