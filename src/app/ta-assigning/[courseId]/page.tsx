"use client";
import { useParams } from 'next/navigation';
import Header from "@/components/scheduler/ta-assigning/Header";
import Sidebar from "@/components/ui/sidebar";
import TAPanel from "@/components/scheduler/ta-assigning/TAPanel";
import CourseInfo from "@/components/scheduler/ta-assigning/CourseInfo";
import ScheduleCalendar from "@/components/scheduler/ta-assigning/ScheduleCalendar";
import TAApplicationSidebar from "@/components/scheduler/TAApplicationSidebar";
import { useState, useMemo } from "react";

// Mock data for demonstration (should be replaced with real data fetching)
const allCourseData = [
  {
    course: "COSC 499",
    info: {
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
    },
    taList: [
      { name: "John Doe", hoursRequested: 6, hoursAssigned: 2, domains: "Programming" },
      { name: "Poppy", hoursRequested: 6, hoursAssigned: 0, domains: "Programming" },
    ],
    calendarEvents: [
      { title: "Focus Time", start: new Date(2025, 0, 6, 9, 0), end: new Date(2025, 0, 6, 12, 0) },
      { title: "Team Meeting", start: new Date(2025, 0, 6, 10, 0), end: new Date(2025, 0, 6, 11, 0) },
      { title: "Stand up", start: new Date(2025, 0, 7, 9, 0), end: new Date(2025, 0, 7, 9, 30) },
      { title: "Zoom Free", start: new Date(2025, 0, 7, 12, 0), end: new Date(2025, 0, 7, 16, 0) },
      { title: "Feedback Session", start: new Date(2025, 0, 8, 12, 0), end: new Date(2025, 0, 8, 13, 0) },
      { title: "Tribe Updates", start: new Date(2025, 0, 8, 13, 0), end: new Date(2025, 0, 8, 14, 0) },
      { title: "UX catch up", start: new Date(2025, 0, 8, 14, 0), end: new Date(2025, 0, 8, 14, 30) },
      { title: "UI catch up", start: new Date(2025, 0, 8, 14, 30), end: new Date(2025, 0, 8, 15, 0) },
      { title: "Workshop", start: new Date(2025, 0, 9, 11, 0), end: new Date(2025, 0, 9, 14, 0) },
      { title: "Team Demo", start: new Date(2025, 0, 10, 15, 0), end: new Date(2025, 0, 10, 16, 0) },
      { title: "Stand up", start: new Date(2025, 0, 10, 9, 0), end: new Date(2025, 0, 10, 9, 30) },
      { title: "Focus Time", start: new Date(2025, 0, 10, 10, 0), end: new Date(2025, 0, 10, 12, 0) },
      { title: "5% Independent Learning Time", start: new Date(2025, 0, 10, 16, 0), end: new Date(2025, 0, 10, 17, 0) },
    ],
  },
  {
    course: "COSC 304",
    info: {
      title: "COSC 304: Introduction to Databases",
      instructor: "Dr. Bob Wilson",
      lectures: "Monday & Wednesday, 10:00AM–11:30AM",
      lab: "Friday, 1:00PM–3:00PM",
      term: "2025S1",
      taRequested: 2,
      taAssigned: 1,
      hoursRequested: 12,
      hoursAssigned: 6,
      assignmentsPerTA: 3.0,
    },
    taList: [
      { name: "Jane Smith", hoursRequested: 6, hoursAssigned: 3, domains: "Databases" },
      { name: "Alex Lee", hoursRequested: 6, hoursAssigned: 3, domains: "Databases" },
    ],
    calendarEvents: [
      { title: "Lecture", start: new Date(2025, 0, 6, 10, 0), end: new Date(2025, 0, 6, 11, 30) },
      { title: "Lab", start: new Date(2025, 0, 10, 13, 0), end: new Date(2025, 0, 10, 15, 0) },
    ],
  },
];

export default function TAAssigningCoursePage() {
  const { courseId } = useParams();
  const [selectedTab, setSelectedTab] = useState("TAs");
  const [selectedTA, setSelectedTA] = useState(0);
  const [viewingTA, setViewingTA] = useState<number | null>(null);

  // Find course data by courseId (case-insensitive)
  const courseData = useMemo(() => allCourseData.find(c => c.course.toLowerCase() === decodeURIComponent(courseId).toLowerCase()), [courseId]);

  if (!courseData) {
    return <div className="p-8">Course not found: {courseId}</div>;
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 flex flex-row gap-6 p-8">
          {/* Main Content */}
          <div className="flex-1 max-w-4xl relative">
            <CourseInfo courseInfo={courseData.info} />
            <ScheduleCalendar events={courseData.calendarEvents} />
            <a
              href="#"
              className="fixed right-12 bottom-12 z-10 px-6 py-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition"
              style={{ position: 'absolute', right: 0, bottom: -60 }}
            >
              View Assigned TAs
            </a>
          </div>
          {/* TA Panel */}
          <TAPanel
            taList={courseData.taList}
            selectedTab={selectedTab}
            setSelectedTab={setSelectedTab}
            selectedTA={selectedTA}
            setSelectedTA={setSelectedTA}
            setViewingTA={setViewingTA}
          />
          {viewingTA !== null && (
            <TAApplicationSidebar ta={courseData.taList[viewingTA]} onClose={() => setViewingTA(null)} />
          )}
        </main>
      </div>
    </div>
  );
}
