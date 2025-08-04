"use client";

import UpdateHeader from "@/components/ui/updateHeader";
import Sidebar from "@/components/ui/updateSidebar";
import Calendar from "@/components/scheduler/ta-assigning/Calendar";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import TAPanel from "@/components/scheduler/ta-assigning/TAPanel";
import CourseInfo from "@/components/scheduler/ta-assigning/CourseInfo";
import ScheduleCalendar from "@/components/scheduler/ta-assigning/ScheduleCalendar";
import TAApplicationSidebar from "@/components/scheduler/TAApplicationSidebar";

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
    hoursRequested: 6,
    hoursAssigned:  2,
    domains: "Programming"
  },
  {
    name: "Poppy",
    hoursRequested: 6,
    hoursAssigned: 0,
    domains: "Programming"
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
  const [viewingTA, setViewingTA] = useState<number | null>(null);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <UpdateHeader 
          heading="TA Assigning"
          subheading="Assign TAs to course offerings and manage schedules"
        />
        <main className="flex-1 flex flex-row gap-6 p-8">
          {/* Main Content */}
          <div className="flex-1 max-w-4xl">
            <CourseInfo courseInfo={courseInfo} />
            <ScheduleCalendar events={calendarEvents} />
          </div>
          {/* TA Panel */}
          <TAPanel
            taList={taList}
            selectedTab={selectedTab}
            setSelectedTab={setSelectedTab}
            selectedTA={selectedTA}
            setSelectedTA={setSelectedTA}
            setViewingTA={setViewingTA}
          />
          {viewingTA !== null && (
            <TAApplicationSidebar ta={taList[viewingTA]} onClose={() => setViewingTA(null)} />
          )}
        </main>
      </div>
    </div>
  );
} 