"use client";

import Header from "@/components/Header";
import Sidebar from "@/components/ui/sidebar";
import Calendar from "@/components/Calendar";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const courseInfo = {
  title: "COSC 499: Software Engineering",
  instructor: "Dr. Scott Fazakerly",
  lectures: "Tuesday & Friday, 9:00AM–12:30PM",
  lab: "Wednesday, 2:00PM–4:00PM",
  term: "2025S1, 2025S2",
  taRequested: 3,
  taAssigned: 2,
  hoursRequested: 18,
  hoursAssigned: 12,
  assignmentsPerTA: 5.0,
};

const taList = [
  {
    name: "John Doe",
    timePref: "Wed 12pm – 2pm",
    hours: 6,
    domains: "Programming",
    selected: true,
  },
  {
    name: "Dohn Joe",
    timePref: "Wed 12pm – 2pm",
    hours: 6,
    domains: "Programming",
    selected: false,
  },
];

const calendarEvents = [
  { title: "Focus Time", start: new Date(2025, 0, 6, 9, 0), end: new Date(2025, 0, 6, 12, 0) }, // Monday
  { title: "Team Meeting", start: new Date(2025, 0, 6, 10, 0), end: new Date(2025, 0, 6, 11, 0) },
  { title: "Stand up", start: new Date(2025, 0, 7, 9, 0), end: new Date(2025, 0, 7, 9, 30) }, // Tuesday
  { title: "Zoom Free", start: new Date(2025, 0, 7, 12, 0), end: new Date(2025, 0, 7, 16, 0) },
  { title: "Feedback Session", start: new Date(2025, 0, 8, 12, 0), end: new Date(2025, 0, 8, 13, 0) }, // Wednesday
  { title: "Tribe Updates", start: new Date(2025, 0, 8, 13, 0), end: new Date(2025, 0, 8, 14, 0) },
  { title: "UX catch up", start: new Date(2025, 0, 8, 14, 0), end: new Date(2025, 0, 8, 14, 30) },
  { title: "UI catch up", start: new Date(2025, 0, 8, 14, 30), end: new Date(2025, 0, 8, 15, 0) },
  { title: "Workshop", start: new Date(2025, 0, 9, 11, 0), end: new Date(2025, 0, 9, 14, 0) }, // Thursday
  { title: "Team Demo", start: new Date(2025, 0, 10, 15, 0), end: new Date(2025, 0, 10, 16, 0) }, // Friday
  { title: "Stand up", start: new Date(2025, 0, 10, 9, 0), end: new Date(2025, 0, 10, 9, 30) },
  { title: "Focus Time", start: new Date(2025, 0, 10, 10, 0), end: new Date(2025, 0, 10, 12, 0) },
  { title: "5% Independent Learning Time", start: new Date(2025, 0, 10, 16, 0), end: new Date(2025, 0, 10, 17, 0) },
];

export default function TASchedulingPage() {
  const [selectedTab, setSelectedTab] = useState("TAs");
  const [selectedTA, setSelectedTA] = useState(0);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 flex flex-row gap-6 p-8">
          {/* Main Content */}
          <div className="flex-1 max-w-4xl">
            <h2 className="text-3xl font-bold mb-2">{courseInfo.title}</h2>
            <div className="mb-4 text-gray-700 space-y-1">
              <div>Instructor: {courseInfo.instructor}</div>
              <div>Lecture: {courseInfo.lectures}</div>
              <div>Lab: {courseInfo.lab}</div>
              <div>Term: {courseInfo.term}</div>
            </div>
            <div className="flex flex-wrap gap-6 mb-6 text-gray-700">
              <div>TAs requested: <b>{courseInfo.taRequested}</b></div>
              <div>TAs Assigned: <b>{courseInfo.taAssigned}</b></div>
              <div>Weekly hours requested: <b>{courseInfo.hoursRequested}</b></div>
              <div>Weekly hours assigned: <b>{courseInfo.hoursAssigned}</b></div>
              <div>Assignments Per TA: <b>{courseInfo.assignmentsPerTA}</b></div>
            </div>
            <Calendar events={calendarEvents} />
          </div>
          {/* TA Panel */}
          <aside className="w-[370px] flex flex-col bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 text-xs font-semibold">Partially Assigned</span>
              <Button variant="outline" size="sm">Export to Excel</Button>
            </div>
            <div className="flex mb-4 rounded-lg overflow-hidden border border-gray-200">
              <button onClick={() => setSelectedTab("TAs")} className={`flex-1 py-2 text-sm font-semibold ${selectedTab === "TAs" ? "bg-blue-600 text-white" : "bg-white text-gray-700"}`}>TAs</button>
              <button onClick={() => setSelectedTab("Instructors")} className={`flex-1 py-2 text-sm font-semibold ${selectedTab === "Instructors" ? "bg-blue-600 text-white" : "bg-white text-gray-700"}`}>Instructors</button>
            </div>
            <div className="flex flex-col gap-4 mb-6">
              {taList.map((ta, idx) => (
                <div
                  key={ta.name}
                  className={`rounded-xl border p-4 shadow-sm flex flex-col gap-2 relative ${ta.selected ? "bg-blue-50 border-blue-400" : "bg-white border-gray-200"}`}
                  onClick={() => setSelectedTA(idx)}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <input type="checkbox" checked={ta.selected} readOnly className="accent-blue-600" />
                    <span className="font-semibold text-lg">{ta.name}</span>
                  </div>
                  <div className="text-sm text-gray-700">Time Preferences: {ta.timePref}</div>
                  <div className="text-sm text-gray-700">Hours Assigned: {ta.hours} hrs</div>
                  <div className="text-sm text-gray-700">Preferred Domains: {ta.domains}</div>
                  <Button variant={ta.selected ? "default" : "outline"} className="mt-2 w-fit bg-green-500 hover:bg-green-600 text-white">View Application</Button>
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-auto">
              <Button variant="outline" className="flex-1">Cancel</Button>
              <Button className="flex-1 bg-green-500 hover:bg-green-600 text-white">Assign</Button>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
} 