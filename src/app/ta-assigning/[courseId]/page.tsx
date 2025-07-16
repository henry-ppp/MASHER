"use client";
import { useParams } from 'next/navigation';
import Sidebar from "@/components/ui/sidebar";
import TAPanel from "@/components/scheduler/ta-assigning/TAPanel";
import CourseInfo from "@/components/scheduler/ta-assigning/CourseInfo";
import ScheduleCalendar from "@/components/scheduler/ta-assigning/ScheduleCalendar";
import TAApplicationSidebar from "@/components/scheduler/TAApplicationSidebar";
import { useState, useEffect } from "react";

export default function TAAssigningCoursePage() {
  const { courseId: rawCourseId } = useParams();
  const courseId = Array.isArray(rawCourseId) ? rawCourseId[0] : rawCourseId;
  const [selectedTab, setSelectedTab] = useState("TAs");
  const [selectedTA, setSelectedTA] = useState(0);
  const [viewingTA, setViewingTA] = useState<number | null>(null);

  const [courseData, setCourseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setCourseData(null);
    fetch(`/api/ta-assigning/${encodeURIComponent(courseId)}`)
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || 'Failed to fetch course info');
        }
        return res.json();
      })
      .then((data) => {
        setCourseData(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });

  }, [courseId]);

  if (loading) {
    return <div className="p-8">Loading course information...</div>;
  }
  if (error) {
    return <div className="p-8 text-red-600">Error: {error}</div>;
  }
  if (!courseData) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col relative">
          <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                Course Not Found
              </h1>
              <p className="text-gray-600">The requested course could not be found</p>
            </div>
            <div className="flex items-center space-x-4">
              <NotificationsButton />
              <ProfileButton />
            </div>
          </header>
          <main className="flex-1 overflow-y-auto relative z-10">
            <div className="p-8">
              <div className="text-center">
                <h2 className="text-xl font-semibold text-gray-800 mb-2">Course not found</h2>
                <p className="text-gray-600">Course ID: {Array.isArray(courseId) ? courseId[0] : courseId}</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 flex flex-row gap-6 p-8">
          {/* Main Content */}
          <div className="flex-1 max-w-4xl relative">
            <CourseInfo courseInfo={courseData.info} />
            <ScheduleCalendar events={courseData.calendarEvents || []} />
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
            taList={courseData.taList || []}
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
