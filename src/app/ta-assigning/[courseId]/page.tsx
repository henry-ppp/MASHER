"use client";
import { useParams } from 'next/navigation';
import Header from "@/components/scheduler/ta-assigning/Header";
import Sidebar from "@/components/ui/sidebar";
import TAPanel from "@/components/scheduler/ta-assigning/TAPanel";
import CourseInfo from "@/components/scheduler/ta-assigning/CourseInfo";
import ScheduleCalendar from "@/components/scheduler/ta-assigning/ScheduleCalendar";
import TAApplicationSidebar from "@/components/scheduler/TAApplicationSidebar";
import TALabAssignSidebar from "@/components/scheduler/ta-assigning/TALabAssignSidebar";
import { useState, useEffect } from "react";

export default function TAAssigningCoursePage() {
  const { courseId: rawCourseId } = useParams();
  const courseId = Array.isArray(rawCourseId) ? rawCourseId[0] : rawCourseId;
  const [selectedTab, setSelectedTab] = useState("TAs");
  const [selectedTA, setSelectedTA] = useState(0);
  const [viewingTA, setViewingTA] = useState<number | null>(null);
  const [assignSidebarOpen, setAssignSidebarOpen] = useState(false);
  const [assigningTAIdx, setAssigningTAIdx] = useState<number | null>(null);

  // Mock lab sections (replace with real data when backend is ready)
  const mockLabSections = [
    { section: 'LAB A', day: 'Monday', time: '10:00–12:00', room: 'SCI 101', offeringId: 'labA', hasConflict: false },
    { section: 'LAB B', day: 'Wednesday', time: '14:00–16:00', room: 'SCI 102', offeringId: 'labB', hasConflict: false },
    { section: 'LAB C', day: 'Friday', time: '09:00–11:00', room: 'SCI 103', offeringId: 'labC', hasConflict: true },
  ];

  const [courseData, setCourseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setCourseData(null);

    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) {
      setError('Authentication required');
      setLoading(false);
      return;
    }

    fetch(`/api/ta-assigning/${encodeURIComponent(courseId)}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })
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
            courseId={courseId}
            // Add new prop to trigger sidebar
            onAssignTA={() => {
              setAssigningTAIdx(selectedTA);
              setAssignSidebarOpen(true);
            }}
          />
          {viewingTA !== null && (
            <TAApplicationSidebar ta={courseData.taList[viewingTA]} onClose={() => setViewingTA(null)} />
          )}
          {/* Lab Assign Sidebar */}
          <TALabAssignSidebar
            open={assignSidebarOpen}
            onClose={() => setAssignSidebarOpen(false)}
            ta={assigningTAIdx !== null ? courseData.taList[assigningTAIdx] : null}
            courseId={courseId}
            labSections={courseData.labs || []} // <-- Use dynamic labs from backend
            onAssigned={() => {
              setAssignSidebarOpen(false);
              setAssigningTAIdx(null);
              // Optionally refresh data here
              window.location.reload();
            }}
          />
        </main>
      </div>
    </div>
  );
}
